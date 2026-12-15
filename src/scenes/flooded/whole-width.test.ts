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
//   5. the made stones (the lead's ruling FF-4, point 5 (f)): at every such stretch the made files of the room, as the
//      page draws them, in the film set and in the rough set, span the way from wall face to wall face with no gap,
//      and no two made files of joined floors have top faces that lie in one plane over each other; with its own
//      broken copies.
//   6. the far doorway (the lead's ruling FF-15, point 2 (c)): the stone under the far door, read from its made file
//      in both sets, with the door standing and with the door down: no face of it lies in one plane with a face of
//      another made file of the room that looks the same way, over more than LAP_M; its top is left out over the
//      door's plan, and beside that plan its top runs under the wall at both sides; with its own broken copies.
//   7. the stair mouth (the lead's ruling FF-19 of Dec 14, 2026, point 5): where a floor beside the way runs under
//      walls and stands out of them toward a lower floor, read from its made file in both sets: no face of it stands
//      in the room before the made walls' surface, over the strip from the lower floor's top up to its own; its top
//      closes the ground before and under the walls' feet; with its own broken copies.
//   8. the low row at the stair mouth (the lead's ruling FF-26 of Dec 14, 2026, point 4): where such a floor's made
//      file runs under the made file of the lower floor before the walls, in plan, read in both sets: no face of it
//      lies in one plane with a face of that file that looks the same way, over more than LAP_M; with its own broken
//      copies.
// Nothing here is a typed copy of a place: the stretches, the walls and the walker's line are read from the layout,
// the blockout and the config.
import { readFileSync } from 'node:fs';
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
import { partId } from '../logrun/blockout.ts';
import { floorWorld } from '../logrun/checks.ts';
import { drawing } from './draw.ts';
import { greyOf } from './made.ts';
import { UNIT } from './system.ts';
import { withMade } from './made.ts';
import { mechanism, system, type FloodedSlot } from './system.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';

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

/**
 * Measure 5 reads the made files themselves (tests/scenes/glb.ts: every triangle of a file, as it stands there;
 * `made.test.ts` holds that no node of a made file is posed, so a file's own numbers are places of the world), each
 * moved as the page draws it (`withMade`, ./made.ts) at a state of the room.
 *
 * How it reads a span from the files. At one place along a stretch stands an upright plane across the way. Every
 * triangle of a made file that LOOKS UP (the upright part of its normal is over zero) and that the plane cuts gives
 * a PIECE: the run across the way that the triangle covers there, with its height at both ends. That is exact: no
 * grid across the way, so a joint of a few millimetres is seen as it is.
 *   - No gap: the pieces of all drawn made files whose height stays within `proudM` (config/showcase.json, units.
 *     flooded.build: what `made.test.ts` lets a made file leave its box by) of the floor's top are laid side by
 *     side; a run between the two wall faces that no piece covers is a gap. The room has two states of rest. While
 *     the far door stands, it stands ON the stretch at its doorway and stops the body there (./system.ts, `moving`):
 *     the run under it is counted as stood on in that state. Once the door is down nothing stands anywhere ("its
 *     top lies at the floor and it stops nobody"), and every run is held by stone tops alone.
 *   - No lap in one plane: where a piece of one joined floor's file and a piece of another's cover the same run and
 *     their heights are nearer than PLANE_M, the two top faces lie in one plane over each other; the runs of one
 *     pair of files at one place, taken together, may not be wider than LAP_M.
 */
/** The lead's two numbers of FF-4, point 5 (d): a lapped lip runs "at least 0.005 m under" the other stone's top, and no lap in one plane is "wider than 0.001 m". */
const PLANE_M = 0.005;
const LAP_M = 0.001;

interface MadeBuild { models: string; files?: Record<string, string>; proudM: number }
const madeBuild = (JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { units: Record<string, { build: MadeBuild }> }).units[UNIT].build;
/** The sets of made files: the film set (no tier's own) and each smaller set that the config names, by its tier. */
const madeSets = (): (string | undefined)[] => [undefined, ...Object.keys(madeBuild.files ?? {})];

/** The room's two states of rest: the far door standing, and the far door wholly down. */
const restSlot = (): FloodedSlot => mechanism.rest(world);
const downSlot = (): FloodedSlot => ({ ...restSlot(), sunk: true, share: 1 });
/** What stands on the floor and stops the body at a state of the room (./system.ts, `moving`): the far door, until it is down. */
const standingAt = (slot: FloodedSlot): Shape[] => system.moving!(slot, 0, world).shapes.filter((m) => m.solid).map((m) => m.shape);

/** One made file as measure 5 reads it: its part, its path, its triangles (nine numbers each) where the page draws them, and the box of its points. */
interface MadeFile { part: string; path: string; tris: Float32Array; min: number[]; max: number[] }

const readTris = new Map<string, Float32Array>();
/** Every made file of one set as the page draws it at a state of the room: each moved by what its part is moved from the layout's place. */
function madeFilesOf(tier: string | undefined, slot: FloodedSlot): MadeFile[] {
  const out: MadeFile[] = [];
  for (const t of withMade(sources, drawing.draw(slot, 0, world))) {
    if (t.is !== 'model') continue;
    const path = tier === undefined ? t.file : t.files?.[tier];
    if (path === undefined) throw new Error(`${t.part}: the page draws no file of the set ${tier} for it`);
    if (!readTris.has(path)) readTris.set(path, trianglesOf(readGlb(resolve(ROOT, path))));
    const tris = Float32Array.from(readTris.get(path)!, (n, i) => n + t.pose.p[i % 3]);
    const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < tris.length; i += 1) { min[i % 3] = Math.min(min[i % 3], tris[i]); max[i % 3] = Math.max(max[i % 3], tris[i]); }
    out.push({ part: t.part, path, tris, min, max });
  }
  return out;
}

/** A run across the way that one up-looking triangle covers at one place along it, with its height at both ends. */
interface Piece { from: number; to: number; yFrom: number; yTo: number }

