// Full scene and hand systems. Each case walks down independently; no injected table acts
// or assigned state. These are tick inputs, not evidence of a live desktop or headset visit.
import { expect, it } from 'vitest';
import { handResting, turnOf, type HandRestingKeys } from '../capture/hand-rest.ts';
import type { Pose, TickEvent } from '../walk/contract.ts';
import { makeState, makeWorld, stepState } from '../walk/state.ts';
import { actsFrom, step } from '../walk/step.ts';
import { gatherSystems } from '../walk/systems.ts';
import { SLOW_TEST_MS } from '../walk/testworld.ts';
import { buildOf, HAND_NAMES } from './numbers.ts';
import { gapToThing } from './places.ts';
import { handsOf } from './shapes.ts';
import { handsHolding } from './slot.ts';
import { sources } from './testing.ts';

it.each([
  { distance: 0, at: 1661, staggered: false },
  { distance: 70, at: 1801, staggered: false },
  { distance: 190, at: 2041, staggered: false },
  { distance: 70, at: 1804, staggered: true },
  { distance: 'vines', at: 2389, staggered: false },
])('first lifts on tick $at after the $distance approach', ({ distance, at, staggered }) => {
  const world = makeWorld(sources, gatherSystems());
  const { config } = sources;
  const engine = config.engine as typeof config.engine & HandRestingKeys & { desktopLoweredHeadM: number };
  let state = makeState(world, config.seed, 'setback.boardwalk.end');
  let pitch = 0;
  const events: TickEvent[] = [];
  function ticks(count: number, forward = 0, right = 0, tilt = 0, low = false, main = true, other = main) {
    for (let i = 0; i < count; i++) {
      pitch += tilt * config.walk.turn.smoothDegreesPerSecond / config.clock.tickHz;
      const head: Pose = { p: [0, low ? engine.desktopLoweredHeadM : config.walk.eyeHeightM, 0], q: turnOf(0, pitch) };
      const next = stepState(world, state, {
        head, hands: { main: handResting('main', head, engine), other: handResting('other', head, engine) },
        turnDeg: 0, move: { forward, right, run: forward !== 0 || right !== 0 }, grip: { main, other },
      });
      events.push(...next.events);
      state = next.state;
    }
  }

  // Descend, wade, look down and stow both tools, look up, then crouch on the approach.
  ticks(10, 0, 1); ticks(20, 1); ticks(6, 0, -1); ticks(1320, 1); ticks(97, 0, 1);
  ticks(56, 0, 0, -1); ticks(1, 0, 0, 0, false, false); ticks(56, 0, 0, 1, false, false);
  ticks(90, 1, 0, 0, true, false);
  expect(state.walker.table.at).toBe('crossing.shallows');
  if (typeof distance === 'number') ticks(distance, 1, 0, 0, false, false);
  else {
    ticks(111, 0, -1, 0, false, false);
    ticks(270, 1, 0, 0, false, false);
    expect(state.walker.waterYM).toBeNull();
  }
  const stage = distance === 'vines' ? 'causeway.vines' : distance ? 'causeway.flight' : 'crossing.shallows';
  expect(state.walker.table.at).toBe(stage);
  const take = { verb: 'take', thing: 'disc' };
  const tableOnly = () => {
    const walker = state.walker.table;
    expect(step(world.table, walker, take)).toEqual({ ok: false, why: 'no such act here', walker, events: [] });
  };
  if (distance) tableOnly();
  if (typeof distance === 'number') ticks(distance, -1, 0, 0, false, false);
  else {
    ticks(236, -1, 0, 0, false, false);
    ticks(111, 0, 1, 0, false, false);
  }
  expect(state.walker.table.tools).toMatchObject({ disc: 'found', machete: 'rides', lantern: 'rides' });
  expect(state.walker.table.at).toBe(stage);
  if (distance) tableOnly();

  // Direct and all three returns: four open crouched ticks, then squeeze both.
  // Separately squeeze too high, lower held grips, open, then close main alone.
  const start = events.length;
  if (staggered) {
    ticks(1); ticks(4, 0, 0, 0, true);
    ticks(1, 0, 0, 0, true, false); ticks(1, 0, 0, 0, true, true, false);
  } else ticks(4, 0, 0, 0, true, false);
  expect(state.tick).toBe(at - 1);
  expect(state.walker.grip).toEqual({ main: staggered, other: false });
  expect(state.walker.waterYM).not.toBeNull();
  const feet = [...state.walker.feet];
  const slot = handsOf(state);
  expect(state.walker.table.tools.disc).toBe('found');
  expect(slot.things.disc.place).toBe('found');
  const disc = world.table.tools.find(t => t.id === 'disc')!;
  for (const hand of HAND_NAMES) {
    expect(slot.hands[hand].holds).toBeNull();
    const gap = gapToThing(world, disc, slot.things.disc.pose!, slot.hands[hand].pose.p);
    expect(gap).toBeLessThanOrEqual(buildOf(world).reachM);
  }
  const edge = events.length;
  ticks(1, 0, 0, 0, true);
  expect(state.tick).toBe(at);
  expect(state.walker.table.at).toBe(stage);
  const palm = state.walker.hands[staggered ? 'other' : 'main'].p;
  const lift = actsFrom(world.table, 'crossing.shallows').find(r => r.gives === 'disc')!;
  expect(events.slice(edge)).toEqual([
    { kind: 'table', act: lift.id, event: { kind: 'tool', tool: 'disc', place: 'hand', how: 'taken' } },
    { kind: 'table', act: lift.id, event: { kind: 'mechanism', id: 'Stone disc, socket and round door', area: '2a' } },
    { kind: 'cue', cue: 'P11', from: lift.id, p: palm },
  ]);
  expect(handsHolding(handsOf(state), 'disc')).toEqual(['main', 'other']);
  ticks(7, 0, 0, 0, true); ticks(12);
  expect(state.walker.feet).toEqual(feet);
  expect(state.walker.table.at).toBe(stage);
  expect(state.walker.table.tools.disc).toBe('hand');
  expect(handsHolding(handsOf(state), 'disc')).toEqual(['main', 'other']);
  expect(handsOf(state).things.disc.loose).toBe(false);
  expect(events.slice(start).filter(e => e.kind === 'table')).toHaveLength(2);

  if (distance === 70 && !staggered) {
    // Carry it until the vines stop the walker. Neither a palm inside the
    // wall nor a held button on the way back can recover a dropped disc.
    ticks(111, 0, -1); ticks(270, 1);
    expect(state.walker.table.at).toBe('causeway.vines');
    expect(state.walker.feet[2]).toBeCloseTo(16.803125, 6);
    const drop = events.length;
    ticks(1, 0, 0, 0, false, false);
    expect(state.tick).toBe(2202);
    let lying = handsOf(state).things.disc.pose!;
    expect(lying.p[0]).toBeCloseTo(state.walker.feet[0], 6);
    expect(lying.p[1]).toBeCloseTo(0.05, 6);
    expect(lying.p[2]).toBeCloseTo(16.800001, 6);
    const down = () => {
      expect(state.walker.table.tools.disc).toBe('down');
      expect(handsOf(state).things.disc.pose).toEqual(lying);
      for (const h of HAND_NAMES) expect(handsOf(state).hands[h].holds).toBeNull();
    };
    const reachable = () => {
      for (const h of HAND_NAMES) {
        const p = state.walker.hands[h].p;
        expect(gapToThing(world, disc, lying, p)).toBeLessThanOrEqual(buildOf(world).reachM);
      }
    };
    down();
    ticks(4, 0, 0, 0, true, false); ticks(4, 0, 0, 0, true); ticks(8);
    down();
    ticks(4, -1, 0, 0, false, false); ticks(4, 0, 0, 0, true, false);
    reachable();
    for (const h of HAND_NAMES) expect(state.walker.hands[h].p[2]).toBeLessThan(16.6);
    ticks(4, 0, 0, 0, true);
    down();
    ticks(8, -1, 0, 0, true);
    reachable();
    for (const h of HAND_NAMES) expect(state.walker.hands[h].p[2]).toBeGreaterThan(16.8);
    down();
    ticks(2, 0, 0, 0, true, false); ticks(1, 0, 0, 0, true);
    expect(state.tick).toBe(2241);
    expect(handsHolding(handsOf(state), 'disc')).toEqual(['main', 'other']);
    ticks(3, 0, 0, 0, true); ticks(8);
    expect(state.walker.table.tools.disc).toBe('hand');
    expect(events.slice(drop).filter(e => e.kind === 'table')).toEqual([
      { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'down', how: 'set down' } },
      { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'hand', how: 'picked up' } },
    ]);

    // The palm alone would clip the kerb in the first pair. In the second
    // even the feet are less than a disc radius from the inside edge.
    for (const [side, move, inward, again] of [
      [1, 16, 0, 2297], [-1, 32, 0, 2369], [-1, 8, 4, 2421], [1, 44, 4, 2509],
    ]) {
      ticks(12, 1); ticks(move, 0, side);
      const beforeDrop = events.length;
      const release = side === 1 ? 'main' : 'other';
      const keepMain = release === 'other';
      ticks(1, 0, 0, 0, false, keepMain, !keepMain);
      expect(side * state.walker.hands[release].p[0] + 0.2).toBeGreaterThan(1.1);
      lying = handsOf(state).things.disc.pose!;
      down();
      expect(lying.p[0]).toBeCloseTo(inward ? side * 0.899999 : state.walker.feet[0], 6);
      expect(Math.abs(lying.p[0]) + 0.2).toBeLessThan(1.1);
      expect(lying.p[1]).toBeCloseTo(0.05, 6);
      expect(lying.p[2]).toBeCloseTo(inward ? state.walker.feet[2] : 16.800001, 6);
      ticks(inward, 0, -side, 0, false, keepMain, !keepMain);
      ticks(10, -1, 0, 0, true, keepMain, !keepMain);
      reachable();
      // The two palms are outside, but the midpoint would put the rim inside.
      for (const h of HAND_NAMES) {
        expect(state.walker.hands[h].p[2]).toBeGreaterThan(16.6);
        expect(state.walker.hands[h].p[2]).toBeLessThan(16.8);
      }
      ticks(1, 0, 0, 0, true); down();
      ticks(2, -1, 0, 0, true); down(); reachable();
      ticks(2, 0, 0, 0, true, keepMain, !keepMain);
      ticks(1, 0, 0, 0, true);
      expect(state.tick).toBe(again);
      expect(handsHolding(handsOf(state), 'disc')).toEqual(['main', 'other']);
      ticks(3, 0, 0, 0, true); ticks(8);
      expect(events.slice(beforeDrop).filter(e => e.kind === 'table')).toEqual([
        { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'down', how: 'set down' } },
        { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'hand', how: 'picked up' } },
      ]);
    }

    // Away from the wall a normal drop remains under the opening hand.
    ticks(20, 0, -1); ticks(1, 0, 0, 0, false, false);
    lying = handsOf(state).things.disc.pose!;
    down();
    expect(lying.p[0]).toBeCloseTo(state.walker.hands.main.p[0], 6);
    expect(lying.p[2]).toBeCloseTo(state.walker.hands.main.p[2], 6);
    ticks(5, 0, 1, 0, false, false); ticks(4, 0, 0, 0, true, false);
    reachable(); ticks(1, 0, 0, 0, true);
    expect(state.tick).toBe(2551);
    expect(handsHolding(handsOf(state), 'disc')).toEqual(['main', 'other']);
  }
  if (distance === 'vines' || (distance === 70 && !staggered)) {
    expect(state.walker.table.at).toBe('causeway.vines');
    expect(state.slots.causeway).toMatchObject({ vines: { cut: false, swings: 0 } });
    for (const cue of ['C07', 'C08']) expect(events.filter(e => e.kind === 'cue' && e.cue === cue)).toHaveLength(1);
  }
  expect(events.filter(e => e.kind === 'cue' && e.cue === 'P11')).toHaveLength(1);
  expect(events.filter(e => e.kind === 'refused' || e.kind === 'setBack')).toEqual([]);
}, SLOW_TEST_MS);
