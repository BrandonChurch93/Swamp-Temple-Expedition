// The walker's own mark on the water (kit/04-LOOK.md, The water: "It answers everything: rings round the walker";
// what gives it away: "water that does not move when the walker does"; the lead's note of Dec 4, 2026, 10:24 AM MT,
// point 1). The walk gives the mark and draws nothing of it: at every tick where his body cuts a water's surface it
// lays, into a slot of its own in the one state, where he meets the water, which way he moves, how fast, and how
// deep he stands. ./draw.ts hands that slot to the engine's member for the marks on the water, and the look draws
// them in the water's own surface.
//
// There is no mark on a dry floor, none on a floor that moves (the two boats, and nothing else), and none while his
// head is under: then nothing of him cuts the surface. The slot is there only at a tick that has a mark, so a state
// in which he stands dry is the same bytes as before the slot.
//
// Nothing here is a number of its own: how strong the mark is, is the share of him that stands under the water,
// from his soles (none) to his eyes (all), read from the state.
//
// The rings he leaves behind (the lead's note of Dec 4, 2026, 12:15 PM MT): a mark that only travels with his legs
// leaves the water still behind him, so the walk keeps a list of his rings in the same slot, beside the mark. A
// ring is born where he has a mark, with that mark's unit, place and strength, and with no heading and no speed:
// - at each step of his that falls in water;
// - at the tick he comes to a stand in water after moving;
// - at the tick his mark begins: his first cutting of a surface, his head coming up, his stepping off a floor that
//   moves into the water;
// - at the tick he is put into water: the state as it is made, and a set-back.
// One ring of his body a tick at most, and at most one for each hand whose act that tick's list holds (the rings
// of his hands, below). A ring leaves the list when it is older than walk.ringKeepSeconds, wherever he is by
// then, and a set-back takes none away. The list is made from the ticks alone. The slot is there while he has a
// mark or a ring is left, of his body or of a hand: a state in which he has never stood in water, and never drew
// a hand through one, holds no such slot.
//
// The rings of his hands (the lead's ruling HR-1 of Dec 14, 2026): a hand drawn through a water's surface leaves a
// ring too. The act is found once, by the scenes, and the walk only carries it (src/scenes/water.ts; the lead's
// ruling of Dec 3, 2026, 6:28 AM MT): at the point of the tick where his body's rings are made, the walk reads the
// tick's own list for the act with its place, and a ring is born at that place in that same tick, whether his feet
// stand in water or not. The act is known in the list by the table's row of it (./everywhere.ts), never by the
// name of a sound; its place is the one the list gives with the act's cue, the only place the list has of it. The
// list does not say which hand it was, so the giver of the ring is one name for both hands. Its unit is that of
// the state of the table he is in, as his body's ring has it: the list gives no unit of the water. Its strength
// is walk.handRingStrength. These rings stand in a list of their own in the same slot, beside his body's, which
// stays as it was; they leave by walk.ringKeepSeconds as his body's do, and are made from the ticks alone.
// Of the rings of his hands the walk hands on to be drawn the newest walk.handRingMax at most (the lead's ruling
// HR-3 of Dec 14, 2026), so that they do not crowd his body's out of the rings the water draws; his mark and his
// body's rings are handed on whole, and the list in the slot is not cut: it stays whole until the rings leave.
import type { Floor, TickEvent, Vec3, WalkerPart, World } from './contract.ts';
import { headingOf, inside, topOf } from './geometry.ts';
import { headUnder } from './steps.ts';

/** The walk's own slot in `state.slots`: the walker's mark on the water at this tick, and the rings he has left. No system may take the name. */
export const WALKER_SLOT = 'walker on water';
/** The name of the giver in a mark: the walker's body. */
export const WALKER_PART = 'walker';
/** The name of the giver in a ring of a hand: a hand of the walker, either of the two (the tick's list does not say which). */
export const HAND_PART = 'walker hand';
/** The act that leaves a hand's ring: the verb and the thing of the table's own row, which ./everywhere.ts makes from these words. */
export const HAND_ACT = { verb: 'hand through', thing: 'water' } as const;

/** What the slot holds: read from the walker as he stands at the tick's end, and from his own moving in the tick. */
export interface WalkerOnWater {
  /** The unit of the state of the table he is in. */
  unit: string;
  /** Where his body meets the water: over his feet, at the surface. */
  at: Vec3;
  /** How deep he stands: the surface less the floor under his feet, in metres. */
  depthM: number;
  /** How strong the mark is, from 0 to 1: the share of him that stands under the water, from his soles to his eyes. */
  strength: number;
  /** Which way his own moving went in this tick, in plan, in degrees, as `yawOf` reads a turn. Left out: he did not move. */
  headingDeg?: number;
  /** How fast his own moving went, in metres a second. Left out: he did not move. */
  speedMps?: number;
}

