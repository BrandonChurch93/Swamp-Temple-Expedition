// The landing as it is drawn (src/core/draw.ts): the things of area 1 of world/layout.json that the bake has made as
// their built models (the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2: a first built pass: the dock's
// platform and the first run, the posts, the trunks, the sunken plank, the bed and the flat boat), a grey stand-in
// for every other thing of the area, and the boat where it is at the tick (gliding in, or at its rest): its file
// holds it at its rest in the layout, and its pose is how far from there it lies. A model replaces its top-level
// stand-in but can carry a nested one for a failed file. The walk still uses the layout's floors and solids.
// The machete and the lantern are the hands' things in every state of the table (the lead's ruling 5,
// Dec 3, 2026, 4:00 AM MT): src/hands/ draws them where they are found, and this folder draws neither.
import { builtWaterOf, type BuiltModel, type DrawThing, type FolderDrawing, type StandIn, type WaterMark } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import { ringKeepTicks } from '../../walk/marks.ts';
import { headingOf, topOf } from '../../walk/geometry.ts';
// The one table of the unit's models. A module names what it imports in its own line, so the path stands here;
// `models.test.ts` holds this line to the path the config names (`units.landing.build.models`).
import table from '../../../public/models/boardwalk/landing.models.json';
import { areaOf, buildOf, partOf, shapeOf, stairsOf, thingOf, type UnitBuild } from '../area.ts';
import { builtModels, type ModelTable } from '../boardwalk/models.ts';
import { madeOf } from '../escape/made.ts';
import { boatOf as waitingBoatOf } from '../escape/system.ts';
import { shapeStandIn, stairPart, standInOf, stillStandIns, withPlatformFallbacks } from '../standins.ts';
import { UNIT, boatAway, boatFloor, boatHere, bowPoint, glideTicks, type LandingSlot } from './system.ts';

// The platform list is specific to these sources, unit and models.
const landingFallbacks = new WeakMap<readonly BuiltModel[], BuiltModel[]>();
function withLandingFallbacks(sources: World['sources'], platforms: readonly BuiltModel[]): BuiltModel[] {
  const cached = landingFallbacks.get(platforms);
  if (cached) return cached;
  const post = standInOf(UNIT, thingOf(sources, UNIT, 'post'));
  const shapes = new Map([[post.part, post]]);
  const steps = stairsOf(sources, UNIT).filter(step => step.key === 'step-off');
  if (steps.length === 1) {
    // One file for the whole step up. The numbered still tread would fail the loader’s piece check.
    const part = stairPart(UNIT, 'step-off');
    shapes.set(part, shapeStandIn(UNIT, part, steps[0].shape));
  }
  const fixed = platforms.map((model) => {
    if (model.unit !== UNIT || model.piece !== undefined || model.node !== undefined) return model;
    const failedStandIn = shapes.get(model.part);
    if (failedStandIn === undefined) return model;
    shapes.delete(model.part);
    return model.failedStandIn === undefined ? { ...model, failedStandIn } : model;
  });
  landingFallbacks.set(platforms, fixed);
  return fixed;
}

// A sheet of water is handed in by the contract's built form (src/core/draw.ts, builtWaterOf): the same sheet at the same
// place, saying it is no stand-in, its surface the look's under src/world/ (the lead's ruling of Dec 10, 2026, 11:50 PM MT,
// on ruling W3; the deputy's notes n3984 and n4001). A first pass, unjudged.
const sheetOf = (thing: StandIn): DrawThing => (thing.shape.kind === 'water' ? builtWaterOf(thing) : thing);

// The interval starting at this tick: already moving at zero, no wake on the first tick at rest.
function boatMarks(slot: LandingSlot, tick: number, world: World): readonly WaterMark[] {
  const { sources, tickSeconds } = world;
  if (!slot.glides || tick >= glideTicks(sources) || !boatHere(slot, world)) return [];
  const away = boatAway(slot, tick, sources);
  const next = boatAway(slot, tick + 1, sources);
  const dx = next[0] - away[0], dz = next[2] - away[2];
  const speedMps = Math.hypot(dx, dz) / tickSeconds;
  if (!(speedMps > 0)) return [];
  const start = boatAway(slot, 0, sources);
  const first = boatAway(slot, 1, sources);
  const initialMps = Math.hypot(first[0] - start[0], first[2] - start[2]) / tickSeconds;
  const water = areaOf(sources, UNIT).solids.find(s => s.kind === 'water');
  if (!water) throw new Error('The landing needs water at the bow.');
  const bow = bowPoint(sources);
  return [{
    unit: UNIT, part: partOf(UNIT, thingOf(sources, UNIT, 'boat').name), bornTick: tick,
    at: [bow[0] + away[0], topOf(shapeOf(water)), bow[2] + away[2]],
    headingDeg: headingOf(dx, dz), speedMps, strength: speedMps / initialMps,
  }];
}