/** The pieces of one made file at one place along a stretch. */
function piecesOf(file: MadeFile, s: Stretch, a: number): Piece[] {
  const across = s.along === 2 ? 0 : 2;
  const out: Piece[] = [];
  if (file.min[s.along] > a || file.max[s.along] < a) return out;
  const t = file.tris;
  for (let i = 0; i < t.length; i += 9) {
    const p = [[t[i], t[i + 1], t[i + 2]], [t[i + 3], t[i + 4], t[i + 5]], [t[i + 6], t[i + 7], t[i + 8]]];
    // The upright part of the normal: the triangle looks up where it is over zero.
    const up = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]);
    if (!(up > 0)) continue;
    const cuts: [number, number][] = [];
    for (let e = 0; e < 3; e += 1) {
      const [u, v] = [p[e], p[(e + 1) % 3]];
      const [du, dv] = [u[s.along] - a, v[s.along] - a];
      if (du === 0) cuts.push([u[across], u[1]]);
      if (du * dv < 0) { const k = du / (du - dv); cuts.push([u[across] + (v[across] - u[across]) * k, u[1] + (v[1] - u[1]) * k]); }
    }
    if (cuts.length < 2) continue;
    cuts.sort((m, n) => m[0] - n[0]);
    const [lo, hi] = [cuts[0], cuts[cuts.length - 1]];
    if (hi[0] > lo[0]) out.push({ from: lo[0], to: hi[0], yFrom: lo[1], yTo: hi[1] });
  }
  return out;
}

/** The runs, taken together and in order, of a list of runs. */
function joined(runs: [number, number][]): [number, number][] {
  const out: [number, number][] = [];
  for (const run of [...runs].sort((m, n) => m[0] - n[0])) {
    const last = out[out.length - 1];
    if (last && run[0] <= last[1] + EPS) last[1] = Math.max(last[1], run[1]); else out.push([run[0], run[1]]);
  }
  return out;
}

/** The two wall faces at one place along a stretch: on each side, the place across where the first wall begins (or the side of the room's box), found between the last free place of `acrossAt` and the next. */
function facesAt(w: World, s: Stretch, a: number): [number, number] {
  const walls = wallsAt(w, s.top);
  const across = s.along === 2 ? 0 : 2;
  const free = (c: number): boolean => c >= box.min[across] && c <= box.max[across] && !walls.some((wall) => inside(wall, ...planOf(s, a, c)));
  const places = acrossAt(w, s, a).map((p) => p.c);
  const face = (side: number): number => {
    let inner = side < 0 ? Math.min(s.middle, ...places) : Math.max(s.middle, ...places);
    let outer = inner + side * GRID_M;
    for (let k = 0; k < 40; k += 1) { const mid = (inner + outer) / 2; if (free(mid)) inner = mid; else outer = mid; }
    return inner;
  };
  return [face(-1), face(1)];
}

/** The run across a stretch, at one place along it, that a standing box stands on: a box that is not turned, whose foot is at the floor's top. Nothing else is counted as standing. */
function stoodOn(shape: Shape, s: Stretch, a: number): [number, number] | null {
  if (shape.kind !== 'box' || shape.turnYDeg !== 0) return null;
  const across = s.along === 2 ? 0 : 2;
  if (Math.abs(a - shape.centre[s.along]) > shape.size[s.along] / 2) return null;
  if (Math.abs(bottomOf(shape) - s.top) > madeBuild.proudM || topOf(shape) <= s.top) return null;
  return [shape.centre[across] - shape.size[across] / 2, shape.centre[across] + shape.size[across] / 2];
}

/**
 * Measure 5, no gap: the runs between the wall faces, at the places along every stretch, that no made file of the
 * list covers with an up-looking face within `proudM` of the floor's top, and that nothing of `standing` stands on.
 */
function bareStone(w: World, files: readonly MadeFile[], standing: readonly Shape[]): string[] {
  const faults: string[] = [];
  for (const s of stretchesOf(w)) {
    const near = files.filter((f) => f.max[1] >= s.top - madeBuild.proudM && f.min[1] <= s.top + madeBuild.proudM);
    for (const a of s.alongAt) {
      const [left, right] = facesAt(w, s, a);
      const runs: [number, number][] = standing.flatMap((shape) => { const run = stoodOn(shape, s, a); return run ? [run] : []; });
      for (const f of near) for (const piece of piecesOf(f, s, a)) {
        if ([piece.yFrom, piece.yTo].every((y) => Math.abs(y - s.top) <= madeBuild.proudM)) runs.push([piece.from, piece.to]);
      }
      let at = left;
      for (const run of joined(runs)) {
        if (run[1] <= at) continue;
        if (run[0] > at + EPS && at < right - EPS) faults.push(`${s.join.part}: no made stone from ${round(at)} to ${round(Math.min(run[0], right))} across, at ${round(a)} along`);
        at = Math.max(at, run[1]);
      }
      if (at < right - EPS) faults.push(`${s.join.part}: no made stone from ${round(at)} to ${round(right)} across, at ${round(a)} along`);
    }
  }
  return faults;
}

/**
 * Measure 5, no lap in one plane: the pairs of made files of joined floors whose up-looking faces, at a place along
 * a stretch, cover the same run with heights nearer than PLANE_M over more than LAP_M. `widest` is the widest such
 * run met (a stone's steep side that passes the height of another's bed gives a sliver of one), and `pairs` the
 * count of pieces of two files met over one run.
 */
function lapped(w: World, files: readonly MadeFile[]): { faults: string[]; widest: number; pairs: number } {
  const own = files.filter((f) => joins.some((j) => j.part === f.part));
  const faults: string[] = [];
  let widest = 0; let pairs = 0;
  for (const s of stretchesOf(w)) {
    for (const a of s.alongAt) {
      const cut = own.map((f) => ({ f, pieces: piecesOf(f, s, a) })).filter((c) => c.pieces.length > 0);
      for (let i = 0; i < cut.length; i += 1) for (let k = i + 1; k < cut.length; k += 1) {
        const runs: [number, number][] = [];
        for (const m of cut[i].pieces) for (const n of cut[k].pieces) {
          const [lo, hi] = [Math.max(m.from, n.from), Math.min(m.to, n.to)];
          if (hi <= lo) continue;
          pairs += 1;
          const heightAt = (piece: Piece, c: number): number => piece.yFrom + ((piece.yTo - piece.yFrom) * (c - piece.from)) / (piece.to - piece.from);
          // The height between the two faces runs straight from one end of the shared run to the other.
          const [d0, d1] = [heightAt(m, lo) - heightAt(n, lo), heightAt(m, hi) - heightAt(n, hi)];
          // The part of the shared run where that height is under PLANE_M.
          const ends: number[] = [];
          for (const limit of [-PLANE_M, PLANE_M]) if (d0 !== d1) { const c = lo + ((limit - d0) / (d1 - d0)) * (hi - lo); if (c > lo && c < hi) ends.push(c); }
          const marks = [lo, ...ends.sort((x, y) => x - y), hi];
          for (let e = 0; e + 1 < marks.length; e += 1) {
            const mid = (marks[e] + marks[e + 1]) / 2;
            const d = d0 + ((d1 - d0) * (mid - lo)) / (hi - lo);
            if (Math.abs(d) < PLANE_M) runs.push([marks[e], marks[e + 1]]);
          }
        }
        const width = joined(runs).reduce((sum, run) => sum + run[1] - run[0], 0);
        widest = Math.max(widest, width);
        if (width > LAP_M) faults.push(`${cut[i].f.path} and ${cut[k].f.path}: top faces in one plane over each other for ${round(width)} m across, at ${round(a)} along ${s.join.part}`);
      }
    }
  }
  return { faults, widest, pairs };
}

