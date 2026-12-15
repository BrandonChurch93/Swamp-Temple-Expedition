// The flooded room, shut at its walls (the lead's rulings FF-32 and FF-37 of Dec 14, 2026: "The room is shut at its
// walls: the holes are closed at the room's own walls, floor and doors"). A walker who stands in the room, on the way
// in with the far door shut, sees no part of another unit through or under a wall of the room. This file measures it
// with no picture: it casts looks from eyes at the room's standing places at the feet and the upright edges of the
// room's walls, against the made files of the whole world as the page's list places them on the way in, in the film
// set and in the rough set.
//   1. The walls are the layout's own: the things of the room of the kind wall, and the far door, which stands shut on
//      the floor on the way in.
//   2. The eyes stand where the walk lets a body stand (src/walk/state.ts, `standAt`, and the walls by the walk's own
//      rule), on a grid of the body's width, at the walker's eye height, at a half and at a quarter of it: in a
//      headset the walker's own height is used, and he may stoop or kneel.
//   3. The looks are aimed at the faces of the walls' boxes that are turned to the eye: a band at each wall's foot, a
//      step's rise under it and over it, and columns beside every upright edge of a face, up to the wall's top. Each
//      look runs on through its aim to the first face it meets, of whichever side (the page draws both sides).
//   4. A look RUNS UNDER OR THROUGH A WALL when the first face it meets is a face of another unit and, on its way
//      there, it runs through or under the walls deeper than `proudM` from their free sides. Where two walls that
//      stand on the floor meet only at an upright edge, the corner behind that edge, as wide as the one wall is thick
//      and as deep as the other, is wall too: the layout leaves it empty, and a look through the edge runs through
//      it (the lead's ruling FF-39, point 1). A look that leaves through the stair mouth, the side doorway or an
//      opening of the roof runs through no wall; neither does a look that grazes the worn edge of a jamb within
//      `proudM`, which is how far a made file may stand off its thing's box (made.test.ts).
//   5. Such a look is WITHIN THE REACH OF THE WALLS' FILES where it runs no lower than `proudM` under the foot of the
//      wall it runs under, which is as low as that wall's made file may reach; lower, it is UNDER THE REACH.
//   6. Three cases a set, on one casting (the lead's ruling FF-39, point 4):
//      (a) within the reach of the walls' files no look passes a wall: THE COUNT MUST READ 0;
//      (b) the looks under the reach are held by a ceiling, set by set, at what was measured when the walls were
//          shut (`UNDER_THE_REACH_MAY`), so that the band cannot grow unseen; the row UNDER THE REACH OF THE WALLS'
//          FILES prints the number;
//      (c) the whole rule, no look under or through a wall at all, stands as an expected fail: the open band below
//          the foot course of the left wall by the pool (the plan FF-36, row 11), which no file of the room may
//          reach and only a thing of the layout at the pool's left side would close, was left to the quality pass
//          by the lead's ruling FF-37, point 6. When that pass closes the band, case (c) turns, its mark comes off
//          and the ceilings of (b) go to 0.
//   7. The broken copy: with the made file of the shut far door taken out of the list, looks are counted at that door.
// THE LIMITS OF THE GRID, measured on Dec 14, 2026. The eyes stand on a grid of the body's width: a set casts 2623614
// looks. At half that grid a set casts 12949170 looks and takes about 90 s, too near the limit of one test; it found
// the same holes, and two things this grid passes: under the foot course 7 looks of the film set and 4 of the rough
// set where this grid finds 2 and 1; and, in the film set, 2 looks through a notch at the head of the side doorway,
// between the end of the wall above the doorway (its made end at along -36.11) and the near jamb (made at along -36.04
// to -36.07), 0.04 to 0.07 m wide above height 0.5, onto the side passage's own roof 0.3 m behind it. This grid counts
// 0 looks through that notch in both sets. One sheet in left-wall-above-the-doorway.glb would close it; it is a matter
// of the look and is left to the quality pass (the lead's ruling FF-39, point 5).
// Left out, and said by the print: the things of the list that name a node or bones of their file (a body on a rig
// stands where its rig puts it, not where its file does), and the walker's own hands, which ride with him.
// Nothing here is a typed copy of a place: the walls, the floors, the body and the grids are read from the layout,
// the blockout and the config.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { BuiltModel, DrawList } from '../../core/draw.ts';
import { bottomOf, gapOrDepth, inside, topOf } from '../../walk/geometry.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, standAt } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { drawAll, gatherDrawings } from '../../capture/world.ts';
import { areaOf, boundsOf, groundOf, thingsOf, walkShape } from '../logrun/blockout.ts';
import { KIND } from '../logrun/words.ts';
import { sinkersOf, standsOnTheFloor, UNIT } from './system.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
/** The whole world, as `npm run walk` plays it: every system of every folder. */
const world = makeWorld(sources, gatherSystems());
const walk = sources.config.walk;
/** The body as the walk's moving reads it (src/walk/state.ts, `Body`): half its width, a step's rise, the head over the feet. */
const body = { halfM: walk.bodyWidthM / 2, riseM: walk.build.stepRiseM, headM: walk.eyeHeightM };
/** The grid of the looks: an eighth of the body's width, the grid of whole-width.test.ts. */
const GRID_M = walk.bodyWidthM / 8;
/** The grid of the eyes: the body's width. */
const EYE_GRID_M = walk.bodyWidthM;
/** The heights of the eyes over the feet, as shares of the walker's eye height: standing, stooping, kneeling. */
const EYE_SHARES: readonly number[] = [1, 1 / 2, 1 / 4];
const EPS = 1e-6;
const area = areaOf(sources, UNIT);
const box = boundsOf(area);
const ground = groundOf(sources, UNIT, []);
interface MadeBuild { proudM: number; files?: Record<string, string> }
const madeBuild = (JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { units: Record<string, { build: MadeBuild }> }).units[UNIT].build;
/** The sets of made files: the film set (no tier's own) and each smaller set that the config names, by its tier. */
const madeSets = (): (string | undefined)[] => [undefined, ...Object.keys(madeBuild.files ?? {})];
/** The units of the list whose things ride with the walker and have no place of their own in the world. */
const WITH_THE_WALKER: readonly string[] = ['hands'];
/** The preset of the way in: the walker enters this room, its far door shut. */
const WAY_IN = UNIT;
const round = (n: number): number => Math.round(n * 1000) / 1000;
/** The name of a set of made files in this file's rows: its tier, or these words for the film set. */
const nameOf = (tier: string | undefined): string => tier ?? 'the film set';
/** The ceilings of case (b): the looks under the reach of the walls' files, set by set, as measured when the walls were shut (Dec 14, 2026). They go to 0 when the quality pass closes the open band below the foot course. */
const UNDER_THE_REACH_MAY: Readonly<Record<string, number>> = { 'the film set': 2, rough: 1 };

