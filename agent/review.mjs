import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {resolve} from 'node:path';
import formulas from '../src/formula/catalog.json' with {type: 'json'};
import {describeMotion} from './motion-plan.mjs';

export const reviewNames = {document: 'review.md', props: 'render-props.json', receipt: 'review.json'};
export const composition = 'HVL-AUTONOMOUS-EXPLAINER';

const timestamp = (frame, fps) => (frame / fps).toFixed(2);
const frameName = index => `frames/canh-${String(index + 1).padStart(2, '0')}.png`;
const middle = ({startFrame, endFrame}) => Math.floor((startFrame + endFrame - 1) / 2);

export function reviewFrame(project, scene) {
  const shot = scene.visualDirection?.shot;
  const overlay = project.footage?.clips.find(item => item.sceneId === scene.id)
    ?? project.formulas?.find(item => item.sceneId === scene.id);
  const area = {startFrame: scene.pictureStartFrame ?? scene.startFrame, endFrame: scene.pictureEndFrame ?? scene.endFrame};
  if (project.cta && scene === project.scenes.at(-1)) {
    area.endFrame = Math.max(area.startFrame + 1, Math.min(area.endFrame, project.cta.startFrame));
  }
  const annotation = project.annotations?.find(item => item.sceneId === scene.id);
  const frame = overlay ? middle(overlay) : shot?.actionFrame == null
    ? middle(annotation ?? area) : Math.max(middle(area), shot.actionFrame + Math.ceil(.45 * project.fps));
  // Preserve the intended shot even if rounded sentence boundaries share a frame.
  const next = project.scenes[project.scenes.indexOf(scene) + 1];
  const last = Math.min(area.endFrame - 1, (next?.pictureStartFrame ?? next?.startFrame ?? project.durationInFrames) - 1);
  return Math.max(area.startFrame, Math.min(last, frame, project.durationInFrames - 1));
}

const framing = {wide: 'toàn cảnh', detail: 'cận cảnh', diagram: 'góc nhìn sơ đồ'};
const transitions = {none: 'mở cảnh', 'match-cut': 'cắt nối cùng điểm nhìn', 'directional-reveal': 'hé lộ theo hướng', 'cross-dissolve': 'chuyển mờ'};
const audioEdits = {'j-cut': 'J-Cut', 'l-cut': 'L-Cut', 'motion-continuity': 'nối chuyển động'};
const cameras = {'parallax-dolly': 'tiến máy theo lớp', 'macro-track': 'bám chi tiết', 'diagram-push': 'tiến vào sơ đồ'};
const actions = {land: 'chim đáp xuống', perch: 'chim đậu, nền chuyển động', 'compare-paths': 'so sánh đường dẫn',
  'open-contacts': 'tiếp điểm tách', 'relay-signal': 'tín hiệu rơ le chạy trên sơ đồ', 'trace-energy': 'vệt năng lượng chạy dọc dây',
  illustrate: 'các lớp minh họa dịch chuyển theo góc nhìn'};

