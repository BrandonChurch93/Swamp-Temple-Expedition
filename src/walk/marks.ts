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
import type { Floor, Vec3, WalkerPart, World } from './contract.ts';
import { headingOf, inside, topOf } from './geometry.ts';
import { headUnder } from './steps.ts';

/** The walk's own slot in `state.slots`: the walker's mark on the water at this tick. No system may take the name. */
export const WALKER_SLOT = 'walker on water';
/** The name of the giver in a mark: the walker's body. */
export const WALKER_PART = 'walker';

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

/**
 * The marks of a slot at a tick, for the engine's member: one while he stands in water, none where the slot is
 * not there. A walker who moves hands his mark anew at every tick, born at that tick, with his heading and speed;
 * one who stands hands it without the two.
 */
export function marksOf(slot: WalkerOnWater | undefined, tick: number): WalkerWaterMark[] {
  if (slot === undefined) return [];
  return [{
    part: WALKER_PART,
    unit: slot.unit,
    at: [slot.at[0], slot.at[1], slot.at[2]],
    bornTick: tick,
    strength: slot.strength,
    ...(slot.headingDeg === undefined || slot.speedMps === undefined ? {} : { headingDeg: slot.headingDeg, speedMps: slot.speedMps }),
  }];
}
