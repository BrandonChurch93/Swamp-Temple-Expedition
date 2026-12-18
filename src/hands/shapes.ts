// What the hands hand over to the other folders (the lead's ruling, Dec 3, 2026, 2:43 AM MT, point 2): the
// shapes of the two hands, of the machete's swing and of the lantern held up, and which hand holds what.
// A scene or a creature imports from this file and from no other file of src/hands/. Every function takes the
// hands' slot of the one state: `handsOf(state)` for a state, `handsOf(tick.before)` inside a system's step
// (the scenes step before the hands, so that is the hands as the walker last saw them).
import type { Shape, TickContext, Vec3, World, WorldState } from '../walk/contract.ts';
import { headingOf, yawOf } from '../walk/geometry.ts';
import { slotOf } from '../walk/state.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import type { HandsSlot } from './slot.ts';
import { stoneIn } from './stones.ts';

export { HANDS, HAND_NAMES, type HandName } from './numbers.ts';
export type { HandsSlot } from './slot.ts';

/** The hands' slot of a state. */
export const handsOf = (state: WorldState): HandsSlot => slotOf<HandsSlot>(state, HANDS);

/** The shape of a hand: the box of its stand-in, turned to the hand's heading. */
export function handShape(slot: HandsSlot, world: World, hand: HandName, pose = slot.hands[hand].pose): Shape {
  const size = buildOf(world).handSizeM;
  // The box of the walk turns about y alone: the hand's longest side stands for all three, so that the shape holds the hand however it is turned.
  const side = Math.max(size[0], size[1], size[2]);
  return { kind: 'box', centre: [pose.p[0], pose.p[1], pose.p[2]], size: [side, side, side], turnYDeg: yawOf(pose.q) };
}

/** Occupancy is last tick's; contact must be at the palm closing now, not where it was. */
export function journalPalm(tick: TickContext, hand: HandName): Shape | null {
  const slot = handsOf(tick.before);
  if (!tick.gripped[hand] || slot.journal || slot.hands[hand].holds !== null ||
      slot.spanner?.hand === hand || stoneIn(slot.stones, hand)) return null;
  return handShape(slot, tick.world, hand, tick.walker.hands[hand]);
}

/** The shapes of the two hands. */
export const handShapes = (slot: HandsSlot, world: World): Record<HandName, Shape> => ({ main: handShape(slot, world, 'main'), other: handShape(slot, world, 'other') });

/** Where each hand is, in the world. */
export const handPlaces = (slot: HandsSlot): Record<HandName, Vec3> => ({ main: [...slot.hands.main.pose.p], other: [...slot.hands.other.pose.p] });

/** Which hand holds what: the id of the thing in each hand, or null. A thing carried in both hands stands in both. */
export const holding = (slot: HandsSlot): Record<HandName, string | null> => ({ main: slot.hands.main.holds, other: slot.hands.other.holds });

/** The hands that hold a thing, the main hand first; empty where no hand holds it. */
export const handsWith = (slot: HandsSlot, thing: string): HandName[] => HAND_NAMES.filter((h) => slot.hands[h].holds === thing);

/** The blade of the machete as a box of the walk, from where it leaves the grip to its tip. Null while no hand holds the machete. */
export function bladeShape(slot: HandsSlot, world: World): Shape | null {
  if (!slot.blade) return null;
  const n = buildOf(world);
  const { from, tip } = slot.blade;
  const wide = Math.max(n.macheteBladeM[0], n.macheteBladeM[1]);
  const [dx, dy, dz] = [tip[0] - from[0], tip[1] - from[1], tip[2] - from[2]];
  const along = Math.hypot(dx, dz);
  return {
    kind: 'box',
    centre: [(from[0] + tip[0]) / 2, (from[1] + tip[1]) / 2, (from[2] + tip[2]) / 2],
    size: [wide, Math.max(wide, Math.abs(dy)), Math.max(wide, along)],
    turnYDeg: along < 1e-9 ? 0 : headingOf(dx, dz),
  };
}

/** The swing of the machete: the blade's shape while its tip moves at hands.build.swingMinSpeedMps or faster. Null otherwise. */
export const swingShape = (slot: HandsSlot, world: World): Shape | null => (slot.blade?.swings ? bladeShape(slot, world) : null);

/** The speed of the tip of the machete's blade, in metres a second; 0 while no hand holds it. */
export const swingSpeedMps = (slot: HandsSlot): number => slot.blade?.speedMps ?? 0;

/** The lantern in a hand, as a round shape of the walk. Null while no hand holds it. */
export function lanternInHandShape(slot: HandsSlot, world: World): Shape | null {
  if (!slot.light) return null;
  const size = buildOf(world).lanternBodyM;
  return { kind: 'round', centre: [...slot.light.at], radiusM: Math.max(size[0], size[2]) / 2, heightM: size[1] };
}

/** The lantern held up: its shape while the hand that holds it is no more than hands.build.lanternUpBelowEyesM below the walker's eyes. Null otherwise. */
export const lanternShape = (slot: HandsSlot, world: World): Shape | null => (slot.light?.up ? lanternInHandShape(slot, world) : null);

/** Whether the lantern lights: it does in a hand and on the belt hook (hands.items.lantern.ridesAt: where it keeps lighting). Its place, or null. */
export function lightAt(slot: HandsSlot, world: World): Vec3 | null {
  const thing = slot.things[buildOf(world).lightThing];
  return thing && thing.pose && (thing.place === 'hand' || thing.place === 'rides' || thing.place === 'found' || thing.place === 'down') ? [...thing.pose.p] : null;
}
