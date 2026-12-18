import { describe, expect, it } from 'vitest';
import { handsOf } from '../hands/shapes.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { systems } from '../hands/systems.ts';
import { handInputs, sources } from '../hands/testing.ts';
import type { System, TickInputs, Vec3, WorldState } from './contract.ts';
import { checkCueTimes, cueTimesStart, timedCuesOf } from './cuetimes.ts';
import { quatOfYaw, turnedBy } from './geometry.ts';
import { lampAt, lampStep, LAMP_SLOT } from './lampstep.ts';
import { makeState, makeWorld, stepState, stillInputs } from './state.ts';
import type { SwarmState } from './swarm.ts';
import { allStates } from './table.ts';

const { seed } = sources.config;
const world = makeWorld(sources, systems);
const start = () => makeState(world, seed, 'crossing');
const slot = (s: WorldState) => s.slots[LAMP_SLOT] as SwarmState | undefined;
const read = (s: WorldState) => lampAt(world, s);
const high = (s: WorldState, up = true): TickInputs => {
  const [x, y, z] = s.walker.head.p;
  const input = handInputs(world, s, { other: { at: [x - .28, y - (up ? .1 : .82), z - .38], closed: true } });
  input.hands.other.q = quatOfYaw(63 - s.walker.rig.yawDeg);
  return input;
};
const fall = (at: number): System<null> => ({
  name: 'test drop', make: () => null,
  step(s, t) { if (t.tick === at) t.setBack('fell beside the steps'); return s; },
});