/** A wall of the room, as its box in the layout: its corners, and whether it stands on the room's floor (a look under its foot runs under the wall). */
interface Wall { name: string; part: string; min: number[]; max: number[]; stands: boolean }

/** The far door: the sinker that stands on the floor. */
const doors = sinkersOf(sources, world.table).filter((t) => standsOnTheFloor(sources, t));
const floorY = area.floor_y ?? Number.NaN;
const walls: Wall[] = [...thingsOf(sources, UNIT).filter((t) => t.solid.kind === KIND.wall && !t.solid.moves), ...doors].map((t) => {
  const shape = walkShape(t.solid);
  if (shape.kind !== 'box' || shape.turnYDeg !== 0) throw new Error(`${t.name}: this file reads a wall as a box that is not turned`);
  const min = shape.centre.map((c, i) => c - shape.size[i] / 2);
  const max = shape.centre.map((c, i) => c + shape.size[i] / 2);
  return { name: t.name, part: t.part, min, max, stands: bottomOf(shape) <= floorY + body.riseM };
});

/** The corners behind the upright edges at which two standing walls meet with no face in common: as wide as the one wall is thick, as deep as the other, as high as the lower of the two. */
const corners: Wall[] = [];
walls.forEach((a, i) => {
  walls.slice(i + 1).forEach((b) => {
    if (!a.stands || !b.stands) return;
    // The plans share one point: no length across and no length along.
    const shared = [0, 2].map((k) => Math.min(a.max[k], b.max[k]) - Math.max(a.min[k], b.min[k]));
    if (!shared.every((v) => Math.abs(v) < EPS)) return;
    const thin = (w: Wall): 0 | 2 => (w.max[0] - w.min[0] <= w.max[2] - w.min[2] ? 0 : 2);
    if (thin(a) === thin(b)) return;
    const [onX, onZ] = thin(a) === 0 ? [a, b] : [b, a];
    corners.push({ name: `The corner of ${a.name} and ${b.name}`, part: '', min: [onX.min[0], Math.max(a.min[1], b.min[1]), onZ.min[2]], max: [onX.max[0], Math.min(a.max[1], b.max[1]), onZ.max[2]], stands: true });
  });
});
/** The walls and the corners between them: what a look must not run through. */
const shell: readonly Wall[] = [...walls, ...corners];

