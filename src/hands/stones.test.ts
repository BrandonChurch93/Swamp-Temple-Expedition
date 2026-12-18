// The loose stones (./stones.ts), by program: where the one stone of the site lies, the pick-up, the carry, the
// throw with the hand's own speed, the flight swept along its path, each landing and its cue, the ring on the
// water and the mark the hands' drawing hands the engine, and that a stone harms nobody. No picture is made.
//
// Two worlds. The world of the site (every system of every folder, src/walk/systems.ts): the stone's place, and one
// throw from the deck into the swamp's water. And the hands' own test world (./testing.ts: a plain floor along the
// path, the hands' system) with a field of this file's own far to one side of the site: one thin floor of every
// ground kind, a sheet of water, thin walls, a low block, a pillar. The field's numbers are this file's own, in
// metres, and no number of the world.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, markFaultsOf, standInsOf, type BuiltModel, type DrawThing } from '../core/draw.ts';
import type { Floor, Ground, GroundKind, Shape, Solid, System, TickEvent, TickInputs, Vec3, World, WorldState } from '../walk/contract.ts';
import { bottomOf, inside, topOf } from '../walk/geometry.ts';
import { ringKeepTicks } from '../walk/marks.ts';
import type { WalkSources } from '../walk/sources.ts';
import { floorAt, makeState, makeWorld, setBackPresets, stepState } from '../walk/state.ts';
import { gatherSystems } from '../walk/systems.ts';
import { thingBox, thingFile } from './built.ts';
import { drawing } from './draw.ts';
import { heldUpSlot } from './held-up.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { handsOf } from './shapes.ts';
import type { HandsSlot } from './slot.ts';
import { standingSlot } from './standing.ts';
import { STONE, STONE_PART, carried, entryOf, firstMet, holdPoint, stoneMarks, stonePartOf, stonesMade, type Meetable, type Stone, type StonesPart } from './stones.ts';
import { systems } from './systems.ts';
import { Walk, handInputs, sources } from './testing.ts';

const N = buildOf({ sources });
const S = N.stones;
const HALF = S.acrossM / 2;
/** How far under a hand's middle the stone's middle is held (./stones.ts, holdPoint), for a hand that is not tilted. */
const PALM = (N.handSizeM[1] + S.acrossM) / 2;
const UNITS = Object.keys(sources.config.units);
const PICK_UP = `free:pick up:${STONE}`;
const THROW = `free:throw:${STONE}`;

// The units of the walk's table, the unit the walker stands in at the start, and one other that is neither that nor the stone's.
const AT_START = new Walk();
const TABLE_UNITS = [...new Set(AT_START.world.table.areas.flatMap((a) => a.states.map((s) => s.unit)))];
const START_UNIT = AT_START.world.table.areas.flatMap((a) => a.states).find((s) => s.id === AT_START.table.at)?.unit ?? '';
const OTHER_UNIT = TABLE_UNITS.find((u) => u !== START_UNIT && u !== S.lie[0].unit) ?? '';

// The field: this file's own numbers.
/** The x the field starts at: far from every floor of the site and of the tests' way. */
const FAR = 300;
/** How thick the field's thin floors and thin walls are. */
const THIN = 0.05;
const KINDS: readonly GroundKind[] = ['deck', 'planks', 'creaking plank', 'stone', 'mud', 'litter'];
const box = (centre: Vec3, size: Vec3, turnYDeg = 0): Shape => ({ kind: 'box', centre, size, turnYDeg });
/** The thin floor of a ground kind, its top at 0: two metres square, four metres from the next. `plain` names no kind. */
const padOf = (kind: GroundKind | 'plain'): Floor => {
  const i = kind === 'plain' ? KINDS.length : KINDS.indexOf(kind);
  return { id: `field.${kind}`, shape: box([FAR + 4 * i, -THIN / 2, 0], [2, THIN, 2]), ...(kind === 'plain' ? {} : { ground: kind }) };
};
const WATER = { id: 'field.water', shape: box([FAR, -0.51, 20], [6, 0.02, 6]) };
const BED: Floor = { id: 'field.bed', shape: box([FAR, -1.5 - THIN / 2, 20], [6, THIN, 6]) };
const WALL: Solid = { id: 'field.wall', shape: box([FAR, 1, -20], [4, 2, THIN]) };
const WALL_GROUND: Floor = { id: 'field.wall-ground', shape: box([FAR, -THIN / 2, -20], [8, THIN, 8]), ground: 'mud' };
const BLOCK: Solid = { id: 'field.block', shape: box([FAR + 20, 0.25, -20], [2, 0.5, 2]) };
const CORNER_A: Solid = { id: 'field.corner-a', shape: box([FAR + 40, 1, -20], [4, 2, 0.2]) };
const CORNER_B: Solid = { id: 'field.corner-b', shape: box([FAR + 42, 1, -18], [0.2, 2, 4]) };
const CORNER_GROUND: Floor = { id: 'field.corner-ground', shape: box([FAR + 40, -THIN / 2, -18], [8, THIN, 8]), ground: 'stone' };
const PILLAR: Solid = { id: 'field.pillar', shape: { kind: 'round', centre: [FAR + 60, 1, -20], radiusM: 0.3, heightM: 2 } };
const PILLAR_GROUND: Floor = { id: 'field.pillar-ground', shape: box([FAR + 60, -THIN / 2, -20], [8, THIN, 8]), ground: 'litter' };
// Two sheets of water of two units, one over the other at one height, the other unit's first; and a sheet of the other unit's alone.
const SHEETS = [{ id: `${OTHER_UNIT}.test-sheet`, shape: box([FAR + 80, -0.51, 20], [6, 0.02, 6]) }, { id: `${START_UNIT}.test-sheet`, shape: box([FAR + 81, -0.51, 20], [6, 0.02, 6]) }];
const LONE = { id: `${OTHER_UNIT}.test-lone`, shape: box([FAR + 100, -0.51, 20], [6, 0.02, 6]) };
const FIELD: Ground = {
  floors: [...KINDS.map(padOf), padOf('plain'), BED, WALL_GROUND, CORNER_GROUND, PILLAR_GROUND],
  solids: [WALL, BLOCK, CORNER_A, CORNER_B, PILLAR],
  waters: [WATER, ...SHEETS, LONE],
  places: [],
};

interface Asked { setBack: boolean; said: boolean | null }

/** The field's system: its ground, and the set-back a test asks for. It reports nothing else. */
const fieldSystem = (asked: Asked): System => ({
  name: 'test field',
  ground: () => FIELD,
  make: () => ({ field: true }),
  step(slot, tick) {
    if (asked.setBack) { asked.setBack = false; asked.said = tick.setBack('the test'); }
    return slot;
  },
});

/** A walk of the hands' test world with the field in it. */
function fieldWalk(preset = 'start', from: WalkSources = DECK_ALONE): { w: Walk; asked: Asked } {
  const asked: Asked = { setBack: false, said: null };
  return { w: new Walk({ preset, hands: [fieldSystem(asked), ...systems], sources: from }), asked };
}

/** The sources with `hands.build.stones` changed by a test. */
function withStones(change: Record<string, unknown>): WalkSources {
  const config = sources.config as unknown as { hands: { build: { stones: object } } };
  return { ...sources, config: { ...sources.config, hands: { ...config.hands, build: { ...config.hands.build, stones: { ...config.hands.build.stones, ...change } } } } as unknown as WalkSources['config'] };
}

/**
 * The entries of the site's list that lie in the boardwalk, chosen by their unit and not by their place in the list
 * (the lead's note LR-28 of Dec 14, 2026, point 2): the stone the cases of the field were written about, while the
 * site had that stone alone. So the sources of the field (DECK_ALONE) and the rows that read DECK_LIE stay on the
 * boardwalk's stone when the order of the list is turned. No more than that is held: five kept rows of this file
 * still take the first entry by its place (the four that read `S.lie[0]` and the one that reads `const [lie] = S.lie`).
 * With the order turned they are not moved onto another stone without a word; they fail aloud (a scratch copy with
 * the two entries turned: 5 of the 18 cases red, 13 green; the lead's note LR-30 of Dec 14, 2026, point 8).
 */
const DECK_LIE = S.lie.filter((lie) => lie.unit === 'boardwalk');
/**
 * The sources of a walk of the field where a case gives none: the site's own, with the boardwalk's stone alone laid.
 * A stone of another unit of the site finds the plain floor of the hands' test world under it and would lie in the
 * field's world too; the cases of the field are about one stone, and run in the world they ran in before the site
 * had a second (the lead's note LR-15 of Dec 14, 2026, point 5). The second stone has its own cases, at the end.
 */
const DECK_ALONE = withStones({ lie: DECK_LIE });

const stonesOf = (state: WorldState): StonesPart => {
  const part = handsOf(state).stones;
  if (!part) throw new Error('The test: the hands have no stone.');
  return part;
};
const stoneOf = (w: Walk, n = 0): Stone => stonesOf(w.state).stones[n];
const placeOf = (stone: Stone): Vec3 => {
  if (stone.at === null) throw new Error(`The test: the stone ${stone.id} is gone.`);
  return stone.at;
};
const plus = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const times = (a: Vec3, m: number): Vec3 => [a[0] * m, a[1] * m, a[2] * m];
/** Two rows of numbers are the same to nine places: a place or a speed that went through the rig's own frame and back. */
const near = (a: readonly number[] | null | undefined, b: readonly number[], what = ''): void => {
  expect(a?.length, what).toBe(b.length);
  b.forEach((x, i) => expect((a as readonly number[])[i], `${what}, axis ${i}`).toBeCloseTo(x, 9));
};
/** Where a hand is put so that the stone it holds is at a point. */
const handFor = (p: Vec3): Vec3 => [p[0], p[1] + PALM, p[2]];

/** The cue events of a row since a count of events, as their cue ids. */
const cuesOf = (events: readonly TickEvent[], from: number, row: string): string[] => events.slice(from).flatMap((e) => (e.kind === 'cue' && e.from === row ? [e.cue] : []));
/** How often a row of the table was taken since a count of events. */
const takenOf = (events: readonly TickEvent[], from: number, row: string): number => events.slice(from).filter((e) => e.kind === 'table' && e.act === row).length;
/** The cue the table's row of the throw gives for a word of what the stone met. */
const cueFor = (world: World, word: string): string => {
  const meets = world.table.free.find((f) => f.id === THROW)?.meets ?? [];
  const found = meets.filter((m) => m.what === word || m.what.split(/[^a-z]+/).includes(word));
  if (found.length !== 1) throw new Error(`The test: the row ${THROW} has ${found.length} entries for ${word}.`);
  return found[0].cue;
};

