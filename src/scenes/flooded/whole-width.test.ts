// The flooded room's joined floors, across the whole width of the way (the fault `flooded-1` of kit/FAULTS.md and
// the lead's ruling on it of Dec 14, 2026: FF-1, riders 1, 2 and 4, and FF-4, points 1 to 3). Where the layout lists
// no floor under the room's way, the blockout joins the floors on both sides (`joinsOf`, src/scenes/logrun/
// blockout.ts). The slab under the way is as wide as the room's narrowest door; the way may be wider than that. This
// file measures every such stretch from wall face to wall face, by the shapes' own numbers and with no picture:
//   1. at every point of it where the walls let a body stand, a floor of the walk carries the walker at the height
//      of the slab under the way;
//   2. at every point of it between the wall faces, a part of the room's drawing lies at the height of that floor;
//   3. a walker who keeps to the side of the way walks through every such stretch, there and back, is stopped
//      nowhere and is set back nowhere;
//   4. the broken copies: with the slabs beside the way taken out, each of the three measures fails.
// Nothing here is a typed copy of a place: the stretches, the walls and the walker's line are read from the layout,
// the blockout and the config.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DrawList } from '../../core/draw.ts';
import type { Floor, Shape, World } from '../../walk/contract.ts';
import { bottomOf, gapOrDepth, inside, topOf } from '../../walk/geometry.ts';
import { INPUT_LIST_FORMAT, type ListStep } from '../../walk/inputs.ts';
import { playList } from '../../walk/play.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld, standAt } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { areaOf, boundsOf, groundOf, joinsOf, wayOf, type Join } from '../logrun/blockout.ts';
import { floorWorld } from '../logrun/checks.ts';
import { drawing } from './draw.ts';
import { greyOf } from './made.ts';
import { UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
/** The whole world, as `npm run walk` plays it: every system of every folder. */
const world = makeWorld(sources, gatherSystems());
const walk = sources.config.walk;
/** The body as the walk's moving reads it (src/walk/state.ts, `Body`): half its width, a step's rise, the head over the feet. */
const body = { halfM: walk.bodyWidthM / 2, riseM: walk.build.stepRiseM, headM: walk.eyeHeightM };
/** The grid of the measure: an eighth of the body's width. */
const GRID_M = walk.bodyWidthM / 8;
const EPS = 1e-6;
const area = areaOf(sources, UNIT);
const box = boundsOf(area);
const joins = joinsOf(sources, UNIT);
const isJoin = (id: string): boolean => joins.some((j) => j.id === id);
const round = (n: number): number => Math.round(n * 1000) / 1000;

/** A stretch of the way that the layout gives no floor: the slab under the way, the axis the way runs along, and its points along and across. */
interface Stretch {
  join: Join;
  /** 0 where the way runs along x there, 2 where it runs along z. */
  along: 0 | 2;
  /** The height of the slab under the way: the height the walker is carried at. */
  top: number;
  /** The slab's own middle and half width, across the way. */
  middle: number;
  halfM: number;
  /** The places along the way, inside the slab's length, where the layout lists no floor under the way's line. */
  alongAt: number[];
}

/** A point of the plan from a place along a stretch and a place across it. */
const planOf = (s: Stretch, a: number, c: number): [number, number] => (s.along === 2 ? [c, a] : [a, c]);

/** The floors that are the layout's own in a ground: every floor but the joined ones of this room. */
const listed = (floors: readonly Floor[]): Floor[] => floors.filter((f) => !isJoin(f.id));

/**
 * The stretches: each joined floor that the room's way runs over, with the axis of the leg that runs over it. A
 * joined floor that the way does not run over lies beside one, and is none of its own.
 */
function stretchesOf(w: World): Stretch[] {
  const way = wayOf(sources, UNIT);
  const out: Stretch[] = [];
  for (const join of joins) {
    const shape = join.shape;
    if (shape.kind !== 'box') continue;
    // The leg of the way that runs over it: the one that comes nearest to its middle among those with a point on it.
    let along: 0 | 2 | null = null;
    let nearest = Infinity;
    for (let i = 0; i + 1 < way.length; i += 1) {
      const [p, q] = [way[i], way[i + 1]];
      const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[2] - p[2]) / GRID_M));
      for (let k = 0; k <= n; k += 1) {
        const [x, z] = [p[0] + ((q[0] - p[0]) * k) / n, p[2] + ((q[2] - p[2]) * k) / n];
        const away = Math.hypot(x - shape.centre[0], z - shape.centre[2]);
        if (!inside(shape, x, z) || away >= nearest) continue;
        nearest = away;
        along = Math.abs(q[2] - p[2]) >= Math.abs(q[0] - p[0]) ? 2 : 0;
      }
    }
    if (along === null) continue;
    const across = along === 2 ? 0 : 2;
    const stretch: Stretch = { join, along, top: topOf(shape), middle: shape.centre[across], halfM: shape.size[across] / 2, alongAt: [] };
    const from = shape.centre[along] - shape.size[along] / 2;
    const count = Math.floor(shape.size[along] / GRID_M);
    for (let k = 0; k < count; k += 1) {
      const a = from + (k + 0.5) * GRID_M;
      const [x, z] = planOf(stretch, a, stretch.middle);
      if (!listed(w.ground.floors).some((f) => inside(f.shape, x, z))) stretch.alongAt.push(a);
    }
    out.push(stretch);
  }
  return out;
}