/** The wall, or the corner, a point lies in: in its plan and under its top; a wall that stands on the floor reaches down without end (a look under its foot runs under the wall), a wall over an opening begins at its foot. Its number in `shell`, -1 where it lies in none. */
const inWalls = (x: number, y: number, z: number): number =>
  shell.findIndex((w) => x >= w.min[0] - EPS && x <= w.max[0] + EPS && z >= w.min[2] - EPS && z <= w.max[2] + EPS && y < w.max[1] && (w.stands || y > w.min[1]));
/** The wall a point lies deep in: every point within `proudM` of it, to the sides, over it and under it, lies in the walls too. -1 where it does not. */
function deepIn(x: number, y: number, z: number): number {
  const m = madeBuild.proudM;
  for (const dx of [-m, 0, m]) for (const dy of [-m, 0, m]) for (const dz of [-m, 0, m]) if (inWalls(x + dx, y + dy, z + dz) < 0) return -1;
  return inWalls(x, y, z);
}

/** A standing place of the room and the eyes over it. */
interface Eye { x: number; y: number; z: number; overM: number }
/** The eyes: at every place of the grid where the walk lets a body stand with the far door shut, at each height. */
function eyesOf(): Eye[] {
  const out: Eye[] = [];
  const stops = [...ground.solids.map((s) => s.shape), ...doors.map((t) => walkShape(t.solid))];
  const mid = (box.min[0] + box.max[0]) / 2;
  const across = Math.floor((box.max[0] - mid) / EYE_GRID_M);
  for (let kx = -across; kx <= across; kx += 1) {
    for (let kz = 0; ; kz += 1) {
      const x = mid + kx * EYE_GRID_M;
      const z = box.max[2] - (kz + 0.5) * EYE_GRID_M;
      if (z < box.min[2]) break;
      const tops = [...new Set(ground.floors.filter((f) => inside(f.shape, x, z)).map((f) => topOf(f.shape)))];
      for (const y of tops) {
        if (standAt(ground.floors, x, z, y, body) !== y) continue;
        const inTheWay = stops.filter((s) => topOf(s) > y + body.riseM + EPS && bottomOf(s) < y + body.headM);
        if (inTheWay.some((s) => inside(s, x, z)) || !inTheWay.every((s) => gapOrDepth(s, x, z) >= body.halfM - 1e-9)) continue;
        for (const share of EYE_SHARES) out.push({ x, y: y + share * walk.eyeHeightM, z, overM: share * walk.eyeHeightM });
      }
    }
  }
  return out;
}

