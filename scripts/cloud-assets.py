#!/usr/bin/env python3
"""Restore pinned and checksummed Cloud assets without rendering or synthesizing."""

import argparse
from collections import defaultdict
import hashlib
import importlib.metadata
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
CLOUD = ROOT / "cloud"


def manifest(name):
    return json.loads((CLOUD / name).read_text(encoding="utf-8"))


def sha256(path):
    with path.open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()


def matches(path, record):
    return path.is_file() and path.stat().st_size == record["bytes"] and sha256(path) == record["sha256"]


def partition(entries, check):
    missing = []
    for path, record in entries:
        if not path.exists():
            missing.append((path, record))
        elif not matches(path, record):
            raise ValueError(f"Checksum không khớp, cần kiểm tra tệp hiện có: {path}")
    if check and missing:
        raise ValueError(f"Thiếu {len(missing)} tệp, bắt đầu từ {missing[0][0]}")
    return missing


def download(url, path):
    subprocess.run(["curl", "--fail", "--silent", "--show-error", "--location",
                    "--retry", "2", "--connect-timeout", "15", "--max-time", "480",
                    "--output", str(path), url], check=True)


def write_verified(source, path, record):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as output:
        temporary = Path(output.name)
        try:
            shutil.copyfileobj(source, output)
            output.close()
            if not matches(temporary, record):
                raise ValueError(f"Checksum bản tải xuống không khớp: {path}")
            temporary.replace(path)
        finally:
            temporary.unlink(missing_ok=True)


def restore_models(check):
    cache = ROOT / "voice/models/huggingface/hub"
    if not check:
        cache.mkdir(parents=True, exist_ok=True)
    models = manifest("tts-models.json")["models"]
    for model in models.values():
        repo = model["repository"]
        revision = model["revision"]
        directory = cache / ("models--" + repo.replace("/", "--"))
        snapshot = directory / "snapshots" / revision
        files = model["files"]
        missing = partition(((snapshot / name, record) for name, record in files.items()), check)
        for path, record in missing:
            name = path.relative_to(snapshot).as_posix()
            url = f"https://huggingface.co/{repo}/resolve/{revision}/{name}"
            # Git LFS CDN redirects can cache an expired signed download URL.
            with tempfile.TemporaryDirectory(dir=cache.parent) as temporary:
                payload = Path(temporary) / "payload"
                download(f"{url}?download=true&requested={time.time_ns()}", payload)
                with payload.open("rb") as source:
                    write_verified(source, path, record)
        ref = directory / "refs/main"
        # VieNeu 3.8.4 resolves the codec with the default ref when offline.
        if not ref.is_file() or ref.read_text(encoding="utf-8").strip() != revision:
            if check:
                raise ValueError(f"Ref mặc định của {repo} chưa trỏ tới {revision}.")
            ref.parent.mkdir(parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=ref.parent, delete=False) as out:
                out.write(revision)
                temporary = Path(out.name)
            temporary.replace(ref)
        print(f"Model {repo} @ {revision[:12]} · {len(files)} tệp đạt SHA-256")


def restore_media(check):
    media = manifest("media-assets.json")
    bundle = media["bundle"]
    files = media["files"]
    missing = partition(((ROOT / name, record) for name, record in files.items()), check)
    if not missing:
        print(f"Media · {len(files)} tệp đạt SHA-256")
        return
    with tempfile.TemporaryDirectory() as temporary:
        local_archive = os.getenv("HVL_ASSET_BUNDLE")
        archive = Path(local_archive) if local_archive else Path(temporary) / bundle["name"]
        if not local_archive:
            url = f"https://github.com/{bundle['repository']}/releases/download/{bundle['tag']}/{bundle['name']}"
            download(url, archive)
        if not matches(archive, bundle):
            raise ValueError("Ảnh chụp media không khớp checksum của manifest.")
        paths = {path.relative_to(ROOT).as_posix(): record for path, record in missing}
        with tarfile.open(archive, mode="r:gz") as release:
            entries = release.getmembers()
            if {entry.name for entry in entries} != set(files) or len(entries) != len(files):
                raise ValueError("Danh sách tệp release không khớp manifest.")
            for entry in entries:
                if not entry.isfile() or entry.size != files[entry.name]["bytes"]:
                    raise ValueError(f"Kiểu hoặc kích thước media không hợp lệ: {entry.name}")
                if entry.name in paths:
                    with release.extractfile(entry) as source:
                        write_verified(source, ROOT / entry.name, paths[entry.name])
    print(f"Media · khôi phục {len(missing)}/{len(files)} tệp theo checksum")


