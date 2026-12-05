import type {ReactNode} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {TechnicalLabel} from '../components/technical';
import {colors} from '../theme';
import {layoutAnnotations, type AnnotationRect, type AnnotationSide, type ScreenPoint} from './annotation-layout';
import {smoothStep} from './motion';
import policy from '../../agent/video/technical-annotations.json';

const tones = {
  technical: colors.technicalBlue, warning: colors.arcOrange, fault: colors.red,
  restored: colors.green, neutral: colors.white,
};

const iconPaths = {
  question: 'M8.2 8a4 4 0 1 1 6.5 3.1c-1.6 1.3-2.7 2.1-2.7 4.1 M12 19h.01',
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10z M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  battery: 'M2 7h18v10H2z M22 10v4M11 8.5l-2 4h4l-2 3',
  wave: 'M2 12q3-10 5 0t5 0 5 0 5 0',
  lightning: 'M13 2 5 13h6l-1 9 9-12h-6z',
  warning: 'M12 3 2 21h20z M12 9v5 m0 3h.01',
  cross: 'M5 5l14 14 M19 5 5 19',
  check: 'm4 12 5 5L20 6',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20zm0 4v6l4 2',
  bulb: 'M8 17c0-3-3-3-3-7a7 7 0 1 1 14 0c0 4-3 4-3 7z M9 21h6',
};

type Kind = 'device' | 'technical' | 'action' | 'keyword' | 'question' | 'measurement' | 'warning' | 'status' | 'tracking';

type Cue = {
  id: string;
  kind: Kind;
  /** Inclusive start and exclusive end, in frames of the current Remotion timeline. */
  startFrame: number;
  endFrame: number;
  /** Earliest frame at which the 3D event actually occurs. */
  actionFrame?: number;
  anchor?: ScreenPoint;
  target?: string;
  side?: AnnotationSide;
  icon?: keyof typeof iconPaths;
  tone?: keyof typeof tones;
  priority?: number;
  subjectBounds?: AnnotationRect;
};

export type TechnicalAnnotationCue = Cue & (
  {kind: Exclude<Kind, 'measurement'>; text: string} |
  {kind: 'measurement'; source: string; unit: string; decimals?: number; samples: readonly {frame: number; value: number}[]}
);

type BadgeProps = {
  children: ReactNode; color: string; icon?: keyof typeof iconPaths;
  scale: number; emphasis?: boolean;
};

export function TechnicalCallout({children, color, icon, scale, emphasis = false}: BadgeProps) {
  return <TechnicalLabel color={color} style={{
    boxSizing: 'border-box', width: '100%', height: '100%', minWidth: 0,
    padding: `0 ${12 * scale}px`, gap: 7 * scale, fontFamily: policy.typography.font, fontSize: (emphasis ? policy.typography.emphasisPx : policy.typography.labelPx) * scale,
    fontWeight: 800, letterSpacing: 0, borderRadius: 8 * scale, borderWidth: scale,
    backgroundColor: '#0a1626ee', opacity: 1, scale: 1,
  }}>
    {icon && <AnimatedMicroIcon icon={icon} size={20 * scale}/>}
    <span style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{children}</span>
  </TechnicalLabel>;
}