/** An aim: a point of a wall's face (or under its foot), the side the face is turned to, and the wall. */
interface Aim { p: number[]; axis: 0 | 2; side: number; wall: number }
/** The aims of every wall: the band at its foot and the columns beside its upright edges. An aim that lies against another wall's box is left out: no eye sees it but through that wall, at that wall's own aims. */
function aimsOf(): Aim[] {
  const out: Aim[] = [];
  walls.forEach((w, wall) => {
    for (const axis of [0, 2] as const) {
      const other = axis === 0 ? 2 : 0;
      for (const side of [-1, 1]) {
        const at = side < 0 ? w.min[axis] : w.max[axis];
        const push = (a: number, y: number): void => {
          const p = [0, y, 0];
          p[axis] = at;
          p[other] = a;
          const beyond = [p[0], p[1], p[2]];
          beyond[axis] += side * GRID_M / 2;
          if (walls.some((v, i) => i !== wall && beyond[0] > v.min[0] && beyond[0] < v.max[0] && beyond[2] > v.min[2] && beyond[2] < v.max[2])) return;
          if (beyond[0] < box.min[0] || beyond[0] > box.max[0] || beyond[2] < box.min[2] || beyond[2] > box.max[2]) return;
          out.push({ p, axis, side, wall });
        };
        const a0 = w.min[other];
        const a1 = w.max[other];
        // The band at the foot: a step's rise under the foot and over it.
        for (let i = 0; a0 + (i + 0.5) * GRID_M < a1; i += 1) {
          for (let j = 0; (j + 0.5) * GRID_M < 2 * body.riseM; j += 1) push(a0 + (i + 0.5) * GRID_M, w.min[1] - body.riseM + (j + 0.5) * GRID_M);
        }
        // The columns beside the two upright edges, from the band to the top.
        const from = w.min[1] + body.riseM;
        for (const edge of [a0, a1]) {
          const inward = edge === a0 ? 1 : -1;
          for (let i = 0; i < 3; i += 1) {
            for (let j = 0; from + (j + 0.5) * 2 * GRID_M < w.max[1]; j += 1) push(edge + inward * (i + 0.5) * GRID_M / 2, from + (j + 0.5) * 2 * GRID_M);
          }
        }
      }
    }
  });
  return out;
}

/** The made files of the list as one heap of faces: nine numbers a face, the face's normal (not of length one), the unit of each face, and what was left out. */
interface Heap { tri: Float32Array; nrm: Float32Array; unitOf: Uint8Array; partOf: Uint16Array; units: string[]; parts: string[]; files: number; leftOut: Record<string, number> }

const turned = (q: readonly number[], v: readonly number[]): number[] => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};

function heapOf(list: DrawList, tier: string | undefined): Heap {
  const leftOut: Record<string, number> = {};
  const say = (why: string): void => { leftOut[why] = (leftOut[why] ?? 0) + 1; };
  const read = new Map<string, Float32Array>();
  const drawn: { t: BuiltModel; faces: Float32Array }[] = [];
  let total = 0;
  for (const t of list) {
    if (t.is !== 'model') continue;
    if (WITH_THE_WALKER.includes(t.unit)) { say(`${t.unit}: rides with the walker`); continue; }
    if (t.node !== undefined || t.bones !== undefined) { say(`${t.unit}: names a node or bones of its file`); continue; }
    const file = (tier === undefined ? undefined : t.files?.[tier]) ?? t.file;
    if (!read.has(file)) read.set(file, trianglesOf(readGlb(resolve(ROOT, file))));
    const faces = read.get(file)!;
    drawn.push({ t, faces });
    total += faces.length / 9;
  }
  const tri = new Float32Array(total * 9);
  const nrm = new Float32Array(total * 3);
  const unitOf = new Uint8Array(total);
  const partOf = new Uint16Array(total);
  const units: string[] = [];
  const parts: string[] = [];
  let k = 0;
  for (const { t, faces } of drawn) {
    if (!units.includes(t.unit)) units.push(t.unit);
    if (!parts.includes(t.part)) parts.push(t.part);
    const u = units.indexOf(t.unit);
    const part = parts.indexOf(t.part);
    const { p, q } = t.pose;
    const still = p.every((v) => v === 0) && q[0] === 0 && q[1] === 0 && q[2] === 0 && q[3] === 1;
    for (let i = 0; i < faces.length; i += 9, k += 1) {
      const o = k * 9;
      if (still) for (let j = 0; j < 9; j += 1) tri[o + j] = faces[i + j];
      else for (let v = 0; v < 9; v += 3) { const r = turned(q, [faces[i + v], faces[i + v + 1], faces[i + v + 2]]); for (let a = 0; a < 3; a += 1) tri[o + v + a] = r[a] + p[a]; }
      const ux = tri[o + 3] - tri[o], uy = tri[o + 4] - tri[o + 1], uz = tri[o + 5] - tri[o + 2];
      const vx = tri[o + 6] - tri[o], vy = tri[o + 7] - tri[o + 1], vz = tri[o + 8] - tri[o + 2];
      nrm[k * 3] = uy * vz - uz * vy; nrm[k * 3 + 1] = uz * vx - ux * vz; nrm[k * 3 + 2] = ux * vy - uy * vx;
      unitOf[k] = u;
      partOf[k] = part;
    }
  }
  return { tri, nrm, unitOf, partOf, units, parts, files: read.size, leftOut };
}

