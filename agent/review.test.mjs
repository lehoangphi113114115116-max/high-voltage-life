import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {approvedProject, prepareReview, reviewFrame, reviewNames} from './review.mjs';

const scene = {id: 'demo', text: 'Tiếp điểm tách.', startFrame: 5, endFrame: 100,
  visualDirection: {shot: {renderer: 'breaker-contact-3d', framing: 'detail', action: 'open-contacts', actionFrame: 80}}};
const project = {topic: 'Máy cắt', hook: 'Máy cắt mở bằng cách nào?', fps: 30, width: 1080, height: 1920,
  durationInFrames: 110, audioPath: 'voice.wav', scenes: [scene], formulas: [], footage: {clips: []},
  visualDefaults: {styleName: 'Colorful Technical Animation'}, research: {sources: []}};

test('review still captures the planned overlay or the action after its cue', () => {
  assert.equal(reviewFrame(project, scene), 94);
  const withFormula = {...project, formulas: [{sceneId: scene.id, startFrame: 36, endFrame: 58}]};
  assert.equal(reviewFrame(withFormula, scene), 46);
});

test('approval accepts the reviewed inputs and rejects a changed or missing frame', async t => {
  const root = await mkdtemp(join(tmpdir(), 'hvl-review-test-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  await mkdir(join(root, 'public'));
  await writeFile(join(root, 'public', project.audioPath), 'fixture audio');
  await writeFile(join(root, reviewNames.props), JSON.stringify({project}));
  await assert.rejects(approvedProject({root, runDir: root, topic: project.topic, revision: 'missing'}), /không còn hợp lệ/u);
  const review = await prepareReview({root, runDir: root, project, still: (path, frame) => writeFileSync(path, String(frame))});
  assert.equal(review.status, 'awaiting-approval');
  assert.equal(await readFile(review.frames[0], 'utf8'), '94');
  assert.match(await readFile(review.scriptAndStoryboard, 'utf8'), /Hook.*Máy cắt mở bằng cách nào\?/u);
  assert.deepEqual(await approvedProject({root, runDir: root, topic: project.topic, revision: review.revision}), project);
  await assert.rejects(approvedProject({root, runDir: root, topic: 'Chủ đề khác', revision: review.revision}), /không còn hợp lệ/u);
  await writeFile(review.frames[0], 'new frame');
  await assert.rejects(approvedProject({root, runDir: root, topic: project.topic, revision: review.revision}), /không còn hợp lệ/u);
  await rm(review.frames[0]);
  await assert.rejects(approvedProject({root, runDir: root, topic: project.topic, revision: review.revision}), /không còn hợp lệ/u);
});


test('the CTA receives its own review frame on the continuing final shot', async t => {
  const root=await mkdtemp(join(tmpdir(),'hvl-cta-review-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const withCta={...project,durationInFrames:200,scenes:[{...scene,pictureEndFrame:200}],
    cta:{startFrame:110,commentFrame:128,followFrame:170,endFrame:200}};
  await mkdir(join(root,'public'));
  await writeFile(join(root,'public',project.audioPath),'fixture audio');
  await writeFile(join(root,reviewNames.props),JSON.stringify({project:withCta}));
  const review=await prepareReview({root,runDir:root,project:withCta,still:(path,frame)=>writeFileSync(path,String(frame))});
  assert.equal(review.frames.length,2);
  assert.equal(await readFile(review.frames[0],'utf8'),'94');
  assert.equal(await readFile(review.frames[1],'utf8'),'179');
  assert.match(await readFile(review.scriptAndStoryboard,'utf8'),/CTA trên cảnh kết/u);
});
