// The causeway, drawn as grey stand-ins (src/core/draw.ts): every thing of area 3 of world/layout.json at its
// size and place, and the thick vines as the unit's slot has it. Nothing here is built (addendum 005, rule 55).
import type { FolderDrawing } from '../../core/draw.ts';
import { cutStandIns, stillStandIns } from '../standins.ts';
import { UNIT, type CausewaySlot } from './system.ts';

export const drawing: FolderDrawing<CausewaySlot> = {
  slot: UNIT,
  draw: (slot, _tick, world) => [...stillStandIns(world.sources, UNIT), ...cutStandIns(slot.vines, world, UNIT)],
};
