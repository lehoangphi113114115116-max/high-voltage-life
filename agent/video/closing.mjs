import story from './story-policy.json' with {type: 'json'};
import {alignMotion} from '../motion-plan.mjs';

const {cta} = story;

export function closingBeat(previous) {
  return {
    phase: 'cta', seconds: cta.estimatedSeconds, narration: cta.narration, claims: [],
    framing: previous.framing, renderer: previous.renderer,
    visual: `Tiếp tục cảnh kết đang chuyển động. Hiện tên ${cta.channel}, biểu tượng bình luận và Follow theo lời đọc.`,
    camera: 'Tiếp tục chuyển động camera của cảnh kết.',
    sound: 'Quốc Tuấn đọc thân thiện, gần gũi, giữ nhịp nói tự nhiên.',
    motion: {
      primary: previous.motion.primary,
      secondary: 'Hiện nhận diện và hai biểu tượng theo từng cụm mời tương tác.',
      environment: previous.motion.environment,
      effects: 'Hiện dần và dịch nhẹ, chừa vùng karaoke.',
      transition: 'Giữ nguyên cảnh, nối chuyển động và lời.',
      cues: [
        {atSeconds: 0, phrase: 'Các bạn', change: `Tên ${cta.channel} xuất hiện nhẹ.`},
        {atSeconds: 2.35, phrase: cta.commentCue, change: 'Hiện biểu tượng bình luận.'},
        {atSeconds: 4.45, phrase: cta.followCue, change: 'Hiện biểu tượng Follow.'},
      ],
    },
  };
}

export function splitClosing(beats, words, fps, durationInFrames) {
  const closing = beats.at(-1);
  if (closing?.phase !== 'cta') return {beats, words};
  const tokens = cta.narration.split(' ');
  const tail = words.slice(-tokens.length);
  if (tail.map(word => word.text).join(' ') !== cta.narration) {
    throw new Error('Timestamp CTA không khớp lời thoại đã duyệt.');
  }
  const [start, comment, follow] = alignMotion(closing.motion, tail, fps);
  return {
    beats: beats.slice(0, -1),
    words: words.slice(0, -tokens.length),
    cta: {startFrame: start.frame, commentFrame: comment.frame, followFrame: follow.frame, endFrame: durationInFrames},
  };
}
