import assert from 'node:assert/strict';
import {copyFile, mkdir, readFile, rename, writeFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {alignNarration, analyzeNarration, timedPhrases} from '../../../agent/narration-timing.mjs';
import {alignMotion} from '../../../agent/motion-plan.mjs';
import {splitClosing} from '../../../agent/video/closing.mjs';

const episode = import.meta.dirname;
const root = resolve(episode, '../../..');
const runPath = process.argv[2];
assert.ok(runPath, 'Truyền thư mục chứa kịch bản và WAV đã tổng hợp.');
const run = resolve(runPath);
const read = async (filename) => JSON.parse(await readFile(join(run, filename), 'utf8'));
const write = (filename, value) => writeFile(filename, JSON.stringify(value, null, 2) + '\n');
const plan = await read('approved-plan.json');
const report = await read('voice.report.json');
const wav = join(run, 'voice.wav');
const voiceBeats = report.narration.beats;
assert.equal(report.voice, 'Quốc Tuấn');
assert.equal(report.narration.profile, 'energetic-science-storyteller-v2');
assert.equal(report.narration.mode, 'continuous');
assert.deepEqual(voiceBeats.map(beat => beat.displayText), plan.beats.map(beat => beat.narration));
const audio = analyzeNarration(wav, voiceBeats, report.narration.profile);
assert.notEqual(audio.pacing.status, 'revise');

const fps = 30;
const durationInFrames = Math.ceil((audio.duration + .35) * fps);
const {karaoke} = alignNarration(report.displayText, voiceBeats, audio);
const {cta} = splitClosing(plan.beats, karaoke, fps, durationInFrames);
assert.ok(cta.commentFrame > cta.startFrame && cta.followFrame > cta.commentFrame);

const captions = [];
const beats = [];
let cursor = 0;
for (const [index, beat] of plan.beats.entries()) {
  const count = beat.narration.split(/\s+/u).length;
  const words = karaoke.slice(cursor, cursor + count);
  assert.equal(words.map(word => word.text).join(' '), beat.narration);
  cursor += count;
  const cues = alignMotion(beat.motion, words, fps);
  beats.push({
    start: voiceBeats[index].startMs / 1000, end: voiceBeats[index].endMs / 1000,
    cues: cues.map(cue => cue.frame / fps),
  });
  const sizes = timedPhrases(words).map(phrase => phrase.text.split(' ').length);
  for (const [i, size] of sizes.entries()) {
    if (size < 3 && i > 0 && sizes[i-1] > 3) {
      const moved = Math.min(3 - size, sizes[i-1] - 3);
      sizes[i] += moved;
      sizes[i-1] -= moved;
    }
  }
  let fragmentStart = 0;
  for (const size of sizes) {
    const fragment = words.slice(fragmentStart, fragmentStart + size);
    captions.push({
      start: fragment[0].startMs / 1000,
      end: fragment.at(-1).endMs / 1000 + .15,
      words: fragment.map(word => ({text: word.text, start: word.startMs / 1000, end: word.endMs / 1000})),
    });
    fragmentStart += size;
  }
}
for (const [i, caption] of captions.entries()) {
  if (captions[i+1]) caption.end = Math.min(caption.end, captions[i+1].start);
}
assert.equal(cursor, karaoke.length);
assert.deepEqual(captions.flatMap(({words}) => words.map(({text}) => text)), karaoke.map(({text}) => text));
assert.ok(beats.every(({start,end,cues},index) => start < end
  && (index === 0 || start >= beats[index-1].end)
  && cues.every(time => time >= start - 1/fps && time <= end + 1/fps)));

const audioAsset = 'generated/pumped-storage/quoc-tuan-v2.wav';
const media = join(root, 'public', audioAsset);
await mkdir(resolve(media, '..'), {recursive: true});
const timeline = {audioAsset, durationInFrames, beats, captions, cta};
await write(join(run, 'pacing.json'), audio.pacing);
await write(join(run, 'alignment.json'), {duration: audio.duration, voice: report.voice, speed: report.speed,
  wordCount: karaoke.length, karaoke, beats, cta});
await write(join(run, 'timeline.json'), timeline);
await copyFile(wav, media);
const timingFile = join(episode, 'timing.json');
await write(timingFile + '.next', timeline);
await rename(timingFile + '.next', timingFile);
console.log(JSON.stringify({seconds: audio.duration, frames: durationInFrames, voice: report.voice,
  wordCount: karaoke.length, cueCount: beats.flatMap(beat => beat.cues).length, pacing: audio.pacing.status}));
