#!/usr/bin/env python3
"""Synthesize a prepared HIGH VOLTAGE LIFE manifest with local VieNeu-TTS."""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import tempfile
import time
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CONFIG = PROJECT_ROOT / "voice/config/local-vieneu.json"
ENERGETIC_CONFIG = PROJECT_ROOT / "voice/config/energetic-science-storyteller-v2.json"
CLOUD_MODELS = PROJECT_ROOT / "cloud/tts-models.json"


def cloud_model_options(cache: Path) -> dict[str, str]:
    """Use the released backbone and codec snapshots for the default FP32 setup."""
    pins = json.loads(CLOUD_MODELS.read_text(encoding="utf-8"))["models"]
    directories = {}
    for role, model in pins.items():
        folder = cache / "hub" / ("models--" + model["repository"].replace("/", "--"))
        snapshot = folder / "snapshots" / model["revision"]
        if any(not (snapshot / file).is_file() for file in model["files"]):
            raise ValueError("Thiếu model đã khóa. Chạy scripts/setup-cloud.sh hoặc voice/scripts/setup-local-tts.sh.")
        if role == "codec":
            reference = folder / "refs/main"
            if not reference.is_file() or reference.read_text(encoding="utf-8").strip() != model["revision"]:
                raise ValueError("Codec chưa trỏ tới revision đã khóa. Chạy lại script thiết lập.")
        directories[role] = snapshot
    os.environ["HF_HOME"] = str(cache)
    os.environ["HF_HUB_CACHE"] = str(cache / "hub")
    os.environ["HF_HUB_OFFLINE"] = "1"
    return {"backbone_repo": str(directories["backbone"]),
            "onnx_dir": str(directories["backbone"] / "onnx_update")}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest", type=Path, help="Manifest từ voice:prepare")
    parser.add_argument("output", type=Path, help="File WAV đầu ra")
    parser.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    parser.add_argument("--voice", help="Ghi đè preset voice")
    parser.add_argument("--speed", type=float, help="Tốc độ 0.8–1.25")
    return parser.parse_args()


def probe_duration(path: Path) -> float:
    result = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    return float(result.stdout.strip())


