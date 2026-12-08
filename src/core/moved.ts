// What moved by itself between two frames, as the frame renderer's gathering is told it (./renderer.ts,
// `takeMoved` of a scene): a ball round each place where a thing stood and each place where it stands now, or a
// box where the thing is a wide flat sheet (water that rises), which a ball fits badly.
// A drawer keeps one `Moved` and tells it a thing each time the thing is laid; it finds by the numbers of the
// thing's place whether the thing is where it was.
import * as THREE from 'three';

/** A ball in the world: its middle and its radius, in metres. */
export type Ball = readonly [number, number, number, number];

/** A box in the world with its sides along the axes: its low corner, then its high corner, in metres. */
export type Box = readonly [number, number, number, number, number, number];

/** How many balls a frame's gathering takes one by one: told more, it counts everything as moved. */
export const MOVED_MOST = 32;

/** How many boxes it takes beside them: the whole world holds eleven sheets of water, and all are told while a mark draws. */
export const BOXES_MOST = 16;

/**
 * How much further than a point the way from the eyes to it is asked for a box, as a share of the way: the depth
 * of a pixel is not read to the last bit, and a point of a sheet's own face may be read a little before the face.
 */
export const BOX_FURTHER = 1 / 64;

/** Where a thing stood when it was told last: the numbers of its place, and the ball round it. */
export interface Stood {
  at: readonly number[];
  names: string;
  ball: Ball | Box;
}

/** The balls and the boxes of what moved since they were taken last. One more of each than the gathering takes is kept at most. */
export class Moved {
  private balls: Ball[] = [];
  private boxes: Box[] = [];

  /**
   * Tells a thing as it is laid. `at` holds every number that places it and `names` what the numbers are of;
   * `ball` is asked for only where the thing is not where it stood. Gives where it stands now.
   */
  tell(stood: Stood | null, at: readonly number[], names: string, ball: () => Ball | Box): Stood {
    if (stood !== null && stood.names === names && stood.at.length === at.length && stood.at.every((n, k) => n === at[k])) return stood;
    if (stood !== null) this.add(stood.ball);
    const now = ball();
    this.add(now);
    return { at, names, ball: now };
  }

  /** Tells a thing that went. */
  gone(stood: Stood | null): void {
    if (stood !== null) this.add(stood.ball);
  }

  private add(ball: Ball | Box): void {
    if (ball.length === 4) {
      if (this.balls.length <= MOVED_MOST) this.balls.push(ball);
    } else if (this.boxes.length <= BOXES_MOST) this.boxes.push(ball);
  }

  /** Gives what moved since the last time and forgets it. */
  take(): (Ball | Box)[] {
    const all = [...this.balls, ...this.boxes];
    this.balls = [];
    this.boxes = [];
    return all;
  }
}

/** Whether one ball holds another whole: the other's farthest point from this one's middle is within its radius. */
export const ballHolds = (outer: Ball, inner: Ball): boolean =>
  Math.hypot(inner[0] - outer[0], inner[1] - outer[1], inner[2] - outer[2]) + inner[3] <= outer[3];

/** Whether one box holds another whole. */
export const boxHolds = (outer: Box, inner: Box): boolean =>
  inner[0] >= outer[0] && inner[1] >= outer[1] && inner[2] >= outer[2] && inner[3] <= outer[3] && inner[4] <= outer[4] && inner[5] <= outer[5];

/** Whether one ball or box holds another whole. A ball and a box are not asked of each other: they hold each other never. */
export const roundHolds = (outer: Ball | Box, inner: Ball | Box): boolean =>
  outer.length === 4 ? inner.length === 4 && ballHolds(outer, inner) : inner.length === 6 && boxHolds(outer, inner);

/** Whether six numbers are a box: each one finite, and no high side under its low side. */
export const isBox = (box: readonly number[]): box is Box =>
  box.length === 6 && box.every((n) => Number.isFinite(n)) && box[3] >= box[0] && box[4] >= box[1] && box[5] >= box[2];

/**
 * Whether the way from the eyes to a point, `BOX_FURTHER` further, goes through a box: the rule the gathering's
 * pass asks at a pixel (./renderer.ts, `calm`), here in numbers.
 */
