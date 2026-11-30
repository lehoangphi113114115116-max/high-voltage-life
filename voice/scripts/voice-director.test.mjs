import test from 'node:test';
import assert from 'node:assert/strict';
import direction from '../config/narration-direction.json' with {type:'json'};
import {directNarration} from './voice-director.mjs';

test('choose roles per sentence while preserving technical names and caption text',()=>{
  const script='Bạn có biết vì sao rơ le phát tín hiệu? Hãy quan sát máy cắt SF6. Khi tín hiệu đến, máy cắt mở tiếp điểm. Hóa ra vỏ kim loại dẫn điện. Tóm lại hãy kiểm tra mạch trước.';
  const {beats}=directNarration(script,text=>text.replace('SF6','ét ép sáu'),direction);
  assert.deepEqual(beats.map(beat=>beat.role),['hook','phenomenon','explanation','discovery','conclusion']);
  assert.equal(beats.map(beat=>beat.displayText).join(' '),script);
  assert.match(beats[1].spokenText,/máy cắt ét ép sáu/u);
  assert.match(beats[3].spokenText,/^Hóa ra, /u);
  assert.equal(beats[2].pauseAfterMs, beats[3].pauseBeforeMs);
  assert.equal(beats[2].pauseAfterReason, 'reveal');
  assert.ok(beats[4].speedFactor<beats[0].speedFactor);
});
test('respect decimal points and wrapped terminology',()=>{
  const {beats}=directNarration('Điện áp là 22.5 kV ở máy\nbiến áp. Vì sao vậy?',text=>text,direction);
  assert.deepEqual(beats.map(beat=>beat.displayText),['Điện áp là 22.5 kV ở máy biến áp.','Vì sao vậy?']);
  assert.equal(beats[1].role,'question');
});
test('Adam B distinguishes lead-in, unexpected event and question',()=>{
  const text='Bạn đang bơi ngoài biển. Bỗng một tia sét đánh xuống mặt nước. Vì sao bạn vẫn có thể bị điện giật?';
  const plan=directNarration(text,value=>value,direction);
  assert.equal(plan.profile,'expressive-science-storyteller-b');
  assert.deepEqual(plan.beats.map(beat=>beat.contour),['lead','hook','question']);
  assert.equal(plan.beats[1].pauseAfterMs,318);
  assert.equal(plan.beats[1].pauseAfterReason,'suspense');
  assert.equal(plan.beats.map(beat=>beat.displayText).join(' '),text);
});

test('action hook gets energy and ordinary narration keeps short pauses', () => {
  const {mode, beats} = directNarration('Thành phố bật thêm đèn. Dây dẫn bắt đầu nóng. Tóm lại, hãy so sánh cùng công suất.', value => value, direction);
  assert.equal(mode, 'continuous');
  assert.equal(beats[0].role, 'hook');
  assert.ok(beats.slice(0, -1).every(beat => beat.pauseAfterMs >= 100 && beat.pauseAfterMs <= 250));
  assert.equal(beats.at(-1).pauseAfterMs, 0);
});

test('approved multi-sentence opening uses the hook delivery in one continuous track', () => {
  const text = 'Bạn nối nhà máy với thành phố. Bỗng đường dây nóng lên. Chuyện gì đang xảy ra? Dây dẫn có điện trở.';
  const plan = directNarration(text, value => value, direction, {hookBeats: 3});
  assert.equal(plan.hookBeats, 3);
  assert.deepEqual(plan.beats.map(beat => beat.role), ['hook', 'hook', 'hook', 'explanation']);
  assert.equal(plan.beats[2].contour, 'question');
  assert.equal(plan.beats.map(beat => beat.displayText).join(' '), text);
});
