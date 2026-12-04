// The boats' edges (kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md, rules 3 and 4; the lead's
// ruling of Dec 3, 2026, 8:44 PM MT, point 5), on the site as the systems of the folders give it, with the lists
// of ./boats.ts. The part of the Sixth test of rule 4 that is the boats': "in each list of the boat, in and out,
// the walker's feet are on its deck from the first tick they are on it to the list's end, but for the one that
// goes over the bow, which comes onto the platform."
//
// Its broken copy, "a boat whose edge is open", was run by hand on Dec 3, 2026, 10:32 PM MT: with `goingOut` of
// ./state.ts left out of the step (the walk as it was), the test of the ride out fails
// ("escape/press/ride/ahead-right: expected [ Array(601) ] to deeply equal []"): he leaves the boat over the
// corner of its bow. The glide's broken copies are ./deck.test.ts's. The lists that press off the flight before he boards are not built yet, and this file says
// nothing of them. No number of the layout or the config is written down here.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { boarding, boatOf } from '../scenes/escape/system.ts';
import type { World, WorldState } from './contract.ts';
import { REACHED_M } from './drive.ts';
import { boatLists, deckUnder, glideIn, rideLists, rideSite, type Ride } from './boats.ts';
import { freeFigures, playFree, type FreeList } from './free.ts';
import { inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from './state.ts';
import { moveToward } from './drive.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const world = makeWorld(sources, gatherSystems());
const figures = freeFigures(world);
const glide = glideIn(world);
const landing = boatLists(world);
const told = boarding(sources, world.table);
const ride: Ride = { from: told.from, carried: told.carried, line: boatOf(sources).line };
const site = rideSite(world, ride);
const out = rideLists(world, ride);

/** A list played once: the tick his feet first stood on a floor that moves, the ticks after it at which they stood on none, and its states. */
function ridden(w: World, list: FreeList): { firstOn: number | null; off: number[]; states: WorldState[] } {
  const states: WorldState[] = [];
  let firstOn: number | null = null;
  const off: number[] = [];
  playFree(w, list, (s) => {
    states.push(s);
    const on = deckUnder(w, s) !== undefined;
    if (on && firstOn === null) firstOn = s.tick;
    if (!on && firstOn !== null) off.push(s.tick);
  });
  return { firstOn, off, states };
}

const onGround = (w: World, s: WorldState): boolean => w.ground.floors.some((f) => inside(f.shape, s.walker.feet[0], s.walker.feet[2]) && Math.abs(topOf(f.shape) - s.walker.feet[1]) <= REACHED_M);

describe('the lists on the boat at the landing', () => {
  it('are eight through the glide, three at its rest and one over the bow, each made on the boat', () => {
    const names = landing.map((l) => l.name);
    expect(names.filter((n) => n.startsWith('boat/press/glide/')).length).toBe(8);
    expect(names.filter((n) => n.startsWith('boat/press/rest/')).sort()).toEqual(['behind', 'left', 'right'].map((n) => `boat/press/rest/${n}`));
    expect(names.filter((n) => n.startsWith('boat/off/'))).toEqual(['boat/off/rest/ahead']);
    expect(new Set(names).size).toBe(names.length);
    expect(glide.ticks).toBeGreaterThan(0);
    for (const list of landing.filter((l) => l.kind === 'press')) {
      expect(list.inputs.length, list.name).toBe(list.name.includes('/glide/') ? glide.ticks : glide.ticks + figures.pressTicks);
      const pressed = list.inputs.slice(list.name.includes('/glide/') ? 0 : -figures.pressTicks);
      expect(pressed.every((i) => Math.hypot(i.move.forward, i.move.right) > 0), list.name).toBe(true);
      expect(list.setBackTick, list.name).toBeNull();
    }
  });

  it('keep his feet on its deck from the first tick to the last, through the glide and at its rest: its edge is shut to the water on every side', () => {
    const rests: (readonly number[])[] = [];
    for (const list of landing.filter((l) => l.kind === 'press')) {
      const played = ridden(world, list);
      expect(played.firstOn, list.name).toBe(0);
      expect(played.off, list.name).toEqual([]);
      // "To the tick it lies at its rest": at the end of every list the boat lies where it lies for good.
      rests.push(deckUnder(world, played.states[played.states.length - 1])!.shape.centre);
    }
    for (const rest of rests) expect(rest).toEqual(rests[0]);
  });

  it('let him off over the bow once the boat lies at its rest, and no sooner: he comes onto the platform, a floor of the ground', () => {
    const list = landing.find((l) => l.kind === 'off')!;
    const played = ridden(world, list);
    expect(played.firstOn).toBe(0);
    expect(played.off.length).toBeGreaterThan(0);
    expect(played.off[0]).toBeGreaterThan(glide.ticks);
    // Once off, he is off for good, and on a floor of the ground at the end.
    expect(played.off).toEqual(played.states.slice(played.off[0]).map((s) => s.tick));
    expect(onGround(world, played.states[played.states.length - 1])).toBe(true);
    expect(list.setBackTick).toBeNull();
  });
});

describe('the lists on the boat in the escape', () => {
  it('are eight, each made on land in the state he boards from, and each boards: the table takes the boarding with his feet on the deck', () => {
    expect(out.map((l) => l.name).length).toBe(8);
    expect(new Set(out.map((l) => l.name)).size).toBe(8);
    const made = makeState(world, site.seed, site.unit, site.put);
    expect(made.walker.table.at).toBe(ride.from);
    expect(deckUnder(world, made)).toBeUndefined();
    expect(onGround(world, made)).toBe(true);
  });

  it('keep his feet on its deck from the tick the table takes the boarding to the end of its line and through the press after it: its edge is shut on every side for the whole ride', () => {
    for (const list of out) {
      const played = ridden(world, list);
      const boardedAt = played.states.find((s) => ride.carried.includes(s.walker.table.at))?.tick;
      expect(boardedAt, list.name).toBeDefined();
      expect(played.firstOn, list.name).not.toBeNull();
      expect(played.firstOn!, list.name).toBeLessThanOrEqual(boardedAt!);
      expect(played.off.filter((t) => t >= boardedAt!), list.name).toEqual([]);
      // The boat went the whole of its line under him, and he pressed on at its end.
      const [first, last] = [deckUnder(world, played.states[boardedAt! - 1])!, deckUnder(world, played.states[played.states.length - 1])!];
      expect(Math.hypot(last.shape.centre[0] - first.shape.centre[0] - site.endBy[0], last.shape.centre[2] - first.shape.centre[2] - site.endBy[1]), list.name).toBeLessThan(REACHED_M);
      const pressed = played.states.slice(-figures.pressTicks);
      expect(pressed.every((s) => { const c = deckUnder(world, s)!.shape.centre; return c[0] === last.shape.centre[0] && c[2] === last.shape.centre[2]; }), list.name).toBe(true);
      expect(list.inputs.slice(boardedAt!).every((i) => Math.hypot(i.move.forward, i.move.right) > 0), list.name).toBe(true);
      expect(list.setBackTick, list.name).toBeNull();
    }
  });

  it('leave the side at the flight open until the table takes the boarding: with his feet on the deck and the boat at its place he steps back off onto the land', () => {
    const still = stillInputs(world);
    let state = makeState(world, site.seed, site.unit, site.put);
    const back: readonly [number, number] = [state.walker.feet[0], state.walker.feet[2]];
    const toward = (s: WorldState, p: readonly [number, number]): WorldState => stepState(world, s, { ...still, move: moveToward(world, s, still, p, 1, false) }).state;
    // Onto the deck: the first tick his feet stand on it. The table has not taken the boarding then.
    for (let t = 0; t < figures.standTicks && deckUnder(world, state) === undefined; t += 1) state = toward(state, site.centre);
    expect(deckUnder(world, state)).toBeDefined();
    expect(state.walker.table.at).toBe(ride.from);
    for (let t = 0; t < figures.standTicks && deckUnder(world, state) !== undefined; t += 1) state = toward(state, back);
    expect(deckUnder(world, state)).toBeUndefined();
    expect(onGround(world, state)).toBe(true);
    expect(state.walker.table.at).toBe(ride.from);
  });
});
