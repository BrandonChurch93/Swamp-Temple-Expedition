// The body shapes of the creatures that can be hit or lit (the lead's ruling of Dec 3, 2026, 2:43 AM MT, point 2):
// what the creatures hand over to the folders that swing a tool or hold up a light. The creatures' own systems
// read the same shapes when they report the acts on a creature, so that a hit counts against one body only.
//
// The alligator has none: it is never fought, and no act of the table names it.
import type { Vec3, World, WorldState } from '../walk/contract.ts';
import { SPIDER, spiderNumbers, spiderPose, type SpiderSlot } from './spider/rig.ts';

/** A body that an act of the table can be done to: a ball round it, the act's own words, and the tools the act asks for in a hand. */
export interface BodyShape {
  creature: string;
  verb: string;
  thing: string;
  tools: readonly string[];
  centre: Vec3;
  radiusM: number;
}

/** The spider's body as a ball: round the middle of its body at the tick, as wide as the body is long or across, whichever is more. */
export function spiderShapes(slot: SpiderSlot, tick: number, world: World): BodyShape[] {
  const n = spiderNumbers(world);
  const centre = spiderPose(slot, tick, world).p;
  const radiusM = Math.max(n.body[0], n.body[2]) / 2;
  return [n.hit, n.light].map((act) => ({ creature: SPIDER, verb: act.verb, thing: act.thing, tools: act.tools, centre, radiusM }));
}

/** Every body of a state that can be hit or lit. */
export function bodyShapes(state: WorldState, world: World): BodyShape[] {
  const spider = state.slots[SPIDER] as SpiderSlot | undefined;
  return spider ? spiderShapes(spider, state.tick, world) : [];
}
