// The surfaces of the world, by the name of their material (kit/02-SUBJECT.md, Materials; kit/04-LOOK.md,
// 4. Materials): how rotten wood, bark, moss, silt and worn stone answer the light. A surface here is a recipe
// worked out by code in the world's own metres: the grain along a plank or up a trunk, the furrows of bark,
// the seams between planks, lichen specks, moss where a face looks up or stands near the water, and the dark
// wet band at the water line. A built model keeps the maps of its own file and takes this grain over them.
//
// Every number comes from the look file (`surfaces`), read by ./look.ts. Nothing here glows: a surface only
// gives back a share of the light that falls on it.
import * as THREE from 'three';
import { LEAST_DISTANCE_CHUNK } from '../core/models.ts';
import type { LookNumbers, Triple } from './look.ts';

/** What every surface of a look shares: the seed, the water's height, and the uniforms of the pass it is drawn in. */
export interface SurfaceFacts {
  seed: number;
  waterY: number;
  /** The uniforms the look sets by pass: the water's height, how far the eye sees into the water, and 1 in the world's own pass (0 in the mirror). */
  pass: { uLookWaterY: { value: number }; uLookSee: { value: number }; uLookOn: { value: number }; uLookPlain: { value: number } };
  /** The places where less of the soft light from all round reaches a thing (softPlacesOf). Left out, it is whole everywhere. */
  soft?: readonly SoftPlace[];
  /** The rooms that throw back their daylight by a number of their own (roomSoftOf). Left out, every room throws it back by the common share. */
  rooms?: readonly RoomSoft[];
  /** The places where the sun's light comes round to a thing from the side (sidePlacesOf). Left out, it does nowhere. */
  side?: readonly SidePlace[];
  /** 1 where the group of the sun is drawn, 0 where another group is drawn alone: the side light is the sun's. Left out, 1. */
  sideOn?: { value: number };
  /** The light that the lit pools of a room's water throw up on what stands over the water (thrownUniforms): the look sets it by sample. Left out, none is thrown. */
  thrown?: Thrown;
  /** The glow of a room's shafts in its mist, as a wet surface mirrors it (glowUniforms): the look sets it by sample. Left out, none is mirrored. */
  glow?: Glow;
}

/** A row of `inside.bounceTimesByArea` of the look file: the box of the room's bounds in world/layout.json, its own times and the length it eases over. */
export interface RoomSoft {
  id: string;
  /** The middle of the room's bounds, m. */
  at: Triple;
  /** Half the bounds along each axis of the world, m. */
  half: Triple;
  times: number;
  easeM: number;
  /** How wet the room's floor stands, 0 to 1 (`inside.wetFloorByArea`); left out, the floor is as dry as its shape has it. */
  wet01?: number;
  /** The colour of the room's thrown-back daylight, three shares (`inside.bounceTintByArea`); left out, the light's own colour. */
  tint?: Triple;
  /** The share of the room's soft light a face keeps that looks straight down, 0 to 1 (`inside.bounceRoofByArea`); left out, the whole. */
  roof01?: number;
}

/** A place of `surround.sideLightByPlace` of the look file: the box of its solid in world/layout.json, the way from a point there to the light, and the light. */
export interface SidePlace {
  name: string;
  /** The one surface of the look file the light and its shade fall on: what else stands in the box is not moved. */
  surface: string;
  /** The middle of the box, m. */
  at: Triple;
  /** Half its size along each axis of the world, m. */
  half: Triple;
  /** Beyond the box the light eases out to none over this length, m: the row's `easeM`. */
  reachM: number;
  /** The way from a point of the place to the light, in the layout's frame, of length 1. */
  toLight: Triple;
  /** The light: its colour times its strength. */
  light: Triple;
  /** The share of the soft light from all round that still reaches a thing in the place, 0 to 1: the shade beside the light. */
  shade01: number;
}

/** A place of `surround.softLightByPlace` of the look file: the box of its solid in world/layout.json and the share of the soft light that reaches a thing there. */
export interface SoftPlace {
  name: string;
  /** The middle of the box, m. */
  at: Triple;
  /** Half its size along each axis of the world, m. */
  half: Triple;
  /** Beyond the box the soft light eases back to whole over this length, m: the box's own largest half size. */
  reachM: number;
  share01: number;
}

const isBox = (s: unknown): s is { name: string; centre: number[]; size: number[]; turn_y_deg?: number } => {
  const r = s as { name?: unknown; centre?: unknown; size?: unknown } | null;
  const three = (v: unknown) => Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n));
  return typeof r === 'object' && r !== null && typeof r.name === 'string' && three(r.centre) && three(r.size);
};

/**
 * The places of `surround.softLightByPlace` as the surfaces take them: each name is the name of a solid of
 * world/layout.json, and the place is that solid's box (turned about the upright axis as the layout turns it, and
 * then the box along the world's axes that holds it). A share outside 0 to 1, or a name that no solid of the
 * layout carries, is a loud failure.
 */
export function softPlacesOf(layout: unknown, byPlace: Readonly<Record<string, number>>, table = 'surround.softLightByPlace'): SoftPlace[] {
  const areas = (layout as { areas?: unknown } | null)?.areas;
  const solids = (Array.isArray(areas) ? areas : []).flatMap((a) => (Array.isArray((a as { solids?: unknown })?.solids) ? (a as { solids: unknown[] }).solids : [])).filter(isBox);
  return Object.entries(byPlace).map(([name, share01]) => {
    if (!(share01 >= 0 && share01 <= 1)) throw new Error(`\`${table}\` of the look file gives "${name}" the share ${share01}: a share is 0 to 1.`);
    const solid = solids.find((s) => s.name === name);
    if (!solid) throw new Error(`\`${table}\` of the look file names "${name}", and no solid of world/layout.json with a box carries that name.`);
    const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180;
    const [c, sn] = [Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn))];
    const [hx, hy, hz] = solid.size.map((n) => n / 2);
    const half: Triple = [hx * c + hz * sn, hy, hx * sn + hz * c];
    return { name, at: [solid.centre[0], solid.centre[1], solid.centre[2]], half, reachM: Math.max(...half), share01 };
  });
}

/**
 * The places of `surround.sideLightByPlace` as the surfaces take them: each name is the name of a solid of
 * world/layout.json, and the place is that solid's box, as `softPlacesOf` finds it. A way to the light of no
 * length, a colour or a strength under 0, a share of shade outside 0 to 1, a length of ease that is none, or a name that no solid of the layout carries, is a loud failure.
 */
export function sidePlacesOf(layout: unknown, byPlace: Readonly<Record<string, { surface: string; toLight: Triple; colour: Triple; strength: number; shade01: number; easeM: number }>>): SidePlace[] {
  const boxes = softPlacesOf(layout, Object.fromEntries(Object.keys(byPlace).map((name) => [name, 1])), 'surround.sideLightByPlace');
  return boxes.map(({ name, at, half }) => {
    const row = byPlace[name];
    const length = Math.hypot(...row.toLight);
    if (!(length > 0) || !Number.isFinite(length)) throw new Error(`\`surround.sideLightByPlace\` of the look file gives "${name}" the way [${row.toLight.join(', ')}] to its light: a way has a length.`);
    if (!(row.strength >= 0)) throw new Error(`\`surround.sideLightByPlace\` of the look file gives "${name}" the strength ${row.strength}: a light has a strength of 0 or more.`);
    if (!row.colour.every((c) => c >= 0)) throw new Error(`\`surround.sideLightByPlace\` of the look file gives "${name}" the colour [${row.colour.join(', ')}]: no part of a colour is under 0.`);
    if (!(row.shade01 >= 0 && row.shade01 <= 1)) throw new Error(`\`surround.sideLightByPlace\` of the look file gives "${name}" the share ${row.shade01} of the soft light in its shade: a share is 0 to 1.`);
    if (!(row.easeM > 0)) throw new Error(`\`surround.sideLightByPlace\` of the look file gives "${name}" the length ${row.easeM}: the light eases out over a length above 0.`);
    const toLight = row.toLight.map((n) => n / length) as unknown as Triple;
    const light = row.colour.map((c) => c * row.strength) as unknown as Triple;
    return { name, surface: row.surface, at, half, reachM: row.easeM, toLight, light, shade01: row.shade01 };
  });
}

/** How much of a place's side light reaches the point `p` of the world, 0 to 1: the shader's own lines (SIDE), for the tests and the notes. */
export function sideShareAt(place: SidePlace, p: Triple): number {
  const off = Math.hypot(...[0, 1, 2].map((i) => Math.max(Math.abs(p[i] - place.at[i]) - place.half[i], 0)));
  const t = Math.min(Math.max(off / place.reachM, 0), 1);
  return 1 - t * t * (3 - 2 * t);
}

/**
 * The rows of `inside.bounceTimesByArea` as the surfaces take them: each id is an area of the inside of
 * world/layout.json, and the place is the box of that area's bounds. An id the layout lacks, an area of the
 * outside (one with a fog of its own), a number under 0 or a length of 0 or less is a loud failure. No row: no
 * place, and every room is lit as it was before the key stood.
 */
export function roomSoftOf(layout: unknown, byArea: Readonly<Record<string, { times: number; easeM: number }>>, wetByArea: Readonly<Record<string, { wet01: number }>> = {}, tintByArea: Readonly<Record<string, { tint: Triple }>> = {}, roofByArea: Readonly<Record<string, { roof01: number }>> = {}): RoomSoft[] {
  // A roof's share of a room's soft light lies in the room's box, and the box is the one of the room's own row.
  for (const id of Object.keys(roofByArea)) if (!(id in byArea)) throw new Error(`\`inside.bounceRoofByArea\` of the look file names the area "${id}", and \`inside.bounceTimesByArea\` has no row of that id: the roof's share lies in that row's box.`);
  // The colour of a room's thrown-back light lies in the room's box, and the box is the one of the room's own row.
  for (const id of Object.keys(tintByArea)) if (!(id in byArea)) throw new Error(`\`inside.bounceTintByArea\` of the look file names the area "${id}", and \`inside.bounceTimesByArea\` has no row of that id: the colour lies in that row's box.`);
  // A wet floor lies in a room's box, and the box is the one of the room's own row.
  for (const id of Object.keys(wetByArea)) if (!(id in byArea)) throw new Error(`\`inside.wetFloorByArea\` of the look file names the area "${id}", and \`inside.bounceTimesByArea\` has no row of that id: the wet floor lies in that row's box.`);
  const areas = (layout as { areas?: unknown } | null)?.areas;
  const list = (Array.isArray(areas) ? areas : []) as { id?: unknown; bounds?: { min?: unknown; max?: unknown }; fog_end_m?: unknown }[];
  const three = (v: unknown): v is number[] => Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n));
  return Object.entries(byArea).map(([id, row]) => {
    const area = list.find((a) => String(a?.id) === id);
    if (!area || !three(area.bounds?.min) || !three(area.bounds?.max)) throw new Error(`\`inside.bounceTimesByArea\` of the look file names the area "${id}", and world/layout.json has no area of that id with bounds.`);
    if (typeof area.fog_end_m === 'number') throw new Error(`\`inside.bounceTimesByArea\` of the look file names the area "${id}", and that area is of the outside in world/layout.json: no room throws daylight back there.`);
    if (!(row.times >= 0)) throw new Error(`\`inside.bounceTimesByArea\` of the look file gives the area "${id}" the number ${row.times}: a room throws back 0 times its daylight or more.`);
    if (!(row.easeM > 0)) throw new Error(`\`inside.bounceTimesByArea\` of the look file gives the area "${id}" the length ${row.easeM}: the room's own share eases back over a length above 0.`);
    const [lo, hi] = [area.bounds.min as number[], area.bounds.max as number[]];
    const wet = wetByArea[id];
    if (wet && (!(wet.wet01 >= 0) || !(wet.wet01 <= 1))) throw new Error(`\`inside.wetFloorByArea\` of the look file gives the area "${id}" the number ${wet.wet01}: a floor is wet by a share from 0 to 1.`);
    const tint = tintByArea[id]?.tint;
    if (tint && (tint.length !== 3 || !tint.every((t) => t >= 0) || !tint.some((t) => t > 0))) throw new Error(`\`inside.bounceTintByArea\` of the look file gives the area "${id}" the tint ${tint.join(', ')}: a light's share is 0 or more, and one of the three is over 0.`);
    const roof = roofByArea[id];
    if (roof && (!(roof.roof01 >= 0) || !(roof.roof01 <= 1))) throw new Error(`\`inside.bounceRoofByArea\` of the look file gives the area "${id}" the number ${roof.roof01}: a roof keeps a share from 0 to 1 of the room's soft light.`);
    return { id, at: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], half: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2], times: row.times, easeM: row.easeM, ...(wet ? { wet01: wet.wet01 } : {}), ...(tint ? { tint: [tint[0], tint[1], tint[2]] as Triple } : {}), ...(roof ? { roof01: roof.roof01 } : {}) };
  });
}

/** How many times the common share of a room's thrown-back daylight reaches the point `p` of the world: the shader's own lines (ROOM), for the tests and the notes. */
export function roomSoftAt(rooms: readonly RoomSoft[], p: Triple): number {
  let times = 1;
  for (const room of rooms) {
    const off = Math.hypot(...[0, 1, 2].map((i) => Math.max(Math.abs(p[i] - room.at[i]) - room.half[i], 0)));
    const t = Math.min(Math.max(off / room.easeM, 0), 1);
    times *= room.times + (1 - room.times) * (t * t * (3 - 2 * t));
  }
  return times;
}

/** The share of the soft light from all round that reaches the point `p` of the world: the shader's own lines (SOFT), for the tests and the notes. */
export function softLightAt(places: readonly SoftPlace[], p: Triple): number {
  let share = 1;
  for (const place of places) {
    const off = Math.hypot(...[0, 1, 2].map((i) => Math.max(Math.abs(p[i] - place.at[i]) - place.half[i], 0)));
    const t = Math.min(Math.max(off / place.reachM, 0), 1);
    share *= place.share01 + (1 - place.share01) * (t * t * (3 - 2 * t));
  }
  return share;
}

// The soft light from all round (what the surroundings give back, mirrored and not, and the sky's dome) by the
// place a point stands in: laid before three.js hands that light to the surface.
const softPars = (count: number) => (count > 0 ? `#define LOOK_SOFT_PLACES ${count}\nuniform vec3 uSfSoftAt[LOOK_SOFT_PLACES];\nuniform vec3 uSfSoftHalf[LOOK_SOFT_PLACES];\nuniform vec2 uSfSoftShare[LOOK_SOFT_PLACES];\n` : '');
const SOFT = /* glsl */ `
#ifdef LOOK_SOFT_PLACES
{
  float sfSoft = 1.0;
  for (int i = 0; i < LOOK_SOFT_PLACES; i++) {
    float sfOff = length(max(abs(vLookWorld - uSfSoftAt[i]) - uSfSoftHalf[i], 0.0));
    sfSoft *= mix(uSfSoftShare[i].x, 1.0, smoothstep(0.0, uSfSoftShare[i].y, sfOff));
  }
  #if defined( RE_IndirectDiffuse )
    irradiance *= sfSoft;
    iblIrradiance *= sfSoft;
  #endif
  #if defined( RE_IndirectSpecular )
    radiance *= sfSoft;
  #endif
}
#endif
`;

// The daylight a room throws back (the inside's soft light from above and below), by the room a point stands in
// (`inside.bounceTimesByArea`): laid before three.js hands that light to the surface. What the surroundings mirror
// is not moved by it.
const roomPars = (count: number) => (count > 0 ? `#define LOOK_ROOMS ${count}\nuniform vec3 uSfRoomAt[LOOK_ROOMS];\nuniform vec3 uSfRoomHalf[LOOK_ROOMS];\nuniform vec2 uSfRoomTimes[LOOK_ROOMS];\n` : '');
// A room's wet floor (`inside.wetFloorByArea`): one share for each room of roomPars, 0 where the room has no row.
const roomWetPars = (count: number) => (count > 0 ? `uniform float uSfRoomWet[LOOK_ROOMS];\n` : '');
const FLOOR_WET = /* glsl */ `
  #if defined(LOOK_ROOMS) && !defined(LOOK_OWN_SPACE)
  {
    // A room's floor stands wet by the room's own share (inside.wetFloorByArea): a face that looks up, inside the room's box, eased out beyond it as the room's light is (floorWetAt below is the same line).
    // A shape that moves (a hand, a tool, a creature) is no floor: its place here is its own space at rest, and it keeps the wet its own mask gives it.
    float sfFloorWet = 0.0;
    for (int i = 0; i < LOOK_ROOMS; i++) {
      float sfOff = length(max(abs(sfP - uSfRoomAt[i]) - uSfRoomHalf[i], 0.0));
      sfFloorWet = max(sfFloorWet, uSfRoomWet[i] * (1.0 - smoothstep(0.0, uSfRoomTimes[i].y, sfOff)));
    }
    sfWet = max(sfWet, sfFloorWet * smoothstep(0.5, 0.8, sfN.y));
  }
  #endif
`;
// Where the body takes those lines: the whole line goes where no room has a wet floor, so that such a look draws letter for letter as before.
const FLOOR_WET_PLACE = '//@FLOOR_WET@\n';
/** The lines of the shader that lay a room's wet floor, for the tests. */
export const floorWetLines: string = FLOOR_WET;
/** How wet a face stands by the rooms' wet floors alone, 0 to 1: the shader's own line, for the tests. `up` is the y of the face's normal in the world. */
export function floorWetAt(place: Triple, up: number, rooms: readonly RoomSoft[]): number {
  const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let wet = 0;
  for (const r of rooms) {
    const off = Math.hypot(...([0, 1, 2] as const).map((i) => Math.max(Math.abs(place[i] - r.at[i]) - r.half[i], 0)));
    wet = Math.max(wet, (r.wet01 ?? 0) * (1 - step(0, r.easeM, off)));
  }
  return wet * step(0.5, 0.8, up);
}
const ROOM = /* glsl */ `
#ifdef LOOK_ROOMS
{
  float sfRoom = 1.0;
  for (int i = 0; i < LOOK_ROOMS; i++) {
    float sfOff = length(max(abs(vLookWorld - uSfRoomAt[i]) - uSfRoomHalf[i], 0.0));
    sfRoom *= mix(uSfRoomTimes[i].x, 1.0, smoothstep(0.0, uSfRoomTimes[i].y, sfOff));
  }
  #if defined( RE_IndirectDiffuse )
    irradiance *= sfRoom;
  #endif
}
#endif
`;
/** The lines of the shader that lay a room's own share of its thrown-back daylight, for the tests. */
export const roomLines: string = ROOM;