export const wayMeetsBox = (eyes: readonly number[], point: readonly number[], box: Box): boolean => {
  let from = 0;
  let to = 1 + BOX_FURTHER;
  for (let k = 0; k < 3; k += 1) {
    const way = point[k] - eyes[k];
    const along = Math.abs(way) < 1e-9 ? 1e-9 : way;
    const a = (box[k] - eyes[k]) / along;
    const b = (box[k + 3] - eyes[k]) / along;
    from = Math.max(from, Math.min(a, b));
    to = Math.min(to, Math.max(a, b));
  }
  return from <= to;
};

/** Whether four numbers are a ball: each one finite, and a radius of 0 or more. */
export const isBall = (ball: readonly number[]): ball is Ball =>
  ball.length === 4 && ball.every((n) => Number.isFinite(n)) && ball[3] >= 0;

/** The least ball round some balls: round the middle of the box of their middles. */
export const ballRound = (balls: readonly Ball[]): Ball => {
  if (balls.length === 0) return [0, 0, 0, 0];
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const b of balls) {
    for (let k = 0; k < 3; k += 1) {
      lo[k] = Math.min(lo[k], b[k]);
      hi[k] = Math.max(hi[k], b[k]);
    }
  }
  const mid = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  let radius = 0;
  for (const b of balls) radius = Math.max(radius, Math.hypot(b[0] - mid[0], b[1] - mid[1], b[2] - mid[2]) + b[3]);
  return [mid[0], mid[1], mid[2], radius];
};

const middle = new THREE.Vector3();
const boxed = new THREE.Box3();
const bind = new THREE.Matrix4();
const point = new THREE.Vector3();

/** The ball round a shape as it lies in the world now: the ball of its geometry, carried by the shape's place. */
export const ballOfShape = (shape: THREE.Object3D): Ball | null => {
  const geometry = (shape as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
  if (!geometry) return null;
  if (geometry.boundingSphere === null) geometry.computeBoundingSphere();
  const sphere = geometry.boundingSphere;
  if (sphere === null || !Number.isFinite(sphere.radius)) return null;
  middle.copy(sphere.center).applyMatrix4(shape.matrixWorld);
  return [middle.x, middle.y, middle.z, sphere.radius * shape.matrixWorld.getMaxScaleOnAxis()];
};

/**
 * The box round a flat sheet as it lies in the world now, and round what lies `underM` under it: the box of its
 * geometry, carried by the shape's place, with its low side let down. Null where it has none.
 */
export const boxOfShape = (shape: THREE.Object3D, underM: number): Box | null => {
  const geometry = (shape as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
  if (!geometry) return null;
  if (geometry.boundingBox === null) geometry.computeBoundingBox();
  if (geometry.boundingBox === null || geometry.boundingBox.isEmpty()) return null;
  boxed.copy(geometry.boundingBox).applyMatrix4(shape.matrixWorld);
  const box = [boxed.min.x, boxed.min.y - underM, boxed.min.z, boxed.max.x, boxed.max.y, boxed.max.z] as const;
  return isBox(box) ? box : null;
};

/**
 * How far at most a point of a bent mesh lies, at rest, from a bone that bends it: so far at most it lies from
 * one of its bones however they are set (a bone carries its points stiffly, and a point between bones lies
 * between where each would carry it).
 */
export const reachOfSkin = (mesh: THREE.SkinnedMesh): number => {
  const { geometry, skeleton } = mesh;
  const places = geometry.getAttribute('position');
  const which = geometry.getAttribute('skinIndex');
  const share = geometry.getAttribute('skinWeight');
  if (!places || !which || !share) return 0;
  const bones: number[] = [];
  for (const inverse of skeleton.boneInverses) {
    point.setFromMatrixPosition(bind.copy(inverse).invert());
    bones.push(point.x, point.y, point.z);
  }
  let most = 0;
  for (let v = 0; v < places.count; v += 1) {
    point.fromBufferAttribute(places, v).applyMatrix4(mesh.bindMatrix);
    for (let k = 0; k < which.itemSize; k += 1) {
      if (!(share.getComponent(v, k) > 0)) continue;
      const b = which.getComponent(v, k) * 3;
      if (b + 2 >= bones.length) continue;
      const d = (point.x - bones[b]) ** 2 + (point.y - bones[b + 1]) ** 2 + (point.z - bones[b + 2]) ** 2;
      if (d > most) most = d;
    }
  }
  return Math.sqrt(most);
};
