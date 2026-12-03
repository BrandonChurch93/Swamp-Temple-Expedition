// The boardwalk as it is drawn (src/core/draw.ts): the built models of the bake's table, each where the layout has
// its thing, the piece of the vine curtain that the unit's slot says stands, and a grey stand-in for every thing
// of area 2 of world/layout.json that no model stands for yet.
import type { DrawThing, FolderDrawing } from '../../core/draw.ts';
// The one table of the unit's models. A module names what it imports in its own line, so the path stands here;
// `models.test.ts` holds this line to the path the config names (`units.boardwalk.build.models`).
import table from '../../../public/models/boardwalk/models.json';
import { buildOf, type UnitBuild } from '../area.ts';
import { cutStandIns, stillStandIns } from '../standins.ts';
import { builtModels, standingModels, type ModelTable } from './models.ts';
import { UNIT, type BoardwalkSlot } from './system.ts';

export const drawing: FolderDrawing<BoardwalkSlot> = {
  slot: UNIT,
  draw: (slot, _tick, world): DrawThing[] => {
    const models = builtModels(table as ModelTable, buildOf<UnitBuild & { models: string }>(world.sources, UNIT).models);
    const built = new Set(models.map((model) => model.part));
    const standIns = [...stillStandIns(world.sources, UNIT), ...cutStandIns(slot.curtain, world, UNIT)].filter((thing) => !built.has(thing.part));
    return [...standIns, ...standingModels(models, slot.curtain.cut)];
  },
};
