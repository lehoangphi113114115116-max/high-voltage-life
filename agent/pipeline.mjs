#!/usr/bin/env node
import {copyFile, mkdir, mkdtemp, readFile, rename, writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {basename, resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {approvedProject, composition, prepareReview, reviewNames} from './review.mjs';
import {approvedScript, prepareScriptReview, writeScriptPlan} from './script-plan.mjs';
import visualDefaults from './visual-defaults.json' with {type:'json'};
import toolManifest from './tool-manifest.json' with {type:'json'};
import {directTools, inspectTools} from './tool-director.mjs';
import {selectAgentSkills} from './skill-router.mjs';
import {buildStoryboard} from './storyboard.mjs';
import {directFormulas} from './formula-director.mjs';
import {directFootage} from './footage/director.mjs';
import {autonomousFootageLayout} from './footage/layout.mjs';
import {researchTopic} from './research/director.mjs';
import {uploadVideo} from './drive-upload.mjs';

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

const run = (command, commandArgs, options = {}) => {
  const result = spawnSync(command, commandArgs, {
    cwd: root,
    encoding: 'utf8',
    stdio: options.capture ? 'pipe' : 'inherit',
    maxBuffer: 32 * 1024 * 1024,
  });
  if (result.status !== 0) {
    throw new Error(`${command} thất bại (${result.error?.message ?? result.status}).\n${result.stderr ?? ''}`);
  }
  return result.stdout ?? '';
};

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

const probeDuration = (path) => Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', path], {capture: true}).trim());

const speechIntervals = (audioPath, duration) => {
  const result = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', audioPath, '-af', 'silencedetect=noise=-40dB:d=0.12', '-f', 'null', '-'], {cwd: root, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024});
  const log = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
  const starts = [...log.matchAll(/silence_start: ([0-9.]+)/g)].map((match) => Number(match[1]));
  const ends = [...log.matchAll(/silence_end: ([0-9.]+)/g)].map((match) => Number(match[1]));
  const silences = starts.map((start, index) => ({start, end: ends[index] ?? duration}));
  const intervals = [];
  let cursor = 0;
  for (const silence of silences) {
    if (silence.start > cursor) intervals.push({start: cursor, end: silence.start});
    cursor = Math.max(cursor, silence.end);
  }
  if (cursor < duration) intervals.push({start: cursor, end: duration});
  return intervals.length ? intervals : [{start: 0, end: duration}];
};

const buildKaraoke = (text, intervals, duration) => {
  const words = text.split(/\s+/u).filter(Boolean);
  const activeDuration = intervals.reduce((sum, item) => sum + item.end - item.start, 0);
  const weights = words.map((word) => Math.max(1, word.replace(/[^\p{L}\p{N}]/gu, '').length) + (/[.!?]$/u.test(word) ? 4 : /[,;:]$/u.test(word) ? 2 : 0));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const activeToWall = (activeSecond, startOfWord = false) => {
    let remaining = activeSecond;
    for (const interval of intervals) {
      const length = interval.end - interval.start;
      if (remaining < length || (!startOfWord && remaining === length)) return interval.start + remaining;
      remaining -= length;
    }
    return duration;
  };
  let weightCursor = 0;
  return words.map((word, index) => {
    const startActive = (weightCursor / totalWeight) * activeDuration;
    weightCursor += weights[index];
    const endActive = (weightCursor / totalWeight) * activeDuration;
    return {text: word, startMs: Math.round(activeToWall(startActive, true) * 1000), endMs: Math.round(activeToWall(endActive) * 1000)};
  });
};

const qcVideo = (videoPath, expectedFrames) => {
  const raw = run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size,bit_rate', '-show_entries', 'stream=codec_name,codec_type,width,height,r_frame_rate,channels,sample_rate', '-of', 'json', videoPath], {capture: true});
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
  const output = resolve(root, 'out', `hvl-agent-${slug}.mp4`);
  const [entry, id, ...options] = remotionArgs(project, runDir);
  run('node_modules/.bin/remotion', ['render', entry, id, output, ...options,
    '--codec=h264', '--jpeg-quality=95', '--crf=18', '--concurrency=1']);
  const qc = qcVideo(output, project.durationInFrames);
  const report = {status: 'passed', topic, output, audioDuration: project.audioDurationMs / 1000, durationInFrames: project.durationInFrames, karaokeWords: project.karaoke.length, footage:{selected:project.footage.clips.length,requiresEditorialReview:project.footage.requiresEditorialReview,manifest:resolve(runDir,'footage-manifest.json'),credits:resolve(runDir,'footage-credits.txt')}, ...qc};
  await writeFile(resolve(runDir, 'qc.json'), `${JSON.stringify(report, null, 2)}\n`);
  if (process.env.HVL_DRIVE_ENABLED === '1') {
    try { console.log(JSON.stringify({delivery: await uploadVideo(output)})); }
    catch (error) { console.error(`Bàn giao Drive chưa thành công: ${error.message}`); process.exitCode = 1; }
  }
  console.log(JSON.stringify({status: 'completed', topic, category: project.category, output, durationSeconds: project.durationInFrames / project.fps, qc: qc.checks}, null, 2));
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

for (const required of ['node_modules/.bin/remotion', '.venv-tts/bin/python', 'voice/python/synthesize_vieneu.py']) {
  if (!existsSync(resolve(root, required))) throw new Error(`Thiếu thành phần đã cài: ${required}`);
}

const runDir = await mkdtemp(resolve(topicDir, 'draft-'));
const publicSubdir = `generated/review/${slug}/${basename(runDir)}`;
const publicDir = resolve(root, 'public', publicSubdir);
await mkdir(publicDir, {recursive: true});
const profile = classify(topic);
await writeFile(resolve(runDir, 'research.json'), `${JSON.stringify(research, null, 2)}\n`);
const narrationPath = resolve(runDir, 'narration.txt');
const manifestPath = resolve(runDir, 'voice.manifest.json');
const audioPath = resolve(runDir, 'voice.wav');
await writeFile(narrationPath, `${narration}\n`, 'utf8');

run('node', ['voice/scripts/prepare-script.mjs', narrationPath, manifestPath, '--science-storytelling']);
run('.venv-tts/bin/python', ['voice/python/synthesize_vieneu.py', manifestPath, audioPath]);
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const audioDuration = probeDuration(audioPath);
const {fps, width, height} = production;
const durationInFrames = Math.ceil((audioDuration + 0.35) * fps);
const voiceReport = JSON.parse(await readFile(resolve(runDir, 'voice.report.json'), 'utf8'));
const intervals = speechIntervals(audioPath, audioDuration);
const beats = voiceReport.narration?.beats;
const karaoke = beats?.length ? beats.flatMap(beat => {
  const start = beat.startMs / 1000;
  const end = Math.min(audioDuration, beat.endMs / 1000);
  const speech = intervals.map(part => ({start: Math.max(start, part.start), end: Math.min(end, part.end)}))
    .filter(part => part.end > part.start);
  return buildKaraoke(beat.displayText, speech.length ? speech : [{start, end}], end);
}) : buildKaraoke(manifest.displayText, intervals, audioDuration);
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
  narrationTiming: {profile:voiceReport.narration?.profile, alignment:"estimated-words-on-final-wav", beats:beats??[]},
  scriptApproval: {draft: basename(scriptDir), revision},
  scenes: buildStoryboard(karaoke, fps, visualDefaults, {topic, category: profile.id, research, hook, beats: plan.beats}),
  karaoke,
};
const insetLayout = autonomousFootageLayout(project.headline, false, project.scenes.some(scene => scene.visualDirection?.shot));
project.formulas = insetLayout ? directFormulas({scenes:project.scenes,words:karaoke,research,fps,policy:visualDefaults.formulaDirector}) : [];
const formulaScenes = new Set(project.formulas.map(card=>card.sceneId));
const mediaPolicy = visualDefaults.footageDirector;
project.footage = mediaPolicy?.enabled === false
  ? {version:1,clips:[],decisions:[],requiresEditorialReview:false}
  : await directFootage({
    topic,fps,root,layout:insetLayout,
    scenes:project.scenes.map(scene=>({...scene,formula:formulaScenes.has(scene.id)})),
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
  const review = await prepareReview({root, runDir, project, still: (image, frame) => run('node_modules/.bin/remotion',
    ['still', entry, id, image, ...options, `--frame=${frame}`, '--image-format=png', '--scale=0.5'])});
  await publishPointer(latest, runDir);
  console.log(JSON.stringify(review, null, 2));
}
