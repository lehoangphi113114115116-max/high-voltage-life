import assert from 'node:assert/strict';
import test from 'node:test';
import {planKeywordEmphasis} from './technical-annotations.mjs';

const timed = (text, startMs = 0) => text.split(' ').map((word, index) => ({
  text: word, startMs: startMs + index * 230, endMs: startMs + index * 230 + 220,
}));
const scene = (id, startFrame, endFrame, pictureStartFrame = startFrame) =>
  ({id, startFrame, endFrame, pictureStartFrame, pictureEndFrame: endFrame});

test('uses the full technical phrase and the final WAV cue without leading the words', () => {
  const words = timed('Khi có dòng điện rò, máy sẽ tác động.', 1);
  const [cue] = planKeywordEmphasis(words, [scene('first', 0, 90)], 30, 90);
  assert.equal(cue.sceneId, 'first');
  assert.equal(cue.text, 'DÒNG ĐIỆN RÒ');
  assert.equal(cue.startFrame, 14);
  assert.equal(cue.endFrame, 53);
});

test('copies spoken quantities, skips duplicate terms and does not carry labels into CTA', () => {
  const words = [
    ...timed('Điện áp là 0,4 kV.', 0),
    ...timed('Vẫn là 0,4 kV.', 5000),
    ...timed('Có thể mất điện.', 6950),
  ];
  const cues = planKeywordEmphasis(words, [scene('first', 0, 120), scene('repeat', 145, 190), scene('last', 200, 270)], 30, 240);
  assert.deepEqual(cues.map(cue => cue.text), ['0,4 kV']);
});

test('waits for the picture and omits an unsupported value or a cue without time to read', () => {
  const words = timed('Mất điện rồi điện áp xuống nhanh.', 1000);
  assert.deepEqual(planKeywordEmphasis(words, [scene('late-cut', 30, 100, 35)], 30, 100), []);
  assert.deepEqual(planKeywordEmphasis(timed('Đây là ngắn mạch.'), [scene('short', 0, 24)], 30, 24), []);
});
