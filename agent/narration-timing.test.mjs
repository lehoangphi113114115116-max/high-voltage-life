import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {analyzeNarration, timedPhrases} from './narration-timing.mjs';

test('classify real WAV gaps by intent without rejecting long pauses', async t => {
  const folder = await mkdtemp(join(tmpdir(), 'hvl-pacing-test-'));
  t.after(() => rm(folder, {recursive: true, force: true}));
  const wav = join(folder, 'voice.wav');
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=d=2.4:r=48000',
    '-af', "volume=enable='between(t,0.4,0.589)+between(t,1,1.46)':volume=0", wav]);

  const beats = [{startMs: 0, endMs: 1020}, {startMs: 1450, endMs: 2400}];
  const {pacing} = analyzeNarration(wav, beats);
  assert.equal(pacing.status, 'review');
  assert.equal(pacing.gaps.length, 2);
  assert.ok(pacing.gaps[0].durationMs >= 175 && pacing.gaps[0].durationMs <= 200);
  assert.equal(pacing.gaps[1].status, 'review');
  assert.equal(pacing.gaps[1].reason, 'sentence');

  const {pacing: deliberate, active} = analyzeNarration(wav, [{...beats[0], pauseAfterReason: 'reveal'}, beats[1]]);
  assert.equal(deliberate.status, 'passed');
  assert.equal(deliberate.gaps[1].reason, 'reveal');
  assert.equal(active.length, 3);
});

test('allow a long reflection at a question and distinguish a track with no audible speech', async t => {
  const folder = await mkdtemp(join(tmpdir(),'hvl-pacing-test-'));
  t.after(()=>rm(folder,{recursive:true, force:true}));
  const wav = join(folder,'voice.wav');
  const silent = join(folder,'silent.wav');
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','sine=d=2.4:r=48000',
    '-af',"volume=enable='between(t,0.8,1.44)':volume=0",wav]);
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','anullsrc=r=48000:cl=mono','-t','1.5',silent]);
  const beats = [{startMs:0,endMs:835,pauseAfterReason:'question'},{startMs:1420,endMs:2400}];
  const {pacing} = analyzeNarration(wav,beats);
  assert.equal(pacing.status,'passed');
  assert.equal(pacing.gaps[0].reason,'question');
  assert.ok(pacing.gaps[0].durationMs>600);
  assert.equal(analyzeNarration(silent).pacing.status,'revise');
});

test('phrase cues keep the onsets and endings of the WAV-aligned words', () => {
  const words = 'Khi tăng tải, dòng điện tăng.'.split(' ')
    .map((text, i) => ({text, startMs: i*100, endMs: (i+1)*100}));
  assert.deepEqual(timedPhrases(words), [
    {text: 'Khi tăng tải,', startMs: 0, endMs: 300},
    {text: 'dòng điện tăng.', startMs: 300, endMs: 600},
  ]);
});