export function reviewDocument(project, frames) {
  const sections = project.scenes.map((scene, i) => {
    const shot = scene.visualDirection?.shot;
    const type = shot?.renderer === 'breaker-contact-3d' ? '3D' : shot?.renderer === 'svg' ? '2D' : '2.5D';
    const cards = project.formulas.filter(card => card.sceneId === scene.id);
    const footage = project.footage.clips.filter(clip => clip.sceneId === scene.id);
    const visuals = [type, framing[shot?.framing], shot?.technicalCue ? 'sơ đồ điện thế' : null].filter(Boolean).join(' · ');
    const motion = [
      actions[shot?.action], cameras[scene.camera], transitions[shot?.transition ?? scene.transition], audioEdits[scene.audioEdit],
    ].filter(Boolean).join(' · ');
    return [
      `## Cảnh ${i + 1} · ${timestamp(scene.pictureStartFrame ?? scene.startFrame, project.fps)}–${timestamp(scene.pictureEndFrame ?? scene.endFrame, project.fps)} giây`,
      `**Mục đích.** ${scene.purpose ?? scene.text}`,
      `**Lời thoại.** ${scene.text}`,
      ...(scene.scriptBeat ? [
        `**Hành động theo kịch bản · ${scene.scriptBeat.renderer}.** ${scene.scriptBeat.visual}`,
        `**Camera và âm thanh dự kiến.** ${scene.scriptBeat.camera} · ${scene.scriptBeat.sound}`,
      ] : []),
      ...(scene.scriptBeat?.motion ? describeMotion(scene.scriptBeat.motion, (scene.motionCues ?? [])
        .map(cue => `${timestamp(cue.frame, project.fps)}s · “${cue.phrase}” → ${cue.change}`)) : []),
      `**Hình ảnh.** ${visuals}.`,
      ...(project.annotations ?? []).filter(item => item.sceneId === scene.id).map(item =>
        `**Nhãn kỹ thuật.** ${timestamp(item.startFrame, project.fps)}–${timestamp(item.endFrame, project.fps)} giây · ${item.text}`),
      `**Chuyển động và chuyển cảnh.** ${motion}.`,
      `**Công thức.** ${cards.map(card => {
        const math = formulas[card.id];
        return `${math.left} = ${math.right.join('')} · ${math.units}`;
      }).concat(shot?.technicalCue ? ['Hiệu điện thế giữa hai điểm'] : []).join(' · ') || 'Không dùng.'}`,
      `**Footage hoặc ảnh thật.** ${footage.map(clip => `${clip.kind === 'image' ? 'Ảnh' : 'Footage'} · [${clip.rights.title ?? clip.rights.creator}](${clip.rights.sourceUrl}) · ${clip.rights.license}`).join(' · ') || 'Không dùng.'}`,
      `![Cảnh ${i + 1} · ${visuals}](${frames[i]})`,
    ].join('\n\n');
  });
  return [
    `# ${project.topic}`,
    `Phong cách **${project.visualDefaults.styleName}** · ${project.width} × ${project.height} · ${timestamp(project.durationInFrames, project.fps)} giây`,
    `**Hook.** ${project.hook}`,
    ...(project.narrationTiming?.pacing ? ['**Nhịp lời.** Xem [kiểm tra waveform](voice-pacing.json) và nghe WAV cuối trước khi xuất.'] : []),
    ...sections,
    ...(project.opening?.length>2 ? ['## Chuyển động 10 giây đầu',
      'Mốc các hành động · '+project.opening.map(beat=>timestamp(beat.frame,project.fps)).join(' · ')+' giây.',
      '![Nhịp mở đầu](frames/opening-1.png)',
      '![Diễn biến cuối đoạn mở](frames/opening-2.png)'] : []),
    ...(project.cta ? [
      '## CTA trên cảnh kết',
      `Bình luận · ${timestamp(project.cta.commentFrame, project.fps)} giây. Follow · ${timestamp(project.cta.followFrame, project.fps)} giây.`,
      `![CTA trên bối cảnh đang chuyển động](${frames.at(-1)})`,
    ] : []),
    ...(project.scenes.some(scene => scene.motionCues?.length) ? ['## Kiểm tra chuyển động trước khi xuất',
      '- [ ] Phát thử quanh các mốc hình và nghe lời. Kiểm tra cả câu dài và các khung đầu, cuối cảnh.',
      '- [ ] Rà ảnh tĩnh toàn màn hình khoảng một giây, chuyển động trùng lặp và cảnh 3D thiếu thay đổi góc nhìn hoặc chiều sâu.',
      '- [ ] Kiểm tra lớp chính, lớp phụ, camera và môi trường. Bổ sung hoặc giảm hiệu ứng theo khả năng đọc hình.'] : []),
    '## Nguồn kỹ thuật',
    ...project.research.sources.map(source => `- [${source.title}](${source.url})`),
    'Chờ phản hồi về lời thoại và các khung hình. Lời duyệt hoặc yêu cầu chỉnh sửa áp dụng cho bản này.',
  ].join('\n\n') + '\n';
}

async function fingerprint(root, runDir, project, frames) {
  const hash = createHash('sha256');
  const inputs = [
    resolve(runDir, reviewNames.props), resolve(runDir, reviewNames.document),
    ...frames.map(frame => resolve(runDir, frame)),
    resolve(root, 'public', project.audioPath),
    ...project.footage.clips.map(clip => resolve(root, 'public', clip.src)),
  ];
  for (const file of new Set(inputs)) {
    const fileHash = createHash('sha256');
    for await (const chunk of createReadStream(file)) fileHash.update(chunk);
    hash.update(fileHash.digest());
  }
  return hash.digest('hex');
}

export async function prepareReview({root, runDir, project, still}) {
  await mkdir(resolve(runDir, 'frames'), {recursive: true});
  const frames = project.scenes.map((_, index) => frameName(index));
  for (const [index, scene] of project.scenes.entries()) {
    still(resolve(runDir, frames[index]), reviewFrame(project, scene));
  }
  if (project.opening?.length>2) {
    for (const [i,beat] of [project.opening[1],project.opening.at(-1)].entries()) {
      const file='frames/opening-'+(i+1)+'.png';
      frames.push(file);
      still(resolve(runDir,file),Math.min(project.durationInFrames-1,beat.frame+Math.round(.32*project.fps)));
    }
  }
  if (project.cta) {
    const file = 'frames/cta.png';
    frames.push(file);
    still(resolve(runDir, file), Math.min(project.cta.endFrame-1, project.cta.followFrame + Math.ceil(.28*project.fps)));
  }
  const document = resolve(runDir, reviewNames.document);
  await writeFile(document, reviewDocument(project, frames));
  const revision = await fingerprint(root, runDir, project, frames);
  await writeFile(resolve(runDir, reviewNames.receipt), JSON.stringify({revision, frames}, null, 2) + '\n');
  return {status: 'awaiting-approval', topic: project.topic, revision, scriptAndStoryboard: document,
    frames: frames.map(frame => resolve(runDir, frame))};
}

export async function approvedProject({root, runDir, topic, revision}) {
  try {
    const receipt = JSON.parse(await readFile(resolve(runDir, reviewNames.receipt), 'utf8'));
    const {project} = JSON.parse(await readFile(resolve(runDir, reviewNames.props), 'utf8'));
    if (project.topic === topic && receipt.revision === revision
      && await fingerprint(root, runDir, project, receipt.frames) === revision) return project;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  throw new Error('Bản duyệt không còn hợp lệ. Hãy xuất lại kịch bản và ảnh, rồi chờ người dùng duyệt phiên bản mới.');
}
