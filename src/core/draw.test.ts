import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from './config-facts.ts';
import type { Pose as WalkPose, World } from '../walk/contract.ts';
import { builtWaterOf, faultsOf, flaggedOf, NO_TURN, standInsOf, turnAboutY, waterSheetsOf, type DrawList, type DrawThing, type FolderDrawing, type StandIn } from './draw.ts';
import { PARTICLES_MOST, PARTICLES_MOST_LIST, particlesOf, type Particles } from './draw.ts';

const ROOT = resolve(__dirname, '..', '..');
const units = Object.keys((readRawConfig(ROOT) as { units: Record<string, unknown> }).units);
const unit = units[0];
/** As much of the walk's world as this small folder reads: the eye height of the config, at which its words float. */
const worldWith = (eyeHeightM: number) => ({ sources: { config: { walk: { eyeHeightM } } } }) as unknown as World;
const world = worldWith(1.5);

/** A small folder: a slab of floor, a wall along one side, a sheet of water, a log that swings with the tick, and a line of words. */
const folder: FolderDrawing<{ swingTicks: number; taken: boolean }> = {
  slot: 'small',
  draw(part, tick, world) {
    const list: DrawList = [
      { is: 'standin', part: 'small.floor', unit, standIn: true, shape: { kind: 'floor', outline: [[-2, -3], [2, -3], [2, 3], [-2, 3]], thicknessM: 0.2 }, pose: { p: [0, 0, 0], q: NO_TURN } },
      { is: 'standin', part: 'small.wall', unit, standIn: true, shape: { kind: 'wall', outline: [[-2, -3], [-2, 3]], heightM: 3, thicknessM: 0.3, closed: false }, pose: { p: [0, 0, 0], q: NO_TURN } },
      { is: 'standin', part: 'small.water', unit, standIn: true, shape: { kind: 'water', outline: [[2, -3], [6, -3], [6, 3], [2, 3]], depthM: 1 }, pose: { p: [0, -0.4, 0], q: NO_TURN } },
      { is: 'standin', part: 'small.log', piece: 'trunk', unit, standIn: true, shape: { kind: 'cylinder', size: [0.45, 0.45, 1.6], axis: 'z' }, pose: { p: [0, 1.2, 0], q: turnAboutY((360 * (tick % part.swingTicks)) / part.swingTicks) } },
      { is: 'standin', part: 'small.log', piece: 'spike', unit, standIn: true, shape: { kind: 'box', size: [0.75, 0.05, 0.05] }, pose: { p: [0, 1.2, 0], q: turnAboutY((360 * (tick % part.swingTicks)) / part.swingTicks) } },
    ];
    return part.taken ? list : [...list, { is: 'words', id: 'small.take', unit, text: 'Take the machete.', at: [0.5, world.sources.config.walk.eyeHeightM, -1], letterHeightM: 0.05, why: 'the machete was never picked up' }];
  },
};

