// The sound's events of a take (src/sound/events.ts): what it reads from the walk's list of events, by a list made
// by hand and by the short landing take played twice. Every number is handed in here; the file under test holds none.
// Each check is shown to fail on a broken copy of the list. No sound is made, no file is written, no clock is read.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Pose } from '../../src/walk/contract.ts';
import { names, worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
import { countsOf, headKeeper, soundEvents, textOf, type HeadAt, type LoggedEvent } from '../../src/sound/events.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const TICK = 0.25;
const HEAD: Pose = { p: [1, 1.6, 2], q: [0, 0, 0, 1] };
const headOf = (tick: number): Pose => ({ p: [tick, 1.6, -tick], q: [0, 0, 0, 1] });

const LIST: LoggedEvent[] = [
  { kind: 'cue', cue: 'W01', from: 'free:step', p: [0, 0, 0], tick: 2 },
  { kind: 'touch', system: 'alligator', shape: 'jaw', tick: 2 },
  { kind: 'cue', cue: 'C03', from: 'alligator', p: [3, 0.5, -4], tick: 2 },
  { kind: 'refused', system: 'hands', what: 'an ask', why: 'for the test', tick: 3 },
  { kind: 'cue', cue: 'W01', from: 'free:step', p: [0.5, 0, -0.5], tick: 7 },
];

describe('the sound\'s events of a list made by hand', () => {
  it('takes every cue event up with its tick, its time, its cue, its sender, its place and the head at that tick', () => {
    const got = soundEvents(LIST, { tickSeconds: TICK }, headOf);
    expect(got.faults).toEqual([]);
    expect(got.read).toBe(5);
    expect(got.cues).toBe(3);
    expect(got.events).toEqual([
      { index: 0, tick: 2, seconds: 0.5, cue: 'W01', from: 'free:step', p: [0, 0, 0], head: headOf(2) },
      { index: 1, tick: 2, seconds: 0.5, cue: 'C03', from: 'alligator', p: [3, 0.5, -4], head: headOf(2) },
      { index: 2, tick: 7, seconds: 1.75, cue: 'W01', from: 'free:step', p: [0.5, 0, -0.5], head: headOf(7) },
    ]);
    expect(countsOf(got.events)).toEqual({ byCue: { C03: 1, W01: 2 }, bySender: { alligator: 1, 'free:step': 2 } });
  });

  it('holds no number of its own: the time of an event is its tick times the length handed in', () => {
    for (const tickSeconds of [1, 0.5, 1 / 60, 1 / 90]) {
      const got = soundEvents(LIST, { tickSeconds }, headOf);
      expect(got.events.map((e) => e.seconds)).toEqual([2 * tickSeconds, 2 * tickSeconds, 7 * tickSeconds]);
    }
    for (const bad of [0, -1, Number.NaN, Number.POSITIVE_INFINITY, undefined as unknown as number]) {
      expect(() => soundEvents(LIST, { tickSeconds: bad }, headOf)).toThrow(/length of a tick/);
    }
  });

  it('copies the place and the head: a change of the list afterwards changes no event', () => {
    const list: LoggedEvent[] = JSON.parse(JSON.stringify(LIST));
    const head: Pose = { p: [1, 2, 3], q: [0, 0, 0, 1] };
    const got = soundEvents(list, { tickSeconds: TICK }, () => head);
    const was = textOf(got);
    (list[0] as { p: number[] }).p[0] = 99;
    head.p[1] = 99;
    expect(textOf(got)).toBe(was);
  });

  it('names a fault, with its reason, for each cue event it cannot take up, and takes up the rest', () => {
    const broken = (change: (list: LoggedEvent[]) => void, headAt: HeadAt = headOf) => {
      const list: LoggedEvent[] = JSON.parse(JSON.stringify(LIST));
      change(list);
      return soundEvents(list, { tickSeconds: TICK }, headAt);
    };
    const cases: [string, ReturnType<typeof broken>, number, RegExp][] = [
      ['no place', broken((l) => { delete (l[2] as { p?: unknown }).p; }), 1, /^it has no place$/],
      ['a place of two numbers', broken((l) => { (l[2] as { p: unknown }).p = [1, 2]; }), 1, /not three numbers/],
      ['a place that is no number', broken((l) => { (l[2] as { p: unknown }).p = [1, Number.NaN, 2]; }), 1, /not three numbers/],
      ['a tick that is no whole number', broken((l) => { l[2].tick = 2.5; }), 1, /no whole number from 0/],
      ['a tick under 0', broken((l) => { l[0].tick = -1; }), 0, /no whole number from 0/],
      ['a tick before the cue in front', broken((l) => { l[4].tick = 1; }), 2, /stands before the tick 2/],
      ['no cue named', broken((l) => { (l[0] as { cue: string }).cue = ''; }), 0, /names no cue/],
      ['no sender named', broken((l) => { (l[0] as { from: string }).from = ''; }), 0, /names no sender/],
      ['no head at its tick', broken(() => undefined, (tick) => (tick === 7 ? null : headOf(tick))), 2, /head is not known/],
      ['a head that is no pose', broken(() => undefined, (tick) => (tick === 7 ? ({ p: [0, 0], q: [0, 0, 0, 1] } as unknown as Pose) : headOf(tick))), 2, /head at its tick is not/],
    ];
    for (const [name, got, index, why] of cases) {
      expect(got.faults.length, name).toBe(1);
      expect(got.faults[0].index, name).toBe(index);
      expect(got.faults[0].why, name).toMatch(why);
      expect(got.events.length, name).toBe(2);
      expect(got.cues, name).toBe(3);
      expect(got.events.map((e) => e.index), name).not.toContain(index);
    }
    // The control: the whole list has none.
    expect(broken(() => undefined).faults).toEqual([]);
  });

  it('gives the same bytes for the same list, and other bytes for a list that differs by one number', () => {
    const a = textOf(soundEvents(LIST, { tickSeconds: TICK }, headOf));
    const b = textOf(soundEvents(JSON.parse(JSON.stringify(LIST)), { tickSeconds: TICK }, headOf));
    expect(b).toBe(a);
    expect(a.split('\n')[0]).toBe('sound events 1; tick 0.25 s; 5 events read; 3 cues; 3 taken; 0 faults');
    expect(a.endsWith('\n')).toBe(true);
    const moved: LoggedEvent[] = JSON.parse(JSON.stringify(LIST));
    (moved[4] as { p: number[] }).p[2] = -0.51;
    expect(textOf(soundEvents(moved, { tickSeconds: TICK }, headOf))).not.toBe(a);
    expect(textOf(soundEvents(LIST, { tickSeconds: TICK }, () => HEAD))).not.toBe(a);
  });

  it('keeps the head of each tick it is shown, under the tick of the state after the step', () => {
    const keeper = headKeeper();
    const state = (tick: number) => ({ tick, walker: { head: headOf(tick) } }) as unknown as Parameters<typeof keeper.watch>[2];
    for (let tick = 1; tick <= 8; tick += 1) keeper.watch(state(tick - 1), null, state(tick));
    expect(keeper.kept()).toBe(8);
    expect(keeper.headAt(7)).toEqual(headOf(7));
    expect(keeper.headAt(0)).toBeNull();
    expect(keeper.headAt(9)).toBeNull();
    expect(soundEvents(LIST, { tickSeconds: TICK }, keeper.headAt).faults).toEqual([]);
  });
});

describe('the sound\'s events of the short landing take', () => {
  it('are the same bytes when the take is played twice, with a head at every event and no fault', () => {
    const world = worldOf(ROOT);
    const name = names(ROOT).first;
    const once = () => {
      const keeper = headKeeper();
      const run = perform(world, name, undefined, keeper.watch);
      return { run, keeper, got: soundEvents(run.played.events, { tickSeconds: world.tickSeconds }, keeper.headAt) };
    };
    const a = once();
    const b = once();
    expect(a.keeper.kept()).toBe(a.run.played.ticks);
    expect(a.got.faults).toEqual([]);
    expect(a.got.cues).toBe(a.run.played.events.filter((e) => e.kind === 'cue').length);
    expect(a.got.cues).toBeGreaterThan(0);
    expect(textOf(b.got)).toBe(textOf(a.got));
    for (const e of a.got.events) {
      expect(e.seconds).toBe(e.tick * world.tickSeconds);
      expect(e.tick).toBeLessThanOrEqual(a.run.played.ticks);
    }
    // A broken copy: one head forgotten is one fault, and that event is not among the taken.
    const lost = a.got.events[0].tick;
    const holed = soundEvents(a.run.played.events, { tickSeconds: world.tickSeconds }, (tick) => (tick === lost ? null : a.keeper.headAt(tick)));
    expect(holed.faults.length).toBe(a.got.events.filter((e) => e.tick === lost).length);
    expect(holed.faults.length).toBeGreaterThan(0);
  });
});
