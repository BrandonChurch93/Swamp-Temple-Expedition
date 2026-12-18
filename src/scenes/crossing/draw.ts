// The crossing as it is drawn (src/core/draw.ts): the way of steps down off the broken end as its built model,
// broken boards that slant into the water (the lead's note n2260, Dec 4, 2026, 2:11 AM MT, point 2), and a grey
// stand-in for every thing of area 2a of world/layout.json. The steps the walk reads stay the config's
// (`units.crossing.build.stairs`, ../area.ts): a part that has a model hands in no stand-in, and nothing of the
// walk's footing changes. The stone disc is the hands' thing in every state of the table (the lead's ruling 5,
// Dec 3, 2026, 4:00 AM MT): src/hands/ draws it where it lies found, and this folder does not.
import { builtWaterOf, type DrawThing, type FolderDrawing, type StandIn, type WaterMark } from '../../core/draw.ts';
import { headingOf, inside, topOf } from '../../walk/geometry.ts';
// The one table of the unit's models. A module names what it imports in its own line, so the path stands here;
// `models.test.ts` holds this line to the path the config names (`units.crossing.build.models`).
import table from '../../../public/models/boardwalk/crossing.models.json';
import { areaOf, buildOf, partOf, shapeOf, type UnitBuild } from '../area.ts';
import { builtModels, type ModelTable } from '../boardwalk/models.ts';
// The fallen head left of the steps, built from the causeway's fallen-head form (the lead's note n2990, Dec 5, 2026, point 5; the two lines are hero_second_builder's): the causeway's sample folder hands it in as a part of this unit.
import { builtBefore } from '../causeway/sample/head.ts';
import { stillStandIns } from '../standins.ts';
import { brushAt, UNIT, type CrossingSlot } from './system.ts';

// A sheet of water is handed in by the contract's built form (src/core/draw.ts, builtWaterOf): the same sheet at the same
// place, saying it is no stand-in, its surface the look's under src/world/ (the lead's ruling of Dec 10, 2026, 11:50 PM MT,
// on ruling W3; the deputy's notes n3984 and n4001). A first pass, unjudged.
const sheetOf = (thing: StandIn): DrawThing => (thing.shape.kind === 'water' ? builtWaterOf(thing) : thing);

export const drawing: FolderDrawing<CrossingSlot> = {
  slot: UNIT,
  marks(slot, tick, world): readonly WaterMark[] {
    if (!slot?.active) return [];
    const a = slot.active;
    if (!Number.isSafeInteger(tick) || !Number.isSafeInteger(a.born) || a.born < 1 || tick <= a.born) return [];
    if ((a.lane !== 1 && a.lane !== 2) || (a.side !== 1 && a.side !== -1) ||
      !Number.isInteger(slot.spent) || slot.spent > 3 || slot.spent < 1 || !(slot.spent & a.lane)) return [];
    const now = brushAt(slot, tick, world);
    const previous = brushAt(slot, tick - 1, world);
    const onset = brushAt(slot, a.born, world);
    if (!now || !previous || !onset) return [];

    // The share of the starting depth regained at this tick. At either end nothing breaks the surface.
    const depth = onset.ripple[1] - onset.shadow[1];
    const strength = 1 - (now.ripple[1] - now.shadow[1]) / depth;
    if (!(strength > 0 && strength <= 1)) return [];
    const [x, y, z] = now.ripple;
    const water = areaOf(world.sources, UNIT).solids.find(s => s.kind === 'water');
    if (!water) return [];
    const sheet = shapeOf(water);
    if (y !== topOf(sheet) || !inside(sheet, x, z) || !inside(sheet, a.x, a.z)) return [];
    const dx = x - previous.ripple[0], dz = z - previous.ripple[2];
    const speedMps = Math.hypot(dx, dz) / world.tickSeconds;
    if (!(speedMps > 0 && Number.isFinite(speedMps))) return [];
    return [{ part: partOf(UNIT, water.name), unit: UNIT, at: now.ripple, bornTick: tick,
      strength, headingDeg: headingOf(dx, dz), speedMps }];
  },
  draw: (_slot, _tick, world): DrawThing[] => {
    const models = [...builtModels(table as ModelTable, buildOf<UnitBuild & { models: string }>(world.sources, UNIT).models), ...builtBefore(world.sources)];
    const built = new Set(models.map((model) => model.part));
    return [...stillStandIns(world.sources, UNIT).filter((thing) => !built.has(thing.part)).map(sheetOf), ...models];
  },
};
