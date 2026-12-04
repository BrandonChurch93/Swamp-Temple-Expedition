// The landing, drawn as grey stand-ins (src/core/draw.ts): every thing of area 1 of world/layout.json at its
// size and place, the boat where it is at the tick (gliding in, or at its rest) and the bow step. The machete and the lantern are the hands' things in
// every state of the table (the lead's ruling 5, Dec 3, 2026, 4:00 AM MT): src/hands/ draws them where they are
// found, and this folder draws neither. Nothing here is built (addendum 005, rule 55).
import type { FolderDrawing } from '../../core/draw.ts';
import { thingOf } from '../area.ts';
import { standInOf, stillStandIns } from '../standins.ts';
import { UNIT, boatAway, boatHere, type LandingSlot } from './system.ts';

export const drawing: FolderDrawing<LandingSlot> = {
  slot: UNIT,
  // One flat boat (addendum 009, rule 12): drawn here until it stands at the foot of the flight, and not after.
  draw: (slot, tick, world) => [...stillStandIns(world.sources, UNIT), ...(boatHere(slot, world) ? [standInOf(UNIT, thingOf(world.sources, UNIT, 'boat'), { by: boatAway(slot, tick, world.sources) })] : [])],
};