/** A made file moved across the way of a stretch by some metres: a broken copy. */
function movedAcross(file: MadeFile, s: Stretch, m: number): MadeFile {
  const across = s.along === 2 ? 0 : 2;
  const tris = Float32Array.from(file.tris, (n, i) => (i % 3 === across ? n + m : n));
  return { ...file, tris, min: file.min.map((n, i) => (i === across ? n + m : n)), max: file.max.map((n, i) => (i === across ? n + m : n)) };
}

/**
 * Measure 6 reads whole faces, not cuts: a pair of triangles of two made files that LOOK THE SAME WAY (the greatest
 * part of each one's normal lies along one axis, with one sign) and whose plans, seen along that axis, share a
 * field. Over that field the depth between the two triangles' planes runs straight; the part of the field where it
 * is under PLANE_M lies in one plane, and is a lap where its least width is over LAP_M. Faces that look at each
 * other (a door's foot on a floor) are no such pair: neither is drawn over the other.
 */
interface Face { p: number[][]; n: number[]; axis: number; sign: number; min: number[]; max: number[] }
type Flat = [number, number];

/** The faces of a made file that reach into a box of the world. */
function facesIn(file: MadeFile, min: readonly number[], max: readonly number[]): Face[] {
  const out: Face[] = [];
  const t = file.tris;
  for (let i = 0; i < t.length; i += 9) {
    const p = [[t[i], t[i + 1], t[i + 2]], [t[i + 3], t[i + 4], t[i + 5]], [t[i + 6], t[i + 7], t[i + 8]]];
    const lo = [0, 1, 2].map((a) => Math.min(p[0][a], p[1][a], p[2][a]));
    const hi = [0, 1, 2].map((a) => Math.max(p[0][a], p[1][a], p[2][a]));
    if ([0, 1, 2].some((a) => hi[a] < min[a] || lo[a] > max[a])) continue;
    const [u, v] = [[0, 1, 2].map((a) => p[1][a] - p[0][a]), [0, 1, 2].map((a) => p[2][a] - p[0][a])];
    const cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(cross[0], cross[1], cross[2]);
    if (!(length > 0)) continue;
    const n = cross.map((c) => c / length);
    const axis = [0, 1, 2].reduce((most, a) => (Math.abs(n[a]) > Math.abs(n[most]) ? a : most), 0);
    out.push({ p, n, axis, sign: Math.sign(n[axis]), min: lo, max: hi });
  }
  return out;
}

/** The part of a field with corners in order that lies where a * x + b * y + c is not under zero. */
function keptOf(field: Flat[], a: number, b: number, c: number): Flat[] {
  const out: Flat[] = [];
  for (let i = 0; i < field.length; i += 1) {
    const [p, q] = [field[i], field[(i + 1) % field.length]];
    const [fp, fq] = [a * p[0] + b * p[1] + c, a * q[0] + b * q[1] + c];
    if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fq >= 0)) { const k = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }
  }
  return out;
}

/** The least width of a field with corners in order: over its sides, the furthest corner from the side's line. */
function leastWidth(field: Flat[]): number {
  let least = Infinity;
  for (let i = 0; i < field.length; i += 1) {
    const [p, q] = [field[i], field[(i + 1) % field.length]];
    const side = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (side < 1e-12) continue;
    let far = 0;
    for (const r of field) far = Math.max(far, Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / side);
    least = Math.min(least, far);
  }
  return Number.isFinite(least) ? least : 0;
}

/** Two faces that look the same way: whether their plans share a field, and the least width of the part of it where they lie in one plane (0 where none does). */
function lapOf(m: Face, n: Face): { shared: boolean; width: number } {
  const none = { shared: false, width: 0 };
  if (m.axis !== n.axis || m.sign !== n.sign) return none;
  const d = m.axis;
  const [e, f] = [(d + 1) % 3, (d + 2) % 3];
  if (m.max[e] <= n.min[e] || m.min[e] >= n.max[e] || m.max[f] <= n.min[f] || m.min[f] >= n.max[f]) return none;
  const flat = (face: Face): Flat[] => {
    const q = face.p.map((c) => [c[e], c[f]] as Flat);
    const turn = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]);
    return turn < 0 ? [q[0], q[2], q[1]] : q;
  };
  let field = flat(m);
  const other = flat(n);
  for (let i = 0; i < 3 && field.length >= 3; i += 1) {
    const [p, q] = [other[i], other[(i + 1) % 3]];
    const [a, b] = [-(q[1] - p[1]), q[0] - p[0]];
    field = keptOf(field, a, b, -(a * p[0] + b * p[1]));
  }
  if (field.length < 3 || !(leastWidth(field) > 0)) return none;
  // The depth of a face's plane along the axis, at a place of the plan: a + b * x + c * y.
  const depth = (face: Face): number[] => {
    const k = face.n[0] * face.p[0][0] + face.n[1] * face.p[0][1] + face.n[2] * face.p[0][2];
    return [k / face.n[d], -face.n[e] / face.n[d], -face.n[f] / face.n[d]];
  };
  const [dm, dn] = [depth(m), depth(n)];
  const between = [dm[0] - dn[0], dm[1] - dn[1], dm[2] - dn[2]];
  field = keptOf(field, -between[1], -between[2], PLANE_M - between[0]);
  if (field.length >= 3) field = keptOf(field, between[1], between[2], PLANE_M + between[0]);
  return { shared: true, width: field.length >= 3 ? leastWidth(field) : 0 };
}

