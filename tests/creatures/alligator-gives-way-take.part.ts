// The alligator's giving way against the performer's whole walk (kit/addenda/013, rule 4): the First test's part
// that is the performer's, the Second on his list, and the Fourth. His take is played once in the world as built;
// beside it, with the same inputs tick for tick, the world with the giving way switched off (an alligator to whom
// no walker is cause), the world with the alligator left out, and the Fourth's broken copy.
//   First    at no tick of the performer's whole walk does a shown alligator meet him.
//   Second   with the alligator left out the same inputs move him the same way, tick for tick.
//   Fourth   in his whole walk the alligator moves as it does with the giving way switched off: its part of the
//            state is the same at every tick. Broken: an alligator that gives way to any walker nearer than 5 m,
//            wet or dry, moves otherwise.
//   Landing  the animal of the arrival has swum in and lies afloat at its rest by the tick he stands on the landing
//            platform (kit/addenda/009, rule 6; the lead's ruling n2500, Dec 4, 2026). Broken: one that swims in
//            at a tenth of its speed is still on its way.
// The escape's lists (rule 4: "A list may follow the performer's list up to a tick and leave it there"): the walk's
// twelve of the boat and the flight (src/walk/boats.ts) leave his list at the last tick he stands on the land
// before the flight. They are made and played here from his state at that tick, kept as his take is played; the
// world with the alligator left out plays them from its own state at that tick, reached by his inputs.
//   First    in no list of the escape does a shown alligator meet the walker. Broken: an alligator so much
//            thicker all round meets the one who presses off the boat's side as it makes off past him.
//   Second   with the alligator left out the same inputs move each walker the same way, tick for tick. Broken:
//            that thicker alligator, solid to the walker, stops one who goes down the flight beside the boat.
// The take is the performer's (src/perform/), read here and not changed. It is stepped once, by ./whole-take.ts,
// for this part and for ./spider-falls-aside.part.ts (the lead's note n2550, point 7); the file that vitest runs
// is ./whole-take.test.ts.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { MovingShape, System, World, WorldState } from '../../src/walk/contract.ts';
import { makeWorld, slotOf, stepState } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { arrivalOf } from '../../src/walk/arrival.ts';
import { flightLists, leavesHere, rideLists, type Ride } from '../../src/walk/boats.ts';
import { playFree } from '../../src/walk/free.ts';
import { boarding, boatOf } from '../../src/scenes/escape/system.ts';
import { modelFile } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, BEATS, alligatorNumbers, piecesOf, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { alligatorSystem, alligatorSystemWith, givesWayToNone, type Cause } from '../../src/creatures/alligator/system.ts';
import { keptSkins, readSkin, skinClearM } from '../../src/creatures/alligator/touch.ts';
import { ROOT, sources } from './hall.ts';
import { real, watchWholeTake } from './whole-take.ts';

function worldWith(alligator: System<AlligatorSlot> | null): World {
  return makeWorld(sources, gatherSystems().flatMap((s) => (s.name !== ALLIGATOR ? [s] : alligator === null ? [] : [alligator as System])));
}

/**
 * The tests' own: the distance of the addendum's broken copy, in metres; how much thicker all round the broken
 * alligator of the escape's lists is, in metres; how many times slower the broken alligator of the landing swims in;
 * and how long the whole may take, in ms.
 */
const OWN = { brokenNearM: 5, brokenThickerM: 5, brokenSlower: 10, wholeMs: 1500000 } as const;

const n = alligatorNumbers(real);
const skin = readSkin(new Uint8Array(readFileSync(resolve(ROOT, modelFile(real)))));
// The skins as they were posed, kept for the world as built: the two of the escape lie still at their rests while the
// lists begin, and make off the same way in every list, so each place is posed once and measured from there, number
// for number as with no keep (tests/creatures/alligator-touch.test.ts holds that).
const kept = keptSkins();
const told = boarding(sources, real.table);
const ride: Ride = { from: told.from, carried: told.carried, line: boatOf(sources).line };

/** One list of the escape as it was played: in the world as built, and with the alligator left out. */
interface Played {
  name: string;
  group: string;
  leavesAtTick: number | undefined;
  ticks: number;
  /** The least of the skin of the shown animals from the walker's body, with its tick; null where none was shown. */
  least: { clearM: number; tick: number } | null;
  /** The ticks at which a shown animal met the walker. */
  met: number[];
  /** The first tick at which the walker stood elsewhere with the alligator left out. */
  movedAt: number | null;
}

