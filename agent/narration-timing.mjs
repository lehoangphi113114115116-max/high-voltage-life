import {execFileSync, spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import direction from '../voice/config/narration-direction.json' with {type: 'json'};
import energetic from '../voice/config/energetic-science-storyteller-v2.json' with {type: 'json'};
import master from './video/production-master-v4.json' with {type: 'json'};

function pauseContext(startMs, endMs, beats) {
  const index = beats.findIndex((beat, i) => {
    const next = beats[i+1];
    return next && startMs >= beat.startMs && endMs <= next.endMs
      && startMs <= beat.endMs + 40 && endMs >= next.startMs - 40;
  });
  return beats[index]?.pauseAfterReason ?? (index === -1 ? 'phrase' : 'sentence');
}

export function analyzeNarration(audioPath, beats = [], profile) {
  const pacingPolicy = profile === energetic.direction.profile ? master.voice.pacing : direction.pacing;
  const {phraseMs, sentenceMs, anticipationMs, reflectionMs, resultMs, transitionMs, discoveryMs} = pacingPolicy;
  const pauseRangesMs = {phrase: phraseMs, sentence: sentenceMs, reveal: anticipationMs,
    suspense: anticipationMs, question: reflectionMs, climax: discoveryMs ?? reflectionMs,
    observe: resultMs ?? sentenceMs, transition: transitionMs ?? anticipationMs};
  const duration = Number(execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', audioPath,
  ], {encoding: 'utf8'}).trim());
  if (!Number.isFinite(duration) || duration <= 0) throw new Error('WAV thuyết minh không có thời lượng hợp lệ.');
  // silencedetect reports to stderr, independently of the audio output.
  const result = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', audioPath,
    '-af', `silencedetect=noise=-40dB:d=${phraseMs[0] / 1000}`, '-f', 'null', '-'], {encoding: 'utf8', maxBuffer: 8 * 1024 * 1024});
  if (result.status !== 0) throw new Error('Không đọc được waveform thuyết minh.', {cause: result.error ?? result.stderr});
  const silence = [];
  let start;
  for (const [, kind, seconds] of result.stderr.matchAll(/silence_(start|end):\s*([+-]?[\d.]+(?:e[+-]?\d+)?)/giu)) {
    const time = Math.max(0, Math.min(Number(seconds), duration));
    if (kind === 'start') start = time;
    else if (start !== undefined) {
      silence.push({start, end: time});
      start = undefined;
    }
  }
  if (start !== undefined) silence.push({start, end: duration});
  const active = [];
  let cursor = 0;
  for (const gap of silence) {
    if (gap.start > cursor) active.push({start: cursor, end: gap.start});
    cursor = Math.max(cursor, gap.end);
  }
  if (cursor < duration) active.push({start: cursor, end: duration});
  const gaps = silence.map(gap => {
    const startMs = Math.round(gap.start * 1000);
    const endMs = Math.round(gap.end * 1000);
    const durationMs = endMs - startMs;
    const reason = pauseContext(startMs,endMs,beats);
    const [minimum,maximum] = pauseRangesMs[reason] ?? sentenceMs;
    const edge = startMs === 0 || endMs === Math.round(duration * 1000);
    // The ranges prompt a listening check. Longer gulps of air or strategic
    // silences can be appropriate and do not block production by duration alone.
    const needsListening = edge ? durationMs > sentenceMs[1] : durationMs < minimum || durationMs > maximum;
    return {startMs, endMs, durationMs, reason: edge ? 'edge' : reason, status: needsListening ? 'review' : 'ok'};
  });
  const pacing = {
    status: !active.length ? 'revise' : gaps.some(gap => gap.status === 'review') ? 'review' : 'passed',
    durationMs: Math.round(duration * 1000),
    rangesMs: pauseRangesMs,
    gaps,
  };
  return {duration, active, pacing};
}

export function timedPhrases(words) {
  const phrases = [];
  let first = 0;
  for (const [index, word] of words.entries()) {
    if (index - first >= 6 || /[,;:!?。.]$/u.test(word.text) || index === words.length - 1) {
      const chunk = words.slice(first, index + 1);
      phrases.push({text: chunk.map(item => item.text).join(' '), startMs: chunk[0].startMs, endMs: word.endMs});
      first = index + 1;
    }
  }
  return phrases;
}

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

export function alignNarration(displayText, beats, {duration, active}) {
  const timedBeats = beats.map(beat => {
    const start = beat.startMs / 1000;
    const end = Math.min(duration, beat.endMs / 1000);
    const speech = active.map(part => ({start: Math.max(start, part.start), end: Math.min(end, part.end)}))
      .filter(part => part.end > part.start);
    const words = buildKaraoke(beat.displayText, speech.length ? speech : [{start, end}], end);
    return {beat, words};
  });
  return {
    karaoke: timedBeats.length ? timedBeats.flatMap(({words}) => words) : buildKaraoke(displayText, active, duration),
    beats: timedBeats.map(({beat, words}) => ({...beat, phrases: timedPhrases(words)})),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , audio, voiceReport] = process.argv;
  if (!audio) throw new Error('Cách dùng. node agent/narration-timing.mjs <voice.wav> [voice.report.json]');
  const report = voiceReport ? JSON.parse(await readFile(voiceReport, 'utf8')).narration : undefined;
  const {pacing} = analyzeNarration(audio, report?.beats, report?.profile);
  console.log(JSON.stringify(pacing, null, 2));
  if (pacing.status === 'revise') process.exitCode = 1;
}