/** A tree of boxes over the faces of a heap. */
interface Tree { idx: Uint32Array; lo: Float32Array; hi: Float32Array; left: Int32Array; right: Int32Array; start: Int32Array; count: Int32Array }

function treeOf(tri: Float32Array): Tree {
  const n = tri.length / 9;
  const idx = new Uint32Array(n);
  const cen = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) { idx[i] = i; for (let a = 0; a < 3; a += 1) cen[i * 3 + a] = (tri[i * 9 + a] + tri[i * 9 + 3 + a] + tri[i * 9 + 6 + a]) / 3; }
  const cap = 2 * n + 2;
  const lo = new Float32Array(cap * 3), hi = new Float32Array(cap * 3);
  const left = new Int32Array(cap), right = new Int32Array(cap), start = new Int32Array(cap), count = new Int32Array(cap);
  /** The boxes are held in single numbers: each is widened by more than the rounding of a single number at this size. */
  const PAD = 1e-4;
  let nodes = 1;
  const stack: number[][] = [[0, 0, n]];
  while (stack.length > 0) {
    const [node, s, e] = stack.pop()!;
    const l = [Infinity, Infinity, Infinity], h = [-Infinity, -Infinity, -Infinity], c0 = [Infinity, Infinity, Infinity], c1 = [-Infinity, -Infinity, -Infinity];
    for (let q = s; q < e; q += 1) {
      const t = idx[q] * 9;
      for (let v = 0; v < 9; v += 1) { const a = v % 3; const c = tri[t + v]; if (c < l[a]) l[a] = c; if (c > h[a]) h[a] = c; }
      for (let a = 0; a < 3; a += 1) { const c = cen[idx[q] * 3 + a]; if (c < c0[a]) c0[a] = c; if (c > c1[a]) c1[a] = c; }
    }
    for (let a = 0; a < 3; a += 1) { lo[node * 3 + a] = l[a] - PAD; hi[node * 3 + a] = h[a] + PAD; }
    const leaf = (): void => { left[node] = -1; start[node] = s; count[node] = e - s; };
    if (e - s <= 4) { leaf(); continue; }
    const ext = [c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]];
    const axis = ext[0] >= ext[1] && ext[0] >= ext[2] ? 0 : ext[1] >= ext[2] ? 1 : 2;
    const mid = (c0[axis] + c1[axis]) / 2;
    let i = s, j = e - 1;
    while (i <= j) { if (cen[idx[i] * 3 + axis] < mid) i += 1; else { const w = idx[i]; idx[i] = idx[j]; idx[j] = w; j -= 1; } }
    let split = i;
    if (split === s || split === e) {
      if (ext[axis] === 0) { leaf(); continue; }
      const sub = Array.from(idx.subarray(s, e)).sort((p, q) => cen[p * 3 + axis] - cen[q * 3 + axis]);
      idx.set(sub, s);
      split = (s + e) >> 1;
    }
    left[node] = nodes; right[node] = nodes + 1; nodes += 2;
    stack.push([left[node], s, split], [right[node], split, e]);
  }
  return { idx, lo, hi, left, right, start, count };
}

