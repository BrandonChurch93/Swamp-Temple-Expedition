// What a scene reads of the hands, in one place (the lead's ruling of Dec 3, 2026, 2:43 AM MT, point 3): until
// `src/hands/` is on `main`, the hands' places and what they grip come from the tick. When the hands export
// who holds what, this file changes and no scene does.
import type { HandName, TickContext, Vec3 } from '../walk/contract.ts';

export const HAND_NAMES: readonly HandName[] = ['main', 'other'];

export interface HandNow {
  name: HandName;
  /** Where the hand is, and where it was a tick ago, in the layout's frame. */
  p: Vec3;
  was: Vec3;
  /** How fast it moves, in metres a second. */
  mps: number;
  grips: boolean;
  letGo: boolean;
}

/** The two hands at a tick. */
export function handsNow(tick: TickContext): HandNow[] {
  return HAND_NAMES.map((name) => {
    const p = tick.walker.hands[name].p;
    const was = tick.before.walker.hands[name].p;
    return { name, p, was, mps: Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]) / tick.world.tickSeconds, grips: tick.walker.grip[name], letGo: tick.letGo[name] };
  });
}

/** The hands that hold a thing the table has in the hand: the hand the config gives the thing, or both. */
export function holding(tick: TickContext, thing: string): HandNow[] {
  if (tick.table().tools[thing] !== 'hand') return [];
  const hand = tick.world.sources.config.hands.items[thing]?.hand;
  return handsNow(tick).filter((h) => hand === h.name || !HAND_NAMES.includes(hand as HandName));
}