describe('the drawing contract', () => {
  it('lets a folder say what stands in the world at a tick, as plain data, and finds nothing wrong with it', () => {
    const list = folder.draw({ swingTicks: 240, taken: false }, 60, world);
    expect(faultsOf(list, units)).toEqual([]);
    expect(JSON.parse(JSON.stringify(list))).toEqual(list);
    expect(list.filter((t) => t.is === 'words').map((t) => (t.is === 'words' ? t.text : ''))).toEqual(['Take the machete.']);
    expect(folder.draw({ swingTicks: 240, taken: true }, 60, world).some((t) => t.is === 'words')).toBe(false);
  });

  it('gives the same list for the same part of the state and the same tick, and moves a thing only with them', () => {
    const part = { swingTicks: 240, taken: false };
    expect(folder.draw(part, 60, world)).toEqual(folder.draw({ ...part }, 60, world));
    const log = (tick: number) => (folder.draw(part, tick, world)[3] as StandIn).pose.q;
    expect(log(0)).toEqual(NO_TURN);
    expect(log(60)[1]).toBeCloseTo(Math.SQRT1_2, 12);
    expect(log(60)).toEqual(log(300));
    expect(log(60)).not.toEqual(log(61));
  });

  it('hands the folder the world that is made once, and the list follows what the folder reads from it', () => {
    const part = { swingTicks: 240, taken: false };
    const wordsAt = (w: World) => folder.draw(part, 0, w).flatMap((t) => (t.is === 'words' ? [t.at[1]] : []));
    expect(wordsAt(world)).toEqual([1.5]);
    expect(wordsAt(worldWith(1.25))).toEqual([1.25]);
    expect(folder.draw(part, 7, world)).toEqual(folder.draw(part, 7, worldWith(1.5)));
  });

  it('takes a pose of the state as it stands: the same two names, p and q', () => {
    const ofTheState: WalkPose = { p: [1, 2, 3], q: [0, 0, 0, 1] };
    const thing: StandIn = { is: 'standin', part: 'small.box', unit, standIn: true, shape: { kind: 'box', size: [1, 1, 1] }, pose: ofTheState };
    expect(faultsOf([thing], units)).toEqual([]);
    expect(Object.keys(thing.pose)).toEqual(['p', 'q']);
    expect(Object.isFrozen(NO_TURN)).toBe(true);
  });

  it('finds every stand-in in the list the picture is drawn from, by the flag in the data', () => {
    const list = folder.draw({ swingTicks: 240, taken: false }, 0, world);
    const flagged = standInsOf(list);
    expect(flagged.length).toBe(5);
    expect(flagged.every((s) => s.standIn === true)).toBe(true);
    expect([...new Set(flagged.map((s) => s.part))]).toEqual(['small.floor', 'small.wall', 'small.water', 'small.log']);
  });

  it('names what is wrong with a list, a line a fault', () => {
    const good = folder.draw({ swingTicks: 240, taken: false }, 0, world);
    const broken = JSON.parse(JSON.stringify(good)) as any[];
    broken[0].standIn = false;
    broken[1].unit = 'nowhere';
    broken[2].shape.outline = [[0, 0], [1, 1]];
    broken[3].pose.q = [0, 1, 0, 1];
    broken[4].piece = 'trunk';
    broken[4].shape.size = [0.75, 0, 0.05];
    broken[5].letterHeightM = 0;
    broken[5].why = '';
    broken.push({ is: 'model', part: 'small.idol', unit, standIn: 'yes', file: '', pose: { p: [0, 0, Number.NaN], q: NO_TURN } });
    broken.push({ is: 'sprite', unit });
    expect(faultsOf(broken, units)).toEqual([
      'thing 0 (small.floor): it is a stand-in and does not carry the flag',
      'thing 1 (small.wall): its unit "nowhere" is not a unit of the config',
      'thing 2 (small.water): its outline has fewer than 3 points',
      'thing 3 (small.log): its turn is not a unit quaternion (length 1.4142135623730951)',
      'thing 4 (small.log): the part and piece "small.log" / "trunk" stand twice in the list',
      'thing 4 (small.log): the sizes of its box are not three numbers above zero',
      'thing 5: the height of its letters is not a number above zero',
      'thing 5: its reason is empty',
      'thing 6 (small.idol): its place is not three numbers',
      'thing 6 (small.idol): it is a built model and its flag is neither true nor false',
      'thing 6 (small.idol): its model names no file',
      'thing 7: "sprite" is not a kind of thing of the contract',
    ]);
  });

  it('takes a line of words that says how long it has stood and in how many ticks it is gone, in whole ticks, and names one that says it otherwise', () => {
    const line: DrawThing = { is: 'words', id: 'small.take', unit, text: 'Take the machete.', at: [0.5, 1.6, -1], letterHeightM: 0.05 };
    expect(faultsOf([line], units)).toEqual([]);
    expect(faultsOf([{ ...line, shownTicks: 0, goesInTicks: 0 }], units)).toEqual([]);
    expect(faultsOf([{ ...line, shownTicks: 31, goesInTicks: 240 }], units)).toEqual([]);
    for (const [name, ticks] of [['shownTicks', -1], ['shownTicks', 2.5], ['goesInTicks', Number.NaN], ['goesInTicks', '3']] as const) {
      const faults = faultsOf([{ ...line, [name]: ticks } as never], units);
      expect(faults.length).toBe(1);
      expect(faults[0]).toContain(`its ${name} is not a whole number of ticks, 0 or more`);
    }
  });

  it('takes a built model with a file for a tier beside its file, and names one whose files by tier are not a path under each name', () => {
    const model = { is: 'model' as const, part: 'small.idol', unit, standIn: false as const, file: 'public/models/small/idol.glb', pose: { p: [0, 0, 0] as [number, number, number], q: NO_TURN } };
    expect(faultsOf([{ ...model, files: { rough: 'public/models/small/idol-rough.glb', preview: 'public/models/small/idol-preview.glb' } }], units)).toEqual([]);
    expect(faultsOf([{ ...model, files: {} }], units)).toEqual([]);
    const fault = ['thing 0 (small.idol): its files by tier are not one path under each name'];
    expect(faultsOf([{ ...model, files: { rough: '' } }], units)).toEqual(fault);
    expect(faultsOf([{ ...model, files: { rough: 7 } } as never], units)).toEqual(fault);
    expect(faultsOf([{ ...model, files: ['public/models/small/idol-rough.glb'] } as never], units)).toEqual(fault);
    expect(faultsOf([{ ...model, files: null } as never], units)).toEqual(fault);
  });

  it('takes a built sheet of water beside a stand-in sheet: both are the list\'s water, only the stand-in is a stand-in, and a built sheet that carries the flag, has no water\'s shape or stands twice with a stand-in of its part is named', () => {
    const list = folder.draw({ swingTicks: 240, taken: false }, 0, world);
    const pool = standInsOf(list).find((s) => s.shape.kind === 'water')!;
    const floor = standInsOf(list).find((s) => s.shape.kind === 'floor')!;
    // The same sheet as built: nothing of it moves but its kind and its flag.
    const built = builtWaterOf({ ...pool, part: 'small.lake' });
    expect(built).toEqual({ is: 'water', part: 'small.lake', unit, standIn: false, shape: pool.shape, pose: pool.pose });
    expect(builtWaterOf({ ...pool, piece: 'north' }).piece).toBe('north');
    expect(() => builtWaterOf(floor)).toThrow(/"small\.floor" is no stand-in sheet of water/);
    expect(() => builtWaterOf(built as never)).toThrow(/"small\.lake" is no stand-in sheet of water/);
    // Beside a stand-in sheet: no fault, both are the list's water, and the stand-ins are the ones they were.
    const both = [...list, built];
    expect(faultsOf(both, units)).toEqual([]);
    expect(waterSheetsOf(both)).toEqual([pool, built]);
    expect(standInsOf(both)).toEqual(standInsOf(list));
    // standInsOf never counts a built sheet and always counts a stand-in sheet.
    expect(standInsOf([built])).toEqual([]);
    expect(standInsOf([pool])).toEqual([pool]);
    expect(standInsOf(both)).toContain(pool);
    expect(standInsOf(both)).not.toContain(built);
    // Every stand-in sheet of the list handed in as built: it leaves the stand-ins and stays the list's water.
    const flipped = list.map((thing) => (thing.is === 'standin' && thing.shape.kind === 'water' ? builtWaterOf(thing) : thing));
    expect(faultsOf(flipped, units)).toEqual([]);
    expect(standInsOf(flipped)).toEqual(standInsOf(list).filter((s) => s !== pool));
    expect(waterSheetsOf(flipped)).toEqual([builtWaterOf(pool)]);
    expect(waterSheetsOf(list)).toEqual([pool]);
    // What is wrong with a built sheet is named, a line a fault.
    const broken = [
      { ...built, standIn: true },
      { ...built, part: 'small.mere', shape: floor.shape },
      pool,
      { ...built, part: pool.part },
      { ...built, part: 'small.tarn', unit: 'nowhere', shape: { kind: 'water', outline: [[0, 0], [1, 0]], depthM: 0 }, pose: { p: [0, 0], q: NO_TURN } },
      { ...built, part: 'small.beck', shape: undefined },
    ];
    expect(faultsOf(broken as never, units)).toEqual([
      'thing 0 (small.lake): it is a built sheet of water and carries the flag of a stand-in',
      'thing 1 (small.mere): it is a built sheet of water and its shape is "floor"',
      'thing 3 (small.water): the part and piece "small.water" stand twice in the list',
      'thing 4 (small.tarn): its unit "nowhere" is not a unit of the config',
      'thing 4 (small.tarn): its place is not three numbers',
      'thing 4 (small.tarn): its outline has fewer than 3 points',
      'thing 4 (small.tarn): the depth of its water is neither null nor a number above zero',
      'thing 5 (small.beck): it has no shape',
    ]);
  });

  it('takes a built model that carries the flag of a stand-in, a file drawn for a part that is still one: no fault, counted with the stand-ins by flaggedOf and never by standInsOf', () => {
    const list = folder.draw({ swingTicks: 240, taken: false }, 0, world);
    const model = { is: 'model' as const, part: 'small.idol', unit, file: 'public/models/small/idol.glb', pose: { p: [0, 0, 0] as [number, number, number], q: NO_TURN } };
    const flagged = { ...model, standIn: true };
    const built = { ...model, part: 'small.urn', standIn: false };
    expect(faultsOf([...list, flagged, built], units)).toEqual([]);
    expect(flaggedOf([...list, flagged, built]).map((t) => t.part)).toEqual([...standInsOf(list).map((s) => s.part), 'small.idol']);
    expect(flaggedOf([built])).toEqual([]);
    expect(flaggedOf([flagged])).toEqual([flagged]);
    expect(standInsOf([...list, flagged, built])).toEqual(standInsOf(list));
    expect(faultsOf([{ ...model, standIn: undefined } as never], units)).toEqual(['thing 0 (small.idol): it is a built model and its flag is neither true nor false']);
  });

  it('carries no three.js type across the line between two folders, and reads no clock and no random number', () => {
    const text = readFileSync(resolve(__dirname, 'draw.ts'), 'utf8');
    expect(text).not.toMatch(/from\s+['"]three['"]|import\s*\(/);
    expect(text).not.toMatch(/Math\.random|Date\.now|performance\.now/);
    // Its one import brings types only, of the contract of the one state: the world a folder is handed, and the pose both speak.
    expect([...text.matchAll(/^import\s.*$/gm)].map((m) => m[0])).toEqual(["import type { Pose, Quat, Vec3, World } from '../walk/contract.ts';"]);
  });
});

describe('a source of particles in the drawing contract', () => {
  const source: Particles = {
    is: 'particles', part: 'small.torrent', unit, standIn: false,
    pose: { p: [0, 0, 0], q: [0, 0, 0, 1] },
    box: { min: [0, 2.5, -1], max: [0.1, 3, 0.5] },
    speed: [2, 0, 0], scatter: 0.2, pull: 9.81, perSecond: 240, lifeS: 0.75, sizeM: 0.05,
    surface: 'torrent-water', seed: 12345, bornTick: 100,
  };

  it('takes a source beside the other kinds: no fault, found by its own taker, and no stand-in, water or flagged thing', () => {
    const list: DrawList = [...folder.draw({ swingTicks: 240, taken: true }, 0, world), source, { ...source, piece: 'right', floorYM: 0.4 }];
    expect(faultsOf(list, units)).toEqual([]);
    expect(particlesOf(list)).toEqual([source, { ...source, piece: 'right', floorYM: 0.4 }]);
    expect(particlesOf(folder.draw({ swingTicks: 240, taken: true }, 0, world))).toEqual([]);
    expect(standInsOf(list)).toEqual(standInsOf(folder.draw({ swingTicks: 240, taken: true }, 0, world)));
    expect(waterSheetsOf(list)).toEqual(waterSheetsOf(folder.draw({ swingTicks: 240, taken: true }, 0, world)));
    expect(flaggedOf([source])).toEqual([]);
    // Plain data: it is the same after a trip through JSON.
    expect(JSON.parse(JSON.stringify(source))).toEqual(source);
  });

  it('names what is wrong with a source, field by field', () => {
    const wrong = (change: Record<string, unknown>) => faultsOf([{ ...source, ...change } as never], units);
    const at = 'thing 0 (small.torrent): ';
    expect(wrong({ standIn: true })).toEqual([`${at}it is a source of particles and carries the flag of a stand-in`]);
    expect(wrong({ pose: undefined })).toEqual([`${at}its place is not three numbers`]);
    expect(wrong({ pose: { p: [1, 2, 3], q: [0, 1, 0, 0] } })).toEqual([`${at}it is turned: a source of particles is placed and never turned`]);
    expect(wrong({ pose: { p: [1, 2, 3], q: [0, 0, 0, 1] } })).toEqual([]);
    expect(wrong({ box: { min: [0, 0, 0] } })).toEqual([`${at}the box its particles are born in is not two corners of three numbers`]);
    expect(wrong({ box: undefined })).toEqual([`${at}the box its particles are born in is not two corners of three numbers`]);
    expect(wrong({ box: { min: [0, 3, 0], max: [1, 2, 1] } })).toEqual([`${at}the least corner of its box lies over the greatest`]);
    expect(wrong({ speed: [1, 2] })).toEqual([`${at}its speed is not three numbers`]);
    expect(wrong({ scatter: -0.1 })).toEqual([`${at}its scatter is not a number, 0 or more`]);
    expect(wrong({ pull: Number.NaN })).toEqual([`${at}its pull is not a number, 0 or more`]);
    expect(wrong({ perSecond: 0 })).toEqual([`${at}how many are born a second is not a number above zero`]);
    expect(wrong({ lifeS: -1 })).toEqual([`${at}the life of a particle is not a number above zero`]);
    expect(wrong({ sizeM: 0 })).toEqual([`${at}the size of a particle is not a number above zero`]);
    expect(wrong({ surface: '' })).toEqual([`${at}it names no surface`]);
    expect(wrong({ seed: 1.5 })).toEqual([`${at}its seed is not a whole number`]);
    expect(wrong({ bornTick: -1 })).toEqual([`${at}the tick it began at is not a whole number, 0 or more`]);
    expect(wrong({ bornTick: 0.5 })).toEqual([`${at}the tick it began at is not a whole number, 0 or more`]);
    expect(wrong({ floorYM: 'low' })).toEqual([`${at}the height under which its particles are not drawn is not a number`]);
    expect(wrong({ unit: 'nowhere' })).toEqual([`${at}its unit "nowhere" is not a unit of the config`]);
    expect(wrong({ piece: '' })).toEqual([`${at}its piece has an empty name`]);
    expect(faultsOf([{ ...source, part: '' } as never], units)).toEqual(['thing 0: it names no part']);
    // A point for a box, no stray and no pull are a source too.
    expect(wrong({ box: { min: [1, 1, 1], max: [1, 1, 1] }, scatter: 0, pull: 0 })).toEqual([]);
  });

  it('names a source that stands twice, a source with more in the air than one may have, and a list with more than a list may have', () => {
    expect(faultsOf([source, source], units)).toEqual(['thing 1 (small.torrent): the part and piece "small.torrent" stand twice in the list']);
    expect(faultsOf([{ ...source, piece: 'left' }, { ...source, piece: 'left' }], units)).toEqual(['thing 1 (small.torrent): the part and piece "small.torrent" / "left" stand twice in the list']);
    // A source and a stand-in of one part and piece stand twice as two stand-ins do.
    const sheet = folder.draw({ swingTicks: 240, taken: true }, 0, world)[2] as StandIn;
    expect(faultsOf([sheet, { ...source, part: sheet.part }], units)).toEqual([`thing 1 (${sheet.part}): the part and piece "${sheet.part}" stand twice in the list`]);
    // The most of a source is held at its edge: as many as the most is no fault, one more a second is.
    expect(faultsOf([{ ...source, perSecond: PARTICLES_MOST, lifeS: 1 }], units)).toEqual([]);
    expect(faultsOf([{ ...source, perSecond: PARTICLES_MOST + 1, lifeS: 1 }], units)).toEqual([`thing 0 (small.torrent): it has ${PARTICLES_MOST + 1} particles in the air at once, over the ${PARTICLES_MOST} a source may have`]);
    const full = (piece: string): Particles => ({ ...source, piece, perSecond: PARTICLES_MOST, lifeS: 1 });
    const four = ['a', 'b', 'c', 'd'].map(full);
    expect(PARTICLES_MOST * 4).toBe(PARTICLES_MOST_LIST);
    expect(faultsOf(four, units)).toEqual([]);
    expect(faultsOf([...four, { ...source, piece: 'e', perSecond: 1, lifeS: 1 }], units)).toEqual([`the sources of particles of the list have ${PARTICLES_MOST_LIST + 1} in the air at once, over the ${PARTICLES_MOST_LIST} a list may have`]);
  });

  it('takes the round a source keeps clear (`clearOf`) as a point of two numbers and a distance above zero, and names any other', () => {
    const round = { at: [1, 2] as [number, number], withinM: 0.5 };
    const list: DrawList = [{ ...source, clearOf: round }];
    expect(faultsOf(list, units)).toEqual([]);
    expect(particlesOf(list)).toEqual([{ ...source, clearOf: round }]);
    // Plain data, and no field of a source without it.
    expect(JSON.parse(JSON.stringify(list))).toEqual(list);
    expect('clearOf' in source).toBe(false);
    const fault = 'thing 0 (small.torrent): the round it keeps clear is not a point of two numbers and a distance above zero';
    for (const wrong of [{ at: [1, 2, 3], withinM: 0.5 }, { at: [1], withinM: 0.5 }, { at: [1, Number.NaN], withinM: 0.5 }, { at: [1, 2], withinM: 0 }, { at: [1, 2], withinM: -1 }, { at: [1, 2] }, { withinM: 0.5 }, { at: '1 2', withinM: 0.5 }, null, 0.5]) {
      expect(faultsOf([{ ...source, clearOf: wrong } as never], units), JSON.stringify(wrong)).toEqual([fault]);
    }
  });
});

it('accepts a finite leaf on the whole journal only, including both ends of travel', () => {
  const book: import('./draw.ts').BuiltModel = {
    is: 'model', part: 'sideroom.journal-on-the-raised-slab', unit: 'sideroom', standIn: false,
    file: 'public/models/sideroom/journal-on-the-raised-slab.glb', pose: { p: [0, 0, 0], q: NO_TURN },
  };
  const folio: NonNullable<typeof book.folio> = { centre: [-5.91, -0.82, -36.93], yawDeg: 82, turn01: 0, bowRad: 0.32,
    inkColour: [0.05, 0.03, 0.01], leafGapM: 0.0016, inkLiftM: 0.0004, doorScale: 0.04 };
  for (const turn01 of [0, 0.5, 1]) expect(faultsOf([{ ...book, folio: { ...folio, turn01 } }], units)).toEqual([]);
  for (const wrong of [{ part: 'sideroom.other' }, { node: 'paper' }, { piece: 'again' }, { bones: {} }, { folio: null },
    ...[{ centre: [0, 0] }, { centre: [NaN, 0, 0] }, { yawDeg: Infinity }, { turn01: -0.1 }, { turn01: 1.1 }, { turn01: NaN },
      { bowRad: 0 }, { bowRad: 1 }, { inkColour: [1, 2, 3] }, { inkColour: null }, { leafGapM: 0.0003 }, { inkLiftM: NaN },
      { doorScale: 1 }].map((change) => ({ folio: { ...folio, ...change } }))]) {
    expect(faultsOf([{ ...book, folio, ...wrong } as never], units).join(' ')).toMatch(/folio/);
  }
});
