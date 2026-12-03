// A small test world of the walk's own, for its tests and for `npm run walk` until the rooms of the other
// folders stand: plain shapes, flagged as stand-ins by this file's name, never drawn and never shown as built.
// Its sizes are the tests' own numbers, in metres; they are no sizes of the site.
import type { Ground, Shape, System, Vec3 } from './contract.ts';
import { turned } from './geometry.ts';

/** Where a test world lies: a point of the floor and the heading that is its forward. */
export interface TestBase { p: Vec3; yawDeg: number }

/** A point of the test world, given as metres forward and to the right of its base, on the plan: [x, z]. */
export function spot(base: TestBase, forwardM: number, rightM: number): [number, number] {
  const [x, z] = turned(rightM, -forwardM, base.yawDeg);
  return [base.p[0] + x, base.p[2] + z];
}

function box(base: TestBase, forwardM: number, rightM: number, acrossM: number, alongM: number, bottomM: number, topM: number): Shape {
  const [x, z] = spot(base, forwardM, rightM);
  return { kind: 'box', centre: [x, base.p[1] + (bottomM + topM) / 2, z], size: [acrossM, topM - bottomM, alongM], turnYDeg: base.yawDeg };
}

/** A flat floor at the height of a point, wide enough to walk on. */
export function flatFloor(at: { x: number; y: number; z: number }, sizeM: number): Ground {
  return { floors: [{ id: 'test floor', shape: box({ p: [at.x, at.y, at.z], yawDeg: 0 }, 0, 0, sizeM, sizeM, -1, 0) }], solids: [], waters: [], places: [] };
}

/** The sizes of the test ground, the tests' own: none of them is a size of the site. */
export const TEST_GROUND = {
  floorSideM: 30,
  /** A step and a block, each 2 m square: the step is one rise high, the block three. */
  step: { forwardM: 4, rightM: 3, sideM: 2 },
  block: { forwardM: 4, rightM: 7, sideM: 2, rises: 3 },
  /** A wall across the way, to the left of it. */
  wall: { forwardM: 4, rightM: -4, acrossM: 4, thickM: 0.4, highM: 3 },
  /** Water that stands on the floor, off to the left and well clear of the wall. */
  water: { forwardM: 2, rightM: -10, sideM: 4, deepM: 0.5 },
  /** A pit beside the floor that is fallen into, to the right, 1 m down. */
  pit: { forwardM: 0, rightM: 17, acrossM: 4, alongM: 30, downM: 1 },
} as const;

/** The test ground: a floor, a step, a block too high to step, a wall, water, and a pit at the floor's right edge. */
export function testGround(base: TestBase, riseM: number): Ground {
  const g = TEST_GROUND;
  return {
    floors: [
      { id: 'test floor', shape: box(base, 0, 0, g.floorSideM, g.floorSideM, -1, 0) },
      { id: 'test step', shape: box(base, g.step.forwardM, g.step.rightM, g.step.sideM, g.step.sideM, 0, riseM) },
      { id: 'test block', shape: box(base, g.block.forwardM, g.block.rightM, g.block.sideM, g.block.sideM, 0, riseM * g.block.rises) },
      { id: 'test pit', shape: box(base, g.pit.forwardM, g.pit.rightM, g.pit.acrossM, g.pit.alongM, -g.pit.downM - 1, -g.pit.downM), fall: true },
    ],
    solids: [{ id: 'test wall', shape: box(base, g.wall.forwardM, g.wall.rightM, g.wall.acrossM, g.wall.thickM, 0, g.wall.highM) }],
    waters: [{ id: 'test water', shape: box(base, g.water.forwardM, g.water.rightM, g.water.sideM, g.water.sideM, 0, g.water.deepM) }],
    places: [],
  };
}

/** A system that does nothing: it stands on a ground, keeps a count of nothing, and steps to itself. */
export function idleSystem(name: string, ground?: Ground): System<{ idle: true }> {
  return {
    name,
    ...(ground ? { ground: () => ground } : {}),
    make: () => ({ idle: true }),
    step: (slot) => slot,
  };
}