/** A ring he has left on the water: where it was born, at which tick, and how strong his mark was then. It does not move. */
export interface WalkerRing {
  unit: string;
  at: Vec3;
  bornTick: number;
  strength: number;
}

/** What the walk's own slot holds: his mark of this tick, while he has one, the rings his body has left, while any is kept, and the rings of his hands, while any is kept. */
export interface WalkerWater {
  mark?: WalkerOnWater;
  rings?: readonly WalkerRing[];
  /** The rings his hands have left, oldest first: a ring's keys, the strength the config's. Left out while none is kept. */
  handRings?: readonly WalkerRing[];
}

/** A mark as the engine's member takes it (src/core/draw.ts, WaterMark): these keys and no other. */
export interface WalkerWaterMark {
  part: string;
  unit: string;
  at: Vec3;
  bornTick: number;
  strength: number;
  headingDeg?: number;
  speedMps?: number;
}

/** Whether he stands on a floor that moves: one of them lies under his feet, with its top where they stand. */
function onMovingFloor(walker: Pick<WalkerPart, 'feet'>, floors: readonly Floor[], epsM: number): boolean {
  return floors.some((f) => inside(f.shape, walker.feet[0], walker.feet[2]) && Math.abs(topOf(f.shape) - walker.feet[1]) <= epsM);
}

/**
 * The slot at a tick, or null where he gives no mark. `walker` is he as he stands at the tick's end; `movingFloors`
 * the floors that move, as they stand then; `movedM` what his own moving covered in the tick, in plan (x, z), or
 * null where he was put somewhere (the state as it is made; a set-back).
 */
export function walkerOnWater(world: World, walker: Pick<WalkerPart, 'feet' | 'head' | 'waterYM' | 'depthM' | 'table'>, movingFloors: readonly Floor[], movedM: readonly [number, number] | null, epsM: number): WalkerOnWater | null {
  if (walker.waterYM === null || !(walker.depthM > 0)) return null;
  if (headUnder({ eyesYM: walker.head.p[1], waterYM: walker.waterYM })) return null;
  if (onMovingFloor(walker, movingFloors, epsM)) return null;
  const unit = world.table.areas.flatMap((a) => a.states).find((s) => s.id === walker.table.at)?.unit;
  if (unit === undefined) throw new Error(`The walk: the table has no state \`${walker.table.at}\`, in which the walker stands in water.`);
  const tallM = walker.head.p[1] - walker.feet[1];
  const strength = tallM > 0 ? Math.min(1, walker.depthM / tallM) : 1;
  const wentM = movedM === null ? 0 : Math.hypot(movedM[0], movedM[1]);
  return {
    unit,
    at: [walker.feet[0], walker.waterYM, walker.feet[2]],
    depthM: walker.depthM,
    strength,
    ...(movedM !== null && wentM > 0 ? { headingDeg: headingOf(movedM[0], movedM[1]), speedMps: wentM / world.tickSeconds } : {}),
  };
}

/** How many ticks a ring is kept: walk.ringKeepSeconds on the fixed clock. */
export function ringKeepTicks(world: World): number {
  return Math.round(world.sources.config.walk.ringKeepSeconds / world.tickSeconds);
}

/**
 * Whether a ring is born at a tick. `mark` is his mark of the tick (none: no ring); `was` his mark of the tick
 * before; `stepFell` whether a step of his fell in the tick; `put` whether he was put where he stands (the state
 * as it is made; a set-back).
 */
export function ringBorn(mark: WalkerOnWater | null, was: WalkerOnWater | undefined, stepFell: boolean, put: boolean): boolean {
  if (mark === null) return false;
  // He is put into the water, or his mark begins: his first cutting of the surface, or his head coming up.
  if (put || was === undefined) return true;
  // A step of his falls in the water.
  if (stepFell) return true;
  // He comes to a stand after moving.
  return was.speedMps !== undefined && mark.speedMps === undefined;
}