// The colour of a room's thrown-back daylight (`inside.bounceTintByArea`): one colour for each room of roomPars,
// white where the room has no row. Its lines, its numbers and its word in the program's key are laid only where a
// room has a row, so that a look without one draws letter for letter as before.
const roomTintPars = (count: number) => (count > 0 ? `#define LOOK_ROOM_TINT\nuniform vec3 uSfRoomTint[LOOK_ROOMS];\n` : '');
const ROOM_TINT = /* glsl */ `
#if defined(LOOK_ROOMS) && defined(LOOK_ROOM_TINT)
{
  // The soft light from all round takes the room's own colour inside the room's box, eased out beyond it as the room's times are (roomTintAt below is the same line).
  vec3 sfRoomTint = vec3(1.0);
  for (int i = 0; i < LOOK_ROOMS; i++) {
    float sfOff = length(max(abs(vLookWorld - uSfRoomAt[i]) - uSfRoomHalf[i], 0.0));
    sfRoomTint *= mix(uSfRoomTint[i], vec3(1.0), smoothstep(0.0, uSfRoomTimes[i].y, sfOff));
  }
  #if defined( RE_IndirectDiffuse )
    irradiance *= sfRoomTint;
  #endif
}
#endif
`;
/** The lines of the shader that lay the colour of a room's thrown-back daylight, for the tests. */
export const roomTintLines: string = ROOM_TINT;
/** The colour the rooms' thrown-back daylight is taken times at the point `p` of the world: the shader's own line, for the tests. */
export function roomTintAt(rooms: readonly RoomSoft[], p: Triple): Triple {
  const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const out: [number, number, number] = [1, 1, 1];
  for (const r of rooms) {
    const off = Math.hypot(...([0, 1, 2] as const).map((i) => Math.max(Math.abs(p[i] - r.at[i]) - r.half[i], 0)));
    const t = step(0, r.easeM, off);
    for (const i of [0, 1, 2] as const) out[i] *= (r.tint ? r.tint[i] : 1) * (1 - t) + t;
  }
  return out;
}

// A roof's share of a room's soft light (`inside.bounceRoofByArea`). The room's soft light comes from above in the
// openings' colour and from below `inside.bounceBelowTimes` as strong (./inside.ts), so a face that looks down is the
// lightest stone of a room; a roof that stands dark over lit water keeps a share of its own. One share for each room
// of roomPars, 1 where the room has no row. Its lines, its numbers and its word in the program's key are laid only
// where a room has a row, so that a look without one draws letter for letter as before.
const roomRoofPars = (count: number) => (count > 0 ? `#define LOOK_ROOM_ROOF\nuniform float uSfRoomRoof[LOOK_ROOMS];\n` : '');
const ROOM_ROOF = /* glsl */ `
#if defined(LOOK_ROOMS) && defined(LOOK_ROOM_ROOF)
{
  // A face that looks straight down keeps the room's own share of the soft light inside the room's box, a face that looks along the ground or up the whole; eased out beyond the box as the room's times are (roomRoofAt below is the same line). In the room's mirror the world is drawn turned over, and so is down.
  vec3 sfRoofN = inverseTransformDirection(geometryNormal, viewMatrix);
  float sfRoofDown = clamp(-sfRoofN.y, 0.0, 1.0);
  #ifdef LOOK_THROWN
    if (uSfThrowTurned > 0.5) sfRoofDown = clamp(sfRoofN.y, 0.0, 1.0);
  #endif
  float sfRoomRoof = 1.0;
  for (int i = 0; i < LOOK_ROOMS; i++) {
    float sfOff = length(max(abs(vLookWorld - uSfRoomAt[i]) - uSfRoomHalf[i], 0.0));
    sfRoomRoof *= mix(mix(1.0, uSfRoomRoof[i], sfRoofDown * sfRoofDown), 1.0, smoothstep(0.0, uSfRoomTimes[i].y, sfOff));
  }
  #if defined( RE_IndirectDiffuse )
    irradiance *= sfRoomRoof;
  #endif
}
#endif
`;
/** The lines of the shader that lay a roof's share of a room's soft light, for the tests. */
export const roomRoofLines: string = ROOM_ROOF;
/** The share of the rooms' soft light a face keeps at the point `p` of the world whose normal has the height `normalY` (-1 looks straight down): the shader's own line, for the tests. */
export function roomRoofAt(rooms: readonly RoomSoft[], p: Triple, normalY: number): number {
  const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const down = Math.min(1, Math.max(0, -normalY));
  let out = 1;
  for (const r of rooms) {
    const off = Math.hypot(...([0, 1, 2] as const).map((i) => Math.max(Math.abs(p[i] - r.at[i]) - r.half[i], 0)));
    const t = step(0, r.easeM, off);
    const own = 1 + ((r.roof01 ?? 1) - 1) * down * down;
    out *= own * (1 - t) + t;
  }
  return out;
}

// The sun's light come round to one thing from the side (`surround.sideLightByPlace`): one more light of the sun's
// kind on what stands in the place's box and wears the row's surface, eased out to none beyond it, handed to the surface as three.js hands it
// the sun. It casts no shadow of its own; where the group of the sun is not drawn it is out. Beside a light stands
// shade: in the same box, over the same ease, the soft light from all round is taken to the row's share (as SOFT
// takes it), whatever group is drawn.
const sidePars = (count: number) => (count > 0 ? `#define LOOK_SIDE_PLACES ${count}\nuniform vec3 uSfSideAt[LOOK_SIDE_PLACES];\nuniform vec4 uSfSideHalf[LOOK_SIDE_PLACES];\nuniform vec3 uSfSideTo[LOOK_SIDE_PLACES];\nuniform vec3 uSfSideLight[LOOK_SIDE_PLACES];\nuniform float uSfSideShade[LOOK_SIDE_PLACES];\nuniform float uSfSideOn;\n` : '');
const SIDE = /* glsl */ `
#if defined( LOOK_SIDE_PLACES ) && defined( RE_Direct )
{
  for (int i = 0; i < LOOK_SIDE_PLACES; i++) {
    float sfOff = length(max(abs(vLookWorld - uSfSideAt[i]) - uSfSideHalf[i].xyz, 0.0));
    float sfHere = 1.0 - smoothstep(0.0, uSfSideHalf[i].w, sfOff);
    float sfShade = mix(1.0, uSfSideShade[i], sfHere);
    #if defined( RE_IndirectDiffuse )
      irradiance *= sfShade;
      iblIrradiance *= sfShade;
    #endif
    #if defined( RE_IndirectSpecular )
      radiance *= sfShade;
    #endif
    float sfIn = sfHere * uSfSideOn;
    if (sfIn > 0.0) {
      IncidentLight sfSide;
      sfSide.color = uSfSideLight[i] * sfIn;
      sfSide.direction = normalize((viewMatrix * vec4(uSfSideTo[i], 0.0)).xyz);
      sfSide.visible = true;
      RE_Direct( sfSide, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
    }
  }
}
#endif
`;
/** The lines of the shader that lay a place's side light, for the tests. */
export const sideLines: string = SIDE;

// The light a room's water throws up (`water.roomThrow01`, `roomThrowM`, `roomThrowEveryM`): where a shaft of
// daylight falls on water under a roof, the lit pool gives a share of that light back upward, and the water's small
// swells bend it: it lies on the roof and on the walls over the water as a net of bright lines that drifts. One more
// light on what stands over the water's top, come from the pool's own place, weaker with the square of the way from
// it; it casts no shadow of its own. Nothing glows here by itself: where no shaft's light lands on water, or the
// shaft's group is not drawn, the pool's light is nothing and so is this. The look hands the pools in by sample.
/** How many lit pools throw their light up at once. */
export const THROWN_POOLS = 2;
/** The least of the net of lines, and what its lines add: together their mean over a wall is about 1. */
const RIPPLE_FLOOR = 0.15;
const RIPPLE_LINES = 4.35;
/** How thin the net's lines are: the power their rise is raised to. */
const RIPPLE_THIN = 8;
/** The uniforms of the thrown light, shared by every surface: each pool's middle at the water's top with its reach squared, its light, the net's numbers, and 1 where the world is drawn turned over at the water. */
export interface Thrown {
  uSfThrowAt: { value: THREE.Vector4[] };
  uSfThrowLight: { value: THREE.Vector3[] };
  /** 2 pi over the length of one mesh of the net, and the net's turn at this sample. */
  uSfThrowWave: { value: THREE.Vector2 };
  uSfThrowTurned: { value: number };
  /** The share of the thrown light a face takes that does not look down at the water (`water.roomThrowWall01`): a wall; a roof takes it whole. */
  uSfThrowWall: { value: number };
}
/** The thrown light's uniforms with no pool in them: nothing is thrown until the look hands pools in. */
export function thrownUniforms(): Thrown {
  return {
    uSfThrowAt: { value: Array.from({ length: THROWN_POOLS }, () => new THREE.Vector4(0, 0, 0, 1)) },
    uSfThrowLight: { value: Array.from({ length: THROWN_POOLS }, () => new THREE.Vector3(0, 0, 0)) },
    uSfThrowWave: { value: new THREE.Vector2(1, 0) },
    uSfThrowTurned: { value: 0 },
    uSfThrowWall: { value: 1 },
  };
}
/**
 * Sets the thrown light for a sample: the lit pools (their middle at the water's top and the light each throws up; at
 * most THROWN_POOLS, the others are put out), the reach in metres, the length of one mesh of the net, its turn,
 * and the share a face takes that does not look down at the water (1 where none is given).
 */
export function setThrown(thrown: Thrown, pools: readonly { at: Triple; light: Triple }[], reachM: number, everyM: number, turns: number, wall01 = 1): void {
  thrown.uSfThrowWall.value = wall01;
  for (let i = 0; i < THROWN_POOLS; i += 1) {
    const pool = i < pools.length ? pools[i] : null;
    thrown.uSfThrowAt.value[i].set(pool ? pool.at[0] : 0, pool ? pool.at[1] : 0, pool ? pool.at[2] : 0, reachM * reachM);
    thrown.uSfThrowLight.value[i].set(pool ? pool.light[0] : 0, pool ? pool.light[1] : 0, pool ? pool.light[2] : 0);
  }
  thrown.uSfThrowWave.value.set((2 * Math.PI) / everyM, 2 * Math.PI * (turns - Math.floor(turns)));
}
/** One sheet of the net of bright lines at the point (u, v) of a face, both in turns of the net's own mesh, at the turn `t`: 0 between the lines, 1 on them: the shader's own lines (sfNet). */
export function thrownNetAt(u: number, v: number, t: number): number {
  const x1 = u + 0.9 * Math.sin(0.83 * v + t);
  const y1 = v + 0.9 * Math.sin(0.91 * u - 0.8 * t);
  const x2 = x1 + 0.45 * Math.sin(2.1 * y1 - 1.3 * t);
  const y2 = y1 + 0.45 * Math.sin(1.9 * x1 + 1.1 * t);
  return Math.pow(1 - 0.5 * Math.abs(Math.sin(x2) + Math.sin(y2)), RIPPLE_THIN);
}
/** The ripples of light at the point (u, v) of a face: two sheets of the net, the second turned, wider and running the other way, so that no row of meshes stands; its mean over a wall is about 1. */
export function thrownRippleAt(u: number, v: number, t: number): number {
  return RIPPLE_FLOOR + RIPPLE_LINES * (0.6 * thrownNetAt(u, v, t) + 0.4 * thrownNetAt(0.51 * u + 0.37 * v, 0.51 * v - 0.37 * u, -t));
}
/**
 * How much of a pool's thrown light reaches the point `p` before the ripples and the face's own turn: none at the
 * water's top or under it; else the reach squared over the reach squared and the way squared, times the fourth
 * power of the way's rise over its length: the water throws its light up, so the roof over the pool takes it whole
 * and a wall beside the pool next to none.
 */
export function thrownShareAt(p: Triple, pool: Triple, reachM: number): number {
  if (p[1] <= pool[1]) return 0;
  const rise = p[1] - pool[1];
  const far2 = (p[0] - pool[0]) ** 2 + rise ** 2 + (p[2] - pool[2]) ** 2;
  const up2 = rise * rise / far2;
  return (reachM * reachM / (reachM * reachM + far2)) * up2 * up2;
}
/**
 * What a face takes of the thrown light by its own turn: a face that looks straight down at the water (a roof:
 * its normal's height -1) the whole; a face that stands upright or looks up (a wall, a sill) the share `wall01`;
 * between them by the square of how far it looks down. The shader's own line (sfWall).
 */
export function thrownFaceShareAt(normalY: number, wall01: number): number {
  const down = Math.min(1, Math.max(0, -normalY));
  return wall01 + (1 - wall01) * down * down;
}
const thrownPars = (on: boolean) => (on ? `#define LOOK_THROWN ${THROWN_POOLS}\nuniform vec4 uSfThrowAt[LOOK_THROWN];\nuniform vec3 uSfThrowLight[LOOK_THROWN];\nuniform vec2 uSfThrowWave;\nuniform float uSfThrowTurned;\nuniform float uSfThrowWall;\nfloat sfNet(vec2 q, float t) {\n  vec2 a = q + 0.9 * sin(vec2(0.83 * q.y + t, 0.91 * q.x - 0.8 * t));\n  vec2 b = a + 0.45 * sin(vec2(2.1 * a.y - 1.3 * t, 1.9 * a.x + 1.1 * t));\n  return pow(1.0 - 0.5 * abs(sin(b.x) + sin(b.y)), ${RIPPLE_THIN.toFixed(1)});\n}\nfloat sfRipple(vec2 q, float t) {\n  return ${RIPPLE_FLOOR.toFixed(2)} + ${RIPPLE_LINES.toFixed(2)} * (0.6 * sfNet(q, t) + 0.4 * sfNet(vec2(0.51 * q.x + 0.37 * q.y, 0.51 * q.y - 0.37 * q.x), -t));\n}\n` : '');
const THROWN = /* glsl */ `
#if defined( LOOK_THROWN ) && defined( RE_Direct )
{
  for (int i = 0; i < LOOK_THROWN; i++) {
    if (uSfThrowLight[i].r + uSfThrowLight[i].g + uSfThrowLight[i].b > 0.0) {
      // Where the world is drawn turned over at the water (the room's mirror) the point's own place lies as far over the water as it is drawn under it.
      vec3 sfAt = vLookWorld;
      if (uSfThrowTurned > 0.5) sfAt.y = 2.0 * uSfThrowAt[i].y - sfAt.y;
      vec3 sfTo = uSfThrowAt[i].xyz - sfAt;
      if (sfTo.y < 0.0) {
        vec3 sfN = inverseTransformDirection(geometryNormal, viewMatrix);
        // A roof over the water takes the net whole, a wall the look's share of it (thrownFaceShareAt); in the room's mirror the world is drawn turned over, and so is down.
        float sfDown = clamp(uSfThrowTurned > 0.5 ? sfN.y : -sfN.y, 0.0, 1.0);
        float sfWall = uSfThrowWall + (1.0 - uSfThrowWall) * sfDown * sfDown;
        vec3 sfFace = abs(sfN);
        sfFace = sfFace * sfFace * sfFace * sfFace;
        sfFace /= sfFace.x + sfFace.y + sfFace.z;
        vec3 sfQ = sfAt * uSfThrowWave.x;
        float sfRip = sfFace.x * sfRipple(sfQ.zy, uSfThrowWave.y) + sfFace.y * sfRipple(sfQ.xz, uSfThrowWave.y) + sfFace.z * sfRipple(sfQ.xy, uSfThrowWave.y);
        IncidentLight sfThrown;
        float sfFar2 = dot(sfTo, sfTo);
        float sfUp2 = sfTo.y * sfTo.y / sfFar2;
        sfThrown.color = uSfThrowLight[i] * (sfWall * sfRip * uSfThrowAt[i].w / (uSfThrowAt[i].w + sfFar2) * sfUp2 * sfUp2);
        if (uSfThrowTurned > 0.5) sfTo.y = -sfTo.y;
        sfThrown.direction = normalize((viewMatrix * vec4(sfTo, 0.0)).xyz);
        sfThrown.visible = true;
        RE_Direct( sfThrown, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
      }
    }
  }
}
#endif
`;
/** The lines of the shader that lay the light a room's water throws up, and the net's own functions, for the tests. */
export const thrownLines: string = THROWN;
export const thrownParsLines: string = thrownPars(true);

// The glow a wet stone mirrors. A shaft's light stands in a room's mist as a glow (./air.ts lays it over the
// finished picture as the sample's last pass), so no light of the drawer's carries it and a wet floor under it
// mirrored nothing of it. The surfaces work that mirror out themselves: each beam of the room the eye stands in
// is handed in by sample as a cone of lit mist round its own middle line, and a wet point looks along its own
// mirrored line of sight for where that line passes the cone nearest.
/** How many beams a wet surface mirrors the glow of at once. */
export const GLOW_BEAMS = 2;
/** What still water sends back of a light that meets it square on: the mirror's share at a square look (water's own number, no number of the look). */
const WATER_SQUARE = 0.02;
/** A beam as a wet surface mirrors it: where its light starts, its way, how much wider its half width grows a metre of the way, where along the way its lit mist begins and ends, and what a metre of sight through it sends on at a mist of 1 a metre. */
export interface GlowBeam { from: Triple; along: Triple; widenPerM: number; startM: number; endM: number; light: Triple }
/** The room's mist as the mirror reads it: the thin mist and the low mist a metre, the low mist's height, and the floor. */
export type GlowMist = readonly [number, number, number, number];
/** The uniforms of the mirrored glow, shared by every surface. */
export interface Glow {
  /** Where each beam's light starts, and how much its half width grows a metre of its way. */
  uSfGlowFrom: { value: THREE.Vector4[] };
  /** Each beam's way, and where along it the lit mist begins. */
  uSfGlowAlong: { value: THREE.Vector4[] };
  /** What a metre of sight through each beam sends on, and where along its way the lit mist ends. */
  uSfGlowLight: { value: THREE.Vector4[] };
  uSfGlowMist: { value: THREE.Vector4 };
  /** The share of the glow a wet surface mirrors (`inside.wetGlow01`). */
  uSfGlow: { value: number };
}
/** The mirrored glow's uniforms with no beam in them: nothing is mirrored until the look hands beams in. */
export function glowUniforms(): Glow {
  return {
    uSfGlowFrom: { value: Array.from({ length: GLOW_BEAMS }, () => new THREE.Vector4(0, 0, 0, 0)) },
    uSfGlowAlong: { value: Array.from({ length: GLOW_BEAMS }, () => new THREE.Vector4(0, -1, 0, 0)) },
    uSfGlowLight: { value: Array.from({ length: GLOW_BEAMS }, () => new THREE.Vector4(0, 0, 0, 0)) },
    uSfGlowMist: { value: new THREE.Vector4(0, 0, 1, 0) },
    uSfGlow: { value: 0 },
  };
}
/** Sets the mirrored glow for a sample: the beams of the room the eye stands in (at most GLOW_BEAMS, the others are put out), the room's mist, and the look file's share. */
export function setGlow(glow: Glow, beams: readonly GlowBeam[], mist: GlowMist, share01: number): void {
  for (let i = 0; i < GLOW_BEAMS; i += 1) {
    const beam = i < beams.length ? beams[i] : null;
    glow.uSfGlowFrom.value[i].set(beam ? beam.from[0] : 0, beam ? beam.from[1] : 0, beam ? beam.from[2] : 0, beam ? beam.widenPerM : 0);
    glow.uSfGlowAlong.value[i].set(beam ? beam.along[0] : 0, beam ? beam.along[1] : -1, beam ? beam.along[2] : 0, beam ? beam.startM : 0);
    glow.uSfGlowLight.value[i].set(beam ? beam.light[0] : 0, beam ? beam.light[1] : 0, beam ? beam.light[2] : 0, beam ? beam.endM : 0);
  }
  glow.uSfGlowMist.value.set(mist[0], mist[1], mist[2], mist[3]);
  glow.uSfGlow.value = beams.length > 0 ? share01 : 0;
}
/** How far water stands on a wet face where the made field is `field01`: whole in a patch, `damp01` between the patches, a soft edge between (the shader's own line). */
export function wetStandAt(field01: number, damp01: number): number {
  const t = Math.min(1, Math.max(0, (field01 - 0.42) / (0.58 - 0.42)));
  return damp01 + (1 - damp01) * t * t * (3 - 2 * t);
}
/** The mirror's share of what meets a wet face, by the cosine between the face's normal and the way to the eye: water's own share at a square look, the whole at a look along the face. */
export function wetMirrorAt(cosine: number): number {
  return WATER_SQUARE + (1 - WATER_SQUARE) * (1 - Math.min(1, Math.max(0, cosine))) ** 5;
}
/**
 * What a wet point at `p` (its normal `normal`, the unit way to the eye `toEye`, its roughness) mirrors of one
 * beam's glow, before the mirror's share, the wet's own gloss and the look file's share: the shader's own lines.
 * The mirrored line of sight is followed to where it passes nearest the beam's middle line, between where the
 * lit mist begins and ends; there the beam is as wide as its way has made it, the mirror as blurred as the
 * roughness spreads it over the way, and the glow is the mist's light a metre times the way through the beam.
 */
