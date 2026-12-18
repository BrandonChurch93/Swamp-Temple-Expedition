// A coarse person at the desktop beside the performer's whole take (./person.ts, CoarsePerson): he looks at where
// he stands and presses once in so many ticks, and what he holds is held until he looks again; as on a page whose
// live clock runs several ticks to a picture, where the keys and the mouse reach the world once a picture.
// Held here: at 12 ticks a look he still comes to the take's last state, by his own keys and mouse out of a second
// desktop device that is given only what he did at his own; and a broken copy fails: at 20 ticks a look he does not.
// Held here too: the follower as he was is unmoved by it. The lines of his that read the coarse person's number
// (PersonWay.every) give, with no number given, the same inputs, the same calls at the device and the same places
// over the whole take. The exact sums and the two dated changes to their reference are below.
// It is no page run: no page is opened and nothing is drawn. The live clock of a page is not proved here.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { buildOf } from '../perform/numbers.ts';
import { perform } from '../perform/take.ts';
import type { TickInputs } from './contract.ts';
import { coarsePersonFollows, personFollows, type PersonLacks, type PersonWay } from './person.ts';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): it steps the world tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const world = makeWorld(sources, gatherSystems());

/** The ticks a page's live clock ran before anyone touched it, as read on a page of the built site: about so many. */
const IDLE_TICKS = 30;

/**
 * The follower with no way given, beside the whole take. These checks started before PersonWay.every
 * (main e7569ee2e). Each sum hashes one unrounded JSON value per tick, in order, with no separator.
 */
const AS_HE_WAS = {
  ticks: 41394,
  // The three sums below were first taken before the number was there. They were taken afresh at join 34 of train 7
  // (8b53d72a0), with no number given, after the step of the escape's water changed at join 1 of train 4 (c6b7b0bed,
  // src/scenes/escape/system.ts) and again before join 33 of train 7 (35551741c). The first three still passed at the
  // head of train 3 (52e666bce), in run 7 (the lead's ruling HR-28 of Dec 15, 2026).
  inputs: '6a8b1f175749316481f28a40c66f73125fa810646a1115800cf4b8bc8da3cce1',
  calls: 'a0606c4da404b774e57f731863942f4bd0be27d862174f9801e672afbab81e60',
  // HR-29, Dec 18, 2026: before strideTurn (9237841e1), stood was
  // 6eaa462af7845ba2707ce3f210f9e3c209a04a57080bfc75c5e053b3665989f9.
  // At 61dc2cbec only the horizontal coordinates changed (21,133 ticks; largest difference
  // 6.591e-15 m, rounded up). Keep the exact new positions, and independently pin every
  // heading and state to the earlier run. No rounding or alternate digest is accepted.
  stood: '622437469e3a0cf1a6c80a1983989dfdd032e5cd73934f7fde3ede0740868b55',
  yawAndState: 'b57f4983c4d1b5fa5a51d5fa5aaac7408cc3b0dde3af91e34720d2ad7a68bf47',
} as const;

/** All four checks of the follower's run beside `inputs`. */
function sumsOf(inputs: readonly TickInputs[], preset: string, way: PersonLacks & PersonWay): { ticks: number; inputs: string; calls: string; stood: string; yawAndState: string } {
  const [his, calls, stood] = [createHash('sha256'), createHash('sha256'), createHash('sha256')];
  const yawAndState = createHash('sha256');
  let ticks = 0;
  personFollows(world, cfg.seed, preset, inputs, way, (_take, stepped, _given, hisInputs, done) => {
    ticks += 1;
    his.update(JSON.stringify(hisInputs));
    calls.update(JSON.stringify(done));
    stood.update(JSON.stringify([stepped.state.walker.feet, stepped.state.walker.rig.yawDeg, stepped.state.walker.table.at]));
    yawAndState.update(JSON.stringify([stepped.state.walker.rig.yawDeg, stepped.state.walker.table.at]));
  });
  return { ticks, inputs: his.digest('hex'), calls: calls.digest('hex'), stood: stood.digest('hex'), yawAndState: yawAndState.digest('hex') };
}

describe('a coarse person at the desktop, who looks and presses once in so many ticks, beside the whole take', () => {
  let inputs: TickInputs[] = [];
  let preset = '';

  beforeAll(() => {
    const performed = perform(world, buildOf(world).wholeTake, cfg.seed);
    inputs = performed.played.inputs;
    preset = performed.list.preset;
  });

  it('at 12 ticks a look he comes to the last state of the take, and no obstacle stops him', () => {
    const run = coarsePersonFollows(world, cfg.seed, preset, inputs, { every: 12, pace: 1, slow: 'all' }, IDLE_TICKS);
    expect(run.endedIn).toBe(run.takeEndedIn);
    expect(run.stoppedBy).toBeNull();
    // He looked once in 12 ticks and not oftener.
    expect(run.looks * 12).toBe(run.ticks);
    expect(run.offRoute.filter((id) => !run.setBacks.some((s) => s.inState === id || s.to === id))).toEqual([]);
  });

  it('a broken copy fails: at 20 ticks a look he does not come to the last state of the take', () => {
    const run = coarsePersonFollows(world, cfg.seed, preset, inputs, { every: 20, pace: 1, slow: 'all' }, IDLE_TICKS);
    expect(run.endedIn).not.toBe(run.takeEndedIn);
    expect(run.never.length).toBeGreaterThan(0);
  });

  it('refuses a number that is no count of ticks, and a pace that is no share', () => {
    expect(() => coarsePersonFollows(world, cfg.seed, preset, inputs, { every: 0, pace: 1, slow: 'all' })).toThrow();
    expect(() => coarsePersonFollows(world, cfg.seed, preset, inputs, { every: 1.5, pace: 1, slow: 'all' })).toThrow();
    expect(() => coarsePersonFollows(world, cfg.seed, preset, inputs, { every: 12, pace: 0, slow: 'all' })).toThrow();
  });
});

describe('the follower as he was, beside the whole take, with no number given', () => {
  let inputs: TickInputs[] = [];
  let preset = '';

  beforeAll(() => {
    const performed = perform(world, buildOf(world).wholeTake, cfg.seed);
    inputs = performed.played.inputs;
    preset = performed.list.preset;
  });

  it('gives the same inputs, the same calls at the device and stands in the same places as before the number was there', () => {
    expect(sumsOf(inputs, preset, {})).toEqual(AS_HE_WAS);
  });

  it('a broken copy fails: over the first 3,000 ticks the number 1 moves nothing and the number 2 moves all three sums', () => {
    const part = inputs.slice(0, 3000);
    const none = sumsOf(part, preset, {});
    expect(sumsOf(part, preset, { every: 1 })).toEqual(none);
    const two = sumsOf(part, preset, { every: 2 });
    expect(two.inputs).not.toBe(none.inputs);
    expect(two.calls).not.toBe(none.calls);
    expect(two.stood).not.toBe(none.stood);
  });
});
