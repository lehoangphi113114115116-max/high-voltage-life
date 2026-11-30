import defaults from './visual-defaults.json' with {type: 'json'};

const layerLabels = {
  primary: 'Chuyển động chính', secondary: 'Chuyển động phụ và vi mô', environment: 'Nền và môi trường',
  effects: 'Hiệu ứng', transition: 'Nối cảnh',
};
const hasText = value => typeof value === 'string' && !!value.trim();
const tokenize = value => value.normalize('NFC').toLocaleLowerCase('vi').match(/[\p{L}\p{N}]+/gu) ?? [];

function locateCues(words, cues) {
  const tokens = words.flatMap((word, index) => tokenize(word).map(text => ({text, index})));
  let cursor = 0;
  return cues.map(({phrase}) => {
    const search = tokenize(phrase);
    const at = tokens.findIndex((_, index) => index >= cursor
      && search.every((part, offset) => tokens[index+offset]?.text === part));
    if (!search.length || at < 0) throw new Error(`Cụm mốc hình “${phrase}” phải khớp và theo thứ tự lời thoại.`);
    cursor = at + search.length;
    return tokens[at].index;
  });
}

export function validateMotion(beat) {
  const spec = beat.motion;
  if (!spec || !Object.keys(layerLabels).every(key => hasText(spec[key])) || !Array.isArray(spec.cues) || !spec.cues.length) {
    throw new Error('Cần lớp chuyển động chính, phụ, môi trường, hiệu ứng, nối cảnh và mốc hình theo lời thoại.');
  }
  const maxGap = defaults.motion.maxCueGapSeconds;
  let previous = -1;
  for (const cue of spec.cues) {
    const {atSeconds, phrase, change} = cue ?? {};
    if (!hasText(phrase) || !hasText(change) || !Number.isFinite(atSeconds) || atSeconds < 0 || atSeconds >= beat.seconds
      || atSeconds <= previous || atSeconds - Math.max(0, previous) > maxGap + .001) {
      throw new Error(`Mốc đổi hình phải có cụm lời, nằm trong nhịp và cách nhau tối đa ${maxGap} giây.`);
    }
    previous = atSeconds;
  }
  if (beat.seconds - previous > maxGap + .001 || (beat.seconds > maxGap && spec.cues.length < 2)) {
    throw new Error(`Thêm ít nhất một thay đổi hình ở giữa nhịp lời dài hơn ${maxGap} giây.`);
  }
  locateCues(beat.narration.trim().split(/\s+/u), spec.cues);
}

export function alignMotion(spec, words, fps) {
  const indices = locateCues(words.map(word => word.text), spec.cues);
  return spec.cues.map(({phrase, change}, index) => ({phrase, change, frame: Math.round(words[indices[index]].startMs * fps / 1000)}));
}

export function describeMotion(spec, cues) {
  return [
    ...Object.entries(layerLabels).map(([key, label]) => `**${label}.** ${spec[key]}`),
    `**Đổi hình theo lời.** ${cues.join(' · ')}`,
  ];
}
