import test from 'node:test';
import assert from 'node:assert/strict';
import {easedFrame, revealState} from './timing.ts';

test('a solution is hidden until its cue, then assembles and stays assembled', () => {
  assert.deepEqual(revealState(15, 16, 53), {visible: false, spread: 1});
  assert.deepEqual(revealState(16, 16, 53), {visible: true, spread: 1});
  assert.deepEqual(revealState(34.5, 16, 53), {visible: true, spread: 0.5});
  assert.deepEqual(revealState(74, 16, 53), {visible: true, spread: 0});
});

test('seeking directly to a frame gives the same pose regardless of render order', () => {
  const frame = easedFrame(30, 10, 45);
  assert.ok(frame > 0 && frame < 1);
  assert.equal(easedFrame(74, 10, 45), 1);
  assert.equal(easedFrame(0, 10, 45), 0);
  assert.equal(easedFrame(30, 10, 45), frame);
  assert.equal(easedFrame(19, 20, 20), 0);
  assert.equal(easedFrame(20, 20, 20), 1);
});