/** A free hand closes on the stone where it lies. */
function take(w: Walk, hand: HandName = 'other', n = 0): void {
  const at = plus(placeOf(stoneOf(w, n)), [0, HALF, 0]);
  w.tick({ [hand]: { at, closed: false } });
  w.tick({ [hand]: { at, closed: true } });
  expect(stoneOf(w, n).is, 'the stone is in the hand').toBe('held');
}

/** The hand that holds the stone carries it along a straight way at a speed and opens with the stone at `from`. */
function throwFrom(w: Walk, from: Vec3, v: Vec3, hand: HandName = 'other'): void {
  const dt = w.world.tickSeconds;
  for (let k = S.speedOverTicks + 1; k >= 1; k -= 1) w.tick({ [hand]: { at: handFor(plus(from, times(v, -dt * k))), closed: true } });
  w.tick({ [hand]: { at: handFor(from), closed: false } });
  expect(stoneOf(w).is, 'the stone has left the hand').toBe('flies');
}

/** The most ticks a flight may take: the longest flight of the config, and the ticks of one more second. */
const mostTicks = (world: World): number => Math.ceil((S.flightMostSeconds + 1) / world.tickSeconds);

/** The walker stands until the stone is in the air no more; every place it had in the air, the release first. */
function fly(w: Walk): Vec3[] {
  const way: Vec3[] = [placeOf(stoneOf(w))];
  for (let i = 0; stoneOf(w).is === 'flies'; i += 1) {
    if (i > mostTicks(w.world)) throw new Error('The test: the stone is in the air longer than the longest flight.');
    w.tick();
    const at = stoneOf(w).at;
    if (at !== null) way.push(at);
  }
  return way;
}

const drawn = (w: Walk): DrawThing[] => drawing.draw(w.hands, w.state.tick, w.world);
const stoneBoxes = (list: readonly DrawThing[]) => standInsOf(list).filter((s) => s.part === STONE_PART);
/** The stone as the drawing draws it since a script made its body: the built models of the stone's part (./built.ts). */
const stoneModels = (list: readonly DrawThing[]): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model' && t.part === STONE_PART);

