import assert from 'node:assert/strict';
import test from 'node:test';
import {planDynamicOpening, planKeywordEmphasis, planQuestionStickers} from './technical-annotations.mjs';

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

test('abridges a narrated question and keeps it inside the visible beat', () => {
  const words=timed('Nhưng nếu lưới điện lại mất điện giữa lúc tấm pin đang chạy thì sao?');
  const [cue]=planQuestionStickers(words,[{...scene('question',0,120),scriptBeat:{questionLabel:'Mất điện lưới thì sao?'}}],30,120);
  assert.equal(cue?.text,'Mất điện lưới thì sao?');
  assert.equal(cue?.startFrame,0);
  assert.ok(cue.endFrame>1 && cue.endFrame<=Math.round(1.85*30));
  assert.deepEqual(planQuestionStickers(words,[scene('outside',0,30)],30,30),[]);
  const [auto]=planQuestionStickers(timed('Nếu trời nắng mạnh hơn thì phần công suất dư có thể đưa đi đâu?'),
    [scene('surplus',0,130)],30,130);
  assert.equal(auto?.text,'Điện dư đi đâu?');
});

test('stages the opening from frame zero, favoring authored actions in the cadence', () => {
  const beats=planDynamicOpening(timed('Mở đầu tình huống điện có từng hành động cụ thể trên hình.'),[
    {...scene('open',0,300),motionCues:[{frame:43},{frame:89}]},
  ],30,360);
  assert.deepEqual(beats[0],{frame:0,action:'context'});
  assert.equal(beats[1].frame,43);
  assert.equal(beats[2].frame,89);
  assert.ok(beats.every(({frame},i)=>i===0||(frame-beats[i-1].frame>=30 && frame-beats[i-1].frame<=60)));
  assert.ok(beats.at(-1).frame<300);
});
