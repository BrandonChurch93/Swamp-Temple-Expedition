// Does the walk make a new state at each tick, and write into none it has made? (The reader's small row (d) of
// audio/records/live-voice.md, section 12; built on the lead's word SB-37, point 4 (i), Dec 14, 2026.)
//
// The door of the page to its voice (src/sound/page.ts) keeps the ticks that pass while the voice is on its way, each
// by the state object it was handed, and copies none. If the run wrote the next tick into the same object, every
// kept tick would reach the voice with the state of the last one.
//
// By reading (the rows as they stood at 0959e6dfd): the page hands `run.state` at each tick
// (src/capture/interface.ts); the run stands at whatever its seam's step gave and copies and writes nothing
// (src/capture/world.ts: `this.now = stepped.state`); the walk's step builds its state anew and gives it back
// (src/walk/state.ts, `stepState`). Reading does not show whether a part deep inside a state is written in place by
// some folder's system: so it is asked here of every tick of the short take of the landing, every state frozen whole
// as it is made (./frozen.ts), and of the whole take in ../apart-sound/live-whole.test.ts.
//
// Nothing is drawn, no page is opened, no sound file is read.
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { WorldRun, type WorldSeam } from '../../src/capture/world.ts';
import { names, worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
import type { TickInputs, WorldState } from '../../src/walk/contract.ts';
import { makeState, stepState, stillInputs } from '../../src/walk/state.ts';
import { liveSound } from '../../src/sound/page.ts';
import type { PageVoice } from '../../src/sound/page-voice.ts';
import { Frozen } from './frozen.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const settled = async (): Promise<void> => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); };
/** How a state reads, short: the same for two states that read alike. */
const reads = (state: unknown): string => createHash('sha256').update(JSON.stringify(state)).digest('hex');
/** A write into a frozen thing, as strict code says it. */
const A_WRITE = /read only|not extensible|Cannot (assign|add|delete|define)/;

/** A step, as a run's seam has it. */
type Step<S> = (state: S) => { state: S };

/**
 * `ticks` steps from `first`, every state frozen whole as it is made. Gives the states, how each read when it was
 * made and how it reads at the end, and how often a step gave back the object it was handed. A step that writes into
 * a state made before throws.
 */
function walked<S>(first: S, ticks: number, step: Step<S>, frozen: Frozen): { states: S[]; then: string[]; atEnd: string[]; sameObject: number } {
  const states: S[] = [first];
  const then: string[] = [reads(first)];
  let sameObject = 0;
  frozen.whole(first);
  for (let i = 0; i < ticks; i += 1) {
    const before = states[states.length - 1];
    const { state } = step(before);
    if (state === before) sameObject += 1;
    frozen.whole(state);
    states.push(state);
    then.push(reads(state));
  }
  return { states, then, atEnd: states.map(reads), sameObject };
}

describe('the check itself, on made-up steps', () => {
  interface Made { tick: number; walker: { feet: number[]; held?: string }; slots: Record<string, { n: number }> }
  const first = (): Made => ({ tick: 0, walker: { feet: [0, 0, 0] }, slots: { door: { n: 0 } } });

  it('a step that makes its state anew, and carries along unchanged what it did not touch, passes: every state reads at the end as it did when it was made', () => {
    const frozen = new Frozen();
    const run = walked(first(), 5, (s) => ({ state: { ...s, tick: s.tick + 1, walker: { ...s.walker, feet: [s.tick + 1, 0, 0] } } }), frozen);
    expect(run.sameObject).toBe(0);
    expect(run.atEnd).toEqual(run.then);
    expect(run.states.map((s) => s.tick)).toEqual([0, 1, 2, 3, 4, 5]);
    // The slot nobody touched is one object through all six states, and is counted once.
    expect(new Set(run.states.map((s) => s.slots.door)).size).toBe(1);
    // The first state is five things (itself, the walker, his feet, the slots, the door); each step makes three anew.
    expect(frozen.objects).toBe(5 + 5 * 3);
    expect(frozen.strange).toEqual([]);
  });

  it('a step that writes into the state it was handed is stopped at its first write, whatever it writes: a number, a new key, a row of an array, a part deep inside', () => {
    const writers: Record<string, Step<Made>> = {
      'a number of the state itself': (s) => { s.tick += 1; return { state: s }; },
      'a new key': (s) => { s.walker.held = 'the lantern'; return { state: { ...s, tick: s.tick + 1 } }; },
      'a row of an array': (s) => { s.walker.feet[0] += 1; return { state: { ...s, tick: s.tick + 1 } }; },
      'one more row of an array': (s) => { s.walker.feet.push(1); return { state: { ...s, tick: s.tick + 1 } }; },
      'a part deep inside, carried along from tick to tick': (s) => { s.slots.door.n += 1; return { state: { ...s, tick: s.tick + 1 } }; },
      'a key taken away': (s) => { delete (s.slots as Record<string, unknown>).door; return { state: { ...s, tick: s.tick + 1 } }; },
    };
    for (const [what, step] of Object.entries(writers)) expect(() => walked(first(), 3, step, new Frozen()), what).toThrow(A_WRITE);
  });

  it('a step that hands back the object it was handed is counted, and what freezing does not hold is named by the way to it', () => {
    expect(walked(first(), 4, (s) => ({ state: s }), new Frozen()).sameObject).toBe(4);
    const frozen = new Frozen();
    frozen.whole({ tick: 0, slots: { seen: new Map([[1, 2]]), bytes: new Float32Array(2), plain: { n: 1 }, rows: [new Set([1])] } });
    expect(frozen.strange).toEqual(['slots.seen: a Map', 'slots.bytes: a Float32Array', 'slots.rows.0: a Set']);
    expect(frozen.objects).toBe(4);
  });

  it('without the freezing the same writer passes unseen by the step, and is found only in how the states read at the end: so both are asked', () => {
    const states: Made[] = [first()];
    const then = [reads(states[0])];
    for (let i = 0; i < 3; i += 1) {
      const s = states[states.length - 1];
      s.slots.door.n += 1;
      states.push({ ...s, tick: s.tick + 1 });
      then.push(reads(states[states.length - 1]));
    }
    expect(states.map(reads)).not.toEqual(then);
  });
});

describe('the walk through the short take of the landing', () => {
  const world = worldOf(ROOT);
  const played = perform(world, names(ROOT).first);
  const inputs = (played.list.steps[0] as { inputs: TickInputs[] }).inputs;
  const seed = played.list.seed ?? world.sources.config.seed;

  it('the walk\'s step makes a new state at every tick and writes into none it has made: every state of the take, frozen whole as it is made, reads at the end as it did then', () => {
    const frozen = new Frozen();
    let i = 0;
    const run = walked(makeState(world, seed, played.list.preset), inputs.length, (state) => stepState(world, state, inputs[i++]), frozen);
    expect(inputs.length).toBeGreaterThan(2000);
    expect(run.sameObject).toBe(0);
    expect(run.states.map((s) => s.tick)).toEqual(run.states.map((_s, n) => n));
    expect(run.atEnd).toEqual(run.then);
    // Everything a state of the walk reaches is an object or an array: there is nothing the freezing does not hold.
    expect(frozen.strange).toEqual([]);
    // A state shares with the one before what its tick did not touch: far fewer things are new than a state holds.
    expect(frozen.objects).toBeGreaterThan(inputs.length);
    console.log(`the short take of the landing: ${inputs.length} ticks, ${frozen.objects} objects and arrays frozen, none written into`);
  });

  /** A seam of the walk's own make and step, as src/capture/walked.ts fills them; what a run does not ask is not there. */
  function seam(frozen: Frozen, given: WorldState[]): WorldSeam<WorldState, TickInputs> {
    const notAsked = (): never => { throw new Error('not asked of this seam'); };
    return {
      drawings: [],
      setBacks: [],
      presetLacks: () => null,
      presetBuilt: () => true,
      make: (s, preset) => { const state = makeState(world, s, preset); frozen.whole(state); return state; },
      step: (state, tickInputs) => { const stepped = stepState(world, state, tickInputs); frozen.whole(stepped.state); given.push(stepped.state); return stepped; },
      still: () => stillInputs(world),
      read: (written) => inputs[written.tick as number],
      picture: notAsked,
      plain: notAsked,
    };
  }
  const TICKS = 600;

  it('the run of the page stands at the very state its seam\'s step gave, driven by a device and played from a list alike: it copies none and writes into none', () => {
    // Driven, as a visitor's own walk is.
    {
      const frozen = new Frozen();
      const given: WorldState[] = [];
      const run = new WorldRun(seam(frozen, given), seed, played.list.preset, 50);
      const stood: WorldState[] = [run.state];
      for (let t = 0; t < TICKS; t += 1) {
        run.drive(inputs[t]);
        expect(run.tick).toBe(t + 1);
        expect(run.state).toBe(given[t]);
        expect(run.state).not.toBe(stood[t]);
        stood.push(run.state);
      }
      expect(stood.map((s) => s.tick)).toEqual(stood.map((_s, n) => n));
      expect(frozen.strange).toEqual([]);
    }
    // Played from a list, as a take is: a tick at a time, then back to a tick before and on again.
    {
      const frozen = new Frozen();
      const given: WorldState[] = [];
      const run = new WorldRun(seam(frozen, given), seed, played.list.preset, 50);
      run.add(inputs.slice(0, TICKS).map((_input, tick) => ({ tick })));
      const then: string[] = [reads(run.state)];
      for (let t = 1; t <= TICKS; t += 1) {
        expect(run.goTo(t)).toBe(given[t - 1]);
        expect(run.state).toBe(given[t - 1]);
        then.push(reads(run.state));
      }
      expect(given.length).toBe(TICKS);
      // Back to tick 130: made again from the state kept at tick 100, and it reads as it did the first time.
      const again = run.goTo(130);
      expect(given.length).toBe(TICKS + 30);
      expect(again).toBe(given[given.length - 1]);
      expect(reads(again)).toBe(then[130]);
      // A kept tick asked for again is the very object that was kept.
      expect(run.goTo(100)).toBe(given[99]);
      expect(given.slice(0, TICKS).map(reads)).toEqual(then.slice(1));
      expect(frozen.strange).toEqual([]);
    }
  });

  it('through the door of the page: while the voice is on its way the run goes on, and each tick that was kept reaches the voice with the state of its own tick, the very object, reading as it did', async () => {
    const frozen = new Frozen();
    const run = new WorldRun(seam(frozen, []), seed, played.list.preset, 50);
    const got: { how: string; tick: number; state: WorldState }[] = [];
    const voice: PageVoice = {
      stepped: (tick, state) => { got.push({ how: 'stepped', tick, state: state as WorldState }); },
      touched: () => undefined,
      gone: (all) => { for (const [tick, state] of all) got.push({ how: 'gone', tick, state: state as WorldState }); },
      counts: () => { throw new Error('not asked'); },
    };
    let done: (made: PageVoice) => void = () => undefined;
    const stepped = liveSound(false, () => undefined, () => new Promise((then) => { done = then; }))!;
    const handed: WorldState[] = [];
    const then: string[] = [];
    const tick = (input: TickInputs): void => {
      run.drive(input);
      handed.push(run.state);
      then.push(reads(run.state));
      stepped(run.tick, run.state, run.eventsAt(run.tick));
    };
    const WAIT = 240;
    for (let t = 0; t < WAIT; t += 1) tick(inputs[t]);
    expect(got).toEqual([]);
    done(voice);
    await settled();
    tick(inputs[WAIT]);
    expect(got.map((g) => g.how)).toEqual([...Array.from({ length: WAIT - 1 }, () => 'gone'), 'stepped', 'stepped']);
    expect(got.map((g) => g.tick)).toEqual(Array.from({ length: WAIT + 1 }, (_v, n) => n + 1));
    for (const [n, g] of got.entries()) {
      expect(g.state).toBe(handed[n]);
      expect(g.state.tick).toBe(g.tick);
      expect(reads(g.state)).toBe(then[n]);
    }
  });

  it('what the door would do with a run that wrote each tick into one state, on a made-up run: every kept tick would reach the voice with the state of the last', async () => {
    const got: [number, number][] = [];
    const voice: PageVoice = {
      stepped: (tick, state) => { got.push([tick, (state as { tick: number }).tick]); },
      touched: () => undefined,
      gone: (all) => { for (const [tick, state] of all) got.push([tick, (state as { tick: number }).tick]); },
      counts: () => { throw new Error('not asked'); },
    };
    let done: (made: PageVoice) => void = () => undefined;
    const stepped = liveSound(false, () => undefined, () => new Promise((then) => { done = then; }))!;
    const one = { tick: 0 };
    for (let t = 1; t <= 4; t += 1) { one.tick = t; stepped(t, one, []); }
    done(voice);
    await settled();
    expect(got).toEqual([[1, 4], [2, 4], [3, 4], [4, 4]]);
  });
});