describe('the loose stones', () => {
  it('two stones lie in the world of the site, each where the config lays it; the first of the list: on the planks of the boardwalk\'s own deck, whole on that floor, clear of every solid, in a unit of the table', () => {
    const world = makeWorld(sources, gatherSystems());
    const state = makeState(world, sources.config.seed, 'boardwalk');
    const part = stonesOf(state);
    // Every entry of the config's list has its stone in the world of the site: none lies over no floor.
    expect(S.lie.length).toBe(2);
    expect(part.stones.length).toBe(S.lie.length);
    expect(part.rings).toBeUndefined();
    const [lie] = S.lie;
    const [stone] = part.stones;
    expect(lie.unit).toBe('boardwalk');
    expect(stone.id).toBe('boardwalk.1');
    expect(stone.unit).toBe(lie.unit);
    expect(stone.is).toBe('lies');
    expect(world.table.areas.flatMap((a) => a.states).some((s) => s.unit === lie.unit)).toBe(true);
    const at = placeOf(stone);
    expect([at[0], at[2]]).toEqual(lie.at);
    // The floor under it: the highest one there, a floor of the stone's own unit, of planks.
    const under = world.ground.floors.filter((f) => inside(f.shape, at[0], at[2])).sort((a, b) => topOf(b.shape) - topOf(a.shape))[0];
    expect(under.id.startsWith(`${lie.unit}.`), under.id).toBe(true);
    expect(under.ground).toBe('planks');
    expect(at[1]).toBeCloseTo(topOf(under.shape) + HALF, 12);
    for (const [dx, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) expect(inside(under.shape, at[0] + dx * HALF, at[2] + dz * HALF), 'a corner of the stone is over its floor').toBe(true);
    for (const solid of world.ground.solids) expect(entryOf(solid.shape, HALF, at, at), solid.id).toBeNull();
    // It lies at every preset: it is laid when the world is made, whatever the walker has done.
    expect(stonesOf(makeState(world, sources.config.seed, 'start'))).toEqual(part);
  });

  it('the list of the config lays the stones by data alone: each entry names its unit, a stone is numbered within its unit, one over no floor is not there, and a unit the table does not have is a fault', () => {
    // A second place with a floor in the tests' world: where the walker stands at the start.
    const stands = AT_START.state.walker.rig.p;
    const other = OTHER_UNIT;
    expect(TABLE_UNITS).toContain(other);
    const lie = [...DECK_LIE, { unit: 'boardwalk', at: [FAR + 1000, 1000] }, { unit: 'boardwalk', at: [stands[0], stands[2]] }, { unit: other, at: [padOf('mud').shape.centre[0], padOf('mud').shape.centre[2]] }];
    const { w } = fieldWalk('start', withStones({ lie }));
    expect(stonesOf(w.state).stones.map((s) => `${s.id} ${s.unit} ${s.is}`)).toEqual(['boardwalk.1 boardwalk lies', 'boardwalk.3 boardwalk lies', `${other}.1 ${other} lies`]);
    expect(placeOf(stoneOf(w, 2))).toEqual([padOf('mud').shape.centre[0], HALF, padOf('mud').shape.centre[2]]);
    // Each is drawn, a piece of its own: the stone's built file at the place of each, and no stand-in box.
    expect(stoneModels(drawn(w)).map((s) => s.piece)).toEqual(['boardwalk.1', 'boardwalk.3', `${other}.1`]);
    expect(stoneModels(drawn(w)).map((s) => [s.file, s.pose.p])).toEqual([0, 1, 2].map((i) => [thingFile(w.world, STONE), placeOf(stoneOf(w, i))]));
    expect(stoneBoxes(drawn(w))).toEqual([]);
    expect(() => fieldWalk('start', withStones({ lie: [{ unit: 'no unit of the table', at: [0, 0] }] }))).toThrow(/no unit of the walk's table/);
    // Where the list is empty the hands' part of the state holds no word of a stone: the bytes of a world without one.
    const none = fieldWalk('start', withStones({ lie: [] })).w;
    expect(Object.hasOwn(none.hands, 'stones')).toBe(false);
    none.wait(3);
    expect(JSON.stringify(none.hands).includes('stones')).toBe(false);
    expect(stoneModels(drawn(none))).toEqual([]);
    expect(stoneBoxes(drawn(none))).toEqual([]);
    expect(drawing.marks(none.hands, none.state.tick, none.world)).toEqual([]);
    // The numbers are read from the config and held to their shape.
    for (const bad of [{ acrossM: 0 }, { fallMps2: -1 }, { speedOverTicks: 1.5 }, { flightMostSeconds: 'long' }, { lie: [{ unit: 'boardwalk' }] }, { lie: 'here' }]) {
      expect(() => buildOf({ sources: withStones(bad) }), JSON.stringify(bad)).toThrow(/`stones`/);
    }
  });

  it('a free hand that closes within reach of the stone picks it up, and the hands report it once by the table\'s own row; a hand out of reach, a hand that holds a thing, and a hand with a thing of the table within its reach take no stone', () => {
    const { w } = fieldWalk();
    const lies = placeOf(stoneOf(w));
    const p01 = w.world.table.free.find((f) => f.id === PICK_UP)?.cues ?? [];
    expect(p01).toEqual(['P01']);
    // Out of reach, by a hair: the reach is measured to the stone's side.
    const far = plus(lies, [0, HALF + N.reachM + 0.001, 0]);
    w.tick({ other: { at: far, closed: false } });
    w.tick({ other: { at: far, closed: true } });
    expect(stoneOf(w).is).toBe('lies');
    expect(takenOf(w.events, 0, PICK_UP)).toBe(0);
    // Within reach, by a hair.
    const near = plus(lies, [0, HALF + N.reachM - 0.001, 0]);
    w.tick({ other: { at: near, closed: false } });
    const from = w.events.length;
    w.tick({ other: { at: near, closed: true } });
    const held = stoneOf(w);
    expect(held.is).toBe('held');
    expect(held.hand).toBe('other');
    expect(held.at).toEqual(holdPoint(w.world, w.state.walker.hands.other));
    expect(takenOf(w.events, from, PICK_UP)).toBe(1);
    expect(cuesOf(w.events, from, PICK_UP)).toEqual(p01);
    // The stone is no thing of the table: no hand `holds` it, and the table's things stand as they stood.
    for (const h of HAND_NAMES) expect(w.hands.hands[h].holds).toBeNull();
    const tools = JSON.stringify(w.table.tools);
    // Held on, it is reported no more; and the other hand, closing beside it, takes nothing.
    w.wait(30);
    w.tick({ main: { at: near, closed: true } });
    w.wait(5);
    expect(takenOf(w.events, from, PICK_UP)).toBe(1);
    expect(stoneOf(w).hand).toBe('other');
    expect(JSON.stringify(w.table.tools)).toBe(tools);
    expect(w.events.some((e) => e.kind === 'refused')).toBe(false);

    // On the boardwalk both hands are full: a hand that holds a thing and closes at the stone takes none.
    const full = fieldWalk('boardwalk').w;
    for (const h of HAND_NAMES) expect(full.hands.hands[h].holds, h).not.toBeNull();
    const at = plus(placeOf(stoneOf(full)), [0, HALF, 0]);
    full.tick({ main: { at, closed: false } });
    full.tick({ main: { at, closed: true } });
    expect(stoneOf(full).is).toBe('lies');
    expect(takenOf(full.events, 0, PICK_UP)).toBe(0);
    // The other hand grips what it holds, sets it down beside the stone, and closes there again: the thing of the
    // table is within its reach, so it takes that and not the stone.
    const thing = full.hands.hands.other.holds;
    full.tick({ other: { closed: true } });
    full.tick({ other: { at, closed: true } });
    full.tick({ other: { at, closed: false } });
    expect(full.hands.hands.other.holds).toBeNull();
    expect(full.table.tools[thing as string]).toBe('down');
    full.tick({ other: { at, closed: true } });
    expect(full.hands.hands.other.holds).toBe(thing);
    expect(stoneOf(full).is).toBe('lies');
    expect(takenOf(full.events, 0, PICK_UP)).toBe(0);
    // Set down out of reach of the stone, the hand is free and the stone is its to take.
    const aside = plus(at, [0, 0, -(N.reachM * 4)]);
    full.tick({ other: { at: aside, closed: true } });
    full.tick({ other: { at: aside, closed: false } });
    expect(full.hands.hands.other.holds).toBeNull();
    take(full);
    expect(takenOf(full.events, 0, PICK_UP)).toBe(1);
  });

  it('the stone is carried at the hold point under the palm of the shut hand, and the drawing draws the one built file of the stone for it: where it lies, in the hand, and no more once it is gone', () => {
    const { w } = fieldWalk();
    const lying = stoneModels(drawn(w));
    expect(lying.length).toBe(1);
    // The whole of what is drawn: the file the config names for the stone, built and no stand-in, the stone's own piece, on the place the state has it, not turned.
    expect(lying[0]).toEqual({ is: 'model', part: STONE_PART, unit: HANDS, standIn: false, file: thingFile(w.world, STONE), piece: 'boardwalk.1', pose: { p: placeOf(stoneOf(w)), q: [0, 0, 0, 1] } });
    expect(stoneBoxes(drawn(w))).toEqual([]);
    // The file stands inside the box the walk measures a stone with, its origin that box's middle, its underside on that
    // box's floor (./things.json, as the hand-in wrote it from the bake): laid on the stone's place it rests on the floor the stone lies on.
    const built = thingBox(STONE);
    expect(built.min[1]).toBeCloseTo(-HALF, 6);
    for (const axis of [0, 1, 2]) {
      expect(built.min[axis]).toBeGreaterThanOrEqual(-HALF - 1e-6);
      expect(built.max[axis]).toBeLessThanOrEqual(HALF + 1e-6);
    }
    expect(placeOf(stoneOf(w))[1] + built.min[1]).toBeCloseTo(floorAt(w.world.ground, placeOf(stoneOf(w))[0], placeOf(stoneOf(w))[2]) ?? Number.NaN, 6);
    expect(faultsOf(drawn(w), UNITS)).toEqual([]);
    // A built file that lies in the world is named as waiting there (tests/hands/all-drawn.test.ts holds every such name to a model of the list).
    expect(drawing.waiting?.(w.hands, w.state.tick, w.world)).toContain(STONE_PART);
    take(w);
    for (const to of [[FAR, 1, 0], [FAR + 1, 1.5, 2], [FAR - 3, 0.7, -1]] as Vec3[]) {
      w.tick({ other: { at: to, closed: true } });
      const hand = w.state.walker.hands.other;
      near(hand.p, to, 'the hand');
      // Under the palm by half the hand's thickness and half the stone: no number of its own.
      expect(placeOf(stoneOf(w))).toEqual(holdPoint(w.world, hand));
      expect(placeOf(stoneOf(w))[1]).toBeCloseTo(to[1] - PALM, 12);
      const held = stoneModels(drawn(w));
      expect(held.length).toBe(1);
      expect(held[0].file).toBe(thingFile(w.world, STONE));
      expect(stoneBoxes(drawn(w))).toEqual([]);
      expect(held[0].pose).toEqual({ p: holdPoint(w.world, w.hands.hands.other.pose), q: w.hands.hands.other.pose.q });
      // The hand is shut and holds nothing of the table: it is drawn as a shut hand is drawn today.
      expect(w.hands.hands.other.closed).toBe(true);
      expect(w.hands.hands.other.holds).toBeNull();
    }
    // In a hand it is on the walker: it is not named as waiting. Held up into his view it is drawn with the hand held up.
    expect(drawing.waiting?.(w.hands, w.state.tick, w.world)).not.toContain(STONE_PART);
    const up = drawing.heldUp(w.hands, w.state.tick, w.world);
    const shown = stoneModels(drawing.draw(up, w.state.tick, w.world));
    expect(shown.length).toBe(1);
    expect(shown[0].pose.p).toEqual(holdPoint(w.world, up.hands.other.pose));
    expect(faultsOf(drawn(w), UNITS)).toEqual([]);
    // Gone into the water, it is drawn no more and waits nowhere.
    throwFrom(w, [FAR, 1, 20], [0, 0, 0]);
    fly(w);
    expect(stoneOf(w)).toEqual({ id: 'boardwalk.1', unit: 'boardwalk', is: 'gone', at: null });
    expect(stoneModels(drawn(w))).toEqual([]);
    expect(stoneBoxes(drawn(w))).toEqual([]);
    expect(drawing.waiting?.(w.hands, w.state.tick, w.world)).not.toContain(STONE_PART);
  });

  it('the slot of a walker who stands somewhere (./standing.ts) and the slot of the hands held up (./held-up.ts) carry the stones as they are given: lying, in a hand, and with a ring', () => {
    const { w } = fieldWalk();
    const made = (): [string, HandsSlot | null][] => {
      const rig = w.state.walker.rig;
      return [['standing', standingSlot(w.world, w.hands, { x: rig.p[0], z: rig.p[2], yawDeg: rig.yawDeg })], ['held up', heldUpSlot(w.world, w.hands)]];
    };
    const holds = (when: string): void => {
      const given = w.hands.stones;
      expect(given, when).toBeDefined();
      const before = JSON.stringify(w.hands);
      for (const [name, slot] of made()) {
        expect(slot, `${when}, ${name}`).not.toBeNull();
        // The very stones of the given slot, not a copy and not moved.
        expect(slot?.stones === given, `${when}, ${name}`).toBe(true);
        const shown = stoneModels(drawing.draw(slot as HandsSlot, w.state.tick, w.world));
        expect(shown.length, `${when}, ${name}`).toBe(given?.stones.some((x) => x.at !== null) ? 1 : 0);
        for (const one of shown) expect(one.file, `${when}, ${name}`).toBe(thingFile(w.world, STONE));
        expect(stoneBoxes(drawing.draw(slot as HandsSlot, w.state.tick, w.world)), `${when}, ${name}`).toEqual([]);
        expect(drawing.marks(slot as HandsSlot, w.state.tick, w.world), `${when}, ${name}`).toEqual(stoneMarks(given));
      }
      // The drawing's own two members give the same slots; the given slot is not changed.
      const rig = w.state.walker.rig;
      expect(drawing.stand(w.hands, w.world, { x: rig.p[0], z: rig.p[2], yawDeg: rig.yawDeg })?.stones === given, when).toBe(true);
      expect(drawing.heldUp(w.hands, w.state.tick, w.world).stones === given, when).toBe(true);
      expect(JSON.stringify(w.hands), when).toBe(before);
    };
    holds('the stone lies');
    take(w);
    holds('the stone is in a hand');
    throwFrom(w, plus(WATER.shape.centre, [0, 1, 0]), [0, 0, 0]);
    holds('the stone is in the air');
    fly(w);
    expect((w.hands.stones?.rings ?? []).length).toBe(1);
    holds('the stone is gone and its ring is on the water');
  });

  it('where no stone is, each made slot is as before, field for field: the slot of the hands, the standing slot and the held-up slot have the same keys and the same values as in a world with a stone, less the one field', () => {
    const keys = ['hands', 'things', 'body', 'rides', 'blade', 'light', 'messages', 'far'];
    for (const preset of ['start', 'boardwalk']) {
      const none = fieldWalk(preset, withStones({ lie: [] })).w;
      const one = fieldWalk(preset).w;
      for (const w of [none, one]) w.wait(3);
      const slots = (w: Walk): [string, HandsSlot | null][] => {
        const rig = w.state.walker.rig;
        return [['the hands', w.hands], ['standing', standingSlot(w.world, w.hands, { x: rig.p[0], z: rig.p[2], yawDeg: rig.yawDeg })], ['held up', heldUpSlot(w.world, w.hands)]];
      };
      const [without, with_] = [slots(none), slots(one)];
      for (let i = 0; i < without.length; i += 1) {
        const [name, bare] = without[i];
        const full = with_[i][1];
        if (bare === null || full === null) throw new Error(`The test: no ${name} slot at ${preset}.`);
        expect(Object.keys(bare), `${preset}, ${name}`).toEqual(keys);
        expect(Object.keys(full), `${preset}, ${name}`).toEqual([...keys, 'stones']);
        const { stones, ...rest } = full;
        expect(stones, `${preset}, ${name}`).toBe(one.hands.stones);
        expect(rest, `${preset}, ${name}`).toEqual(bare);
        expect(JSON.stringify(rest), `${preset}, ${name}`).toBe(JSON.stringify(bare));
      }
    }
  });

  it('the opening hand throws the stone with the hand\'s own speed, measured over the config\'s ticks; a hand held still lets it fall; the walker\'s own going and a set-back are no move of the hand', () => {
    const { w } = fieldWalk();
    const dt = w.world.tickSeconds;
    take(w);
    const v: Vec3 = [2, 3, -1.5];
    const from: Vec3 = [FAR + 100, 5, 100];
    throwFrom(w, from, v);
    const thrown = stoneOf(w);
    for (const i of [0, 1, 2]) {
      expect(placeOf(thrown)[i], `the place of the release, axis ${i}`).toBeCloseTo(from[i], 9);
      expect(thrown.speed?.[i], `the speed, axis ${i}`).toBeCloseTo(v[i], 9);
    }
    // It flies from the next tick: the speed gains the fall, and the tick's way is that speed's.
    w.tick();
    const next = stoneOf(w);
    expect(next.speed?.[1]).toBeCloseTo(v[1] - S.fallMps2 * dt, 9);
    for (const i of [0, 1, 2]) expect(placeOf(next)[i]).toBeCloseTo(from[i] + (next.speed as Vec3)[i] * dt, 9);
    expect(next.flownTicks).toBe(1);
    // Over nothing it falls until it is under the lowest ground of the world: gone, with no cue, the landing told once.
    const before = w.events.length;
    fly(w);
    expect(stoneOf(w).is).toBe('gone');
    expect(cuesOf(w.events, before, THROW)).toEqual([]);
    expect(takenOf(w.events, before, THROW)).toBe(1);

    // A hand held still for the ticks of the measure lets the stone fall with no speed.
    const still = fieldWalk().w;
    take(still);
    const over: Vec3 = plus(padOf('planks').shape.centre, [0, 1, 0]);
    still.tick({ other: { at: handFor(over), closed: true } });
    still.wait(S.speedOverTicks);
    still.tick({ other: { closed: false } });
    near(stoneOf(still).speed, [0, 0, 0], 'the speed of a hand held still');
    const fell = fly(still);
    for (const p of fell) near([p[0], p[2]], [over[0], over[2]], 'it falls straight');
    expect(stoneOf(still).is).toBe('lies');

    // The walker goes on his own feet with the hand held still before him: the hand moves through the world at his
    // pace, and the stone it opens on has no speed of its own. Then a set-back carries him and his hand back in one
    // tick, and the hand that opens after it throws nothing.
    const free = setBackPresets(w.world).map((x) => x.name).find((name) => HAND_NAMES.every((h) => fieldWalk(name).w.hands.hands[h].holds === null));
    if (free === undefined) throw new Error('The test: no set-back point has the walker with free hands.');
    const { w: goes, asked } = fieldWalk(free);
    take(goes);
    const raw = (inputs: TickInputs): void => { const stepped = stepState(goes.world, goes.state, inputs); goes.state = stepped.state; goes.events.push(...stepped.events); };
    // The hand is brought before him, and from then on the inputs keep it where it is in the rig's own frame.
    const start = goes.state.walker.rig.p;
    goes.tick({ other: { at: [start[0], start[1] + 1, start[2]], closed: true } });
    const kept = handInputs(goes.world, goes.state, {});
    const walking: TickInputs = { ...kept, move: { forward: 1, right: 0, run: false } };
    for (let i = 0; i < 60; i += 1) raw(walking);
    const gone = Math.hypot(goes.state.walker.rig.p[0] - start[0], goes.state.walker.rig.p[2] - start[2]);
    expect(gone, 'he has walked').toBeGreaterThan(0.5);
    expect((stoneOf(goes).trail ?? []).length).toBe(S.speedOverTicks);
    const carriedTo = placeOf(stoneOf(goes));
    asked.setBack = true;
    raw(walking);
    expect(asked.said).toBe(true);
    expect(goes.events.some((e) => e.kind === 'setBack')).toBe(true);
    // He is back at the point, the stone is still in his hand, and it came back with the hand.
    const back = stoneOf(goes);
    expect(back.is).toBe('held');
    expect(back.hand).toBe('other');
    expect(placeOf(back)).toEqual(holdPoint(goes.world, goes.state.walker.hands.other));
    expect(Math.hypot(placeOf(back)[0] - carriedTo[0], placeOf(back)[2] - carriedTo[2]), 'the stone came back with him').toBeGreaterThan(0.5);
    expect((back.trail ?? []).length).toBe(1);
    raw({ ...kept, grip: { ...kept.grip, other: false } });
    const let_ = stoneOf(goes);
    expect(let_.is).toBe('flies');
    for (const i of [0, 1, 2]) expect(let_.speed?.[i], `after the set-back, axis ${i}`).toBeCloseTo(0, 9);
    // And while he walked, before any set-back: the same hand, still in the rig's frame, opens on a stone of no speed.
    const { w: walks } = fieldWalk(free);
    take(walks);
    const from2 = walks.state.walker.rig.p;
    walks.tick({ other: { at: [from2[0], from2[1] + 1, from2[2]], closed: true } });
    const hold = handInputs(walks.world, walks.state, {});
    for (let i = 0; i < 30; i += 1) { const stepped = stepState(walks.world, walks.state, { ...hold, move: { forward: 1, right: 0, run: false } }); walks.state = stepped.state; }
    const opened = stepState(walks.world, walks.state, { ...hold, move: { forward: 1, right: 0, run: false }, grip: { ...hold.grip, other: false } });
    const dropped = stonesOf(opened.state).stones[0];
    expect(dropped.is).toBe('flies');
    for (const i of [0, 1, 2]) expect(dropped.speed?.[i], `while he walks, axis ${i}`).toBeCloseTo(0, 9);
  });

  it('a stone that lands on a floor lies there and gives the cue of that floor\'s ground kind, once: wood for the deck, the planks and a creaking plank, stone, mud, leaf litter; a floor that names no kind gives none; it can be picked up again where it lies', () => {
    const { w } = fieldWalk();
    expect(Object.fromEntries(['water', 'stone', 'wood', 'mud', 'litter'].map((word) => [word, cueFor(w.world, word)]))).toEqual({ water: 'P02', stone: 'P03', wood: 'P04', mud: 'P05', litter: 'P18' });
    const wood = cueFor(w.world, 'wood');
    const want: [GroundKind | 'plain', string[]][] = [['deck', [wood]], ['planks', [wood]], ['creaking plank', [wood]], ['stone', [cueFor(w.world, 'stone')]], ['mud', [cueFor(w.world, 'mud')]], ['litter', [cueFor(w.world, 'litter')]], ['plain', []]];
    let picked = 0;
    for (const [kind, cues] of want) {
      take(w);
      picked += 1;
      const pad = padOf(kind);
      const c = pad.shape.centre;
      throwFrom(w, [c[0] - 0.4, 0.8, c[2]], [1, 1, 0.5]);
      const from = w.events.length;
      fly(w);
      const lies = stoneOf(w);
      expect(lies.is, kind).toBe('lies');
      expect(placeOf(lies)[1], kind).toBe(topOf(pad.shape) + HALF);
      expect(inside(pad.shape, placeOf(lies)[0], placeOf(lies)[2]), kind).toBe(true);
      expect(cuesOf(w.events, from, THROW), kind).toEqual(cues);
      expect(takenOf(w.events, from, THROW), kind).toBe(1);
      // The cue is given where the stone came to lie.
      const where = w.events.slice(from).find((e) => e.kind === 'cue' && e.from === THROW);
      if (where?.kind === 'cue') expect(where.p).toEqual(placeOf(lies));
      // It lies: nothing more is told of it, however long.
      w.wait(20);
      expect(takenOf(w.events, from, THROW), kind).toBe(1);
      expect(stoneOf(w)).toEqual(lies);
    }
    expect(takenOf(w.events, 0, PICK_UP)).toBe(picked);
    expect(w.events.some((e) => e.kind === 'refused' || e.kind === 'setBack' || e.kind === 'touch')).toBe(false);
  });

  it('a stone that lands in water is gone, gives the cue of water once, and leaves one ring there: the hands\' drawing hands the engine one mark for it, whole and without fault, as long as the walk keeps a ring; gone stays gone, after a set-back too', () => {
    const free = setBackPresets(fieldWalk().w.world).map((x) => x.name).find((name) => HAND_NAMES.every((h) => fieldWalk(name).w.hands.hands[h].holds === null));
    if (free === undefined) throw new Error('The test: no set-back point has the walker with free hands.');
    const { w, asked } = fieldWalk(free);
    const unit = w.world.table.areas.flatMap((a) => a.states).find((s) => s.id === w.table.at)?.unit;
    expect(drawing.marks(w.hands, w.state.tick, w.world)).toEqual([]);
    take(w);
    const c = WATER.shape.centre;
    throwFrom(w, [c[0] - 1, 1, c[2]], [2, 2, 1]);
    const from = w.events.length;
    fly(w);
    const born = w.state.tick;
    expect(stoneOf(w)).toEqual({ id: 'boardwalk.1', unit: 'boardwalk', is: 'gone', at: null });
    expect(cuesOf(w.events, from, THROW)).toEqual([cueFor(w.world, 'water')]);
    expect(takenOf(w.events, from, THROW)).toBe(1);
    const rings = stonesOf(w.state).rings ?? [];
    expect(rings.length).toBe(1);
    const [ring] = rings;
    // On the water's surface, inside the sheet; the water's own id names no unit, so the ring is of the unit the table stands in.
    expect(ring.at[1]).toBe(topOf(WATER.shape));
    expect(inside(WATER.shape, ring.at[0], ring.at[2])).toBe(true);
    expect(ring).toEqual({ unit, at: ring.at, bornTick: born, strength: 1 });
    const cue = w.events.slice(from).find((e) => e.kind === 'cue' && e.from === THROW);
    expect(cue?.kind === 'cue' ? cue.p : null).toEqual(ring.at);
    // The mark: the giver's part, its unit, the place, the tick it was born at, the whole strength; no heading, no speed.
    const marks = drawing.marks(w.hands, w.state.tick, w.world);
    expect(marks).toEqual([{ part: STONE_PART, unit, at: ring.at, bornTick: born, strength: 1 }]);
    expect(marks).toEqual(stoneMarks(w.hands.stones));
    expect(markFaultsOf(marks, w.state.tick, UNITS)).toEqual([]);
    // A set-back takes neither the ring nor the stone's being gone.
    w.wait(10);
    asked.setBack = true;
    w.tick();
    expect(asked.said).toBe(true);
    expect(stoneOf(w).is).toBe('gone');
    expect(stonesOf(w.state).rings).toEqual([ring]);
    // It is kept as long as the walk keeps a ring of the walker's, and not a tick longer; the mark is whole to the last.
    const keep = ringKeepTicks(w.world);
    w.wait(born + keep - w.state.tick);
    expect(w.state.tick).toBe(born + keep);
    expect(drawing.marks(w.hands, w.state.tick, w.world)).toEqual(marks);
    expect(markFaultsOf(drawing.marks(w.hands, w.state.tick, w.world), w.state.tick, UNITS)).toEqual([]);
    w.tick();
    expect(Object.hasOwn(stonesOf(w.state), 'rings')).toBe(false);
    expect(drawing.marks(w.hands, w.state.tick, w.world)).toEqual([]);
    // Gone stays gone: no hand finds it where it lay, and nothing more is told of it.
    const lay = plus([S.lie[0].at[0], 0, S.lie[0].at[1]], [0, 0, 0]);
    w.tick({ other: { at: lay, closed: false } });
    w.tick({ other: { at: lay, closed: true } });
    w.wait(30);
    expect(stoneOf(w).is).toBe('gone');
    expect(takenOf(w.events, from, THROW)).toBe(1);
    expect(takenOf(w.events, 0, PICK_UP)).toBe(1);
    // Until the world is made anew: then it lies where the config lays it.
    expect(stonesOf(makeState(w.world, sources.config.seed, free)).stones[0].is).toBe('lies');

    // The ring's unit is the unit the water's own id begins with; where sheets of two units lie over one another
    // at the place, the unit the table stands in, though the other's sheet comes first in the ground's order.
    expect(TABLE_UNITS).toContain(START_UNIT);
    expect(TABLE_UNITS).toContain(OTHER_UNIT);
    for (const [sheet, at, wanted] of [[LONE, LONE.shape.centre, OTHER_UNIT], [SHEETS[0], [FAR + 80.5, 0, 20], START_UNIT], [SHEETS[0], [FAR + 77.5, 0, 20], OTHER_UNIT]] as [typeof LONE, Vec3, string][]) {
      const { w: one } = fieldWalk();
      take(one);
      throwFrom(one, [at[0], 1, at[2]], [0, 0, 0]);
      fly(one);
      const left = stonesOf(one.state).rings ?? [];
      expect(left.length, sheet.id).toBe(1);
      expect(left[0].at[1], sheet.id).toBe(topOf(sheet.shape));
      expect(left[0].unit, `${sheet.id} at ${at[0]}`).toBe(wanted);
      expect(markFaultsOf(drawing.marks(one.hands, one.state.tick, one.world), one.state.tick, UNITS)).toEqual([]);
    }

    // A stone let go under a water's surface is gone with no cue and no ring.
    const { w: under } = fieldWalk();
    take(under);
    under.tick({ other: { at: handFor([c[0], topOf(WATER.shape) - 0.3, c[2]]), closed: true } });
    under.tick({ other: { closed: false } });
    const then = under.events.length;
    fly(under);
    expect(stoneOf(under).is).toBe('gone');
    expect(cuesOf(under.events, then, THROW)).toEqual([]);
    expect(stonesOf(under.state).rings).toBeUndefined();
  });

  it('a thrown stone is swept along its path: at 30 metres a second it passes through no thin floor, no thin wall and no sheet of water between two ticks', () => {
    const fast = 30;
    // The way of one tick at that speed is ten times the thickness of what it meets.
    const { w } = fieldWalk();
    expect(fast * w.world.tickSeconds).toBeGreaterThanOrEqual(10 * THIN);
    // Straight down onto a thin floor with nothing under it: it lies on the floor's top.
    const pad = padOf('planks');
    take(w);
    throwFrom(w, plus(pad.shape.centre, [0.3, 3, 0.2]), [0, -fast, 0]);
    let from = w.events.length;
    let way = fly(w);
    expect(stoneOf(w).is).toBe('lies');
    near(placeOf(stoneOf(w)), [pad.shape.centre[0] + 0.3, topOf(pad.shape) + HALF, pad.shape.centre[2] + 0.2], 'on the thin floor');
    expect(placeOf(stoneOf(w))[1]).toBe(topOf(pad.shape) + HALF);
    for (const p of way) expect(p[1]).toBeGreaterThanOrEqual(topOf(pad.shape) + HALF);
    expect(cuesOf(w.events, from, THROW)).toEqual([cueFor(w.world, 'wood')]);
    // Aslant onto the next thin floor: it lies on the floor's top, where its way came down to it.
    const slab = padOf('stone');
    take(w);
    throwFrom(w, plus(slab.shape.centre, [-0.9, 1.2, 0]), [fast * 0.6, -fast * 0.8, 0]);
    from = w.events.length;
    way = fly(w);
    expect(stoneOf(w).is).toBe('lies');
    expect(placeOf(stoneOf(w))[1]).toBe(topOf(slab.shape) + HALF);
    expect(inside(slab.shape, placeOf(stoneOf(w))[0], placeOf(stoneOf(w))[2])).toBe(true);
    for (const p of way) expect(p[1]).toBeGreaterThanOrEqual(topOf(slab.shape) + HALF);
    expect(cuesOf(w.events, from, THROW)).toEqual([cueFor(w.world, 'stone')]);
    // Level at a thin wall: it never comes nearer the wall than half a stone, and never behind it.
    const face = WALL.shape.centre[2] + THIN / 2;
    take(w);
    throwFrom(w, [WALL.shape.centre[0], 1, face + 2], [0, 0, -fast]);
    from = w.events.length;
    way = fly(w);
    for (const p of way) expect(p[2]).toBeGreaterThanOrEqual(face + HALF - 1e-9);
    expect(stoneOf(w).is).toBe('lies');
    expect(placeOf(stoneOf(w))[2]).toBeCloseTo(face + HALF, 9);
    expect(cuesOf(w.events, from, THROW)).toEqual([cueFor(w.world, 'mud')]);
    // From under a thin floor, straight up: it stops under the floor and never comes through it.
    const roof = padOf('mud');
    take(w);
    throwFrom(w, plus(roof.shape.centre, [0, -2, 0]), [0, fast, 0]);
    from = w.events.length;
    way = fly(w);
    for (const p of way) expect(p[1]).toBeLessThanOrEqual(bottomOf(roof.shape) - HALF + 1e-9);
    expect(stoneOf(w).is).toBe('gone');
    expect(cuesOf(w.events, from, THROW)).toEqual([]);
    // Straight down at a sheet of water two centimetres thick, a bed under it: the water takes it, the bed never has it.
    const { w: wet } = fieldWalk();
    take(wet);
    throwFrom(wet, plus(WATER.shape.centre, [0, 3, 0]), [0, -fast, 0]);
    from = wet.events.length;
    way = fly(wet);
    expect(stoneOf(wet).is).toBe('gone');
    for (const p of way) expect(p[1]).toBeGreaterThan(topOf(WATER.shape));
    expect(cuesOf(wet.events, from, THROW)).toEqual([cueFor(wet.world, 'water')]);
    expect((stonesOf(wet.state).rings ?? []).length).toBe(1);
    // The sweep reads the whole way at once, however long it is and however thin the thing: a way of a kilometre
    // through a sheet a millimetre thick comes into it, and at the right share of the way.
    const sheet = box([0, 0, 0], [1, 0.001, 1]);
    const entry = entryOf(sheet, 0, [0, 500, 0], [0, -500, 0]);
    expect(entry).not.toBeNull();
    expect(entry === 'in' || entry === null ? null : entry.face).toBe('top');
    expect(entry === 'in' || entry === null ? NaN : entry.t).toBeCloseTo(0.4999995, 9);
    expect(entryOf(sheet, 0, [2, 500, 0], [2, -500, 0])).toBeNull();
    const ground: Meetable = { floors: [{ id: 'sheet', shape: sheet }], solids: [], waters: [] };
    expect(firstMet(ground, [0, 500, 0], [0, -500, 0], HALF, false)?.what).toBe('floor');
    expect(firstMet({ floors: [], solids: [{ id: 'sheet', shape: box([0, 0, 0], [1, 1, 0.001]) }], waters: [] }, [0, 0, 500], [0, 0, -500], HALF, false)?.what).toBe('side');
  });

  it('a stone that meets a solid from above comes to rest on its top with no cue; one that meets a solid\'s side falls straight down outside it and lands by the rows of the floors; in a corner of two solids and at a pillar it is never in a loop', () => {
    const { w } = fieldWalk();
    // From above onto the low block: it rests on the block's top, the landing is told once, and no cue is given.
    take(w);
    throwFrom(w, plus(BLOCK.shape.centre, [-0.5, 1.5, 0.2]), [1, 0, 0]);
    let from = w.events.length;
    fly(w);
    expect(stoneOf(w).is).toBe('lies');
    expect(placeOf(stoneOf(w))[1]).toBe(topOf(BLOCK.shape) + HALF);
    expect(inside(BLOCK.shape, placeOf(stoneOf(w))[0], placeOf(stoneOf(w))[2])).toBe(true);
    expect(cuesOf(w.events, from, THROW)).toEqual([]);
    expect(takenOf(w.events, from, THROW)).toBe(1);
    // At the wall's side: it stops outside the wall and from there falls straight down, onto the mud under it.
    const face = WALL.shape.centre[2] + THIN / 2;
    take(w);
    throwFrom(w, [WALL.shape.centre[0] + 0.5, 1.2, face + 1], [0, 2, -6]);
    from = w.events.length;
    let way = fly(w);
    const met = way.findIndex((p) => Math.abs(p[2] - (face + HALF)) < 1e-9);
    expect(met).toBeGreaterThan(0);
    for (const p of way.slice(met)) expect([p[0], p[2]]).toEqual([way[met][0], way[met][2]]);
    for (let i = met + 1; i < way.length; i += 1) expect(way[i][1]).toBeLessThan(way[i - 1][1]);
    expect(inside(WALL.shape, way[met][0], way[met][2])).toBe(false);
    expect(stoneOf(w).is).toBe('lies');
    expect(placeOf(stoneOf(w))).toEqual([way[met][0], topOf(WALL_GROUND.shape) + HALF, way[met][2]]);
    expect(cuesOf(w.events, from, THROW)).toEqual([cueFor(w.world, 'mud')]);
    expect(takenOf(w.events, from, THROW)).toBe(1);
    // Let go with its middle deep inside the wall: it falls straight down through it and lands under it.
    take(w);
    w.tick({ other: { at: handFor([WALL.shape.centre[0] - 1, 1, WALL.shape.centre[2]]), closed: true } });
    w.wait(S.speedOverTicks);
    w.tick({ other: { closed: false } });
    from = w.events.length;
    way = fly(w);
    for (const p of way) near([p[0], p[2]], [WALL.shape.centre[0] - 1, WALL.shape.centre[2]], 'straight down through the wall');
    expect(placeOf(stoneOf(w))[1]).toBe(topOf(WALL_GROUND.shape) + HALF);
    expect(cuesOf(w.events, from, THROW)).toEqual([cueFor(w.world, 'mud')]);
    // Let go inside it no deeper under its top than the stone is across: it comes to rest on the top, with no cue.
    take(w);
    w.tick({ other: { at: handFor([WALL.shape.centre[0] - 1, topOf(WALL.shape) - S.acrossM / 2, WALL.shape.centre[2]]), closed: true } });
    w.tick({ other: { closed: false } });
    from = w.events.length;
    fly(w);
    near(placeOf(stoneOf(w)), [WALL.shape.centre[0] - 1, topOf(WALL.shape) + HALF, WALL.shape.centre[2]], 'on the wall\'s top');
    expect(placeOf(stoneOf(w))[1]).toBe(topOf(WALL.shape) + HALF);
    expect(cuesOf(w.events, from, THROW)).toEqual([]);
    // Into the corner of two walls, from many sides and at many speeds: every flight ends, on the stone floor under
    // the corner, outside both walls, with that floor's cue once. `fly` itself fails a flight longer than the longest.
    const corner: Vec3 = [CORNER_B.shape.centre[0], 1, CORNER_A.shape.centre[2]];
    for (const speed of [3, 9, 30]) {
      for (const [dx, dz] of [[-1, 1], [-1.5, 0.4], [-0.4, 1.5], [-2, 0.11], [-0.11, 2]] as [number, number][]) {
        take(w);
        const far = Math.hypot(dx, dz);
        throwFrom(w, plus(corner, [dx, 0.2, dz]), [(-dx / far) * speed, 1, (-dz / far) * speed]);
        from = w.events.length;
        way = fly(w);
        const name = `speed ${speed}, from ${dx}, ${dz}`;
        expect(way.length, name).toBeLessThan(mostTicks(w.world));
        expect(stoneOf(w).is, name).toBe('lies');
        const lies = placeOf(stoneOf(w));
        expect(lies[1], name).toBe(topOf(CORNER_GROUND.shape) + HALF);
        for (const wall of [CORNER_A, CORNER_B]) expect(inside(wall.shape, lies[0], lies[2]), `${name}, ${wall.id}`).toBe(false);
        // It never came behind either wall.
        for (const p of way) {
          expect(p[2], name).toBeGreaterThan(CORNER_A.shape.centre[2]);
          expect(p[0], name).toBeLessThan(CORNER_B.shape.centre[0]);
        }
        expect(cuesOf(w.events, from, THROW), name).toEqual([cueFor(w.world, 'stone')]);
        expect(takenOf(w.events, from, THROW), name).toBe(1);
      }
    }
    // At a round pillar: it stops at the pillar's side, half a stone from it, and falls onto the leaf litter under it.
    take(w);
    const pc = PILLAR.shape.centre;
    throwFrom(w, [pc[0] - 2, 1, pc[2] + 0.1], [8, 1, 0]);
    from = w.events.length;
    way = fly(w);
    for (const p of way) expect(Math.hypot(p[0] - pc[0], p[2] - pc[2])).toBeGreaterThanOrEqual(0.3 + HALF - 1e-9);
    expect(way.some((p) => Math.abs(Math.hypot(p[0] - pc[0], p[2] - pc[2]) - (0.3 + HALF)) < 1e-9)).toBe(true);
    expect(placeOf(stoneOf(w))[1]).toBe(topOf(PILLAR_GROUND.shape) + HALF);
    expect(cuesOf(w.events, from, THROW)).toEqual([cueFor(w.world, 'litter')]);
    expect(w.events.some((e) => e.kind === 'refused' || e.kind === 'setBack' || e.kind === 'touch')).toBe(false);
  });

  it('a stone harms nobody and stops nobody: the hands hand the walk no shape for it, lying, held or in the air; and a thing of the table that comes into the hand that holds it lets it fall', () => {
    const { w } = fieldWalk();
    const [hands] = systems;
    const shapes = (): string[] => (hands.moving?.(w.hands, w.state.tick, w.world).shapes ?? []).map((s) => s.id);
    const allowed = [`${HANDS}.swing`, `${HANDS}.light`];
    const seen = new Set<string>(shapes());
    take(w);
    for (const id of shapes()) seen.add(id);
    throwFrom(w, [FAR, 1, 0], [1, 2, 0]);
    while (stoneOf(w).is === 'flies') { for (const id of shapes()) seen.add(id); w.tick(); }
    for (const id of seen) expect(allowed).toContain(id);
    const moving = hands.moving?.(w.hands, w.state.tick, w.world);
    expect(moving?.floors).toEqual([]);
    expect(moving?.waters).toEqual([]);
    expect(w.events.some((e) => e.kind === 'setBack' || e.kind === 'touch' || e.kind === 'refused')).toBe(false);
    // The hand that holds a stone gets a thing of the table: the stone falls from where it was, with no speed.
    const { w: other } = fieldWalk();
    take(other);
    other.tick({ other: { at: [FAR, 1, 0], closed: true } });
    const part = stonesOf(other.state);
    const fell = carried(part, other.world, other.state.walker, { main: false, other: true }, false).stones[0];
    expect(fell).toEqual({ id: 'boardwalk.1', unit: 'boardwalk', is: 'flies', at: part.stones[0].at, speed: [0, 0, 0], flownTicks: 0 });
    expect(carried(part, other.world, other.state.walker, { main: true, other: false }, false).stones[0].is).toBe('held');
    // The stones as the world is made are plain data of the config and the ground alone.
    const floor = floorAt(other.world.ground, S.lie[0].at[0], S.lie[0].at[1]);
    expect(floor).not.toBeNull();
    expect(stonesMade(other.world)).toEqual({ stones: [{ id: 'boardwalk.1', unit: 'boardwalk', is: 'lies', at: [S.lie[0].at[0], (floor as number) + HALF, S.lie[0].at[1]] }] });
  });

  it('the same inputs give the same bytes at every tick: a pick-up, a throw, a landing in water and the ring, twice', () => {
    const run = (): string[] => {
      const { w } = fieldWalk();
      const frames: string[] = [];
      const keep = (): void => { frames.push(JSON.stringify({ state: w.state, list: drawn(w), marks: drawing.marks(w.hands, w.state.tick, w.world) })); };
      take(w);
      keep();
      throwFrom(w, plus(WATER.shape.centre, [-1.5, 1.4, 0.3]), [3.3, 2.1, -0.7]);
      keep();
      while (stoneOf(w).is === 'flies') { w.tick(); keep(); }
      for (let i = 0; i < 30; i += 1) { w.tick(); keep(); }
      frames.push(JSON.stringify(w.events));
      return frames;
    };
    const [a, b] = [run(), run()];
    expect(a.length).toBeGreaterThan(40);
    expect(b.length).toBe(a.length);
    for (let i = 0; i < a.length; i += 1) expect(b[i] === a[i], `frame ${i}`).toBe(true);
    expect(a[a.length - 2].includes('"rings"')).toBe(true);
  });

  it('in the world of the site the walker sets his light down, picks the stone up from the deck and throws it off the deck\'s side: it lands in the swamp\'s water of the boardwalk, with the cue of water once and one ring of that unit', () => {
    const world = makeWorld(sources, gatherSystems());
    let state = makeState(world, sources.config.seed, 'boardwalk');
    const events: TickEvent[] = [];
    const tick = (ask: Parameters<typeof handInputs>[2] = {}): void => { const stepped = stepState(world, state, handInputs(world, state, ask)); state = stepped.state; events.push(...stepped.events); };
    const stone = (): Stone => stonesOf(state).stones[0];
    const lies = placeOf(stone());
    // Both hands are full here. The other hand grips what it holds and sets it down on the deck, out of the stone's reach.
    const thing = handsOf(state).hands.other.holds;
    expect(thing).not.toBeNull();
    const aside = state.walker.hands.other.p;
    expect(Math.hypot(aside[0] - lies[0], aside[2] - lies[2])).toBeGreaterThan(N.reachM * 2);
    tick({ other: { closed: true } });
    tick({ other: { closed: false } });
    expect(handsOf(state).hands.other.holds).toBeNull();
    // The free hand closes on the stone.
    const at = plus(lies, [0, HALF, 0]);
    tick({ other: { at, closed: false } });
    tick({ other: { at, closed: true } });
    expect(stone().is).toBe('held');
    expect(cuesOf(events, 0, PICK_UP)).toEqual(['P01']);
    // Lifted a metre over the deck and thrown off its side.
    const dt = world.tickSeconds;
    const from = plus(lies, [0, 1, 0]);
    const v: Vec3 = [3, 1.2, 1.5];
    for (let k = S.speedOverTicks + 1; k >= 1; k -= 1) tick({ other: { at: handFor(plus(from, times(v, -dt * k))), closed: true } });
    tick({ other: { at: handFor(from), closed: false } });
    expect(stone().is).toBe('flies');
    for (let i = 0; stone().is === 'flies'; i += 1) {
      if (i > mostTicks(world)) throw new Error('The test: the stone is in the air longer than the longest flight.');
      tick();
    }
    expect(stone()).toEqual({ id: 'boardwalk.1', unit: 'boardwalk', is: 'gone', at: null });
    expect(cuesOf(events, 0, THROW)).toEqual(['P02']);
    expect(takenOf(events, 0, THROW)).toBe(1);
    const rings = stonesOf(state).rings ?? [];
    expect(rings.length).toBe(1);
    // The water it met: a water of the boardwalk's own, whose surface the ring lies on.
    // The swamp's water of the landing lies over the same place at the same height: the ring is of the unit he stands in.
    const water = world.ground.waters.filter((x) => inside(x.shape, rings[0].at[0], rings[0].at[2]) && topOf(x.shape) === rings[0].at[1]);
    expect(water.map((x) => x.id)).toContain('boardwalk.swamp-water-boardwalk');
    expect(state.walker.table.at.startsWith('boardwalk.')).toBe(true);
    expect(rings[0]).toEqual({ unit: 'boardwalk', at: rings[0].at, bornTick: state.tick, strength: 1 });
    const marks = drawing.marks(handsOf(state), state.tick, world);
    expect(marks).toEqual([{ part: STONE_PART, unit: 'boardwalk', at: rings[0].at, bornTick: state.tick, strength: 1 }]);
    expect(markFaultsOf(marks, state.tick, UNITS)).toEqual([]);
    // Nobody was set back, nothing touched him, and no report of the hands was refused.
    expect(events.some((e) => e.kind === 'setBack' || e.kind === 'touch' || (e.kind === 'refused' && e.system === HANDS))).toBe(false);
  });
});

// The stone's place against the performer's way (addendum 008, rule 15: "beside the performer's way, where his body
// does not pass over it"; the lead's note STONE-R of Dec 14, 2026, point 4). The performer's whole take is played
// once, in node, with no drawing: at every tick his feet, seen from above, stay farther from the middle of each
// stone the config lays than half his body and half the stone together. No number here is this file's own.
import { buildOf as performBuild } from '../perform/numbers.ts';
import { worldOf } from '../perform/perform-node.ts';
import { perform } from '../perform/take.ts';

describe('where a loose stone lies, against the performer\'s whole take', () => {
  it('his body passes over no stone: at every tick of the take his feet stand farther from each stone\'s middle than half his body and half the stone', () => {
    const world = worldOf(new URL('../..', import.meta.url).pathname);
    const lies = buildOf(world).stones.lie;
    const clear = (world.sources.config as unknown as { walk: { bodyWidthM: number } }).walk.bodyWidthM / 2 + buildOf(world).stones.acrossM / 2;
    const least = lies.map(() => ({ m: Infinity, tick: -1 }));
    let ticks = 0;
    const run = perform(world, performBuild(world).wholeTake, world.sources.config.seed, (_was, _inputs, state) => {
      ticks += 1;
      lies.forEach((lie, i) => {
        const m = Math.hypot(state.walker.feet[0] - lie.at[0], state.walker.feet[2] - lie.at[1]);
        if (m < least[i].m) least[i] = { m, tick: state.tick };
      });
    });
    expect(lies.length).toBeGreaterThan(0);
    expect(run.told?.stoppedAt).toBeNull();
    expect(ticks).toBe(run.played.ticks);
    console.log(lies.map((lie, i) => `the stone of ${lie.unit} at ${lie.at.join(', ')}: his feet come no nearer than ${least[i].m.toFixed(4)} m, at tick ${least[i].tick} of ${ticks}; clear is ${clear.toFixed(4)} m`).join('\n'));
    for (const [i, lie] of lies.entries()) expect(least[i].m, `the stone of ${lie.unit}, at tick ${least[i].tick}`).toBeGreaterThanOrEqual(clear);
  }, 1500000);
});

// The second stone of the site (the lead's note LR-15 of Dec 14, 2026, point 5: "AREA 7, A SECOND STONE ... Place:
// Step down 4, x 0.9, z -29.65"): on the stair down into the flooded room, to the right of the performer's way. All
// in the world of the site. The walker is walked by the inputs of a tick, as a person walks him: up the stair from
// where the room's preset stands him, to a step beside the stone. The desktop's hand is laid by the engine's own sum
// (../capture/hand-rest.ts, handHeld) with the numbers the page reads (../walk/person.ts, desktopNumbersOf).
import { handHeld } from '../capture/hand-rest.ts';
import { facing, inRig, turned } from '../walk/geometry.ts';
import { desktopNumbersOf } from '../walk/person.ts';

describe('the second stone of the site, on the stair of the flooded room', () => {
  /** The step the second stone lies on, and the room's water, as world/layout.json names them. */
  const STEP = 'Step down 4';
  const ROOM_WATER = 'Water of the flooded room';
  /** How near his feet must come to a place he is walked to, in metres, and the ticks a walk may take: the test's own. */
  const ARRIVES_M = 0.02;
  const WALK_TICKS = 1500;

  const site = (): { world: World; state: WorldState } => {
    const world = makeWorld(sources, gatherSystems());
    return { world, state: makeState(world, sources.config.seed, 'flooded') };
  };
  /** The part row of the second stone, as the second entry of the config's list names it (./parts.json). */
  const SECOND_PART = 'hands.stone.flooded.1';
  /** The stones of the site in a list of the drawing: the built models of the two part rows, in the list's order. */
  const siteStones = (list: readonly DrawThing[]): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model' && (t.part === STONE_PART || t.part === SECOND_PART));
  const second = (state: WorldState): Stone => {
    const stone = stonesOf(state).stones.find((s) => s.id === 'flooded.1');
    if (!stone) throw new Error('The test: the site has no stone flooded.1.');
    return stone;
  };
  /**
   * He is walked along the ground to a place by the move of each tick, his hands as they are; then, where a point is
   * given, turned in one tick to face it. The helper of the hands' tests lays a hand turned as the world has it
   * (./testing.ts, inRig), so a turn of the rig turns the hand against his body for a tick, which the hands read as a
   * stroke of the thing in the main hand: a case that holds that nothing touched him walks him and does not turn him.
   */
  const walkTo = (world: World, from: WorldState, to: readonly [number, number], faces: Vec3 | null, events: TickEvent[] = []): WorldState => {
    let state = from;
    for (let i = 0; ; i += 1) {
      const feet = state.walker.feet;
      const [dx, dz] = [to[0] - feet[0], to[1] - feet[2]];
      const far = Math.hypot(dx, dz);
      if (far < ARRIVES_M / 2) break;
      if (i > WALK_TICKS) throw new Error(`The test: the walker does not come to ${to.join(', ')}; he stands at ${feet.join(', ')}.`);
      const [ax, az] = facing(state.walker.rig.yawDeg);
      const [rx, rz] = turned(1, 0, state.walker.rig.yawDeg);
      // Slower over the last few centimetres, so that he stops at the place and not past it.
      const share = Math.min(1, far / 0.05);
      const stepped = stepState(world, state, { ...handInputs(world, state, {}), move: { forward: ((dx * ax + dz * az) / far) * share, right: ((dx * rx + dz * rz) / far) * share, run: false } });
      state = stepped.state;
      events.push(...stepped.events);
    }
    if (faces === null) return state;
    const feet = state.walker.feet;
    let turnDeg = Math.atan2(-(faces[0] - feet[0]), -(faces[2] - feet[2])) * (180 / Math.PI) - state.walker.rig.yawDeg;
    turnDeg -= 360 * Math.round(turnDeg / 360);
    const stepped = stepState(world, state, { ...handInputs(world, state, {}), turnDeg });
    events.push(...stepped.events);
    return stepped.state;
  };

  it('two stones lie in the world of the site, one in each of two units: the second on a step of the stair down into the flooded room, whole on that step of stone, clear of every solid, dry over the room\'s water; each is drawn as the stone\'s one built file, a piece of its own, under a part row of its own', () => {
    const { world, state } = site();
    const part = stonesOf(state);
    expect(S.lie.map((lie) => lie.unit)).toEqual(['boardwalk', 'flooded']);
    expect(part.stones.map((s) => `${s.id} ${s.unit} ${s.is}`)).toEqual(['boardwalk.1 boardwalk lies', 'flooded.1 flooded lies']);
    expect(part.rings).toBeUndefined();
    const lie = S.lie.find((entry) => entry.unit === 'flooded');
    if (!lie) throw new Error('The test: the list of the config has no entry of the unit flooded.');
    const stone = second(state);
    expect(world.table.areas.flatMap((a) => a.states).some((s) => s.unit === lie.unit)).toBe(true);
    const at = placeOf(stone);
    expect([at[0], at[2]]).toEqual(lie.at);
    // The floor under it: the highest one there, the step the layout names in the area of the stone's own unit, of stone.
    const under = world.ground.floors.filter((f) => inside(f.shape, at[0], at[2])).sort((a, b) => topOf(b.shape) - topOf(a.shape))[0];
    expect(under.id).toBe(STEP);
    const areas = (sources.layout as unknown as { areas: { unit?: string; solids?: { name: string }[] }[] }).areas.filter((a) => (a.solids ?? []).some((s) => s.name === STEP));
    expect(areas.map((a) => a.unit)).toEqual([lie.unit]);
    expect(under.ground).toBe('stone');
    expect(at[1]).toBeCloseTo(topOf(under.shape) + HALF, 12);
    for (const [dx, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) expect(inside(under.shape, at[0] + dx * HALF, at[2] + dz * HALF), 'a corner of the stone is over its step').toBe(true);
    for (const solid of world.ground.solids) expect(entryOf(solid.shape, HALF, at, at), solid.id).toBeNull();
    // It lies dry: no water of the ground lies over its place at or above its underside.
    const waters = world.ground.waters.filter((w) => inside(w.shape, at[0], at[2]) && topOf(w.shape) >= at[1] - HALF);
    expect(waters.map((w) => w.id)).toEqual([]);
    const room = world.ground.waters.find((w) => w.id === ROOM_WATER);
    expect(room).toBeDefined();
    expect(at[1] - HALF).toBeGreaterThan(topOf((room as { shape: Shape }).shape));
    // It lies at every preset, as the first does.
    expect(stonesOf(makeState(world, sources.config.seed, 'start'))).toEqual(part);
    expect(stonesOf(makeState(world, sources.config.seed, 'boardwalk'))).toEqual(part);
    // The drawing: the stone's one built file for each, no stand-in, each under a part row of its own and a piece named by its stone.
    const models = siteStones(drawing.draw(handsOf(state), state.tick, world));
    expect(models.map((m) => [m.part, m.piece])).toEqual([[STONE_PART, 'boardwalk.1'], [SECOND_PART, 'flooded.1']]);
    expect(models.find((m) => m.piece === 'flooded.1')).toEqual({ is: 'model', part: SECOND_PART, unit: HANDS, standIn: false, file: thingFile(world, STONE), piece: 'flooded.1', pose: { p: at, q: [0, 0, 0, 1] } });
    expect(faultsOf(drawing.draw(handsOf(state), state.tick, world), UNITS)).toEqual([]);
    expect(drawing.waiting?.(handsOf(state), state.tick, world)).toEqual(expect.arrayContaining([STONE_PART, SECOND_PART]));
    // No stand-in is drawn for a stone: no plain shape of either part, and none that is a piece of a stone.
    expect(standInsOf(drawing.draw(handsOf(state), state.tick, world)).filter((b) => b.part === STONE_PART || b.part === SECOND_PART || b.piece === 'boardwalk.1' || b.piece === 'flooded.1')).toEqual([]);
    // The part is the list's own word (the lead's note LR-31 of Dec 14, 2026, points 3 and 4): the second entry names
    // its part, the first names none and is drawn under the stone's own row; a stone no entry lays has that row too.
    expect(S.lie.map((entry) => entry.part)).toEqual([undefined, SECOND_PART]);
    expect(stonePartOf(world, 'boardwalk.1')).toBe(STONE_PART);
    expect(stonePartOf(world, 'flooded.1')).toBe(SECOND_PART);
    expect(stonePartOf(world, 'flooded.2')).toBe(STONE_PART);
    // Each of the two is a row of ./parts.json, built, made by the one script at the one commit, of the one built file;
    // the first is used by the boardwalk alone and the second by the flooded room alone.
    const rows = (JSON.parse(readFileSync(resolve(__dirname, 'parts.json'), 'utf8')) as { parts: { id: string; state: string; usedBy?: string[]; madeOf: { by: string; files: string[]; script?: { branch: string; commit: string; path: string } } }[] }).parts;
    const [firstRow, secondRow] = [STONE_PART, SECOND_PART].map((id) => rows.filter((row) => row.id === id));
    expect([firstRow.length, secondRow.length]).toEqual([1, 1]);
    expect(firstRow[0].usedBy).toEqual(['boardwalk']);
    expect(secondRow[0].usedBy).toEqual(['flooded']);
    expect(secondRow[0].state).toBe(firstRow[0].state);
    expect(secondRow[0].state).toBe('built');
    expect(secondRow[0].madeOf).toEqual(firstRow[0].madeOf);
    expect(secondRow[0].madeOf.files).toContain(thingFile(world, STONE));
  });

  it('the walker climbs the stair to the step under the second stone, sets his light down, picks the stone up from its step and throws it down into the room: it lands in the water of the flooded room, with the cue of water once and one ring of that unit; the first stone lies as it lay', () => {
    const { world, state: from } = site();
    const events: TickEvent[] = [];
    const lies = placeOf(second(from));
    const firstOf = (state: WorldState): Stone | undefined => stonesOf(state).stones.find((s) => s.id === 'boardwalk.1');
    const first = firstOf(from);
    expect(first?.is).toBe('lies');
    // Up the stair from the foot, then to the step below the stone, a little over a quarter of a metre from it.
    const below: [number, number] = [lies[0], lies[2] - 0.3];
    let state = walkTo(world, walkTo(world, from, [0, below[1]], null, events), below, null, events);
    const feet = state.walker.feet;
    expect(Math.hypot(feet[0] - below[0], feet[2] - below[1])).toBeLessThan(ARRIVES_M);
    expect(feet[1]).toBeCloseTo(floorAt(world.ground, below[0], below[1]) as number, 9);
    expect(feet[1]).toBeLessThan(lies[1] - HALF);
    expect(state.walker.table.at.startsWith('flooded.')).toBe(true);
    expect(second(state)).toEqual(second(from));
    const tick = (ask: Parameters<typeof handInputs>[2] = {}): void => { const stepped = stepState(world, state, handInputs(world, state, ask)); state = stepped.state; events.push(...stepped.events); };
    // Both hands are full. The other hand sets what it holds down a metre from the stone, on the far side of his feet.
    expect(handsOf(state).hands.other.holds).not.toBeNull();
    const aside: Vec3 = [lies[0], feet[1] + 0.5, lies[2] - 1];
    expect(Math.hypot(aside[0] - lies[0], aside[2] - lies[2])).toBeGreaterThan(N.reachM * 2);
    tick({ other: { at: aside, closed: true } });
    tick({ other: { at: aside, closed: false } });
    expect(handsOf(state).hands.other.holds).toBeNull();
    // The free hand closes on the stone.
    const at = plus(lies, [0, HALF, 0]);
    tick({ other: { at, closed: false } });
    tick({ other: { at, closed: true } });
    expect(second(state).is).toBe('held');
    expect(cuesOf(events, 0, PICK_UP)).toEqual(['P01']);
    // In the hand it is drawn still, once, under its own part, and is on him: told as waiting no more.
    expect(siteStones(drawing.draw(handsOf(state), state.tick, world)).map((m) => [m.part, m.piece])).toEqual([[STONE_PART, 'boardwalk.1'], [SECOND_PART, 'flooded.1']]);
    expect(drawing.waiting?.(handsOf(state), state.tick, world)).not.toContain(SECOND_PART);
    // Lifted a metre over its step and thrown down the stair, into the room.
    const dt = world.tickSeconds;
    const start = plus(lies, [0, 1, 0]);
    const v: Vec3 = [-1, 1.2, -3];
    for (let k = S.speedOverTicks + 1; k >= 1; k -= 1) tick({ other: { at: handFor(plus(start, times(v, -dt * k))), closed: true } });
    tick({ other: { at: handFor(start), closed: false } });
    expect(second(state).is).toBe('flies');
    for (let i = 0; second(state).is === 'flies'; i += 1) {
      if (i > mostTicks(world)) throw new Error('The test: the stone is in the air longer than the longest flight.');
      tick();
    }
    expect(second(state)).toEqual({ id: 'flooded.1', unit: 'flooded', is: 'gone', at: null });
    expect(cuesOf(events, 0, THROW)).toEqual(['P02']);
    expect(takenOf(events, 0, THROW)).toBe(1);
    const rings = stonesOf(state).rings ?? [];
    expect(rings.length).toBe(1);
    // The water it met: the room's own, whose surface the ring lies on; the ring is of the unit he stands in.
    const water = world.ground.waters.filter((x) => inside(x.shape, rings[0].at[0], rings[0].at[2]) && topOf(x.shape) === rings[0].at[1]);
    expect(water.map((x) => x.id)).toEqual([ROOM_WATER]);
    expect(state.walker.table.at.startsWith('flooded.')).toBe(true);
    expect(rings[0]).toEqual({ unit: 'flooded', at: rings[0].at, bornTick: state.tick, strength: 1 });
    const marks = drawing.marks(handsOf(state), state.tick, world);
    expect(marks).toEqual([{ part: STONE_PART, unit: 'flooded', at: rings[0].at, bornTick: state.tick, strength: 1 }]);
    expect(markFaultsOf(marks, state.tick, UNITS)).toEqual([]);
    // The first stone lies as it lay, and is the one stone still drawn: its built file, under its own part.
    expect(firstOf(state)).toEqual(first);
    expect(siteStones(drawing.draw(handsOf(state), state.tick, world)).map((m) => [m.part, m.piece])).toEqual([[STONE_PART, 'boardwalk.1']]);
    // The second, gone, is told as waiting no more; the first still is.
    expect(drawing.waiting?.(handsOf(state), state.tick, world)).toContain(STONE_PART);
    expect(drawing.waiting?.(handsOf(state), state.tick, world)).not.toContain(SECOND_PART);
    // Nobody was set back, nothing touched him, and no report of the hands was refused.
    expect(events.some((e) => e.kind === 'setBack' || e.kind === 'touch' || (e.kind === 'refused' && e.system === HANDS))).toBe(false);
  });

  it('the desktop\'s hand reaches the second stone: head upright from the step below it, and with the head lowered from the stone\'s own step, where the hand of an upright head falls short', () => {
    const { world, state: from } = site();
    const lies = placeOf(second(from));
    const d = desktopNumbersOf(world);
    const keys = { desktopHandSideM: d.handSideM, desktopHandDownM: d.handDownM, desktopHandNearM: d.handNearM };
    const takes = N.reachM + HALF;
    const hand: HandName = 'other';
    /** The nearest the mouse and the wheel lay the hand to a point of the rig's frame: by whole degrees to each stop, and by the wheel's notches. */
    const nearest = (headUpM: number, to: Vec3): { gapM: number; pose: TickInputs['hands'][HandName] } => {
      let best: { gapM: number; pose: TickInputs['hands'][HandName] } | null = null;
      for (let reachM = d.handNearM; reachM <= d.handFarM + 1e-9; reachM += d.handWheelStepM) {
        for (let yawDeg = -d.pitchLimitDegrees; yawDeg <= d.pitchLimitDegrees; yawDeg += 1) {
          for (let pitchDeg = -d.pitchLimitDegrees; pitchDeg <= d.pitchLimitDegrees; pitchDeg += 1) {
            const pose = handHeld(hand, [0, headUpM, 0], 0, keys, { yawDeg, pitchDeg, reachM });
            const gapM = Math.hypot(pose.p[0] - to[0], pose.p[1] - to[1], pose.p[2] - to[2]);
            if (best === null || gapM < best.gapM) best = { gapM, pose };
          }
        }
      }
      if (best === null) throw new Error('The test: the desktop has no reach.');
      return best;
    };
    /** From a standing place, facing the stone, with the head at a height: how near the hand is laid, and what the stone is after the hand closes there. */
    const tries = (to: readonly [number, number], headUpM: number): { gapM: number; is: Stone['is'] } => {
      let state = walkTo(world, walkTo(world, from, [0, to[1]], null), to, lies);
      const feet = state.walker.feet;
      expect(Math.hypot(feet[0] - to[0], feet[2] - to[1])).toBeLessThan(ARRIVES_M);
      const tick = (ask: Parameters<typeof handInputs>[2], pose?: TickInputs['hands'][HandName]): void => {
        const inputs = handInputs(world, state, ask);
        state = stepState(world, state, { ...inputs, head: { p: [0, headUpM, 0], q: inputs.head.q }, hands: pose ? { ...inputs.hands, [hand]: pose } : inputs.hands }).state;
      };
      // The light is set down a metre from the stone, on the far side of his feet.
      const off = Math.hypot(feet[0] - lies[0], feet[2] - lies[2]);
      const aside: Vec3 = [lies[0] + (feet[0] - lies[0]) / off, feet[1] + 0.5, lies[2] + (feet[2] - lies[2]) / off];
      tick({ [hand]: { at: aside, closed: true } });
      tick({ [hand]: { at: aside, closed: false } });
      expect(handsOf(state).hands[hand].holds).toBeNull();
      const best = nearest(headUpM, inRig(lies, state.walker));
      tick({ [hand]: { closed: false } }, best.pose);
      tick({ [hand]: { closed: true } }, best.pose);
      return { gapM: best.gapM, is: second(state).is };
    };
    // Head upright, from the step below the stone: within the taking distance, and the stone is in the hand.
    const below = tries([lies[0], lies[2] - 0.3], d.eyeHeightM);
    expect(below.gapM).toBeLessThan(takes);
    expect(below.is).toBe('held');
    // From the stone's own step, 0.4 m beside it: the upright hand falls short and takes nothing; with the head lowered it takes the stone.
    const beside: [number, number] = [lies[0] - 0.4, lies[2]];
    const upright = tries(beside, d.eyeHeightM);
    expect(upright.gapM).toBeGreaterThan(takes);
    expect(upright.is).toBe('lies');
    const lowered = tries(beside, d.loweredHeadM);
    expect(lowered.gapM).toBeLessThan(takes);
    expect(lowered.is).toBe('held');
  });
});

it('assigns a stone mark to the named water, not the walker or the stone', () => {
  // Use the room's water name on the field sheet and throw the deck stone from the starting state.
  const deck = DECK_LIE[0].unit;
  const room = sources.layout.areas.find((a) => a.unit !== deck && S.lie.some((lie) => lie.unit === a.unit))!;
  const water = room.solids.find((s) => s.kind === 'water')!;
  expect(room.unit).not.toBe(START_UNIT);
  expect(room.unit).not.toBe(deck);
  const named = { ...WATER, id: water.name };
  const mark = (from: WalkSources, sheets = [named]) => {
    const field = fieldSystem({ setBack: false, said: null });
    const w = new Walk({ sources: from, hands: [{ ...field, ground: () => ({ ...FIELD, waters: sheets }) }, ...systems] });
    expect(w.table.at).toBe(AT_START.table.at);
    expect(stoneOf(w).unit).toBe(deck);
    const [x, , z] = WATER.shape.centre;
    take(w);
    throwFrom(w, [x, 1, z], [0, 0, 0]);
    fly(w);
    const marks = stoneMarks(stonesOf(w.state));
    expect(marks).toHaveLength(1);
    near(marks[0].at, [x, topOf(WATER.shape), z]);
    return marks[0].unit;
  };
  expect(mark(DECK_ALONE)).toBe(room.unit);
  // A prefix on a second sheet still takes precedence, even after the named sheet.
  expect(mark(DECK_ALONE, [named, { ...WATER, id: `${deck}.test-sheet` }])).toBe(deck);
  // Only another water with the same name makes the owner ambiguous.
  for (const kind of ['floor', 'water']) {
    const areas = sources.layout.areas.map((a) => a.unit === deck ? { ...a, solids: [...a.solids, { ...water, kind }] } : a);
    expect(mark({ ...DECK_ALONE, layout: { ...sources.layout, areas } })).toBe(kind === 'water' ? START_UNIT : room.unit);
  }
});
