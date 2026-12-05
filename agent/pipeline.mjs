#!/usr/bin/env node
import {copyFile, mkdir, mkdtemp, readFile, rename, writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {basename, resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {approvedProject, composition, prepareReview, reviewNames} from './review.mjs';
import {approvedScript, prepareScriptReview, scriptFiles, writeScriptPlan} from './script-plan.mjs';
import visualDefaults from './visual-defaults.json' with {type:'json'};
import toolManifest from './tool-manifest.json' with {type:'json'};
import {directTools, inspectTools} from './tool-director.mjs';
import {selectAgentSkills} from './skill-router.mjs';
import {buildStoryboard} from './storyboard.mjs';
import {planDynamicOpening, planKeywordEmphasis, planQuestionStickers} from './video/technical-annotations.mjs';
import {checkVisualMotion} from './video/check-visual-motion.mjs';
import {splitClosing} from './video/closing.mjs';
import {alignNarration, analyzeNarration} from './narration-timing.mjs';
import {directFormulas} from './formula-director.mjs';
import {directFootage} from './footage/director.mjs';
import {autonomousFootageLayout} from './footage/layout.mjs';
import {researchTopic} from './research/director.mjs';
import {uploadVideo} from './drive-upload.mjs';
import {checkRenderTypes, runLogged} from './optimizer/production-log.mjs';
import {summarizeRun} from './optimizer/report.mjs';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const valueAfter = (flag) => {
  const index = args.indexOf(flag);
  return index === -1 ? null : args[index + 1];
};
if (args.includes('--tool-inventory')) {
  console.log(JSON.stringify(await inspectTools(root,toolManifest),null,2));
  process.exit(0);
}
const topic = valueAfter('--topic')?.trim();
if (!topic) {
  console.error('Cách dùng: npm run agent -- --topic "Chủ đề về điện"');
  process.exit(1);
}

const run = (runDir, stage, command, args) => runLogged({root, runDir, stage, command, args});

async function saveOptimizerReport(runDir) {
  const path = resolve(runDir, 'optimizer-report.json');
  await writeFile(path, JSON.stringify(await summarizeRun(runDir), null, 2) + '\n');
  return path;
}

const slugify = (text) => text
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/gi, 'd')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')
  .slice(0, 64) || 'electrical-topic';

const classify = (input) => {
  const normalized = input.toLowerCase();
  const profiles = [
    {id: 'electricity-in-life', words: ['chim', 'điện giật', 'ổ cắm', 'sét', 'đời sống'], audience: 'đại chúng tò mò về điện', depth: 'giải thích trực quan', visual: 'technical-depth-illustration'},
    {id: 'high-voltage-equipment', words: ['máy cắt', 'sf6', 'máy biến áp', 'dao cách ly', 'thiết bị'], audience: 'sinh viên và kỹ thuật viên điện', depth: 'cấu tạo và nguyên lý', visual: 'selective-2.5d-cutaway'},
    {id: 'relay-protection', words: ['87l', 'rơ le', 'bảo vệ', 'so lệch', 'quá dòng'], audience: 'kỹ sư bảo vệ và sinh viên', depth: 'logic bảo vệ chuyên sâu', visual: 'animated-2d-schematic'},
    {id: 'electrical-safety', words: ['an toàn', 'khoảng cách', 'nối đất', 'điện áp bước'], audience: 'người làm việc gần hệ thống điện', depth: 'nguy cơ và hành động an toàn', visual: 'technical-depth-illustration'},
  ];
  return profiles.find((profile) => profile.words.some((word) => normalized.includes(word))) ?? {
    id: 'other-electrical', audience: 'người học kỹ thuật điện', depth: 'tổng quan có kiểm chứng', visual: 'animated-2d-schematic',
  };
};

const qcVideo = (videoPath, expectedFrames) => {
  const raw = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size,bit_rate',
    '-show_entries', 'stream=codec_name,codec_type,width,height,r_frame_rate,channels,sample_rate',
    '-of', 'json', videoPath], {encoding:'utf8', cwd:root});
  const probe = JSON.parse(raw);
  const video = probe.streams.find((stream) => stream.codec_type === 'video');
  const audio = probe.streams.find((stream) => stream.codec_type === 'audio');
  const checks = {
    h264: video?.codec_name === 'h264',
    dimensions: video?.width === 1080 && video?.height === 1920,
    fps: video?.r_frame_rate === '30/1',
    audio: audio?.codec_type === 'audio',
    duration: Number(probe.format.duration) >= expectedFrames / 30 - 0.15,
  };
  if (Object.values(checks).some((value) => !value)) throw new Error(`QC thất bại: ${JSON.stringify(checks)}`);
  return {checks, probe};
};

