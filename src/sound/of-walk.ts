// What the voice needs, read from the walk (./voice.ts, VoiceWorld and VoiceTick). This file is the one place of
// src/sound that reads the walk's world and its state: it writes none of it and decides nothing of the mix.
//
// Fixed for a walk: the numbers of the config (./numbers.ts), the table of beds (./beds.ts), the cues of the sound
// list with the list's own lengths, the six faces of every room from the layout's solids (./faces.ts), the height of
// each room's floor as the layout has it, the voices of the placed beds whose places are ruled (./places.ts), and
// the states at which the beds of the escape run by the walk's own rows for them (./triggers.ts).
//
// At a tick, from the state after it: the head, the feet, the row of the walk's table the walker stands at, whether
// his head is under, the water he stands in, the flash that is left, where the lantern lights, where the boat is, and
// the level of the one sheet of water of the escape.
//
// WHERE THE BOAT IS: the top of the first floor that moves of the unit the walker's state is of (the walk: "A floor
// that moves: the two boats, and nothing else"), at its middle; where that unit hands the walk none, of the first
// such floor of any unit, in the order the units step.
//
// THE LEVEL OF THE ESCAPE: the highest top of the waters the unit of the escape hands the walk at the tick (its one
// sheet, which starts in a room from the layout's level for it and rises). A floor counts as water from the tick
// that level stands over the layout's height of the room's floor (./faces.ts, floorUnderWater).
import type { Shape, TickEvent, Vec3, World, WorldState } from '../walk/contract.ts';
import { movingOf, slotOf } from '../walk/state.ts';
import { HANDS } from '../hands/numbers.ts';
import { lightAt } from '../hands/shapes.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { BEDS, type Bed } from './beds.ts';
import { closingOf, roomFaces, type Box, type FaceRuling, type FaceStop, type LayoutSolid, type RoomFaceRows } from './faces.ts';
import type { LifePlace } from './life.ts';
import { lifeOf, type AreaJoins } from './life-places.ts';
import { soundNumbers } from './numbers.ts';
import { placedVoices, type PlaceArea, type PlacedVoice } from './places.ts';
import { runsAtOf, type Stands } from './triggers.ts';
import type { CueRow, VoiceTick, VoiceWorld } from './voice.ts';

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** The word the sound list has for a cue that runs round. */
const LOOP = 'loop';
/** The bed the list places at the boat. */
const BOAT_BED = 'A06';
/** The unit whose beds run by the walk's own rows (the lead's ruling of Dec 14, 2026, SB-12, row 12: "the escape's five beds: by the walk, not by the unit alone"). */
export const BY_THE_WALK = 'escape';

/** The voices of the placed beds whose places are ruled, by the bed's id, read against the layout (./places.ts). */
export function placedOf(world: World): Map<string, PlacedVoice[]> {
  const layout = world.sources.layout as unknown as { areas: PlaceArea[] };
  const out = new Map<string, PlacedVoice[]>();
  for (const voice of placedVoices(layout.areas)) out.set(voice.bed, [...(out.get(voice.bed) ?? []), voice]);
  return out;
}

/**
 * The states at which each bed of the escape runs, by its row of the walk's table (./triggers.ts, runsAtOf): the
 * beds the table of beds gives to that unit alone. A bed of them the walk has no row for, or more than one, is left
 * out and named: it runs by the unit.
 */
export function runsAtOfWalk(world: World, beds: readonly Bed[] = BEDS): { runsAt: Map<string, Set<string>>; noRow: string[] } {
  const acts = world.table.areas.flatMap((a) => a.acts);
  const runsAt = new Map<string, Set<string>>();
  const noRow: string[] = [];
  for (const bed of beds) {
    if (bed.units.length !== 1 || bed.units[0] !== BY_THE_WALK) continue;
    const rows = world.table.beds.filter((r) => r.cue === bed.id);
    if (rows.length !== 1) { noRow.push(bed.id); continue; }
    runsAt.set(bed.id, runsAtOf(rows[0], acts));
  }
  return { runsAt, noRow };
}

