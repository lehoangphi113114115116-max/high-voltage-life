import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import defaults from './visual-defaults.json' with {type: 'json'};
import {approvedScript, prepareScriptReview, scriptFiles, validateScriptPlan} from './script-plan.mjs';
import {alignMotion} from './motion-plan.mjs';
import {buildStoryboard} from './storyboard.mjs';
import story from './video/story-policy.json' with {type:'json'};
import {closingBeat, splitClosing} from './video/closing.mjs';

const research = JSON.parse(await readFile(new URL('./research/verified/39133755555a477a999ee6d39af664f29cc275f5fff3dd88d31e9d6d5f69153d.json', import.meta.url), 'utf8'));
const plan = {problem: 'Tải cần điện xoay chiều.', technicalChecks: ['Đối chiếu đầu ra của pin và bộ biến tần.'], beats: [
  ['setup', 'Bạn đặt một tấm pin ngoài nắng.'],
  ['operation', 'Tế bào quang điện hấp thụ ánh sáng.'],
  ['problem', 'Nhưng phụ tải ở đây cần điện xoay chiều.'],
  ['cause', 'Điện ở đầu ra của tấm pin là điện một chiều.'],
  ['solution', 'Ta thêm bộ chuyển đổi vào giữa pin và phụ tải.'],
  ['result', 'Đầu ra giờ cung cấp điện xoay chiều cho tải.'],
  ['technical-reveal', 'Bộ chuyển đổi này gọi là bộ biến tần.'],
].map(([phase, narration], index) => ({phase, narration, seconds: index ? 4 : 3, framing: index < 2 ? 'wide' : 'diagram',
  visual: 'Thể hiện phần hệ thống đang giải thích.', camera: 'Giữ hướng nhìn.', sound: 'Không dùng.',
  renderer: index < 2 ? '2.5D' : '2D', claims: [index < 2 ? 0 : 1],
  motion: {primary: 'Đổi trạng thái thiết bị.', secondary: 'Nhãn hiện nhẹ.', environment: 'Nền trôi nhẹ.',
    effects: 'Viền sáng.', transition: 'Cắt theo hướng.', cues: [
      {atSeconds: 0, phrase: narration.split(' ')[0], change: 'Chọn thiết bị.'},
      {atSeconds: 2, phrase: narration.split(' ').at(-1), change: 'Đổi trạng thái.'},
    ]}}))};
const score = (value) => ({firstSecond: value, curiosity: value, surprise: value, animation3D: value, connection: value, retention: value});
plan.hook = {selected: 'A', beatCount: 1, candidates: [
  {id: 'A', narration: plan.beats[0].narration, visual: 'Tấm pin bắt sáng.', durationSeconds: 3, scores: score(5)},
  {id: 'B', narration: 'Tấm pin đã có điện mà thiết bị còn im.', visual: 'Thiết bị tối.', durationSeconds: 4, scores: score(4)},
  {id: 'C', narration: 'Nắng chiếu xuống mái nhà, nhưng đường điện vẫn dừng trước thiết bị.', visual: 'Lần theo tuyến dây.', durationSeconds: 5, scores: score(3)},
]};

test('new drafts bind the chosen multi-beat hook to three scored alternatives', () => {
  const beats = structuredClone(plan.beats);
  beats.splice(1, 0, {...beats[0], seconds: 4, narration: 'Có điện rồi, nhưng phần tải vẫn nằm im.',
    motion: {...beats[0].motion, cues: [{atSeconds: 0, phrase: 'Có điện', change: 'Sáng ở đầu vào.'},
      {atSeconds: 2, phrase: 'phần tải', change: 'Giữ tải tắt.'}]}});
  const hook = structuredClone(plan.hook);
  hook.beatCount = 2;
  hook.candidates[0].durationSeconds = 7;
  hook.candidates[0].narration += ' ' + beats[1].narration;
  const revised = {...plan, beats, hook};
  validateScriptPlan(revised, research);
  assert.throws(() => validateScriptPlan({...revised, hook: undefined}, research), /ba hook/u);
  assert.throws(() => validateScriptPlan({...revised, hook: {...hook, selected:'B'}}, research), /điểm cao nhất/u);
  assert.throws(() => validateScriptPlan({...revised, hook: {...hook, beatCount: 1}}, research), /khớp lời thoại/u);
});

