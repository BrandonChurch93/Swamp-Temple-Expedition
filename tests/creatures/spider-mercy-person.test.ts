// The spider's mercy and the persons (the deputy's notes n3845, n3881 and n3896 of Dec 10, 2026; a stand-in). Walk's
// persons (src/walk/person.ts) are used as they are. Nothing is drawn; the world is the site's own, and the take is
// the whole take as the performer plays it. The lead's terms (n3896), each by the name of its case:
//   Slower   (c) a person at half the take's pace gets past the spider: it sets him back, no more often than the
//            mercy's number, he fells it and walks on out of the hall.
//   Usual    walk's person beside the whole take fells the spider, is set back nowhere, and the mercy never comes
//            for him: the spider's slot carries no count at any tick of his.
//   Sums     (d) the take's sums are equal: the performer's whole take played in the world as built and played in a
//            world whose count never comes is one take, as many ticks, the same sum, the same last state; and no
//            tick of it carries a count.
// The fight itself, before the count and after it, is in ./spider-mercy.test.ts.
// Slower was shown failing once on a broken copy, by hand: with creatures.spider.build.mercySetBacks so high that
// the count never comes he does not get past.
import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type { TickEvent, TickInputs, World } from '../../src/walk/contract.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import { personFollows, slowPersonFollows } from '../../src/walk/person.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { SLOW_TEST_MS } from '../../src/walk/testworld.ts';
import { SPIDER, spiderNumbers, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { sources } from './hall.ts';

// No test of this file fails by the machine's time alone: it steps the world tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

/** The tests' own: the slower person's share of the take's pace (the lead's number), the ticks of the take kept after it has left the fallen spider, how long the usual person is watched after the spider has fallen, and the number that never comes. */
const OWN = { pace: 0.5, afterTicks: 120, usualAfterTicks: 30, never: Number.MAX_SAFE_INTEGER } as const;

type Table = Record<string, unknown>;

const world: World = makeWorld(sources, gatherSystems());
const n = spiderNumbers(world);
const seed = sources.config.seed;
const fight = [n.states.webs, n.states.rears, n.states.opening];

/** The site's own world with the mercy's number set so that the count never comes. */
function neverWorld(): World {
  const config = structuredClone(sources.config) as unknown as { creatures: Record<string, { build: Table }> };
  config.creatures[SPIDER].build.mercySetBacks = OWN.never;
  return makeWorld({ ...sources, config: config as unknown as typeof sources.config }, gatherSystems());
}

/** A value written with the keys of every object in order, as tools/lib/kept-take-core.mjs writes a take for its sum. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value !== null && typeof value === 'object') return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical((value as Table)[k])}`).join(',')}}`;
  return JSON.stringify(value);
}
/** The sum of a value: the sha256 of it so written. */
const sumOf = (value: unknown): string => createHash('sha256').update(canonical(value), 'utf8').digest('hex');

class Enough extends Error {}

describe('the spider\'s mercy and the persons: a slower person gets past, the usual one never meets it, the take is the take', () => {
  /** The take's ticks that carry a count in the spider's slot, and the index of its first tick in each state. */
  let counted = 0;
  const cameTo = new Map<string, number>();
  let k = 0;
  const performed = perform(world, buildOf(world).wholeTake, seed, (_was, _inputs, state) => {
    k++;
    if (Object.hasOwn(state.slots[SPIDER] as SpiderSlot, 'backs')) counted++;
    if (!cameTo.has(state.walker.table.at)) cameTo.set(state.walker.table.at, k);
  });
  const inputs: readonly TickInputs[] = performed.played.inputs;
  const preset = performed.list.preset;
  /** The state the take comes to after the fallen spider: out of the hall. */
  const states = [...cameTo.keys()];
  const past = states[states.indexOf(n.states.fallen) + 1];

  it('Slower: a person at half the take\'s pace is set back by the spider no more often than the mercy\'s number, fells it and walks on', () => {
    expect(states).toContain(n.states.fallen);
    expect(past).toBeDefined();
    const run = slowPersonFollows(world, seed, preset, inputs.slice(0, cameTo.get(past)! + OWN.afterTicks), OWN.pace);
    const inFight = run.setBacks.filter((b) => fight.includes(b.inState));
    console.log(`Slower: pace ${OWN.pace}: ${run.ticks} ticks of his; set-backs in the fight ${JSON.stringify(inFight.map((b) => [b.tick, b.id, b.inState]))}; of all ${run.setBacks.length}; states ${JSON.stringify(run.states.filter((s) => [...fight, n.states.fallen, past].includes(s.state)))}; ended in ${run.endedIn}; stopped by ${run.stoppedBy}`);
    const stood = run.states.map((s) => s.state);
    expect(stood).toContain(n.states.fallen);
    expect(stood).toContain(past);
    expect(run.endedIn).toBe(past);
    expect(run.stoppedBy).toBeNull();
    // He is one the mercy is for: the spider does set him back, and no more often than its number.
    expect(inFight.length).toBeGreaterThan(0);
    expect(inFight.length).toBeLessThanOrEqual(n.mercySetBacks);
    // Each of them puts him back at the cut webs, and every other set-back of his run is outside the fight.
    for (const b of inFight) expect(b.to).toBe(n.states.webs);
    // He comes to the fallen spider once, and only after his last set-back.
    const fallen = run.states.find((s) => s.state === n.states.fallen)!;
    expect(fallen.times).toBe(1);
    expect(fallen.tick).toBeGreaterThan(inFight.at(-1)!.tick);
  });

  it('Usual: walk\'s person beside the whole take fells the spider, is set back nowhere in the fight, and the spider\'s slot carries no count at any tick of his', () => {
    const seen = { fell: null as number | null, hits: 0, setBacks: [] as string[], counted: 0, ticks: 0 };
    let after = 0;
    try {
      personFollows(world, seed, preset, inputs, {}, (_take, his) => {
        seen.ticks++;
        const at = his.state.walker.table.at;
        if (Object.hasOwn(his.state.slots[SPIDER] as SpiderSlot, 'backs')) seen.counted++;
        if (at === n.states.fallen) seen.fell ??= seen.ticks;
        for (const e of his.events as TickEvent[]) {
          if (e.kind === 'table' && e.act === n.hit.act) seen.hits++;
          if (e.kind === 'setBack' && fight.includes(at)) seen.setBacks.push(e.id);
        }
        if (seen.fell !== null && (after += 1) > OWN.usualAfterTicks) throw new Enough();
      });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    console.log(`Usual: ${JSON.stringify(seen)}`);
    expect(seen.fell).not.toBeNull();
    expect(seen.hits).toBeGreaterThan(0);
    expect(seen.setBacks).toEqual([]);
    expect(seen.counted).toBe(0);
  });

  it('Sums: the whole take in the world as built and in a world whose count never comes is one take: as many ticks, the same sum, the same last state; no tick of it carries a count', () => {
    expect(counted).toBe(0);
    const never = neverWorld();
    expect(spiderNumbers(never).mercySetBacks).toBe(OWN.never);
    const without = perform(never, buildOf(never).wholeTake, seed);
    // The take holds the sum of the config it was played with; the two configs differ by the one number, so the sums are taken of what was played.
    const sums = {
      inputs: [sumOf(performed.played.inputs), sumOf(without.played.inputs)],
      state: [sumOf(performed.played.state), sumOf(without.played.state)],
      events: [sumOf(performed.played.events), sumOf(without.played.events)],
    };
    console.log(`Sums: as built ${performed.played.ticks} ticks, inputs ${sums.inputs[0]}, last state ${sums.state[0]}, events ${sums.events[0]}; with the count that never comes ${without.played.ticks} ticks, inputs ${sums.inputs[1]}, last state ${sums.state[1]}, events ${sums.events[1]}`);
    expect(without.played.ticks).toBe(performed.played.ticks);
    expect(sums.inputs[1]).toBe(sums.inputs[0]);
    expect(sums.state[1]).toBe(sums.state[0]);
    expect(sums.events[1]).toBe(sums.events[0]);
    // Broken: a take cut one tick short has another sum.
    expect(sumOf(performed.played.inputs.slice(0, -1))).not.toBe(sums.inputs[0]);
  });
});