/** The solids that stand in the way of a body whose feet are at a height: the walk's own rule (src/walk/state.ts, `stopOf`). */
const wallsAt = (w: World, y: number): Shape[] => w.ground.solids.map((s) => s.shape).filter((s) => topOf(s) > y + body.riseM + EPS && bottomOf(s) < y + body.headM);

/**
 * The places across a stretch at one place along it, from the way's line out to the face of the first wall on each
 * side (or to the side of the room's box where no wall stands): each with whether a body can stand there, which is
 * where no wall is nearer than half the body.
 */
function acrossAt(w: World, s: Stretch, a: number): { c: number; stands: boolean }[] {
  const walls = wallsAt(w, s.top);
  const across = s.along === 2 ? 0 : 2;
  const out: { c: number; stands: boolean }[] = [];
  for (const side of [-1, 1]) {
    for (let k = 0; ; k += 1) {
      const c = s.middle + side * (k + 0.5) * GRID_M;
      if (c < box.min[across] || c > box.max[across]) break;
      const [x, z] = planOf(s, a, c);
      if (walls.some((wall) => inside(wall, x, z))) break;
      out.push({ c, stands: walls.every((wall) => gapOrDepth(wall, x, z) >= body.halfM) });
    }
  }
  return out;
}

/** Measure 1: the points of the stretches where a body can stand and no floor of the walk carries it at the stretch's height. */
function bareFloor(w: World): string[] {
  const faults: string[] = [];
  for (const s of stretchesOf(w)) {
    for (const a of s.alongAt) {
      for (const { c, stands } of acrossAt(w, s, a)) {
        if (!stands) continue;
        const [x, z] = planOf(s, a, c);
        const y = standAt(w.ground.floors, x, z, s.top, body);
        if (y === null || Math.abs(y - s.top) > body.riseM + EPS) faults.push(`${s.join.part}: no floor carries the walker at ${round(x)}, ${round(z)}`);
      }
    }
  }
  return faults;
}

/** Whether a drawn box holds a point of the world: the point is turned into the box's own frame. */
function holds(thing: { shape: { size: readonly number[] }; pose: { p: readonly number[]; q: readonly number[] } }, at: readonly number[]): boolean {
  const [qx, qy, qz, qw] = [-thing.pose.q[0], -thing.pose.q[1], -thing.pose.q[2], thing.pose.q[3]];
  const v = [at[0] - thing.pose.p[0], at[1] - thing.pose.p[1], at[2] - thing.pose.p[2]];
  // v turned by the turn's inverse: v + 2 q x (q x v + w v).
  const t = [qy * v[2] - qz * v[1] + qw * v[0], qz * v[0] - qx * v[2] + qw * v[1], qx * v[1] - qy * v[0] + qw * v[2]];
  const local = [v[0] + 2 * (qy * t[2] - qz * t[1]), v[1] + 2 * (qz * t[0] - qx * t[2]), v[2] + 2 * (qx * t[1] - qy * t[0])];
  return local.every((n, i) => Math.abs(n) <= thing.shape.size[i] / 2 + EPS);
}

/**
 * Measure 2: the points of the stretches between the wall faces where no part of the room's drawing lies at the
 * height of the floor. The drawing is read as its boxes (`greyOf`, ./made.ts: each made shape as the box of its part;
 * `made.test.ts` holds the made files in those boxes).
 */
function bareDrawing(w: World, list: DrawList): string[] {
  const boxes = list.flatMap((t) => (t.is === 'standin' && t.shape.kind === 'box' ? [{ shape: t.shape, pose: t.pose }] : []));
  const faults: string[] = [];
  for (const s of stretchesOf(w)) {
    for (const a of s.alongAt) {
      for (const { c } of acrossAt(w, s, a)) {
        const [x, z] = planOf(s, a, c);
        if (!boxes.some((b) => holds(b, [x, s.top, z]))) faults.push(`${s.join.part}: no part is drawn at ${round(x)}, ${round(s.top)}, ${round(z)}`);
      }
    }
  }
  return faults;
}

/** The first and the last place along a stretch where the layout lists no floor, and the place across it, on one side, half way between the edge of the slab under the way and the last place a body can stand. */
function sideLine(w: World, s: Stretch, side: number): { from: number; to: number; c: number } | null {
  if (s.alongAt.length === 0) return null;
  const mid = s.alongAt[Math.floor(s.alongAt.length / 2)];
  const stands = acrossAt(w, s, mid).filter((p) => p.stands && Math.sign(p.c - s.middle) === side).map((p) => Math.abs(p.c - s.middle));
  const reach = Math.max(0, ...stands);
  if (reach <= s.halfM + EPS) return null;
  return { from: s.alongAt[0], to: s.alongAt[s.alongAt.length - 1], c: s.middle + side * ((s.halfM + reach) / 2) };
}