const seen = {
  ticks: 0,
  least: null as { clearM: number; tick: number } | null,
  met: [] as number[],
  /** The beats the alligator came to, and the ticks at which it carried the mark of giving way. */
  beats: new Set<number>(),
  gaveTicks: 0,
  /** The first tick at which its part of the state was not the one with the giving way switched off; and with the broken copy. */
  offAt: null as number | null,
  brokenAt: null as number | null,
  /** The first tick at which the walker stood elsewhere with the alligator left out. */
  movedAt: null as number | null,
  /** The first tick at which the table has left its first state (the walker stands on the landing platform), and the first at which the animal of the arrival lies afloat at its rest, its swim in ended. */
  platformAt: null as number | null,
  restAt: null as number | null,
  /** The tick the escape's lists leave his list at, the lists as played, and the list whose walker the solid, thicker alligator moved. */
  leftAt: null as number | null,
  escape: [] as Played[],
  solidMoved: null as string | null,
};

// What is watched at each tick of his take (./whole-take.ts plays it once for every part), and the worlds beside it.
const off = worldWith(alligatorSystemWith(givesWayToNone));
const none = worldWith(null);
const near: Cause = (at) => at.clearM < OWN.brokenNearM;
const broken = worldWith(alligatorSystemWith(near));
let inOff: WorldState | null = null;
let inNone: WorldState | null = null;
let inBroken: WorldState | null = null;
// His state at the last tick a list of the escape may leave his list at, and the same tick with the alligator left out.
let from: WorldState | null = null;
let noneFrom: WorldState | null = null;
const part = (state: WorldState): string => JSON.stringify(slotOf<AlligatorSlot>(state, ALLIGATOR));
watchWholeTake((was, inputs, state) => {
  if (inOff === null) {
    inOff = was;
    inBroken = was;
    const slots = { ...was.slots };
    delete slots[ALLIGATOR];
    inNone = { ...was, slots };
  }
  seen.ticks += 1;
  const slot = slotOf<AlligatorSlot>(state, ALLIGATOR);
  seen.beats.add(slot.beat);
  if (slot.animals.some((a) => a.gave !== undefined)) seen.gaveTicks += 1;
  if (seen.platformAt === null && state.walker.table.at !== real.table.first) seen.platformAt = state.tick;
  if (seen.restAt === null && slot.arrives !== true && slot.animals.length === 1 && slot.animals[0].line === 0 && slot.animals[0].alongM === n.restM && slot.animals[0].deepM === 0) seen.restAt = state.tick;
  const clearM = skinClearM(real, state, skin, undefined, kept);
  if (clearM !== null && (seen.least === null || clearM < seen.least.clearM)) seen.least = { clearM, tick: state.tick };
  if (clearM !== null && clearM <= 0) seen.met.push(state.tick);
  const mine = part(state);
  inOff = stepState(off, inOff, inputs).state;
  if (seen.offAt === null && part(inOff) !== mine) seen.offAt = state.tick;
  inNone = stepState(none, inNone as WorldState, inputs).state;
  const a = state.walker.feet, b = inNone.walker.feet;
  if (seen.movedAt === null && (a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2])) seen.movedAt = state.tick;
  if (leavesHere(real, ride, state)) {
    from = state;
    noneFrom = inNone;
  }
  if (seen.brokenAt === null) {
    inBroken = stepState(broken, inBroken as WorldState, inputs).state;
    if (part(inBroken) !== mine) seen.brokenAt = state.tick;
  }
});

beforeAll(() => {
  // The escape's lists, from his state at the tick they leave his list at.
  const left = from as WorldState | null;
  const leftInNone = noneFrom as WorldState | null;
  if (left === null || leftInNone === null) return;
  seen.leftAt = left.tick;
  const feetOf = new Map<string, number[][]>();
  const lists = [...rideLists(real, ride, left), ...flightLists(real, ride, left)];
  for (const list of lists) {
    const played: Played = { name: list.name, group: list.group, leavesAtTick: list.leavesAtTick, ticks: 0, least: null, met: [], movedAt: null };
    const feet: number[][] = [];
    playFree(real, list, (state) => {
      played.ticks += 1;
      feet.push([state.walker.feet[0], state.walker.feet[1], state.walker.feet[2]]);
      const clearM = skinClearM(real, state, skin, undefined, kept);
      if (clearM !== null && (played.least === null || clearM < played.least.clearM)) played.least = { clearM, tick: state.tick };
      if (clearM !== null && clearM <= 0) played.met.push(state.tick);
    }, left);
    let t = 0;
    playFree(none, list, (state) => {
      const [a, b] = [feet[t], state.walker.feet];
      if (played.movedAt === null && (a === undefined || a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2])) played.movedAt = state.tick;
      t += 1;
    }, leftInNone);
    if (t !== feet.length && played.movedAt === null) played.movedAt = left.tick;
    feetOf.set(list.name, feet);
    seen.escape.push(played);
  }
  // Broken, for the Second: the thicker alligator, solid to the walker, against the lists from the last made (the
  // flight's, who walk on their own feet toward the water) until one walker stands elsewhere.
  const solid: System<AlligatorSlot> = {
    ...alligatorSystem,
    moving: (slot) => ({
      shapes: slot.animals.flatMap((a, k) => piecesOf(a, n).map((piece, i): MovingShape => ({ id: `${ALLIGATOR}/${k}/${i}`, shape: { kind: 'round', centre: piece.p, radiusM: piece.size[0] / 2 + OWN.brokenThickerM, heightM: 2 * n.size[2] }, solid: true, touch: false }))),
      waters: [],
      floors: [],
    }),
  };
  const stopping = worldWith(solid);
  // The first tick at which a walker stands elsewhere is the proof: the list is left there, not played to its end.
  const elsewhere = new Error('a walker stands elsewhere');
  for (const list of [...lists].reverse()) {
    const feet = feetOf.get(list.name) as number[][];
    let t = 0;
    try {
      playFree(stopping, list, (state) => {
        const [a, b] = [feet[t], state.walker.feet];
        t += 1;
        if (a === undefined || a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2]) {
          seen.solidMoved = list.name;
          throw elsewhere;
        }
      }, left);
    } catch (e) {
      if (e !== elsewhere) throw e;
    }
    if (seen.solidMoved !== null) break;
  }
}, OWN.wholeMs);

