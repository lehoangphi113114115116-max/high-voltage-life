import policy from './technical-annotations.json' with {type: 'json'};

const normalize = text => text.normalize('NFC').toLocaleLowerCase('vi').replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, '');

// Highlight only approved narration, using the existing word alignment of the final WAV.
export function planKeywordEmphasis(words, scenes, fps, endFrame, {extraKeywords = []} = {}) {
  if (!policy.enabled) return [];
  const patterns = [...policy.keywords, ...extraKeywords].map(text => text.trim().split(/\s+/u).map(normalize))
    .filter(tokens => tokens[0]).sort((a, b) => b.length - a.length);
  const tokens = words.map(word => normalize(word.text));
  const minimum = Math.ceil(policy.keywordMinimumSeconds * fps);
  const seen = new Set();
  const cues = [];
  let available = 0;
  for (const scene of scenes) {
    const from = Math.max(scene.startFrame, scene.pictureStartFrame ?? 0, available);
    const until = Math.min(scene.endFrame, scene.pictureEndFrame ?? endFrame, endFrame);
    if (until - from < minimum) continue;
    const matches = words.flatMap((word, index) => {
      const startFrame = Math.ceil(word.startMs * fps / 1000);
      if (startFrame < from || startFrame + minimum > until) return [];
      const pattern = patterns.find(parts => parts.every((part, i) => part === tokens[index + i]));
      // Copy a spoken electrical quantity verbatim. This path does not invent a value.
      const quantityLength = /^\d+(?:[.,]\d+)*(?:kv|v|ma|a|khz|hz|kw|kwh)$/u.test(tokens[index]) ? 1
        : /^\d+(?:[.,]\d+)*$/u.test(tokens[index]) && /^(?:kv|v|ma|a|khz|hz|kw|kwh)$/u.test(tokens[index + 1] ?? '') ? 2 : 0;
      const length = pattern?.length ?? quantityLength;
      if (!length) return [];
      const phrase = words.slice(index, index + length);
      const spokenEnd = Math.ceil(phrase.at(-1).endMs * fps / 1000);
      const key = tokens.slice(index, index + length).join(' ');
      if (spokenEnd > until || seen.has(key)) return [];
      const text = phrase.map(({text}) => text.replace(/^[“"']+|[,.!?;:“”"']+$/gu, '')).join(' ');
      return [{key, length, startFrame, endFrame: Math.min(until, Math.max(spokenEnd, startFrame + Math.ceil(policy.keywordHoldSeconds * fps))),
        text: quantityLength ? text : text.toLocaleUpperCase('vi')}];
    });
    // Keep a single memorable phrase in a scene, preferring a complete technical term.
    const match = matches.sort((a, b) => b.length - a.length || a.startFrame - b.startFrame)[0];
    if (!match) continue;
    const {key, text, startFrame, endFrame: cueEnd} = match;
    seen.add(key);
    available = Math.max(cueEnd, startFrame + Math.ceil(policy.keywordCooldownSeconds * fps));
    cues.push({id: `keyword-${startFrame}`, kind: 'keyword', text, startFrame, endFrame: cueEnd, sceneId: scene.id});
  }
  return cues;
}
