import assert from 'node:assert/strict';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {runLogged} from './production-log.mjs';
import {summarizeRun} from './report.mjs';

test('keeps progress on disk and retains the failure diagnostic and counters', async t => {
  const runDir = await mkdtemp(join(tmpdir(), 'hvl-optimizer-'));
  t.after(() => rm(runDir, {recursive: true, force: true}));
  const call = args => runLogged({root: runDir, runDir, command: process.execPath, stage: 'fixture', args});
  const info = t.mock.method(console, 'log', () => {});
  call(['-e', 'for (let i=0; i<1000; i++) console.log("frame "+i);']);
  assert.equal(info.mock.callCount(), 1);
  assert.doesNotMatch(info.mock.calls[0].arguments[0], /frame \d/u);
  assert.throws(() => call(['-e', 'console.log("frame 1000"); console.error("Error: fixture failed"); process.exit(3)']),
    error => /fixture failed/u.test(error.message) && !/frame 1000/u.test(error.message));
  const logs = await readdir(join(runDir,'logs'));
  const contents = await Promise.all(logs.map(file => readFile(join(runDir,'logs',file),'utf8')));
  assert.ok(contents.some(log => log.includes('frame 0\n') && log.includes('frame 999\n')));
  const summary = await summarizeRun(runDir);
  assert.equal(summary.trackedCommands, 2);
  assert.equal(summary.failedCommands, 1);
  assert.equal(summary.finalRenders, 0);
  assert.equal(summary.tokens.input_tokens, null);
});

test('reports only token counts explicitly present on completed turns', async t => {
  const runDir = await mkdtemp(join(tmpdir(), 'hvl-usage-'));
  t.after(() => rm(runDir, {recursive: true, force: true}));
  const path = join(runDir,'events.jsonl');
  const events = [
    {type:'turn.completed', usage:{input_tokens:30, cached_input_tokens:3, output_tokens:5}},
    {type:'turn.completed', usage:{input_tokens:40, cached_input_tokens:7, output_tokens:6, reasoning_tokens:1}},
    {type:'turn.started', usage:{input_tokens:100}},
  ];
  await writeFile(path, events.map(item => JSON.stringify(item)).join('\n'));
  await writeFile(join(runDir,'optimizer-run.json'), JSON.stringify({chatToolCalls:8, repairAttempts:2, reusedAssets:['hydro-model']}));
  const summary = await summarizeRun(runDir,path);
  assert.equal(summary.reportedCliTurns, 2);
  assert.deepEqual(summary.tokens, {input_tokens:70, cached_input_tokens:10, output_tokens:11, reasoning_tokens:1});
  assert.equal(summary.turnsWithTokenField.reasoning_tokens, 1);
  assert.equal(summary.chatToolCalls, 8);
  assert.equal(summary.repairAttempts, 2);
  assert.deepEqual(summary.reusedAssets, ['hydro-model']);
  assert.equal(summary.verifiedSavings, null);
});
