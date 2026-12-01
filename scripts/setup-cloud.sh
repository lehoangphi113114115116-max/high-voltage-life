#!/usr/bin/env bash
set -euo pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
cd "$root"
case "${1:-}" in
  "") core_only=false ;;
  --core-only) core_only=true ;;
  *) echo 'Cách dùng. scripts/setup-cloud.sh [--core-only]' >&2; exit 2 ;;
esac
runtime=cloud/runtime.json
for command in git curl jq node npm python3 uv ffmpeg ffprobe chromium fc-match codex; do
  command -v "$command" >/dev/null || { echo "Thiếu $command. Xem RESTORE.md để thiết lập công cụ host." >&2; exit 1; }
done
[[ $(uname -s):$(uname -m) == Linux:x86_64 ]] || { echo 'Khóa này dành cho Linux x86_64.' >&2; exit 1; }
node_floor=$(cut -d. -f1 .node-version)
python_minor=$(cut -d. -f1,2 .python-version)
[[ $(node -p 'process.versions.node.split(".")[0]') == "$node_floor" ]] ||
  { echo "Cần Node $(cat .node-version)." >&2; exit 1; }
[[ $(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")') == "$python_minor" ]] ||
  { echo "Cần Python $(cat .python-version)." >&2; exit 1; }

work="$root/.cache/hvl-cloud"
tools_dir=${HVL_OPTIMIZER_TOOLS:-"$root/../tools/hvl-token-optimizer"}
mkdir -p "$work" "$tools_dir/bin"
export UV_CACHE_DIR="${UV_CACHE_DIR:-$work/uv}"
export npm_config_cache="${npm_config_cache:-$work/npm}"
export UV_NO_PROGRESS=1

if ! npm ls --depth=0 --silent > "$work/npm-check.log" 2>&1; then
  if [[ -L node_modules ]]; then
    echo 'node_modules trỏ sang workspace khác và thiếu dependency. Dùng checkout sạch để khôi phục.' >&2
    exit 1
  fi
  npm ci --no-fund --no-audit > "$work/npm-install.log" 2>&1 || {
    echo "npm ci thất bại. Log $work/npm-install.log" >&2; exit 1;
  }
else
  echo 'npm · dùng dependencies hiện có'
fi

ensure_python() {
  local venv=$1 lock=$2 name=$3
  if [[ ! -x "$venv/bin/python" ]]; then
    uv venv --no-python-downloads --python "$(command -v python3)" "$venv" > "$work/$name-install.log" 2>&1 || {
      echo "Khởi tạo $name thất bại. Log $work/$name-install.log" >&2; exit 1;
    }
  fi
  if "$venv/bin/python" scripts/cloud-assets.py requirements --lock "$lock" > "$work/$name-check.log" 2>&1; then
    echo "$name · dùng đúng các phiên bản đang có"
  else
    uv pip install --python "$venv/bin/python" -r "$lock" >> "$work/$name-install.log" 2>&1 || {
      echo "Cài $name thất bại. Log $work/$name-install.log" >&2; exit 1;
    }
  fi
}
bash voice/scripts/setup-local-tts.sh --packages-only
ensure_python "$tools_dir/serena" cloud/serena-requirements.lock Serena

rtk="$tools_dir/bin/rtk"
rtk_version=$(jq -r .rtk.version "$runtime")
if [[ -e "$rtk" ]]; then
  [[ -x "$rtk" && $("$rtk" --version) == "rtk $rtk_version" ]] ||
    { echo "RTK hiện có chưa phải bản $rtk_version. Dùng HVL_OPTIMIZER_TOOLS riêng khi cần." >&2; exit 1; }
  echo "RTK · dùng bản $rtk_version hiện có"
else
  install_tmp=$(mktemp -d "$work/rtk.XXXXXX")
  trap 'rm -rf -- "$install_tmp"' EXIT
  curl -fsSL --retry 2 --max-time 90 "$(jq -r .rtk.url "$runtime")" -o "$install_tmp/rtk.tgz"
  printf '%s  %s\n' "$(jq -r .rtk.sha256 "$runtime")" "$install_tmp/rtk.tgz" | sha256sum --check --status
  tar -xOf "$install_tmp/rtk.tgz" rtk > "$install_tmp/rtk"
  install -m 755 "$install_tmp/rtk" "$rtk"
fi

python3 scripts/cloud-assets.py skills
if [[ "$core_only" == false ]]; then
  python3 scripts/cloud-assets.py models
  python3 scripts/cloud-assets.py media
fi
bash scripts/check-environment.sh "$@"
