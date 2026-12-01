import {resolve} from 'node:path';
import {inspectAssets} from './assets.mjs';
import {checkRenderTypes} from './production-log.mjs';
import {summarizeRun} from './report.mjs';

const root = resolve(import.meta.dirname, '../..');
const [command, target, extra] = process.argv.slice(2);
if (command === 'assets') {
  const assets = await inspectAssets(root, target);
  console.log(JSON.stringify(assets, null, target ? 2 : undefined));
  if (target && assets.some(asset=>asset.files.some(file=>['missing','changed'].includes(file.status)))) process.exitCode = 1;
} else if (command === 'report' && target) {
  console.log(JSON.stringify(await summarizeRun(resolve(target), extra && resolve(extra)), null, 2));
} else if (command === 'check' && target && extra) {
  checkRenderTypes({root, entry:target, runDir:resolve(extra)});
} else {
  console.error('Cách dùng. npm run optimizer -- assets [id] | report <run-dir> [codex-events.jsonl] | check <entry> <run-dir>');
  process.exitCode = 1;
}