def main() -> None:
    args = parse_args()
    config = json.loads(args.config.read_text(encoding="utf-8"))
    manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    text = str(manifest["spokenText"]).strip()
    if not text:
        raise ValueError("Manifest không có spokenText.")

    narration = manifest.get("narration", {})
    beats = narration.get("beats", [])
    profile = narration.get("profile")
    energetic = None
    if profile == "energetic-science-storyteller-v2":
        energetic = json.loads(ENERGETIC_CONFIG.read_text(encoding="utf-8"))
        config = {**config, **energetic["synthesis"]}
        voice = args.voice or energetic["selectedVoice"]
        if voice not in energetic["candidates"]:
            raise ValueError("Chọn một preset miền Bắc trong danh sách ứng viên Energetic V2.")
    else:
        voice = args.voice or config.get("voice")
        if not voice:
            raise ValueError("Hãy truyền --voice với một preset đã duyệt.")
    default_speed = narration.get("synthesisSpeed", config["speed"]) if energetic else config["speed"]
    speed = args.speed if args.speed is not None else float(default_speed)
    if not 0.8 <= speed <= 1.25:
        raise ValueError("speed phải nằm trong khoảng 0.8–1.25.")

    model_cache = PROJECT_ROOT / "voice/models/huggingface"
    model_cache.mkdir(parents=True, exist_ok=True)
    os.environ.setdefault("HF_HOME", str(model_cache))
    os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
    model_options = (cloud_model_options(model_cache)
                     if args.config.resolve() == DEFAULT_CONFIG and config["precision"] == "fp32" else {})

    from vieneu import Vieneu
    import soundfile as sf

    load_started = time.perf_counter()
    try:
        tts = Vieneu(
            mode="v3turbo",
            backend="onnx",
            precision=config["precision"],
            threads=int(config["threads"]),
            **model_options,
        )
    except Exception as error:
        if "403" in str(error) or "ProxyError" in type(error).__name__:
            raise SystemExit(
                "Không thể tải weights chính thức từ Hugging Face: policy mạng trả 403. "
                "Hãy publish bản nháp môi trường đã bổ sung các miền Hugging Face rồi chạy lại."
            ) from error
        raise
    load_seconds = time.perf_counter() - load_started

    infer_started = time.perf_counter()
    sample_rate = int(config["sampleRate"])
    sampling = dict(
        temperature=float(config["temperature"]),
        top_k=int(config["topK"]),
        top_p=float(config["topP"]),
        repetition_penalty=float(config["repetitionPenalty"]),
    )
    beat_timings = []
    expressive = (profile == "expressive-science-storyteller-b" or energetic is not None) and bool(beats)
    continuous = expressive and narration.get("mode") == "continuous"
    if expressive:
        from expressive_prosody import DIRECTING, mastering_filter, shape_beat
        directing = energetic["prosody"] if energetic else DIRECTING

    if beats:
        import numpy as np

        sections = []
        directed = profile == "science-storytelling-v2" or expressive
        cursor = 0
        previous_tail = 0
        previous_level = None
        if continuous:
            import parselmouth
        for index, beat in enumerate(beats):
            rate = min(1.25, max(0.8, speed * float(beat["speedFactor"])))
            waveform = tts.infer(beat["spokenText"], voice=voice, **sampling)
            paced = subprocess.run(
                ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sample_rate),
                 "-ac", "1", "-i", "pipe:0", "-af", f"atempo={rate}",
                 "-f", "f32le", "pipe:1"],
                input=np.asarray(waveform, dtype="<f4").tobytes(),
                capture_output=True,
                check=True,
            )
            samples = np.frombuffer(paced.stdout, dtype="<f4")
            if not samples.size:
                raise ValueError(f"Nhịp lời {index + 1} không có âm thanh.")
            if directed:
                # Only strip near-silent engine padding at the outer edges.
                # Leave quiet breaths and any pauses inside the synthesized phrase.
                padding_floor = 0.00016 if continuous else 0.002
                active = np.flatnonzero(np.abs(samples) >= padding_floor)
                if active.size:
                    first = max(0, active[0] - round(0.045 * sample_rate))
                    last = min(samples.size, active[-1] + 1 + round((0.09 if continuous else 0.065) * sample_rate))
                    samples = samples[first:last].copy()
                    fade = min(round(0.006 * sample_rate), samples.size // 2)
                    if fade:
                        ramp = np.linspace(0, 1, fade, dtype=np.float32)
                        samples[:fade] *= ramp
                        samples[-fade:] *= ramp[::-1]
            if expressive:
                samples = shape_beat(samples, sample_rate, beat["contour"], emphasis=beat.get("emphasis"),
                                     directing=directing, ending=beat.get("ending") if energetic else None)
            if continuous:
                # Count the quiet edges already in the shaped speech as part
                # of the semantic pause, rather than adding a second pause.
                audible = np.flatnonzero(np.abs(samples) >= 0.004)
                if not audible.size:
                    raise ValueError(f"Nhịp lời {index + 1} không có giọng đọc nghe được.")
                if index == 0 and manifest["narration"].get("hookBeats"):
                    # Retain a few milliseconds for the first consonant while
                    # bringing the spoken onset into the first video frame.
                    lead = max(0, audible[0] - round(0.008 * sample_rate))
                    samples = samples[lead:].copy()
                    audible = audible - lead
                    fade = min(round(0.004 * sample_rate), samples.size)
                    samples[:fade] *= np.linspace(0, 1, fade)
                if index:
                    planned = round(beats[index - 1]["pauseAfterMs"] * sample_rate / 1000)
                    pad = max(0, planned - previous_tail - audible[0])
                    if pad:
                        sections.append(np.zeros(pad, dtype=np.float32))
                        cursor += pad
                # Maintain a stable voice level between independently inferred sentences.
                # Smooth only large take-to-take changes, preserving tonal contours and timestamps.
                voiced = samples[np.abs(samples) >= .015]
                if voiced.size:
                    level = 10 * np.log10(np.mean(np.square(voiced)))
                    if previous_level is not None:
                        delta = previous_level - level
                        correction = np.clip(delta - np.sign(delta) * 3, -2.5, 2.5) if abs(delta) > 3 else 0.
                        samples = samples * (10 ** (correction / 20))
                        level += correction
                    previous_level = level
                previous_tail = samples.size - audible[-1] - 1
            register_hz = None
            if continuous:
                pitch = parselmouth.Sound(samples, sampling_frequency=sample_rate).to_pitch(
                    time_step=.02, pitch_floor=65, pitch_ceiling=300)
                voiced_hz = pitch.selected_array["frequency"]
                voiced_hz = voiced_hz[voiced_hz > 0]
                if voiced_hz.size >= 5:
                    register_hz = round(float(np.median(voiced_hz)), 2)
            sections.append(samples)
            beat_timings.append({
                "role": beat["role"], "displayText": beat["displayText"],
                "startMs": round(cursor * 1000 / sample_rate),
                "endMs": round((cursor + samples.size) * 1000 / sample_rate),
                "speed": round(rate, 4),
                **({"registerHz": register_hz} if register_hz is not None else {}),
                **({"pauseAfterMs": beat["pauseAfterMs"], "pauseAfterReason": beat["pauseAfterReason"]}
                   if continuous and "pauseAfterReason" in beat else {}),
                **({"contour": beat["contour"]} if expressive else {}),
                **({"emphasis": beat["emphasis"]["phrase"]} if "emphasis" in beat else {}),
                **({"ending": beat["ending"]} if energetic and "ending" in beat else {}),
            })
            pause_ms = 0
            if not continuous and index + 1 < len(beats):
                before_next = beats[index + 1].get("pauseBeforeMs", 0) if directed else 0
                pause_ms = max(0, min(1000, max(int(beat["pauseAfterMs"]), int(before_next))))
            pause = round(pause_ms * sample_rate / 1000)
            if pause:
                sections.append(np.zeros(pause, dtype=np.float32))
            cursor += samples.size + pause
        audio = np.concatenate(sections)
    else:
        audio = tts.infer(text, voice=voice, **sampling)
    infer_seconds = time.perf_counter() - infer_started

    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as temporary:
        raw_path = Path(temporary.name)
    try:
        sf.write(raw_path, audio, sample_rate, subtype="FLOAT" if expressive else "PCM_16")
        normalize = (mastering_filter(raw_path, config["targetLufs"], sample_rate)
                     if expressive else f"loudnorm=I={config['targetLufs']}:TP=-1.5:LRA=7")
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(raw_path),
                "-af",
                normalize if beats else f"atempo={speed},{normalize}",
                "-c:a",
                "pcm_s16le",
                "-ar",
                str(config["sampleRate"]),
                str(args.output),
            ],
            check=True,
        )
    finally:
        raw_path.unlink(missing_ok=True)

    duration_seconds = probe_duration(args.output)
    report = {
        "profileId": config["profileId"],
        "engine": config["engine"],
        "modelRepository": config["modelRepository"],
        "voice": voice,
        "voiceKind": "built-in-preset",
        "cloning": False,
        "displayText": manifest.get("displayText"),
        "spokenText": text,
        "speed": speed,
        "sampleRate": config["sampleRate"],
        "loadSeconds": round(load_seconds, 3),
        "inferenceSeconds": round(infer_seconds, 3),
        "durationSeconds": round(duration_seconds, 3),
        "rtf": round(infer_seconds / duration_seconds, 4),
    }
    if beat_timings:
        report["narration"] = {
            "profile": manifest["narration"]["profile"],
            "beats": beat_timings,
            **({"mode": "continuous"} if continuous else {}),
        }
    report_path = args.output.with_suffix(".report.json")
    report_path.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
