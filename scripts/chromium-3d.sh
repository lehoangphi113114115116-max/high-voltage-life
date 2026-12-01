#!/usr/bin/env bash
set -euo pipefail
args=()
for arg in "$@"; do
  if [[ "$arg" != --enable-gpu-rasterization ]]; then args+=("$arg"); fi
done
exec "${HVL_CHROMIUM_BINARY:-/usr/bin/chromium}" "${args[@]}" --disable-gpu-rasterization