test('long beats can hold a focal action while cues stay aligned to words', () => {
  const beat = plan.beats[1];
  const held = {...beat, motion: {...beat.motion, cues:[beat.motion.cues[0]]}};
  validateScriptPlan({...plan, beats:[plan.beats[0], held, ...plan.beats.slice(2)]}, research);
  const outside = {...beat, motion: {...beat.motion, cues:[{...beat.motion.cues[0], atSeconds:beat.seconds}]}};
  assert.throws(() => validateScriptPlan({...plan, beats:[plan.beats[0], outside, ...plan.beats.slice(2)]}, research), /nằm trong nhịp/u);
  const timed = beat.narration.split(' ').map((text, i) => ({text, startMs: 500 + i*100}));
  const cues = alignMotion(beat.motion, timed, 30);
  assert.equal(cues[0].frame, 15);
  assert.equal(cues[1].frame, Math.round(timed.at(-1).startMs*.03));
  assert.throws(() => alignMotion({...beat.motion, cues:beat.motion.cues.toReversed()}, timed, 30), /thứ tự lời thoại/u);
});

test('validate story progression and preserve approved beats on the audio timeline', () => {
  validateScriptPlan(plan, research);
  const newProblem = plan.beats.slice(2, 5);
  validateScriptPlan({...plan, beats: [...plan.beats.slice(0, 5), ...newProblem, ...plan.beats.slice(5)]}, research);
  const missingCause = plan.beats.filter(beat => beat.phase !== 'cause');
  assert.throws(() => validateScriptPlan({...plan, beats: missingCause}, research), /diễn tiến/u);
  const opening = plan.beats[0];
  const generic = {...opening, narration: 'Bạn có biết điều này?', motion: {...opening.motion,
    cues: [opening.motion.cues[0], {...opening.motion.cues[1], phrase: 'này?'}]}};
  assert.throws(() => validateScriptPlan({...plan, beats: [generic, ...plan.beats.slice(1)]}, research), /hook/u);
  assert.throws(() => validateScriptPlan(plan, research, 'Lời thoại khác.'), /nguyên văn/u);
  const words = plan.beats.flatMap(beat => beat.narration.split(/\s+/u))
    .map((text, index) => ({text, startMs: index * 100, endMs: (index + 1) * 100}));
  const build = karaoke => buildStoryboard(karaoke, 30, defaults, {topic: research.topic, research, beats: plan.beats});
  const scenes = build(words);
  assert.deepEqual(scenes.map(scene => scene.scriptBeat), plan.beats);
  assert.equal(scenes[1].visualDirection.shot.framing, 'wide');
  assert.equal(scenes[3].visualDirection.technicalEvidence.claimIndex, 1);
  assert.throws(() => build(words.slice(1)), /không khớp kịch bản/u);
});

test('picture cuts lead or trail speech without moving word timing', () => {
  const beats = plan.beats.map(beat => beat.phase === 'result' ? {...beat, framing: 'wide', renderer: '2.5D'} : beat);
  const words = beats.flatMap(beat => beat.narration.split(/\s+/u))
    .map((text, i) => ({text, startMs: i * 150 + 100, endMs: i * 150 + 215}));
  const durationInFrames = Math.ceil(words.at(-1).endMs * .03) + 11;
  const context = {topic: research.topic, research, beats, durationInFrames};
  const scenes = buildStoryboard(words, 30, defaults, context);
  const original = buildStoryboard(words, 30, {...defaults, motion: {...defaults.motion, audioDriven: false}}, context);
  assert.equal(scenes[0].pictureStartFrame, 0);
  assert.equal(scenes[1].audioEdit, 'motion-continuity');
  assert.equal(scenes[2].audioEdit, 'j-cut');
  assert.ok(scenes[2].pictureStartFrame > scenes[2].startFrame);
  assert.equal(scenes[5].audioEdit, 'l-cut');
  assert.ok(scenes[5].pictureStartFrame < scenes[4].endFrame);
  assert.deepEqual(scenes.map(({startFrame, endFrame}) => [startFrame, endFrame]),
    original.map(({startFrame, endFrame}) => [startFrame, endFrame]));
  assert.ok(scenes.slice(0, -1).every((scene, i) => scene.pictureEndFrame === scenes[i+1].pictureStartFrame));
  assert.equal(scenes.at(-1).pictureEndFrame, durationInFrames);
});

