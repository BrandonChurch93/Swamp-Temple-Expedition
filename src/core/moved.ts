// What moved by itself between two frames, as the frame renderer's gathering is told it (./renderer.ts,
// `takeMoved` of a scene): a ball round each place where a thing stood and each place where it stands now.
// A drawer keeps one `Moved` and tells it a thing each time the thing is laid; it finds by the numbers of the
// thing's place whether the thing is where it was.
import * as THREE from 'three';

/** A ball in the world: its middle and its radius, in metres. */
export type Ball = readonly [number, number, number, number];

/** How many balls a frame's gathering takes one by one: told more, it counts everything as moved. */
export const MOVED_MOST = 32;

/** Where a thing stood when it was told last: the numbers of its place, and the ball round it. */
export interface Stood {
  at: readonly number[];
  names: string;
  ball: Ball;
}

/** The balls of what moved since they were taken last. One more than the gathering takes is kept at most. */
export class Moved {
  private balls: Ball[] = [];

  /**
   * Tells a thing as it is laid. `at` holds every number that places it and `names` what the numbers are of;
   * `ball` is asked for only where the thing is not where it stood. Gives where it stands now.
   */
  tell(stood: Stood | null, at: readonly number[], names: string, ball: () => Ball): Stood {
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

  private add(ball: Ball): void {
    if (this.balls.length <= MOVED_MOST) this.balls.push(ball);
  }

  /** Gives what moved since the last time and forgets it. */
  take(): Ball[] {
    const balls = this.balls;
    this.balls = [];
    return balls;
  }
}

/** Whether one ball holds another whole: the other's farthest point from this one's middle is within its radius. */
export const ballHolds = (outer: Ball, inner: Ball): boolean =>
  Math.hypot(inner[0] - outer[0], inner[1] - outer[1], inner[2] - outer[2]) + inner[3] <= outer[3];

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
