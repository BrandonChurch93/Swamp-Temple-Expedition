// The flooded room (area 7) as grey stand-ins: every thing world/layout.json names for it, at its size and place.
// The far door and the head it carries stand where the slot has them: in place, on their way down, or sunk by the
// whole of the layout's travel.
import type { FolderDrawing } from '../../core/draw.ts';
import { drawThings, standIn } from '../logrun/blockout.ts';
import { mechanism, sinkersOf, sunkBy, UNIT, type FloodedSlot } from './system.ts';

export const drawing: FolderDrawing<FloodedSlot | undefined> = {
  slot: UNIT,
  draw(part, _tick, world) {
    const slot = part ?? mechanism.rest(world);
    const sinkers = sinkersOf(world.sources, world.table);
    return drawThings(world.sources, UNIT, (thing) => (sinkers.some((s) => s.part === thing.part) ? [standIn(thing, sunkBy(slot, thing))] : undefined));
  },
};
