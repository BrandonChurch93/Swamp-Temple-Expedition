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
import { folioAt, type HandsSlot } from '../hands/slot.ts';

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
  // Dec 21: on ead010c75 the guide actually lights the mural and waits for the page to turn.
  // Only the guide changed in these measurements. No fallback to the earlier sums.
  ticks: 42088,
  inputs: '4ab8c640ce4573265343662404c482e5f059adfd1c8f83c60e2a06e7d5631018',
  calls: 'cdea188e30b1dcb5ac214d900851ed79fca5d2f92c7c01739dae1aa4fbd94867',
  stood: 'faddcaa715af8a11b15a11a32ebc6d3f8c829a3aa4d10a1019a9ecb9dc349fe2',
  yawAndState: '5f34d1f7c66113a53f326fbea7bae436764954bf3cce165ddd9263614b4832fd',
} as const;

// Measured on 348483bb3, then measured again before comparing the new take tick by tick.
const BEFORE_CLUES = {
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
  // Watch only the follower. His own light comes on four ticks ahead of the guide.
  const whole = inputs.length === AS_HE_WAS.ticks;
  const lit: number[] = [], beats: number[] = [], open: number[] = [], close: number[] = [], cue: number[] = [];
  const held: number[] = [], turned: number[] = [], aboard: number[] = [];
  let wasLit = false;
  const run =
  personFollows(world, cfg.seed, preset, inputs, way, (_take, stepped, _given, hisInputs, done) => {
    ticks += 1;
    his.update(JSON.stringify(hisInputs));
    calls.update(JSON.stringify(done));
    stood.update(JSON.stringify([stepped.state.walker.feet, stepped.state.walker.rig.yawDeg, stepped.state.walker.table.at]));
    yawAndState.update(JSON.stringify([stepped.state.walker.rig.yawDeg, stepped.state.walker.table.at]));
    if (!whole) return;
    // Although the guide changes at 17557, all four follower streams match the old take through 17559.
    if (ticks === 17559) {
      expect({ inputs: his.copy().digest('hex'), calls: calls.copy().digest('hex'),
        stood: stood.copy().digest('hex'), yawAndState: yawAndState.copy().digest('hex') }).toEqual({
        inputs: 'b1e7f1e2bd8830d1eb5a20592df647312edca1e58af433c7fbdd940db3f78f85',
        calls: '7fd56b548b73fc86605dd132b36cc0908fe30a75d110232dd56e658be1b5ce0d',
        stood: '10d08c53a15405c6ad0e7e425db71aa0aef228aebe7b823a04b4c28dcb6f8dc0',
        yawAndState: 'fb5748af3ae6144fd300fa9de5e634d38923ae742875a5fb1a23f7f874d16f32',
      });
    }
    const { slots, tick, walker } = stepped.state;
    const on = !!(slots.roots as { lit?: boolean } | undefined)?.lit;
    if (on !== wasLit) lit.push(on && walker.table.at === 'roots.murals' ? tick : -tick);
    wasLit = on;
    if (walker.table.at === 'escape.away' && !aboard.length) aboard.push(tick);
    const page = (slots.hands as HandsSlot).journal;
    if (page) {
      if (page.hand !== 'other' || page.startTick !== 29475) throw new Error('wrong journal grip at ' + tick);
      held.push(tick);
      if (folioAt(page, tick, world).turn01 === 1) turned.push(tick);
    }
    for (const e of stepped.events) {
      if (e.kind === 'cue' && e.from === 'free:close:journal' && e.cue === 'P08') cue.push(tick);
      if (e.kind !== 'table') continue;
      if (e.act === 'roots.murals:light:murals' && e.event.kind === 'beat' &&
          e.event.creature === 'insects' && e.event.does === -1) beats.push(tick);
      if (e.act === 'sideroom.cell:read:journal' && e.event.kind === 'moved' && e.event.to === 'sideroom.read') open.push(tick);
      if (e.act === 'free:close:journal' && e.event.kind === 'free' && e.event.cues.includes('P08')) close.push(tick);
    }
  });
  if (whole) {
    expect(lit).toEqual([17750]);
    expect(beats).toEqual([17750, 17759, 17783]);
    expect(open).toEqual([29475]);
    expect(held).toEqual(Array.from({ length: 300 }, (_, i) => 29475 + i));
    expect(turned).toEqual(Array.from({ length: 144 }, (_, i) => 29631 + i));
    expect(close).toEqual([29775]);
    expect(cue).toEqual(close);
    expect(aboard).toEqual([41418]);
    expect(run).toMatchObject({ endedIn: 'escape.away', takeEndedIn: 'escape.away', refused: 0,
      setBeside: 0, setBacksBoth: 0, setBacks: [], notSetBack: [], astray: [] });
    expect(run.states.filter(s => s.personTick === null)).toEqual([]);
  }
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
    expect(run).toMatchObject({ ticks: 47184, endedIn: 'escape.away', refused: 0, offRoute: [] });
    expect(run.setBacks.map(x => x.id)).toEqual(['The spiked logs', 'The spiked logs', 'The spider', 'The spider']);
    expect(run.offRoute.filter((id) => !run.setBacks.some((s) => s.inState === id || s.to === id))).toEqual([]);
  });

  it('a broken copy fails: at 20 ticks a look he does not come to the last state of the take', () => {
    const run = coarsePersonFollows(world, cfg.seed, preset, inputs, { every: 20, pace: 1, slow: 'all' }, IDLE_TICKS);
    expect(run.endedIn).not.toBe(run.takeEndedIn);
    expect(run).toMatchObject({ ticks: 70320, endedIn: 'causeway.vines', takeEndedIn: 'escape.away' });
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
    expect(inputs.length).toBe(BEFORE_CLUES.ticks + 694);
    expect(inputs.length).toBe(AS_HE_WAS.ticks);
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
    expect(two.yawAndState).not.toBe(none.yawAndState);
  });
});