export const DeviceLabel = (props: BadgeProps) => <TechnicalCallout {...props}/>;
export const ActionLabel = (props: BadgeProps) => <TechnicalCallout {...props}/>;
export const ObjectTrackingLabel = (props: BadgeProps) => <TechnicalCallout {...props}/>;
export const KeywordEmphasis = (props: BadgeProps) => <TechnicalCallout {...props} emphasis/>;
export const SmartKeyword = KeywordEmphasis;
export const QuestionSticker = (props: BadgeProps) => <TechnicalCallout {...props} emphasis icon={props.icon ?? 'question'}/>;
export const TrackingSticker = ObjectTrackingLabel;
export function AnimatedMicroIcon({icon,size=22,progress=1}: {
  icon:keyof typeof iconPaths; size?:number; progress?:number;
}) {
  const p=Math.max(0,Math.min(1,progress));
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
    style={{display:'block',flexShrink:0,opacity:.45+.55*p,transform:`scale(${.84+.16*p})`}}>
    <path d={iconPaths[icon]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}
export const NumberCounter=({value,unit='',decimals=0}: {value:number;unit?:string;decimals?:number})=>{
  const digits=Math.min(3,Math.max(0,decimals));
  const label=new Intl.NumberFormat('vi-VN',{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value);
  return <span style={{fontVariantNumeric:'tabular-nums'}}>{label}{unit&&` ${unit}`}</span>;
};
export const WarningIndicator = (props: BadgeProps) => <TechnicalCallout {...props} icon={props.icon ?? 'warning'}/>;
export const StatusIndicator = (props: BadgeProps) => <TechnicalCallout {...props} icon={props.icon ?? 'check'}/>;
export const MeasurementLabel = (props: BadgeProps) => <TechnicalCallout {...props}/>;

const badges = {
  device: DeviceLabel, technical: TechnicalCallout, action: ActionLabel, keyword: SmartKeyword, question: QuestionSticker,
  measurement: MeasurementLabel, warning: WarningIndicator, status: StatusIndicator, tracking: ObjectTrackingLabel,
};

export function AnimatedLeaderLine({from, to, color, progress, scale}: {
  from: ScreenPoint; to: ScreenPoint; color: string; progress: number; scale: number;
}) {
  return <g stroke={color}>
    <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
      strokeWidth={1.5 * scale} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress}/>
    <circle cx={from.x} cy={from.y} r={3.5 * scale} fill={colors.navy} strokeWidth={1.5 * scale}/>
  </g>;
}

function measurementText(cue: Extract<TechnicalAnnotationCue, {kind: 'measurement'}>, frame: number) {
  const {samples, source, decimals = 0, unit} = cue;
  if (!source.trim() || !samples.length || samples.some((sample, i) =>
    !Number.isFinite(sample.value) || !Number.isFinite(sample.frame) || (i > 0 && sample.frame <= samples[i - 1].frame))) return null;
  const after = samples.findIndex(sample => sample.frame > frame);
  const start = samples[after < 0 ? samples.length - 1 : Math.max(0, after - 1)];
  const next = after > 0 ? samples[after] : start;
  const digits = Math.min(3, Math.max(0, decimals));
  const t = start === next ? 0 : (frame - start.frame) / (next.frame - start.frame);
  const value = start.value + (next.value - start.value) * t;
  return `${new Intl.NumberFormat('vi-VN', {minimumFractionDigits: digits, maximumFractionDigits: digits}).format(value)} ${unit}`;
}

/** Render outside the ThreeCanvas on the same frame. Resolve target IDs from the scene pose for this frame. */
export function TechnicalAnnotations({cues, resolveAnchor, reserved = []}: {
  cues: readonly TechnicalAnnotationCue[];
  resolveAnchor?: (target: string, frame: number) => ScreenPoint | null;
  reserved?: readonly AnnotationRect[];
}) {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const scale = width / 1080;
  const active = cues.flatMap(cue => {
    const start = Math.max(cue.startFrame, cue.actionFrame ?? cue.startFrame);
    if (frame < start || frame >= cue.endFrame) return [];
    // A hidden or occluded tracked object must never fall back to a stale static pin.
    const anchor = cue.target ? resolveAnchor?.(cue.target, frame) : cue.anchor;
    const focus=cue.kind==='keyword'||cue.kind==='question';
    if ((!focus || cue.target) && !anchor) return [];
    const text = cue.kind === 'measurement' ? measurementText(cue, frame) : cue.text.trim();
    if (!text) return [];
    const icon = cue.icon ?? (cue.kind === 'question' ? 'question' : cue.kind === 'warning' ? 'warning' : cue.kind === 'status' ? 'check' : undefined);
    const labelWidth = Math.min(focus?510:430, Math.max(90, 30 + Array.from(text).length * (focus ? 17 : 15) + (icon ? 27 : 0)));
    return [{
      cue, start, text, icon, subjectBounds: cue.subjectBounds, anchor: anchor ?? {x: width * .45, y: height * .27},
      width: labelWidth * scale, height: (focus ? 56 : 47) * scale,
      side: cue.side ?? (focus ? 'below' as const : undefined),
      leader: !focus || Boolean(cue.target),
      priority: cue.priority ?? (cue.kind === 'question' ? 4 : cue.kind === 'keyword' ? 0 : cue.kind === 'warning' ? 3 : 2),
    }];
  });
  return <svg width={width} height={height} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {layoutAnnotations(active, width, height, reserved).map(({item, rect, lineEnd}) => {
      const {cue, start, anchor, text, icon, leader} = item;
      const duration = cue.endFrame - start;
      const fade = Math.max(1, Math.min(fps * policy.typography.enterSeconds, duration / 3));
      const reveal = smoothStep((frame - start + 1) / fade);
      const opacity = reveal * smoothStep((cue.endFrame - frame) / fade);
      const color = tones[cue.tone ?? (cue.kind === 'warning' ? 'warning' : cue.kind === 'status' ? 'restored' : cue.kind === 'keyword' || cue.kind === 'question' ? 'neutral' : 'technical')];
      const Badge = badges[cue.kind];
      const popScale = (cue.kind === 'keyword' ? .92 : .98) + (cue.kind === 'keyword' ? .08 : .02) * reveal;
      return <g key={cue.id} opacity={opacity}>
        {leader && <AnimatedLeaderLine from={anchor} to={lineEnd} color={color} progress={reveal} scale={scale}/>}
        <foreignObject {...rect}>
          <div style={{width: '100%', height: '100%', transform: `scale(${popScale})`}}>
            <Badge color={color} icon={icon} scale={scale}>{text}</Badge>
          </div>
        </foreignObject>
      </g>;
    })}
  </svg>;
}