const approvalRequested = args.includes('--approve');
const scriptApprovalRequested = args.includes('--approve-script');
const approvalFlag = scriptApprovalRequested ? '--approve-script' : '--approve';
const revision = valueAfter(approvalFlag);
const skipReview = args.includes('--skip-review');
const researchOnly = args.includes('--research-only');
if (skipReview && !scriptApprovalRequested) {
  throw new Error('--skip-review chỉ bỏ qua duyệt ảnh và cần --approve-script của kịch bản đã duyệt.');
}
if ((approvalRequested || scriptApprovalRequested) && (!/^[a-f0-9]{64}$/u.test(revision ?? '')
  || (approvalRequested && scriptApprovalRequested) || researchOnly
  || ['--refresh-research', '--research-file', '--script-file', '--plan-file'].some(flag => args.includes(flag)))) {
  throw new Error(`${approvalFlag} cần đúng mã phiên bản của bản duyệt và chủ đề tương ứng.`);
}

const slug = slugify(topic);
const topicDir = resolve(root, 'agent/runs', slug);
const latest = resolve(topicDir, 'latest-review.txt');
const latestScript = resolve(topicDir, 'latest-script.txt');
const production = visualDefaults.production;

async function pendingDirectory(pointer, pattern, label) {
  const pending = (await readFile(pointer, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return '';
  })).trim();
  if (!pattern.test(pending)) throw new Error(`Chưa có ${label} đang chờ duyệt cho chủ đề này.`);
  return resolve(topicDir, pending);
}

async function readInput(flag) {
  const path = valueAfter(flag);
  if (args.includes(flag) && (!path || path.startsWith('--'))) throw new Error(`${flag} cần đường dẫn đến tệp.`);
  return path ? readFile(resolve(path), 'utf8') : undefined;
}

async function publishPointer(pointer, runDir) {
  const staged = resolve(runDir, basename(pointer));
  await writeFile(staged, basename(runDir) + '\n');
  await rename(staged, pointer);
}

function remotionArgs(project, runDir) {
  return ['src/index.ts', composition, `--props=${resolve(runDir, reviewNames.props)}`,
    '--browser-executable=/usr/bin/chromium',
    ...(project.scenes.some(scene => scene.visualDirection?.shot?.renderer === 'breaker-contact-3d') ? ['--gl=swangle'] : []),
    '--is-production=false'];
}