/** The cues of the sound list as the voice reads them: each with the list's own length for each of its files. */
export function cueRows(cues: readonly unknown[]): Map<string, CueRow> {
  const rows = new Map<string, CueRow>();
  for (const cue of cues) {
    const { id, type, seconds, files } = cue as { id?: unknown; type?: unknown; seconds?: unknown; files?: unknown };
    if (typeof id !== 'string' || id === '') throw new Error('a row of the sound list has no id');
    if (rows.has(id)) throw new Error(`the sound list has the cue ${id} twice`);
    if (!finite(seconds) || !(seconds > 0)) throw new Error(`the cue ${id} of the sound list has no length`);
    if (!finite(files) || !Number.isInteger(files) || files < 1) throw new Error(`the cue ${id} of the sound list has no count of files`);
    rows.set(id, { id, loop: type === LOOP, seconds: Array.from({ length: files }, () => seconds) });
  }
  return rows;
}

/** Who ruled the five faces below, and when. */
export const RULED_BY = "the lead's ruling of Dec 14, 2026";

/**
 * The faces the lead has ruled, word for word: "the three faces of trees (boardwalk z+, crossing x+, crossing z+)
 * are open; the two faces of roots in the hall of roots (z- and z+) are stone." Each holds only while the kind named
 * holds the largest share of that face: should the layout change that, the face is measured again or stops again.
 * "these five are heard again when the sound is judged at the end" (audio/records/live-voice.md).
 */
export const RULED_FACES: readonly FaceRuling[] = [
  { unit: 'boardwalk', face: 'z+', kind: 'tree', is: 'open', by: RULED_BY },
  { unit: 'crossing', face: 'x+', kind: 'tree', is: 'open', by: RULED_BY },
  { unit: 'crossing', face: 'z+', kind: 'tree', is: 'open', by: RULED_BY },
  { unit: 'roots', face: 'z-', kind: 'root', is: 'stone', by: RULED_BY },
  { unit: 'roots', face: 'z+', kind: 'root', is: 'stone', by: RULED_BY },
];

/** The six faces of every room of the config that has a box in the layout, the faces stopped on, and how many solids the inventory names a material for. */
export function facesOf(world: World, ruled: readonly FaceRuling[] = RULED_FACES): { rooms: RoomFaceRows[]; stops: FaceStop[]; materials: number } {
  const layout = world.sources.layout as unknown as { areas: { id: string; unit: string; solids: LayoutSolid[]; bounds?: Box }[] };
  const inventory = world.sources.inventory as unknown as { areas: { id: string; fixed?: { name?: unknown; material?: unknown }[] }[] };
  const words = new Map<string, string>();
  for (const area of layout.areas) {
    const fixed = inventory.areas.find((a) => String(a.id) === String(area.id))?.fixed ?? [];
    for (const solid of area.solids) {
      const row = fixed.find((f) => f.name === solid.name);
      if (row && typeof row.material === 'string' && row.material !== '') words.set(`${area.unit}: ${solid.name}`, row.material);
    }
  }
  // The rooms are the config's own (mix.rooms), each with the layout's box of its area.
  const units = soundNumbers(world.sources.config).rooms.map((r) => r.unit);
  const rooms = layout.areas.filter((a) => a.bounds !== undefined && units.includes(a.unit)).map((a) => ({ unit: a.unit, box: a.bounds! }));
  const read = roomFaces(rooms, closingOf(layout.areas), (area, name) => words.get(`${area}: ${name}`) ?? null, ruled);
  return { ...read, materials: words.size };
}

/** The places of life of this walk: the list (./life-places.json), each place heard from its own area and those the walk's own layout joins to it. */
export function lifeOfWalk(world: World): LifePlace[] {
  return lifeOf((world.sources.layout as unknown as { areas: AreaJoins[] }).areas);
}

