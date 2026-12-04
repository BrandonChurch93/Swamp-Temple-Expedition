// The landing as it is drawn (src/core/draw.ts): the things of area 1 of world/layout.json that the bake has made as
// their built models (the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2: a first built pass: the dock's
// platform and the first run, the posts, the trunks, the sunken plank, the bed and the flat boat), a grey stand-in
// for every other thing of the area, and the boat where it is at the tick (gliding in, or at its rest): its file
// holds it at its rest in the layout, and its pose is how far from there it lies. A part that has a model hands in
// no stand-in, and nothing of the walk's footing changes: the floors and the solids the walk reads stay the
// layout's. The machete and the lantern are the hands' things in every state of the table (the lead's ruling 5,
// Dec 3, 2026, 4:00 AM MT): src/hands/ draws them where they are found, and this folder draws neither.
import type { DrawThing, FolderDrawing } from '../../core/draw.ts';
// The one table of the unit's models. A module names what it imports in its own line, so the path stands here;
// `models.test.ts` holds this line to the path the config names (`units.landing.build.models`).
import table from '../../../public/models/boardwalk/landing.models.json';
import { buildOf, partOf, thingOf, type UnitBuild } from '../area.ts';
import { builtModels, type ModelTable } from '../boardwalk/models.ts';
import { standInOf, stillStandIns } from '../standins.ts';
import { UNIT, boatAway, boatHere, type LandingSlot } from './system.ts';

export const drawing: FolderDrawing<LandingSlot> = {
  slot: UNIT,
  draw: (slot, tick, world): DrawThing[] => {
    const models = builtModels(table as ModelTable, buildOf<UnitBuild & { models: string }>(world.sources, UNIT).models);
    const built = new Set(models.map((model) => model.part));
    const boat = thingOf(world.sources, UNIT, 'boat');
    const boatPart = partOf(UNIT, boat.name);
    // One flat boat (addendum 009, rule 12): drawn here until it stands at the foot of the flight, and not after.
    const away = boatHere(slot, world) ? boatAway(slot, tick, world.sources) : null;
    return [
      ...stillStandIns(world.sources, UNIT).filter((thing) => !built.has(thing.part)),
      ...(away !== null && !built.has(boatPart) ? [standInOf(UNIT, boat, { by: away })] : []),
      ...models.flatMap((model) => (model.part !== boatPart ? [model] : away === null ? [] : [{ ...model, pose: { p: away, q: model.pose.q } }])),
    ];
  },
};