export function glowAt(p: Triple, normal: Triple, toEye: Triple, roughness01: number, beam: GlowBeam, mist: GlowMist): Triple {
  const d3 = (a: Triple, b: Triple): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const nv = d3(normal, toEye);
  const r: Triple = [2 * nv * normal[0] - toEye[0], 2 * nv * normal[1] - toEye[1], 2 * nv * normal[2] - toEye[2]];
  const w: Triple = [p[0] - beam.from[0], p[1] - beam.from[1], p[2] - beam.from[2]];
  const b = d3(r, beam.along);
  const den = Math.max(1 - b * b, 0.0001);
  const d = d3(r, w);
  const t = Math.min(beam.endM, Math.max(beam.startM, (d3(beam.along, w) - b * d) / den));
  const s = b * t - d;
  if (!(s > 0)) return [0, 0, 0];
  const c: Triple = [w[0] + r[0] * s - beam.along[0] * t, w[1] + r[1] * s - beam.along[1] * t, w[2] + r[2] * s - beam.along[2] * t];
  const wide = beam.widenPerM * t;
  const blur = roughness01 * roughness01 * s;
  const w2 = Math.max(wide * wide + blur * blur, 0.000001);
  const dens = mist[0] + mist[1] * Math.exp(-Math.max(beam.from[1] + beam.along[1] * t - mist[3], 0) / mist[2]);
  const chord = Math.min(2 * wide / Math.sqrt(den), beam.endM - beam.startM);
  const k = dens * chord * wide * wide / w2 * Math.exp(-d3(c, c) / w2);
  return [beam.light[0] * k, beam.light[1] * k, beam.light[2] * k];
}
const glowPars = (on: boolean) => (on ? `#define LOOK_GLOW ${GLOW_BEAMS}\nuniform vec4 uSfGlowFrom[LOOK_GLOW];\nuniform vec4 uSfGlowAlong[LOOK_GLOW];\nuniform vec4 uSfGlowLight[LOOK_GLOW];\nuniform vec4 uSfGlowMist;\nuniform float uSfGlow;\nuniform vec2 uSfGlowPatch;\n` : '');
const GLOW = /* glsl */ `
#if defined( LOOK_GLOW )
{
  float sfGOn = uSfGlow * sfWetGloss * sfWetStand;
  #if defined( LOOK_THROWN )
    // The room's mirror in its water is drawn turned over: the glow is left out of it.
    if (uSfThrowTurned > 0.5) sfGOn = 0.0;
  #endif
  if (sfGOn > 0.0) {
    vec3 sfGN = inverseTransformDirection(geometryNormal, viewMatrix);
    vec3 sfGV = inverseTransformDirection(geometryViewDir, viewMatrix);
    vec3 sfGR = reflect(-sfGV, sfGN);
    float sfGMirror = ${WATER_SQUARE} + ${1 - WATER_SQUARE} * pow(1.0 - clamp(dot(sfGN, sfGV), 0.0, 1.0), 5.0);
    float sfGSpread = material.roughness * material.roughness;
    vec3 sfGSum = vec3(0.0);
    for (int i = 0; i < LOOK_GLOW; i++) {
      if (uSfGlowLight[i].r + uSfGlowLight[i].g + uSfGlowLight[i].b > 0.0) {
        vec3 sfGA = uSfGlowAlong[i].xyz;
        vec3 sfGW = vLookWorld - uSfGlowFrom[i].xyz;
        float sfGB = dot(sfGR, sfGA);
        float sfGDen = max(1.0 - sfGB * sfGB, 0.0001);
        float sfGD = dot(sfGR, sfGW);
        float sfGT = clamp((dot(sfGA, sfGW) - sfGB * sfGD) / sfGDen, uSfGlowAlong[i].w, uSfGlowLight[i].w);
        float sfGS = sfGB * sfGT - sfGD;
        if (sfGS > 0.0) {
          vec3 sfGC = sfGW + sfGR * sfGS - sfGA * sfGT;
          float sfGWide = uSfGlowFrom[i].w * sfGT;
          float sfGBlur = sfGSpread * sfGS;
          float sfGW2 = max(sfGWide * sfGWide + sfGBlur * sfGBlur, 0.000001);
          float sfGDens = uSfGlowMist.x + uSfGlowMist.y * exp(-max(uSfGlowFrom[i].y + sfGA.y * sfGT - uSfGlowMist.w, 0.0) / uSfGlowMist.z);
          float sfGChord = min(2.0 * sfGWide / sqrt(sfGDen), uSfGlowLight[i].w - uSfGlowAlong[i].w);
          sfGSum += uSfGlowLight[i].rgb * (sfGDens * sfGChord * sfGWide * sfGWide / sfGW2 * exp(-dot(sfGC, sfGC) / sfGW2));
        }
      }
    }
    reflectedLight.indirectSpecular += sfGSum * (sfGMirror * sfGOn);
  }
}
#endif
`;
/** The lines of the shader that lay the mirrored glow, for the tests. */
export const glowLines: string = GLOW;
export const glowParsLines: string = glowPars(true);

// What a wet surface mirrors of the sun (`surfaces.wetSunMirror01`): three.js adds up what every light that falls
// straight on a surface is mirrored by; here the part the sun (the lights of one direction) adds is kept apart and,
// where the surface is wet and glossy, taken at that share. The lines are laid only where the share is not 1: at 1
// the shader is the one that stood before the key.
export const SUN_MIRROR_FROM = '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )';
export const SUN_MIRROR_TO = '#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )';
/** The chunk of three.js that adds the lights up, with the sun's mirrored part taken at the wet share; a loud failure where the chunk has not the two lines it is cut at. */
export function sunMirrorChunk(chunk: string = THREE.ShaderChunk.lights_fragment_begin): string {
  if (chunk.split(SUN_MIRROR_FROM).length !== 2 || chunk.split(SUN_MIRROR_TO).length !== 2 || chunk.indexOf(SUN_MIRROR_FROM) > chunk.indexOf(SUN_MIRROR_TO)) {
    throw new Error('The chunk `lights_fragment_begin` of three.js has not the two lines between which the sun is added: `surfaces.wetSunMirror01` of the look file cannot be laid.');
  }
  return chunk
    .replace(SUN_MIRROR_FROM, `vec3 sfMirroredBeforeSun = reflectedLight.directSpecular;\n${SUN_MIRROR_FROM}`)
    .replace(SUN_MIRROR_TO, `reflectedLight.directSpecular = sfMirroredBeforeSun + (reflectedLight.directSpecular - sfMirroredBeforeSun) * mix(1.0, uSfWetSun, sfWetGloss);\n${SUN_MIRROR_TO}`);
}
/** What a surface mirrors of the sun, as a share of what it mirrored before: 1 where it is dry, `share01` where it is wet and glossy all through (the shader's own line). */
export function wetSunMirror(wetGloss01: number, share01: number): number {
  return 1 + (share01 - 1) * wetGloss01;
}

/**
 * Where the grain of a surface runs: along an attribute of the mesh in the world's space (`aLookGrain`), along the
 * maker's own direction a point in the mesh's space (`along`, the attribute ALONG_ATTRIBUTE), along its tangents, or up;
 * or, for running water, by the maker's own two flow coordinates of each point (`flow`, the attribute FLOW_ATTRIBUTE).
 */
export type GrainFrom = 'attribute' | 'along' | 'tangent' | 'up' | 'flow';

const SURFACE_PARS = /* glsl */ `
varying vec3 vLookWorld;
#ifdef LOOK_TONE
  varying float vLookTone;
#endif
#ifdef LOOK_THIN
  varying float vLookThin;
#endif
#ifdef LOOK_COAT
  varying float vLookCoat;
#endif
#ifdef LOOK_OWN_SPACE
  varying vec3 vLookOwn;
#endif
varying vec3 vLookGrain;
#ifdef LOOK_FLOW
  varying vec2 vLookFlow;
#endif
uniform float uLookWaterY;
uniform float uLookSee;
uniform float uLookOn;
uniform float uLookPlain;
uniform float uSfOn;
uniform vec3 uSfSeed;
uniform vec3 uSfColour;
uniform vec3 uSfDark;
uniform vec4 uSfGrain;
uniform vec4 uSfMore;
uniform vec3 uSfMoss;
uniform vec4 uSfLichen;
uniform vec4 uSfSheet;
uniform vec4 uSfPatch;
uniform vec4 uSfMossWhere;
uniform vec3 uSfMossEdge;
uniform vec4 uSfWet;
uniform vec4 uSfTone;
uniform vec4 uSfCourse;
uniform vec4 uSfWear;
uniform vec2 uSfStain;
uniform vec3 uSfPit;
uniform vec3 uSfRun;
uniform vec2 uSfCluster;
uniform vec2 uSfLichenOwn;
uniform float uSfWetOwn;
uniform float uSfWetSun;
uniform float uSfSeeBend;
uniform vec3 uSfSeeHue;
uniform float uSfFace;
uniform vec3 uSfSecondTint;
#ifdef LOOK_TINT
  varying float vLookTint;
#endif
#ifdef LOOK_FIELD
  varying float vLookField;
  uniform sampler2D uSfSecondMap;
  uniform sampler2D uSfSecondNormal;
  uniform sampler2D uSfSecondHeight;
  uniform vec3 uSfSecondHas;
#endif
uniform vec4 uSfRim;
uniform float uSfLampThrough;
uniform vec2 uSfCoat;
uniform float uSfCoatMirror;
uniform vec3 uSfHollow;
uniform float uSfRimCone;
uniform float uSfRimConeCoated;
float sfHash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float sfNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(sfHash(i), sfHash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(sfHash(i + vec3(0.0, 1.0, 0.0)), sfHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(sfHash(i + vec3(0.0, 0.0, 1.0)), sfHash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(sfHash(i + vec3(0.0, 1.0, 1.0)), sfHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z);
}
float sfFbm(vec3 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * sfNoise(p);
    p = p * 2.03 + vec3(11.3, 5.1, 7.7);
    a *= 0.5;
  }
  return s / 0.9375;
}
vec3 sfBump(vec3 surfPos, vec3 surfNorm, vec2 dHdxy) {
  vec3 sx = dFdx(surfPos);
  vec3 sy = dFdy(surfPos);
  vec3 r1 = cross(sy, surfNorm);
  vec3 r2 = cross(surfNorm, sx);
  float det = dot(sx, r1);
  vec3 grad = sign(det) * (dHdxy.x * r1 + dHdxy.y * r2);
  return normalize(abs(det) * surfNorm - grad);
}
`;

