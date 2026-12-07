// The causeway as it is drawn (src/core/draw.ts): every head that has a built form as its model where the layout
// has the thing it stands for (./sample/head.ts: the sample head, the lead's note n2340, Dec 4, 2026, 3:55 AM MT,
// point 2; the other upright heads as variants of it, the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2),
// the plinths, the fallen heads and the stone floors and walls that have one (the steps, the paved way, the kerbs,
// the side walls and the wings: the lead's notes n2550 and n2570, Dec 4, 2026), the thick vines as the unit's slot has them, and a grey stand-in for every other thing of area 3 of
// world/layout.json. A head is handed in with no tier named: its list of files by tier goes with it, and the
// drawer draws the file of the page's tier, as it does for every built thing of the near scenes. A part that has
// a model hands in no stand-in.
// The thick vines are scenes_near_builder's to build (the lead's notes n2660 and n2740, Dec 4, 2026): its table
// (`units.causeway.build.vinesModels`) says which files there are, by its own names. Here each row of that table is
// drawn at the state its piece names (a row with no piece, or the whole piece, while the vines are whole; the cut
// piece from the cut on), and where the table has no row for a state, the grey pieces of the slot stand as before.
// Nothing here knows where a stem or a leaf lies: that is the file's.
import type { BuiltModel, DrawThing, FolderDrawing } from '../../core/draw.ts';
import type { WalkSources } from '../../walk/sources.ts';
import vinesTable from '../../../public/models/boardwalk/causeway.models.json';
import { buildOf, type UnitBuild } from '../area.ts';
import { builtModels, PIECES, type ModelTable } from '../boardwalk/models.ts';
import { cutStandIns, stillStandIns } from '../standins.ts';
import { builtHeads } from './sample/head.ts';
import { UNIT, type CausewaySlot } from './system.ts';

/** The built files of the thick vines that stand at a state of the cut, as scenes_near_builder's table names them: none where the table has no row for that state. */
export function builtVines(sources: WalkSources, cut: boolean): BuiltModel[] {
  const all = builtModels(vinesTable as ModelTable, buildOf<UnitBuild & { vinesModels: string }>(sources, UNIT).vinesModels);
  return all.filter((model) => (cut ? model.piece === PIECES.cut : model.piece !== PIECES.cut));
}

export const drawing: FolderDrawing<CausewaySlot> = {
  slot: UNIT,
  draw: (slot, _tick, world): DrawThing[] => {
    const heads = builtHeads(world.sources);
    const vines = builtVines(world.sources, slot.vines.cut);
    const built = new Set([...heads, ...vines].map((model) => model.part));
    return [...stillStandIns(world.sources, UNIT).filter((thing) => !built.has(thing.part)), ...cutStandIns(slot.vines, world, UNIT).filter((thing) => !built.has(thing.part)), ...vines, ...heads];
  },
};
