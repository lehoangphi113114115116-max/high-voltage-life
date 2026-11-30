import {mkdir, readFile, writeFile} from "node:fs/promises";
import {dirname, resolve} from "node:path";

import {directNarration} from './voice-director.mjs';

const [, , inputArg, outputArg, mode, opening] = process.argv;
if (!inputArg || !outputArg) {
  console.error("Cách dùng: npm run voice:prepare -- <script.txt> <manifest.json>");
  process.exit(1);
}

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
if (mode === '--science-storytelling') {
  const direction = JSON.parse(await readFile(resolve(root, 'voice/config/narration-direction.json'), 'utf8'));
  const hookBeats = opening === undefined ? 0 : Number(opening.match(/^--hook-beats=([1-9]\d*)$/u)?.[1]);
  if (!Number.isSafeInteger(hookBeats)) throw new Error('--hook-beats cần số nhịp mở đầu đã duyệt.');
  narration = directNarration(displayText, pronounce, direction, {hookBeats});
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