export const drawing: FolderDrawing<LandingSlot> = {
  slot: UNIT,
  marks(slot, tick, world): readonly WaterMark[] {
    if (!slot) return [];
    const prior = boatMarks(slot, tick, world);
    if (!slot.frogHits?.length) return prior;
    const water = areaOf(world.sources, UNIT).solids.find(s => s.kind === 'water');
    if (!water) return prior;
    const part = partOf(UNIT, water.name);
    const keep = ringKeepTicks(world);
    const feet = slot.frogHits.filter(h => tick >= h.bornTick && tick - h.bornTick <= keep);
    return [...prior, ...feet.map(({ at, bornTick }): WaterMark => ({ unit: UNIT, part, at: [...at], bornTick, strength: 1 }))];
  },
  draw: (slot, tick, world): DrawThing[] => {
    const models = builtModels(table as ModelTable, buildOf<UnitBuild & { models: string }>(world.sources, UNIT).models);
    const built = new Set(models.map((model) => model.part));
    const boat = thingOf(world.sources, UNIT, 'boat');
    const boatPart = partOf(UNIT, boat.name);
    // One flat boat (addendum 009, rule 12): drawn here until it stands at the foot of the flight, and not after.
    const away = boatHere(slot, world) ? boatAway(slot, tick, world.sources) : null;
    // The one flat boat is one made file (the lead's notes n2570 and n2610, Dec 4, 2026: build no second boat): the
    // escape's, as src/scenes/escape/made.ts hands it in, which stands in the box of the escape's waiting boat. Here
    // it is drawn under the landing's own part, moved from that box to this boat's place at the tick; both boxes
    // are the layout's, of one size and one turn (`boat.test.ts` holds that). Where no file is handed in for it,
    // the grey stand-in is drawn as before.
    // What lies in the boat (the lead's note n2620, Dec 4, 2026, 7:54 PM MT, point 3: a thwart and a coil of rope)
    // is a file of the landing's own table, a piece of the boat's part, made in the boat's box at its rest: it is
    // drawn moved with the boat, beside the boat's file or its stand-in, and not after the boat has gone.
    const waiting = waitingBoatOf(world.sources);
    const whole = models.some((model) => model.part === boatPart && model.piece === undefined);
    const made = away === null ? undefined : madeOf(world.sources, waiting.part, away.map((v, i) => boat.centre[i] - waiting.solid.centre[i] + v));
    // Fixed supports use their layout boxes. The boat needs its own moving floor at this tick, not the hull top.
    const fixed = withLandingFallbacks(world.sources, withPlatformFallbacks(world.sources, UNIT, models));
    const body = away === null ? undefined : { failedStandIn: shapeStandIn(UNIT, boatPart, boatFloor(world.sources, away).shape) };
    // A row of the boat's part at this tick: none once the boat has gone, and no second body beside the made file.
    const boatRow = (model: BuiltModel): BuiltModel[] => {
      const isBody = model.piece === undefined;
      if (away === null || (isBody && made !== undefined)) return [];
      const moved = { ...model, pose: { p: away, q: model.pose.q } };
      return [isBody ? { ...moved, ...body } : moved];
    };
    return [
      ...stillStandIns(world.sources, UNIT).filter((thing) => !built.has(thing.part)).map(sheetOf),
      ...(made !== undefined ? [{ ...made, part: boatPart, unit: UNIT, ...body }] : away !== null && !whole ? [standInOf(UNIT, boat, { by: away })] : []),
      ...fixed.flatMap((model) => (model.part === boatPart ? boatRow(model) : [model])),
    ];
  },
};