async function renderProject(project, runDir) {
  if (project.narrationTiming?.mode === 'continuous') {
    const {beats, profile} = project.narrationTiming;
    const {pacing} = analyzeNarration(resolve(root, 'public', project.audioPath), beats, profile);
    if (pacing.status === 'revise') throw new Error('Không phát hiện lời đọc trong WAV trước khi xuất. Kiểm tra nguồn âm thanh rồi gửi bản duyệt mới.');
  }
  const output = resolve(root, 'out', `hvl-agent-${slug}.mp4`);
  const [entry, id, ...options] = remotionArgs(project, runDir);
  checkRenderTypes({root, runDir, entry});
  run(runDir, 'render', 'node_modules/.bin/remotion', ['render', entry, id, output, ...options,
    '--codec=h264', '--jpeg-quality=95', '--crf=18', '--concurrency=1']);
  const qc = qcVideo(output, project.durationInFrames);
  if(project.opening?.length){
    qc.openingMotion=checkVisualMotion(output,{to:Math.min(10,project.durationInFrames/project.fps),holdSeconds:2});
    if(qc.openingMotion.intervals.length)throw new Error('Rà lại chuyển động 10 giây đầu: '+JSON.stringify(qc.openingMotion.intervals));
  }
  const report = {status: 'passed', topic, output, audioDuration: project.audioDurationMs / 1000, durationInFrames: project.durationInFrames, annotationCues: project.annotations?.length ?? 0, narrationPacing: project.narrationTiming?.pacing, footage:{selected:project.footage.clips.length,requiresEditorialReview:project.footage.requiresEditorialReview,manifest:resolve(runDir,'footage-manifest.json'),credits:resolve(runDir,'footage-credits.txt')}, ...qc};
  await writeFile(resolve(runDir, 'qc.json'), `${JSON.stringify(report, null, 2)}\n`);
  if (process.env.HVL_DRIVE_ENABLED === '1') {
    try { console.log(JSON.stringify({delivery: await uploadVideo(output)})); }
    catch (error) { console.error(`Bàn giao Drive chưa thành công: ${error.message}`); process.exitCode = 1; }
  }
  console.log(JSON.stringify({status: 'completed', topic, category: project.category, output,
    durationSeconds: project.durationInFrames / project.fps, qc: qc.checks,
    optimizerReport: await saveOptimizerReport(runDir)}, null, 2));
}

if (approvalRequested) {
  const runDir = await pendingDirectory(latest, /^draft-[a-zA-Z0-9]+$/u, 'gói hình ảnh');
  const project = await approvedProject({root, runDir, topic, revision});
  const scriptDir = await pendingDirectory(latestScript, /^script-[a-zA-Z0-9]+$/u, 'kịch bản');
  if (project.scriptApproval?.draft !== basename(scriptDir)) throw new Error('Gói hình ảnh thuộc kịch bản khác.');
  await approvedScript({runDir: scriptDir, topic, revision: project.scriptApproval.revision});
  await renderProject(project, runDir);
  process.exit(process.exitCode ?? 0);
}

if (!scriptApprovalRequested) {
  const sourceRecord = valueAfter('--research-file');
  if (args.includes('--research-file') && (!sourceRecord || sourceRecord.startsWith('--'))) {
    throw new Error('--research-file cần đường dẫn đến hồ sơ đã kiểm chứng.');
  }
  const research = await researchTopic({
    root, topic, refresh: args.includes('--refresh-research'),
    recordPath: sourceRecord ? resolve(sourceRecord) : undefined,
  });
  if (researchOnly) {
    console.log(JSON.stringify(research, null, 2));
    process.exit(0);
  }
  const suppliedScript = (await readInput('--script-file'))?.trim();
  if (suppliedScript === '') throw new Error('--script-file cần có hook và lời thoại.');
  const suppliedPlan = await readInput('--plan-file');
  const plan = suppliedPlan === undefined
    ? await writeScriptPlan({root, topic, research, production, suppliedScript})
    : JSON.parse(suppliedPlan);
  await mkdir(topicDir, {recursive: true});
  const scriptDir = await mkdtemp(resolve(topicDir, 'script-'));
  const review = await prepareScriptReview({runDir: scriptDir, topic, plan, research, production, suppliedScript});
  await publishPointer(latestScript, scriptDir);
  console.log(JSON.stringify(review, null, 2));
  process.exit(0);
}

