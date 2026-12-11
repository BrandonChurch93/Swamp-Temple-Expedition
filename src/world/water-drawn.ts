// Which sheets of water the look draws a surface for, by plain sums on the sheets and the layout's areas. It
// reads types only: no page, no three.js, no other file of the look. The hook's `surfaceOf` (./index.ts) and the
// look's own drawing ask the one function here, so the record and the drawing cannot say two things.
import type { Pose, WaterShape } from '../core/draw.ts';

/** A sheet of water of a list, stand-in or built, by its fields alone. */
export interface Sheet {
  part: string;
  piece?: string;
  standIn: boolean;
  shape: WaterShape;
  pose: Pose;
}

/** By what the look draws a surface for a sheet. */
export type DrawnBy = 'the open water' | 'its own triangles' | 'the water of a room';

/** The record of one sheet: by what its surface is drawn, or null with the reason. */
export interface SheetDrawn {
  part: string;
  piece: string | null;
  built: boolean;
  by: DrawnBy | null;
  why: string;
}

/** What the function needs of the layout and the look file. */
export interface WaterFacts {
  /** The areas of world/layout.json: the box, and whether the area has a fog (the outside). */
  areas: readonly { bounds: { min: readonly number[]; max: readonly number[] }; outside: boolean }[];
  /** The height of the open swamp's water. */
  waterY: number;
  /** x and z of the middle of the outside's areas, about which the open water is laid. */
  middle: readonly [number, number];
  /** How far the open water reaches each way from the middle (`water.reachM`). */
  reachM: number;
  /** A sheet nearer the open water's height than this lies in it (`water.mirrorKeepUnderM`). */
  nearM: number;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const numbers = (v: unknown, n: number): v is number[] => Array.isArray(v) && v.length === n && v.every((x) => typeof x === 'number' && Number.isFinite(x));

/** A thing of a list as a sheet of water, or null where it is none. */
export function sheetOf(thing: unknown): Sheet | null {
  if (!isRecord(thing) || (thing.is !== 'standin' && thing.is !== 'water')) return null;
  const { shape, pose } = thing;
  if (!isRecord(shape) || shape.kind !== 'water' || !Array.isArray(shape.outline) || !shape.outline.every((p) => numbers(p, 2))) return null;
  if (!isRecord(pose) || !numbers(pose.p, 3) || !numbers(pose.q, 4) || typeof thing.part !== 'string') return null;
  return { part: thing.part, ...(typeof thing.piece === 'string' ? { piece: thing.piece } : {}), standIn: thing.standIn !== false, shape: shape as unknown as WaterShape, pose: pose as unknown as Pose };
}

/** The corners of a sheet in the world: each point of its outline turned by its pose and set at its place. */
export function cornersOf(sheet: Sheet): [number, number, number][] {
  const [qx, qy, qz, qw] = sheet.pose.q;
  const [px, py, pz] = sheet.pose.p;
  return sheet.shape.outline.map(([x, z]) => {
    // The point (x, 0, z) turned by the quaternion: v + 2w(q x v) + 2 q x (q x v).
    const cx = qy * z;
    const cy = qz * x - qx * z;
    const cz = -qy * x;
    return [px + x + 2 * (qw * cx + qy * cz - qz * cy), py + 2 * (qw * cy + qz * cx - qx * cz), pz + z + 2 * (qw * cz + qx * cy - qy * cx)];
  });
}

/** Where a point stands: under the open sky, in a room, or in no area. Of the boxes that hold it, the smallest decides. */
function standsIn(facts: WaterFacts, p: readonly number[]): 'outside' | 'room' | null {
  const size = (b: { min: readonly number[]; max: readonly number[] }) => (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]);
  let found: WaterFacts['areas'][number] | null = null;
  for (const area of facts.areas) {
    const b = area.bounds;
    if ([0, 1, 2].some((i) => p[i] < b.min[i] || p[i] > b.max[i])) continue;
    if (found === null || size(b) < size(found.bounds)) found = area;
  }
  return found === null ? null : found.outside ? 'outside' : 'room';
}

/**
 * For each sheet of water of a list, in the list's order: by what the look draws a surface for it in the clean
 * picture seen from `eyes`, or null with the reason. `roomParts`: the parts of the water of the room the eyes
 * stand in, where the look draws one; none where the eyes stand outside.
 */
export function waterDrawnOf(things: readonly unknown[], eyes: readonly number[], facts: WaterFacts, roomParts: readonly string[] = []): SheetDrawn[] {
  const stands = standsIn(facts, eyes);
  const drawn: SheetDrawn[] = [];
  for (const thing of things) {
    const sheet = sheetOf(thing);
    if (!sheet) continue;
    const row = (by: DrawnBy | null, why: string): SheetDrawn => ({ part: sheet.part, piece: sheet.piece ?? null, built: !sheet.standIn, by, why });
    if (stands === null) {
      drawn.push(row(null, 'the eyes stand in no area of the layout'));
      continue;
    }
    if (stands === 'room') {
      drawn.push(roomParts.includes(sheet.part) ? row('the water of a room', 'it is a sheet of the water of the room the eyes stand in') : row(null, 'the eyes stand in a room whose water does not hold it'));
      continue;
    }
    const corners = cornersOf(sheet);
    const atLine = corners.filter((c) => Math.abs(c[1] - facts.waterY) < facts.nearM).length;
    if (atLine === 0) drawn.push(row('its own triangles', 'it stands at a height of its own and is drawn as it stands'));
    else if (atLine < corners.length) drawn.push(row(null, 'part of it lies at the open water and part does not'));
    else if (corners.every((c) => Math.abs(c[0] - facts.middle[0]) <= facts.reachM && Math.abs(c[2] - facts.middle[1]) <= facts.reachM)) drawn.push(row('the open water', 'it lies in the one sheet of the open swamp'));
    else drawn.push(row(null, 'it lies at the open water beyond where that sheet reaches'));
  }
  return drawn;
}

/**
 * Whether the look draws a surface for a sheet, asked of a picture whose eyes stand where the sheet's own part of
 * the world is drawn: at the sheet's own place. A word on the sheet alone.
 */
export function surfaceOf(sheet: Sheet, facts: WaterFacts, roomParts: readonly string[] = []): boolean {
  return waterDrawnOf([{ is: sheet.standIn ? 'standin' : 'water', ...sheet }], sheet.pose.p, facts, roomParts)[0].by !== null;
}
