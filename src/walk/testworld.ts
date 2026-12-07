// A small test world of the walk's own, for its tests and for `npm run walk` until the rooms of the other
// folders stand: plain shapes, flagged as stand-ins by this file's name, never drawn and never shown as built.
// Its sizes are the tests' own numbers, in metres; they are no sizes of the site.
import type { Ground, Moving, Shape, System, Vec3 } from './contract.ts';
import { facing, headingOf, inside, turned } from './geometry.ts';
import { INPUT_LIST_FORMAT, type InputList } from './inputs.ts';
import type { LayoutArea, LayoutSolid, WalkSources } from './sources.ts';
import { SET_BACK_PRESET } from './state.ts';
import { actsFrom } from './step.ts';
import { allSetBacks, buildWalkTable } from './table.ts';
import type { ActRow, SetBackRow } from './types.ts';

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


/** A solid of the layout as it lies, seen from above. */
const liesAs = (s: LayoutSolid): Shape => ({ kind: 'box', centre: [s.centre[0], s.centre[1], s.centre[2]], size: [s.size![0], s.size![1], s.size![2]], turnYDeg: s.turn_y_deg ?? 0 });

/**
 * Where the walk first stands in an area by world/layout.json, worked out here apart from ./state.ts: the first
 * point of its path; and, where that point lies on a solid that comes in along a line and a camera of the area
 * stands over the same solid, the point abreast of that camera on the line through the path's point along the
 * solid's own line (the lead's note n2610 of Dec 4, 2026, 6:51 PM MT, point 2).
 */
export function firstStandOf(area: LayoutArea): Vec3 {
  const p = area.path[0].p;
  const boat = area.solids.find((s) => s.moves && s.line_in !== undefined && s.size !== undefined && inside(liesAs(s), p[0], p[2]));
  const camera = boat && (area.cameras ?? []).find((c) => inside(liesAs(boat), c.p[0], c.p[2]));
  if (!boat || !camera) return [p[0], p[1], p[2]];
  const [a, b] = [boat.line_in![0], boat.line_in![boat.line_in!.length - 1]];
  const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const [dx, dz] = [(b[0] - a[0]) / length, (b[2] - a[2]) / length];
  const along = (camera.p[0] - p[0]) * dx + (camera.p[2] - p[2]) * dz;
  return [p[0] + dx * along, p[1], p[2] + dz * along];
}

/** A flat floor at the height of a point, wide enough to walk on. */
export function flatFloor(at: { x: number; y: number; z: number }, sizeM: number): Ground {
  return { floors: [{ id: 'test floor', shape: box({ p: [at.x, at.y, at.z], yawDeg: 0 }, 0, 0, sizeM, sizeM, -1, 0) }], solids: [], waters: [], places: [] };
}

/**
 * The time a test of the walk that steps the site tick by tick is given, in milliseconds of the machine: half an
 * hour. No test waits on wall time, and none is to fail by it: on an idle machine the longest of them takes about
 * a minute, in a full test beside the other folders about two, and on a busy machine more. This is no measure of
 * the walk: it only ends a test that hangs. The files that take it set it once, for their tests and their hooks:
 * the files whose tests step the site, and every test file of the walk that has a hook (`ids.test.ts` holds that).
 */
export const SLOW_TEST_MS = 30 * 60 * 1000;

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

/**
 * A floor along a row of points, for a test that walks a way of the site with none of its rooms: flat between two
 * points of one height, and in steps of no more than `riseM` between two that differ. `widthM` across, on every side.
 */
export function wayFloor(points: readonly Vec3[], widthM: number, riseM: number): Ground['floors'] {
  const floors: Ground['floors'] = [];
  const slab = (id: string, a: [number, number], b: [number, number], topY: number): void => {
    const lengthM = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const yawDeg = lengthM === 0 ? 0 : Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) * (180 / Math.PI);
    floors.push({ id, shape: { kind: 'box', centre: [(a[0] + b[0]) / 2, topY - 0.5, (a[1] + b[1]) / 2], size: [widthM, 1, lengthM], turnYDeg: yawDeg } });
  };
  for (let i = 0; i + 1 < points.length; i += 1) {
    const [a, b] = [points[i], points[i + 1]];
    const steps = Math.max(1, Math.ceil(Math.abs(b[1] - a[1]) / riseM - 1e-9));
    for (let k = 0; k <= steps; k += 1) {
      const at = (f: number): [number, number] => [a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f];
      // The first slab of a stretch is at the height of its first point, the last at the height of its second.
      // The very first slab starts half the way's width behind the first point, so that a body can stand on that point.
      const from = k === 0 ? (i === 0 ? -widthM / 2 / Math.hypot(b[0] - a[0], b[2] - a[2]) : 0) : (k - 0.5) / steps;
      const to = k === steps ? 1 : (k + 0.5) / steps;
      slab(`test way ${i}.${k}`, at(from), at(to), a[1] + ((b[1] - a[1]) * k) / steps);
    }
  }
  return floors;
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

/** The numbers of the test world, the tests' own, in metres: where the obstacle begins and where its one thing stands. */
export const TEST_WORLD = { name: 'test world', obstacleFromM: 2, thingForwardM: 6, thingSideM: 1, thingHighM: 2 } as const;