describe('the alligator\'s giving way and the performer\'s whole walk', () => {
  it('the take is whole: it comes to every beat of the alligator', () => {
    expect(seen.ticks).toBeGreaterThan(0);
    for (const beat of BEATS.keys()) expect(seen.beats.has(beat), BEATS[beat]).toBe(true);
  });

  it('First: at no tick of the performer\'s whole walk does a shown alligator meet him', () => {
    expect(seen.least).not.toBeNull();
    expect(seen.met).toEqual([]);
  });

  it('Second: with the alligator left out the same inputs move the performer the same way, tick for tick', () => {
    expect(seen.movedAt).toBeNull();
  });

  it('Fourth: in the performer\'s whole walk the alligator moves as it does with the giving way switched off', () => {
    expect(seen.offAt).toBeNull();
    expect(seen.gaveTicks).toBe(0);
    // Broken: an alligator that gives way to any walker nearer than 5 m, wet or dry, moves otherwise.
    expect(seen.brokenAt).not.toBeNull();
  });

  it('Landing: the animal of the arrival lies afloat at its rest, its swim in ended, by the tick the performer stands on the landing platform', () => {
    const a = arrivalOf(real);
    expect(seen.platformAt).not.toBeNull();
    expect(seen.restAt).not.toBeNull();
    // It still swims at the tick of the landing's judged view, the tick the timetable has it afloat; and it is at its rest before he has left the boat.
    expect(seen.restAt as number).toBeGreaterThan(a.afloatTick);
    expect(seen.restAt as number).toBeLessThanOrEqual(seen.platformAt as number);
    console.log(`LANDING the animal lies at its rest from tick ${seen.restAt}; the performer stands on the platform from tick ${seen.platformAt}`);
    // Broken: one that swims in so many times slower is still on its way when he stands there (the same sum with the slower speed).
    const slowRestAt = a.afloatTick + Math.ceil((n.swimInM / (n.swimInTickM / OWN.brokenSlower)) - 1e-9);
    expect(slowRestAt).toBeGreaterThan(seen.platformAt as number);
  });

  it('the escape\'s lists are the walk\'s: each leaves the performer\'s list at the tick he last stands on the land before the flight', () => {
    expect(seen.leftAt).not.toBeNull();
    expect(seen.escape.length).toBeGreaterThan(0);
    for (const played of seen.escape) {
      expect(played.group, played.name).toBe('escape');
      expect(played.leavesAtTick, played.name).toBe(seen.leftAt);
      expect(played.ticks, played.name).toBeGreaterThan(1);
    }
    expect(seen.escape.some((p) => p.name.includes('ride'))).toBe(true);
    expect(seen.escape.some((p) => p.name.includes('flight'))).toBe(true);
  });

  it('First, the escape\'s lists: in no list does a shown alligator meet the walker', () => {
    for (const played of seen.escape) {
      // A shown alligator was measured in each: the lists are no empty guard.
      expect(played.least, played.name).not.toBeNull();
      expect(played.met, played.name).toEqual([]);
    }
    // Broken: an alligator so much thicker all round meets the walker who came nearest to one (its skin is that much nearer to him).
    const least = Math.min(...seen.escape.map((p) => (p.least as { clearM: number }).clearM));
    expect(least - OWN.brokenThickerM).toBeLessThanOrEqual(0);
  });

  it('Second, the escape\'s lists: with the alligator left out the same inputs move each walker the same way, tick for tick', () => {
    for (const played of seen.escape) expect(played.movedAt, played.name).toBeNull();
    // Broken: the thicker alligator, solid to the walker, stops one of them on his way.
    expect(seen.solidMoved).not.toBeNull();
  });
});