/** The list of his rings at a tick: those of the tick before that are not older than the config keeps them, and the one born now. */
export function ringsOf(world: World, before: readonly WalkerRing[] | undefined, tick: number, mark: WalkerOnWater | null, born: boolean): WalkerRing[] {
  const keep = ringKeepTicks(world);
  const kept = (before ?? []).filter((r) => tick - r.bornTick <= keep);
  if (!born || mark === null) return kept;
  return [...kept, { unit: mark.unit, at: [mark.at[0], mark.at[1], mark.at[2]], bornTick: tick, strength: mark.strength }];
}

const handRows = new WeakMap<object, string | undefined>();
/** The id of the table's row of the hand's act (HAND_ACT); undefined in a table that has none: no state of it stands in water. */
export function handActRow(world: World): string | undefined {
  if (!handRows.has(world.table)) handRows.set(world.table, world.table.free.find((f) => f.verb === HAND_ACT.verb && f.thing === HAND_ACT.thing)?.id);
  return handRows.get(world.table);
}

/**
 * The places of the hands' acts in a tick's list, in the list's order: one for each act of the table's row that
 * the list holds. The act is the list's row of the kind `table` that names the row's id; its place is that of the
 * first cue the same act gave after it (the walk lays an act's place into the list with its cues, ./state.ts, and
 * nowhere else). An act whose cue came with no place has none, and gives none.
 */
export function handActsIn(world: World, events: readonly TickEvent[]): Vec3[] {
  const row = handActRow(world);
  const out: Vec3[] = [];
  if (row === undefined) return out;
  let open = false;
  for (const e of events) {
    if (e.kind === 'table') open = e.act === row && e.event.kind === 'free';
    else if (open && e.kind === 'cue' && e.from === row && e.p !== undefined) {
      out.push([e.p[0], e.p[1], e.p[2]]);
      open = false;
    }
  }
  return out;
}

/**
 * The list of his hands' rings at a tick: those of the tick before that are not older than the config keeps them,
 * and after them one born now at each place of `acts` (handActsIn), in their order. `at` is the state of the
 * table he is in at the tick's end: a ring born now has that state's unit, and the config's strength.
 */
export function handRingsOf(world: World, before: readonly WalkerRing[] | undefined, tick: number, at: string, acts: readonly Vec3[]): WalkerRing[] {
  const keep = ringKeepTicks(world);
  const kept = (before ?? []).filter((r) => tick - r.bornTick <= keep);
  if (acts.length === 0) return kept;
  const unit = world.table.areas.flatMap((a) => a.states).find((s) => s.id === at)?.unit;
  if (unit === undefined) throw new Error(`The walk: the table has no state \`${at}\`, in which a hand of the walker went through a water.`);
  const strength = world.sources.config.walk.handRingStrength;
  return [...kept, ...acts.map((p): WalkerRing => ({ unit, at: [p[0], p[1], p[2]], bornTick: tick, strength }))];
}

/**
 * The rings of his hands that are handed on to be drawn: the newest walk.handRingMax of the list at most, in the
 * list's own order, oldest first. The list is in the order of birth, so the newest are its last.
 */
export function handRingsHanded(world: World, rings: readonly WalkerRing[]): readonly WalkerRing[] {
  const most = world.sources.config.walk.handRingMax;
  return rings.length <= most ? rings : rings.slice(rings.length - most);
}

/**
 * The marks of the slot at a tick, for the engine's member: his mark of the tick first, while he stands in water,
 * after it the rings his body has left, oldest first, and after them the newest rings of his hands, at most
 * walk.handRingMax of them, oldest first; none where the slot is not there. A walker who moves hands his mark anew
 * at every tick, born at that tick, with his heading and speed; one who stands hands it without the two. A ring
 * keeps the tick it was born at, and has neither.
 */
export function marksOf(slot: WalkerWater | undefined, tick: number, world: World): WalkerWaterMark[] {
  if (slot === undefined) return [];
  const mark = slot.mark;
  const now: WalkerWaterMark[] = mark === undefined ? [] : [{
    part: WALKER_PART,
    unit: mark.unit,
    at: [mark.at[0], mark.at[1], mark.at[2]],
    bornTick: tick,
    strength: mark.strength,
    ...(mark.headingDeg === undefined || mark.speedMps === undefined ? {} : { headingDeg: mark.headingDeg, speedMps: mark.speedMps }),
  }];
  const ring = (part: string) => (r: WalkerRing): WalkerWaterMark => ({ part, unit: r.unit, at: [r.at[0], r.at[1], r.at[2]], bornTick: r.bornTick, strength: r.strength });
  return [...now, ...(slot.rings ?? []).map(ring(WALKER_PART)), ...handRingsHanded(world, slot.handRings ?? []).map(ring(HAND_PART))];
}
