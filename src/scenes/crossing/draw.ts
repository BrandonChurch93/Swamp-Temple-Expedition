// The crossing as it is drawn (src/core/draw.ts): the way of steps down off the broken end as its built model,
// broken boards that slant into the water (the lead's note n2260, Dec 4, 2026, 2:11 AM MT, point 2), and a grey
// stand-in for every thing of area 2a of world/layout.json. The steps the walk reads stay the config's
// (`units.crossing.build.stairs`, ../area.ts): a part that has a model hands in no stand-in, and nothing of the
// walk's footing changes. The stone disc is the hands' thing in every state of the table (the lead's ruling 5,
// Dec 3, 2026, 4:00 AM MT): src/hands/ draws it where it lies found, and this folder does not.
import type { DrawThing, FolderDrawing } from '../../core/draw.ts';
// The one table of the unit's models. A module names what it imports in its own line, so the path stands here;
// `models.test.ts` holds this line to the path the config names (`units.crossing.build.models`).
import table from '../../../public/models/boardwalk/crossing.models.json';
import { buildOf, type UnitBuild } from '../area.ts';
import { builtModels, type ModelTable } from '../boardwalk/models.ts';
// The fallen head left of the steps, built from the causeway's fallen-head form (the lead's note n2990, Dec 5, 2026, point 5; the two lines are hero_second_builder's): the causeway's sample folder hands it in as a part of this unit.
import { builtBefore } from '../causeway/sample/head.ts';
import { stillStandIns } from '../standins.ts';
import { UNIT } from './system.ts';

export const drawing: FolderDrawing<null> = {
  slot: UNIT,
  draw: (_slot, _tick, world): DrawThing[] => {
    const models = [...builtModels(table as ModelTable, buildOf<UnitBuild & { models: string }>(world.sources, UNIT).models), ...builtBefore(world.sources)];
    const built = new Set(models.map((model) => model.part));
    return [...stillStandIns(world.sources, UNIT).filter((thing) => !built.has(thing.part)), ...models];
  },
};
