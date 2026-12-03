// The one place where the creatures read the walker's hands (the lead's ruling of Dec 3, 2026, 2:43 AM MT, points
// 2 and 3). src/hands/ hands over the shape of the machete's blade in a hand and of the lantern held up
// (src/hands/shapes.ts, and no other file of that folder); a creature reads them through this function and
// nowhere else, so that a change to the hands' exports is made here.
//
// The hands are read from the state of the tick before, as src/hands/shapes.ts asks of a system's step: the
// order in which the folders' systems step changes nothing then. A state that has no hands in it (a test's world
// without them) has no blade and no light.
import type { Shape, Vec3, World, WorldState } from '../walk/contract.ts';
import { HANDS, bladeShape, handsOf, lanternShape } from '../hands/shapes.ts';

/** What the creatures read of the hands at a tick. */
export interface HandsRead {
  /** The middle of the machete's blade. Null while no hand holds the machete. */
  blade: Vec3 | null;
  /** The lantern held up: its middle. Null while it is not held up. */
  light: Vec3 | null;
}

const middle = (shape: Shape): Vec3 => [shape.centre[0], shape.centre[1], shape.centre[2]];

export function handsRead(before: WorldState, world: World): HandsRead {
  if (!Object.hasOwn(before.slots, HANDS)) return { blade: null, light: null };
  const slot = handsOf(before);
  const blade = bladeShape(slot, world);
  const lamp = lanternShape(slot, world);
  return { blade: blade ? middle(blade) : null, light: lamp ? middle(lamp) : null };
}
