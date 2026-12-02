export function easedFrame(frame: number, start: number, end: number) {
  if (end <= start) return Number(frame >= start);
  const p = Math.max(0, Math.min(1, (frame - start) / (end - start)));
  return p * p * (3 - 2 * p);
}

export function revealState(frame: number, installFrame: number, assembledFrame: number) {
  return {visible: frame >= installFrame, spread: 1 - easedFrame(frame, installFrame, assembledFrame)};
}
