#!/usr/bin/env bash
set -euo pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
cd "$root"
case "${1:-}" in
  "") core_only=false ;;
  --core-only) core_only=true ;;
  *) echo 'Cách dùng. scripts/check-environment.sh [--core-only]' >&2; exit 2 ;;
esac
tools_dir=${HVL_OPTIMIZER_TOOLS:-"$root/../tools/hvl-token-optimizer"}
for command in git curl jq node npm python3 uv ffmpeg ffprobe chromium fc-match codex; do
  command -v "$command" >/dev/null || { echo "Thiếu $command" >&2; exit 1; }
done
echo "Node $(node --version) · npm $(npm --version) · $(python3 --version)"
echo "$(ffmpeg -version | sed -n '1p')"
chromium --version
[[ "$(fc-match 'DejaVu Sans' -f '%{family}')" == *"DejaVu Sans"* ]]
npm ls --depth=0 --silent >/dev/null
node --input-type=module - <<'JS'
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const load = async path => JSON.parse(await readFile(path,'utf8'));
const pkg = await load('package.json');
const lock = await load('package-lock.json');
for (const [name,version] of Object.entries({...pkg.dependencies,...pkg.devDependencies})) {
  const installed = await load(`node_modules/${name}/package.json`);
  assert.equal(installed.version,lock.packages[`node_modules/${name}`]?.version,name);
  if (/^\d/u.test(version)) assert.equal(installed.version,version,name);
}
const preset = await load('voice/config/energetic-science-storyteller-v2.json');
assert.equal(preset.selectedVoice,'Quốc Tuấn');
const policy = await load('agent/video/story-policy.json');
assert.ok(policy.cta.narration);
console.log(`Remotion ${pkg.dependencies.remotion} · Three.js ${pkg.dependencies.three} · ${preset.displayName} / ${preset.selectedVoice}`);
JS
.venv-tts/bin/python scripts/cloud-assets.py requirements --lock cloud/tts-requirements.lock
"$tools_dir/serena/bin/python" scripts/cloud-assets.py requirements --lock cloud/serena-requirements.lock
[[ $("$tools_dir/bin/rtk" --version) == "rtk $(jq -r .rtk.version cloud/runtime.json)" ]]
SERENA_HOME="$tools_dir/serena-state" "$tools_dir/serena/bin/serena" --version
python3 scripts/cloud-assets.py skills --check
if [[ "$core_only" == false ]]; then
  python3 scripts/cloud-assets.py models --check
  python3 scripts/cloud-assets.py media --check
fi
echo 'Kiểm tra môi trường đạt.'
