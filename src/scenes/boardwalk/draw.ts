// The boardwalk, drawn as grey stand-ins (src/core/draw.ts): every thing of area 2 of world/layout.json at its
// size and place, and the vine curtain as the unit's slot has it. Nothing here is built (addendum 005, rule 55).
import type { FolderDrawing } from '../../core/draw.ts';
import { cutStandIns, stillStandIns } from '../standins.ts';
import { UNIT, type BoardwalkSlot } from './system.ts';

export const drawing: FolderDrawing<BoardwalkSlot> = {
  slot: UNIT,
  draw: (slot, _tick, world) => [...stillStandIns(world.sources, UNIT), ...cutStandIns(slot.curtain, world, UNIT)],
};
