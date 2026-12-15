// What each face of a room is, for its ring (kit/12-SOUND.md, 8. In the world: "Each area has its own room, worked out
// from its size in `world/layout.json`"; the config's `mix.room`: "Which face of which room is stone, water or open
// is not set here"). The lead's ruling of Dec 14, 2026, 3:57 PM MT, point 5, word for word in its parts:
//   "the layout's solids say what a face is, read by code; words fill in only the material. A face that no solid of
//   the layout closes, whichever area lists the solid, is open"; "A solid of kind water is water. A solid of kind
//   wall, floor or ceiling is stone where the inventory names stone or names no material"; "Where a face is shared
//   by more than one kind, it takes the kind with the largest share of its area, measured from the solids"; "No
//   number for wood is made"; "If wood, or anything that is none of the three, comes out as the largest share of any
//   face: stop"; "In the escape a floor counts as water from the tick the layout's level for that room stands over
//   it; sides and tops stay as their room has them."
// And the lead's rulings of Dec 14, 2026, 4:34 PM MT, on what came out of that:
//   "sum by what the ear meets. Wall, floor and ceiling of stone count as one kind, stone."
//   A face whose largest share is still none of the three stops the build, unless the lead has ruled that very face:
//   the rulings are handed in (./of-walk.ts, RULED_FACES), each for one face of one room and the kind that held its
//   largest share when it was ruled. "No fourth kind is made now."
//
// THE MEASURE, one rule for all six faces and no number of its own. The room is the box of the area's `bounds`. A
// face is one side of that box. From the middle of the box, going straight toward the face, each point of the face
// is closed by the first solid met on the way, or by a solid that stands in the face's own plane; where none is met
// it is open. A solid counts by the box that holds it (a round one by its `size`, a turned one by the box about it),
// whichever area lists it, as it stands in the layout; a solid of kind `void` is a hole and closes nothing. The share
// of a kind is the area of the face it closes over the area of the face.
//
// Sums alone: the solids, the boxes and the words are handed in; no file is opened, no clock is read, no chance is
// drawn, nothing is played.
import type { Vec3 } from '../walk/contract.ts';

/** A solid as world/layout.json writes one: the keys this file reads. */
export interface LayoutSolid { name: string; kind: string; centre: readonly number[]; size: readonly number[]; turn_y_deg?: number }
/** A box by its two corners. */
export interface Box { min: Vec3; max: Vec3 }
/** A solid that may close a face: the area that lists it, its name, its kind, and the box that holds it. */
export interface Closing { area: string; name: string; kind: string; box: Box }

/** The six faces of a room: under it, over it, and its four sides by the axis and the way they face. */
export const FACE_NAMES = ['floor', 'top', 'x-', 'x+', 'z-', 'z+'] as const;
export type FaceName = (typeof FACE_NAMES)[number];
/** The four sides. */
export const SIDE_NAMES = ['x-', 'x+', 'z-', 'z+'] as const;

/** The word for a part of a face that no solid closes. */
export const OPEN = 'open';
/** The kind that closes nothing: a hole. */
export const HOLE = 'void';
/** The kind that is water, and the kinds that are stone where the inventory names stone or no material. */
export const WATER_KIND = 'water';
export const STONE_KINDS: readonly string[] = ['wall', 'floor', 'ceiling'];

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** The box that holds a solid: its `size` about its `centre`; turned about y, the box about the turned one. */
export function holdingBox(solid: LayoutSolid): Box {
  if (solid.centre.length !== [0, 1, 2].length || solid.size.length !== [0, 1, 2].length || ![...solid.centre, ...solid.size].every(finite)) throw new Error(`the solid ${JSON.stringify(solid.name)} has no centre and size of three numbers each`);
  const turn = solid.turn_y_deg ?? 0;
  if (!finite(turn)) throw new Error(`the solid ${JSON.stringify(solid.name)} has a turn that is no number`);
  const [sx, sy, sz] = solid.size;
  const angle = (turn * Math.PI) / (2 * 90);
  const [c, s] = [Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle))];
  const half: Vec3 = [(sx * c + sz * s) / 2, sy / 2, (sx * s + sz * c) / 2];
  return { min: [solid.centre[0] - half[0], solid.centre[1] - half[1], solid.centre[2] - half[2]], max: [solid.centre[0] + half[0], solid.centre[1] + half[1], solid.centre[2] + half[2]] };
}

