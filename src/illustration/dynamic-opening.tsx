import type {ReactNode} from 'react';
import {useCurrentFrame} from 'remotion';

export type OpeningBeat<T> = {frame: number; action: T};

/** Frames use the final voice clock and remain seekable in Remotion. */
export function openingBeatAt<T>(beats: readonly OpeningBeat<T>[], frame: number) {
  const index = beats.findLastIndex(beat => beat.frame <= frame);
  if (index < 0) return null;
  const beat = beats[index];
  const upcoming = beats[index + 1];
  const progress = upcoming ? (frame - beat.frame) / Math.max(1, upcoming.frame - beat.frame) : 1;
  return {action: beat.action, index, progress, elapsed: frame - beat.frame};
}

export function DynamicOpeningSequence<T>({beats, endFrame, children}: {
  beats: readonly OpeningBeat<T>[];
  endFrame: number;
  children: (beat: NonNullable<ReturnType<typeof openingBeatAt<T>>>) => ReactNode;
}) {
  const frame=useCurrentFrame();
  const beat=frame<endFrame?openingBeatAt(beats,frame):null;
  return beat?children(beat):null;
}
