// What a scene reads of the hands, in one place (the lead's ruling of Dec 3, 2026, 2:43 AM MT, point 3). The
// hands' places come from the tick. Who holds what comes from what `src/hands/` exports (../hands/shapes.ts),
// as the hands stood after the tick before (the scenes step before the hands); in a world without the hands'
// system (a test of the scenes alone) the hand is the one the config gives the thing.
import { HANDS, handsWith, type HandsSlot } from '../hands/shapes.ts';
import type { HandName, TickContext, Vec3 } from '../walk/contract.ts';
import { ownMoveM } from '../walk/geometry.ts';

export const HAND_NAMES: readonly HandName[] = ['main', 'other'];

export interface HandNow {
  name: HandName;
  /** Where the hand is, and where it was a tick ago, in the layout's frame. */
  p: Vec3;
  was: Vec3;
  /** How fast it moves by itself, in metres a second: against the body that carries it, not in the world (../walk/geometry.ts, ownMoveM). */
  mps: number;
  grips: boolean;
  letGo: boolean;
}

/** The two hands at a tick. */
export function handsNow(tick: TickContext): HandNow[] {
  return HAND_NAMES.map((name) => {
    const p = tick.walker.hands[name].p;
    const was = tick.before.walker.hands[name].p;
    return { name, p, was, mps: ownMoveM(p, tick.walker, was, tick.before.walker) / tick.world.tickSeconds, grips: tick.walker.grip[name], letGo: tick.letGo[name] };
  });
}

/**
 * The hands that hold a thing the table has in the hand: the hands the hands' slot says hold it, whichever they
 * are; without the hands' system, or where its slot names no hand yet, the hand the config gives the thing, or both.
 */
export function holding(tick: TickContext, thing: string): HandNow[] {
  if (tick.table().tools[thing] !== 'hand') return [];
  const slot = tick.before.slots[HANDS] as HandsSlot | undefined;
  const held = slot ? handsWith(slot, thing) : [];
  if (held.length > 0) return handsNow(tick).filter((h) => held.includes(h.name));
  const hand = tick.world.sources.config.hands.items[thing]?.hand;
  return handsNow(tick).filter((h) => hand === h.name || !HAND_NAMES.includes(hand as HandName));
}