/** Every solid of every area, as it may close a face. */
export function closingOf(areas: readonly { unit: string; solids: readonly LayoutSolid[] }[]): Closing[] {
  return areas.flatMap((a) => a.solids.map((s) => ({ area: a.unit, name: s.name, kind: s.kind, box: holdingBox(s) })));
}

/** The share of one kind in a face. */
export interface FaceShare {
  /** The kind of the solids, as the layout writes it, or `open`. */
  kind: string;
  areaM2: number;
  share: number;
  /** The solids of that kind that close a part of the face, by area and name, in the order they were handed in. */
  solids: string[];
}
export interface FaceRead {
  face: FaceName;
  areaM2: number;
  /** By share, the largest first; two alike in the order they were first met. */
  shares: FaceShare[];
  /** The kind with the largest share. */
  kind: string;
}

/** The axis a face stands across (0 x, 1 y, 2 z), whether it is the far side of it, and the two axes that span it. */
function planeOf(face: FaceName): { across: number; far: boolean; span: [number, number] } {
  if (face === 'floor') return { across: 1, far: false, span: [0, 2] };
  if (face === 'top') return { across: 1, far: true, span: [0, 2] };
  if (face === 'x-') return { across: 0, far: false, span: [2, 1] };
  if (face === 'x+') return { across: 0, far: true, span: [2, 1] };
  if (face === 'z-') return { across: 2, far: false, span: [0, 1] };
  return { across: 2, far: true, span: [0, 1] };
}

