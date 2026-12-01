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
const pacingCenter = ([min, max]) => Math.round((min + max) / 2);
const phaseRoles = {setup:'setup', operation:'phenomenon', problem:'discovery', cause:'explanation',
  solution:'solution', result:'result', 'technical-reveal':'conclusion'};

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
  if (!transition && !['surprise', 'question', 'discovery', 'microhook'].includes(role)) return undefined;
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

function phraseSpan(text, phrase) {
  const start = typeof phrase === 'string' && phrase.trim() ? text.lastIndexOf(phrase) : -1;
  return start < 0 ? undefined : {phrase, start:start/text.length, end:(start+phrase.length)/text.length};
}

function endingFor(text, role, emphasis, instruction, policy, microhookIndex) {
  if (!policy || instruction === false) return undefined;
  const contour = instruction?.contour ?? (role === 'microhook'
    ? policy.microhookContours[microhookIndex % policy.microhookContours.length]
    : policy.roleContours[role]);
  let span = instruction ? phraseSpan(text, instruction.phrase) : emphasis;
  if (!instruction && (!span || span.start < .50 || span.end < .76) && policy.automaticRoles.includes(role)) {
    const lastClause = text.split(/[,;:–—]/u).at(-1);
    const content = lastClause?.match(/[\p{L}\p{N}]+/gu) ?? [];
    while (/^(?:nha|nhé|nhỉ|chứ|ạ|hả|sao|luôn)$/iu.test(content.at(-1) ?? '')) content.pop();
    const tail = content.slice(-Math.min(3, Math.ceil(content.length/2))).join(' ');
    if (content.length > 1) span = phraseSpan(text, tail);
  }
  const hasContour = Object.values(policy.roleContours).includes(contour) || policy.microhookContours.includes(contour);
  if (!hasContour || !span || span.start < .40 || span.end < .73) {
    if (instruction) throw new Error(`Điểm nhấn cuối câu không hợp lệ: ${instruction.phrase}`);
    return undefined;
  }
  return {...span, contour};
}

function pauseBetween(beat, next, pacing) {
  if (!next) return [0];
  if (pacing.resultMs) {
    if (beat.inHook && next.inHook && next.role === 'surprise') return [pacing.beforeSurpriseMs, 'reveal'];
    if (beat.inHook && next.inHook && next.role === 'question') return [pacing.beforeHookQuestionMs, 'suspense'];
    if (beat.inHook && beat.role === 'question') return [pacing.afterHookQuestionMs, 'question'];
    if (['surprise', 'discovery'].includes(beat.role)) return [pacingCenter(pacing.discoveryMs), 'climax'];
    if (['result', 'solution'].includes(beat.role) && next.role !== 'solution') {
      return [pacingCenter(pacing.resultMs), 'observe'];
    }
    if (['question', 'microhook'].includes(beat.role)) return [pacingCenter(pacing.reflectionMs), 'question'];
    if (['question', 'microhook'].includes(next.role)) return [pacingCenter(pacing.transitionMs), 'transition'];
    if (next.role === 'surprise') return [pacing.beforeSurpriseMs, 'reveal'];
    return [pacingCenter(pacing.sentenceMs), 'sentence'];
  }
  if (['question','microhook'].includes(beat.role)) {
    return [beat.inHook ? pacing.afterHookQuestionMs : beat.pauseAfterMs, 'question'];
  }
  if (next.pauseBeforeMs) return [next.pauseBeforeMs, 'reveal'];
  if (next.role === 'surprise') return [pacing.beforeSurpriseMs, 'reveal'];
  if (beat.role === 'surprise' && next.role === 'question') return [pacing.beforeHookQuestionMs, 'suspense'];
  if (['surprise', 'discovery', 'result'].includes(beat.role)) return [beat.pauseAfterMs, 'climax'];
  return [beat.pauseAfterMs, 'sentence'];
}

