import policy from './technical-annotations.json' with {type: 'json'};

const normalize = text => text.normalize('NFC').toLocaleLowerCase('vi').replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, '');

// Highlight only approved narration, using the existing word alignment of the final WAV.
export function planKeywordEmphasis(words, scenes, fps, endFrame, {extraKeywords = []} = {}) {
  if (!policy.enabled) return [];
  const patterns = [...policy.keywords, ...extraKeywords].map(text => text.trim().split(/\s+/u).map(normalize))
    .filter(tokens => tokens[0] && tokens.length <= policy.typography.maxKeywordWords).sort((a, b) => b.length - a.length);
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
      const quantityLength = /^\d+(?:[.,]\d+)*(?:kv|v|ma|a|khz|hz|w|kw|kwh)$/u.test(tokens[index]) ? 1
        : /^\d+(?:[.,]\d+)*$/u.test(tokens[index]) && /^(?:kv|v|ma|a|khz|hz|w|kw|kwh)$/u.test(tokens[index + 1] ?? '') ? 2 : 0;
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


export function planQuestionStickers(words, scenes, fps, endFrame) {
  if (!policy.enabled) return [];
  const abbreviations = [
    [/(?:^|\s)(?:nếu|khi) mất điện lưới/iu, 'Mất điện lưới thì sao?'],
    [/(?:thiếu|còn thiếu).+(?:từ đâu|lấy ở đâu)/iu, 'Phần thiếu lấy từ đâu?'],
    [/(?:^|\s)(?:điện|công suất) dư.+đâu/iu, 'Điện dư đi đâu?'],
    [/(?:giới hạn|hạn chế) phát ngược/iu, 'Giới hạn phát ngược?'],
    [/phối hợp.+(?:thế nào|ra sao)/iu, 'Hai nguồn phối hợp thế nào?'],
  ];
  return scenes.flatMap(scene=>{
    const start=Math.max(scene.startFrame,scene.pictureStartFrame??0);
    const end=Math.min(scene.endFrame,scene.pictureEndFrame??endFrame,endFrame);
    const sentence=words.filter(word=>word.startMs*fps/1000>=start-1&&word.endMs*fps/1000<=end+1);
    if(!sentence.at(-1)?.text.endsWith('?'))return [];
    const prior=sentence.findLastIndex((word,i)=>i<sentence.length-1&&/[.!?]$/u.test(word.text));
    const question=sentence.slice(prior+1);
    const speech=question.map(word=>word.text).join(' ');
    const concise=scene.scriptBeat?.questionLabel??abbreviations.find(([pattern])=>pattern.test(speech))?.[1]??
      (question.length<=8?speech:undefined);
    if(!concise)return [];
    const startFrame=Math.max(start,Math.ceil(question[0].startMs*fps/1000));
    const endCue=Math.min(end+Math.round(.24*fps),scene.pictureEndFrame??endFrame,endFrame,
      startFrame+Math.round(policy.typography.questionHoldSeconds*fps));
    if(endCue-startFrame<Math.ceil(.70*fps))return [];
    return [{id:`question-${startFrame}`,kind:'question',text:concise,startFrame,endFrame:endCue,sceneId:scene.id}];
  });
}

// Favor authored motion at the spoken cue. Between explicit cues, stage existing scenery and
// the already selected subject at natural word starts, without introducing a new technical claim.
export function planDynamicOpening(words, scenes, fps, durationInFrames) {
  const cap=Math.min(durationInFrames,Math.round(policy.dynamicOpening.seconds*fps));
  const min=Math.round(policy.dynamicOpening.minBeatSeconds*fps);
  const max=Math.round(policy.dynamicOpening.maxBeatSeconds*fps);
  const actions=['context','subject','trace','focus','result'];
  const beats=[{frame:0,action:actions[0]}];
  const cues=scenes.flatMap(scene=>[scene.pictureStartFrame??scene.startFrame,
    ...((scene.motionCues??[]).map(cue=>cue.frame))]).sort((a,b)=>a-b);
  const speech=words.map(word=>Math.ceil(word.startMs*fps/1000));
  for(let frame=0;frame+min<cap;){
    const from=frame+min, until=Math.min(frame+max,cap-1);
    const next=cues.find(value=>value>=from&&value<=until) ??
      speech.find(value=>value>=from+Math.round(.38*fps)&&value<=until) ?? until;
    if(next>=cap||cap-next<Math.round(.45*fps))break;
    frame=next;
    beats.push({frame,action:actions[1+(beats.length-1)%(actions.length-1)]});
  }
  return beats;
}