/** The acts of the walker that lead from the state a set-back puts him back to into its obstacle: the shortest row of them. */
export function wayInto(sources: WalkSources, row: SetBackRow): ActRow[] {
  const table = buildWalkTable(sources);
  const queue: { at: string; acts: ActRow[] }[] = [{ at: row.to, acts: [] }];
  const seen = new Set([row.to]);
  for (let n = 0; n < queue.length; n += 1) {
    for (const act of actsFrom(table, queue[n].at)) {
      if (act.by !== 'walker' || seen.has(act.to)) continue;
      const acts = [...queue[n].acts, act];
      if (row.obstacle.includes(act.to)) return acts;
      seen.add(act.to);
      queue.push({ at: act.to, acts });
    }
  }
  throw new Error(`The test world: no way leads from ${row.to} into ${row.obstacle.join(', ')}.`);
}

export interface TestWorld {
  /** The preset a list of the test world starts from: the set-back point of the table's first obstacle. */
  preset: string;
  base: TestBase;
  row: SetBackRow;
  system: System<{ told: number; backs: number }>;
}

/**
 * The test world of `npm run walk`: the test ground laid at the set-back point of the table's first obstacle, and
 * one thing that sets back. The walker is in the obstacle once he is `TEST_WORLD.obstacleFromM` on from the point:
 * the system reports the acts of the way in there, as a unit's mechanism would. A stand-in: it is no room of the site.
 */
export function testWorld(sources: WalkSources): TestWorld {
  const row = allSetBacks(buildWalkTable(sources))[0];
  if (!row) throw new Error('The test world: the table has no set-back.');
  const faces = sources.layout.areas.flatMap((a) => a.obstacles).find((o) => o.name === row.id)?.faces;
  const base: TestBase = { p: [row.point[0], row.point[1], row.point[2]], yawDeg: faces && Math.hypot(faces[0], faces[2]) > 0 ? headingOf(faces[0], faces[2]) : 0 };
  const way = wayInto(sources, row);
  const [fx, fz] = facing(base.yawDeg);
  const [x, z] = spot(base, TEST_WORLD.thingForwardM, 0);
  const thing: Shape = { kind: 'box', centre: [x, base.p[1] + TEST_WORLD.thingHighM / 2, z], size: [TEST_WORLD.thingSideM, TEST_WORLD.thingHighM, TEST_WORLD.thingSideM], turnYDeg: base.yawDeg };
  return {
    preset: `${SET_BACK_PRESET}.${row.to}`,
    base,
    row,
    system: {
      name: TEST_WORLD.name,
      ground: (from) => testGround(base, from.config.walk.build.stepRiseM),
      make: () => ({ told: 0, backs: 0 }),
      step(slot, tick) {
        const on = (tick.walker.feet[0] - base.p[0]) * fx + (tick.walker.feet[2] - base.p[2]) * fz;
        let told = slot.told;
        while (on >= TEST_WORLD.obstacleFromM && told < way.length) {
          const act = way[told];
          if (!tick.act({ verb: act.verb, ...(act.thing === undefined ? {} : { thing: act.thing }) }).ok) break;
          told += 1;
        }
        return told === slot.told ? slot : { ...slot, told };
      },
      moving: (): Moving => ({ shapes: [{ id: 'test thing', shape: thing, solid: false, touch: true }], waters: [], floors: [] }),
      // The obstacle is put back: the way in is to be gone again.
      putBack: (slot) => ({ told: 0, backs: slot.backs + 1 }),
    },
  };
}

/**
 * A list for the test world: up the step and down, through the water, against the wall, and into the thing that
 * sets back. Its places are made here from the test ground's own sizes, so no number of them is written twice.
 */
export function testWorldList(world: TestWorld): InputList {
  const g = TEST_GROUND;
  const at = (forwardM: number, rightM: number): [number, number] => spot(world.base, forwardM, rightM);
  return {
    format: INPUT_LIST_FORMAT,
    what: 'The test world of the walk: the step, the water, the wall, and the thing that sets back. A stand-in, no room of the site.',
    preset: world.preset,
    steps: [
      { do: 'walk to', p: at(g.step.forwardM - g.step.sideM, g.step.rightM) },
      { do: 'walk to', p: at(g.step.forwardM, g.step.rightM) },
      { do: 'walk to', p: at(g.step.forwardM - g.step.sideM, g.step.rightM) },
      { do: 'walk to', p: at(0, 0) },
      { do: 'walk to', p: at(g.water.forwardM, g.water.rightM + g.water.sideM) },
      { do: 'walk to', p: at(g.water.forwardM, g.water.rightM) },
      { do: 'walk to', p: at(g.water.forwardM, g.water.rightM + g.water.sideM) },
      { do: 'walk to', p: at(g.wall.forwardM - g.step.sideM, g.wall.rightM) },
      { do: 'turn to', yawDeg: world.base.yawDeg },
      { do: 'walk to', p: at(g.wall.forwardM + g.step.sideM, g.wall.rightM) },
      { do: 'walk to', p: at(0, 0) },
      { do: 'wait', seconds: 1 },
      { do: 'walk to', p: at(TEST_WORLD.thingForwardM, 0), run: true },
    ],
  };
}
