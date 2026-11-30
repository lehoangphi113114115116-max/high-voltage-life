import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import story from '../../agent/video/story-policy.json';
import {colors, technicalFont} from '../theme';

export type ClosingCtaTiming = {
  startFrame: number;
  commentFrame: number;
  followFrame: number;
  endFrame: number;
};

export function ClosingCta({timing}: {timing: ClosingCtaTiming}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < timing.startFrame || frame >= timing.endFrame) return null;
  const enter = (start: number) => {
    const amount = interpolate(frame, [start, start+Math.max(1, .22*fps)], [0, 1], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    });
    return {opacity: amount, transform: `translateY(${(1-amount)*12}px)`};
  };

  return <div style={{
    position: 'absolute', top: 270, left: 70, right: 70, pointerEvents: 'none',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18,
    color: colors.white, fontFamily: technicalFont, fontSize: 28, fontWeight: 800,
  }}>
    <span style={{...enter(timing.startFrame), color: colors.yellow, padding: '13px 20px',
      borderRadius: 20, background: colors.navy}}>{story.cta.channel}</span>
    {[
      {label:'Bình luận', start: timing.commentFrame, icon:'M5 5h26v18H16l-7 6v-6H5z'},
      {label:'Follow', start: timing.followFrame, icon:'M18 8v19M8 18h20'},
    ].map(({label,start,icon})=><span key={label} style={{...enter(start), padding: '13px 18px', borderRadius: 20,
      background: colors.navy, display:'flex', alignItems:'center', gap:10}}>
      <svg width={34} height={34} viewBox="0 0 36 36" aria-hidden="true">
        <path d={icon} fill="none" stroke={colors.technicalBlue} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round"/>
      </svg>
      {label}
    </span>)}
  </div>;
}