// After the normal of the fragment is known: the colour, the roughness and the small relief of the surface.
const SURFACE_BODY = /* glsl */ `
// How far the surface is wet and glossy here, 0 to 1: 0 where the surface is not drawn.
float sfWetGloss = 0.0;
// How open the skin is here, 1 open, 0 deep in a hollow (the blue of the model's own mask): 1 where the surface is not drawn.
float sfOpen = 1.0;
#if defined( LOOK_GLOW )
// How far water stands on the wet face here, as the mirror of the glow takes it: whole in a patch, the damp share between.
float sfWetStand = 1.0;
#endif
if (uSfOn > 0.5 && uLookPlain < 0.5) {
  // The place in the world itself: in the water's mirror the world is drawn turned over, and the grain must not turn with it.
  vec3 sfP = vLookWorld;
  #ifdef LOOK_FIELD
    // The maker's field, one number a point of the mesh (fieldOf): 0 the first set of the surface's sheets, 1 the second,
    // each kind of sheet (colour, normal, height) by itself and only where the second set has it.
    vec3 sfSecond = clamp(vLookField, 0.0, 1.0) * uSfSecondHas;
    #ifdef USE_NORMALMAP_TANGENTSPACE
      vec3 sfSecondN = texture2D(uSfSecondNormal, vNormalMapUv).xyz * 2.0 - 1.0;
      sfSecondN.xy *= normalScale;
      normal = normalize(mix(normal, normalize(tbn * sfSecondN), sfSecond.y));
    #endif
  #endif
  vec3 sfN = inverseTransformDirection(normal, viewMatrix);
  if (uLookOn < 0.5) { sfP.y = 2.0 * uLookWaterY - sfP.y; sfN.y = -sfN.y; }
  float sfOverWater = sfP.y - uLookWaterY;
  #ifdef LOOK_OWN_SPACE
    // A shape that moves (a hand, a tool, a creature) carries its grain with it: the grain is laid by the place in the
    // shape's own space at rest, never by where the shape happens to be in the world.
    sfP = vLookOwn;
  #endif
  #ifdef USE_COLOR
    vec3 sfMask = vColor.rgb;
  #else
    vec3 sfMask = vec3(0.0, 0.0, 1.0);
  #endif
  // The place the courses of a wall are laid by: the world's own, before the surface's seed slides the grain.
  vec3 sfC = sfP;
  sfP += uSfSeed;
  vec3 sfG = normalize(vLookGrain);
  float sfAlong = dot(sfP, sfG);
  vec3 sfAcross = sfP - sfG * sfAlong;
  // The seams between planks, and each plank a little its own.
  float sfPlank = 0.5;
  float sfSeam = 0.0;
  // Each plank's grain is slid along it by its own length; a surface without planks is slid by none, or its grain
  // would swirl wherever the direction of the grain turns over a shape (a head's unwrap, a trunk's round).
  float sfSlide = 0.0;
  vec3 sfS = cross(sfG, sfN);
  float sfSl = length(sfS);
  if (uSfMore.x > 0.0 && sfSl > uSfTone.w) {
    float s = dot(sfP, sfS / sfSl) / uSfMore.x;
    sfPlank = sfHash(vec3(floor(s), 3.0, 9.0));
    sfSlide = sfPlank * 37.0;
    float f = fract(s);
    sfSeam = 1.0 - smoothstep(0.0, uSfTone.z, min(f, 1.0 - f));
  }
  // How wide a pixel is on the surface, in metres.
  float sfWide = length(fwidth(vLookWorld));
  // The courses of a wall of blocks (surfaces.coursesByName; courseJointAt is the same in numbers): beds at even heights
  // of the world, and upright joints at even places along the world's x and z, each course slid by a share of its own.
  // The joints are laid by the place alone. The normal only says which joints a face can show (a face turned to x shows
  // those across z; a face that looks up or down shows none), so over carved stone, where the normal turns from pixel
  // to pixel, a joint may fade but never moves: no swirl (the plank's seam above is laid across the normal and swirled there).
  float sfJoint = 0.0;
  float sfWorn = 0.0;
  float sfStained = 0.0;
  if (uSfCourse.x > 0.0) {
    float sfCy = sfC.y / uSfCourse.x;
    float sfRow = floor(sfCy);
    vec2 sfCu = sfC.zx / uSfCourse.y + sfHash(vec3(sfRow, 5.0, 2.0));
    float sfBed = min(fract(sfCy), 1.0 - fract(sfCy)) * uSfCourse.x;
    vec2 sfUp = min(fract(sfCu), 1.0 - fract(sfCu)) * uSfCourse.y;
    vec2 sfTurned = smoothstep(0.55, 0.8, abs(sfN.xz));
    float sfUpright = 1.0 - smoothstep(0.5, 0.8, abs(sfN.y));
    vec2 sfUpJoint = (1.0 - smoothstep(0.0, uSfCourse.z, sfUp)) * sfTurned;
    sfJoint = max(1.0 - smoothstep(0.0, uSfCourse.z, sfBed), max(sfUpJoint.x, sfUpJoint.y)) * sfUpright * (1.0 - smoothstep(0.5, 2.0, sfWide / uSfCourse.z));
    sfSeam = sfJoint;
    sfPlank = sfHash(vec3(sfRow, abs(sfN.x) >= abs(sfN.z) ? floor(sfCu.x) : floor(sfCu.y), 7.0));
    // The block's own face (courseWearAt is the same in numbers): worn round toward the joints it shows, and stained
    // by what runs down the wall: streaks far longer down than across, laid by the world's place as the joints are.
    float sfToJoint = min(sfBed, min(mix(uSfCourse.y, sfUp.x, sfTurned.x), mix(uSfCourse.y, sfUp.y, sfTurned.y)));
    sfWorn = (1.0 - smoothstep(0.0, uSfWear.x, sfToJoint)) * sfUpright * (1.0 - smoothstep(0.5, 2.0, sfWide / uSfWear.x));
  }
  // The stains stand outside the courses' own lines: a shape whose file carries laid stones of its own (the maker's
  // tone a point) has no drawn course (drawnCourseM), and what runs down its wall still runs.
  if (uSfWear.w > 0.0) {
    sfStained = uSfWear.w * smoothstep(0.42, 0.58, sfFbm(vec3(sfC.x / uSfStain.x, sfC.y / uSfStain.y, sfC.z / uSfStain.x) + 11.0)) * (1.0 - smoothstep(0.5, 0.8, abs(sfN.y))) * (1.0 - smoothstep(0.5, 2.0, sfWide / uSfStain.x));
  }
  // Pits and pocks in a stone's face (surfaces.pitsByName; pitAt is the same in numbers): two noises of the world's
  // place, the second finer, over an edge; they let go before a pixel is as wide as the finer noise's step (0.37 of
  // the field), so that no speck flickers far off.
  float sfPit = 0.0;
  if (uSfPit.x > 0.0 || uSfPit.z > 0.0) {
    sfPit = smoothstep(0.6, 0.72, 0.65 * sfNoise(sfC / uSfPit.y + 53.0) + 0.35 * sfNoise(sfC / (uSfPit.y * 0.37) + 19.0)) * (1.0 - sfJoint) * (1.0 - smoothstep(0.12, 0.6, sfWide / uSfPit.y));
  }
  // Moss runs down a wall where water seeps (surfaces.mossRunsByName; mossRunAt is the same in numbers): streaks far
  // longer down than across, laid by the world's place as the stains are, on upright faces alone; they let go before
  // a pixel is as wide as a run.
  float sfRun = 0.0;
  if (uSfRun.x > 0.0) {
    sfRun = smoothstep(0.5, 0.62, sfFbm(vec3(sfC.x / uSfRun.y, sfC.y / uSfRun.z, sfC.z / uSfRun.y) + 67.0)) * (1.0 - smoothstep(0.5, 0.8, abs(sfN.y))) * (1.0 - smoothstep(0.5, 2.0, sfWide / uSfRun.y));
  }
  vec3 sfGp = sfAcross / uSfGrain.y + sfG * (sfAlong / uSfGrain.x + sfSlide);
  #ifdef LOOK_FLOW
    // Running water: the grain's long way is the maker's own way down the fall (the flow's second number, metres from
    // the lip along the fall's own arc), and its narrow way is the place on the ground plan of the world (x and z), so that a face
    // of the water turned any way has a number that runs across it: the streaks run down the fall over every fold and
    // side of it and never lie across it (see flowGrainPlace). The flow's first number (across the fall) is not asked:
    // on a face turned to it, it is one number, and the grain there lay in bands across the fall.
    sfGp = vec3(sfP.x / uSfGrain.y, vLookFlow.y / uSfGrain.x, sfP.z / uSfGrain.y);
  #endif
  float sfFar = smoothstep(0.25, 1.5, sfWide / uSfGrain.y);
  float sfN1 = mix(sfFbm(sfGp), 0.5, sfFar);
  float sfFurrow = mix(smoothstep(0.0, uSfTone.x, abs(2.0 * sfFbm(sfGp * 0.5 + 3.7) - 1.0)) * (0.7 + 0.3 * sfN1), 0.7, sfFar);
  float sfH = mix(sfN1, sfFurrow, uSfGrain.z);
  float sfFine = mix(sfNoise(sfP / uSfPatch.w), 0.5, smoothstep(0.35, 1.5, sfWide / uSfPatch.w));
  vec3 sfAlbedo = mix(uSfDark, uSfColour, clamp(sfH * (0.75 + 0.5 * sfFine), 0.0, 1.0)) * (1.0 + uSfTone.y * (sfPlank - 0.5));
  sfAlbedo = mix(sfAlbedo, uSfDark * 0.5, sfSeam);
  #ifdef USE_BUMPMAP
    // A height sheet of the maker's (./maps.ts): dark in its furrows, the surface's own colour on its ridges, in place of the made grain.
    sfH = texture2D(bumpMap, vBumpMapUv).r;
    // The sheet's face (height 1) takes the share of the surface's colour that the made grain has in the mean (uSfFace,
    // faceShareOf below): a surface keeps the colour it has without a sheet. From there a hollow falls to the dark colour,
    // darker deep in it than the height alone says, and each stretch of the surface a little its own.
    sfAlbedo = mix(uSfDark, uSfColour, uSfFace * sfH * sfH) * (1.0 + uSfTone.y * (sfFbm(sfP / uSfPatch.x + 5.0) - 0.5));
    sfSeam = 0.0;
  #endif
  #if defined(LOOK_FIELD) && defined(USE_BUMPMAP)
    // The second set's height where the field says so: the same two lines as the first set's.
    float sfSecondH = texture2D(uSfSecondHeight, vBumpMapUv).r;
    sfAlbedo = mix(sfAlbedo, mix(uSfDark, uSfColour, uSfFace * sfSecondH * sfSecondH) * (1.0 + uSfTone.y * (sfFbm(sfP / uSfPatch.x + 5.0) - 0.5)), sfSecond.z);
    sfH = mix(sfH, sfSecondH, sfSecond.z);
  #endif
  #ifdef USE_MAP
    // A colour sheet of the maker's: the surface's own colour is the sheet's, and so are its seams.
    sfAlbedo = texture2D(map, vMapUv).rgb * uSfSheet.rgb;
    sfSeam = 0.0;
  #endif
  #if defined(LOOK_FIELD) && defined(USE_MAP)
    // The second set's colour where the field says so, under the same tint of the look (fieldOf below is the same line).
    sfAlbedo = mix(sfAlbedo, texture2D(uSfSecondMap, vMapUv).rgb * uSfSheet.rgb, sfSecond.x);
  #endif
  #ifdef LOOK_TONE
    // The maker's tone, one number a point of the mesh (toneOf): onto the surface's own colour, before lichen, moss and wet.
    sfAlbedo *= vLookTone;
  #endif
  #if defined(LOOK_FLOW) && defined(LOOK_TINT)
    vec3 sfBare = sfAlbedo;
  #endif
  #ifdef LOOK_TINT
    // The maker's tint, one number a point of the mesh (tintOf): 0 the surface's own colour, 1 that colour times the surface's second tint.
    sfAlbedo *= mix(vec3(1.0), uSfSecondTint, clamp(vLookTint, 0.0, 1.0));
  #endif
  #if defined(LOOK_FLOW) && defined(LOOK_TINT)
    // Running water: its foam rides the crests of the streaks, torn along the flow. In the furrows between them the
    // water's own colour shows again, by the share the furrows have in the grain (tornTintShare).
    sfAlbedo = mix(sfAlbedo, sfBare, clamp(vLookTint, 0.0, 1.0) * (1.0 - sfFurrow) * uSfGrain.z);
  #endif
  // A block of a wall is darker toward its worn edge and under its stains (surfaces.coursesByName); lichen and moss lie over both.
  sfAlbedo *= (1.0 - uSfWear.z * sfWorn) * (1.0 - sfStained);
  // A pit is darker than the face it lies in: the light does not reach its floor.
  sfAlbedo *= 1.0 - uSfPit.x * sfPit;
  float sfRough = uSfMore.w;
  // Lichen: pale specks on what has stood long in the air. Where a pixel is wider than a speck the specks go to their mean:
  // the share of the surface they cover, so that a stone keeps its pale tone far off.
  // It gathers: a second, wider field moves the specks' own, so that they stand as blotches in a few stretches and
  // leave most of the surface bare (the field takes away more than it gives), and the pale tone far off goes with the same field.
  float sfGather = uSfCluster.y * (2.0 * sfFbm(sfP / uSfCluster.x + 43.0) - 1.35);
  // More of it on this surface than on others, and more where a face looks up (lichenLift below is the same line).
  sfGather += uSfLichenOwn.x + uSfLichenOwn.y * max(sfN.y, 0.0);
  float sfLichen = mix(smoothstep(0.6, 0.7, sfFbm(sfP / uSfPatch.z + 17.0) + sfGather), uSfLichen.w * clamp(1.0 + 4.0 * sfGather, 0.0, 2.0), smoothstep(0.1, 0.6, sfWide / uSfPatch.z)) * uSfMore.z;
  sfAlbedo = mix(sfAlbedo, uSfLichen.rgb * (0.7 + 0.6 * sfFine), sfLichen);
  // Moss: where a face looks up, near the water, and where the model's own mask (red) says so.
  float sfLow = 1.0 - smoothstep(0.0, uSfMossWhere.z, sfOverWater);
  // Its edge is soft and broken by the fine grain, and the fine grain thins it, so the skin under it shows through (T-G).
  float sfField = sfFbm(sfP / uSfPatch.x + 31.0) + uSfMossWhere.x * sfN.y + uSfMossWhere.y * sfLow + uSfPatch.y * sfMask.r + uSfMore.y - 1.0 + uSfMossEdge.y * (sfFine - 0.5);
  // Moss gathers in the joints of a wall of blocks (surfaces.coursesByName, jointMoss).
  sfField += uSfCourse.w * sfJoint;
  // And it runs down the wall in streaks (surfaces.mossRunsByName).
  sfField += uSfRun.x * sfRun;
  float sfMoss = smoothstep(uSfMossWhere.w, uSfMossWhere.w + uSfMossEdge.x, sfField) * (1.0 - uSfMossEdge.z * (1.0 - sfFine)) * step(0.001, uSfMore.y + sfMask.r);
  sfAlbedo = mix(sfAlbedo, uSfMoss * (0.45 + 1.1 * sfFine * sfN1), sfMoss);
  sfRough = mix(sfRough, 1.0, sfMoss);
  sfH = mix(sfH, 0.6 + 0.4 * sfFine, sfMoss);
  // Wet: the dark band at the water line, and where the model's own mask (green) says so.
  float sfWet = clamp(1.0 - smoothstep(0.0, uSfWet.x, sfOverWater) + sfMask.g, 0.0, 1.0);
//@FLOOR_WET@
  sfAlbedo *= (1.0 - uSfWet.y * sfWet) * mix(uSfWet.w, 1.0, sfMask.b);
  sfOpen = clamp(sfMask.b, 0.0, 1.0);
  // The wet's gloss, as far as this surface takes it: a pitted stone stays matte under a run of water, a plank shines (wetRoughness below is the same line).
  sfRough = mix(sfRough, uSfWet.z, sfWet * (1.0 - sfMoss) * uSfWetOwn);
  sfWetGloss = sfWet * (1.0 - sfMoss) * uSfWetOwn;
//@WET_LINE@
  #if defined( LOOK_GLOW )
    // Water stands in patches on a wet face and the stone between them is only damp (wetStandAt below is the same line).
    sfWetStand = mix(uSfGlowPatch.y, 1.0, smoothstep(0.42, 0.58, sfFbm(sfP / uSfGlowPatch.x + 71.0)));
  #endif
  // The small relief: the height, bent into the normal, and let go where a pixel is wider than the grain.
  float sfHm = sfH * uSfGrain.w * (1.0 - smoothstep(0.04, 0.3, sfWide / uSfGrain.y)) * (1.0 - sfSeam) - sfSeam * uSfGrain.w;
  // The block's edge falls away round toward the joint, by the row's depth.
  sfHm -= uSfWear.y * sfWorn * sfWorn;
  // A pit lies under the face by the row's depth.
  sfHm -= uSfPit.z * sfPit;
  #if defined(USE_NORMALMAP) || defined(USE_BUMPMAP)
    // The maker's sheet has bent the normal already: the look's own made relief stays out, but for the moss that lies over it.
    sfHm *= sfMoss;
  #endif
  normal = sfBump(-vViewPosition, normal, vec2(dFdx(sfHm), dFdy(sfHm)));
  diffuseColor.rgb = sfAlbedo;
  roughnessFactor = sfRough;
}
#ifdef USE_COLOR
else {
  // A model's vertex colour is the look's masks, never a colour: where the surface is not drawn (the light view,
  // a stand-in's grey) the one colour of the material stands, untinted by them.
  diffuseColor.rgb = diffuse;
}
#endif
`;

// A thin surface (a leaf, a web) lets through a share of the light that falls on its far face: the sun where no shadow
// lies on it, the cone of each opening of the inside, and the soft light of what stands around. Nothing is added that no light gives.
const THROUGH = /* glsl */ `
if (uSfOn > 0.5 && uLookPlain < 0.5 && uSfSheet.w > 0.0) {
  vec3 sfBack = -geometryNormal;
  #if NUM_DIR_LIGHTS > 0
    float sfLit = max(dot(sfBack, directionalLights[0].direction), 0.0);
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      if (receiveShadow) sfLit *= getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]);
    #endif
    reflectedLight.directDiffuse += uSfSheet.w * sfLit * directionalLights[0].color * BRDF_Lambert(material.diffuseColor);
  #endif
  #if NUM_SPOT_LIGHTS > 0
    // Inside, the light of an opening falls as a cone: a thin sheet between the cone and the eye lets its share through too.
    IncidentLight sfCone;
    for (int sfI = 0; sfI < NUM_SPOT_LIGHTS; sfI++) {
      getSpotLightInfo(spotLights[sfI], geometryPosition, sfCone);
      if (sfCone.visible) reflectedLight.directDiffuse += uSfSheet.w * max(dot(sfBack, sfCone.direction), 0.0) * sfCone.color * BRDF_Lambert(material.diffuseColor);
    }
  #endif
  #if defined(USE_ENVMAP) && defined(STANDARD)
    reflectedLight.indirectDiffuse += uSfSheet.w * getIBLIrradiance(sfBack) * RECIPROCAL_PI * material.diffuseColor;
  #endif
}
`;

/** The lines of the shader that let light through a thin sheet: the sun, the cones of the inside's openings, and what stands around. */
export const throughLines: string = THROUGH;

// The carried light through the thin parts of a surface (the walker's skin at a finger's edge and at the web of the
// thumb): a share of each point light's light on the far face comes through, in the surface's own colour. The share is
// the look file's number by the surface's name (`surfaces.lanternThroughByName`), times how thin the shape is at the
// point where the mesh's file says so (THIN_ATTRIBUTE: 1 thin, 0 thick); a mesh whose file has no such value lets the
// share through its whole far face. A surface without a row lets none through. The light keeps its own fall with distance and its least distance: the drawer's own lines read it.
const LAMP_THROUGH = /* glsl */ `
#if NUM_POINT_LIGHTS > 0
if (uSfOn > 0.5 && uLookPlain < 0.5 && uSfLampThrough > 0.0) {
  float sfThin = 1.0;
  #ifdef LOOK_THIN
    sfThin = clamp(vLookThin, 0.0, 1.0);
  #endif
  IncidentLight sfLamp;
  for (int sfJ = 0; sfJ < NUM_POINT_LIGHTS; sfJ++) {
    getPointLightInfo(pointLights[sfJ], geometryPosition, sfLamp);
    if (sfLamp.visible) reflectedLight.directDiffuse += sfThin * uSfLampThrough * max(dot(-geometryNormal, sfLamp.direction), 0.0) * sfLamp.color * BRDF_Lambert(material.diffuseColor);
  }
}
#endif
`;

/** The lines of the shader that let the carried light through the thin parts of a surface. */
export const lampThroughLines: string = LAMP_THROUGH;

// The light a surface sends back toward a point light (an eye at night in a lantern's light): of each point light
// that lights the point, its light times the surface's number comes back along the light's own way, in the surface's colour for it, strongest
// where the eye that sees stands on the line from the light to the surface and going out by a power as it leaves that
// line; a face turned from the light sends none. It is light the surface is given, never light of its own: with no
// point light, or one that does not reach, nothing is drawn. The numbers are the surface's own keys of the look file
// (`lanternBack`, `lanternBackSharp`, `lanternBackColour` under surfaces.byName); the lines, their two uniforms and
// their word in the program's key are laid only for a surface that holds the keys with a number over 0, so a look
// without them draws letter for letter as before.
const LAMP_BACK_PARS = /* glsl */ `uniform vec4 uSfLampBack;
uniform float uSfLampBackSharp;
`;
const LAMP_BACK = /* glsl */ `
#if NUM_POINT_LIGHTS > 0
if (uSfOn > 0.5 && uLookPlain < 0.5) {
  IncidentLight sfBack;
  for (int sfB = 0; sfB < NUM_POINT_LIGHTS; sfB++) {
    getPointLightInfo(pointLights[sfB], geometryPosition, sfBack);
    if (sfBack.visible) reflectedLight.directSpecular += uSfLampBack.rgb * (uSfLampBack.a * pow(max(dot(sfBack.direction, geometryViewDir), 0.0), uSfLampBackSharp) * max(dot(geometryNormal, sfBack.direction), 0.0)) * sfBack.color;
  }
}
#endif
`;

/** The lines of the shader that send a point light's light back toward it, and the uniforms they read. */
export const lampBackLines: { pars: string; light: string } = { pars: LAMP_BACK_PARS, light: LAMP_BACK };

/** What a surface sends back toward a point light: how many times the light, its sharpness and its colour by the look file's row for its name; null where the row leaves the keys out or the number is 0. */
export const lampBackOf = (look: LookNumbers, name: string | null): { back: number; sharp: number; colour: readonly [number, number, number] } | null => {
  const row = name !== null && Object.hasOwn(look.surfaces.byName, name) ? look.surfaces.byName[name] : null;
  return row && row.lanternBack !== undefined && row.lanternBack > 0 && row.lanternBackSharp !== undefined && row.lanternBackColour !== undefined ? { back: row.lanternBack, sharp: row.lanternBackSharp, colour: row.lanternBackColour } : null;
};

/**
 * How many times a point light's light comes back from a surface with the keys, as the lines above count it: the
 * surface's number, times the cosine between the way to the light and the way to the eye to the power of the
 * sharpness, times the cosine between the face and the way to the light (each 0 where it would be under 0).
 */
export function lampBackShare(back: number, sharp: number, cosLightEye: number, cosFaceLight: number): number {
  return back * Math.max(cosLightEye, 0) ** sharp * Math.max(cosFaceLight, 0);
}

// The wet line where a surface crosses the swamp's water (`wetLine01`, `wetLineM`, `wetLineColour` under
// surfaces.byName): within the line's half height of the water the surface's colour goes to the line's colour by
// the share, fully at the water and not at all at the half height, and the surface is as glossy there as the wet is.
// It is lit as the surface is lit and gives no light of its own. The water's height is the one the wet band reads
// (uLookWaterY). Laid only for a surface that holds the keys with a share over 0.
const WET_LINE_PARS = /* glsl */ `uniform vec4 uSfWetLine;
uniform float uSfWetLineM;
`;
const WET_LINE = /* glsl */ `  {
    float sfLine = uSfWetLine.a * (1.0 - smoothstep(0.0, uSfWetLineM, abs(sfOverWater)));
    sfAlbedo = mix(sfAlbedo, uSfWetLine.rgb, sfLine);
    sfRough = mix(sfRough, uSfWet.z, sfLine);
    sfWetGloss = max(sfWetGloss, sfLine);
  }
`;
const WET_LINE_PLACE = '//@WET_LINE@\n';

