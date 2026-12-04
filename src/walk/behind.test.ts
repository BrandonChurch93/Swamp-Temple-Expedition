// The drop off the broken end and the waters that are no floor of the walk (kit/addenda/013-the-alligator-gives-way-
// the-boat-is-not-left.md, rules 2, 3 and 4; the lead's ruling of Dec 3, 2026, 8:44 PM MT), on the site as the
// systems of the folders give it, with the lists of ./free.ts.
//
// The drop: "The fall's row names every state in which he can stand on the broken end ... One list proves it: down
// the way, into the water, back up, off the end." Its broken copy was run by hand on Dec 3, 2026: with the row of
// ./areas/02a-crossing.ts naming the way down alone, as it did, the list holds no set-back and the test fails.
//
// The beds, a part of the Sixth test of rule 4: "In no list of this file ... do a walker's feet stand on a bed at
// z over 40, at z 4 to under 20, or in the strips of rule 3." Its two broken copies stand in this file: "a bed
// behind the broken end that is his floor; the bed beside the causeway as his floor", each a world in which the
// key `noFloor` of that unit names nothing. The lists of the boat, of the escape and of the
// two corners with no water are not built yet, and this file says nothing of them.
//
// The bed under the landing (the lead's note of Dec 3, 2026, 9:48 PM MT, point 1: the key comes back with a test):
// it is no floor of the ground, and the walk still begins on the boat over it, a floor that moves, and stays on
// it. Its broken copy stands in this file: a world in which the landing's key names nothing.
// No number of the layout or the config is written down here.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { passNow } from '../creatures/alligator/pass.ts';
import { alligatorNumbers } from '../creatures/alligator/rig.ts';
import type { Shape, World, WorldState } from './contract.ts';
import { REACHED_M } from './drive.ts';
import { bedsOff, behindLists, dropList, freeFigures, playFree, waysDown, wetOf, type Animal, type BedOff, type FreeList } from './free.ts';
import { inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, movingOf, setBackPresets, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const world = makeWorld(sources, gatherSystems());
const of: Animal = { passNow, line: alligatorNumbers(world).lines[0].points };
const figures = freeFigures(world);
const beds = bedsOff(world);
const drop = dropList(world, of);
const lists = behindLists(world, of);

/** The site with one unit's beds as his floor again. */
function withBeds(unit: string): World {
  const config = structuredClone(sources.config);
  (config.units as unknown as Record<string, { build: { noFloor?: string[] } }>)[unit].build.noFloor = [];
  return makeWorld({ ...sources, config }, gatherSystems());
}

const same = (a: Shape, b: Shape): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The ticks of a list at which his feet stand on a bed that is off the walk, with no other floor of the ground under them there. */
function onBeds(w: World, list: FreeList): string[] {
  const faults: string[] = [];
  playFree(w, list, (s) => {
    const [x, y, z] = s.walker.feet;
    const held = (shape: Shape): boolean => Math.abs(topOf(shape) - y) <= REACHED_M && inside(shape, x, z);
    for (const bed of beds) if (held(bed.shape) && !w.ground.floors.some((f) => !same(f.shape, bed.shape) && held(f.shape))) faults.push(`${list.name}: at tick ${s.tick} his feet stand on "${bed.name}"`);
  });
  return faults;
}

const areas = sources.layout.areas;
/** The area of the way down: the one before it holds the deck, the one after it lies beyond the water. */
const wayAt = areas.findIndex((a) => a.unit === waysDown(world)[0].id.split('.')[0]);
/** The bed under the deck, and the one of the unit after the water's. */
const bedOf = (unit: string): BedOff | undefined => beds.find((b) => b.unit === unit);

describe('the drop off the broken end', () => {
  it('sets him back once he has been down the way, in the water and back up: one set-back, from a later state of the water, onto its point', () => {
    const row = setBackPresets(world).find((p) => p.name === drop.preset)!.row;
    let state = makeState(world, drop.seed, drop.preset);
    const backs: { tick: number; from: string }[] = [];
    let wasWet = false;
    let upAgainAfterWet = false;
    for (const inputs of drop.inputs) {
      const stepped = stepState(world, state, inputs);
      if (stepped.events.some((e) => e.kind === 'setBack')) backs.push({ tick: stepped.state.tick, from: state.walker.table.at });
      state = stepped.state;
      const wet = wetOf(world, state.walker);
      if (wet.inWater) wasWet = true;
      else if (wasWet && !wet.onWayDown && backs.length === 0) upAgainAfterWet = true;
    }
    expect(wasWet).toBe(true);
    expect(upAgainAfterWet).toBe(true);
    expect(backs.length).toBe(1);
    expect(backs[0].tick).toBe(drop.setBackTick);
    // The state he fell in is one the row names, and neither the one it returns to nor the first of the way down.
    expect(row.obstacle).toContain(backs[0].from);
    expect(backs[0].from).not.toBe(row.obstacle[0]);
    expect(state.walker.table.at).toBe(row.to);
    expect(Math.hypot(state.walker.feet[0] - row.point[0], state.walker.feet[1] - row.point[1], state.walker.feet[2] - row.point[2])).toBeLessThan(REACHED_M);
    expect(wetOf(world, state.walker)).toEqual({ inWater: false, onWayDown: false });
  });
});

describe('the lists behind the broken end and beside the causeway', () => {
  it('are two of each kind, one on each side, and one under the deck with his head low, and each presses on for the press of rule 4 at its end', () => {
    expect(beds.length).toBeGreaterThan(0);
    expect(lists.map((l) => l.name.split('/walk/')[0]).sort()).toEqual([...['end', 'strip', 'beyond'].flatMap((k) => ['left', 'right'].map((s) => `behind/press/${k}/${s}`)), 'behind/press/under/left'].sort());
    // "With his head lower than 1.40 m over his feet": the one under the deck, for the whole of its press; the others stand upright.
    for (const list of lists) {
      const low = list.inputs.slice(-figures.pressTicks).every((i) => i.head.p[1] < figures.headBelowM);
      expect(low, list.name).toBe(list.name.includes('/under/'));
    }
    for (const list of lists) {
      expect(list.firstWetTick, list.name).not.toBeNull();
      expect(list.setBackTick, list.name).toBeNull();
      const pressed = list.inputs.slice(-figures.pressTicks);
      expect(pressed.length, list.name).toBe(figures.pressTicks);
      expect(pressed.every((i) => Math.hypot(i.move.forward, i.move.right) > 0), list.name).toBe(true);
    }
  });

  it('hold him at the edge of his floor: while he presses he is in the water and does not move, and at no tick do his feet stand on a bed that is off the walk', () => {
    for (const list of [...lists, drop]) expect(onBeds(world, list), list.name).toEqual([]);
    for (const list of lists) {
      const states: WorldState[] = [];
      playFree(world, list, (s) => states.push(s));
      const pressed = states.slice(-figures.pressTicks);
      const [first, last] = [pressed[0].walker.feet, pressed[pressed.length - 1].walker.feet];
      expect(Math.hypot(last[0] - first[0], last[2] - first[2]), list.name).toBeLessThan(world.sources.config.walk.bodyWidthM);
      expect(pressed.every((s) => wetOf(world, s.walker).inWater), list.name).toBe(true);
    }
  });

  it('fail on the broken copy with the bed behind the broken end as his floor: there the lists of the end, of the strips and under the deck stand on it', () => {
    const bed = bedOf(areas[wayAt - 1].unit);
    expect(bed).toBeDefined();
    const broken = withBeds(bed!.unit);
    for (const list of lists.filter((l) => !l.name.includes('/beyond/'))) expect(onBeds(broken, list).length, list.name).toBeGreaterThan(0);
  });

  it('fail on the broken copy with the bed beside the causeway as his floor: there the lists beyond the water stand on it', () => {
    const bed = bedOf(areas[wayAt + 1].unit);
    expect(bed).toBeDefined();
    const broken = withBeds(bed!.unit);
    for (const list of lists.filter((l) => l.name.includes('/beyond/'))) expect(onBeds(broken, list).length, list.name).toBeGreaterThan(0);
  });
});

describe('the bed under the landing', () => {
  /** The unit of the table's first state: the walk begins there, in the boat. */
  const unit = world.table.first.split('.')[0];
  const isFloor = (w: World, bed: BedOff): boolean => w.ground.floors.some((f) => same(f.shape, bed.shape));

  it('is no floor of the walk, and the walk still begins on the boat over it: he stands on the floor that moves, tick by tick, and is never set back', () => {
    const bed = bedOf(unit);
    expect(bed).toBeDefined();
    expect(isFloor(world, bed!)).toBe(false);
    const still = stillInputs(world);
    let state = makeState(world, sources.config.seed, unit);
    let overBed = 0;
    // As long as the press of rule 4, twice: the boat's glide in and its rest after it.
    for (let t = 0; t < 2 * figures.pressTicks; t += 1) {
      const [x, y, z] = state.walker.feet;
      const decks = movingOf(world, state).flatMap((m) => m.moving.floors).filter((f) => inside(f.shape, x, z));
      expect(decks.length, `tick ${state.tick}`).toBe(1);
      expect(Math.abs(topOf(decks[0].shape) - y), `tick ${state.tick}`).toBeLessThan(REACHED_M);
      expect(world.ground.floors.some((f) => inside(f.shape, x, z)), `tick ${state.tick}`).toBe(false);
      if (inside(bed!.shape, x, z)) {
        overBed += 1;
        expect(y, `tick ${state.tick}`).toBeGreaterThan(topOf(bed!.shape) + sources.config.walk.build.stepRiseM);
      }
      const stepped = stepState(world, state, still);
      expect(stepped.events.some((e) => e.kind === 'setBack'), `tick ${state.tick}`).toBe(false);
      state = stepped.state;
    }
    expect(overBed).toBeGreaterThan(0);
  });

  it('fails on the broken copy with the bed under the landing as his floor: there the ground hands it in under the boat', () => {
    const bed = bedOf(unit);
    expect(bed).toBeDefined();
    const broken = withBeds(unit);
    expect(isFloor(broken, bed!)).toBe(true);
    const state = makeState(broken, sources.config.seed, unit);
    for (let t = 0, s = state; t < 2 * figures.pressTicks; t += 1, s = stepState(broken, s, stillInputs(broken)).state) {
      if (inside(bed!.shape, s.walker.feet[0], s.walker.feet[2])) {
        expect(broken.ground.floors.some((f) => inside(f.shape, s.walker.feet[0], s.walker.feet[2]))).toBe(true);
        return;
      }
    }
    throw new Error('The walker of the landing never came over its bed.');
  });
});
