// The landing, drawn as grey stand-ins (src/core/draw.ts): every thing of area 1 of world/layout.json at its
// size and place, the boat at its rest, the bow step, and the machete and the lantern at the mooring post while
// the table has them as found. Nothing here is built (addendum 005, rule 55).
import type { FolderDrawing } from '../../core/draw.ts';
import { partOf, thingOf } from '../area.ts';
import { shapeStandIn, standInOf, stillStandIns } from '../standins.ts';
import { UNIT, toolShape, type LandingSlot } from './system.ts';

export const drawing: FolderDrawing<LandingSlot> = {
  slot: UNIT,
  draw: (slot, _tick, world) => {
    const post = partOf(UNIT, thingOf(world.sources, UNIT, 'post').name);
    return [
      ...stillStandIns(world.sources, UNIT),
      standInOf(UNIT, thingOf(world.sources, UNIT, 'boat')),
      ...Object.keys(slot).filter((tool) => slot[tool]).map((tool) => shapeStandIn(UNIT, post, toolShape(world.sources, tool), tool)),
    ];
  },
};
