// The crossing, drawn as grey stand-ins (src/core/draw.ts): every thing of area 2a of world/layout.json at its
// size and place, and the way of steps down off the broken end. The stone disc is the hands' thing in every
// state of the table (the lead's ruling 5, Dec 3, 2026, 4:00 AM MT): src/hands/ draws it where it lies found,
// and this folder does not. Nothing here is built (addendum 005, rule 55).
import type { FolderDrawing } from '../../core/draw.ts';
import { stillStandIns } from '../standins.ts';
import { UNIT, type CrossingSlot } from './system.ts';

export const drawing: FolderDrawing<CrossingSlot> = {
  slot: UNIT,
  draw: (_slot, _tick, world) => stillStandIns(world.sources, UNIT),
};