const scriptDir = await pendingDirectory(latestScript, /^script-[a-zA-Z0-9]+$/u, 'kịch bản');
const {plan, research, hook, narration} = await approvedScript({runDir: scriptDir, topic, revision});
const profile = classify(topic);
const context = {topic, category: profile.id, research, hook, requireThree: Boolean(plan.storyPolicy)};
if (context.requireThree) {
  // Reuse the production renderer selection before spending time synthesizing
  // speech. These temporary timings never enter the storyboard or review.
  const fps = production.fps;
  const plannedWords = plan.beats.filter(beat => beat.phase !== 'cta').flatMap(beat => beat.narration.trim().split(/\s+/u))
    .map((text, i) => ({text, startMs: i*150, endMs: (i+1)*150}));
  buildStoryboard(plannedWords, fps, visualDefaults, {...context, beats: plan.beats.slice(0, -1)});
}

for (const required of ['node_modules/.bin/remotion', '.venv-tts/bin/python', 'voice/python/synthesize_vieneu.py']) {
  if (!existsSync(resolve(root, required))) throw new Error(`Thiếu thành phần đã cài: ${required}`);
}

const runDir = await mkdtemp(resolve(topicDir, 'draft-'));
const publicSubdir = `generated/review/${slug}/${basename(runDir)}`;
const publicDir = resolve(root, 'public', publicSubdir);
await mkdir(publicDir, {recursive: true});
await writeFile(resolve(runDir, 'research.json'), `${JSON.stringify(research, null, 2)}\n`);
const narrationPath = resolve(runDir, 'narration.txt');
const manifestPath = resolve(runDir, 'voice.manifest.json');
const audioPath = resolve(runDir, 'voice.wav');
await writeFile(narrationPath, `${narration}\n`, 'utf8');

run(runDir, 'voice-prepare', 'node', ['voice/scripts/prepare-script.mjs', narrationPath, manifestPath, '--science-storytelling',
  `--story-plan=${resolve(scriptDir, scriptFiles.plan)}`,
  ...(plan.hook ? [`--hook-beats=${plan.hook.beatCount}`] : [])]);
run(runDir, 'tts', '.venv-tts/bin/python', ['voice/python/synthesize_vieneu.py', manifestPath, audioPath]);
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const {fps, width, height} = production;
const voiceReport = JSON.parse(await readFile(resolve(runDir, 'voice.report.json'), 'utf8'));
const beats = voiceReport.narration?.beats ?? [];
const {duration: audioDuration, active, pacing} = analyzeNarration(audioPath, beats, voiceReport.narration?.profile);
await writeFile(resolve(runDir, 'voice-pacing.json'), JSON.stringify(pacing, null, 2) + '\n');
if (pacing.status === 'revise') throw new Error('Không phát hiện lời đọc trong WAV. Kiểm tra nguồn âm thanh trước khi dựng hình.');
if (pacing.status === 'review') console.warn('Nghe lại các mốc trong voice-pacing.json để đánh giá nhịp kể. Giữ khoảng nghỉ có chủ đích.');
const durationInFrames = Math.ceil((audioDuration + 0.35) * fps);
const alignment = alignNarration(manifest.displayText, beats, {duration: audioDuration, active});
const {karaoke} = alignment;
const closing = splitClosing(plan.beats, karaoke, fps, durationInFrames);
await copyFile(audioPath, resolve(publicDir, 'voice.wav'));

