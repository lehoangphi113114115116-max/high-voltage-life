import story from '../../agent/video/story-policy.json' with {type: 'json'};

const segmenter = new Intl.Segmenter('vi', {granularity:'sentence'});
const reveal = /^(?:hóa ra|thì ra|điều (?:thú vị|bất ngờ|quan trọng)|điểm mấu chốt|bất ngờ thay|không phải đâu)(?=[\s,:.!?]|$)/iu;
const outro = /^(?:tóm lại|nói ngắn gọn|hãy nhớ|điều cần nhớ|chốt lại|đó là (?:lý do|cách)|đó chính là)(?=[\s,:.!?]|$)/iu;
const openingSurprise = /^(?:bỗng(?: nhiên)?|đột nhiên|ngay lúc đó)(?=[\s,:.!?]|$)/iu;
const pivot = /(?:^|[\s,;])(?:nhưng|tuy nhiên|bỗng(?: nhiên)?|đột nhiên|cho đến khi|hóa ra|thì ra)(?=[\s,:.!?]|$)/iu;
const phenomenon = /^(?:hãy (?:nhìn|quan sát|tưởng tượng)|thử tưởng tượng|ngay lúc đó|khi ấy)(?=[\s,:.!?]|$)/iu;
const setup = /^(?:lúc (?:mới|đầu)|ban đầu|trước hết|giả sử|bạn (?:đặt|lắp|nối|dựng))(?=[\s,:.!?]|$)/iu;
const consequence = /^(?:hệ quả|hậu quả|kéo theo|vì thế|do đó|lúc này|kết quả là)(?=[\s,:.!?]|$)/iu;
const solution = /^(?:giải pháp|cách (?:xử lý|khắc phục)|để (?:giảm|khắc phục|xử lý|giải quyết)|ta (?:thêm|lắp|đổi|nâng|hạ)|ngay sau nhà máy, ta)(?=[\s,:.!?]|$)/iu;
const result = /^(?:sau khi (?:lắp|nâng|hạ|đổi)|chạy lại|thế là|giờ thì)(?=[\s,:.!?]|$)/iu;

function classify(text, index, count, hookBeats) {
  if (index < hookBeats) {
    if (/\?$/u.test(text) && hookBeats > 1) return 'question';
    if (pivot.test(text) || openingSurprise.test(text) || reveal.test(text) || /!$/u.test(text)) return 'surprise';
    return hookBeats > 1 && index === 0 ? 'intro' : 'hook';
  }
  if (/\?$/u.test(text)) return 'question';
  if (reveal.test(text)) return 'discovery';
  if (outro.test(text) || (index === count-1 && /^(?:vậy nên|vì vậy|cho nên)(?=[\s,.!?…]|$)/iu.test(text))) return 'conclusion';
  if (openingSurprise.test(text)) return 'discovery';
  if (consequence.test(text)) return 'consequence';
  if (solution.test(text)) return 'solution';
  if (result.test(text)) return 'result';
  if (setup.test(text)) return 'setup';
  if (phenomenon.test(text) || /!$/u.test(text)) return 'phenomenon';
  return 'explanation';
}

function emphasisFor(text, role) {
  const transition = pivot.exec(text);
  if (!transition && !['surprise', 'question', 'discovery'].includes(role)) return undefined;
  const start = transition ? transition.index + transition[0].length : 0;
  const clauses = text.slice(start).split(/[,;:]/u).map(clause=>clause.trim()).filter(Boolean);
  const chunk = transition?.index === 0 ? clauses[0] : clauses.at(-1);
  const words = chunk?.match(/[\p{L}\p{N}]+/gu) ?? [];
  if (words.length < 2) return undefined;
  const phrase = (role === 'question' ? words.slice(-4) : transition?.index === 0 ? words.slice(0,5) : words.slice(-5)).join(' ');
  const index = text.lastIndexOf(phrase);
  if (index === -1) return undefined;
  return {phrase, start: index/text.length, end: (index+phrase.length)/text.length};
}

function pauseBetween(beat, next, pacing) {
  if (!next) return [0];
  if (beat.role === 'question') return [beat.inHook ? pacing.afterHookQuestionMs : beat.pauseAfterMs, 'question'];
  if (next.pauseBeforeMs) return [next.pauseBeforeMs, 'reveal'];
  if (next.role === 'surprise') return [pacing.beforeSurpriseMs, 'reveal'];
  if (beat.role === 'surprise' && next.role === 'question') return [pacing.beforeHookQuestionMs, 'suspense'];
  if (['surprise', 'discovery', 'result'].includes(beat.role)) return [beat.pauseAfterMs, 'climax'];
  return [beat.pauseAfterMs, 'sentence'];
}

export function directNarration(display, pronounce, direction, {hookBeats = 0} = {}) {
  const sentences = [...segmenter.segment(display.replace(/\s+/gu,' '))]
    .map(({segment})=>segment.trim())
    .filter(Boolean);
  if (hookBeats && hookBeats >= sentences.length) throw new Error('Hook phải có nội dung nối tiếp trong cùng track.');
  const opening = hookBeats || (openingSurprise.test(sentences[1] ?? '')
    ? (/\?$/u.test(sentences[2] ?? '') ? 3 : 2) : 1);
  const hasCta = sentences.at(-1) === story.cta.narration;
  const storyCount = sentences.length - Number(hasCta);
  const beats = sentences.map((displayText,index)=>{
    const role = hasCta && index === storyCount ? 'cta' : classify(displayText,index,storyCount,opening);
    const phrased = displayText.replace(/^(hóa ra|thì ra|tóm lại|bất ngờ thay) +(?=[\p{L}\p{N}])/iu,'$1, ');
    const emphasis = emphasisFor(displayText,role);
    return {role,displayText,spokenText:pronounce(phrased), ...direction.roles[role],
      ...(index < opening ? {inHook:true} : {}), ...(emphasis ? {emphasis} : {})};
  });
  for (const [index, beat] of beats.entries()) {
    const [pause, reason] = pauseBetween(beat,beats[index+1],direction.pacing);
    beat.pauseAfterMs = pause;
    if (reason) beat.pauseAfterReason = reason;
  }
  return {profile: direction.profile, mode: direction.mode, ...(hookBeats ? {hookBeats} : {}), beats};
}
