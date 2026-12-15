// Where a bed the list calls placed plays from (kit/12-SOUND.md, 8. In the world: "A bed the list calls placed plays
// from its place"). The kit names the place in a few words and no point; the layout names no point either. The
// places below are THE LEAD'S RULING OF DEC 14, 2026 (SB-12, rows 7 to 10): "starting places, not heard, heard again
// when the sound is judged at the end". Word for word:
//
//   "A04 Water on wood. landing: one voice, the solid Landing platform of the dock; the posts are not counted.
//   boardwalk: one voice, the three solids Boardwalk, bend 1 and Boardwalk, bend 2 and Boardwalk, last run to the
//   break, taken together. causeway: two voices, one for Kerb, left and one for Kerb, right. The place of a voice at a
//   tick is the point of its solid nearest to the head (of several solids taken together, the nearest of those
//   points), set to the height of the water's surface there as the layout gives it; where the layout gives none,
//   take the solid's lowest face and tell me. Where two voices of one bed sound at once, the second is played from
//   the file's middle, so that the two are not one sound."
//
//   "A10 Drips. One voice in each of its five units, at a fixed point of the unit's box: at the middle of the box's
//   longer floor side and one quarter of the way across its shorter floor side, counted from the face of the lower
//   number; at the height of the floor or of the water's surface under that point, whichever is the higher. If the
//   point lies inside a solid, leave it there and tell me which."
//
//   "A11 Log run ropes: one voice, at the middle of the solid Beam between the piers. A18 Falling grit: one voice;
//   its place at a tick is the point of the top of the unit's box straight above the head."
//
// THE HEIGHT OF A18 IS RULED ANEW (the lead, SB-13 of the same day, point 5), since the escape's own box is the whole
// way back out and its top stands far over the rooms: "A18 stands at the top of the box of the room the stretch runs
// through, as the config's own note on the escape reads." (The note, `mix.rooms`: "the way back out: each stretch
// takes the room of the unit it runs through".) So the top is that of the room the head is in at the tick, handed in
// with the tick, and no longer that of the unit's box. The kit's row: "Grit and dust pouring from the ceiling."
//
// The boat's bed (A06) is not here: its place is the boat's own at the tick, handed in with the tick (./of-walk.ts).
//
// THE TABLE (RULED_PLACES) is those words as rows. `placedVoices` reads the rows against the layout's areas, handed
// in, and gives each voice what the sums need; a solid the ruling names and the layout does not have is refused,
// never guessed. `placeAt` is the place of a voice at a tick, from the head.
//
// The numbers here are the ruling's own (the middle, one quarter): places, not levels. They are no numbers of the
// mix and stand in no key of the config. One more says how near to a face is on the face (ON_FACE_M).
//
// Sums and one table: nothing is played, no clock of the machine is read, no chance is drawn.

type Vec3 = [number, number, number];

/** Who ruled the places below, and as what. */
export const PLACES_RULED_BY = "the lead's ruling of Dec 14, 2026: starting places, not heard, heard again when the sound is judged at the end";

/** A solid of the layout, as far as a place reads it. */
export interface PlaceSolid { name: string; centre: readonly number[]; size: readonly number[]; turn_y_deg?: number }
/** An area of the layout, as far as a place reads it. */
export interface PlaceArea {
  unit: string;
  bounds?: { min: readonly number[]; max: readonly number[] };
  floor_y?: number | null;
  water_level_y?: number | null;
  solids: readonly PlaceSolid[];
}

/** What the ruling says of one voice. */
export type PlaceWords =
  /** The point of its solids nearest to the head, set to the height of the water's surface. */
  | { at: 'nearest'; solids: readonly string[] }
  /** A fixed point of the unit's box: `along` of its longer floor side and `across` of its shorter, each counted from the face of the lower number. */
  | { at: 'point of the box'; along: number; across: number }
  /** The middle of a solid. */
  | { at: 'middle'; solid: string }
  /** The point of the top of the box of the room the head is in, straight above the head. */
  | { at: 'above the head' };

/** One row of the ruling: a bed, a unit, and its voices there. */
export interface RuledPlace { bed: string; unit: string; voices: readonly PlaceWords[] }

const HALF = 1 / 2;
const QUARTER = 1 / 4;
const DRIP: PlaceWords = { at: 'point of the box', along: HALF, across: QUARTER };