/**
 * Measure 6, no lap in one plane at a doorway: the pairs of made files, one of them `stone`, with faces inside the
 * box that look the same way and lie in one plane over more than LAP_M. `shared` counts the pairs of faces met whose
 * plans share a field at any depth, and `widest` is the widest part met that lies in one plane.
 */
function sameWayLaps(files: readonly MadeFile[], stone: MadeFile, min: readonly number[], max: readonly number[]): { faults: string[]; shared: number; widest: number } {
  const faults: string[] = [];
  let shared = 0; let widest = 0;
  const own = facesIn(stone, min, max);
  for (const file of files) {
    if (file === stone || file.part === stone.part) continue;
    let over = 0; let most = 0;
    for (const m of facesIn(file, min, max)) for (const n of own) {
      const lap = lapOf(m, n);
      if (!lap.shared) continue;
      shared += 1;
      most = Math.max(most, lap.width);
      if (lap.width > LAP_M) over += 1;
    }
    widest = Math.max(widest, most);
    if (over > 0) faults.push(`${stone.path} and ${file.path}: ${over} pairs of faces that look the same way lie in one plane, the widest over ${round(most)} m`);
  }
  return { faults, shared, widest };
}

/**
 * Measure 6, no bare strip beside a door: the places along a stretch, and the sides, where no up-looking face of the
 * stone within `proudM` of the floor's top reaches past the wall face (./whole-width.test.ts, `facesAt`: the face of
 * the layout's wall, which is the door's side there). A made wall's foot stands back from that face by its own
 * roughness; a stone that runs under the wall leaves no strip bare before it, and one that stops at the face may.
 */
function shortOfWalls(w: World, stone: MadeFile, s: Stretch): string[] {
  const faults: string[] = [];
  for (const a of s.alongAt) {
    const [left, right] = facesAt(w, s, a);
    const tops = piecesOf(stone, s, a).filter((piece) => [piece.yFrom, piece.yTo].every((y) => Math.abs(y - s.top) <= madeBuild.proudM));
    const [from, to] = [Math.min(Infinity, ...tops.map((piece) => piece.from)), Math.max(-Infinity, ...tops.map((piece) => piece.to))];
    if (!(from < left - EPS)) faults.push(`${stone.path}: its top stops at ${round(from)} across, short of the wall face at ${round(left)}, at ${round(a)} along`);
    if (!(to > right + EPS)) faults.push(`${stone.path}: its top stops at ${round(to)} across, short of the wall face at ${round(right)}, at ${round(a)} along`);
  }
  return faults;
}

/** A made file lifted by some metres: a broken copy. */
function lifted(file: MadeFile, m: number): MadeFile {
  const tris = Float32Array.from(file.tris, (n, i) => (i % 3 === 1 ? n + m : n));
  return { ...file, tris, min: file.min.map((n, i) => (i === 1 ? n + m : n)), max: file.max.map((n, i) => (i === 1 ? n + m : n)) };
}

/**
 * Measure 7 (the lead's ruling FF-19 of Dec 14, 2026, point 5: "no face of stones 6 and 7 shall stand in the room in
 * front of the made entry walls ... the stones' tops still run under the walls' feet with no bare place").
 *
 * A MOUTH is a floor beside the way, at one of its ends along the way, where (a) walls of the walk stand on it and it
 * stands out of them at that end, and (b) the layout's own floor under that end lies lower than it: there the floor
 * is a step up before a wall, and whatever of it stands before the wall is seen from the lower floor. Nothing of a
 * mouth is typed: the walls are `wallsAt`'s, the lower floor is a floor of the layout, the made files are the parts
 * of those names.
 *
 * The faces. Rays run along the way from the lower floor's side, on a grid of FINE_M, over the STRIP: across from
 * the walls' face toward the way out to the floor's far side, in height from the lower floor's top up to the floor's
 * own. Each ray is stopped first by the floor's made file somewhere (or nowhere) and meets the made walls' SURFACE
 * where it first crosses a face of them that looks toward the lower floor (the greatest part of its normal). A made
 * wall is worn: its surface stands back from the layout's face, its foot does not everywhere reach down to the lower
 * floor, and its mouth is wider than the layout's.
 *   - Where the ray meets both, the stone must lie behind the walls' surface by PLANE_M at least (two faces nearer
 *     than that lie in one plane: the lead's number of FF-4).
 *   - Where it meets the stone and no wall face (under a worn foot), the stone must lie that far behind the
 *     layout's face of the walls.
 *   - A column of rays in which none meets a wall face is the made mouth's own: what stands there is the floor of
 *     the mouth, which the walker steps onto. It is counted and not judged.
 *
 * The ground. Looks run straight down on the same grid over the plan of the strip, the whole length of the floor,
 * PLANE_M inside its ends and twice that inside its far side (a made stone's side is worn into its box, and its
 * corner is worn round: MEASURED on Dec 14, 2026, the left stone's far corner toward the room gives way 0.008 m
 * from its side and 0.006 m from its end, in the film set).
 *   - No hole: under every look the stone has a face that looks up, no deeper than `proudM` under the lower floor.
 *   - Under the walls: further behind the walls' deepest surface (as the rays met it) than an eighth of a body's
 *     width, the stone has an up-looking face within `proudM` of its own floor's top: the top runs under the wall.
 * Between the two the walls' worn surface stands; what lies there is held by the first rule alone.
 */
/** The grid of measure 7: a sixteenth of the grid of the other measures. The strip is no higher than a step. */
const FINE_M = GRID_M / 16;

/** A floor beside the way at an end where it stands out of walls toward a lower floor of the layout. */
interface Mouth {
  join: Join; s: Stretch;
  /** The side of the way it lies on (-1 or 1), and the way a look from the lower floor runs along the stretch (-1 or 1). */
  side: number; dir: number;
  /** Along the way: the floor's end toward the lower floor, its other end, and the layout's face of the walls. */
  end: number; other: number; plane: number;
  /** Across the way: the walls' face toward the way, and the floor's far side. */
  from: number; far: number;
  /** The top of the lower floor, the names of the walls, and the parts their made files are handed in for. */
  before: number; walls: string[]; wallParts: string[];
}

