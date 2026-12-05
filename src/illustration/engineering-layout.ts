import {
  CatmullRomCurve3, CurvePath, LineCurve3, QuadraticBezierCurve3, Vector3,
  type Vector3Tuple,
} from 'three';
import {smoothStep} from './motion';

export const residentialWireColors = {
  L: '#c31925',
  N: '#164dbd',
  PE: '#227f3c',
  peStripe: '#e9c425',
  conduit: '#a4aaa3',
};

/** Model a route from explicit terminal and waypoints. Use sag only for supported spans. */
export function engineeringRoute(points: readonly Vector3Tuple[], options: {
  sag?: boolean;
  bendRadius?: number;
} = {}) {
  const {sag = false, bendRadius = .09} = options;
  if (!Number.isFinite(bendRadius) || bendRadius < 0) {
    throw new RangeError('Route bend radius must be finite and nonnegative.');
  }
  const vertices: Vector3[] = [];
  for (const point of points) {
    const vertex = new Vector3(...point);
    if (!vertices.at(-1)?.equals(vertex)) vertices.push(vertex);
  }
  if (vertices.length < 2) throw new RangeError('A route needs two distinct points.');
  if (sag) return new CatmullRomCurve3(vertices);

  const route = new CurvePath<Vector3>();
  let head = vertices[0];
  for (let i = 1; i < vertices.length - 1; i++) {
    const corner = vertices[i];
    const previous = vertices[i - 1];
    const next = vertices[i + 1];
    const inbound = corner.distanceTo(previous);
    const outbound = corner.distanceTo(next);
    const radius = Math.min(bendRadius, inbound * .24, outbound * .24);
    const before = corner.clone().lerp(previous, radius / inbound);
    const after = corner.clone().lerp(next, radius / outbound);

    if (!head.equals(before)) route.add(new LineCurve3(head, before));
    if (!before.equals(after)) route.add(new QuadraticBezierCurve3(before, corner, after));
    head = after;
  }
  route.add(new LineCurve3(head, vertices.at(-1)!));
  return route;
}

export type EngineeringView = {eye: Vector3Tuple; aim: Vector3Tuple; fov: number};

/** Interpolate a motivated camera move on the same clock as the final WAV cues. */
export function engineeringCameraMove(
  from: EngineeringView,
  to: EngineeringView,
  time: number,
  start: number,
  end: number,
  easing: 'smooth' | 'linear' = 'smooth',
): EngineeringView {
  const progress = end > start ? Math.max(0, Math.min(1, (time - start) / (end - start))) : Number(time >= start);
  const weight = easing === 'smooth' ? smoothStep(progress) : progress;
  const blend = (first: number, last: number) => first + (last - first) * weight;
  return {
    eye: [blend(from.eye[0], to.eye[0]), blend(from.eye[1], to.eye[1]), blend(from.eye[2], to.eye[2])],
    aim: [blend(from.aim[0], to.aim[0]), blend(from.aim[1], to.aim[1]), blend(from.aim[2], to.aim[2])],
    fov: blend(from.fov, to.fov),
  };
}