/** The first face a look meets, of whichever side: its number (or -1) and how far along the look it lies, in lengths of the look's own arrow. Faces of the part `without` are not there. */
function caster(heap: Heap, tree: Tree): (o: readonly number[], d: readonly number[], without: number) => { face: number; t: number } {
  const { tri, partOf } = heap;
  const { idx, lo, hi, left, right, start, count } = tree;
  const st = new Int32Array(256);
  return (o, d, without) => {
    const ox = o[0], oy = o[1], oz = o[2], dx = d[0], dy = d[1], dz = d[2];
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    let best = -1, bt = Infinity, sp = 0;
    st[sp++] = 0;
    while (sp > 0) {
      const node = st[--sp];
      const b = node * 3;
      let t0 = (lo[b] - ox) * ix, t1 = (hi[b] - ox) * ix;
      if (t0 > t1) { const w = t0; t0 = t1; t1 = w; }
      let u0 = (lo[b + 1] - oy) * iy, u1 = (hi[b + 1] - oy) * iy;
      if (u0 > u1) { const w = u0; u0 = u1; u1 = w; }
      if (u0 > t0) t0 = u0;
      if (u1 < t1) t1 = u1;
      u0 = (lo[b + 2] - oz) * iz; u1 = (hi[b + 2] - oz) * iz;
      if (u0 > u1) { const w = u0; u0 = u1; u1 = w; }
      if (u0 > t0) t0 = u0;
      if (u1 < t1) t1 = u1;
      if (!(t1 >= t0) || t1 < 0 || t0 > bt) continue;
      if (left[node] < 0) {
        for (let q = start[node], e = q + count[node]; q < e; q += 1) {
          const f = idx[q], t = f * 9;
          if (partOf[f] === without) continue;
          const e1x = tri[t + 3] - tri[t], e1y = tri[t + 4] - tri[t + 1], e1z = tri[t + 5] - tri[t + 2];
          const e2x = tri[t + 6] - tri[t], e2y = tri[t + 7] - tri[t + 1], e2z = tri[t + 8] - tri[t + 2];
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
          const det = e1x * px + e1y * py + e1z * pz;
          if (det > -1e-18 && det < 1e-18) continue;
          const inv = 1 / det;
          const sx = ox - tri[t], sy = oy - tri[t + 1], sz = oz - tri[t + 2];
          const u = (sx * px + sy * py + sz * pz) * inv;
          if (u < 0 || u > 1) continue;
          const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
          const v = (dx * qx + dy * qy + dz * qz) * inv;
          if (v < 0 || u + v > 1) continue;
          const tt = (e2x * qx + e2y * qy + e2z * qz) * inv;
          if (tt > 1e-7 && tt < bt) { bt = tt; best = f; }
        }
        continue;
      }
      st[sp++] = left[node];
      st[sp++] = right[node];
    }
    return { face: best, t: bt };
  };
}

/** The wall a look runs through or under, deep, between the eye and the place where it ends, read at steps of the grid along the look while it is in the room's box: `within`, the first within the reach of the walls' files (no lower than `proudM` under the foot of a wall that stands on the floor); `under`, where there is none within, the first under that reach. Each a number of `shell`, or -1. */
function wallOnTheWay(o: readonly number[], d: readonly number[], t: number): { within: number; under: number } {
  const length = Math.hypot(d[0], d[1], d[2]) * t;
  const steps = Math.ceil(length / GRID_M);
  let under = -1;
  for (let i = 1; i < steps; i += 1) {
    const s = (i / steps) * t;
    const x = o[0] + d[0] * s, y = o[1] + d[1] * s, z = o[2] + d[2] * s;
    if (x < box.min[0] || x > box.max[0] || z < box.min[2] || z > box.max[2]) break;
    const deep = deepIn(x, y, z);
    if (deep < 0) continue;
    if (!shell[deep].stands || y >= shell[deep].min[1] - madeBuild.proudM) return { within: deep, under: -1 };
    if (under < 0) under = deep;
  }
  return { within: -1, under };
}

/** The looks that run under or through a wall, of one kind: their number, by wall and by the unit they end on, and the first of them in words. */
interface Passed { count: number; byWall: Record<string, number>; first: string[] }
/** The count of one set: the looks cast, how they end, and the looks that pass a wall, within the reach of the walls' files and under it. */
interface Count { looks: number; onNothing: number; onTheRoom: number; onOthersPastNoWall: Record<string, number>; within: Passed; under: Passed }

