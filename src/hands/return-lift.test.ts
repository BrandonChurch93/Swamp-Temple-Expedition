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
])('lifts once on tick $at after $distance pushes each way', ({ distance, at, staggered }) => {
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
  ticks(distance, 1, 0, 0, false, false);
  const stage = distance ? 'causeway.flight' : 'crossing.shallows';
  expect(state.walker.table.at).toBe(stage);
  const take = { verb: 'take', thing: 'disc' };
  const tableOnly = () => {
    const walker = state.walker.table;
    expect(step(world.table, walker, take)).toEqual({ ok: false, why: 'no such act here', walker, events: [] });
  };
  if (distance) tableOnly();
  ticks(distance, -1, 0, 0, false, false);
  expect(state.walker.table.tools).toMatchObject({ disc: 'found', machete: 'rides', lantern: 'rides' });
  expect(state.walker.table.at).toBe(stage);
  if (distance) tableOnly();

  // Direct and both return distances: four open crouched ticks, then squeeze both.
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
  expect(events.filter(e => e.kind === 'cue' && e.cue === 'P11')).toHaveLength(1);
  expect(events.filter(e => e.kind === 'refused' || e.kind === 'setBack')).toEqual([]);
}, SLOW_TEST_MS);
