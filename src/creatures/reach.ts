// The body shapes of the creatures that can be hit or lit (the lead's ruling of Dec 3, 2026, 2:43 AM MT, point 2):
// what the creatures hand over to the folders that swing a tool or hold up a light. The creatures' own systems
// read the same shapes when they report the acts on a creature, so that a hit counts against one body only.
//
// The alligator has none: it is never fought, and no act of the table names it.
import type { Vec3, World, WorldState } from '../walk/contract.ts';
import { add, scale, sub, turned } from './math.ts';
import { SPIDER, bodyPieces, spiderNumbers, spiderPose, type SpiderPose, type SpiderSlot } from './spider/rig.ts';

/** A body that an act of the table can be done to: a ball round it, the act's own words, and the tools the act asks for in a hand. */
export interface BodyShape {
  creature: string;
  verb: string;
  thing: string;
  tools: readonly string[];
  centre: Vec3;
  radiusM: number;
}

/**
 * The spider's body as a ball: round the middle of its body as it is drawn at the tick, as wide as the body is long
 * or across, whichever is more. What is drawn is what is hit (the lead's ruling of Dec 3, 2026, 7:25 AM MT): the
 * middle lies half way between the front end of the front piece and the far end of the abdomen, and so goes with
 * the abdomen as it turns on its joint. Where the abdomen stands unturned it is the body's own middle, to the last figure.
 * `pose` is the pose of that slot at that tick where the caller has made it already (the spider's own system: one
 * pose a tick); left out, it is made here.
 */
export function spiderShapes(slot: SpiderSlot, tick: number, world: World, pose: SpiderPose = spiderPose(slot, tick, world)): BodyShape[] {
  const n = spiderNumbers(world);
  // Where the abdomen's far end is, turned by so much: the body's own middle is half way from the front end to it while it is unturned.
  const farEnd = (abdomenDeg: number): Vec3 => {
    const abdomen = bodyPieces(pose.p, pose.q, abdomenDeg, n)[1];
    return add(abdomen.p, turned(abdomen.q, [0, 0, abdomen.size[2] / 2]));
  };
  const centre = add(pose.p, scale(sub(farEnd(pose.abdomenDeg), farEnd(0)), 1 / 2));
  const radiusM = Math.max(n.body[0], n.body[2]) / 2;
  return [n.hit, n.light].map((act) => ({ creature: SPIDER, verb: act.verb, thing: act.thing, tools: act.tools, centre, radiusM }));
}

/** Every body of a state that can be hit or lit. */
export function bodyShapes(state: WorldState, world: World): BodyShape[] {
  const spider = state.slots[SPIDER] as SpiderSlot | undefined;
  // A spider the flood has taken (./spider/rig.ts, `taken`) is no body to hit or to light.
  return spider && !spider.taken ? spiderShapes(spider, state.tick, world) : [];
}
