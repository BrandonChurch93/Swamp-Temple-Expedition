// The causeway as it is drawn (src/core/draw.ts): the sample head as its built model where the layout has the
// thing it stands for (./sample/head.ts, hero_builder's; the lead's note n2340, Dec 4, 2026, 3:55 AM MT, point 2),
// the thick vines as the unit's slot has them, and a grey stand-in for every other thing of area 3 of
// world/layout.json. The head is handed in with no tier named: its list of files by tier goes with it, and the
// drawer draws the file of the page's tier, as it does for every built thing of the near scenes. A part that has
// a model hands in no stand-in.
import type { DrawThing, FolderDrawing } from '../../core/draw.ts';
import { cutStandIns, stillStandIns } from '../standins.ts';
import { sampleHead } from './sample/head.ts';
import { UNIT, type CausewaySlot } from './system.ts';

export const drawing: FolderDrawing<CausewaySlot> = {
  slot: UNIT,
  draw: (slot, _tick, world): DrawThing[] => {
    const head = sampleHead(world.sources);
    return [...stillStandIns(world.sources, UNIT).filter((thing) => thing.part !== head.part), ...cutStandIns(slot.vines, world, UNIT), head];
  },
};