export function directNarration(display, pronounce, direction, {hookBeats = 0, directions, storyBeats,
  useDirectedBoundaries = false} = {}) {
  const script = display.replace(/\s+/gu,' ').trim();
  const sentences = useDirectedBoundaries
    ? directions?.map(({line})=>line.trim().replace(/\s+/gu,' ')) ?? []
    : [...segmenter.segment(script)].map(({segment})=>segment.trim()).filter(Boolean);
  if (useDirectedBoundaries && (sentences.some(line=>!line) || sentences.join(' ') !== script)) {
    throw new Error('Ranh giới thu lời phải giữ nguyên đầy đủ văn bản đã duyệt.');
  }
  if (hookBeats && hookBeats >= sentences.length) throw new Error('Hook phải có nội dung nối tiếp trong cùng track.');
  if (directions && (!Array.isArray(directions) || directions.length !== sentences.length
    || directions.some((item, index) => item?.line !== sentences[index]))) {
    throw new Error('Voice Direction Map phải khớp từng câu của kịch bản.');
  }
  if (storyBeats && (!Array.isArray(storyBeats) || storyBeats.length !== sentences.length
    || storyBeats.some((beat, index) => beat.narration.trim().replace(/\s+/gu,' ') !== sentences[index]))) {
    throw new Error('Phân cảnh phải khớp từng câu của lời đọc.');
  }
  const opening = hookBeats || (openingSurprise.test(sentences[1] ?? '')
    ? (/\?$/u.test(sentences[2] ?? '') ? 3 : 2) : 1);
  const hasCta = sentences.at(-1) === story.cta.narration;
  const storyCount = sentences.length - Number(hasCta);
  let microhookIndex = 0;
  let reachedSolution = false;
  const beats = sentences.map((displayText,index)=>{
    const note = directions?.[index];
    let role = note?.role ?? (hasCta && index === storyCount ? 'cta' : classify(displayText,index,storyCount,opening));
    const phase = storyBeats?.[index]?.phase;
    if (!note && index >= opening && direction.sentenceEndings) {
      if (role === 'question' || (phase === 'problem' && reachedSolution)) role = 'microhook';
      else if (role === 'explanation') role = phaseRoles[phase] ?? role;
    }
    reachedSolution ||= phase === 'solution';
    if (!Object.hasOwn(direction.roles, role)) throw new Error(`Vai trò giọng không có trong preset: ${role}`);
    const phrased = displayText.replace(/^(hóa ra|thì ra|tóm lại|bất ngờ thay) +(?=[\p{L}\p{N}])/iu,'$1, ');
    let emphasis = emphasisFor(displayText,role);
    if (note?.emphasis) {
      emphasis = phraseSpan(displayText,note.emphasis);
      if (!emphasis) throw new Error(`Từ nhấn phải có trong câu ${index+1}.`);
    }
    const ending = endingFor(displayText,role,emphasis,note?.ending,direction.sentenceEndings,microhookIndex);
    if (role === 'microhook') microhookIndex++;
    return {role,displayText,spokenText:pronounce(phrased), ...direction.roles[role],
      ...(index < opening ? {inHook:true} : {}), ...(emphasis ? {emphasis} : {}),
      ...(ending ? {ending} : {})};
  });
  for (const [index, beat] of beats.entries()) {
    const [pause, reason] = pauseBetween(beat,beats[index+1],direction.pacing);
    const planned = directions?.[index]?.pauseAfter;
    if (planned && (!beats[index+1] || !Number.isInteger(planned.ms) || planned.ms < 0 || planned.ms > (direction.maxDirectedPauseMs ?? 700)
      || !['sentence','reveal','suspense','question','climax','observe','transition'].includes(planned.reason))) {
      throw new Error(`Khoảng nghỉ trong Voice Direction Map không hợp lệ ở câu ${index+1}.`);
    }
    beat.pauseAfterMs = planned?.ms ?? pause;
    if (reason) beat.pauseAfterReason = planned?.reason ?? reason;
  }
  return {profile: direction.profile, mode: direction.mode, ...(hookBeats ? {hookBeats} : {}), beats};
}
