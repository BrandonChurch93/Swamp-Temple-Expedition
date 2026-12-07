import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { MOVED_MOST, Moved, ballHolds, ballOfShape, ballRound, isBall, type Ball } from './moved.ts';

describe('what moved by itself', () => {
  const at = (x: number): Ball => [x, 0, 0, 1];

  it('tells nothing of a thing that is laid where it stood', () => {
    const moved = new Moved();
    let asked = 0;
    const ball = (): Ball => {
      asked += 1;
      return at(0);
    };
    const first = moved.tell(null, [1, 2, 3], 'a', ball);
    expect(moved.take()).toEqual([at(0)]);
    const second = moved.tell(first, [1, 2, 3], 'a', ball);
    expect(second).toBe(first);
    expect(moved.take()).toEqual([]);
    // The ball is asked for only where the thing is not where it stood.
    expect(asked).toBe(1);
  });

  it('tells where a thing stood and where it stands, once it is laid at another place', () => {
    const moved = new Moved();
    const first = moved.tell(null, [0], 'a', () => at(0));
    moved.take();
    const second = moved.tell(first, [5], 'a', () => at(5));
    expect(moved.take()).toEqual([at(0), at(5)]);
    expect(second.ball).toEqual(at(5));
    // Taken, it is forgotten.
    expect(moved.take()).toEqual([]);
  });

  it('counts a thing as moved where its numbers are of other names or of another count', () => {
    const moved = new Moved();
    const first = moved.tell(null, [1, 2], 'a', () => at(0));
    moved.take();
    moved.tell(first, [1, 2], 'b', () => at(0));
    expect(moved.take()).toHaveLength(2);
    moved.tell(first, [1, 2, 3], 'a', () => at(0));
    expect(moved.take()).toHaveLength(2);
  });

  it('tells a thing that went by where it stood, and nothing of a thing that was never laid', () => {
    const moved = new Moved();
    const stood = moved.tell(null, [0], 'a', () => at(3));
    moved.take();
    moved.gone(stood);
    moved.gone(null);
    expect(moved.take()).toEqual([at(3)]);
  });

  it('keeps one ball more than a gathering takes at most: so many say that everything moved', () => {
    const moved = new Moved();
    for (let k = 0; k < 3 * MOVED_MOST; k += 1) moved.tell(null, [k], 'a', () => at(k));
    const balls = moved.take();
    expect(balls).toHaveLength(MOVED_MOST + 1);
    expect(balls.length).toBeGreaterThan(MOVED_MOST);
  });

  it('lays one ball round some balls: each of them lies within it', () => {
    const balls: Ball[] = [[0, 0, 0, 1], [4, 0, 0, 0.5], [0, 3, 0, 2], [1, 1, -2, 0.25]];
    const round = ballRound(balls);
    for (const b of balls) expect(Math.hypot(b[0] - round[0], b[1] - round[1], b[2] - round[2]) + b[3]).toBeLessThanOrEqual(round[3] + 1e-12);
    expect(ballRound([])).toEqual([0, 0, 0, 0]);
    expect(ballRound([[1, 2, 3, 4]])).toEqual([1, 2, 3, 4]);
  });

  it('finds the ball round a shape where it lies in the world, by its place, its turn and its size', () => {
    const shape = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2));
    shape.position.set(10, 0, -5);
    shape.rotation.y = 1;
    shape.scale.set(1, 3, 1);
    shape.updateMatrixWorld();
    const ball = ballOfShape(shape);
    expect(ball).not.toBeNull();
    expect(ball![0]).toBeCloseTo(10, 9);
    expect(ball![1]).toBeCloseTo(0, 9);
    expect(ball![2]).toBeCloseTo(-5, 9);
    // The box's own ball, by the largest of the shape's sizes: every corner lies within it.
    expect(ball![3]).toBeCloseTo(3 * Math.sqrt(3), 9);
    expect(ballOfShape(new THREE.Object3D())).toBeNull();
  });

  it('knows a ball that holds another whole, and four numbers that are a ball', () => {
    expect(ballHolds([0, 0, 0, 3], [0, 0, 0, 2])).toBe(true);
    expect(ballHolds([0, 0, 0, 3], [1, 0, 0, 2])).toBe(true);
    expect(ballHolds([0, 0, 0, 3], [0, 1.5, 0, 2])).toBe(false);
    expect(ballHolds([0, 0, 0, 2], [0, 0, 0, 3])).toBe(false);
    expect(ballHolds([4, 0, 0, 1], [4, 0, 0, 1])).toBe(true);
    expect(isBall([1, 2, 3, 0])).toBe(true);
    expect(isBall([1, 2, 3])).toBe(false);
    expect(isBall([1, 2, 3, -1])).toBe(false);
    expect(isBall([1, Number.NaN, 3, 1])).toBe(false);
    expect(isBall([1, 2, 3, Number.POSITIVE_INFINITY])).toBe(false);
  });
});