function countOf(heap: Heap, tree: Tree, eyes: readonly Eye[], aims: readonly Aim[], without = -1): Count {
  const cast = caster(heap, tree);
  const own = heap.units.indexOf(UNIT);
  const out: Count = { looks: 0, onNothing: 0, onTheRoom: 0, onOthersPastNoWall: {}, within: { count: 0, byWall: {}, first: [] }, under: { count: 0, byWall: {}, first: [] } };
  for (const eye of eyes) {
    const o = [eye.x, eye.y, eye.z];
    for (const aim of aims) {
      // The face is turned to the eye.
      if ((o[aim.axis] - aim.p[aim.axis]) * aim.side <= 0) continue;
      const d = [aim.p[0] - o[0], aim.p[1] - o[1], aim.p[2] - o[2]];
      out.looks += 1;
      const { face, t } = cast(o, d, without);
      if (face < 0) { out.onNothing += 1; continue; }
      if (heap.unitOf[face] === own) { out.onTheRoom += 1; continue; }
      const unit = heap.units[heap.unitOf[face]];
      const wall = wallOnTheWay(o, d, t);
      if (wall.within < 0 && wall.under < 0) { out.onOthersPastNoWall[unit] = (out.onOthersPastNoWall[unit] ?? 0) + 1; continue; }
      const passed = wall.within >= 0 ? out.within : out.under;
      passed.count += 1;
      const key = `${shell[Math.max(wall.within, wall.under)].name}, onto ${unit}`;
      passed.byWall[key] = (passed.byWall[key] ?? 0) + 1;
      if (passed.first.length < 6) passed.first.push(`eye [${o.map(round).join(', ')}] aimed at [${aim.p.map(round).join(', ')}] ends at [${o.map((c, a) => round(c + d[a] * t)).join(', ')}] on ${heap.parts[heap.partOf[face]]}`);
    }
  }
  return out;
}

const drawings = gatherDrawings();
/** The page's whole list on the way in: every folder's drawing of the state the preset of this room enters. */
const listOnTheWayIn = (): DrawList => {
  const state = makeState(world, sources.config.seed, WAY_IN);
  return drawAll(drawings, state.slots, state.tick, world);
};

