import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {analyzeNarration, timedPhrases} from './narration-timing.mjs';

test('detect missing pacing and distinguish a deliberate reveal on a real WAV', async t => {
  const folder = await mkdtemp(join(tmpdir(), 'hvl-pacing-test-'));
  t.after(() => rm(folder, {recursive: true, force: true}));
  const wav = join(folder, 'voice.wav');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=d=2.4:r=48000',
    '-af', "volume=enable='between(t,0.4,0.6)+between(t,1,1.46)':volume=0", wav]);

  const beats = [{startMs: 0, endMs: 1020}, {startMs: 1450, endMs: 2400}];
  const {pacing} = analyzeNarration(wav, beats);
  assert.equal(pacing.status, 'revise');
  assert.equal(pacing.gaps.length, 2);
  assert.ok(pacing.gaps[0].durationMs >= 175 && pacing.gaps[0].durationMs <= 225);
  assert.equal(pacing.gaps[1].status, 'revise');

  const {pacing: deliberate, active} = analyzeNarration(wav, [{...beats[0], pauseAfterReason: 'reveal'}, beats[1]]);
  assert.equal(deliberate.status, 'passed');
  assert.equal(deliberate.gaps[1].reason, 'reveal');
  assert.equal(active.length, 3);
});

test('phrase cues keep the onsets and endings of the WAV-aligned words', () => {
  const words = 'Khi tăng tải, dòng điện tăng.'.split(' ')
    .map((text, i) => ({text, startMs: i*100, endMs: (i+1)*100}));
  assert.deepEqual(timedPhrases(words), [
    {text: 'Khi tăng tải,', startMs: 0, endMs: 300},
    {text: 'dòng điện tăng.', startMs: 300, endMs: 600},
  ]);
});