/** One face of a room, measured from the solids handed in. */
export function faceOf(room: Box, face: FaceName, solids: readonly Closing[]): FaceRead {
  const { across, far, span } = planeOf(face);
  const [u, v] = span;
  for (const k of [0, 1, 2]) if (!finite(room.min[k]) || !finite(room.max[k]) || !(room.max[k] > room.min[k])) throw new Error('the room is no box: each of its three sizes is over 0');
  const middle = (room.min[across] + room.max[across]) / 2;
  const plane = far ? room.max[across] : room.min[across];
  // Where the way from the middle toward the face enters a solid; null where it never does before or in the plane.
  const entered = (b: Box): number | null => {
    if (far) return b.max[across] > middle && b.min[across] <= plane ? Math.max(b.min[across], middle) - middle : null;
    return b.min[across] < middle && b.max[across] >= plane ? middle - Math.min(b.max[across], middle) : null;
  };
  const met = solids
    .map((s, order) => ({ s, order, at: s.kind === HOLE ? null : entered(s.box) }))
    .filter((m): m is { s: Closing; order: number; at: number } => m.at !== null && m.s.box.max[u] > room.min[u] && m.s.box.min[u] < room.max[u] && m.s.box.max[v] > room.min[v] && m.s.box.min[v] < room.max[v]);
  const cuts = (k: number): number[] => {
    const all = new Set<number>([room.min[k], room.max[k]]);
    for (const m of met) for (const edge of [m.s.box.min[k], m.s.box.max[k]]) if (edge > room.min[k] && edge < room.max[k]) all.add(edge);
    return [...all].sort((a, b) => a - b);
  };
  const [us, vs] = [cuts(u), cuts(v)];
  const byKind = new Map<string, { areaM2: number; solids: Set<string> }>();
  const add = (kind: string, areaM2: number, solid: string | null): void => {
    const row = byKind.get(kind) ?? { areaM2: 0, solids: new Set<string>() };
    row.areaM2 += areaM2;
    if (solid !== null) row.solids.add(solid);
    byKind.set(kind, row);
  };
  for (let i = 0; i + 1 < us.length; i += 1) {
    for (let j = 0; j + 1 < vs.length; j += 1) {
      const [mu, mv] = [(us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2];
      const areaM2 = (us[i + 1] - us[i]) * (vs[j + 1] - vs[j]);
      let first: { s: Closing; order: number; at: number } | null = null;
      for (const m of met) {
        if (!(m.s.box.min[u] < mu && m.s.box.max[u] > mu && m.s.box.min[v] < mv && m.s.box.max[v] > mv)) continue;
        if (first === null || m.at < first.at) first = m;
      }
      if (first === null) add(OPEN, areaM2, null);
      else add(first.s.kind, areaM2, `${first.s.area}: ${first.s.name}`);
    }
  }
  const whole = (room.max[u] - room.min[u]) * (room.max[v] - room.min[v]);
  const shares = [...byKind].map(([kind, row], order) => ({ kind, areaM2: row.areaM2, share: row.areaM2 / whole, solids: [...row.solids], order })).sort((a, b) => b.areaM2 - a.areaM2 || a.order - b.order).map(({ order: _order, ...row }) => row);
  return { face, areaM2: whole, shares, kind: shares[0].kind };
}

/** What a face is for the ring: bare stone, water, or open. */
export type FaceIs = 'stone' | 'water' | 'open';

/** The words of the inventory that name stone. */
const NAMES_STONE = /\bstone\b/i;

/**
 * What a kind is, with the inventory's words for the material of the solids that carry it (none: the inventory names
 * no material for them). `byDefault` is true where stone was taken because the inventory names no material. A kind
 * that is none of the three gives null: the caller stops, and nothing is made up for it.
 */
export function faceIs(kind: string, materials: readonly string[]): { is: FaceIs | null; byDefault: boolean } {
  if (kind === OPEN) return { is: 'open', byDefault: false };
  if (kind === WATER_KIND) return { is: 'water', byDefault: false };
  if (!STONE_KINDS.includes(kind)) return { is: null, byDefault: false };
  if (materials.length === 0) return { is: 'stone', byDefault: true };
  return materials.every((words) => NAMES_STONE.test(words)) ? { is: 'stone', byDefault: false } : { is: null, byDefault: false };
}

/** What the shares of a face come to, summed by what the ear meets: stone, water, open, and every other kind by itself. */
export interface FaceSum {
  /** `stone`, `water`, `open`, or the layout's kind where it is none of the three. */
  what: string;
  /** Which of the three it is; null where it is none. */
  is: FaceIs | null;
  share: number;
  /** The layout's kinds that were summed, the largest first. */
  kinds: string[];
  /** Whether the largest of those kinds is stone because the inventory names no material for it. */
  byDefault: boolean;
}

/** A face the lead has ruled: of one room, with the kind that held its largest share when it was ruled, and what it is. */
export interface FaceRuling { unit: string; face: FaceName; kind: string; is: FaceIs; by: string }

/**
 * One face of a room as the table has it. `kind` and `share` are the largest single kind as the layout writes it;
 * `is` is what the face counts as; `sums` are its shares summed by what the ear meets, the largest first, and the
 * first of them is what gives `is`. `ruledBy` names the ruling where the face is what it is by one, and is null
 * otherwise.
 */
export interface FaceRow { face: FaceName; areaM2: number; kind: string; share: number; is: FaceIs; sums: FaceSum[]; byDefault: boolean; ruledBy: string | null; shares: FaceShare[] }
/** A face whose largest share, summed, is none of the three and that no ruling names: the build stops on it. `kind` is that largest. */
export interface FaceStop { unit: string; face: FaceName; kind: string; shares: FaceShare[]; sums: FaceSum[] }
export interface RoomFaceRows { unit: string; box: Box; faces: FaceRow[] }

/**
 * The shares of a face summed by what the ear meets, the largest first; two alike in the order they were first met.
 * `isOf` says what a share of a kind is (./faceIs with the inventory's words for its solids).
 */
export function sumsOf(shares: readonly FaceShare[], isOf: (share: FaceShare) => { is: FaceIs | null; byDefault: boolean }): FaceSum[] {
  const sums: FaceSum[] = [];
  for (const share of shares) {
    const read = isOf(share);
    const row = read.is === null ? undefined : sums.find((x) => x.is === read.is);
    if (row) { row.share += share.share; row.kinds.push(share.kind); }
    else sums.push({ what: read.is ?? share.kind, is: read.is, share: share.share, kinds: [share.kind], byDefault: read.byDefault });
  }
  return sums.map((row, order) => ({ row, order })).sort((a, b) => b.row.share - a.row.share || a.order - b.order).map((x) => x.row);
}

/**
 * The six faces of each room, from the solids. `materialOf` gives the inventory's words for the material of a solid
 * (by the area that lists it and its name), or null where the inventory names none. A face takes what holds the
 * largest share of it, summed by what the ear meets. Where that is none of the three, a ruling for that face of that
 * room and that kind says what it is; where there is none, the face is not in the rows: it is in `stops`, with its
 * shares.
 */
export function roomFaces(
  rooms: readonly { unit: string; box: Box }[],
  solids: readonly Closing[],
  materialOf: (area: string, name: string) => string | null,
  ruled: readonly FaceRuling[] = [],
): { rooms: RoomFaceRows[]; stops: FaceStop[] } {
  const stops: FaceStop[] = [];
  const named = new Map(solids.map((s) => [`${s.area}: ${s.name}`, s]));
  const isOf = (share: FaceShare): { is: FaceIs | null; byDefault: boolean } => {
    const words = share.solids.map((solid) => { const s = named.get(solid)!; return materialOf(s.area, s.name); }).filter((w): w is string => w !== null);
    return faceIs(share.kind, words);
  };
  const out = rooms.map((room): RoomFaceRows => {
    const faces: FaceRow[] = [];
    for (const face of FACE_NAMES) {
      const read = faceOf(room.box, face, solids);
      const top = read.shares[0];
      const sums = sumsOf(read.shares, isOf);
      const most = sums[0];
      const row = { face, areaM2: read.areaM2, kind: read.kind, share: top.share, sums, shares: read.shares };
      const ruling = most.is === null ? ruled.find((r) => r.unit === room.unit && r.face === face && r.kind === most.what) : undefined;
      if (most.is !== null) faces.push({ ...row, is: most.is, byDefault: most.byDefault, ruledBy: null });
      else if (ruling) faces.push({ ...row, is: ruling.is, byDefault: false, ruledBy: ruling.by });
      else stops.push({ unit: room.unit, face, kind: most.what, shares: read.shares, sums });
    }
    return { unit: room.unit, box: room.box, faces };
  });
  return { rooms: out, stops };
}

/** What each of the three (stone, water, open) keeps of a sound: the config's numbers, handed in. */
export interface Keeps { stone: number; water: number; open: number }

/**
 * What the floor, the four sides together and the top of a room keep of a sound, for the ring's sum: the floor and
 * the top by what they are; the sides by the area of each times what it keeps, over the area of all four (the sum
 * of Sabine's rule is by area, so the four sides as one face keep what they keep one by one). `floorIs` puts
 * another floor in the room's place (the escape: water from the tick the level stands over it).
 */
export function keepsOf(room: RoomFaceRows, keeps: Keeps, floorIs?: FaceIs): { floor: number; walls: number; top: number } {
  for (const name of ['stone', 'water', 'open'] as const) if (!finite(keeps[name])) throw new Error(`what a face keeps: the number \`${name}\` is not handed in`);
  const face = (name: FaceName): FaceRow => {
    const row = room.faces.find((f) => f.face === name);
    if (!row) throw new Error(`the room ${room.unit} has no face ${name}: it was stopped on, or never measured`);
    return row;
  };
  const sides = SIDE_NAMES.map(face);
  const area = sides.reduce((sum, f) => sum + f.areaM2, 0);
  return { floor: keeps[floorIs ?? face('floor').is], walls: sides.reduce((sum, f) => sum + f.areaM2 * keeps[f.is], 0) / area, top: keeps[face('top').is] };
}

/** In the escape: whether a room's floor counts as water at a tick: the level of that tick stands over the floor. */
export function floorUnderWater(levelYM: number | null, floorYM: number): boolean {
  if (!finite(floorYM)) throw new Error('the height of the floor is not handed in');
  return levelYM !== null && finite(levelYM) && levelYM > floorYM;
}