describe('the flooded room is shut at its walls', () => {
  const eyes = eyesOf();
  const aims = aimsOf();

  it('reads its walls, its eyes and its aims from the layout', () => {
    expect(Number.isFinite(floorY)).toBe(true);
    expect(doors.length).toBe(1);
    // The walls close the room on four sides: some stand on the floor, some over an opening.
    expect(walls.filter((w) => w.stands).length).toBeGreaterThan(0);
    expect(walls.filter((w) => !w.stands).length).toBeGreaterThan(0);
    expect(walls.find((w) => w.part === doors[0].part)?.stands).toBe(true);
    expect(eyes.length).toBeGreaterThan(0);
    for (const share of EYE_SHARES) expect(eyes.filter((e) => Math.abs(e.overM - share * walk.eyeHeightM) < EPS).length).toBe(eyes.length / EYE_SHARES.length);
    // The corners lie in the room's box, and in no wall.
    for (const c of corners) {
      expect(c.min[0] >= box.min[0] - EPS && c.max[0] <= box.max[0] + EPS && c.min[2] >= box.min[2] - EPS && c.max[2] <= box.max[2] + EPS, c.name).toBe(true);
      expect(walls.some((w) => (c.min[0] + c.max[0]) / 2 > w.min[0] && (c.min[0] + c.max[0]) / 2 < w.max[0] && (c.min[2] + c.max[2]) / 2 > w.min[2] && (c.min[2] + c.max[2]) / 2 < w.max[2]), c.name).toBe(false);
    }
    // No eye stands in a wall or behind the shut door.
    for (const e of eyes) expect(inWalls(e.x, e.y, e.z), `eye at ${round(e.x)}, ${round(e.z)}`).toBe(-1);
    // Every wall that stands on the floor is aimed at.
    for (const w of walls.filter((v) => v.stands)) expect(aims.filter((a) => walls[a.wall] === w).length, w.name).toBeGreaterThan(0);
    // On the way in the far door stands in its place.
    const door = listOnTheWayIn().find((t): t is BuiltModel => t.is === 'model' && t.part === doors[0].part);
    expect(door?.pose.p).toEqual([0, 0, 0]);
    // Every set has its ceiling, and no ceiling names a set that is none.
    expect(Object.keys(UNDER_THE_REACH_MAY).sort()).toEqual(madeSets().map(nameOf).sort());
    console.log(`SHUT: ${walls.length} walls (${walls.filter((w) => w.stands).length} on the floor, the far door one of them), ${corners.length} corners (${corners.map((c) => c.name).join('; ')}), ${eyes.length} eyes at ${eyes.length / EYE_SHARES.length} places, ${aims.length} aims; proudM ${madeBuild.proudM}`);
  });

  for (const tier of madeSets()) {
    const set = nameOf(tier);
    /** The one casting of this set, made by the first case that asks for it. */
    let made: { heap: Heap; tree: Tree; count: Count } | undefined;
    const casting = (): { heap: Heap; tree: Tree; count: Count } => {
      if (!made) {
        const heap = heapOf(listOnTheWayIn(), tier);
        const tree = treeOf(heap.tri);
        const count = countOf(heap, tree, eyes, aims);
        const rowOf = (p: Passed): string => `${p.count} ${JSON.stringify(p.byWall)}${p.first.length > 0 ? `; the first: ${p.first.join(' | ')}` : ''}`;
        console.log(`SHUT ${set}: ${heap.tri.length / 9} faces of ${heap.files} files of ${heap.units.length} units (left out: ${JSON.stringify(heap.leftOut)}); ${count.looks} looks: ${count.onTheRoom} end on the room, ${count.onNothing} on nothing, ${JSON.stringify(count.onOthersPastNoWall)} on another unit past no wall`);
        console.log(`SHUT ${set}: WITHIN THE REACH OF THE WALLS' FILES ${rowOf(count.within)}`);
        console.log(`SHUT ${set}: UNDER THE REACH OF THE WALLS' FILES ${rowOf(count.under)} (the ceiling ${UNDER_THE_REACH_MAY[set]})`);
        made = { heap, tree, count };
      }
      return made;
    };

    it(`(a) within the reach of the walls' files no look from the room ends on another unit through or under a wall: ${set}`, () => {
      const { heap, tree, count } = casting();
      // The measure measures: looks were cast, most end on the room, and the other units stand in the heap.
      expect(count.looks).toBeGreaterThan(0);
      expect(count.onTheRoom).toBeGreaterThan(count.looks / 2);
      expect(heap.units.length).toBeGreaterThan(1);
      expect(count.within.byWall, set).toEqual({});
      expect(count.within.count, set).toBe(0);
      // The broken copy: without the made file of the shut far door, looks at that door end on another unit.
      const doorPart = heap.parts.indexOf(doors[0].part);
      expect(doorPart).toBeGreaterThanOrEqual(0);
      const doorWall = walls.findIndex((w) => w.part === doors[0].part);
      const broken = countOf(heap, tree, eyes, aims.filter((a) => a.wall === doorWall), doorPart);
      console.log(`SHUT ${set}, the broken copy without ${doors[0].part}: ${broken.looks} looks at the door, WITHIN THE REACH ${broken.within.count} ${JSON.stringify(broken.within.byWall)}`);
      expect(broken.within.count, set).toBeGreaterThan(0);
    });

    it(`(b) the looks that pass under a wall lower than its made file may reach are no more than the ceiling: ${set}`, () => {
      const { count } = casting();
      expect(count.under.count, `${set}: ${JSON.stringify(count.under.byWall)}`).toBeLessThanOrEqual(UNDER_THE_REACH_MAY[set]);
    });

    // The open band below the foot course of the left wall by the pool (the plan FF-36, row 11): no file of the room may
    // reach it, and it was left to the quality pass by the lead's ruling FF-37, point 6. An expected fail by the lead's
    // ruling FF-39, point 4 (c): when the quality pass closes the band this case turns, the mark comes off and the
    // ceilings of (b) go to 0.
    it.fails(`(c) the whole rule, an expected fail while the band below the foot course stands open: no look from the room ends on another unit through or under a wall at all: ${set}`, () => {
      const { count } = casting();
      expect(count.within.count + count.under.count, set).toBe(0);
    });
  }
});
