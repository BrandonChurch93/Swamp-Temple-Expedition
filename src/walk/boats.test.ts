// The boats' edges (kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md, rules 3 and 4; the lead's
// ruling of Dec 3, 2026, 8:44 PM MT, point 5), on the site as the systems of the folders give it, with the lists
// of ./boats.ts. The part of the Sixth test of rule 4 that is the boats': "in each list of the boat, in and out,
// the walker's feet are on its deck from the first tick they are on it to the list's end, but for the one that
// goes over the bow, which comes onto the platform."
//
// Its broken copy, "a boat whose edge is open", was run by hand on Dec 3, 2026, 10:32 PM MT: with `goingOut` of
// ./state.ts left out of the step (the walk as it was), the test of the ride out fails
// ("escape/press/ride/ahead-right: expected [ Array(601) ] to deeply equal []"): he leaves the boat over the
// corner of its bow. The glide's broken copies are ./deck.test.ts's.
//
// The crossing's bed in the escape (rule 3; the ruling's point 7; the mark `notIn` of ./contract.ts and the key
// `noFloorIn` of the unit's `build`): "In the escape they come onto the crossing's bed at no tick", with the lists
// that press off the flight beside the boat before he boards, down to its last step. Its broken copy stands in
// this file: "the crossing's bed as his floor in the escape", a world in which the key names nothing.
//
// The lists of the escape leave the performer's list at a tick (rule 4: "A list may follow the performer's list up
// to a tick and leave it there"; the lead's ruling of Dec 4, 2026, 12:39 AM MT): this file follows his whole take
// once, to the tick the table takes the boarding, keeps the state `leavesHere` of ./boats.ts last held for, and
// hands it to the lists and to every playing of them. No state is made for them.
//
// What the lists of the escape hand as they are made (the lead's note of Dec 4, 2026, 1:28 PM MT; `EachMade` of
// ./boats.ts): every state of every list, so that a caller who measures at every tick of them need not play them
// again. This file keeps the sum of each state handed, and holds the first playing of each list in the site as it
// is to them: every state of the list played as built is, byte for byte, the state handed as it was made. The
// broken copies of the handing stand at the end of this file. No test here reads a state that was not played.
// No number of the layout or the config is written down here.
import { describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { buildOf } from '../perform/numbers.ts';
import { perform } from '../perform/take.ts';
import { boarding, boatOf } from '../scenes/escape/system.ts';
import type { Shape, World, WorldState } from './contract.ts';
import { REACHED_M } from './drive.ts';
import { boatLists, deckUnder, flightLists, glideIn, leavesHere, rideLists, rideSite, type EachMade, type Ride } from './boats.ts';
import { freeFigures, playFree, type FreeList } from './free.ts';
import { inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from './state.ts';
import { moveToward } from './drive.ts';
import { gatherSystems } from './systems.ts';
import { allStates } from './table.ts';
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

/** The performer's list followed once, to the tick the table takes the boarding: the last state of it at which a list of the escape may leave it. */
function followed(): { from: WorldState; onTheFlight: WorldState } {
  let kept: WorldState | null = null;
  let last: WorldState | null = null;
  const boardedNow = new Error('the table has taken the boarding');
  try {
    perform(world, buildOf(world).wholeTake, sources.config.seed, (_was, _inputs, state) => {
      if (leavesHere(world, ride, state)) kept = state;
      if (ride.carried.includes(state.walker.table.at)) throw boardedNow;
      last = state;
    });
  } catch (e) {
    if (e !== boardedNow) throw e;
  }
  if (kept === null || last === null) throw new Error(`The boats' test: in the performer's whole take no tick stands in \`${ride.from}\` with his feet on the land before the flight.`);
  return { from: kept, onTheFlight: last };
}

/** His state at the tick the lists leave his list at, and his last before the table takes the boarding: down the flight, for the broken copy. */
const { from, onTheFlight } = followed();
/** The sum of a state: of every byte of it as it is written out. */
const sumOf = (state: WorldState): string => createHash('sha256').update(JSON.stringify(state)).digest('hex');

/** The sum of every state of every list of the escape as the list was made, by the list's name: of what `rideLists` and `flightLists` hand as they step. */
const made = new Map<string, string[]>();
const keep: EachMade = (name, state) => {
  const of = made.get(name);
  if (of) of.push(sumOf(state));
  else made.set(name, [sumOf(state)]);
};
const out = rideLists(world, ride, from, keep);
const flight = flightLists(world, ride, from, keep);

/** Plays a list as built: one that leaves the performer's list, from his state at that tick. */
const stepped = (w: World, list: FreeList, each: (state: WorldState) => void): WorldState => playFree(w, list, each, list.leavesAtTick === undefined ? undefined : from);

/**
 * Where the states of a list played as built are not the states whose sums are handed in: the place in their
 * order of the first that is not (or of the first that is missing or over), null where every one is. With `each`,
 * the whole list is played and every state handed on; without, the playing ends at the first that differs.
 */
function differsAt(w: World, list: FreeList, sums: readonly string[], each?: (state: WorldState) => void): { at: number | null; last: WorldState | null } {
  const found = new Error('one differs');
  let at: number | null = null;
  let i = 0;
  let last: WorldState | null = null;
  try {
    last = stepped(w, list, (state) => {
      if (at === null && (i >= sums.length || sums[i] !== sumOf(state))) {
        at = i;
        if (!each) throw found;
      }
      i += 1;
      each?.(state);
    });
  } catch (e) {
    if (e !== found) throw e;
  }
  return { at: at ?? (sums.length === i ? null : i), last };
}

/** Of each list of the escape played in the site as it is: where its first playing differed from what was handed as it was made (`differsAt`). */
const unlike = new Map<string, number | null>();

/** The ticks of each list of the escape at which his feet stood on a marked floor (`markedAt`), gathered at its first playing in the site as it is. */
const faultsOf = new Map<string, string[]>();

/**
 * Plays a list as built and hands every state of the playing. The first playing of a list of the escape in the
 * site as it is is held to the sums of the states handed as it was made, and its ticks on a marked floor are
 * kept: the playing is the same, and it is read twice.
 */
function play(w: World, list: FreeList, each: (state: WorldState) => void): WorldState {
  const sums = w === world && !unlike.has(list.name) ? made.get(list.name) : undefined;
  if (sums === undefined) return stepped(w, list, each);
  const faults: string[] = [];
  const played = differsAt(w, list, sums, (state) => {
    faults.push(...markedAt(w, list, state));
    each(state);
  });
  unlike.set(list.name, played.at);
  faultsOf.set(list.name, faults);
  return played.last as WorldState;
}

/** The floors of the layout that the config marks as no floor in the states of other units: each with its units. */
const marked: { name: string; units: string[]; shape: Shape }[] = sources.layout.areas.flatMap((area) => {
  const build = (sources.config.units as unknown as Record<string, { build?: { noFloorIn?: Record<string, string[]> } } | undefined>)[area.unit]?.build;
  return Object.entries(build?.noFloorIn ?? {}).map(([name, units]) => {
    const s = area.solids.find((x) => x.name === name)!;
    return { name, units, shape: { kind: 'box' as const, centre: [s.centre[0], s.centre[1], s.centre[2]] as [number, number, number], size: [s.size![0], s.size![1], s.size![2]] as [number, number, number], turnYDeg: s.turn_y_deg ?? 0 } };
  });
});

/** The site with no floor marked: the crossing's bed his floor in the escape too. */
function unmarked(): World {
  const config = structuredClone(sources.config);
  for (const unit of Object.values(config.units as unknown as Record<string, { build?: { noFloorIn?: unknown } }>)) if (unit.build?.noFloorIn !== undefined) unit.build.noFloorIn = {};
  return makeWorld({ ...sources, config }, gatherSystems());
}

/** The unit of each state of a world's table. */
const unitsOf = new WeakMap<World, Map<string, string>>();
function unitOf(w: World, id: string): string {
  let units = unitsOf.get(w);
  if (!units) {
    units = new Map(allStates(w.table).map((s) => [s.id, s.unit]));
    unitsOf.set(w, units);
  }
  return units.get(id) ?? '';
}

/** A state of a list in which his feet stand on a marked floor, in a state of a unit it is marked for, with no other floor of the ground under them there: one line for each such floor. */
function markedAt(w: World, list: FreeList, s: WorldState): string[] {
  const faults: string[] = [];
  const [x, y, z] = s.walker.feet;
  const held = (shape: Shape): boolean => Math.abs(topOf(shape) - y) <= REACHED_M && inside(shape, x, z);
  for (const m of marked) {
    if (!m.units.includes(unitOf(w, s.walker.table.at)) || !held(m.shape)) continue;
    if (!w.ground.floors.some((f) => JSON.stringify(f.shape) !== JSON.stringify(m.shape) && f.notIn === undefined && held(f.shape))) faults.push(`${list.name}: at tick ${s.tick} his feet stand on "${m.name}"`);
  }
  return faults;
}

/**
 * The ticks of a list at which his feet stand on a marked floor (`markedAt`). Of a list of the escape in the site
 * as it is, they are those of its first playing there, kept by `play`: where it was played, it is not played again.
 */
function onMarked(w: World, list: FreeList): string[] {
  const kept = w === world ? faultsOf.get(list.name) : undefined;
  if (kept !== undefined) return kept;
  const faults: string[] = [];
  play(w, list, (s) => faults.push(...markedAt(w, list, s)));
  return faults;
}

/** A list played once: the tick his feet first stood on a floor that moves, the ticks after it at which they stood on none, and its states. */
function ridden(w: World, list: FreeList): { firstOn: number | null; off: number[]; states: WorldState[] } {
  const states: WorldState[] = [];
  let firstOn: number | null = null;
  const off: number[] = [];
  play(w, list, (s) => {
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
  it('are eight, each leaves the performer\'s list on the land in the state he boards from, and each boards: the table takes the boarding with his feet on the deck', () => {
    expect(out.map((l) => l.name).length).toBe(8);
    expect(new Set(out.map((l) => l.name)).size).toBe(8);
    expect(from.tick).toBeGreaterThan(0);
    expect(from.walker.table.at).toBe(ride.from);
    expect(deckUnder(world, from)).toBeUndefined();
    expect(onGround(world, from)).toBe(true);
    // The last point of the way on land: he stands at its height, within a step of it.
    expect(from.walker.feet[1]).toBe(site.land[1]);
    expect(Math.hypot(from.walker.feet[0] - site.land[0], from.walker.feet[2] - site.land[2])).toBeLessThanOrEqual(sources.config.walk.stepLengthM);
    for (const list of [...out, ...flight]) expect(list.leavesAtTick, list.name).toBe(from.tick);
  });

  it('are played from his state at the tick they name, and from nothing else: from a preset, or from his state at another tick, each is refused', () => {
    expect(onTheFlight.tick).toBeGreaterThan(from.tick);
    for (const list of [...out, ...flight]) {
      expect(() => playFree(world, list, () => {}), list.name).toThrow();
      expect(() => playFree(world, list, () => {}, makeState(world, list.seed, list.preset)), list.name).toThrow();
      expect(() => playFree(world, list, () => {}, onTheFlight), list.name).toThrow();
    }
  });

  it('fail on the broken copy that leaves his list down the flight: his last state before the boarding is none to leave it at, and no list is made of it', () => {
    expect(onTheFlight.walker.table.at).toBe(ride.from);
    expect(onTheFlight.walker.feet[1]).toBeLessThan(site.land[1]);
    expect(leavesHere(world, ride, onTheFlight)).toBe(false);
    expect(() => rideLists(world, ride, onTheFlight)).toThrow();
    expect(() => flightLists(world, ride, onTheFlight)).toThrow();
  });

  it('keep his feet on its deck from the tick the table takes the boarding to the end of its line and through the press after it: its edge is shut on every side for the whole ride', () => {
    for (const list of out) {
      const played = ridden(world, list);
      const at = played.states.findIndex((s) => ride.carried.includes(s.walker.table.at));
      expect(at, list.name).toBeGreaterThan(0);
      const boardedAt = played.states[at].tick;
      expect(played.firstOn, list.name).not.toBeNull();
      expect(played.firstOn!, list.name).toBeLessThanOrEqual(boardedAt);
      expect(played.off.filter((t) => t >= boardedAt), list.name).toEqual([]);
      // The boat went the whole of its line under him, and he pressed on at its end.
      const [first, last] = [deckUnder(world, played.states[at - 1])!, deckUnder(world, played.states[played.states.length - 1])!];
      expect(Math.hypot(last.shape.centre[0] - first.shape.centre[0] - site.endBy[0], last.shape.centre[2] - first.shape.centre[2] - site.endBy[1]), list.name).toBeLessThan(REACHED_M);
      const pressed = played.states.slice(-figures.pressTicks);
      expect(pressed.every((s) => { const c = deckUnder(world, s)!.shape.centre; return c[0] === last.shape.centre[0] && c[2] === last.shape.centre[2]; }), list.name).toBe(true);
      expect(list.inputs.slice(at).every((i) => Math.hypot(i.move.forward, i.move.right) > 0), list.name).toBe(true);
      expect(list.setBackTick, list.name).toBeNull();
    }
  });

  it('leave the side at the flight open until the table takes the boarding: with his feet on the deck and the boat at its place he steps back off onto the land', () => {
    const still = stillInputs(world);
    let state = from;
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

describe('the crossing\'s bed in the escape', () => {
  it('is marked as no floor in the states of the escape, and is a floor of the ground as ever', () => {
    expect(marked.length).toBeGreaterThan(0);
    for (const m of marked) {
      const floor = world.ground.floors.find((f) => JSON.stringify(f.shape) === JSON.stringify(m.shape));
      expect(floor, m.name).toBeDefined();
      expect(floor!.notIn, m.name).toEqual(m.units);
      expect(m.units, m.name).toContain(site.unit);
    }
  });

  it('holds the lists that press off the flight beside the boat: two on each side, down to its last step, none boards, each stands still through its press, and at no tick do his feet come onto the bed', () => {
    expect(flight.map((l) => l.name).sort()).toEqual(['left', 'right'].flatMap((s) => ['down', 'side'].map((l) => `escape/press/flight/${s}/${l}`)).sort());
    for (const list of flight) {
      expect(onMarked(world, list), list.name).toEqual([]);
      const states: WorldState[] = [];
      play(world, list, (s) => states.push(s));
      expect(states.every((s) => s.walker.table.at === ride.from), list.name).toBe(true);
      expect(states.every((s) => onGround(world, s)), list.name).toBe(true);
      const pressed = states.slice(-figures.pressTicks);
      if (list.name.endsWith('/down')) {
        const [first, last] = [pressed[0].walker.feet, pressed[pressed.length - 1].walker.feet];
        expect(Math.hypot(last[0] - first[0], last[2] - first[2]), list.name).toBeLessThan(REACHED_M);
      }
      // Down the flight: he ends lower than he was made, and stands where he stood a tick before.
      expect(states[states.length - 1].walker.feet[1], list.name).toBeLessThan(states[0].walker.feet[1]);
      expect(states[states.length - 1].walker.feet, list.name).toEqual(states[states.length - 2].walker.feet);
      expect(list.setBackTick, list.name).toBeNull();
    }
    for (const list of out) expect(onMarked(world, list), list.name).toEqual([]);
  });

  it('fails on the broken copy with the crossing\'s bed as his floor in the escape: there the lists that press on down the flight stand on it', () => {
    const broken = unmarked();
    for (const list of flight.filter((l) => l.name.endsWith('/down'))) expect(onMarked(broken, list).length, list.name).toBeGreaterThan(0);
  });
});

// The last of this file: by here every list of the escape has been played in the site as it is, and none is played again for it.
describe('what the lists of the escape hand as they are made', () => {
  it('is every state of each list, of the boat\'s and of the flight\'s: the state it leaves his list at and the state after each tick, in their order, byte for byte the states of the list played as built', () => {
    expect([...made.keys()].sort()).toEqual([...out, ...flight].map((l) => l.name).sort());
    for (const list of [...out, ...flight]) {
      const sums = made.get(list.name)!;
      expect(sums.length, list.name).toBe(list.inputs.length + 1);
      expect(sums[0], list.name).toBe(sumOf(from));
      if (!unlike.has(list.name)) play(world, list, () => {});
      expect(unlike.has(list.name), list.name).toBe(true);
      expect(unlike.get(list.name), list.name).toBeNull();
    }
  });

  it('changes no list: the flight\'s, made again with nothing handed, are the same lists', () => {
    expect(flightLists(world, ride, from)).toEqual(flight);
  });

  it('fails on the broken copies of the handing: the state he starts from not handed, the states a tick late, the last left out, one too many, and the states of another list', () => {
    const [list, other] = [flight[0], flight[1]];
    const sums = made.get(list.name)!;
    expect(differsAt(world, list, sums.slice(1)).at).toBe(0);
    expect(differsAt(world, list, [sums[0], ...sums.slice(0, -1)]).at).toBe(1);
    expect(differsAt(world, list, sums.slice(0, -1)).at).toBe(sums.length - 1);
    expect(differsAt(world, list, [...sums, sums[sums.length - 1]]).at).toBe(sums.length);
    const others = differsAt(world, list, made.get(other.name)!).at;
    expect(others).not.toBeNull();
    expect(others!).toBeGreaterThan(0);
  });
});