/** The lines of the shader that draw the wet line at the water on a surface with the keys, and the uniforms they read. */
export const wetLineLines: { pars: string; body: string } = { pars: WET_LINE_PARS, body: WET_LINE };

/** A surface's wet line by the look file's row for its name: its share, its half height in metres and its colour; null where the row leaves the keys out or the share is 0. */
export const wetLineOf = (look: LookNumbers, name: string | null): { line01: number; halfM: number; colour: readonly [number, number, number] } | null => {
  const row = name !== null && Object.hasOwn(look.surfaces.byName, name) ? look.surfaces.byName[name] : null;
  return row && row.wetLine01 !== undefined && row.wetLine01 > 0 && row.wetLineM !== undefined && row.wetLineColour !== undefined ? { line01: row.wetLine01, halfM: row.wetLineM, colour: row.wetLineColour } : null;
};

/** How far a surface's colour goes to its wet line's colour at a height over the water (under it: a height under 0): the lines' own sum. */
export function wetLineShare(line01: number, halfM: number, overWaterM: number): number {
  const t = Math.min(Math.max(Math.abs(overWaterM) / halfM, 0), 1);
  return line01 * (1 - t * t * (3 - 2 * t));
}

/** The height of a surface's wet band over the water in metres: its own (`wetBandM` under surfaces.byName) where its row has one, and the look's one otherwise. */
export const wetBandOf = (look: LookNumbers, name: string | null): number => {
  const row = name !== null && Object.hasOwn(look.surfaces.byName, name) ? look.surfaces.byName[name] : null;
  return row?.wetBandM ?? look.surfaces.wetBandM;
};

/** The share of the carried light that comes through a surface's thin parts: the look file's row for its name, and none where it has no row. */
export const lampThroughOf = (look: LookNumbers, name: string | null): number => (name !== null && Object.hasOwn(look.surfaces.lanternThroughByName, name) ? look.surfaces.lanternThroughByName[name] : 0);

// A coat of hair over a skin (the spider's): the table `surfaces.coatByName` of the look file gives a surface two
// numbers, and the mesh's file says how long the coat stands at each point (COAT_ATTRIBUTE: 0 none, 1 full length); a
// mesh whose file has no such value wears the coat whole. Soft: the hair hides the skin's own gleam and its fine
// relief, so the roughness goes toward 1 and the bent normal back toward the shape's own, each by `soft01` times the
// coat. It is laid after the surface's body and before the lights. A surface without a row keeps both as they are.
const COAT_SOFT = /* glsl */ `
float sfCoat = 0.0;
if (uSfOn > 0.5 && uLookPlain < 0.5 && (uSfCoat.x > 0.0 || uSfCoat.y > 0.0)) {
  sfCoat = 1.0;
  #ifdef LOOK_COAT
    sfCoat = clamp(vLookCoat, 0.0, 1.0);
  #endif
  roughnessFactor = mix(roughnessFactor, 1.0, sfCoat * uSfCoat.y);
  normal = normalize(mix(normal, nonPerturbedNormal, sfCoat * uSfCoat.y));
}
`;

// The sheen: hairs that stand off a skin are seen from their sides where the skin turns from the eye, and there they
// send more of the light that falls on them toward the eye. So the light that the lights have laid on the surface, the
// direct and the soft alike, is multiplied by 1 + coat x sheen x (1 - cosine between normal and eye) ^ power; the
// power is the rim's own (`surfaces.rimPower`). It makes no light of its own: where none falls, none is added.
// coatSheen below is the same line.
const COAT_SHEEN = /* glsl */ `
if (sfCoat > 0.0 && uSfCoat.x > 0.0) {
  float sfSheen = 1.0 + sfCoat * uSfCoat.x * pow(1.0 - clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0), uSfRim.y);
  reflectedLight.directDiffuse *= sfSheen;
  reflectedLight.indirectDiffuse *= sfSheen;
}
`;

// The mirrored light under a coat: the drawer's standard surface mirrors a share of every light toward the eye, and at
// a grazing eye that share grows toward the whole of the light whatever the surface's colour and however rough it is.
// A skin does that; a coat of hair over it does not: the hairs break the mirror up. So where the coat stands, the
// mirrored light the lights have laid, the direct and the soft alike, is multiplied by 1 - coat x (1 - mirror01):
// `mirror01` is the row's number in `surfaces.coatMirrorByName`. Where the coat is short more is left, and where none
// stands (a fang, an eye) all of it. It is laid after the sheen and after the rim, which is light the surface scatters
// and so is left whole by these lines. coatMirror below is the same line.
const COAT_MIRROR = /* glsl */ `
if (sfCoat > 0.0 && uSfCoatMirror < 1.0) {
  float sfMirror = 1.0 - sfCoat * (1.0 - uSfCoatMirror);
  reflectedLight.directSpecular *= sfMirror;
  reflectedLight.indirectSpecular *= sfMirror;
}
`;

/** The lines of the shader that take the mirrored light away under a coat of hair, after the lights, the sheen and the rim. */
export const coatMirrorLines: string = COAT_MIRROR;

/** The lines of the shader that draw a coat of hair: the soft part before the lights, the sheen after them. */
export const coatLines: { readonly soft: string; readonly sheen: string } = { soft: COAT_SOFT, sheen: COAT_SHEEN };

/** The coat's two numbers for a surface: the look file's row for its name (`surfaces.coatByName`), and null where it has no row. */
export const coatOf = (look: LookNumbers, name: string | null): { sheen: number; soft01: number } | null => (name !== null && Object.hasOwn(look.surfaces.coatByName, name) ? look.surfaces.coatByName[name] : null);

/** What is left of a coated surface's mirrored light: the look file's row for its name (`surfaces.coatMirrorByName`), and null where it has no row. */
export const coatMirrorOf = (look: LookNumbers, name: string | null): { mirror01: number } | null => (name !== null && Object.hasOwn(look.surfaces.coatMirrorByName, name) ? look.surfaces.coatMirrorByName[name] : null);

/**
 * What the mirrored light on a point is multiplied by under a coat of hair: the shader's own line in numbers. `coat`
 * is how long the coat stands there (0 none, 1 its full length), `mirror01` the row's number.
 */
export function coatMirror(coat: number, mirror01: number): number {
  return 1 - Math.min(Math.max(coat, 0), 1) * (1 - mirror01);
}

/**
 * The height of the courses drawn on a surface of a shape, in metres; 0 draws none. A shape whose file carries laid
 * stones of its own (`laid`: the maker's tone a point, the attribute `_TONE`) gets none: its joints are the maker's,
 * and drawn ones over them read as new brick (the walk builder's ask 9; the deputy's note n3050, Dec 7, 2026). The
 * stains that run down the wall stay on it: they stand outside the courses' lines in the shader.
 */
export const drawnCourseM = (look: LookNumbers, name: string | null, laid: boolean): number => (laid ? 0 : (coursesOf(look, name)?.courseM ?? 0));

/** The pits in a stone's face for a surface: the look file's row for its name (`surfaces.pitsByName`), and null where it has no row. */
export const pitsOf = (look: LookNumbers, name: string | null): { pit01: number; pitM: number; pitDeepM: number } | null => (name !== null && Object.hasOwn(look.surfaces.pitsByName, name) ? look.surfaces.pitsByName[name] : null);

/**
 * How far a place of a stone's face lies in a pit, 0 (the face) to 1 (a pit's middle): the shader's own lines in
 * numbers, for a pixel far narrower than the pits' field and a place away from a joint. `pitM` is the size of that field.
 */
export function pitAt(place: readonly [number, number, number], pitM: number): number {
  const wide = grainNoise(place[0] / pitM + 53, place[1] / pitM + 53, place[2] / pitM + 53);
  const fine = grainNoise(place[0] / (pitM * 0.37) + 19, place[1] / (pitM * 0.37) + 19, place[2] / (pitM * 0.37) + 19);
  const t = clamp01((0.65 * wide + 0.35 * fine - 0.6) / (0.72 - 0.6));
  return t * t * (3 - 2 * t);
}

/** The moss that runs down a wall for a surface: the look file's row for its name (`surfaces.mossRunsByName`), and null where it has no row. */
export const mossRunsOf = (look: LookNumbers, name: string | null): { run01: number; runAcrossM: number; runDownM: number } | null => (name !== null && Object.hasOwn(look.surfaces.mossRunsByName, name) ? look.surfaces.mossRunsByName[name] : null);

/**
 * How far a place of an upright wall lies in a run of moss, 0 (none) to 1 (a run's middle): the shader's own line in
 * numbers, for a pixel far narrower than a run. `row` holds a run's width and its length down the wall.
 */
export function mossRunAt(place: readonly [number, number, number], row: { runAcrossM: number; runDownM: number }): number {
  const field = grainFbm(place[0] / row.runAcrossM + 67, place[1] / row.runDownM + 67, place[2] / row.runAcrossM + 67);
  const t = clamp01((field - 0.5) / (0.62 - 0.5));
  return t * t * (3 - 2 * t);
}

/** The courses of a wall of blocks for a surface: the look file's row for its name (`surfaces.coursesByName`), and null where it has no row. */
export const coursesOf = (look: LookNumbers, name: string | null): { courseM: number; blockM: number; jointM: number; jointMoss: number; wearM: number; wearDeepM: number; wearDark01: number; stain01: number; stainM: readonly [number, number] } | null => (name !== null && Object.hasOwn(look.surfaces.coursesByName, name) ? look.surfaces.coursesByName[name] : null);

/**
 * The joint between blocks at a place of a wall, 0 (the block's face) to 1 (the middle of a joint): the shader's own
 * lines in numbers, for a pixel far narrower than a joint. `slide01` is the share of a block's length by which the
 * place's course is slid (the shader takes it from its hash of the course's number). The place alone says where a
 * joint lies; the normal only says which joints the face can show: beds and the upright joints across z on a face
 * turned to x, those across x on a face turned to z, none on a face that looks up or down.
 */
export function courseJointAt(place: readonly [number, number, number], normal: readonly [number, number, number], row: { courseM: number; blockM: number; jointM: number }, slide01: number): number {
  const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const fract = (x: number): number => x - Math.floor(x);
  const near = (x: number): number => Math.min(fract(x), 1 - fract(x));
  const bed = near(place[1] / row.courseM) * row.courseM;
  const up = [near(place[2] / row.blockM + slide01) * row.blockM, near(place[0] / row.blockM + slide01) * row.blockM];
  const turned = [step(0.55, 0.8, Math.abs(normal[0])), step(0.55, 0.8, Math.abs(normal[2]))];
  const upright = 1 - step(0.5, 0.8, Math.abs(normal[1]));
  const joint = (d: number): number => 1 - step(0, row.jointM, d);
  return Math.max(joint(bed), joint(up[0]) * turned[0], joint(up[1]) * turned[1]) * upright;
}

/**
 * How far a block's face is worn at a place of a wall, 0 (the face, a wear's reach or more from every joint it shows)
 * to 1 (the middle of a joint): the shader's own lines in numbers, for a pixel far narrower than the wear. The edge is
 * darker by `wearDark01` times this, and falls away by `wearDeepM` times its square.
 */
export function courseWearAt(place: readonly [number, number, number], normal: readonly [number, number, number], row: { courseM: number; blockM: number; wearM: number }, slide01: number): number {
  const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const fract = (x: number): number => x - Math.floor(x);
  const near = (x: number): number => Math.min(fract(x), 1 - fract(x));
  const bed = near(place[1] / row.courseM) * row.courseM;
  const up = [near(place[2] / row.blockM + slide01) * row.blockM, near(place[0] / row.blockM + slide01) * row.blockM];
  const turned = [step(0.55, 0.8, Math.abs(normal[0])), step(0.55, 0.8, Math.abs(normal[2]))];
  const upright = 1 - step(0.5, 0.8, Math.abs(normal[1]));
  const toJoint = Math.min(bed, row.blockM + (up[0] - row.blockM) * turned[0], row.blockM + (up[1] - row.blockM) * turned[1]);
  return (1 - step(0, row.wearM, toJoint)) * upright;
}

/**
 * By how much a coat multiplies the light on a point: `normalToEye` is the cosine between the surface's normal and
 * the way to the eye (0 at the very edge), `coat` how long the coat stands there (0 to 1), `sheen` the row's number,
 * `power` how narrow the sheen is. 1 where there is no coat or the face looks straight at the eye.
 */
export function coatSheen(normalToEye: number, coat: number, sheen: number, power: number): number {
  return 1 + Math.min(Math.max(coat, 0), 1) * sheen * Math.pow(1 - Math.min(Math.max(normalToEye, 0), 1), power);
}

// The rim: where a surface with a fuzz (bark, moss, a vine) is seen against the sun, the sunlight that falls on it
// catches its edge. It is the sun's own light, under the sun's own shadow: where no sun falls there is no rim.
// rimShare below is the same line.
const RIM = /* glsl */ `
if (uSfOn > 0.5 && uLookPlain < 0.5 && uSfRim.x > 0.0) {
  #if NUM_DIR_LIGHTS > 0
    float sfRim = pow(1.0 - clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0), uSfRim.y) * max(-dot(directionalLights[0].direction, geometryViewDir), 0.0) * clamp((dot(geometryNormal, directionalLights[0].direction) + uSfRim.w) / max(uSfRim.w, 0.0001), 0.0, 1.0);
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      // The lit air behind a shape gives its share of the rim in the shade too; the sun's own share goes out there.
      if (receiveShadow) sfRim *= uSfRim.z + (1.0 - uSfRim.z) * getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]);
    #endif
    reflectedLight.directDiffuse += uSfRim.x * sfRim * directionalLights[0].color * BRDF_Lambert(material.diffuseColor);
  #endif
}
`;

// The rim from an inside cone: under a roof no sun falls, and the light of an opening stands in the room as a cone. A
// surface whose row has a share for it (`surfaces.rimConeByName`) catches that light on its edge where the cone's
// light comes from behind the shape, as the rim above catches the sun's: the same narrowness, the same reach round
// the shape, the surface's own colour. The cone's own fall and its own edge hold (the drawer's lines read them); a
// cone throws no shadow in this build, so none is asked. rimShare below is the same line, with the way to the cone
// for the way to the sun; rimConeGain is the number before it. Under a coat (fur) the cone's rim is the hairs': the
// skin they stand on keeps the row's share `coated01` of it where the coat has its full length and the whole where
// none stands (the coat's length by point, as COAT_SOFT above reads it); rimConeCoated below is the same line.
// Deep in a hollow (an eye socket, a mouth, the gap under a root) no light glances off the face toward the eye and
// little of the room's soft light finds its way in: the mask's blue darkens the colour (hollowDarken01, above), and
// by these lines the mirrored light the lights have laid, the direct and the soft alike, keeps only `hollowMirror01`
// of itself there, and the soft light on the colour `hollowSoft01`. An open face (blue 1, or no mask) keeps all of
// both, and so does every face whose blue stands at `hollowDeep01` or over it: a face half in shade is no hollow (at the
// gate the two shares, laid on every blue under 1, took the tiers away from the approved picture: MEASURED 7:46 PM MT,
// Dec 6, 2026). Between 0 and that number the shares ease out. hollowKeep below is the same line.
const HOLLOW = /* glsl */ `
if (sfOpen < uSfHollow.z) {
  float sfHollowOut = smoothstep(0.0, uSfHollow.z, sfOpen);
  float sfHollowMirror = mix(uSfHollow.x, 1.0, sfHollowOut);
  reflectedLight.directSpecular *= sfHollowMirror;
  reflectedLight.indirectSpecular *= sfHollowMirror;
  reflectedLight.indirectDiffuse *= mix(uSfHollow.y, 1.0, sfHollowOut);
}
`;
/** The lines of the shader that shut the glance and the soft light out of a hollow. */
export const hollowLines: string = HOLLOW;

/**
 * What a light on a point is multiplied by in a hollow: the shader's own line in numbers. `open` is the mask's blue
 * there (1 open, 0 deep in a hollow), `keep01` the look file's share (`surfaces.hollowMirror01` for the mirrored
 * light, `surfaces.hollowSoft01` for the soft light), `deep01` the blue from which the face is open
 * (`surfaces.hollowDeep01`).
 */
export function hollowKeep(open: number, keep01: number, deep01: number): number {
  const t = Math.min(Math.max(open / deep01, 0), 1);
  return keep01 + (1 - keep01) * t * t * (3 - 2 * t);
}

const RIM_CONE = /* glsl */ `
if (uSfOn > 0.5 && uLookPlain < 0.5 && uSfRim.x > 0.0 && uSfRimCone > 0.0) {
  #if NUM_SPOT_LIGHTS > 0
    IncidentLight sfRimCone;
    float sfRimEdge = pow(1.0 - clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0), uSfRim.y);
    sfRimEdge *= 1.0 - sfCoat * (1.0 - uSfRimConeCoated);
    for (int sfK = 0; sfK < NUM_SPOT_LIGHTS; sfK++) {
      getSpotLightInfo(spotLights[sfK], geometryPosition, sfRimCone);
      if (sfRimCone.visible) reflectedLight.directDiffuse += uSfRim.x * uSfRimCone * sfRimEdge * max(-dot(sfRimCone.direction, geometryViewDir), 0.0) * clamp((dot(geometryNormal, sfRimCone.direction) + uSfRim.w) / max(uSfRim.w, 0.0001), 0.0, 1.0) * sfRimCone.color * BRDF_Lambert(material.diffuseColor);
    }
  #endif
}
`;

/** The lines of the shader that lay the rim from an inside cone, for the tests. */
export const rimConeLines: string = RIM_CONE;

/** The share of a surface's rim that an inside cone gives: the look file's row for its name (`surfaces.rimConeByName`), and null where it has no row. */
export const rimConeOf = (look: LookNumbers, name: string | null): { cone01: number; coated01: number } | null => (name !== null && Object.hasOwn(look.surfaces.rimConeByName, name) ? look.surfaces.rimConeByName[name] : null);

/** What a cone's light on a surface's edge is multiplied by before rimShare: the rim's gain for the surface (`rimGain` times its `rim01`) times the row's share. */
export const rimConeGain = (rimGain: number, rim01: number, cone01: number): number => rimGain * rim01 * cone01;

/** What is left of a cone's rim on skin under a coat: the whole where no coat stands, the row's share `coated01` where it has its full length (`coat` 0 to 1 by point). */
export function rimConeCoated(coat: number, coated01: number): number {
  return 1 - Math.min(Math.max(coat, 0), 1) * (1 - coated01);
}

/**
 * The share of the sun's light a surface's edge catches when it is seen against the sun. `normalToEye` is the
 * cosine between the surface's normal and the way to the eye (0 at the very edge), `sunBehind` the cosine between
 * the way to the sun and the way the eye looks (1 looking straight at the sun), `normalToSun` the cosine between
 * the normal and the way to the sun, `power` how narrow the rim is. `wrap` is how far round a shape the rim reaches:
 * the sun in haze is a wide lamp, so a face turned a little from the sun still takes it; the rim is whole on a
 * face turned to the sun, falls evenly to none where the cosine is minus `wrap`, and with 0 a face turned from the
 * sun has none at all.
 */