/**
 * Measure 3: the walker, on each side of the way in turn, walks through every stretch where a body can stand beside
 * the slab under the way: from a body's width before it to a body's width past it, and back. A walk that is stopped,
 * a set-back, and an end away from where the list ends are faults. `lines` tells how many such lines were walked.
 */
function sideWalk(w: World): { lines: number; faults: string[] } {
  const faults: string[] = [];
  let lines = 0;
  for (const side of [-1, 1]) {
    const points: [number, number][] = [];
    let last: [number, number] = [area.path[0].p[0], area.path[0].p[2]];
    for (const s of stretchesOf(w)) {
      const line = sideLine(w, s, side);
      if (!line) continue;
      lines += 1;
      const ends = [planOf(s, line.from - walk.bodyWidthM, line.c), planOf(s, line.to + walk.bodyWidthM, line.c)];
      const near = Math.hypot(ends[0][0] - last[0], ends[0][1] - last[1]) <= Math.hypot(ends[1][0] - last[0], ends[1][1] - last[1]) ? 0 : 1;
      const middle = planOf(s, (line.from + line.to) / 2, line.c);
      points.push(ends[near], middle, ends[1 - near], middle, ends[near]);
      last = ends[near];
    }
    if (points.length === 0) continue;
    const steps: ListStep[] = points.map((p) => ({ do: 'walk to', p }));
    const played = playList(w, { format: INPUT_LIST_FORMAT, preset: UNIT, steps });
    played.steps.forEach((step, i) => { if (step.end !== 'done') faults.push(`side ${side}: the walk to ${points[i].map(round).join(', ')} ended "${step.end}"`); });
    for (const event of played.events) if (event.kind === 'setBack') faults.push(`side ${side}: set back at tick ${event.tick} by ${event.by}`);
    const feet = played.state.walker.feet;
    const end = points[points.length - 1];
    if (Math.hypot(feet[0] - end[0], feet[2] - end[1]) > walk.bodyWidthM) faults.push(`side ${side}: the walker ends at ${[feet[0], feet[2]].map(round).join(', ')}, not at ${end.map(round).join(', ')}`);
  }
  return { lines, faults };
}

/** The joined floors that lie beside the way: every one that is no stretch's own slab. */
const besideIds = (): string[] => { const own = stretchesOf(world).map((s) => s.join.id); return joins.filter((j) => !own.includes(j.id)).map((j) => j.id); };
const besideParts = (): string[] => { const ids = besideIds(); return joins.filter((j) => ids.includes(j.id)).map((j) => j.part); };

describe('the flooded room\'s joined floors, across the whole width of the way', () => {
  it('finds the stretches of the way that the layout gives no floor, each with places to measure', () => {
    const stretches = stretchesOf(world);
    expect(stretches.length).toBeGreaterThan(0);
    for (const s of stretches) expect(s.alongAt.length, s.join.part).toBeGreaterThan(0);
  });
  it('1. carries the walker wherever the walls let a body stand in such a stretch', () => {
    expect(bareFloor(world)).toEqual([]);
  });
  it('2. draws a part at the height of the floor at every point of such a stretch between the wall faces', () => {
    expect(bareDrawing(world, greyOf(sources, drawing.draw(undefined, 0, world)))).toEqual([]);
  });
  it('3. lets a walker who keeps to the side of the way through every such stretch, there and back, with no stop and no set-back', () => {
    const walked = sideWalk(world);
    expect(walked.lines).toBeGreaterThan(0);
    expect(walked.faults).toEqual([]);
  });
  it('4. a broken copy fails: with the slabs beside the way taken out, the floor is bare, the drawing is bare and the walker is stopped', () => {
    const beside = besideIds();
    const ground = groundOf(sources, UNIT, []);
    // A world of grounds only (../logrun/checks.ts, `floorWorld`), whole and with the slabs beside the way taken out.
    const whole = floorWorld(sources, UNIT, ground);
    const broken = floorWorld(sources, UNIT, { ...ground, floors: ground.floors.filter((f) => !beside.includes(f.id)) });
    expect(bareFloor(broken)).not.toEqual([]);
    expect(sideWalk(broken).faults).not.toEqual([]);
    const parts = besideParts();
    const list = greyOf(sources, drawing.draw(undefined, 0, world)).filter((t) => !('part' in t) || !parts.includes(t.part));
    expect(bareDrawing(world, list)).not.toEqual([]);
    // The whole copy of the same world of grounds holds wherever the room's own world does.
    expect(bareFloor(whole)).toEqual(bareFloor(world));
  });
});