test('script approval is tied to the reviewed document, plan and evidence', async t => {
  const runDir = await mkdtemp(join(tmpdir(), 'hvl-script-test-'));
  t.after(() => rm(runDir, {recursive: true, force: true}));
  const topic = research.topic;
  const candidate = {...plan, beats: plan.beats.map((beat,i) => i === 4 ? {...beat, renderer:'3D'} : beat)};
  await assert.rejects(prepareScriptReview({runDir, topic, plan, research, production: defaults.production}), /Three\.js 3D/u);
  const review = await prepareScriptReview({runDir, topic, plan: candidate, research, production: defaults.production});
  assert.equal(review.status, 'awaiting-script-approval');
  const document = await readFile(review.scriptAndStoryboard, 'utf8');
  assert.match(document, /0\.0–3\.0 giây/u);
  assert.match(document, /Checklist kiểm chứng kỹ thuật/u);
  assert.match(document, /PV Cells 101/u);
  const approve = () => approvedScript({runDir, topic, revision: review.revision});
  const approved = await approve();
  assert.equal(approved.narration, [...plan.beats.map(beat => beat.narration),story.cta.narration].join('\n'));
  assert.match(document, /Mời tương tác/u);
  const closing = approved.plan.beats.at(-1);
  assert.equal(closing.narration, story.cta.narration);
  assert.throws(() => validateScriptPlan({...approved.plan, beats: [...approved.plan.beats, closing]}, research), /CTA cố định/u);
  assert.throws(() => validateScriptPlan({...approved.plan, beats: approved.plan.beats.slice(0,-1)}, research), /CTA cố định/u);
  const resultIndex = approved.plan.beats.findIndex(beat => beat.phase === 'result');
  const unresolved = [
    ...approved.plan.beats.slice(0, resultIndex),
    ...approved.plan.beats.filter(beat => ['problem', 'cause'].includes(beat.phase)),
    ...approved.plan.beats.slice(resultIndex),
  ];
  assert.throws(() => validateScriptPlan({...approved.plan, beats: unresolved}, research), /giải đáp vấn đề/u);
  for (const file of Object.values(scriptFiles)) {
    const path = join(runDir, file);
    const original = await readFile(path, 'utf8');
    await writeFile(path, original + '\n');
    await assert.rejects(approve(), /không còn hợp lệ/u);
    await writeFile(path, original);
  }
});


test('the closing uses the approved words and keeps the last background active', () => {
  const beats = [...plan.beats,closingBeat(plan.beats.at(-1))];
  const words = beats.flatMap(beat => beat.narration.split(' '))
    .map((text,i)=>({text,startMs:i*180,endMs:(i+1)*180}));
  const duration = Math.ceil(words.at(-1).endMs*.03)+11;
  const split = splitClosing(beats,words,30,duration);
  assert.deepEqual(split.beats,plan.beats);
  assert.equal(split.words.at(-1).text,plan.beats.at(-1).narration.split(' ').at(-1));
  assert.equal(split.cta.commentFrame,Math.round(words.find(word=>word.text==='comment').startMs*.03));
  assert.equal(split.cta.followFrame,Math.round(words.find(word=>word.text==='1').startMs*.03));
  const scenes = buildStoryboard(split.words,30,defaults,{beats:split.beats, research, durationInFrames:duration});
  assert.equal(scenes.at(-1).pictureEndFrame,split.cta.endFrame);
  assert.throws(() => splitClosing(beats,words.slice(0,-1),30,duration), /Timestamp CTA/u);
  const requiresThree = plan.beats.map((beat,i)=>i===4 ? {...beat,renderer:'3D'} : beat);
  assert.throws(() => buildStoryboard(split.words,30,defaults,{beats:requiresThree, research, requireThree:true}),
    /cần composition Three\.js/u);
});