def installed_skill(destination, item):
    entry = destination / "SKILL.md"
    checksum = item.get("entrySha256")
    return entry.is_file() and (not checksum or sha256(entry) == checksum)


def restore_skills(check):
    base = ROOT / ".agents/skills"
    items = manifest("skills.json")["skills"]
    missing = defaultdict(list)
    for item in items:
        destination = base / item["name"]
        if not installed_skill(destination, item):
            if destination.exists():
                raise ValueError(f"Skill hiện có khác bản khóa: {destination}")
            missing[item["repository"], item["revision"]].append(item)
    if check and missing:
        names = [item["name"] for group in missing.values() for item in group]
        raise ValueError("Thiếu skill: " + ", ".join(names))
    base.mkdir(parents=True, exist_ok=True)
    for (repository, revision), group in missing.items():
        with tempfile.TemporaryDirectory() as temp:
            work = Path(temp)
            source = work / "git"
            subprocess.run(["git", "init", "--quiet", "--bare", str(source)], check=True)
            subprocess.run(["git", "-C", str(source), "fetch", "--quiet", "--depth=1", "--no-tags",
                            f"https://github.com/{repository}.git", revision], check=True)
            exported = work / "exported"
            archive = work / "skills.tar"
            paths = [str(PurePosixPath(item["path"]).parent) for item in group]
            scope = [] if "." in paths else ["--", *dict.fromkeys(paths)]
            subprocess.run(["git", "-C", str(source), "archive", "--format=tar",
                            "-o", str(archive), revision, *scope], check=True)
            with tarfile.open(archive) as tar:
                tar.extractall(exported, filter="data")
            for item in group:
                source_dir = exported / PurePosixPath(item["path"]).parent
                destination = base / item["name"]
                if not installed_skill(source_dir, item):
                    raise ValueError(f"Skill upstream khác bản khóa: {item['name']}")
                if source_dir == exported:
                    destination.mkdir()
                    shutil.copy2(source_dir / "SKILL.md", destination / "SKILL.md")
                    for name in ("references", "scripts", "assets", "LICENSE", "LICENSE.md"):
                        member = source_dir / name
                        if member.is_dir():
                            shutil.copytree(member, destination / name, symlinks=True)
                        elif member.is_file():
                            shutil.copy2(member, destination / name)
                else:
                    shutil.copytree(source_dir, destination, symlinks=True)
    for local in (base / "hvl-token-optimizer/SKILL.md", ROOT / "agent/video/SKILL.md", ROOT / "agent/research/SKILL.md"):
        if not local.is_file():
            raise ValueError(f"Thiếu skill nội bộ: {local}")
    print(f"Skills · {len(items)} bản upstream và 3 skill nội bộ")


def check_requirements(path):
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        name, expected = line.split("==", maxsplit=1)
        try:
            actual = importlib.metadata.version(name)
        except importlib.metadata.PackageNotFoundError:
            actual = "missing"
        if actual != expected:
            raise ValueError(f"{name} cần {expected}, hiện có {actual}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", choices=["skills", "models", "media", "requirements"])
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--lock", type=Path)
    args = parser.parse_args()
    try:
        if args.target == "requirements":
            if not args.lock:
                parser.error("requirements cần --lock")
            check_requirements(args.lock)
        else:
            {"skills":restore_skills, "models":restore_models, "media":restore_media}[args.target](args.check)
    except (ValueError, subprocess.CalledProcessError, OSError) as error:
        print(f"Cloud setup · {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