export function rimShare(normalToEye: number, sunBehind: number, normalToSun: number, power: number, wrap: number): number {
  const round = Math.min(1, Math.max(0, (normalToSun + wrap) / Math.max(wrap, 0.0001)));
  return Math.pow(1 - Math.min(1, Math.max(0, normalToEye)), power) * Math.max(sunBehind, 0) * round;
}

/**
 * How much the sight bends where it goes into the water: one over the square of the water's index, and the index is
 * the one that mirrors `water.fresnelFloor01` of the light seen straight down (a surface that mirrors the share F
 * straight down has the index (1 + sqrt F) / (1 - sqrt F)). No number of its own: the mirror and the bend are one fact.
 */
export function sightBendOf(fresnelFloor01: number): number {
  const root = Math.sqrt(Math.min(Math.max(fresnelFloor01, 0), 0.999));
  const index = (1 + root) / (1 - root);
  return 1 / (index * index);
}

/**
 * How steeply the sight runs down under the surface (the sine of its fall there), for a sight that falls by
 * `downSine` over it: at the surface the sight bends toward the plumb line, so a sight that skims the water still
 * dives under it, and the way to a thing a hand's depth down is little longer than that depth.
 */
export function sightDownUnder(downSine: number, bend: number): number {
  const d = Math.min(Math.max(downSine, 0), 1);
  return Math.sqrt(1 - (1 - d * d) * bend);
}

/** The share of its light a thing keeps that stands `depthM` under the surface, seen from over it. */
export function seenUnder(depthM: number, downSine: number, seeIntoM: number, bend: number): number {
  return Math.exp(-Math.max(depthM, 0) / (sightDownUnder(downSine, bend) * seeIntoM));
}

/** The hue the water lays on what is seen through it: the water's own dark colour over its largest share. */
export function waterHue(deep: readonly number[]): [number, number, number] {
  const most = Math.max(deep[0], deep[1], deep[2]);
  if (!(most > 0)) return [1, 1, 1];
  return [deep[0] / most, deep[1] / most, deep[2] / most];
}

/**
 * The stain the water lays on a thing that stands `depthM` under the surface, seen from over it, red, green and
 * blue: the water's hue (`waterHue`) once for each length of water the look file names (`water.seeIntoM`), over
 * the two ways the light goes through the water: down to the thing (its depth) and up to the eye (the bent way,
 * `sightDownUnder`). At the surface it is none; the water's largest share is never stained.
 */
export function stainUnder(depthM: number, downSine: number, seeIntoM: number, bend: number, hue: readonly number[]): [number, number, number] {
  const deep = Math.max(depthM, 0);
  const lengths = (deep + deep / sightDownUnder(downSine, bend)) / seeIntoM;
  return [hue[0] ** lengths, hue[1] ** lengths, hue[2] ** lengths];
}

// What stands in the water is seen a hand's depth into it and no deeper: its light is lost with the length of the
// way under the surface, and that way is the bent one (`sightDownUnder`), not the straight line from the eye.
// And the water stains it (`stainUnder`): a pale plank a hand's depth under tea-brown water is a brown plank.
// Where a room's water lays its own hue and loss on what stands under it, uLookSee is beyond every depth and
// both lines leave the thing as it is.
const SEE_INTO = /* glsl */ `
if (uLookOn > 0.5 && vLookWorld.y < uLookWaterY && cameraPosition.y > uLookWaterY) {
  vec3 lookV = normalize(cameraPosition - vLookWorld);
  float sfDown = clamp(lookV.y, 0.0, 1.0);
  float sfDeep = uLookWaterY - vLookWorld.y;
  float sfWay = sfDeep / sqrt(1.0 - (1.0 - sfDown * sfDown) * uSfSeeBend);
  gl_FragColor.rgb *= exp(-sfWay / uLookSee) * pow(uSfSeeHue, vec3((sfDeep + sfWay) / uLookSee));
}
`;

const colourOf = (t: Triple) => new THREE.Color().setRGB(t[0], t[1], t[2], THREE.LinearSRGBColorSpace);

/**
 * How much of a point is moss: the same two lines as the shader's. `field` is the moss's field there before the
 * fine grain (the wide patches, how far the face looks up, how near the water, the model's mask), `fine` the fine
 * grain (0 to 1; one half far off, where it is filtered away). The edge begins at `edge` and is `soft` wide; the
 * fine grain moves the field by `breakBy` and takes up to `thin` of the moss away, so the skin shows through.
 */
export function mossShare(field: number, fine: number, edge: number, soft: number, breakBy: number, thin: number): number {
  const t = Math.min(1, Math.max(0, (field + breakBy * (fine - 0.5) - edge) / soft));
  return t * t * (3 - 2 * t) * (1 - thin * (1 - fine));
}

/** The offset of the grain in the world, from the seed alone: the same seed, the same grain. */
export function grainOffset(seed: number): Triple {
  const part = (by: number) => ((Math.imul(seed ^ by, 2654435761) >>> 0) % 4096) / 16;
  return [part(0x9e37), part(0x85eb), part(0xc2b2)];
}

/**
 * How much of the rim stands under the sun's shadow. `lit01` is how much of the sun reaches the place (1 in the sun,
 * 0 in full shade) and `air01` the look file's share of the rim that the lit air behind the shape gives: the haze
 * the sun shines through lights an edge seen against it whether or not the sun itself reaches that edge.
 */
export function rimUnderShadow(lit01: number, air01: number): number {
  return air01 + (1 - air01) * lit01;
}

/**
 * How rough a surface is where it is wet. `rough01` is its own roughness, `wetRough01` the look file's roughness of a
 * wet surface, `wet01` how wet the place is, `moss01` how much moss lies there (moss takes no gloss) and `gloss01`
 * the surface's own share of the wet's gloss: 1 as everywhere, 0 for a surface that darkens under water and never shines.
 */
export function wetRoughness(rough01: number, wetRough01: number, wet01: number, moss01: number, gloss01: number): number {
  const share = wet01 * (1 - moss01) * gloss01;
  return rough01 + (wetRough01 - rough01) * share;
}

/** How much of a clear surface's own colour is laid over what is behind it: what is left of the whole when the share seen through is taken. */
export function clearOpacity(clear01: number): number {
  return 1 - Math.min(1, Math.max(0, clear01));
}

/**
 * The name, on the page, of the attribute that holds a built shape's tone (agreed with the maker of the creatures,
 * Dec 3, 2026): the file has it as `_TONE`, one float a point, and the reader of the file hands it on in small letters.
 */
/**
 * What is added to the field the lichen grows from at one point: the surface's own more (`more`, 0 as everywhere)
 * and the look's more for a face that looks up (`up`), times how far the face looks up (`normalY`, the world's up
 * part of its normal; a face that looks down adds nothing). The surface's shader has the same line.
 */
export function lichenLift(more: number, up: number, normalY: number): number {
  return more + up * Math.max(normalY, 0);
}

export const TONE_ATTRIBUTE = '_tone';

/**
 * The name, on the page, of the attribute that says how thin the shape is at a point (agreed with hands_builder, Dec 4,
 * 2026: `_THIN` in the file, one number a point, 1 thin, 0 thick; the reader of the file hands names on in small
 * letters). Where a mesh of a surface with a row of `surfaces.lanternThroughByName` has it, the carried light comes
 * through by it; a mesh without it lets the row's share through at every point.
 */
export const THIN_ATTRIBUTE = '_thin';

/**
 * The name, on the page, of the attribute that says how long the coat of hair stands at a point (creatures_builder,
 * Dec 4, 2026: `_COAT` in the spider's file, one number a point, 0 none, 1 full length; the reader of the file hands
 * names on in small letters). Where a mesh of a surface with a row of `surfaces.coatByName` has it, the coat is drawn
 * by it; a mesh without it wears the coat whole.
 */
export const COAT_ATTRIBUTE = '_coat';

/**
 * The name, on the page, of the attribute that says which of a surface's two sets of sheets lies at a point (agreed
 * with the maker of the creatures, Dec 3, 2026): the file has it as `_FIELD`, one float a point, 0 the first set (the
 * table's `maps.<material>`), 1 the second (`maps.<material>.second`), and the maker eases between them.
 */
export const FIELD_ATTRIBUTE = '_field';

/**
 * The name, on the page, of the attribute that says how far a point wears the surface's second tint (agreed with the
 * maker of the creatures, Dec 3, 2026): the file has it as `_TINT`, one float a point, 0 the surface's own colour, 1
 * that colour times `surfaces.byName.<name>.secondTint` of the look file.
 */
export const TINT_ATTRIBUTE = '_tint';

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/**
 * One kind of sheet (a colour, or a height) at a point of a surface that has two sets: the same line as the shader's.
 * `field` is the mesh's own number there, held between 0 and 1; `has` says the second set has this kind of sheet (1) or
 * not (0): without it the first set stands whatever the field says.
 */
export function fieldOf(first: Triple, second: Triple, field: number, has: number): Triple {
  const share = clamp01(field) * has;
  return [first[0] + (second[0] - first[0]) * share, first[1] + (second[1] - first[1]) * share, first[2] + (second[2] - first[2]) * share];
}

/**
 * A surface's own colour under the maker's tint: the same line as the shader's. 0 leaves the colour as it is, 1
 * multiplies it by the surface's second tint (red, green, blue), and the number is held between 0 and 1. It is laid
 * in linear light after the maker's tone and before lichen, moss, wet and the light.
 */
export function tintOf(colour: Triple, secondTint: Triple, tint: number): Triple {
  const share = clamp01(tint);
  return [colour[0] * (1 + (secondTint[0] - 1) * share), colour[1] * (1 + (secondTint[1] - 1) * share), colour[2] * (1 + (secondTint[2] - 1) * share)];
}

/**
 * How far running water shows its own colour again where the maker marks foam: the foam rides the crests of the
 * streaks and is torn in the furrows between them. `furrow` is the grain's furrow at the place (0 in a furrow's
 * line, 1 on a crest), `furrow01` the share the furrows have in the surface's grain: the share of the colour
 * without the foam's tint that is mixed back over the tinted one. The shader's own line, in numbers.
 */
export function tornTintShare(tint: number, furrow: number, furrow01: number): number {
  return Math.min(1, Math.max(0, tint)) * (1 - furrow) * furrow01;
}

/** The made grain's noise at a point: the same lines as the shader's sfHash, sfNoise and sfFbm. */
function grainHash(x: number, y: number, z: number): number {
  const fract = (v: number): number => v - Math.floor(v);
  const a = fract(x * 0.3183099 + 0.71) * 17;
  const b = fract(y * 0.3183099 + 0.113) * 17;
  const c = fract(z * 0.3183099 + 0.419) * 17;
  return fract(a * b * c * (a + b + c));
}
function grainNoise(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const smooth = (f: number): number => f * f * (3 - 2 * f);
  const fx = smooth(x - ix), fy = smooth(y - iy), fz = smooth(z - iz);
  const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
  const at = (dx: number, dy: number, dz: number): number => grainHash(ix + dx, iy + dy, iz + dz);
  return mix(
    mix(mix(at(0, 0, 0), at(1, 0, 0), fx), mix(at(0, 1, 0), at(1, 1, 0), fx), fy),
    mix(mix(at(0, 0, 1), at(1, 0, 1), fx), mix(at(0, 1, 1), at(1, 1, 1), fx), fy),
    fz);
}
function grainFbm(x: number, y: number, z: number): number {
  let a = 0.5;
  let s = 0;
  for (let i = 0; i < 4; i++) {
    s += a * grainNoise(x, y, z);
    x = x * 2.03 + 11.3;
    y = y * 2.03 + 5.1;
    z = z * 2.03 + 7.7;
    a *= 0.5;
  }
  return s / 0.9375;
}

/** How many points of the made grain the mean is taken over: the same points on every machine and in every run. */
const GRAIN_MEAN_POINTS = 4096;
const grainMeans = new Map<number, { grain: number; furrow: number }>();

/**
 * The mean of the made grain's two parts near the eye, by the look's one width of a furrow: the plain grain, and the
 * furrowed one (the shader's sfN1 and sfFurrow where a pixel is no wider than the grain). Taken once for a width, over
 * points laid by a fixed rule, with the shader's own lines: no number of it is written down anywhere.
 */
export function grainMeanOf(furrowWidth01: number): { grain: number; furrow: number } {
  const known = grainMeans.get(furrowWidth01);
  if (known) return known;
  let grain = 0;
  let furrow = 0;
  for (let i = 0; i < GRAIN_MEAN_POINTS; i++) {
    // Points spread evenly through a block of the grain's own space, by three steps that share no period.
    const x = ((i * 0.8191725134) % 1) * 64, y = ((i * 0.6710436067) % 1) * 64, z = ((i * 0.5497004779) % 1) * 64;
    const n1 = grainFbm(x, y, z);
    const t = furrowWidth01 > 0 ? clamp01(Math.abs(2 * grainFbm(x * 0.5 + 3.7, y * 0.5 + 3.7, z * 0.5 + 3.7) - 1) / furrowWidth01) : 1;
    grain += n1;
    furrow += t * t * (3 - 2 * t) * (0.7 + 0.3 * n1);
  }
  const means = { grain: grain / GRAIN_MEAN_POINTS, furrow: furrow / GRAIN_MEAN_POINTS };
  grainMeans.set(furrowWidth01, means);
  return means;
}

/**
 * The share of a surface's colour that the face of a maker's height sheet takes (height 1), between its dark colour (0)
 * and its colour (1): the share the made grain has in the mean, by the surface's own furrows. So a surface keeps the
 * colour it has without a sheet when a maker brings one, whatever the unit, and no row's number moves for it. The
 * shader's line: mix(dark, colour, share * height * height).
 */
export function faceShareOf(furrow01: number, furrowWidth01: number): number {
  const means = grainMeanOf(furrowWidth01);
  return means.grain + (means.furrow - means.grain) * clamp01(furrow01);
}

/** The key under which a surface of the look keeps the holders of its second set of sheets (laySecond in ./maps.ts fills them). */
export const SECOND_SHEETS = 'lookSecondSheets';

/** The holders of a surface's second set of sheets: the pictures, and which of the three kinds are there (1) or not (0). */
export interface SecondSheets {
  colour: { value: THREE.Texture };
  normal: { value: THREE.Texture };
  height: { value: THREE.Texture };
  has: { value: THREE.Vector3 };
}

// What a second sheet's holder holds until a sheet is laid: one pale pixel, never read while its share of `has` is 0.
const NO_SHEET = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
NO_SHEET.needsUpdate = true;

/**
 * The maker's direction of the grain: a built model's own attribute `_ALONG` (three numbers a point, in the
 * mesh's own space: the way a root, a limb or a plank runs there), as the reader of the file hands it on. Where a
 * mesh has it, the grain runs along it and the tangents of the mesh's unwrap are not asked (see grainFrom).
 */
export const ALONG_ATTRIBUTE = '_along';

/**
 * The attribute a maker of running water writes on each point of its body: two numbers in metres, the first across
 * the fall and the second down the fall along its own arc, each running on without a break over one body (agreed
 * with the far builder by mail, Dec 5, 2026, 7:17 and 7:38 PM MT). The loader hands a file's `_FLOW` over under
 * this name.
 */
export const FLOW_ATTRIBUTE = '_flow';

/**
 * Where the grain of a built mesh runs: by the maker's flow coordinates where the file has them, else along the
 * maker's own direction where the file has one, else along its tangents, else up.
 */
export function grainFrom(has: (attribute: string) => boolean): 'flow' | 'along' | 'tangent' | 'up' {
  return has(FLOW_ATTRIBUTE) ? 'flow' : has(ALONG_ATTRIBUTE) ? 'along' : has('tangent') ? 'tangent' : 'up';
}

/**
 * The place the made grain is read at for a point of running water (the shader's own line under LOOK_FLOW): the
 * point's place on the ground plan of the world (its x and z, the seed added as for every surface) over the grain's width, and the
 * flow's way down over the grain's length. Two points one under the other on the fall differ in the second number
 * alone, so with a long grain and a narrow one the grain changes slowly down the fall and fast across it, on a face
 * turned any way: streaks down the fall. The height of the place is not in it, nor the flow's first number.
 */
export function flowGrainPlace(place: readonly [number, number, number], flow: readonly [number, number], grainM: readonly [number, number]): [number, number, number] {
  return [place[0] / grainM[1], flow[1] / grainM[0], place[2] / grainM[1]];
}

/**
 * A surface's own colour under the maker's tone: the same line as the shader's. 1 leaves the colour as it is, less
 * darkens it, more makes it paler; it is laid in linear light, before lichen, moss, wet and the light, and nothing
 * is clamped. A mesh without the attribute is drawn by a program that has no such line: it reads as 1.
 */
export function toneOf(colour: Triple, tone: number): Triple {
  return [colour[0] * tone, colour[1] * tone, colour[2] * tone];
}

// The place of a corner in its shape's own space at rest, in metres: `position` is the corner before any skeleton
// bends it, and the lengths of the model matrix's columns are the sizes the shape is drawn at.
const OWN_PLACE = 'vLookOwn = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));';

/**
 * The material of one surface. `name` is a key of `surfaces.byName` in the look file, or null for a grey
 * stand-in that has no surface yet (the look's `standIn`). `own` is the material a built model came with:
 * its maps (colour, normal) are kept under the recipe. `moves` says the mesh is bent by a skeleton: its grain is
 * then laid in the shape's own space at rest, as it is for every surface the look file calls carried. `tone` says
 * the mesh has the attribute `${TONE_ATTRIBUTE}` (see toneOf): one number a point, laid onto the surface's own colour.
 * `field` says it has `${FIELD_ATTRIBUTE}` (see fieldOf: which of two sets of sheets lies at a point), and `tint` that it
 * has `${TINT_ATTRIBUTE}` (see tintOf: how far a point wears the surface's second tint). `thin` says it has
 * `${THIN_ATTRIBUTE}`: how thin the shape is at a point, by which the carried light comes through (LAMP_THROUGH). `coat`
 * says it has `${COAT_ATTRIBUTE}`: how long the coat of hair stands at a point (COAT_SOFT, COAT_SHEEN).
 */