function mouthsOf(w: World): Mouth[] {
  const out: Mouth[] = [];
  const ids = besideIds();
  for (const s of stretchesOf(w)) {
    const across = s.along === 2 ? 0 : 2;
    const mid = s.join.shape;
    for (const join of joins.filter((j) => ids.includes(j.id))) {
      const shape = join.shape;
      if (shape.kind !== 'box' || mid.kind !== 'box') continue;
      // Beside this stretch: at its place along the way and at its height.
      if (Math.abs(shape.centre[s.along] - mid.centre[s.along]) > EPS || Math.abs(topOf(shape) - s.top) > EPS) continue;
      const side = Math.sign(shape.centre[across] - s.middle);
      const far = shape.centre[across] + (side * shape.size[across]) / 2;
      for (const dir of [1, -1]) {
        const end = shape.centre[s.along] - (dir * shape.size[s.along]) / 2;
        const other = shape.centre[s.along] + (dir * shape.size[s.along]) / 2;
        // The walls that stand on it and that it stands out of at this end: their face toward this end lies inside its length.
        const stand = w.ground.solids.filter((solid) => {
          const wall = solid.shape;
          if (wall.kind !== 'box' || wall.turnYDeg !== 0 || !wallsAt(w, s.top).includes(wall)) return false;
          const face = wall.centre[s.along] - (dir * wall.size[s.along]) / 2;
          const lapsAcross = Math.min(wall.centre[across] + wall.size[across] / 2, shape.centre[across] + shape.size[across] / 2) - Math.max(wall.centre[across] - wall.size[across] / 2, shape.centre[across] - shape.size[across] / 2);
          return lapsAcross > EPS && dir * (face - end) > EPS && dir * (other - face) > EPS;
        });
        if (stand.length === 0) continue;
        const faces = stand.map((solid) => solid.shape.centre[s.along] - (dir * (solid.shape as { size: number[] }).size[s.along]) / 2);
        const plane = dir > 0 ? Math.min(...faces) : Math.max(...faces);
        const from = side > 0
          ? Math.min(...stand.map((solid) => solid.shape.centre[across] - (solid.shape as { size: number[] }).size[across] / 2))
          : Math.max(...stand.map((solid) => solid.shape.centre[across] + (solid.shape as { size: number[] }).size[across] / 2));
        // The layout's floor one stands on before the walls: under the part of the floor that stands out, at a quarter of its width from its far side.
        const [x, z] = planOf(s, (end + plane) / 2, shape.centre[across] + (side * shape.size[across]) / 4);
        const lower = listed(w.ground.floors).filter((f) => inside(f.shape, x, z) && topOf(f.shape) < s.top - EPS).map((f) => topOf(f.shape));
        if (lower.length === 0) continue;
        out.push({ join, s, side, dir, end, other, plane, from, far, before: Math.max(...lower), walls: stand.map((solid) => solid.id), wallParts: stand.map((solid) => partId(UNIT, solid.id)) });
      }
    }
  }
  return out;
}

/** Where a straight line along one axis of the world, through a point's two other numbers, crosses faces: each crossing's place along that axis. */
function crossings(faces: readonly Face[], axis: number, at: readonly number[]): number[] {
  const [i, j] = [0, 1, 2].filter((a) => a !== axis);
  const out: number[] = [];
  for (const f of faces) {
    if (f.min[i] > at[i] || f.max[i] < at[i] || f.min[j] > at[j] || f.max[j] < at[j]) continue;
    const [a, b, c] = f.p;
    const d = (b[i] - a[i]) * (c[j] - a[j]) - (b[j] - a[j]) * (c[i] - a[i]);
    if (Math.abs(d) < 1e-14) continue;
    const u = ((at[i] - a[i]) * (c[j] - a[j]) - (at[j] - a[j]) * (c[i] - a[i])) / d;
    const v = ((b[i] - a[i]) * (at[j] - a[j]) - (b[j] - a[j]) * (at[i] - a[i])) / d;
    if (u < 0 || v < 0 || u + v > 1) continue;
    out.push(a[axis] + u * (b[axis] - a[axis]) + v * (c[axis] - a[axis]));
  }
  return out;
}

/** A point of the world from a place along a stretch, a place across it and a height. */
const pointOf = (s: Stretch, a: number, c: number, y: number): number[] => (s.along === 2 ? [c, y, a] : [a, y, c]);

/** The box of the world a mouth's measure reads: the strip across, from the lower floor's top less `proudM` up to the floor's top and `proudM`, the floor's length and `proudM` before it. */
function mouthBox(m: Mouth): { min: number[]; max: number[] } {
  const reach = madeBuild.proudM;
  const [a0, a1] = [Math.min(m.end - m.dir * reach, m.other), Math.max(m.end - m.dir * reach, m.other)];
  const [c0, c1] = [Math.min(m.from, m.far), Math.max(m.from, m.far)];
  const [lo, hi] = [pointOf(m.s, a0, c0, m.before - reach), pointOf(m.s, a1, c1, m.s.top + reach)];
  return { min: lo, max: hi };
}

/**
 * Measure 7, the faces. `judged` counts the rays that met the stone and a wall face, `least` is the least the stone
 * lay behind the walls' surface on them, `deepest` the furthest a wall's surface stood back from the layout's face,
 * `open` the rays that met the stone and no wall face in a column that has one, `mouth` the rays that met the stone
 * in a column that has none.
 */
function facesBefore(m: Mouth, stone: MadeFile, walls: readonly MadeFile[]): { faults: string[]; judged: number; least: number; deepest: number; open: number; mouth: number } {
  const { s } = m;
  const { min, max } = mouthBox(m);
  const own = facesIn(stone, min, max);
  const surface = walls.flatMap((file) => facesIn(file, min, max)).filter((f) => f.axis === s.along && f.sign === -m.dir);
  const first = (faces: readonly Face[], at: readonly number[]): number | null => {
    const met = crossings(faces, s.along, at).filter((a) => m.dir * (m.other - a) >= 0);
    return met.length === 0 ? null : m.dir > 0 ? Math.min(...met) : Math.max(...met);
  };
  let judged = 0; let least = Infinity; let deepest = -Infinity; let open = 0; let mouth = 0;
  let before = 0; let worst = Infinity; let where = '';
  const columns = Math.floor(Math.abs(m.far - m.from) / FINE_M);
  const rows = Math.floor((s.top - m.before) / FINE_M);
  for (let k = 0; k < columns; k += 1) {
    const c = m.from + m.side * (k + 0.5) * FINE_M;
    const rays: { y: number; stone: number | null; wall: number | null }[] = [];
    for (let r = 0; r < rows; r += 1) {
      const y = m.before + (r + 0.5) * FINE_M;
      const at = pointOf(s, 0, c, y);
      rays.push({ y, stone: first(own, at), wall: first(surface, at) });
    }
    for (const ray of rays) if (ray.wall !== null) deepest = Math.max(deepest, m.dir * (ray.wall - m.plane));
    if (rays.every((ray) => ray.wall === null)) { mouth += rays.filter((ray) => ray.stone !== null).length; continue; }
    for (const ray of rays) {
      if (ray.stone === null) continue;
      const behind = m.dir * (ray.stone - (ray.wall ?? m.plane));
      if (ray.wall === null) open += 1; else { judged += 1; least = Math.min(least, behind); }
      if (behind < PLANE_M) { before += 1; if (behind < worst) { worst = behind; where = `${round(c)} across, ${round(ray.y)} high`; } }
    }
  }
  const faults = before === 0 ? [] : [`${stone.path}: at ${before} places its face lies less than ${PLANE_M} m behind the surface of ${m.walls.join(' and ')}; at the worst ${round(-worst)} m before it, at ${where}`];
  return { faults, judged, least, deepest, open, mouth };
}

