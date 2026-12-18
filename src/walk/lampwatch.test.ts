import { describe, expect, it, vi } from 'vitest';
import { systems } from '../hands/systems.ts';
import { handInputs, sources } from '../hands/testing.ts';
import { handsOf } from '../hands/shapes.ts';
import type { WorldState } from './contract.ts';
import type { CueTimeFault } from './cuetimes.ts';
import { INPUT_LIST_FORMAT, type InputList } from './inputs.ts';
import * as lamp from './lampstep.ts';
import { checkLamp, type LampSeen } from './lampwatch.ts';
import { linesOf, playList, reportOf } from './play.ts';
import { makeState, makeWorld, stepState } from './state.ts';
import { swarmTimes } from './swarm.ts';
import { allStates } from './table.ts';

const w = makeWorld(sources, systems);
const start = makeState(w, sources.config.seed, 'crossing');
const [x, y, z] = start.walker.head.p;
const input = (up: boolean) => handInputs(w, start, { other: { at: [x - .28, y - (up ? .1 : .82), z - .38], closed: true } });
const high = input(true), low = input(false);
const n = swarmTimes(w).withinTicks;
const list = (...runs: number[]): InputList => ({
  preset: 'crossing', format: INPUT_LIST_FORMAT,
  steps: [{ do: 'ticks', inputs: runs.flatMap(length => Array.from({ length: Math.abs(length) }, () => length > 0 ? high : low)) }],
});
const full = () => playList(w, list(n)).state;

describe('watch the physical A08 bed separately from the cues sent', () => {
  it('uses the unique timed tool without consulting the build of the hands', () => {
    const s = stepState(w, start, high).state;
    const row = allStates(w.table).find(r => r.id === s.walker.table.at);
    const config = { ...sources.config, get hands(): never { throw new Error('walk read private hands config'); } };
    const bare = { ...w, sources: { ...sources, config } };
    expect(lamp.lampStep(bare, start, s, row, false)).toEqual(s.slots[lamp.LAMP_SLOT]);
    expect(lamp.lampAt(bare, s)).toEqual(lamp.lampAt(w, s));
    const hold = w.table.handRows.find(r => r.meets?.some(m => m.cue === 'A08'))!;
    for (const table of [
      { ...w.table, handRows: [...w.table.handRows, hold] },
      { ...w.table, handRows: [...w.table.handRows, { ...hold, thing: 'other' }] },
      { ...w.table, tools: w.table.tools.filter(t => t.id !== hold.thing) },
    ]) expect(lamp.lampStep({ ...bare, table }, start, s, row, false)).toBeUndefined();
  });

  it('plays a late lift, interruption, re-lift, thinning and lowering with no one-shot or fault', () => {
    const route = list(-270, n - 4, -10, n + 5, -n);
    const played = playList(w, route);
    expect(played.ticks).toBe(285 + 3 * n - 4);
    expect(played.cueFaults).toEqual([]);
    expect(played.events.some(e => e.kind === 'cue' && e.cue === 'A08')).toBe(false);
    expect(lamp.lampAt(w, played.state)).toBeUndefined();
    const lifted = playList(w, list(-270, n));
    expect(lamp.lampAt(w, lifted.state)?.bed.weight).toBe(1);
    console.log('late lift 271 full', lifted.ticks, 'interrupted route ends', played.ticks);
  });

  it('reports one missing bed at the inclusive deadline, not at pickup or every late tick', () => {
    const route = list(-270, n + 12);
    const original = lamp.lampAt;
    const sample = vi.spyOn(lamp, 'lampAt').mockImplementation((world, state) =>
      state.tick <= 271 + n ? undefined : original(world, state));
    try {
      const played = playList(w, route);
      const report = reportOf(w, route, played, 'late');
      expect(report.cueTimes.faults).toEqual([{ tick: 271 + n, cue: 'A08', why: expect.stringContaining('271') }]);
      expect(linesOf(report).some(line => line.includes('A08'))).toBe(true);
      console.log('late sample', report.cueTimes.faults);
    } finally { sample.mockRestore(); }
  });

  it('requires the slot, insects and bed independently; accepts full on the last tick', () => {
    const s = full(), frame = lamp.lampAt(w, s)!;
    const partial = { insects: frame.insects.map(i => ({ ...i, weight: .5 })), bed: { ...frame.bed, weight: .5 } };
    for (const mode of ['no slot', 'no insects', 'no bed', 'partial', 'just in time']) {
      let seen: LampSeen | undefined;
      const faults: CueTimeFault[] = [];
      for (let tick = 1; tick <= n + 5; tick++) {
        const state = { ...s, tick, slots: { ...s.slots, [lamp.LAMP_SLOT]: mode === 'no slot' ? undefined :
          { ...(s.slots[lamp.LAMP_SLOT] as object), tick } } };
        const sample = mode === 'no insects' ? { bed: frame.bed } : mode === 'no bed' ? { insects: frame.insects } :
          mode === 'partial' || (mode === 'just in time' && tick <= n) ? partial : frame;
        if (seen) Object.freeze(seen);
        const result = checkLamp(w, seen, state, false, sample);
        seen = result.seen;
        faults.push(...result.faults);
      }
      expect(faults.map(f => f.tick), mode).toEqual(mode === 'just in time' ? [] : [1 + n]);
    }
  });

  it('rejects a misplaced or invalid bed and loss after full, without repeating a continuing fault', () => {
    const s = full(), frame = lamp.lampAt(w, s)!;
    const good = checkLamp(w, undefined, s, false, frame);
    expect(good.faults).toEqual([]);
    for (const bed of [{ ...frame.bed, p: [0, 0, 0] as const }, ...[-1, NaN, 1.01].map(weight => ({ ...frame.bed, weight }))]) {
      expect(checkLamp(w, undefined, s, false, { ...frame, bed }).faults).toHaveLength(1);
    }
    const missing = checkLamp(w, good.seen, { ...s, tick: n + 1 }, false, undefined);
    expect(missing.faults).toHaveLength(1);
    expect(checkLamp(w, missing.seen, { ...s, tick: n + 2 }, false, undefined).faults).toEqual([]);
  });

  it('permits the real fade, a lost pose and a clean reset, not a bed before a lift or across a reset', () => {
    const s = full(), frame = lamp.lampAt(w, s)!;
    const good = checkLamp(w, undefined, s, false, frame);
    const down = stepState(w, s, low).state;
    const fade = lamp.lampAt(w, down)!;
    expect(checkLamp(w, undefined, down, false, fade).faults).toHaveLength(1);
    expect(checkLamp(w, good.seen, down, false, fade).faults).toEqual([]);
    expect(checkLamp(w, good.seen, down, true, fade).faults).toHaveLength(1);
    const h = handsOf(down);
    const lost: WorldState = { ...down, slots: { ...down.slots, hands: { ...h, things: {
      ...h.things, lantern: { ...h.things.lantern, place: 'lost', pose: null },
    } } } };
    expect(checkLamp(w, good.seen, lost, false, lamp.lampAt(w, lost)).faults).toEqual([]);
    const reset = { ...down, slots: { ...down.slots, [lamp.LAMP_SLOT]: undefined } };
    expect(checkLamp(w, good.seen, reset, true, undefined).faults).toEqual([]);
  });
});
