#!/usr/bin/env bash
set -euo pipefail

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$project_root"

case "${1:-}" in
  "") packages_only=false ;;
  --packages-only) packages_only=true ;;
  *) echo 'Cách dùng. voice/scripts/setup-local-tts.sh [--packages-only]' >&2; exit 2 ;;
esac
cache="$project_root/.cache/hvl-cloud"
mkdir -p "$cache"
export UV_CACHE_DIR="${UV_CACHE_DIR:-$cache/uv}"
if [[ ! -x .venv-tts/bin/python ]]; then
  uv venv --no-python-downloads --python "$(command -v python3)" .venv-tts > "$cache/TTS-install.log" 2>&1
fi
if .venv-tts/bin/python scripts/cloud-assets.py requirements --lock cloud/tts-requirements.lock > "$cache/TTS-check.log" 2>&1; then
  echo 'TTS · dùng đúng các phiên bản đang có'
else
  uv pip install --python .venv-tts/bin/python -r cloud/tts-requirements.lock >> "$cache/TTS-install.log" 2>&1 || {
    echo "Cài TTS thất bại. Log $cache/TTS-install.log" >&2; exit 1;
  }
fi
if [[ "$packages_only" == false ]]; then
  python3 scripts/cloud-assets.py models
fi
