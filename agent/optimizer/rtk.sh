#!/usr/bin/env bash
set -euo pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
tools_dir=${HVL_OPTIMIZER_TOOLS:-"$root/../tools/hvl-token-optimizer"}
binary="$tools_dir/bin/rtk"
if [[ ! -x "$binary" ]]; then
  binary=$(command -v rtk || true)
fi
if [[ -z "$binary" ]]; then
  if [[ ${1:-} == gain || ${1:-} == --version || $# -eq 0 ]]; then
    echo 'RTK thiếu trong workspace.' >&2
    exit 127
  fi
  exec "$@"
fi
state="$tools_dir/rtk-state"
mkdir -p "$state/config" "$state/data" "$state/cache"
export XDG_CONFIG_HOME="$state/config"
export XDG_DATA_HOME="$state/data"
export XDG_CACHE_HOME="$state/cache"
exec "$binary" "$@"