export function surfaceMaterial(name: string | null, look: LookNumbers, facts: SurfaceFacts, grain: GrainFrom, own: THREE.MeshStandardMaterial | null = null, moves = false, tone = false, field = false, tint = false, thin = false, coat = false, rowPieces = false): THREE.MeshStandardMaterial {
  const s = look.surfaces;
  const grey = look.standIn.albedo01;
  const material = new THREE.MeshStandardMaterial({ color: colourOf([grey, grey, grey]), roughness: look.standIn.roughness01, metalness: 0 });
  if (own) {
    material.normalMap = own.normalMap;
    material.normalScale.copy(own.normalScale);
    material.vertexColors = own.vertexColors;
    material.side = own.side;
  }
  let numbers = null;
  if (name !== null) {
    if (!Object.hasOwn(s.byName, name)) throw new Error(`The look file has no surface "${name}" (surfaces.byName). The surfaces are: ${Object.keys(s.byName).join(', ')}.`);
    numbers = s.byName[name];
  }
  const n = numbers;
  if (n) {
    // A metal mirrors what stands around it in its own colour; a flame gives its colour as light, and nothing else does.
    material.metalness = n.metal01;
    material.emissive = colourOf(n.colour);
    material.emissiveIntensity = n.glow;
    // A clear surface (a lantern's glass): what lies behind it is seen through it by its share. It is drawn after
    // the others and over them, and writes no depth: the flame inside stands, and the fog reads what is behind.
    if (n.clear01 > 0) {
      material.transparent = true;
      material.opacity = clearOpacity(n.clear01);
      material.depthWrite = false;
    }
  }
  const uniforms: Record<string, { value: unknown }> = {
    ...facts.pass,
    uSfOn: { value: n ? 1 : 0 },
    uSfSeed: { value: new THREE.Vector3(...grainOffset(facts.seed)) },
    uSfColour: { value: new THREE.Vector3(...(n ? n.colour : [grey, grey, grey])) },
    uSfDark: { value: new THREE.Vector3(...(n ? n.darkColour : [grey, grey, grey])) },
    uSfGrain: { value: n ? new THREE.Vector4(n.grainM[0], n.grainM[1], n.furrow01, n.reliefM) : new THREE.Vector4(1, 1, 0, 0) },
    uSfMore: { value: n ? new THREE.Vector4(n.seamM, n.moss01, n.lichen01, n.roughness01) : new THREE.Vector4(0, 0, 0, look.standIn.roughness01) },
    uSfMoss: { value: new THREE.Vector3(...s.mossColour) },
    uSfLichen: { value: new THREE.Vector4(...s.lichenColour, s.lichenFarShare01) },
    uSfSheet: { value: new THREE.Vector4(...(n ? n.sheetTint : [1, 1, 1]), n ? n.through01 : 0) },
    // The model's moss mask weighs by the look's one number, times the surface's own: a stone asks for more of it than a plank.
    uSfPatch: { value: new THREE.Vector4(s.mossPatchM, s.mossMask01 * (n ? n.mossMaskTimes : 1), s.lichenM * (n ? n.lichenSizeTimes : 1), s.fineM) },
    uSfMossWhere: { value: new THREE.Vector4(s.mossUp, s.mossLow, s.mossLowM, s.mossEdge) },
    uSfMossEdge: { value: new THREE.Vector3(s.mossSoft, s.mossBreak, s.mossThin01) },
    uSfWet: { value: new THREE.Vector4(wetBandOf(look, name), s.wetDarken01, s.wetRoughness01, s.hollowDarken01) },
    uSfTone: { value: new THREE.Vector4(s.furrowWidth01, s.plankVary01, s.seamWidth01, s.seamFaceSin) },
    uSfCourse: { value: new THREE.Vector4(drawnCourseM(look, name, tone), coursesOf(look, name)?.blockM ?? 1, coursesOf(look, name)?.jointM ?? 1, coursesOf(look, name)?.jointMoss ?? 0) },
    uSfWear: { value: new THREE.Vector4(coursesOf(look, name)?.wearM ?? 1, coursesOf(look, name)?.wearDeepM ?? 0, coursesOf(look, name)?.wearDark01 ?? 0, coursesOf(look, name)?.stain01 ?? 0) },
    uSfStain: { value: new THREE.Vector2(...(coursesOf(look, name)?.stainM ?? [1, 1])) },
    uSfPit: { value: new THREE.Vector3(pitsOf(look, name)?.pit01 ?? 0, pitsOf(look, name)?.pitM ?? 1, pitsOf(look, name)?.pitDeepM ?? 0) },
    uSfRun: { value: new THREE.Vector3(mossRunsOf(look, name)?.run01 ?? 0, mossRunsOf(look, name)?.runAcrossM ?? 1, mossRunsOf(look, name)?.runDownM ?? 1) },
    uSfCluster: { value: new THREE.Vector2(s.lichenClusterM, s.lichenCluster01) },
    uSfLichenOwn: { value: new THREE.Vector2(n ? n.lichenMore : 0, s.lichenUp) },
    uSfWetOwn: { value: n ? n.wetGloss01 : 1 },
    uSfWetSun: { value: s.wetSunMirror01 },
    // The bend of the sight at the water's surface, for what stands under it (`sightBendOf`).
    uSfSeeBend: { value: sightBendOf(look.water.fresnelFloor01) },
    // The water's hue, for the stain on what stands under the surface (`stainUnder`).
    uSfSeeHue: { value: new THREE.Vector3(...waterHue(look.water.deepColour)) },
    // Read only under a height sheet of the maker's: the share of the colour its face takes (faceShareOf).
    uSfFace: { value: faceShareOf(n ? n.furrow01 : 0, s.furrowWidth01) },
    uSfSecondTint: { value: new THREE.Vector3(...(n ? n.secondTint : [1, 1, 1])) },
    uSfRim: { value: new THREE.Vector4(n ? s.rimGain * n.rim01 : 0, s.rimPower, s.rimAir01, s.rimWrap) },
    uSfLampThrough: { value: lampThroughOf(look, name) },
    uSfCoat: { value: new THREE.Vector2(coatOf(look, name)?.sheen ?? 0, coatOf(look, name)?.soft01 ?? 0) },
    uSfCoatMirror: { value: coatMirrorOf(look, name)?.mirror01 ?? 1 },
    uSfHollow: { value: new THREE.Vector3(s.hollowMirror01, s.hollowSoft01, s.hollowDeep01) },
    uSfRimCone: { value: rimConeOf(look, name)?.cone01 ?? 0 },
    uSfRimConeCoated: { value: rimConeOf(look, name)?.coated01 ?? 1 },
  };
  const soft = facts.soft ?? [];
  if (soft.length > 0) {
    Object.assign(uniforms, {
      uSfSoftAt: { value: soft.map((p) => new THREE.Vector3(...p.at)) },
      uSfSoftHalf: { value: soft.map((p) => new THREE.Vector3(...p.half)) },
      uSfSoftShare: { value: soft.map((p) => new THREE.Vector2(p.share01, p.reachM)) },
    });
  }
  const rooms = facts.rooms ?? [];
  if (rooms.length > 0) {
    Object.assign(uniforms, {
      uSfRoomAt: { value: rooms.map((r) => new THREE.Vector3(...r.at)) },
      uSfRoomHalf: { value: rooms.map((r) => new THREE.Vector3(...r.half)) },
      uSfRoomTimes: { value: rooms.map((r) => new THREE.Vector2(r.times, r.easeM)) },
    });
  }
  // A room's wet floor (`inside.wetFloorByArea`): its lines, its numbers and its word in the program's key are laid only where a room has a row, so that a look without one draws letter for letter as before.
  const wetFloor = rooms.some((r) => (r.wet01 ?? 0) > 0);
  if (wetFloor) uniforms.uSfRoomWet = { value: rooms.map((r) => r.wet01 ?? 0) };
  // The colour of a room's thrown-back daylight (`inside.bounceTintByArea`): laid only where a room has a row.
  const roomTint = rooms.some((r) => r.tint !== undefined);
  if (roomTint) uniforms.uSfRoomTint = { value: rooms.map((r) => new THREE.Vector3(...(r.tint ?? [1, 1, 1]))) };
  // A roof's share of a room's soft light (`inside.bounceRoofByArea`): laid only where a room has a row.
  const roomRoof = rooms.some((r) => r.roof01 !== undefined);
  if (roomRoof) uniforms.uSfRoomRoof = { value: rooms.map((r) => r.roof01 ?? 1) };
  // A place's side light falls on the one surface its row names, and on no other that stands in the box.
  const side = (facts.side ?? []).filter((p) => p.surface === name);
  if (side.length > 0) {
    Object.assign(uniforms, {
      uSfSideAt: { value: side.map((p) => new THREE.Vector3(...p.at)) },
      uSfSideHalf: { value: side.map((p) => new THREE.Vector4(...p.half, p.reachM)) },
      uSfSideTo: { value: side.map((p) => new THREE.Vector3(...p.toLight)) },
      uSfSideLight: { value: side.map((p) => new THREE.Vector3(...p.light)) },
      uSfSideShade: { value: side.map((p) => p.shade01) },
      uSfSideOn: facts.sideOn ?? { value: 1 },
    });
  }
  // The light a room's water throws up: the look's own shared uniforms, set by sample.
  const thrown = facts.thrown ?? null;
  if (thrown) Object.assign(uniforms, thrown);
  // The glow of the room's shafts as a wet surface mirrors it: the look's own shared uniforms, set by sample.
  const glow = facts.glow ?? null;
  // Where water stands on a wet face, and what the damp stone between mirrors (`inside.wetGlowPatchM`, `inside.wetGlowDamp01`).
  if (glow) Object.assign(uniforms, glow, { uSfGlowPatch: { value: new THREE.Vector2(look.inside.wetGlowPatchM, look.inside.wetGlowDamp01) } });
  // The sun's mirrored part on a wet surface: its lines are laid only where the look file's share is not 1.
  const wetSun = s.wetSunMirror01 !== 1;
  // What the surface sends back toward a point light, and its wet line at the water: each is laid only where the surface's row holds its keys.
  // The pieces a surface's own row of the look file may ask for (the carried light from behind, the line at the
  // water) are laid where the one who dresses asks for them (`rowPieces`: the dresser of a model does), as the thin
  // parts and the coat are: asked without it, a surface compiles the program it shares with every other.
  const lampBack = rowPieces ? lampBackOf(look, name) : null;
  if (lampBack) Object.assign(uniforms, { uSfLampBack: { value: new THREE.Vector4(...lampBack.colour, lampBack.back) }, uSfLampBackSharp: { value: lampBack.sharp } });
  const wetLine = rowPieces ? wetLineOf(look, name) : null;
  if (wetLine) Object.assign(uniforms, { uSfWetLine: { value: new THREE.Vector4(...wetLine.colour, wetLine.line01) }, uSfWetLineM: { value: wetLine.halfM } });
  if (field) {
    // The second set of sheets: none until the table's are read and laid (./maps.ts, laySecond).
    const second: SecondSheets = { colour: { value: NO_SHEET }, normal: { value: NO_SHEET }, height: { value: NO_SHEET }, has: { value: new THREE.Vector3(0, 0, 0) } };
    Object.assign(uniforms, { uSfSecondMap: second.colour, uSfSecondNormal: second.normal, uSfSecondHeight: second.height, uSfSecondHas: second.has });
    material.userData[SECOND_SHEETS] = second;
  }
  // The grain of a shape that moves goes with the shape.
  const ownSpace = moves || (n !== null && n.carried01 > 0);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const grainLine = grain === 'attribute' ? 'vLookGrain = aLookGrain;' : grain === 'along' ? (ownSpace ? `vLookGrain = normalize(${ALONG_ATTRIBUTE});` : `vLookGrain = normalize(mat3(modelMatrix) * ${ALONG_ATTRIBUTE});`) : grain === 'tangent' ? (ownSpace ? 'vLookGrain = normalize(tangent.xyz);' : 'vLookGrain = normalize(mat3(modelMatrix) * tangent.xyz);') : 'vLookGrain = vec3(0.0, 1.0, 0.0);';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vLookWorld;\nvarying vec3 vLookGrain;${ownSpace ? '\nvarying vec3 vLookOwn;' : ''}${tone ? `\nattribute float ${TONE_ATTRIBUTE};\nvarying float vLookTone;` : ''}${field ? `\nattribute float ${FIELD_ATTRIBUTE};\nvarying float vLookField;` : ''}${tint ? `\nattribute float ${TINT_ATTRIBUTE};\nvarying float vLookTint;` : ''}${thin ? `\nattribute float ${THIN_ATTRIBUTE};\nvarying float vLookThin;` : ''}${coat ? `\nattribute float ${COAT_ATTRIBUTE};\nvarying float vLookCoat;` : ''}${grain === 'attribute' ? '\nattribute vec3 aLookGrain;' : grain === 'along' ? `\nattribute vec3 ${ALONG_ATTRIBUTE};` : grain === 'flow' ? `\nattribute vec2 ${FLOW_ATTRIBUTE};\nvarying vec2 vLookFlow;` : grain === 'tangent' ? '\n#ifndef USE_TANGENT\nattribute vec4 tangent;\n#endif' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvLookWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;\n${ownSpace ? `${OWN_PLACE}\n` : ''}${tone ? `vLookTone = ${TONE_ATTRIBUTE};\n` : ''}${field ? `vLookField = ${FIELD_ATTRIBUTE};\n` : ''}${tint ? `vLookTint = ${TINT_ATTRIBUTE};\n` : ''}${thin ? `vLookThin = ${THIN_ATTRIBUTE};\n` : ''}${coat ? `vLookCoat = ${COAT_ATTRIBUTE};\n` : ''}${grain === 'flow' ? `vLookFlow = ${FLOW_ATTRIBUTE};\n` : ''}${grainLine}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${ownSpace ? '#define LOOK_OWN_SPACE\n' : ''}${grain === 'flow' ? '#define LOOK_FLOW\n' : ''}${tone ? '#define LOOK_TONE\n' : ''}${field ? '#define LOOK_FIELD\n' : ''}${tint ? '#define LOOK_TINT\n' : ''}${thin ? '#define LOOK_THIN\n' : ''}${coat ? '#define LOOK_COAT\n' : ''}${lampBack ? LAMP_BACK_PARS : ''}${wetLine ? WET_LINE_PARS : ''}${softPars(soft.length)}${roomPars(rooms.length)}${roomWetPars(wetFloor ? rooms.length : 0)}${roomTintPars(roomTint ? rooms.length : 0)}${roomRoofPars(roomRoof ? rooms.length : 0)}${sidePars(side.length)}${thrownPars(thrown !== null)}${glowPars(glow !== null)}${SURFACE_PARS}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${SURFACE_BODY.replace(FLOOR_WET_PLACE, wetFloor ? FLOOR_WET : '').replace(WET_LINE_PLACE, wetLine ? WET_LINE : '')}\n${COAT_SOFT}`)
      .replace('#include <lights_fragment_begin>', wetSun ? sunMirrorChunk() : '#include <lights_fragment_begin>')
      .replace('#include <lights_fragment_end>', `${side.length > 0 ? SIDE : ''}${thrown ? THROWN : ''}${glow ? GLOW : ''}${soft.length > 0 ? SOFT : ''}${rooms.length > 0 ? ROOM : ''}${roomTint ? ROOM_TINT : ''}${roomRoof ? ROOM_ROOF : ''}#include <lights_fragment_end>\n${THROUGH}\n${LAMP_THROUGH}\n${COAT_SHEEN}\n${RIM}\n${COAT_MIRROR}\n${RIM_CONE}\n${HOLLOW}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${SEE_INTO}`);
    // The carried light from behind (the look file's lanternBack keys of this surface): laid right after the carried
    // light through the thin parts and before the coat's sheen, and only where the keys stand; without them no line moves.
    if (lampBack) {
      if (shader.fragmentShader.split(LAMP_THROUGH).length !== 2) throw new Error('surfaces: the carried light from behind finds no one place after the light through the thin parts');
      shader.fragmentShader = shader.fragmentShader.replace(LAMP_THROUGH, () => LAMP_THROUGH + LAMP_BACK);
    }
  };
  // One program for each way the grain is found, shared by every surface: the surfaces differ by their numbers alone.
  material.customProgramCacheKey = () => `look-surface-${grain}${ownSpace ? '-own' : ''}${tone ? '-tone' : ''}${field ? '-field' : ''}${tint ? '-tint' : ''}${thin ? '-thin' : ''}${coat ? '-coat' : ''}${soft.length > 0 ? `-soft${soft.length}` : ''}${rooms.length > 0 ? `-rooms${rooms.length}` : ''}${wetFloor ? '-wetfloor' : ''}${roomTint ? '-roomtint' : ''}${roomRoof ? '-roomroof' : ''}${side.length > 0 ? `-side${side.length}` : ''}${wetSun ? '-wetsun' : ''}${thrown ? '-thrown' : ''}${glow ? '-glow' : ''}${lampBack ? '-lampback' : ''}${wetLine ? '-wetline' : ''}`;
  material.name = name ?? '';
  // The pale middle of the surface's own glow (`glowCore01` of its row): laid over the lines above only where the row holds the key over 0.
  const glowCore = glowCoreOf(look, name);
  if (glowCore !== null) layGlowCore(material, glowCore);
  // The edge of the surface's own glow (`glowEdge01` of its row) and the glass of a lamp (the soot, the mirrored
  // light and the glow round the flame of its row): each laid only where the row holds its keys.
  const glowEdge = glowEdgeOf(look, name);
  if (glowEdge !== null) layGlowEdge(material, glowEdge);
  const lampGlass = lampGlassOf(look, name);
  if (lampGlass !== null) layLampGlass(material, lampGlass);
  return material;
}

// A surface's own glow with a pale middle (`glowCore01` under surfaces.byName, a key a row may leave out): where the
// face looks at the eye the glow goes toward the pale of its own strongest share, by the key's share times the
// square of how far the face looks at the eye; where the face turns away, at the shape's edge, it keeps the row's
// colour. It is the surface's own glow alone: no light that falls on the surface is changed and none is thrown, and
// the air, the sky and the water do not read it. The two lines and their uniform are laid only for a surface whose
// row holds the key over 0, after the surface's own lines; every other surface is drawn by the lines, the uniforms
// and the key of before the key stood.
// The program's key stays the surface's own, with or without the pale middle: the key says how the grain is found
// and which of the look's terms the program holds, and the cases that pin it for every carried surface hold for a
// surface with the pale middle too. The two programs are told apart by a define of the material instead
// (`LOOK_GLOW_CORE`), which three.js counts into its own key of a program beside the material's.
// The lines stand between two places of a standard surface's shader: after its own glow is read
// (emissivemap_fragment) and before light is counted (lights_physical_fragment). A text that holds neither place is
// no whole shader of a standard surface, and has no glow of its own to turn pale: it takes no line and no uniform.
// A text that counts light and does not read the glow exactly once, or does not hold the place of its uniforms
// exactly once, is a loud failure: the lines are laid nowhere rather than in a wrong place.
const GLOW_CORE_AT = ['#include <common>', '#include <emissivemap_fragment>'] as const;
const GLOW_CORE_BEFORE = '#include <lights_physical_fragment>';
const GLOW_CORE_DEFINE = 'LOOK_GLOW_CORE';
const GLOW_CORE_PARS = /* glsl */ `
uniform float uSfGlowCore;`;
const GLOW_CORE = /* glsl */ `
  float sfCoreFace = abs(dot(nonPerturbedNormal, normalize(vViewPosition)));
  totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(max(totalEmissiveRadiance.r, max(totalEmissiveRadiance.g, totalEmissiveRadiance.b))), uSfGlowCore * sfCoreFace * sfCoreFace);`;
