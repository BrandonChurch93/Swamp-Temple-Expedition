// The escape (area 9) as grey stand-ins: every thing world/layout.json names for it, at its size and place: the
// flat boat where it has been carried to along its line, the wave gone on with it, the blocks of the hall where
// they fell. The round door is the gate's to draw; the creatures are the creatures'.
import type { FolderDrawing } from '../../core/draw.ts';
import { drawThings, standIn } from '../logrun/blockout.ts';
import { boatBy, boatOf, mechanism, travelBy, travellers, UNIT, type EscapeSlot } from './system.ts';

export const drawing: FolderDrawing<EscapeSlot | undefined> = {
  slot: UNIT,
  draw(part, _tick, world) {
    const slot = part ?? mechanism.rest(world);
    const boat = boatOf(world.sources).part;
    const moved = travellers(world);
    return drawThings(world.sources, UNIT, (thing) => {
      if (thing.part === boat) return [standIn(thing, boatBy(slot, world.sources))];
      const of = moved.find((m) => m.thing.part === thing.part);
      return of ? [standIn(thing, travelBy(slot, world, of))] : undefined;
    });
  },
};