export const RULED_PLACES: readonly RuledPlace[] = [
  { bed: 'A04', unit: 'landing', voices: [{ at: 'nearest', solids: ['Landing platform of the dock'] }] },
  { bed: 'A04', unit: 'boardwalk', voices: [{ at: 'nearest', solids: ['Boardwalk, bend 1', 'Boardwalk, bend 2', 'Boardwalk, last run to the break'] }] },
  { bed: 'A04', unit: 'causeway', voices: [{ at: 'nearest', solids: ['Kerb, left'] }, { at: 'nearest', solids: ['Kerb, right'] }] },
  { bed: 'A10', unit: 'logrun', voices: [DRIP] },
  { bed: 'A10', unit: 'roots', voices: [DRIP] },
  { bed: 'A10', unit: 'flooded', voices: [DRIP] },
  { bed: 'A10', unit: 'sideroom', voices: [DRIP] },
  { bed: 'A10', unit: 'heart', voices: [DRIP] },
  { bed: 'A11', unit: 'logrun', voices: [{ at: 'middle', solid: 'Beam between the piers' }] },
  { bed: 'A18', unit: 'escape', voices: [{ at: 'above the head' }] },
];

/** A solid as the sums read it: its middle, half its size, and its turn about y. */
export interface PlaceBox { centre: Vec3; half: Vec3; turnYDeg: number }

/** Where a voice is at a tick. */
export type PlaceRule =
  | { kind: 'nearest'; boxes: readonly PlaceBox[]; yM: number }
  | { kind: 'fixed'; p: Vec3 }
  | { kind: 'above' };

/** One voice of a placed bed: its own name, its bed, its unit, where it is, and what is to be told of it. */
export interface PlacedVoice { id: string; bed: string; unit: string; rule: PlaceRule; told: string[] }

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const vec = (v: readonly number[], what: string): Vec3 => {
  if (!Array.isArray(v) || v.length !== 3 || !v.every(finite)) throw new Error(`${what} is no place of three numbers`);
  return [v[0], v[1], v[2]];
};

/** A vector of the floor plan turned about y by `deg`, counter-clockwise seen from above (the walk's own turn, ../walk/geometry.ts; a test holds the two alike). */
export function turnedOnPlan(x: number, z: number, deg: number): [number, number] {
  const angle = (deg * Math.PI) / (2 * 90);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c + z * s, -x * s + z * c];
}

const boxOf = (solid: PlaceSolid): PlaceBox => {
  const size = vec(solid.size, `the size of the solid ${JSON.stringify(solid.name)}`);
  const turn = solid.turn_y_deg ?? 0;
  if (!finite(turn)) throw new Error(`the solid ${JSON.stringify(solid.name)} has a turn that is no number`);
  return { centre: vec(solid.centre, `the middle of the solid ${JSON.stringify(solid.name)}`), half: [size[0] / 2, size[1] / 2, size[2] / 2], turnYDeg: turn };
};

/** The point of a solid nearest to a point: in the solid's own frame each of the three is held within the solid's half size. */
export function nearestOn(box: PlaceBox, p: Vec3): Vec3 {
  const [lx, lz] = turnedOnPlan(p[0] - box.centre[0], p[2] - box.centre[2], -box.turnYDeg);
  const hold = (v: number, half: number): number => Math.min(half, Math.max(-half, v));
  const [wx, wz] = turnedOnPlan(hold(lx, box.half[0]), hold(lz, box.half[2]), box.turnYDeg);
  return [box.centre[0] + wx, box.centre[1] + hold(p[1] - box.centre[1], box.half[1]), box.centre[2] + wz];
}

/**
 * Nearer to a face than this, in metres, a point is on the face: the layout's numbers are decimal and the machine's
 * are not, so a floor at -1 and a paving whose middle is at -1.15 and whose height is 0.3 do not meet to the last
 * digit. No number of the mix.
 */
const ON_FACE_M = 1e-9;

/** Whether a point lies inside a solid (on its face is not inside). */
export function holds(box: PlaceBox, p: Vec3): boolean {
  const [lx, lz] = turnedOnPlan(p[0] - box.centre[0], p[2] - box.centre[2], -box.turnYDeg);
  const inside = (v: number, half: number): boolean => half - Math.abs(v) > ON_FACE_M;
  return inside(lx, box.half[0]) && inside(p[1] - box.centre[1], box.half[1]) && inside(lz, box.half[2]);
}

