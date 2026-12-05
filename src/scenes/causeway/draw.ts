// The causeway as it is drawn (src/core/draw.ts): every head that has a built form as its model where the layout
// has the thing it stands for (./sample/head.ts: the sample head, the lead's note n2340, Dec 4, 2026, 3:55 AM MT,
// point 2; the other upright heads as variants of it, the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2),
// the plinths, the fallen heads and the stone floors and walls that have one (the steps, the paved way, the kerbs,
// the side walls and the wings: the lead's notes n2550 and n2570, Dec 4, 2026), the thick vines as the unit's slot has them, and a grey stand-in for every other thing of area 3 of
// world/layout.json. A head is handed in with no tier named: its list of files by tier goes with it, and the
// drawer draws the file of the page's tier, as it does for every built thing of the near scenes. A part that has
// a model hands in no stand-in.
import type { DrawThing, FolderDrawing } from '../../core/draw.ts';
import { cutStandIns, stillStandIns } from '../standins.ts';
import { builtHeads } from './sample/head.ts';
import { UNIT, type CausewaySlot } from './system.ts';

export const drawing: FolderDrawing<CausewaySlot> = {
  slot: UNIT,
  draw: (slot, _tick, world): DrawThing[] => {
    const heads = builtHeads(world.sources);
    const built = new Set(heads.map((head) => head.part));
    return [...stillStandIns(world.sources, UNIT).filter((thing) => !built.has(thing.part)), ...cutStandIns(slot.vines, world, UNIT), ...heads];
  },
};
