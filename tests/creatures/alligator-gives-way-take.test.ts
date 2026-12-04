// The alligator's giving way against the performer's whole walk (kit/addenda/013, rule 4): the First test's part
// that is the performer's, the Second on his list, and the Fourth. His take is played once in the world as built;
// beside it, with the same inputs tick for tick, the world with the giving way switched off (an alligator to whom
// no walker is cause), the world with the alligator left out, and the Fourth's broken copy.
//   First    at no tick of the performer's whole walk does a shown alligator meet him.
//   Second   with the alligator left out the same inputs move him the same way, tick for tick.
//   Fourth   in his whole walk the alligator moves as it does with the giving way switched off: its part of the
//            state is the same at every tick. Broken: an alligator that gives way to any walker nearer than 5 m,
//            wet or dry, moves otherwise.
// The take is the performer's (src/perform/), read here and not changed.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { System, World, WorldState } from '../../src/walk/contract.ts';
import { makeWorld, slotOf, stepState } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import { modelFile } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, BEATS, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { alligatorSystem, alligatorSystemWith, givesWayToNone, type Cause } from '../../src/creatures/alligator/system.ts';
import { readSkin, skinClearM } from '../../src/creatures/alligator/touch.ts';
import { ROOT, sources } from './hall.ts';

function worldWith(alligator: System<AlligatorSlot> | null): World {
  return makeWorld(sources, gatherSystems().flatMap((s) => (s.name !== ALLIGATOR ? [s] : alligator === null ? [] : [alligator as System])));
}

/** The tests' own: the distance of the addendum's broken copy, in metres, and how long the whole may take, in ms. */
const OWN = { brokenNearM: 5, wholeMs: 1500000 } as const;

const real = worldWith(alligatorSystem);
const skin = readSkin(new Uint8Array(readFileSync(resolve(ROOT, modelFile(real)))));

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
};

beforeAll(() => {
  const off = worldWith(alligatorSystemWith(givesWayToNone));
  const none = worldWith(null);
  const near: Cause = (at) => at.clearM < OWN.brokenNearM;
  const broken = worldWith(alligatorSystemWith(near));
  let inOff: WorldState | null = null;
  let inNone: WorldState | null = null;
  let inBroken: WorldState | null = null;
  const part = (state: WorldState): string => JSON.stringify(slotOf<AlligatorSlot>(state, ALLIGATOR));
  perform(real, buildOf(real).wholeTake, sources.config.seed, (was, inputs, state) => {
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
    const clearM = skinClearM(real, state, skin);
    if (clearM !== null && (seen.least === null || clearM < seen.least.clearM)) seen.least = { clearM, tick: state.tick };
    if (clearM !== null && clearM <= 0) seen.met.push(state.tick);
    const mine = part(state);
    inOff = stepState(off, inOff, inputs).state;
    if (seen.offAt === null && part(inOff) !== mine) seen.offAt = state.tick;
    inNone = stepState(none, inNone as WorldState, inputs).state;
    const a = state.walker.feet, b = inNone.walker.feet;
    if (seen.movedAt === null && (a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2])) seen.movedAt = state.tick;
    if (seen.brokenAt === null) {
      inBroken = stepState(broken, inBroken as WorldState, inputs).state;
      if (part(inBroken) !== mine) seen.brokenAt = state.tick;
    }
  });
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
});
