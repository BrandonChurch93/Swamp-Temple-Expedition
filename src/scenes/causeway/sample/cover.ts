// What a fallen head hides of the far head behind it, by code (the lead's note n2680 of Dec 4, 2026, point 2: from
// the camera of the unit's approved picture a fallen head covers a third of a far head's face at most). The same
// measure as pipeline/blender/causeway/sample/cover_fallen.py, on the things as the scene poses them, so that a
// test holds the bound (cover.test.ts). Pure: it reads bytes and poses handed to it, no file, and draws nothing
// anybody sees: two frames of depths, counted.
//
// How: the far head, its plinth and the water's top are thrown into a frame of depths (which triangle is nearest
// at the middle of each pixel); the fallen head into a second one from the same camera. A pixel of the face is
// covered where the fallen head is nearer than it. Nothing else of the area is in the measure: no deck, no kerb,
// no near head, no vines. The water counts as shut.
import type { BuiltModel } from '../../../core/draw.ts';
import type { LayoutSolid } from '../../../walk/sources.ts';
import { cornersOf, readGlb, rowsOf } from './checks.ts';

/** A camera that stands at one point and looks at another, upright, and the frame it fills, in pixels. */
export interface Sight { p: readonly number[]; lookAt: readonly number[]; vfovDeg: number; width: number; height: number }

/** A triangle in the world's frame, in metres, and what it is a piece of. */
export interface Piece { corners: [number[], number[], number[]]; of: number }

/** What a piece is of: the far head's face, the rest of it, its plinth, the water's top, the fallen head. */
export const FACE = 1;
export const REST = 0;
export const PLINTH = 2;
export const WATER = 3;
export const FALLEN = 4;

/** The nearest piece at each pixel's middle: its depth along the camera's line, and what it is of (-1: none). */
export interface Depths { depth: Float64Array; of: Int8Array; width: number; height: number }

/** Nearer the camera's plane than this, in metres, a piece is left out whole (as cover_fallen.py has it). */
const NEAR_M = 0.05;
/** The water's top is cut into this many pieces along each side, so that none reaches behind the camera whole (as cover_fallen.py has it). */
const WATER_PIECES = 24;

function turnedAs(q: readonly number[], v: readonly number[]): number[] {
  const [x, y, z, w] = q;
  const t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])];
  return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]];
}

/** The triangles of a file, in the file's own axes, each with its material's name. */
export function trianglesOf(bytes: Uint8Array): { material: string; corners: [number[], number[], number[]] }[] {
  const glb = readGlb(bytes);
  const out: { material: string; corners: [number[], number[], number[]] }[] = [];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      const material = glb.json.materials?.[prim.material ?? -1]?.name ?? '';
      const points = rowsOf(glb, prim.attributes.POSITION);
      const corners = prim.indices === undefined ? points.map((_, i) => i) : cornersOf(glb, prim.indices);
      for (let i = 0; i + 2 < corners.length; i += 3) out.push({ material, corners: [points[corners[i]], points[corners[i + 1]], points[corners[i + 2]]] });
    }
  }
  return out;
}

/**
 * The far head as pieces in the world: its face, and the rest of it. The face (cover_fallen.py's reading): the
 * triangles of its stone whose own flat side looks within `faceDeg` degrees of the head's front, the file's +z,
 * from its foot up to the lower edge of the headband (`bandBottom`, a share of the stone's height).
 */
export function farHeadPieces(thing: BuiltModel, bytes: Uint8Array, stone: string, faceDeg: number, bandBottom: number): Piece[] {
  const all = trianglesOf(bytes);
  let top = -Infinity;
  for (const t of all) if (t.material === stone) for (const c of t.corners) top = Math.max(top, c[1]);
  const least = Math.cos((faceDeg * Math.PI) / 180);
  return all.map((t) => {
    const [a, b, c] = t.corners;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const front = n[2] / Math.max(Math.hypot(n[0], n[1], n[2]), 1e-12);
    const face = t.material === stone && front > least && (a[1] + b[1] + c[1]) / 3 < bandBottom * top;
    return { corners: placed(thing, t.corners), of: face ? FACE : REST };
  });
}

/** Every triangle of a posed model as pieces of one kind. */
export function piecesOf(thing: BuiltModel, bytes: Uint8Array, of: number): Piece[] {
  return trianglesOf(bytes).map((t) => ({ corners: placed(thing, t.corners), of }));
}

function placed(thing: BuiltModel, corners: readonly number[][]): [number[], number[], number[]] {
  const at = (c: readonly number[]): number[] => {
    const w = turnedAs(thing.pose.q, c);
    return [w[0] + thing.pose.p[0], w[1] + thing.pose.p[1], w[2] + thing.pose.p[2]];
  };
  return [at(corners[0]), at(corners[1]), at(corners[2])];
}

