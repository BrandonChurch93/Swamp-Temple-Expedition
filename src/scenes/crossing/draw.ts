// The crossing, drawn as grey stand-ins (src/core/draw.ts): every thing of area 2a of world/layout.json at its
// size and place, the way of steps down off the broken end, and the stone disc while it lies in the shallows.
// Nothing here is built (addendum 005, rule 55).
import type { FolderDrawing } from '../../core/draw.ts';
import { thingOf } from '../area.ts';
import { standInOf, stillStandIns } from '../standins.ts';
import { UNIT, type CrossingSlot } from './system.ts';

export const drawing: FolderDrawing<CrossingSlot> = {
  slot: UNIT,
  draw: (slot, _tick, world) => [...stillStandIns(world.sources, UNIT), ...(slot.disc ? [standInOf(UNIT, thingOf(world.sources, UNIT, 'disc'))] : [])],
};