/** The name of a voice: its bed and its unit, and its number in the unit where the unit has more than one. */
export const voiceId = (bed: string, unit: string, index: number, of: number): string => (of > 1 ? `bed/${bed}/${unit}/${index + 1}` : `bed/${bed}/${unit}`);

/**
 * The voices of the placed beds, read against the layout's areas. A unit or a solid the ruling names that the layout
 * does not have is refused. What the ruling asks to be told is in `told`: a place whose height is a solid's lowest
 * face because the layout gives no water's surface there, and the solids a fixed point lies inside.
 */
export function placedVoices(areas: readonly PlaceArea[], ruled: readonly RuledPlace[] = RULED_PLACES): PlacedVoice[] {
  const out: PlacedVoice[] = [];
  for (const row of ruled) {
    const area = areas.find((a) => a.unit === row.unit);
    if (!area) throw new Error(`the bed ${row.bed} is placed in ${row.unit}, and the layout has no such unit`);
    const solid = (name: string): PlaceBox => {
      const found = area.solids.filter((s) => s.name === name);
      if (found.length !== 1) throw new Error(`the bed ${row.bed} is placed at the solid ${JSON.stringify(name)} of ${row.unit}, and the layout has ${found.length} of that name there`);
      return boxOf(found[0]);
    };
    row.voices.forEach((words, index) => {
      const id = voiceId(row.bed, row.unit, index, row.voices.length);
      const told: string[] = [];
      let rule: PlaceRule;
      if (words.at === 'nearest') {
        const boxes = words.solids.map(solid);
        let yM = area.water_level_y;
        if (!finite(yM)) {
          yM = Math.min(...boxes.map((b) => b.centre[1] - b.half[1]));
          told.push(`the layout gives no water's surface in ${row.unit}: the place of ${id} is set to the lowest face of its solid, ${yM}`);
        }
        rule = { kind: 'nearest', boxes, yM };
      } else if (words.at === 'middle') {
        rule = { kind: 'fixed', p: solid(words.solid).centre };
      } else if (words.at === 'above the head') {
        // The top is the room's of the tick, handed to `placeAt`: nothing of the unit's own box is read.
        rule = { kind: 'above' };
      } else {
        if (!area.bounds) throw new Error(`the bed ${row.bed} is placed by the box of ${row.unit}, and the layout gives that unit no box`);
        const [min, max] = [vec(area.bounds.min, `the box of ${row.unit}`), vec(area.bounds.max, `the box of ${row.unit}`)];
        const [x, z] = [max[0] - min[0], max[2] - min[2]];
        if (x === z) throw new Error(`the bed ${row.bed} is placed by the longer floor side of the box of ${row.unit}, and its two floor sides are alike`);
        const p: Vec3 = x > z ? [min[0] + words.along * x, 0, min[2] + words.across * z] : [min[0] + words.across * x, 0, min[2] + words.along * z];
        if (!finite(area.floor_y)) throw new Error(`the bed ${row.bed} is placed at the height of the floor of ${row.unit}, and the layout gives that unit no floor`);
        p[1] = finite(area.water_level_y) ? Math.max(area.floor_y, area.water_level_y) : area.floor_y;
        for (const s of area.solids) if (holds(boxOf(s), p)) told.push(`the place of ${id} lies inside the solid ${JSON.stringify(s.name)}`);
        rule = { kind: 'fixed', p };
      }
      out.push({ id, bed: row.bed, unit: row.unit, rule, told });
    });
  }
  return out;
}

/**
 * Where a voice is at a tick, from the place of the head. `roomTopYM` is the height of the top of the box of the room
 * the head is in; a voice above the head needs it, and is refused without it, never set to a height by guess.
 */
export function placeAt(rule: PlaceRule, head: Vec3, roomTopYM?: number): Vec3 {
  if (rule.kind === 'fixed') return [rule.p[0], rule.p[1], rule.p[2]];
  if (rule.kind === 'above') {
    if (!finite(roomTopYM)) throw new Error('a voice placed above the head is handed no top of the room the head is in');
    return [head[0], roomTopYM, head[2]];
  }
  if (rule.boxes.length === 0) throw new Error('a voice placed at the nearest point of its solids is handed no solid');
  let best: { p: Vec3; d: number } | null = null;
  for (const box of rule.boxes) {
    const p = nearestOn(box, head);
    const d = Math.hypot(p[0] - head[0], p[1] - head[1], p[2] - head[2]);
    if (best === null || d < best.d) best = { p, d };
  }
  return [best!.p[0], rule.yM, best!.p[2]];
}