/**
 * The lines of the shader that turn a surface's own glow pale at its middle, the uniform they read, what they add to
 * the program's key (nothing: the key stays the surface's own), and the define of the material that tells the
 * program apart.
 */
export const glowCoreLines: { pars: string; glow: string; key: string; define: string } = { pars: GLOW_CORE_PARS, glow: GLOW_CORE, key: '', define: GLOW_CORE_DEFINE };
/** How far a surface's own glow goes pale at its middle, by the look file's row for its name; null where the row leaves the key out or holds it at 0. */
export const glowCoreOf = (look: LookNumbers, name: string | null): number | null => {
  const row = name !== null && Object.hasOwn(look.surfaces.byName, name) ? look.surfaces.byName[name] : null;
  return row && row.glowCore01 !== undefined && row.glowCore01 > 0 ? row.glowCore01 : null;
};
/**
 * A surface's own glow as the lines above count it: `glow` is the row's colour times its glow, `core01` the key, and
 * `cosFaceEye` how far the face looks at the eye (1: straight at it; 0: turned away, the shape's edge).
 */
export function glowCoreGlow(glow: readonly [number, number, number], core01: number, cosFaceEye: number): [number, number, number] {
  const share = core01 * Math.abs(cosFaceEye) ** 2;
  const top = Math.max(glow[0], glow[1], glow[2]);
  return [glow[0] + (top - glow[0]) * share, glow[1] + (top - glow[1]) * share, glow[2] + (top - glow[2]) * share];
}
function layGlowCore(material: THREE.MeshStandardMaterial, core01: number): void {
  const before = material.onBeforeCompile;
  const uniform = { value: core01 };
  const times = (text: string, piece: string): number => text.split(piece).length - 1;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    // No whole shader of a standard surface: nothing reads the surface's own glow and no light is counted in it.
    if (times(shader.fragmentShader, GLOW_CORE_AT[1]) === 0 && times(shader.fragmentShader, GLOW_CORE_BEFORE) === 0) return;
    for (const at of GLOW_CORE_AT) {
      if (times(shader.fragmentShader, at) !== 1) throw new Error(`The pale middle of a glow (glowCore01 of the look file) finds the line "${at}" ${times(shader.fragmentShader, at)} times in the surface's shader, not once: it is laid nowhere rather than in a wrong place.`);
    }
    shader.uniforms.uSfGlowCore = uniform;
    shader.fragmentShader = shader.fragmentShader.replace(GLOW_CORE_AT[0], () => `${GLOW_CORE_AT[0]}${GLOW_CORE_PARS}`).replace(GLOW_CORE_AT[1], () => `${GLOW_CORE_AT[1]}${GLOW_CORE}`);
  };
  // The program's key is left as it is; the define tells the program with the two lines from the one without.
  material.defines = { ...(material.defines ?? {}), [GLOW_CORE_DEFINE]: '' };
}

/** How many times a piece stands in a text. */
const timesIn = (text: string, piece: string): number => text.split(piece).length - 1;

// The edge of a surface's own glow (`glowEdge01` under surfaces.byName, a key a row may leave out): where the face
// turns away from the eye, at the shape's edge, the surface keeps that share of its own glow; where the face looks at
// the eye the glow is whole. A flame is drawn so with a strong middle and a weaker, deeper edge, as a flame is, and
// not as one flat shape. It is the surface's own glow alone: no light that falls on the surface is changed and none
// is thrown. The line and its uniform are laid only for a surface whose row holds the key under 1, right after the
// surface's own glow is read (emissivemap_fragment) and so before the pale middle's lines where a row holds both:
// the middle is then counted from the glow as the edge left it, and at the middle, where the edge's share is 1,
// nothing of it changes. The program's key stays the surface's own; a define of the material tells the program
// apart (`LOOK_GLOW_EDGE`), as the pale middle's does. A text that holds neither the place where the glow is read
// nor the one where light is counted takes no line; one that counts light and does not read the glow exactly once
// is a loud failure.
const GLOW_EDGE_DEFINE = 'LOOK_GLOW_EDGE';
const GLOW_EDGE_PARS = /* glsl */ `
uniform float uSfGlowEdge;`;
const GLOW_EDGE = /* glsl */ `
  float sfEdgeFace = abs(dot(nonPerturbedNormal, normalize(vViewPosition)));
  totalEmissiveRadiance *= mix(uSfGlowEdge, 1.0, sfEdgeFace * sfEdgeFace);`;
/** The line of the shader that weakens a surface's own glow at its edge, the uniform it reads, and the define of the material that tells the program apart. */
export const glowEdgeLines: { pars: string; glow: string; define: string } = { pars: GLOW_EDGE_PARS, glow: GLOW_EDGE, define: GLOW_EDGE_DEFINE };
/** The share of its own glow a surface keeps at its edge, by the look file's row for its name; null where the row leaves the key out or holds it at 1. */
export const glowEdgeOf = (look: LookNumbers, name: string | null): number | null => {
  const row = name !== null && Object.hasOwn(look.surfaces.byName, name) ? look.surfaces.byName[name] : null;
  return row && row.glowEdge01 !== undefined && row.glowEdge01 < 1 ? row.glowEdge01 : null;
};
/** The share of a surface's own glow that is drawn, as the line above counts it: `edge01` the key, `cosFaceEye` how far the face looks at the eye (1: straight at it; 0: the shape's edge). */
export function glowEdgeShare(edge01: number, cosFaceEye: number): number {
  return edge01 + (1 - edge01) * Math.abs(cosFaceEye) ** 2;
}
function layGlowEdge(material: THREE.MeshStandardMaterial, edge01: number): void {
  const before = material.onBeforeCompile;
  const uniform = { value: edge01 };
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    if (timesIn(shader.fragmentShader, GLOW_CORE_AT[1]) === 0 && timesIn(shader.fragmentShader, GLOW_CORE_BEFORE) === 0) return;
    for (const at of GLOW_CORE_AT) {
      if (timesIn(shader.fragmentShader, at) !== 1) throw new Error(`The edge of a glow (glowEdge01 of the look file) finds the line "${at}" ${timesIn(shader.fragmentShader, at)} times in the surface's shader, not once: it is laid nowhere rather than in a wrong place.`);
    }
    shader.uniforms.uSfGlowEdge = uniform;
    shader.fragmentShader = shader.fragmentShader.replace(GLOW_CORE_AT[0], () => `${GLOW_CORE_AT[0]}${GLOW_EDGE_PARS}`).replace(GLOW_CORE_AT[1], () => `${GLOW_CORE_AT[1]}${GLOW_EDGE}`);
  };
  material.defines = { ...(material.defines ?? {}), [GLOW_EDGE_DEFINE]: '' };
}

// The glass of a lamp (keys of a clear surface's own row under surfaces.byName, each set left out by every other
// row): three things a lamp's glass shows that a plain clear sheet does not.
//   The soot (`soot01`, `sootM`, `sootRagM`, `sootColour`): between two heights of the shape's own frame the glass
//   closes by its share and goes to its own lit colour times the soot's; its lower edge runs down in streaks round
//   the shape's upright axis, and it is mottled. It gives no light. It is laid by the shape's own place, so only on a
//   shape that is carried (the row's `carried01`); on any other the keys draw nothing.
//   The mirrored light (`clearMirror01`): a clear surface is drawn thin, by its clear share, and the light it mirrors
//   was thinned with it, so a glass showed no shine. By this share the mirrored light (a lamp's, the sky's, what
//   stands around) is drawn whole.
//   The glow round the flame (`lampHalo`, `lampHaloM`, `lampHaloUp`, `lampHaloUpM`): on the face of the glass toward
//   the eye, round the place where a point light is seen through it, a soft glow in the light's own colour that
//   falls off with the distance between the line of sight and the light; and over the light an upright streak, the
//   far wall mirroring the flame. Only a point light that stands nearer the surface than the reach counts: a lamp's
//   own flame, not a light across the room. With no point light, or with the lamp's group out, nothing is drawn. No
//   light is thrown: the air, the water and every other surface are as before.
// What comes through the glass from behind is counted apart from what the glass adds: the soot closes it, the glow
// and the mirrored light are added over it and close nothing. The lines stand after the surface's whole colour is
// written (opaque_fragment and the lines the look lays after it) and before it is handed on (tonemapping_fragment);
// they and their uniforms are laid only for a surface whose row holds a set of the keys, the program's key stays the
// surface's own and a define of the material tells the program apart (`LOOK_LAMP_GLASS`). A text that holds neither
// the place where light is counted nor the one where the colour is handed on takes no line; one that counts light
// and does not hold each place exactly once is a loud failure.
const LAMP_GLASS_AT = ['#include <common>', '#include <tonemapping_fragment>'] as const;
const LAMP_GLASS_LIGHT = '#include <lights_physical_fragment>';
const LAMP_GLASS_DEFINE = 'LOOK_LAMP_GLASS';
const LAMP_GLASS_PARS = /* glsl */ `
uniform vec4 uSfSoot;
uniform vec4 uSfSootColour;
uniform vec3 uSfLampHalo;
uniform vec3 uSfLampHaloUp;`;
const LAMP_GLASS = /* glsl */ `
if (uSfOn > 0.5 && uLookPlain < 0.5) {
  vec3 sfGlassMirror = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
  vec3 sfGlassBody = max(gl_FragColor.rgb - sfGlassMirror, vec3(0.0));
  float sfGlassClose = gl_FragColor.a;
  vec3 sfGlassAdds = sfGlassBody * sfGlassClose;
  #ifdef LOOK_OWN_SPACE
  if (uSfSoot.z > 0.0) {
    float sfGlassRag = sfNoise(vec3(vLookOwn.x, 0.0, vLookOwn.z) * 240.0) - 0.5;
    float sfGlassSoot = uSfSoot.z * smoothstep(uSfSoot.x, uSfSoot.y, vLookOwn.y + uSfSoot.w * sfGlassRag) * (0.7 + 0.3 * sfFbm(vLookOwn * 110.0));
    sfGlassAdds = mix(sfGlassAdds, sfGlassBody * uSfSootColour.rgb, sfGlassSoot);
    sfGlassClose = mix(sfGlassClose, 1.0, sfGlassSoot);
  }
  #endif
  sfGlassAdds += sfGlassMirror * mix(gl_FragColor.a, 1.0, uSfSootColour.a);
  #if NUM_POINT_LIGHTS > 0
  if (uSfLampHalo.x > 0.0 && gl_FrontFacing) {
    vec3 sfGlassRay = normalize(-vViewPosition);
    vec3 sfGlassUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    for (int sfG = 0; sfG < NUM_POINT_LIGHTS; sfG++) {
      vec3 sfGlassLamp = pointLights[sfG].position;
      float sfGlassNear = 1.0 - smoothstep(0.6 * uSfLampHalo.z, uSfLampHalo.z, length(sfGlassLamp + vViewPosition));
      if (sfGlassNear > 0.0) {
        vec3 sfGlassOff = sfGlassRay * dot(sfGlassLamp, sfGlassRay) - sfGlassLamp;
        float sfGlassHigh = dot(sfGlassOff, sfGlassUp);
        vec3 sfGlassAside = sfGlassOff - sfGlassUp * sfGlassHigh;
        float sfGlassGlow = uSfLampHalo.x * exp(-dot(sfGlassOff, sfGlassOff) / (uSfLampHalo.y * uSfLampHalo.y));
        sfGlassGlow += uSfLampHaloUp.x * exp(-dot(sfGlassAside, sfGlassAside) / (uSfLampHaloUp.y * uSfLampHaloUp.y)) * smoothstep(0.0, 0.25 * uSfLampHaloUp.z, sfGlassHigh) * (1.0 - smoothstep(0.35 * uSfLampHaloUp.z, uSfLampHaloUp.z, sfGlassHigh));
        sfGlassAdds += pointLights[sfG].color * (sfGlassGlow * sfGlassNear);
      }
    }
  }
  #endif
  gl_FragColor = vec4(sfGlassAdds / max(sfGlassClose, 0.0001), sfGlassClose);
}
`;
/** The numbers of a lamp's glass as the lines read them: the row's sets, each at nothing where the row leaves it out. */
export interface LampGlass {
  soot: { soot01: number; fromM: number; toM: number; ragM: number; colour: readonly [number, number, number] } | null;
  mirror01: number;
  halo: { halo: number; aboutM: number; reachM: number; up: number; upHalfM: number; upHighM: number } | null;
}
/** The lines of the shader that draw a lamp's glass, the uniforms they read, and the define of the material that tells the program apart. */
export const lampGlassLines: { pars: string; glass: string; define: string } = { pars: LAMP_GLASS_PARS, glass: LAMP_GLASS, define: LAMP_GLASS_DEFINE };
/** The numbers of a lamp's glass by the look file's row for a surface's name; null where the row holds none of the sets (or each at nothing). */
export const lampGlassOf = (look: LookNumbers, name: string | null): LampGlass | null => {
  const row = name !== null && Object.hasOwn(look.surfaces.byName, name) ? look.surfaces.byName[name] : null;
  if (!row) return null;
  const soot = row.soot01 !== undefined && row.soot01 > 0 && row.sootM !== undefined && row.sootRagM !== undefined && row.sootColour !== undefined ? { soot01: row.soot01, fromM: row.sootM[0], toM: row.sootM[1], ragM: row.sootRagM, colour: row.sootColour } : null;
  const mirror01 = row.clearMirror01 ?? 0;
  const halo = row.lampHalo !== undefined && row.lampHalo > 0 && row.lampHaloM !== undefined && row.lampHaloUp !== undefined && row.lampHaloUpM !== undefined ? { halo: row.lampHalo, aboutM: row.lampHaloM[0], reachM: row.lampHaloM[1], up: row.lampHaloUp, upHalfM: row.lampHaloUpM[0], upHighM: row.lampHaloUpM[1] } : null;
  return soot === null && mirror01 === 0 && halo === null ? null : { soot, mirror01, halo };
};
/**
 * What a lamp's glass hands on at a point, as the lines above count it. `colour` and `close` are the surface's
 * colour and how far it closes as drawn before the lines; `mirror` the light it mirrors, a part of that colour;
 * `soot` how far the soot stands at the point, 0 to 1, the row's share counted in; `sootColour` the soot's; `glow`
 * the light the glow adds. It hands back the colour and how far the surface closes: drawn over what lies behind,
 * the colour times the close is what the glass adds, and one less the close is what comes through.
 */
export function lampGlassDrawn(colour: readonly [number, number, number], close: number, mirror: readonly [number, number, number], mirror01: number, soot: number, sootColour: readonly [number, number, number], glow: readonly [number, number, number]): { colour: [number, number, number]; close: number } {
  const closed = close + (1 - close) * soot;
  const adds = [0, 1, 2].map((i) => {
    const body = Math.max(colour[i] - mirror[i], 0);
    return body * close + (body * sootColour[i] - body * close) * soot + mirror[i] * (close + (1 - close) * mirror01) + glow[i];
  });
  const by = Math.max(closed, 0.0001);
  return { colour: [adds[0] / by, adds[1] / by, adds[2] / by], close: closed };
}
function layLampGlass(material: THREE.MeshStandardMaterial, glass: LampGlass): void {
  const before = material.onBeforeCompile;
  const uniforms = {
    uSfSoot: { value: new THREE.Vector4(glass.soot?.fromM ?? 0, glass.soot?.toM ?? 1, glass.soot?.soot01 ?? 0, glass.soot?.ragM ?? 0) },
    uSfSootColour: { value: new THREE.Vector4(...(glass.soot?.colour ?? [1, 1, 1]), glass.mirror01) },
    uSfLampHalo: { value: new THREE.Vector3(glass.halo?.halo ?? 0, glass.halo?.aboutM ?? 1, glass.halo?.reachM ?? 1) },
    uSfLampHaloUp: { value: new THREE.Vector3(glass.halo?.up ?? 0, glass.halo?.upHalfM ?? 1, glass.halo?.upHighM ?? 1) },
  };
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    if (timesIn(shader.fragmentShader, LAMP_GLASS_AT[1]) === 0 && timesIn(shader.fragmentShader, LAMP_GLASS_LIGHT) === 0) return;
    for (const at of LAMP_GLASS_AT) {
      if (timesIn(shader.fragmentShader, at) !== 1) throw new Error(`The glass of a lamp (soot01, clearMirror01, lampHalo of the look file) finds the line "${at}" ${timesIn(shader.fragmentShader, at)} times in the surface's shader, not once: it is laid nowhere rather than in a wrong place.`);
    }
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader.replace(LAMP_GLASS_AT[0], () => `${LAMP_GLASS_AT[0]}${LAMP_GLASS_PARS}`).replace(LAMP_GLASS_AT[1], () => `${LAMP_GLASS}${LAMP_GLASS_AT[1]}`);
  };
  material.defines = { ...(material.defines ?? {}), [LAMP_GLASS_DEFINE]: '' };
}

/**
 * The decay a light of the look's own carries for its least distance (`lightGroups.lantern.leastM` of the look
 * file): the drawer of models carries a least distance as a decay under 0 (src/core/models.ts,
 * LEAST_DISTANCE_CHUNK), in the one line of three.js's light chunk it changes at its load, and the look's own
 * flame rides the same way, so that a surface is lit alike by either. No least distance: null, and the light keeps
 * its own decay. A light chunk without the drawer's line is a loud failure: the look says so rather than hand a
 * decay under 0 to a shader that does not know it.
 */
export function leastDecayOf(leastM: number, chunk: string = THREE.ShaderChunk[LEAST_DISTANCE_CHUNK.chunk]): number | null {
  if (!(leastM > 0)) return null;
  if (!chunk.includes(LEAST_DISTANCE_CHUNK.now)) throw new Error("The light chunk of three.js does not hold the drawer's line for a light's least distance: the carried light's least distance cannot ride on it.");
  return -leastM;
}

/** The names of the surfaces the look file has. */
export function surfaceNames(look: LookNumbers): string[] {
  return Object.keys(look.surfaces.byName);
}

/**
 * The name of the surface a mesh is dressed in: the name its file gives its material, or the surface that the
 * unit's row of `surfaces.wearByUnit` of the look file gives that name. `wear` is that row, or null where the
 * unit has none; a name the row does not hold is worn as the file gives it.
 */
export function wornName(wear: Readonly<Record<string, string>> | null, name: string): string {
  return wear !== null && Object.hasOwn(wear, name) ? wear[name] : name;
}