/** Measure 7, the ground. `places` counts the looks, `under` those that lie under the walls behind their worn surface. */
function groundUnder(m: Mouth, stone: MadeFile, deepest: number): { faults: string[]; places: number; under: number } {
  const { s } = m;
  const { min, max } = mouthBox(m);
  const tops = facesIn(stone, min, max).filter((f) => f.n[1] > 0);
  const reach = madeBuild.proudM;
  let places = 0; let under = 0; let holes = 0; let short = 0; let holeAt = ''; let shortAt = '';
  const columns = Math.floor((Math.abs(m.far - m.from) - 2 * PLANE_M) / FINE_M);
  const steps = Math.floor((Math.abs(m.other - m.end) - 2 * PLANE_M) / FINE_M);
  for (let k = 0; k < columns; k += 1) {
    const c = m.from + m.side * (k + 0.5) * FINE_M;
    for (let i = 0; i < steps; i += 1) {
      const a = m.end + m.dir * (PLANE_M + (i + 0.5) * FINE_M);
      const met = crossings(tops, 1, pointOf(s, a, c, 0));
      const top = Math.max(-Infinity, ...met);
      places += 1;
      if (!(top >= m.before - reach)) { holes += 1; if (holeAt === '') holeAt = `${round(c)} across, ${round(a)} along`; }
      if (m.dir * (a - m.plane) - deepest <= GRID_M) continue;
      under += 1;
      if (!met.some((y) => Math.abs(y - s.top) <= reach)) { short += 1; if (shortAt === '') shortAt = `${round(c)} across, ${round(a)} along`; }
    }
  }
  const faults: string[] = [];
  if (holes > 0) faults.push(`${stone.path}: at ${holes} places of ${places} no top of it closes the ground before or under ${m.walls.join(' and ')}, the first at ${holeAt}`);
  if (short > 0) faults.push(`${stone.path}: at ${short} places of ${under} under ${m.walls.join(' and ')} no top of it lies within ${reach} m of the floor's, the first at ${shortAt}`);
  return { faults, places, under };
}

/** A made file moved along the way of a stretch by some metres: a broken copy. */
function movedAlong(file: MadeFile, s: Stretch, m: number): MadeFile {
  const tris = Float32Array.from(file.tris, (n, i) => (i % 3 === s.along ? n + m : n));
  return { ...file, tris, min: file.min.map((n, i) => (i === s.along ? n + m : n)), max: file.max.map((n, i) => (i === s.along ? n + m : n)) };
}

/**
 * Measure 8 (the lead's ruling FF-26 of Dec 14, 2026, point 4: "The stones' low row must not lie in the plane of the
 * landing's worn top where the two overlap in plan", for "two faces in one plane flicker whatever lies behind them").
 *
 * At a mouth the floor beside the way stands out of the walls over the layout's lower floor, the one a walker stands
 * on before the walls, and its made file closes the ground at the walls' foot with a LOW ROW: up-looking faces that
 * lie under the lower floor's top. The lower floor has a made file of its own, worn at its edge; where the two run
 * over each other in plan, a face of the one may lie in the plane of a face of the other.
 *   - The measure is measure 6's, with its two numbers (`sameWayLaps`, PLANE_M, LAP_M), between the floor's made
 *     file and the lower floor's alone: over the floor's own box, wider by `proudM` on every side of the plan, from
 *     `proudM` under the lower floor's top up to `proudM` over the floor's own, no face of the one lies in one plane
 *     with a face of the other that looks the same way, over more than LAP_M.
 *   - The two do run over each other: up-looking faces of both share a field in plan, and some of the floor's lie
 *     wholly under the lower floor's top (`lowShared`), so the measure has met what it judges.
 *   - The highest of those lies deeper under the lower floor's top than PLANE_M and no deeper than `proudM`.
 * Nothing of it is typed: the lower floor is the layout's, found as `mouthsOf` finds its top, and its made file is
 * the part of its name.
 */
/** The parts of the layout's floors one stands on before a mouth's walls: those under the floor's end, where `mouthsOf` looks, whose top is the mouth's `before`. */
function partsBefore(w: World, m: Mouth): string[] {
  const shape = m.join.shape;
  if (shape.kind !== 'box') throw new Error(`${m.join.part}: the floor at the mouth is no box`);
  const across = m.s.along === 2 ? 0 : 2;
  const [x, z] = planOf(m.s, (m.end + m.plane) / 2, shape.centre[across] + (m.side * shape.size[across]) / 4);
  return listed(w.ground.floors).filter((f) => inside(f.shape, x, z) && Math.abs(topOf(f.shape) - m.before) <= EPS).map((f) => partId(UNIT, f.id));
}

/** The box of measure 8: the floor's own box, wider by `proudM` on every side of the plan, from `proudM` under the lower floor's top to `proudM` over the floor's own. */
function lowBox(m: Mouth): { min: number[]; max: number[] } {
  const shape = m.join.shape;
  if (shape.kind !== 'box') throw new Error(`${m.join.part}: the floor at the mouth is no box`);
  const reach = madeBuild.proudM;
  return {
    min: [shape.centre[0] - shape.size[0] / 2 - reach, m.before - reach, shape.centre[2] - shape.size[2] / 2 - reach],
    max: [shape.centre[0] + shape.size[0] / 2 + reach, m.s.top + reach, shape.centre[2] + shape.size[2] / 2 + reach],
  };
}