/** The tops of the waters of the area, as pieces. */
export function waterPieces(waters: readonly LayoutSolid[]): Piece[] {
  const out: Piece[] = [];
  for (const w of waters) {
    if (w.size === undefined) continue;
    const x0 = w.centre[0] - w.size[0] / 2;
    const z0 = w.centre[2] - w.size[2] / 2;
    const y = w.centre[1] + w.size[1] / 2;
    for (let a = 0; a < WATER_PIECES; a += 1) {
      for (let b = 0; b < WATER_PIECES; b += 1) {
        const xa = x0 + (w.size[0] * a) / WATER_PIECES;
        const xb = x0 + (w.size[0] * (a + 1)) / WATER_PIECES;
        const za = z0 + (w.size[2] * b) / WATER_PIECES;
        const zb = z0 + (w.size[2] * (b + 1)) / WATER_PIECES;
        out.push({ corners: [[xa, y, za], [xb, y, za], [xb, y, zb]], of: WATER }, { corners: [[xa, y, za], [xb, y, zb], [xa, y, zb]], of: WATER });
      }
    }
  }
  return out;
}

/** The frame of depths of the pieces, from the sight. */
export function nearest(pieces: readonly Piece[], sight: Sight): Depths {
  const W = sight.width;
  const H = sight.height;
  const depth = new Float64Array(W * H).fill(Infinity);
  const of = new Int8Array(W * H).fill(-1);
  const p = sight.p;
  let f = [sight.lookAt[0] - p[0], sight.lookAt[1] - p[1], sight.lookAt[2] - p[2]];
  const fl = Math.hypot(f[0], f[1], f[2]);
  f = [f[0] / fl, f[1] / fl, f[2] / fl];
  let r = [-f[2], 0, f[0]];  // the camera's right: its line crossed with the world's up
  const rl = Math.hypot(r[0], r[1], r[2]);
  r = [r[0] / rl, r[1] / rl, r[2] / rl];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const th = Math.tan((sight.vfovDeg * Math.PI) / 360);
  const thrown = (c: readonly number[]): [number, number, number] => {
    const d = [c[0] - p[0], c[1] - p[1], c[2] - p[2]];
    const z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
    return [W / 2 + (((d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / z / th) * H) / 2, H / 2 - (((d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / z / th) * H) / 2, z];
  };
  for (const piece of pieces) {
    const [A, B, C] = [thrown(piece.corners[0]), thrown(piece.corners[1]), thrown(piece.corners[2])];
    if (A[2] <= NEAR_M || B[2] <= NEAR_M || C[2] <= NEAR_M) continue;
    const x0 = Math.max(Math.floor(Math.min(A[0], B[0], C[0]) - 0.5), 0);
    const x1 = Math.min(Math.ceil(Math.max(A[0], B[0], C[0]) - 0.5), W - 1);
    const y0 = Math.max(Math.floor(Math.min(A[1], B[1], C[1]) - 0.5), 0);
    const y1 = Math.min(Math.ceil(Math.max(A[1], B[1], C[1]) - 0.5), H - 1);
    if (x0 > x1 || y0 > y1) continue;
    const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
    if (Math.abs(den) < 1e-12) continue;
    for (let y = y0; y <= y1; y += 1) {
      const Y = y + 0.5;
      for (let x = x0; x <= x1; x += 1) {
        const X = x + 0.5;
        const l0 = ((B[1] - C[1]) * (X - C[0]) + (C[0] - B[0]) * (Y - C[1])) / den;
        const l1 = ((C[1] - A[1]) * (X - C[0]) + (A[0] - C[0]) * (Y - C[1])) / den;
        const l2 = 1 - l0 - l1;
        if (l0 < 0 || l1 < 0 || l2 < 0) continue;
        const z = 1 / (l0 / A[2] + l1 / B[2] + l2 / C[2]);
        const i = y * W + x;
        if (z < depth[i]) {
          depth[i] = z;
          of[i] = piece.of;
        }
      }
    }
  }
  return { depth, of, width: W, height: H };
}

/** How many pixels of one kind the first frame shows, and at how many of them the second frame's piece is nearer. */
export function covered(behind: Depths, before: Depths, of: number): { seen: number; covered: number } {
  let seen = 0;
  let hidden = 0;
  for (let i = 0; i < behind.of.length; i += 1) {
    if (behind.of[i] !== of) continue;
    seen += 1;
    if (before.depth[i] < behind.depth[i]) hidden += 1;
  }
  return { seen, covered: hidden };
}