const project = {
  topic,
  category: profile.id,
  audience: profile.audience,
  depth: profile.depth,
  visualMode: profile.visual,
  visualDefaults,
  headline: topic.toLocaleUpperCase('vi'),
  hook,
  narration: manifest.displayText,
  spokenNarration: manifest.spokenText,
  research,
  audioPath: `${publicSubdir}/voice.wav`,
  fps,
  width,
  height,
  durationInFrames,
  audioDurationMs: Math.round(audioDuration * 1000),
  narrationTiming: {
    profile: voiceReport.narration?.profile, mode: voiceReport.narration?.mode,
    alignment: 'estimated-words-on-final-wav',
    beats: alignment.beats,
    pacing,
  },
  scriptApproval: {draft: basename(scriptDir), revision},
  scenes: buildStoryboard(closing.words, fps, visualDefaults, {...context, beats: closing.beats, durationInFrames}),
  ...(closing.cta ? {cta: closing.cta} : {}),
  captionMode: 'none',
};
// Keep scene overlays in the overlap between the spoken cue and the picture.
const overlayScenes = project.scenes.map(scene => ({
  ...scene,
  startFrame: Math.max(scene.startFrame, scene.pictureStartFrame ?? scene.startFrame),
  endFrame: Math.min(scene.endFrame, scene.pictureEndFrame ?? scene.endFrame),
}));
const annotationEnd=project.cta?.startFrame ?? durationInFrames;
project.opening=planDynamicOpening(karaoke,project.scenes,fps,annotationEnd);
project.annotations=[
  ...planQuestionStickers(karaoke,project.scenes,fps,annotationEnd),
  ...planKeywordEmphasis(karaoke,project.scenes,fps,annotationEnd),
];
const insetLayout = autonomousFootageLayout(project.headline, false, project.scenes.some(scene => scene.visualDirection?.shot));
project.formulas = insetLayout ? directFormulas({scenes:overlayScenes,words:karaoke,research,fps,policy:visualDefaults.formulaDirector}) : [];
const formulaScenes = new Set(project.formulas.map(card=>card.sceneId));
const mediaPolicy = visualDefaults.footageDirector;
project.footage = mediaPolicy?.enabled === false
  ? {version:1,clips:[],decisions:[],requiresEditorialReview:false}
  : await directFootage({
    topic,fps,root,layout:insetLayout,
    scenes:overlayScenes.map(scene=>({...scene,formula:formulaScenes.has(scene.id)})),
    policy:{mediaKinds:mediaPolicy?.mediaKinds??['video'],maxClips:mediaPolicy?.maxClips??2,maxSeconds:mediaPolicy?.maxSecondsPerClip??5},
  });
project.toolPlan = await directTools({root,project,manifest:toolManifest});
project.skillRouting = selectAgentSkills({topic,category:profile.id,visualMode:profile.visual,sceneTools:project.toolPlan.scenes});
await writeFile(resolve(runDir,'tool-plan.json'),`${JSON.stringify(project.toolPlan,null,2)}\n`);
await writeFile(resolve(runDir,'footage-manifest.json'),`${JSON.stringify(project.footage,null,2)}\n`);
await writeFile(resolve(runDir,'footage-credits.txt'),project.footage.clips.map(c=>`${c.rights.attribution}\nModifications: ${c.rights.modifications}`).join('\n\n')+'\n');
await writeFile(resolve(runDir, 'project.json'), `${JSON.stringify(project, null, 2)}\n`);
await writeFile(resolve(runDir, reviewNames.props), `${JSON.stringify({project}, null, 2)}\n`);

if (await pendingDirectory(latestScript, /^script-[a-zA-Z0-9]+$/u, 'kịch bản') !== scriptDir) {
  throw new Error('Kịch bản đã đổi trong khi chuẩn bị. Hãy trình duyệt bản mới.');
}
await approvedScript({runDir: scriptDir, topic, revision});
if (skipReview) {
  await renderProject(project, runDir);
} else {
  const [entry, id, ...options] = remotionArgs(project, runDir);
  checkRenderTypes({root, runDir, entry});
  const review = await prepareReview({root, runDir, project, still: (image, frame) => run(runDir, 'still', 'node_modules/.bin/remotion',
    ['still', entry, id, image, ...options, `--frame=${frame}`, '--image-format=png', '--scale=0.5'])});
  await publishPointer(latest, runDir);
  console.log(JSON.stringify({...review, optimizerReport: await saveOptimizerReport(runDir)}, null, 2));
}