/**
 * Measure 8: the pairs of up-looking faces, one of the lower floor's made file and one of the floor's, whose plans
 * share a field inside a box, at any height (`pairs`); those of them where the floor's face lies wholly under a
 * height, the lower floor's top (`under`); and how far under that height the highest of these faces of the floor
 * reaches (`sunkM`, Infinity where there is none).
 */
function lowShared(before: MadeFile, stone: MadeFile, min: readonly number[], max: readonly number[], y: number): { pairs: number; under: number; sunkM: number } {
  const up = (f: Face): boolean => f.axis === 1 && f.sign === 1;
  const own = facesIn(stone, min, max).filter(up);
  let pairs = 0; let under = 0; let highest = -Infinity;
  for (const m of facesIn(before, min, max).filter(up)) {
    for (const n of own) {
      if (!lapOf(m, n).shared) continue;
      pairs += 1;
      if (!(n.max[1] < y)) continue;
      under += 1;
      highest = Math.max(highest, n.max[1]);
    }
  }
  return { pairs, under, sunkM: y - highest };
}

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
  it('5. the made stones span every such stretch from wall face to wall face with no gap, and no two of them lap in one plane; the broken copies fail', () => {
    const beside = besideParts();
    expect(beside.length).toBeGreaterThan(0);
    // Once the far door is down nothing stands on any floor: there the stone tops alone are measured.
    expect(standingAt(downSlot())).toEqual([]);
    for (const tier of madeSets()) {
      const set = tier ?? 'the film set';
      const standing = madeFilesOf(tier, restSlot());
      const down = madeFilesOf(tier, downSlot());
      // Each joined floor has its one made file in this set.
      for (const j of joins) expect(down.filter((f) => f.part === j.part).length, `${set}: ${j.part}`).toBe(1);
      expect(bareStone(world, down, []), `${set}, the far door down`).toEqual([]);
      expect(bareStone(world, standing, standingAt(restSlot())), `${set}, the far door standing`).toEqual([]);
      const laps = lapped(world, down);
      expect(laps.faults, set).toEqual([]);
      // The measure met faces of two files over one run (the bed of a side stone under the middle stone), and what of them lies in one plane is no wider than LAP_M.
      expect(laps.pairs, set).toBeGreaterThan(0);
      expect(laps.widest, set).toBeLessThanOrEqual(LAP_M);
      // Broken copy 1: with the files of the slabs beside the way taken out, the stone has gaps, in both states.
      expect(bareStone(world, down.filter((f) => !beside.includes(f.part)), []), set).not.toEqual([]);
      expect(bareStone(world, standing.filter((f) => !beside.includes(f.part)), standingAt(restSlot())), set).not.toEqual([]);
      // Broken copy 2: the files of the standing door's state read with nothing counted as standing: the run under the door is seen bare.
      expect(bareStone(world, standing, []), set).not.toEqual([]);
      // Broken copy 3: each side stone in turn, moved an eighth of a body's width toward the way's line, lies with its top in the middle stone's plane.
      let moved = 0;
      for (const s of stretchesOf(world)) {
        const across = s.along === 2 ? 0 : 2;
        const sides = down.filter((f) => beside.includes(f.part) && f.max[s.along] >= s.alongAt[0] && f.min[s.along] <= s.alongAt[0] && Math.abs(f.max[1] - s.top) <= madeBuild.proudM);
        for (const side of sides) {
          const toward = Math.sign(s.middle - (side.min[across] + side.max[across]) / 2);
          const broken = down.map((f) => (f === side ? movedAcross(f, s, toward * GRID_M) : f));
          expect(lapped(world, broken).faults, `${set}: ${side.part} moved`).not.toEqual([]);
          moved += 1;
        }
      }
      expect(moved, set).toBe(beside.length);
    }
  });
  it('6. at the far doorway the stone under the door lies in one plane with no other made file, door standing and door down, and its top runs under the wall at both sides of the door; the broken copies fail', () => {
    // The doorway's stretch: the one the far door stands on while it stands.
    const stood = standingAt(restSlot());
    const doorways = stretchesOf(world).filter((s) => stood.some((shape) => stoodOn(shape, s, s.alongAt[0]) !== null));
    expect(doorways.length).toBe(1);
    const s = doorways[0];
    const shape = s.join.shape;
    if (shape.kind !== 'box') throw new Error(`${s.join.part}: the floor under the far door is no box`);
    // The box of the measure: the floor's own box, wider by `proudM` on every side of the plan, from its foot up to the top of the standing door.
    const reach = madeBuild.proudM;
    const min = [shape.centre[0] - shape.size[0] / 2 - reach, bottomOf(shape), shape.centre[2] - shape.size[2] / 2 - reach];
    const max = [shape.centre[0] + shape.size[0] / 2 + reach, Math.max(...stood.map((m) => topOf(m))), shape.centre[2] + shape.size[2] / 2 + reach];
    const mine = (f: string): boolean => f.startsWith(`${s.join.part}:`);
    for (const tier of madeSets()) {
      const set = tier ?? 'the film set';
      for (const [state, slot] of [['the far door standing', restSlot()], ['the far door down', downSlot()]] as const) {
        const files = madeFilesOf(tier, slot);
        const stone = files.find((f) => f.part === s.join.part)!;
        const laps = sameWayLaps(files, stone, min, max);
        expect(laps.faults, `${set}, ${state}`).toEqual([]);
        expect(laps.widest, `${set}, ${state}`).toBeLessThanOrEqual(LAP_M);
        // The stone alone beside the door's own plan (the standing door's run, which is the sunk door's top as well): no strip lies bare between the door and a wall face.
        expect(bareStone(world, [stone], stood).filter(mine), `${set}, ${state}`).toEqual([]);
        // Over the door's plan the stone's top is left out: with nothing counted there, the stone alone leaves the doorway bare.
        expect(bareStone(world, [stone], []).filter(mine), `${set}, ${state}`).not.toEqual([]);
        // Beside the door the stone's top runs under the wall at both sides, at every place along.
        expect(shortOfWalls(world, stone, s), `${set}, ${state}`).toEqual([]);
        // Broken copy 1: moved an eighth of a body's width across the way, the stone stops short of one wall face.
        expect(shortOfWalls(world, movedAcross(stone, s, GRID_M), s), `${set}, ${state}`).not.toEqual([]);
        expect(shortOfWalls(world, movedAcross(stone, s, -GRID_M), s), `${set}, ${state}`).not.toEqual([]);
      }
      // With the door down the measure met faces of the door and the stone over one field (the door's top over the stone), and none of them in one plane.
      const down = madeFilesOf(tier, downSlot());
      const stone = down.find((f) => f.part === s.join.part)!;
      expect(sameWayLaps(down, stone, min, max).shared, set).toBeGreaterThan(0);
      // Broken copy 2: the stone lifted until its top under the way's line lies at the floor's height, which is the plane of the sunk door's top.
      const under = piecesOf(stone, s, s.alongAt[Math.floor(s.alongAt.length / 2)]).filter((piece) => piece.from <= s.middle && piece.to >= s.middle);
      expect(under.length, set).toBeGreaterThan(0);
      const sunkM = s.top - Math.max(...under.map((piece) => Math.max(piece.yFrom, piece.yTo)));
      expect(sunkM, set).toBeGreaterThan(PLANE_M);
      expect(sameWayLaps(down.map((f) => (f === stone ? lifted(f, sunkM) : f)), lifted(stone, sunkM), min, max).faults, set).not.toEqual([]);
    }
  });

  it('7. at the stair mouth no face of a floor beside the way stands in the room before the made walls it runs under, and its top closes the ground before and under their feet; the broken copies fail', () => {
    const mouths = mouthsOf(world);
    // A mouth at each side of the way.
    expect(mouths.map((m) => m.side).sort()).toEqual([-1, 1]);
    for (const tier of madeSets()) {
      const set = tier ?? 'the film set';
      const files = madeFilesOf(tier, restSlot());
      for (const m of mouths) {
        const at = `${set}, ${m.join.part}`;
        const stone = files.find((f) => f.part === m.join.part)!;
        const walls = files.filter((f) => m.wallParts.includes(f.part));
        expect(walls.length, at).toBe(m.wallParts.length);
        const faces = facesBefore(m, stone, walls);
        expect(faces.faults, at).toEqual([]);
        expect(faces.judged, at).toBeGreaterThan(0);
        expect(faces.least, at).toBeGreaterThanOrEqual(PLANE_M);
        const ground = groundUnder(m, stone, faces.deepest);
        expect(ground.faults, at).toEqual([]);
        expect(ground.under, at).toBeGreaterThan(0);
        expect(ground.places, at).toBeGreaterThan(ground.under);
        console.log(`MOUTH ${at}: under ${m.walls.join(' and ')}, before them a floor at ${round(m.before)}; ${faces.judged} rays met the stone and a wall face, the stone behind by ${faces.least.toFixed(4)} m at the least; the walls' surface stands back ${faces.deepest.toFixed(4)} m at the most; ${faces.open} rays met the stone under a worn foot, ${faces.mouth} in the made mouth; ${ground.places} looks down, ${ground.under} of them under the walls`);
        // Broken copy 1: moved an eighth of a body's width toward the lower floor, the stone stands before the walls' surface.
        expect(facesBefore(m, movedAlong(stone, m.s, -m.dir * GRID_M), walls).faults, at).not.toEqual([]);
        // Broken copy 2: moved an eighth of a body's width across, toward the way, the stone leaves the ground open at its far side.
        expect(groundUnder(m, movedAcross(stone, m.s, -m.side * GRID_M), faces.deepest).faults, at).not.toEqual([]);
        // Broken copy 3: lowered by `proudM`, no top of the stone lies at the floor's height under the walls.
        expect(groundUnder(m, lifted(stone, -madeBuild.proudM), faces.deepest).faults, at).not.toEqual([]);
      }
    }
  });

  it('8. at the stair mouth no face of a floor beside the way lies in one plane with the made floor one stands on before the walls, where the two run over each other in plan; the broken copies fail', () => {
    const mouths = mouthsOf(world);
    // A mouth at each side of the way.
    expect(mouths.map((m) => m.side).sort()).toEqual([-1, 1]);
    for (const tier of madeSets()) {
      const set = tier ?? 'the film set';
      const files = madeFilesOf(tier, restSlot());
      for (const m of mouths) {
        const at = `${set}, ${m.join.part}`;
        const stone = files.find((f) => f.part === m.join.part)!;
        // The made file of the lower floor before the walls: one floor of the layout, one file.
        const parts = partsBefore(world, m);
        expect(parts.length, at).toBe(1);
        const before = files.filter((f) => parts.includes(f.part));
        expect(before.length, at).toBe(1);
        const { min, max } = lowBox(m);
        // The two run over each other in plan: the measure meets pairs of up-looking faces, some with the floor's face under the lower floor's top.
        const low = lowShared(before[0], stone, min, max, m.before);
        expect(low.pairs, at).toBeGreaterThan(0);
        expect(low.under, at).toBeGreaterThan(0);
        // None of their faces that look the same way lie in one plane.
        const laps = sameWayLaps([before[0], stone], stone, min, max);
        expect(laps.faults, at).toEqual([]);
        expect(laps.widest, at).toBeLessThanOrEqual(LAP_M);
        // Where the stone's own up-looking faces lie under the lower floor's faces, of whichever row of the stone they are (the case asks no row), the highest of them lies under that floor's top by more than PLANE_M, and closes the ground no deeper than `proudM` under it.
        expect(low.sunkM, at).toBeGreaterThan(PLANE_M);
        expect(low.sunkM, at).toBeLessThanOrEqual(madeBuild.proudM);
        console.log(`LOW ROW ${at}: before the walls ${before[0].path}, its floor's top at ${round(m.before)}; ${low.pairs} pairs of up-looking faces share a field in plan, ${low.under} of them with the floor's face under that top; ${laps.shared} pairs of faces that look the same way; the widest part in one plane ${laps.widest.toFixed(4)} m; the highest of the floor's own up-looking faces that lie under the lower floor's faces, of whichever row of the stone they are (the case asks no row), lies ${low.sunkM.toFixed(4)} m under that top`);
        // Broken copies: the stone lifted by steps of PLANE_M until the low row under the lower floor stands at that floor's top. On the way it passes through the worn edge of the lower floor's made file, and one copy at least lies in one plane with it.
        const steps = Math.ceil(low.sunkM / PLANE_M);
        const inPlane = Array.from({ length: steps }, (_, i) => lifted(stone, (i + 1) * PLANE_M)).filter((copy) => sameWayLaps([before[0], copy], copy, min, max).faults.length > 0);
        expect(inPlane.length, at).toBeGreaterThan(0);
      }
    }
  });
});