describe('the swarm follows the final lantern of the tick', () => {
  it('reserves its name but adds nothing to a bare world, empty hand, or lowered light', () => {
    const bare = makeWorld(sources, []);
    const made = makeState(bare, seed, 'crossing');
    expect(made.walker.table.tools.lantern).toBe('hand');
    expect(stepState(bare, made, stillInputs(bare)).state.slots).toEqual({});
    expect(() => makeWorld(sources, [{ ...fall(1), name: LAMP_SLOT }])).toThrow(/slot/);
    const found = makeState(world, seed, 'start');
    expect(slot(stepState(world, found, stillInputs(world)).state)).toBeUndefined();
    const s = start();
    expect(slot(s)).toBeUndefined();
    const low = stepState(world, s, high(s, false)).state;
    expect(handsOf(low).light?.up).toBe(false);
    expect(slot(low)).toBeUndefined();
    expect(read(low)).toBeUndefined();
  });

  it('uses room before unit, including the escape and a return into the log run', () => {
    const s = start();
    const rows = allStates(world.table);
    for (const [at, allowed] of [
      ['landing.dock', true], ['boardwalk.end', true], ['crossing.climb', true], ['gate.vines', true],
      ['causeway.flight', true], ['roots.curtains', true], ['heart.chamber', true], ['roots.backInLogRun', false],
      ['logrun.sill', false], ['sideroom.cell', false], ['flooded.foot', false], ['escape.farDoor', false],
      ['escape.stairTop', true], ['escape.hallDoor', false], ['escape.altar', true], ['escape.boat', true],
    ] as const) {
      expect(rows.some(r => r.id === at), at).toBe(true);
      const there = { ...s, walker: { ...s.walker, table: { ...s.walker.table, at } } };
      const next = stepState(world, there, high(there)).state;
      expect(handsOf(next).light?.up, at).toBe(true);
      expect(!!slot(next), at).toBe(allowed);
    }
  });

  it('rejects inconsistent final hands, missing pose, wrong table and a second holder', () => {
    const s = start();
    const next = stepState(world, s, high(s)).state;
    const h = handsOf(next);
    const row = allStates(world.table).find(r => r.id === next.walker.table.at)!;
    const tryHands = (hands: Partial<HandsSlot>) => lampStep(world, s,
      { ...next, slots: { ...next.slots, hands: { ...h, ...hands } } }, row, false);
    expect(tryHands({})?.gatheringTicks).toBe(1);
    expect(tryHands({ light: null })).toBeUndefined();
    expect(tryHands({ light: { ...h.light!, hand: 'main' } })).toBeUndefined();
    expect(tryHands({ light: { ...h.light!, at: [0, 0, 0] } })).toBeUndefined();
    expect(tryHands({ hands: { ...h.hands, main: { ...h.hands.main, holds: 'lantern' } } })).toBeUndefined();
    expect(tryHands({ things: { lantern: { ...h.things.lantern, pose: null } } })).toBeUndefined();
    expect(tryHands({ things: { lantern: { ...h.things.lantern, place: 'rides' } } })).toBeUndefined();
    const table = next.walker.table;
    expect(lampStep(world, s, { ...next, walker: { ...next.walker, table: {
      ...table, tools: { ...table.tools, lantern: 'rides' },
    } } }, row, false)).toBeUndefined();
  });

  it('raises late, follows the belt as it thins and takes the light back without a phantom tap', () => {
    let s = start();
    for (let i = 0; i < 270; i++) s = stepState(world, s, high(s, false)).state;
    expect(slot(s)).toBeUndefined();
    const lift = s.tick + 1;
    for (let i = 0; i < 180; i++) {
      const next = stepState(world, s, high(s));
      expect(next.events.some(e => e.kind === 'cue' && (e.cue === 'A08' || e.cue === 'L09'))).toBe(false);
      s = next.state;
      if (i === 90) {
        expect(read(s)!.bed.weight).toBeGreaterThan(0);
        expect(read(s)!.bed.weight).toBeLessThan(1);
      }
    }
    expect(read(s)!.bed.weight).toBe(1);
    console.log('lamp delayed lift', lift, 'full', s.tick);
    const belt = handsOf(s).rides.lantern;
    s = stepState(world, s, handInputs(world, s, { other: { at: belt } })).state;
    s = stepState(world, s, handInputs(world, s, { other: { at: belt, closed: false } })).state;
    expect(s.walker.table.tools.lantern).toBe('rides');
    const stowed = s.tick;
    for (let i = 0; i < 100; i++) {
      const next = stepState(world, s, handInputs(world, s, {}));
      s = next.state;
      expect(next.events.some(e => e.kind === 'cue' && (e.cue === 'A08' || e.cue === 'L09'))).toBe(false);
      if (i === 30) {
        expect(read(s)!.bed.p).toEqual(handsOf(s).things.lantern.pose!.p);
        expect(read(s)!.bed.weight).toBeGreaterThan(0);
        expect(read(s)!.bed.weight).toBeLessThan(1);
      }
    }
    expect(read(s)).toBeUndefined();
    s = stepState(world, s, handInputs(world, s, { other: { at: handsOf(s).rides.lantern, closed: true } })).state;
    expect(s.walker.table.tools.lantern).toBe('hand');
    s = stepState(world, s, high(s)).state;
    expect(slot(s)?.gatheringTicks).toBe(1);
    console.log('lamp stow', stowed, 'raised again', s.tick);
  });

  it('places exactly one cue at each physical tap, never at a reset; retains the gap through a fall and re-raise', () => {
    const w = makeWorld(sources, [...systems, fall(242)]);
    let s = makeState(w, seed, 'crossing');
    const timed = timedCuesOf(w);
    let seen = cueTimesStart(w, timed, s);
    const taps: number[] = [];
    for (let t = 1; t <= 3200; t++) {
      const input = high(s, t < 300 || t >= 410);
      const saved = t === 241 ? JSON.stringify(s) : '';
      const next = stepState(w, s, input);
      const checked = checkCueTimes(w, timed, seen, next.state, next.events);
      if (checked.faults.length) throw new Error(JSON.stringify(checked.faults));
      seen = checked.seen;
      const frame = lampAt(w, next.state);
      const hits = frame?.insects.filter(p => p.tapping) ?? [];
      const cues = next.events.filter(e => e.kind === 'cue' && e.cue === 'L09');
      if (next.events.some(e => e.kind === 'cue' && e.cue === 'A08') || cues.length !== hits.length) {
        throw new Error('bed dispatched or contact mismatch at ' + t);
      }
      if (t === 241) {
        expect(JSON.stringify(s)).toBe(saved);
        expect(stepState(w, s, input)).toStrictEqual(next);
        const again = structuredClone(next.state);
        expect(lampAt(w, again)).toStrictEqual(frame);
        expect(again).toStrictEqual(next.state);
        const resetWorld = makeWorld(sources, [...systems, fall(t)]);
        const cut = stepState(resetWorld, s, input);
        expect(cut.events.some(e => e.kind === 'setBack')).toBe(true);
        expect(cut.events.some(e => e.kind === 'cue' && e.cue === 'L09')).toBe(false);
        expect(lampAt(resetWorld, cut.state)).toBeUndefined();
      }
      s = next.state;
      if (hits.length) {
        expect(hits).toHaveLength(1);
        const pose = handsOf(s).things.lantern.pose!;
        const delta = turnedBy([0, -.045, .0396], pose.q);
        const point = pose.p.map((v, i) => v + delta[i]) as Vec3;
        expect(hits[0].point).toEqual(point);
        expect(cues[0]).toMatchObject({ p: point });
        expect(frame!.bed).toEqual({ cue: 'A08', p: pose.p, weight: 1 });
        expect(frame!.bed.p).not.toBe(pose.p);
        console.log('lamp contact', seed, s.tick, s.walker.table.at, 'pose', pose, 'L09', point);
        taps.push(t);
      }
      if (t === 242) {
        expect(next.events.some(e => e.kind === 'setBack')).toBe(true);
        expect(s.walker.table.at).toBe('boardwalk.end');
        expect(frame).toBeUndefined();
        expect(slot(s)?.lastTap).toBe(241);
      }
    }
    expect(taps).toHaveLength(2);
    expect(taps[0]).toBe(241);
    expect(taps[1] - taps[0]).toBeGreaterThanOrEqual(1800);
    console.log('lamp taps', taps, 'gap', taps[1] - taps[0], 'setback 242, low 300..409');
  });
});
