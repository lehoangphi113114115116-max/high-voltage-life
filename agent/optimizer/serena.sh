#!/usr/bin/env bash
set -euo pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
tools_dir=${HVL_OPTIMIZER_TOOLS:-"$root/../tools/hvl-token-optimizer"}
python="$tools_dir/serena/bin/python"
if [[ ! -x "$python" ]]; then
  echo 'Serena chưa được cài cho workspace. Dùng rg để định vị tệp, rồi kiểm tra symbol bằng TypeScript.' >&2
  exit 127
fi
export SERENA_HOME="$tools_dir/serena-state"
export XDG_CACHE_HOME="$tools_dir/serena-cache"
export XDG_DATA_HOME="$tools_dir/serena-data"
export npm_config_cache="$tools_dir/serena-cache/npm"
mkdir -p "$SERENA_HOME" "$XDG_CACHE_HOME" "$XDG_DATA_HOME"
exec "$python" "$root/agent/optimizer/serena-query.py" "$@"
