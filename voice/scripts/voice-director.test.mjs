import test from 'node:test';
import assert from 'node:assert/strict';
import direction from '../config/narration-direction.json' with {type:'json'};
import energetic from '../config/energetic-science-storyteller-v2.json' with {type:'json'};
import cinematic from '../../agent/video/cinematic-engineering-v3.json' with {type:'json'};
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
  assert.ok(beats[3].speedFactor<beats[0].speedFactor);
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
  assert.deepEqual(plan.beats.map(beat=>beat.contour),['hook-lead','hook-surprise','question']);
  assert.equal(plan.beats[1].pauseAfterMs,direction.pacing.beforeHookQuestionMs);
  assert.equal(plan.beats[1].pauseAfterReason,'suspense');
  assert.equal(plan.beats.map(beat=>beat.displayText).join(' '),text);
});

test('action hook gets energy and sentence pauses follow meaning', () => {
  const {mode, beats} = directNarration('Thành phố bật thêm đèn. Dây dẫn bắt đầu nóng. Tóm lại, hãy so sánh cùng công suất.', value => value, direction);
  assert.equal(mode, 'continuous');
  assert.equal(beats[0].role, 'hook');
  const [min,max] = direction.pacing.sentenceMs;
  assert.ok(beats.slice(0,-1).every(beat=>beat.pauseAfterReason==='sentence' && beat.pauseAfterMs>=min && beat.pauseAfterMs<=max));
  assert.equal(beats.at(-1).pauseAfterMs, 0);
});

test('approved multi-sentence opening uses the hook delivery in one continuous track', () => {
  const text = 'Bạn nối nhà máy với thành phố. Đèn sáng rồi, nhưng càng nhiều nhà bật điện, sợi dây lại càng nóng. Chuyện gì đang xảy ra? Dây dẫn có điện trở.';
  const plan = directNarration(text, value => value, direction, {hookBeats: 3});
  assert.equal(plan.hookBeats, 3);
  assert.deepEqual(plan.beats.map(beat => beat.role), ['intro', 'surprise', 'question', 'explanation']);
  assert.equal(plan.beats[0].pauseAfterReason,'reveal');
  assert.equal(plan.beats[1].pauseAfterReason,'suspense');
  assert.equal(plan.beats[1].emphasis.phrase,'sợi dây lại càng nóng');
  assert.equal(plan.beats[2].contour, 'question');
  assert.equal(plan.beats[2].pauseAfterReason, 'question');
  assert.equal(plan.beats[2].pauseAfterMs, direction.pacing.afterHookQuestionMs);
  assert.equal(plan.beats.map(beat => beat.displayText).join(' '), text);
});

test('engine has a distinct contour for each story role in the production profile', async () => {
  const {default: expressive} = await import('../config/expressive-b.json', {with:{type:'json'}});
  const text = 'Bạn nối một tuyến điện. Ban đầu tải ở mức thấp. Vì thế dây dẫn phát nhiệt. Để giảm phát nhiệt ta nâng áp. Chạy lại, dây tỏa ít nhiệt hơn. Đó là lý do ta dùng máy biến áp.';
  const {beats} = directNarration(text, value=>value,direction);
  assert.deepEqual(beats.map(beat=>beat.role),['hook','setup','consequence','solution','result','conclusion']);
  assert.equal(beats[4].pauseAfterReason,'climax');
  assert.ok(Object.values(direction.roles).every(({contour})=>expressive.curves[contour]));
});


test('the fixed closing uses a friendly delivery without changing its wording', async () => {
  const {default: story} = await import('../../agent/video/story-policy.json',{with:{type:'json'}});
  const introduction='Bạn lắp hai cánh. Vì vậy, tải thay đổi.';
  const {beats} = directNarration(`${introduction} ${story.cta.narration}`,text=>text,direction);
  assert.equal(beats.at(-2).role,'conclusion');
  assert.equal(beats.at(-1).role,'cta');
  assert.equal(beats.at(-1).displayText,story.cta.narration);
  assert.equal(beats.at(-1).pauseAfterMs,0);
});

test('V2 distinguishes successive problems and accents meaningful endings selectively', () => {
  const lines = [
    'Bật bơm lên, nước chạy ngược lên núi!',
    'Sao nước lại chảy lên cao?',
    'Hồ trên giữ thế năng của nước.',
    'Nhưng cất điện để làm gì, nếu mình có thể dùng ngay?',
    'Vậy có lấy lại hết điện ban đầu không?',
    'Thế sao không dùng pin để lưu trữ luôn?',
  ];
  const phases = ['setup','problem','solution','problem','problem','problem'];
  const storyBeats = lines.map((narration,index)=>({phase:phases[index],narration}));
  const {beats} = directNarration(lines.join(' '), value=>value, energetic.direction, {hookBeats:2,storyBeats});
  assert.equal(energetic.selectedVoice,'Quốc Tuấn');
  assert.deepEqual(beats.map(({role})=>role),['surprise','question','solution','microhook','microhook','microhook']);
  assert.deepEqual(beats.slice(3).map(({ending})=>ending.contour),['pivot','open','reveal']);
  assert.doesNotMatch(beats.at(-1).ending.phrase,/luôn$/u);
  assert.equal(beats[0].ending.phrase,'ngược lên núi');
  assert.equal(beats.map(({displayText})=>displayText).join(' '),lines.join(' '));
});

test('Cinematic V3 leaves room to observe results and accepts strategic discovery pauses', () => {
  const line = ['Thành phố bật máy lạnh.', 'Chạy lại, tần số ngừng giảm.', 'Vậy ai kéo tần số về?'];
  const directions = [{line:line[0],role:'hook'}, {line:line[1],role:'result'}, {line:line[2],role:'microhook'}];
  const policy = {...energetic.direction,pacing:cinematic.voice.pacing,
    maxDirectedPauseMs:cinematic.voice.maxDirectedPauseMs};
  const {beats} = directNarration(line.join(' '),value=>value,policy,{directions});
  assert.equal(beats[1].pauseAfterReason,'observe');
  assert.ok(beats[1].pauseAfterMs>=500 && beats[1].pauseAfterMs<=800);
  directions[0].pauseAfter = {ms:840,reason:'climax'};
  assert.equal(directNarration(line.join(' '),value=>value,policy,{directions}).beats[0].pauseAfterMs,840);
  directions[0].pauseAfter.ms = 901;
  assert.throws(()=>directNarration(line.join(' '),value=>value,policy,{directions}),/Khoảng nghỉ/);
});

test('directed boundaries preserve a numeric reveal and every word of the approved hook', () => {
  const lines=['Bạn rất quen thuộc với con số này.', '50 héc!', 'Dựng một đập thủy điện.'];
  const directions=lines.map((line,i)=>({line,role:i===0?'hook':i===1?'surprise':'setup'}));
  const options={hookBeats:2,directions,useDirectedBoundaries:true};
  const {beats}=directNarration(lines.join(' '),text=>text.replace('50','năm mươi'),energetic.direction,options);
  assert.equal(beats[1].displayText,'50 héc!');
  assert.equal(beats[1].spokenText,'năm mươi héc!');
  assert.throws(()=>directNarration(lines.join(' '),text=>text,energetic.direction,
    {...options,directions:directions.slice(1)}),/văn bản đã duyệt/);
});
