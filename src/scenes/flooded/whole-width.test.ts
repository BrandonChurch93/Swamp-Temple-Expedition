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
});
