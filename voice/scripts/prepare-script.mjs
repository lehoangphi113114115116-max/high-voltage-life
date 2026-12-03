import {mkdir, readFile, writeFile} from "node:fs/promises";
import {dirname, resolve} from "node:path";

import {directNarration} from './voice-director.mjs';
import masterV40 from '../../agent/video/production-master-v4.json' with {type: 'json'};
import masterV41 from '../../agent/video/production-master-v4.1.json' with {type: 'json'};
import masterV50 from '../../agent/video/production-master-v5.json' with {type: 'json'};

const [, , inputArg, outputArg, ...options] = process.argv;
if (!inputArg || !outputArg) {
  console.error("Cách dùng: npm run voice:prepare -- <script.txt> <manifest.json>");
  process.exit(1);
}

const releases = {'v4.0': masterV40, 'v4.1': masterV41, 'v5.0': masterV50};
const version = options.find(option => option.startsWith('--production-master='))?.split('=')[1] ?? 'v5.0';
const master = Object.hasOwn(releases, version) ? releases[version] : undefined;
if (!master) throw new Error(`Production Master không hợp lệ: ${version}`);
const root = process.cwd();
const dictionary = JSON.parse(
  await readFile(resolve(root, "voice/config/pronunciation.vi.json"), "utf8"),
);
const displayText = (await readFile(resolve(root, inputArg), "utf8")).trim();

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pronunciation = [...dictionary]
  .sort((a, b) => b.display.length - a.display.length)
const pronounce = (value) => pronunciation.reduce((text, entry) => {
    const source = entry.match === "regex" ? entry.display : escapeRegExp(entry.display);
    return text.replace(new RegExp(source, entry.flags ?? "giu"), entry.spoken);
  }, value);
const spokenText = pronounce(displayText);

let narration;
const preset = JSON.parse(await readFile(resolve(root, 'voice/config/energetic-science-storyteller-v2.json'), 'utf8'));
const useEnergetic = options.includes('--energetic-v2') || Boolean(preset.selectedVoice);
if (options.includes('--science-storytelling') || useEnergetic) {
  if (useEnergetic && preset.selectedVoice !== master.voice.selectedVoice) {
    throw new Error(`Giọng TTS đã lệch khỏi ${master.name}.`);
  }
  const direction = useEnergetic ? {
    ...preset.direction,
    pacing: master.voice.pacing,
    maxDirectedPauseMs: master.voice.maxDirectedPauseMs,
  }
    : JSON.parse(await readFile(resolve(root, 'voice/config/narration-direction.json'), 'utf8'));
  const opening = options.find(option => option.startsWith('--hook-beats='));
  const mapPath = options.find(option => option.startsWith('--direction-map='))?.slice('--direction-map='.length);
  const planPath = options.find(option => option.startsWith('--story-plan='))?.slice('--story-plan='.length);
  const hookBeats = opening === undefined ? 0 : Number(opening.match(/^--hook-beats=([1-9]\d*)$/u)?.[1]);
  if (!Number.isSafeInteger(hookBeats)) throw new Error('--hook-beats cần số nhịp mở đầu đã duyệt.');
  const directions = mapPath ? JSON.parse(await readFile(resolve(root, mapPath), 'utf8')) : undefined;
  const storyBeats = planPath ? JSON.parse(await readFile(resolve(root, planPath), 'utf8')).beats : undefined;
  const voicePronunciation = useEnergetic ? text => pronounce(text).replace(/\b1 (?=follow\b)/giu, 'một ') : pronounce;
  narration = directNarration(displayText, voicePronunciation, direction, {hookBeats, directions, storyBeats});
  if (useEnergetic) {
    narration.productionPreset = master.id;
    narration.synthesisSpeed = master.voice.speed;
  }
}

const outputPath = resolve(root, outputArg);
await mkdir(dirname(outputPath), {recursive: true});
await writeFile(
  outputPath,
  `${JSON.stringify(
    {
      version: 1,
      profileId: "high-voltage-life-vi",
      language: "vi-VN",
      displayText,
      spokenText,
      ...(narration ? {narration} : {}),
      provider: "disabled",
      synthesisAllowed: false,
    },
    null,
    2,
  )}\n`,
);
console.log(`Đã tạo manifest cục bộ: ${outputPath}`);