/**
 * The units of the walk in which no sound of life begins (the lead's ruling SB-43 of Dec 15, 2026, point 4, L1:
 * "while the walk's unit is the escape, no sound of life begins; one that began before plays on to its end").
 */
export const NO_LIFE_BEGINS_IN: readonly string[] = ['escape'];

/** Those units, read against the layout: one the layout does not have is refused, so that a unit renamed is named and the rule does not fall silent. */
export function noLifeInOf(areas: readonly { unit: string }[], units: readonly string[] = NO_LIFE_BEGINS_IN): string[] {
  for (const unit of units) if (!areas.some((a) => a.unit === unit)) throw new Error(`no sound of life begins in the unit "${unit}", which the layout does not have`);
  return [...units];
}

/** What is fixed for a walk. `life`: where the things of life could be; left out, the places of the list. */
export function voiceWorldOf(world: World, life: readonly LifePlace[] = lifeOfWalk(world), beds: readonly Bed[] = BEDS): VoiceWorld {
  const layout = world.sources.layout as unknown as { areas: { unit: string; floor_y?: unknown }[] };
  const { rooms, stops } = facesOf(world);
  const stopped = new Set(stops.map((s) => s.unit));
  const floorYM = new Map<string, number>();
  for (const area of layout.areas) if (finite(area.floor_y)) floorYM.set(area.unit, area.floor_y);
  return {
    tickSeconds: world.tickSeconds,
    numbers: soundNumbers(world.sources.config),
    beds,
    cues: cueRows(world.sources.cues),
    // A room with a face stopped on has no faces here: its ring waits for the ruling on that face.
    faces: new Map(rooms.filter((r) => !stopped.has(r.unit)).map((r) => [r.unit, r])),
    floorYM,
    placed: placedOf(world),
    runsAt: runsAtOfWalk(world, beds).runsAt,
    life,
    noLifeIn: noLifeInOf(layout.areas),
  };
}

const topOf = (shape: Shape): number => shape.centre[1] + (shape.kind === 'box' ? shape.size[1] : shape.heightM) / 2;

/** The row of the walk's table the walker stands at. */
export function standsOf(world: World, state: WorldState): Stands {
  const at = state.walker.table.at;
  for (const area of world.table.areas) {
    const row = area.states.find((s) => s.id === at);
    if (row) return row.room === undefined ? { at, unit: row.unit } : { at, unit: row.unit, room: row.room };
  }
  throw new Error(`the walk's table has no state ${at}`);
}

/** What the voice is handed at a tick: from the state after the tick, and what happened in it. */
export function voiceTickOf(world: World, state: WorldState, events: readonly TickEvent[]): VoiceTick {
  const stands = standsOf(world, state);
  const all = movingOf(world, state);
  const own = all.find((m) => m.system === stands.unit)?.moving;
  // The boat of the unit he stands in; where that unit has none, the first boat any unit hands the walk (the
  // landing's, which lies where it was left: the bed at it goes out as he walks from it).
  const boat = own?.floors[0] ?? all.flatMap((m) => m.moving.floors)[0];
  const waters = own?.waters ?? [];
  const places: Record<string, Vec3> = {};
  if (boat) places[BOAT_BED] = [boat.shape.centre[0], topOf(boat.shape), boat.shape.centre[2]];
  const walker = state.walker;
  return {
    tick: state.tick,
    head: walker.head,
    feet: walker.feet,
    stands,
    headUnder: walker.headUnder === true,
    waterYM: walker.waterYM,
    flashTicks: walker.flashTicks,
    events,
    places,
    lantern: lightAt(slotOf<HandsSlot>(state, HANDS), world),
    levelYM: stands.room !== undefined && waters.length > 0 ? Math.max(...waters.map((w) => topOf(w.shape))) : null,
  };
}
