#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
cd "$root"
run="agent/runs/grid-frequency-v1"
name="hvl-ai-giu-tan-so-50hz.mp4"
if [[ "${1:-}" == "--cinematic-v3" ]]; then
  run="agent/runs/grid-frequency-v3"
  name="hvl-ai-giu-tan-so-50hz-v3.mp4"
elif [[ "${1:-}" == "--cinematic-v3-1" ]]; then
  run="agent/runs/grid-frequency-v3-1"
  name="hvl-ai-giu-tan-so-50hz-v3-1.mp4"
fi
output="out/$name"
delivery="/workspace/shared/downloads"

ffmpeg -hide_banner -nostats -xerror -threads 2 -i "$output" \
  -map 0:v:0 -map 0:a:0 -filter_threads 2 \
  -vf 'scale=216:384,blackdetect=d=0.12:pix_th=0.10,freezedetect=n=-58dB:d=1' \
  -af 'ebur128=framelog=verbose:peak=true' -f null - > "$run/final-check.log" 2>&1
if rg -q 'black_start:|freeze_start:' "$run/final-check.log"; then
  rg 'black_start:|freeze_start:' "$run/final-check.log"
  exit 1
fi
ffprobe -v error -show_entries format=duration,size:stream=codec_name,codec_type,width,height,avg_frame_rate,nb_frames \
  -of json "$output" > "$run/delivery.json"
jq -e '
  .streams[0] | .codec_name=="h264" and .width==1080 and .height==1920 and .avg_frame_rate=="30/1"
' "$run/delivery.json" >/dev/null
jq -e '.streams[1].codec_name=="aac" and ((.format.duration|tonumber)>0)' \
  "$run/delivery.json" >/dev/null
mkdir -p "$delivery"
staged="$(mktemp "$delivery/.$name.XXXXXX")"
trap 'rm -f "$staged"' EXIT
cp "$output" "$staged"
cmp -s "$output" "$staged"
mv "$staged" "$delivery/$name"
sha256sum "$delivery/$name" > "$run/delivery.sha256"
cat "$run/delivery.json"
