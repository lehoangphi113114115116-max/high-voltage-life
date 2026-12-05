import {Matrix4, Raycaster, Vector2, Vector3, type Camera, type Object3D, type Vector3Tuple} from 'three';
import policy from '../../agent/video/technical-annotations.json';

export type ScreenPoint = {x: number; y: number};
export type AnnotationRect = ScreenPoint & {width: number; height: number};
export type AnnotationSide = 'right' | 'left' | 'above' | 'below';

export type ObjectAnnotationAnchor = {
  /** World point in composition units unless an object supplies the local coordinate system. */
  point: Vector3Tuple;
  object?: Object3D;
};

function isVisible(object: Object3D) {
  for (let node: Object3D | null = object; node; node = node.parent) {
    if (!node.visible) return false;
  }
  return true;
}

/** Project the same pose used by the frame's Three.js scene onto the SVG overlay. */
export function projectAnnotationAnchor(
  anchor: ObjectAnnotationAnchor,
  camera: Camera,
  viewport: AnnotationRect,
  occluders: readonly Object3D[] = [],
): ScreenPoint | null {
  const {object} = anchor;
  if (object && !isVisible(object)) return null;
  object?.updateWorldMatrix(true, false);
  camera.updateWorldMatrix(true, false);
  const world = new Vector3(...anchor.point);
  if (object) world.applyMatrix4(object.matrixWorld);
  const view = world.clone().applyMatrix4(new Matrix4().copy(camera.matrixWorld).invert());
  if (view.z >= 0) return null;
  const ndc = view.applyMatrix4(camera.projectionMatrix);
  if (![ndc.x, ndc.y, ndc.z].every(value => Number.isFinite(value) && Math.abs(value) <= 1)) return null;

  if (occluders.length) {
    const ray = new Raycaster();
    ray.layers.mask = camera.layers.mask;
    ray.setFromCamera(new Vector2(ndc.x, ndc.y), camera);
    ray.far = ray.ray.origin.distanceTo(world) - .001;
    for (const blocker of occluders) blocker.updateWorldMatrix(true, true);
    const occluded = ray.intersectObjects([...occluders], true).some(hit => {
      if (!isVisible(hit.object)) return false;
      for (let node: Object3D | null = hit.object; node; node = node.parent) {
        if (node === object) return false;
      }
      return true;
    });
    if (occluded) return null;
  }
  return {x: viewport.x + (ndc.x + 1) * viewport.width / 2, y: viewport.y + (1 - ndc.y) * viewport.height / 2};
}

const sides: AnnotationSide[] = ['right', 'left', 'above', 'below'];
const contains = (r: AnnotationRect, p: ScreenPoint) =>
  p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height;
const grow = (r: AnnotationRect, n: number): AnnotationRect =>
  ({x: r.x - n, y: r.y - n, width: r.width + 2 * n, height: r.height + 2 * n});
const overlaps = (a: AnnotationRect, b: AnnotationRect) =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

// Clip the segment against the rectangle, including leader lines tangent to protected content.
function touches(from: ScreenPoint, to: ScreenPoint, rect: AnnotationRect) {
  let enter = 0;
  let leave = 1;
  for (const [origin, delta, min, max] of [
    [from.x, to.x - from.x, rect.x, rect.x + rect.width],
    [from.y, to.y - from.y, rect.y, rect.y + rect.height],
  ]) {
    if (delta === 0) {
      if (origin < min || origin > max) return false;
      continue;
    }
    const a = (min - origin) / delta;
    const b = (max - origin) / delta;
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
    if (leave < enter) return false;
  }
  return true;
}

export function layoutAnnotations<T extends {
  anchor: ScreenPoint;
  width: number;
  height: number;
  side?: AnnotationSide;
  leader: boolean;
  subjectBounds?: AnnotationRect;
  priority?: number;
}>(
  items: readonly T[], frameWidth: number, frameHeight: number, reserved: readonly AnnotationRect[] = [],
) {
  const {left, right, top, bottom} = policy.safeInsets;
  const safe = {x: left * frameWidth, y: top * frameHeight,
    width: (1 - left - right) * frameWidth, height: (1 - top - bottom) * frameHeight};
  const scale = frameWidth / 1080;
  const gap = 28 * scale;
  const avoid = reserved.map(rect => grow(rect, 10 * scale));
  const placed: {item: T; rect: AnnotationRect; lineEnd: ScreenPoint}[] = [];

  for (const item of [...items].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))) {
    if (placed.length >= policy.maxVisible) break;
    const {anchor, width, height} = item;
    if (avoid.some(rect => contains(rect, anchor)) && item.leader) continue;
    const candidates = item.side ? [item.side, ...sides.filter(side => side !== item.side)] : sides;
    for (const side of candidates) {
      const x = side === 'right' ? anchor.x + gap : side === 'left' ? anchor.x - gap - width : anchor.x - width / 2;
      const y = side === 'below' ? anchor.y + gap : side === 'above' ? anchor.y - gap - height : anchor.y - height / 2;
      const rect = {x, y, width, height};
      if (!contains(safe, rect) || !contains(safe, {x: x + width, y: y + height})) continue;
      const blocked = [...avoid, ...placed.map(previous => grow(previous.rect, 10 * scale))];
      if (blocked.some(region => overlaps(region, rect)) || (item.subjectBounds && overlaps(grow(item.subjectBounds, 8 * scale), rect))) continue;
      const lineEnd = {x: Math.max(x, Math.min(anchor.x, x + width)), y: Math.max(y, Math.min(anchor.y, y + height))};
      if (item.leader && blocked.some(region => touches(anchor, lineEnd, region))) continue;
      if (placed.some(previous => previous.item.leader && touches(previous.item.anchor, previous.lineEnd, rect))) continue;
      placed.push({item, rect, lineEnd});
      break;
    }
  }
  return placed;
}
