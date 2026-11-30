const segmenter = new Intl.Segmenter('vi', {granularity:'sentence'});
const reveal = /^(?:hóa ra|thì ra|điều (?:thú vị|bất ngờ|quan trọng)|điểm mấu chốt|bất ngờ thay|không phải đâu)(?=[\s,:.!?]|$)/iu;
const outro = /^(?:tóm lại|nói ngắn gọn|hãy nhớ|điều cần nhớ|chốt lại)(?=[\s,:.!?]|$)/iu;
const openingSurprise = /^(?:bỗng|đột nhiên|ngay lúc đó)(?=[\s,:.!?]|$)/iu;
const phenomenon = /^(?:hãy (?:nhìn|quan sát|tưởng tượng)|thử tưởng tượng|ngay lúc đó|bỗng nhiên|khi ấy)(?=[\s,:.!?]|$)/iu;
const explanation = /^(?:vì |do |bởi |khi |nếu |nguyên lý|cơ chế)/iu;

const classify = (text, index, sentences) => {
  if (/\?$/u.test(text)) return index===0?'hook':'question';
  if (reveal.test(text)) return 'discovery';
  if (outro.test(text) || (index===sentences.length-1 && index>=2 && /^(?:vậy nên|vì vậy|cho nên)(?=[\s,:.!?]|$)/iu.test(text))) return 'conclusion';
  if (phenomenon.test(text) || /!$/u.test(text) || (index===1 && !explanation.test(text))) return 'phenomenon';
  return 'explanation';
};

export function directNarration(display, pronounce, direction, {hookBeats = 0} = {}) {
  const continuous = direction.mode === 'continuous';
  const sentences = [...segmenter.segment(display.replace(/\s+/gu,' '))]
    .map(({segment})=>segment.trim())
    .filter(Boolean);
  if (hookBeats && hookBeats >= sentences.length) throw new Error('Hook phải có nội dung nối tiếp trong cùng track.');
  const beats = sentences.map((displayText,index)=>{
    const inHook = index < hookBeats;
    const role = inHook ? 'hook'
      : direction.roles.intro && index === 0 && openingSurprise.test(sentences[1] ?? '') ? 'intro'
      : direction.roles.intro && index === 1 && openingSurprise.test(displayText) ? 'hook'
      : continuous && index === 0 ? 'hook' : classify(displayText,index,sentences);
    // Add a prosodic boundary only after an unambiguous opening expression.
    const phrased=displayText.replace(/^(hóa ra|thì ra|tóm lại|bất ngờ thay) +(?=[\p{L}\p{N}])/iu,'$1, ');
    const contour = inHook && index > 0 && /\?$/u.test(displayText) ? 'question' : direction.roles[role].contour;
    return {role,displayText,spokenText:pronounce(phrased), ...direction.roles[role], contour};
  });
  if (continuous) {
    const [minimum, maximum] = direction.ordinaryPauseMs;
    for (const [index, beat] of beats.entries()) {
      const next = beats[index + 1];
      if (!next) {
        beat.pauseAfterMs = 0;
      } else if (next.role === 'discovery' && next.pauseBeforeMs > maximum) {
        beat.pauseAfterMs = next.pauseBeforeMs;
        beat.pauseAfterReason = 'reveal';
      } else if (beat.role === 'hook' && openingSurprise.test(beat.displayText) && next.role === 'question') {
        beat.pauseAfterMs = 318;
        beat.pauseAfterReason = 'suspense';
      } else {
        beat.pauseAfterMs = Math.min(maximum, Math.max(minimum, beat.pauseAfterMs, next.pauseBeforeMs ?? 0));
      }
    }
    return {profile: direction.profile, mode: direction.mode, ...(hookBeats ? {hookBeats} : {}), beats};
  }
  return {profile:direction.profile,beats};
}
