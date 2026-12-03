// The landing, drawn as grey stand-ins (src/core/draw.ts): every thing of area 1 of world/layout.json at its
// size and place, the boat at its rest and the bow step. The machete and the lantern are the hands' things in
// every state of the table (the lead's ruling 5, Dec 3, 2026, 4:00 AM MT): src/hands/ draws them where they are
// found, and this folder draws neither. Nothing here is built (addendum 005, rule 55).
import type { FolderDrawing } from '../../core/draw.ts';
import { thingOf } from '../area.ts';
import { standInOf, stillStandIns } from '../standins.ts';
import { UNIT, type LandingSlot } from './system.ts';

export const drawing: FolderDrawing<LandingSlot> = {
  slot: UNIT,
  draw: (_slot, _tick, world) => [...stillStandIns(world.sources, UNIT), standInOf(UNIT, thingOf(world.sources, UNIT, 'boat'))],
};
