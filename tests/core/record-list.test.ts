// The list a record of a draw rests on (src/capture/record-list.ts): the page's record of a still of the world
// carries the list as the drawer holds it at that draw, and one word, `listOf`, says which state a record's list is
// of. No page is opened here: the drawer of stand-ins is shown two lists of the small world, one after the other, as
// the page shows it the list of its own run and then the list of the state a still is drawn at.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { builtWaterOf, NO_TURN, standInsOf, type BuiltModel } from '../../src/core/draw.ts';
import { StandInWorld, type StandInNumbers, type WorldPicture } from '../../src/core/standins.ts';
import { LIST_OF, listOfDraw, type ListOfStill } from '../../src/capture/record-list.ts';
import { SMALL_COLLIDERS, SMALL_FLOOR, SMALL_PATH, smallWorld, UNREAD_WORLD } from './small-world/small-world.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as {
  units: Record<string, unknown>;
  formats: { captureFovDegrees: number };
  walk: { eyeHeightM: number; bodyWidthM: number };
  messages: { readDistanceM: number };
  engine: Record<string, number>;
};
const unit = Object.keys(config.units)[0];
const e = config.engine;
const numbers: StandInNumbers = {
  fovWidthDegrees: config.formats.captureFovDegrees, nearM: e.cameraNearM, farM: e.cameraFarM,
  greyMiddle01: e.standInGreyMiddle01, greyUp01: e.standInGreyUp01, greyRight01: e.standInGreyRight01, greyBack01: e.standInGreyBack01,
  greyWater01: e.standInGreyWater01, rigGreyShare01: e.standInRigGreyShare01, roundSides: e.standInRoundSidesCount,
};
const picture = (tick: number): WorldPicture => ({
  things: smallWorld(unit).draw({ swingTicks: 240, taken: false }, tick, UNREAD_WORLD),
  eyes: { p: [0, config.walk.eyeHeightM, 0], q: NO_TURN },
  colliders: SMALL_COLLIDERS,
  walker: { feet: [0, 0, 0], headY: config.walk.eyeHeightM, widthM: config.walk.bodyWidthM },
  path: [SMALL_PATH],
  floor: [{ outline: SMALL_FLOOR, y: 0 }],
  readDistanceM: config.messages.readDistanceM,
});
// The list of the page's own run as it opens, and the list of a later state: the same world with its sheet of water
// built and with one made file more that is drawn for a part that is still a stand-in, so that the two differ in the
// names of their stand-ins and in the counts of their parts.
const opening = picture(0);
const pool = standInsOf(opening.things).find((s) => s.shape.kind === 'water')!;
const idol: BuiltModel = { is: 'model', part: 'small.idol', unit, standIn: true, file: 'public/models/small/idol.glb', pose: { p: [0, 0, 0], q: NO_TURN } };
const later: WorldPicture = { ...opening, things: [...opening.things.map((t) => (t === pool ? builtWaterOf(pool) : t)), idol] };
const still = (world: StandInWorld) => listOfDraw('still', world) as ListOfStill;
const names = (list: { part: string }[]) => list.map((row) => row.part);

describe('the list a record of a draw rests on', () => {
  it('a still\'s record carries the list as the drawer holds it at that draw, not the list of the page as it opened, and says so in one word', () => {
    const world = new StandInWorld(numbers);
    world.show(opening);
    const atOpening = still(world);
    world.show(later);
    const atDraw = still(world);
    // The words of the key, all of them: the page writes the first two, a tool the third beside what it asks after a frame.
    expect(LIST_OF).toEqual({ draw: 'draw', opening: 'opening', tick: 'tick' });
    expect(atDraw.listOf).toBe(LIST_OF.draw);
    // The two lists differ, and each record holds the one its draw was made from.
    expect(names(atOpening.standIns)).toContain(pool.part);
    expect(names(atOpening.standIns)).not.toContain(idol.part);
    expect(names(atDraw.standIns)).not.toContain(pool.part);
    expect(atDraw.standIns).toContainEqual({ part: idol.part, unit, pieces: 1 });
    expect(atDraw.standIns).toEqual(world.standInParts());
    expect(atOpening.partsOfList.find((row) => row.part === idol.part)).toBeUndefined();
    expect(atDraw.partsOfList.find((row) => row.part === idol.part)).toEqual({ part: idol.part, unit, pieces: 0, models: 1, flaggedModels: 1, sheets: 0 });
    expect(atOpening.partsOfList.find((row) => row.part === pool.part)).toEqual({ part: pool.part, unit: pool.unit, pieces: 1, models: 0, flaggedModels: 0, sheets: 0 });
    expect(atDraw.partsOfList.find((row) => row.part === pool.part)).toEqual({ part: pool.part, unit: pool.unit, pieces: 0, models: 0, flaggedModels: 0, sheets: 1 });
    // A record is its own: the page shows the drawer its own run again once the still is drawn, and the record stays.
    world.show(opening);
    expect(names(atDraw.standIns)).not.toContain(pool.part);
    expect(atDraw.partsOfList.find((row) => row.part === pool.part)!.sheets).toBe(1);
    expect(names(still(world).standIns)).toContain(pool.part);
  });

  it('the rows of a record are the parts of the list with their counts and without the ball, row for row', () => {
    const world = new StandInWorld(numbers);
    world.show(later);
    const whole = world.partsOfList();
    expect(whole.length).toBeGreaterThan(1);
    expect(world.countsOfList()).toEqual(whole.map(({ part, unit: of, pieces, models, flaggedModels, sheets }) => ({ part, unit: of, pieces, models, flaggedModels, sheets })));
    expect(still(world).partsOfList).toEqual(world.countsOfList());
    for (const row of still(world).partsOfList) expect(Object.keys(row)).toEqual(['part', 'unit', 'pieces', 'models', 'flaggedModels', 'sheets']);
    // The list of parts and the list of stand-ins are of one state: what a stand-in part counts is its row's stand-in
    // pieces and its models that carry the flag.
    expect(names(still(world).standIns)).toContain(idol.part);
    for (const s of still(world).standIns) {
      const row = still(world).partsOfList.find((r) => r.part === s.part)!;
      expect(row.pieces + row.flaggedModels).toBe(s.pieces);
    }
  });

  it('a frame of a take says its list is of the page as it opened and carries none; a draw of another kind, and a page that draws no world, say nothing', () => {
    const world = new StandInWorld(numbers);
    world.show(later);
    expect(listOfDraw('frame', world)).toEqual({ listOf: LIST_OF.opening });
    for (const kind of ['live', 'probe', 'capture', undefined, null, 7]) expect(listOfDraw(kind, world)).toEqual({});
    expect(listOfDraw('still', null)).toEqual({});
    expect(listOfDraw('frame', null)).toEqual({});
  });
});
