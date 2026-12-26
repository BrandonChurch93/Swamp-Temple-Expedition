// Full scene and hand systems. Each case walks down independently; no injected table acts
// or assigned state. These are tick inputs, not evidence of a live desktop or headset visit.
import { expect, it } from 'vitest';
import { DesktopDevice, keyTurnPerTick } from '../capture/desktop.ts';
import { gateApproach } from '../capture/gate-approach.ts';
import { handResting, turnOf, type HandRestKeys, type HandRestingKeys } from '../capture/hand-rest.ts';
import { thingOf } from '../scenes/area.ts';
import { discSize, UNIT } from '../scenes/gate/system.ts';
import type { Pose, TickEvent } from '../walk/contract.ts';
import { inside } from '../walk/geometry.ts';
import { makeState, makeWorld, stepState } from '../walk/state.ts';
import { actsFrom, step } from '../walk/step.ts';
import { gatherSystems } from '../walk/systems.ts';
import { SLOW_TEST_MS } from '../walk/testworld.ts';
import { buildOf, HAND_NAMES } from './numbers.ts';
import { gapToThing } from './places.ts';
import { handsOf } from './shapes.ts';
import { handsHolding } from './slot.ts';
import { stoneIn } from './stones.ts';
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
      // Fork both releases from the same grip, clear of the vines. Only the
      // outboard palm would put the rim inside the kerb. Keep the walk intact.
      for (const outboard of [true, false]) {
        let branch = state;
        const log: TickEvent[] = [];
        const sample = (low: boolean, main: boolean, other: boolean) => {
          const head: Pose = { p: [0, low ? engine.desktopLoweredHeadM : config.walk.eyeHeightM, 0], q: turnOf(0, pitch) };
          const next = stepState(world, branch, {
            head, hands: { main: handResting('main', head, engine), other: handResting('other', head, engine) },
            turnDeg: 0, move: { forward: 0, right: 0, run: false }, grip: { main, other },
          });
          branch = next.state;
          log.push(...next.events);
        };
        for (let i = 0; i < 8; i++) sample(i < 3, true, true);
        const held = handsOf(branch).things.disc.pose!.p;
        const opening = outboard ? release : release === 'main' ? 'other' : 'main';
        sample(false, opening !== 'main', opening !== 'other');
        expect(branch.tick).toBe(again + 9);
        expect(branch.walker.table.at).toBe('causeway.vines');
        expect(branch.walker.waterYM).toBeNull();
        const palm = branch.walker.hands[opening].p;
        expect(palm[2] - 0.2).toBeGreaterThan(16.6);
        expect(side * palm[0] + 0.2 > 1.1).toBe(outboard);
        expect(branch.walker.table.tools.disc).toBe('down');
        const dropped = handsOf(branch);
        expect(dropped.things.disc.lastHand).toBe(opening);
        for (const h of HAND_NAMES) expect(dropped.hands[h].holds).toBeNull();
        const rest = dropped.things.disc.pose!;
        const target = outboard ? held : palm;
        expect(rest.p[0]).toBeCloseTo(target[0], 6);
        expect(rest.p[1]).toBeCloseTo(0.05, 6);
        expect(rest.p[2]).toBeCloseTo(target[2], 6);
        expect(Math.abs(rest.p[0]) + 0.2).toBeLessThan(1.1);
        const changes = () => log.filter(e => e.kind === 'table' || e.kind === 'refused' || e.kind === 'setBack');
        expect(changes()).toEqual([
          { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'down', how: 'set down' } },
        ]);
        if (!outboard) continue;
        for (let i = 0; i < 4; i++) sample(true, false, false);
        expect(branch.walker.table.tools.disc).toBe('down');
        expect(handsOf(branch).things.disc.pose).toEqual(rest);
        for (const h of HAND_NAMES) {
          expect(gapToThing(world, disc, rest, branch.walker.hands[h].p)).toBeLessThanOrEqual(buildOf(world).reachM);
        }
        sample(true, true, true);
        expect(handsHolding(handsOf(branch), 'disc')).toEqual(['main', 'other']);
        expect(changes()).toEqual([
          { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'down', how: 'set down' } },
          { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'hand', how: 'picked up' } },
        ]);
      }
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

// Pass the submerged disc with both tools in hand. Come back after the first
// cut, after reaching the next curtain, or after cutting both. Only the last
// route has its own return rows. Never set an action, position, grip or stage.
it.each([
  { turnAt: 'causeway.open', returned: 'causeway.open', liftAt: 2503, first: null },
  { turnAt: 'gate.vines', returned: 'gate.vines', liftAt: 3247, first: null },
  { turnAt: 'gate.socket', returned: 'gate.backShallows', liftAt: 3402, first: null },
  { turnAt: 'causeway.open', returned: 'causeway.open', liftAt: 2506, first: 'KeyF' },
  { turnAt: 'gate.vines', returned: 'gate.vines', liftAt: 3250, first: 'KeyG' },
  { turnAt: 'gate.socket', returned: 'gate.backShallows', liftAt: 3405, first: 'KeyF' },
])('keeps the cuts and lifts just once on returning from $turnAt at tick $liftAt', ({ turnAt, returned, liftAt, first }) => {
  const world = makeWorld(sources, gatherSystems());
  const { config } = sources;
  const engine = config.engine as typeof config.engine & HandRestKeys & HandRestingKeys & {
    desktopMouseDegreesPerPixel: number; desktopPitchLimitDegrees: number;
    desktopLoweredHeadM: number; desktopHandFarM: number; desktopHandWheelStepM: number;
  };
  const makeDevice = () => new DesktopDevice({
    eyeHeightM: config.walk.eyeHeightM,
    keyTurnDegreesPerTick: keyTurnPerTick(config.walk.turn.smoothDegreesPerSecond, config.clock.tickHz),
    mouseDegreesPerPixel: engine.desktopMouseDegreesPerPixel, pitchLimitDegrees: engine.desktopPitchLimitDegrees,
    loweredHeadM: engine.desktopLoweredHeadM, handSideM: engine.desktopHandSideM,
    handDownM: engine.desktopHandDownM, handNearM: engine.desktopHandNearM,
    handFarM: engine.desktopHandFarM, handWheelStepM: engine.desktopHandWheelStepM,
    handRestDownM: engine.desktopHandRestDownM, handRestNearM: engine.desktopHandRestNearM,
  });
  const device = makeDevice();
  let state = makeState(world, config.seed, 'setback.boardwalk.end');
  const events: TickEvent[] = [];
  let held: string[] = [];
  function tap(key: string) {
    device.key(key, true);
    device.key(key, false);
  }
  function keys(n: number, down: string[] = [], squeeze = false) {
    for (const k of held) if (!down.includes(k)) device.key(k, false);
    for (const k of down) if (!held.includes(k)) device.key(k, true);
    held = down;
    if (squeeze) for (const k of ['KeyF', 'KeyG']) tap(k);
    for (let i = 0; i < n; i++) {
      const next = stepState(world, state, device.take());
      state = next.state;
      events.push(...next.events);
      if (first && state.tick > liftAt) {
        expect(handsHolding(handsOf(state), 'disc')).toEqual(['main', 'other']);
      }
    }
  }
  function cut() {
    keys(6); keys(4, ['KeyE']);
    for (const [i, sweep] of ['KeyJ', 'KeyL', 'KeyJ', 'KeyL'].entries()) {
      if (i > 0) keys(7, ['KeyE']);
      keys(10, ['KeyE', sweep]);
    }
    keys(7); keys(72, ['KeyR']); keys(5);
  }
  const run = (n: number, key: string) => keys(n, ['ShiftLeft', key]);
  keys(10, ['ShiftLeft', 'KeyD'], true);
  run(20, 'KeyW'); run(6, 'KeyA'); run(1320, 'KeyW'); run(97, 'KeyD');
  keys(90, ['KeyC', 'ShiftLeft', 'KeyW']);
  expect(state.walker.table.tools).toMatchObject({ machete: 'hand', lantern: 'hand', disc: 'found' });
  run(111, 'KeyA'); run(234, 'KeyW');
  expect(state.walker.table.at).toBe('causeway.vines');
  cut();
  expect(state.walker.table.at).toBe('causeway.open');
  const atGate = turnAt !== 'causeway.open';
  const bothCut = turnAt === 'gate.socket';
  if (atGate) {
    run(372, 'KeyW');
    expect(state.walker.table.at).toBe('gate.vines');
    if (bothCut) cut();
  }
  expect(state.walker.table.at).toBe(turnAt);
  // Fork only the first return. The cut ends level with hands reset and both
  // toggles closed. Match those toggles by key presses on each fresh device.
  if (!atGate && !first) {
    const disc = world.table.tools.find(t => t.id === 'disc')!;
    const lift = actsFrom(world.table, 'crossing.shallows').find(r => r.gives === 'disc')!;
    expect(state.walker.grip).toEqual({ main: true, other: true });
    for (const [occupied, tool, keep, release] of [
      ['main', 'machete', 'KeyF', 'KeyG'],
      ['other', 'lantern', 'KeyG', 'KeyF'],
    ] as const) {
      let branch = state;
      const input = makeDevice();
      const log: TickEvent[] = [];
      function advance(n: number, down: string[] = []) {
        for (const key of down) input.key(key, true);
        for (let i = 0; i < n; i++) {
          const next = stepState(world, branch, input.take());
          branch = next.state;
          log.push(...next.events);
        }
        for (const key of down) input.key(key, false);
      }
      const discEvents = () => log.filter(e => e.kind === 'table' && e.event.kind === 'tool' && e.event.tool === 'disc');
      const cues = () => log.filter(e => e.kind === 'cue' && e.cue === 'P11');
      function wetReturn() {
        expect(branch.walker.waterYM).not.toBeNull();
        expect(branch.walker.table.at).toBe('causeway.open');
        expect(branch.slots.causeway).toMatchObject({ vines: { cut: true, swings: 4 } });
        expect(branch.slots.gate).toMatchObject({ vines: { cut: false, swings: 0 } });
      }
      function waiting(closed: boolean, carrying: boolean) {
        wetReturn();
        const slot = handsOf(branch);
        expect(branch.walker.table.tools).toMatchObject({
          machete: carrying && occupied === 'main' ? 'hand' : 'rides',
          lantern: carrying && occupied === 'other' ? 'hand' : 'rides',
          disc: 'found',
        });
        expect(slot.things.disc.place).toBe('found');
        expect(slot.journal).toBeFalsy();
        for (const h of HAND_NAMES) {
          expect(branch.walker.grip[h]).toBe(h === occupied ? carrying : closed);
          expect(slot.hands[h].holds).toBe(carrying && h === occupied ? tool : null);
          expect(stoneIn(slot.stones, h)).toBeFalsy();
          expect(gapToThing(world, disc, slot.things.disc.pose!, slot.hands[h].pose.p)).toBeLessThanOrEqual(buildOf(world).reachM);
        }
        expect(discEvents()).toEqual([]);
        expect(cues()).toEqual([]);
      }

      advance(56, ['KeyK', 'KeyF', 'KeyG']);
      advance(1, [release]);
      expect(handsHolding(handsOf(branch), tool)).toEqual([occupied]);
      advance(56, ['KeyI']);
      advance(231, ['ShiftLeft', 'KeyS']); advance(111, ['ShiftLeft', 'KeyD']);
      advance(4, ['KeyC']);
      expect(branch.tick).toBe(2502);
      waiting(false, true);
      advance(1, ['KeyC', release]); // Close the empty palm while the other still carries its tool.
      waiting(true, true);
      advance(3, ['KeyC']);
      waiting(true, true);

      // Keep the empty palm closed. Stow standing, then lower both palms
      // back into range before giving the newly empty palm a fresh edge.
      advance(56, ['KeyK']); advance(1, [keep]);
      expect(branch.walker.table.tools).toMatchObject({ machete: 'rides', lantern: 'rides', disc: 'found' });
      advance(56, ['KeyI']); advance(4, ['KeyC']);
      waiting(true, false);
      const edge = log.length;
      advance(1, ['KeyC', keep]);
      expect(branch.tick).toBe(2624);
      const taken = { kind: 'table', act: lift.id, event: { kind: 'tool', tool: 'disc', place: 'hand', how: 'taken' } };
      const cue = expect.objectContaining({ kind: 'cue', cue: 'P11', from: lift.id });
      expect(log.slice(edge)).toContainEqual(taken);
      expect(log.slice(edge)).toContainEqual(cue);
      for (let i = 0; i <= 16; i++) {
        if (i) advance(1, i <= 7 ? ['KeyC'] : []);
        expect(branch.walker.grip).toEqual({ main: true, other: true });
        expect(handsHolding(handsOf(branch), 'disc')).toEqual(['main', 'other']);
      }
      wetReturn();
      expect(branch.walker.table.tools).toMatchObject({ machete: 'rides', lantern: 'rides', disc: 'hand' });
      expect(discEvents()).toEqual([taken]);
      expect(cues()).toEqual([cue]);
      expect(log.filter(e => e.kind === 'refused' || e.kind === 'setBack' ||
        (e.kind === 'table' && e.event.kind === 'moved'))).toEqual([]);
    }
  }
  const turn = events.length;
  keys(56, ['KeyK']); keys(1, [], true); keys(56, ['KeyI']);
  expect(state.walker.table.tools).toMatchObject({ machete: 'rides', lantern: 'rides', disc: 'found' });
  run(atGate ? 603 : 231, 'KeyS'); run(111, 'KeyD');
  keys(4, ['KeyC']);
  expect(state.tick).toBe(liftAt - (first ? 4 : 1));
  expect(state.walker.table.at).toBe(returned);
  const wayBack = events.slice(turn).flatMap(e => e.kind === 'table' && e.event.kind === 'moved' ? [e.event.to] : []);
  expect(wayBack).toEqual(bothCut ? ['gate.backCauseway', 'gate.backFlight', 'gate.backShallows'] : []);
  expect(state.walker.waterYM).not.toBeNull();
  const [x, , z] = state.walker.feet;
  expect(world.ground.places.some(p => (p.state === 'crossing.shallows' || p.state === 'causeway.flight') &&
    inside(p.shape, x, z))).toBe(true);
  expect(state.walker.grip).toEqual({ main: false, other: false });
  expect(state.walker.table.tools.disc).toBe('found');
  const disc = world.table.tools.find(t => t.id === 'disc')!;
  const free = handsOf(state);
  expect(free.things.disc.place).toBe('found');
  expect(free.journal).toBeFalsy();
  const pose = free.things.disc.pose!;
  for (const h of HAND_NAMES) {
    expect(free.hands[h].holds).toBeNull();
    expect(stoneIn(free.stones, h)).toBeFalsy();
    expect(gapToThing(world, disc, pose, state.walker.hands[h].p)).toBeLessThanOrEqual(buildOf(world).reachM);
  }
  // The two extra cases are physical grips, not new table actions.
  if (!bothCut) expect(step(world.table, state.walker.table, { verb: 'take', thing: 'disc' }).ok).toBe(false);
  const lift = actsFrom(world.table, bothCut ? 'gate.backShallows' : 'crossing.shallows').find(r => r.gives === 'disc')!;
  const edge = events.length;
  if (first) {
    tap(first);
    for (let i = 0; i < 3; i++) {
      keys(1, ['KeyC']);
      expect(state.walker.grip.main).not.toBe(state.walker.grip.other);
      for (const h of HAND_NAMES) expect(handsOf(state).hands[h].holds).toBeNull();
      expect(state.walker.table.tools.disc).toBe('found');
      expect(events).toHaveLength(edge);
    }
    expect(state.tick).toBe(liftAt - 1);
    tap(first === 'KeyF' ? 'KeyG' : 'KeyF');
  }
  keys(1, ['KeyC'], !first);
  expect(state.tick).toBe(liftAt);
  expect(handsHolding(handsOf(state), 'disc')).toEqual(['main', 'other']);
  const taken = {
    kind: 'table', act: lift.id, event: { kind: 'tool', tool: 'disc', place: 'hand', how: 'taken' },
  };
  expect(events.slice(edge)).toContainEqual(taken);
  expect(events.slice(edge)).toContainEqual(expect.objectContaining({ kind: 'cue', cue: 'P11', from: lift.id }));
  keys(first ? 4 : 7, ['KeyC']); keys(9);
  expect(state.tick).toBe(liftAt + (first ? 13 : 16));
  expect(handsHolding(handsOf(state), 'disc')).toEqual(['main', 'other']);
  expect(state.walker.table.at).toBe(returned);
  if (first) {
    run(111, 'KeyA'); run(592, 'KeyW');
    if (!bothCut) {
      // Fork at liftAt + 716, before the first limited step. Keep the raw run below.
      let branch = state;
      const input = makeDevice();
      const log: TickEvent[] = [];
      const vines = thingOf(world.sources, UNIT, 'cut');
      const face = vines.centre[2] + vines.size![2] / 2;
      const palm = Math.hypot(...buildOf(world).handSizeM) / 2;
      const { acrossM, thickM } = discSize(world.sources);
      const rim = Math.hypot(acrossM, thickM) / 2;
      const opening = first === 'KeyF' ? 'main' : 'other';
      const sample = (phase: 'held' | 'open' | 'miss', ...down: string[]) => {
        for (const k of down) input.key(k, true);
        const raw = input.take();
        for (const k of down) input.key(k, false);
        const mapped = gateApproach(world, branch, raw);
        const next = stepState(world, branch, mapped);
        branch = next.state;
        log.push(...next.events);
        if (phase !== 'held' || mapped.move.forward < raw.move.forward) expect(branch.walker.table.at).toBe('gate.vines');
        expect(branch.slots.causeway).toMatchObject({ vines: { cut: true, swings: 4 } });
        expect(branch.slots.gate).toMatchObject({ vines: { cut: false, swings: 0 } });
        const slot = handsOf(branch);
        expect(branch.walker.table.tools.disc).toBe(phase === 'held' ? 'hand' : 'down');
        expect(handsHolding(slot, 'disc')).toEqual(phase === 'held' ? ['main', 'other'] : []);
        for (const h of HAND_NAMES) {
          expect(branch.walker.grip[h]).toBe(h !== opening || phase !== 'open');
          expect(branch.walker.hands[h].p[2] - palm).toBeGreaterThanOrEqual(face - 1e-9);
        }
        expect(slot.things.disc.pose!.p[2] - rim).toBeGreaterThanOrEqual(face - 1e-9);
        return mapped.move.forward;
      };
      const push = (...down: string[]) => sample('held', 'ShiftLeft', 'KeyW', ...down);
      expect(push('KeyF', 'KeyG')).toBe(1);
      for (let i = 0; i < 6; i++) push();
      const stop = branch.walker.feet[2];
      expect(stop).toBeLessThan(state.walker.feet[2]);
      expect(push()).toBeCloseTo(0, 8);
      expect(branch.walker.feet[2]).toBeCloseTo(stop, 8);
      // From the same stop, set it down, cut through and fit it without turning.
      {
        let play = branch;
        const pad = makeDevice();
        let pressed: string[] = [];
        let down = false;
        const toggle = (...codes: string[]) => {
          for (const k of codes) { pad.key(k, true); pad.key(k, false); }
        };
        const span = (n: number, ...codes: string[]) => {
          for (const k of pressed) if (!codes.includes(k)) pad.key(k, false);
          for (const k of codes) if (!pressed.includes(k)) pad.key(k, true);
          pressed = codes;
          let forward = 0;
          for (let i = 0; i < n; i++) {
            const mapped = gateApproach(world, play, pad.take());
            forward = mapped.move.forward;
            const next = stepState(world, play, mapped);
            play = next.state;
            expect(next.events.filter(e => e.kind === 'refused' || e.kind === 'setBack' ||
              (e.kind === 'cue' && e.cue === 'P11'))).toEqual([]);
            if (down) expect(play.walker.table.tools.disc).toBe('down');
          }
          return forward;
        };
        const strokes = (swings: number) => {
          expect(play.slots.gate).toMatchObject({ vines: { cut: swings === 4, swings } });
          expect(play.walker.table.at).toBe(swings === 4 ? 'gate.socket' : 'gate.vines');
        };
        toggle('KeyF', 'KeyG'); span(1);
        expect(handsHolding(handsOf(play), 'disc')).toEqual(['main', 'other']);
        toggle('KeyF', 'KeyG'); down = true; span(1);
        span(56, 'KeyK'); toggle('KeyF'); span(1);
        expect(play.walker.table.tools.machete).toBe('hand');
        span(56, 'KeyI'); span(6); span(4, 'KeyE');
        for (const [i, sweep] of ['KeyJ', 'KeyL', 'KeyJ', 'KeyL'].entries()) {
          if (i) span(7, 'KeyE');
          strokes(i);
          span(10, 'KeyE', sweep);
          strokes(i + 1);
        }
        span(7); span(72, 'KeyR'); span(5);
        span(56, 'KeyK'); toggle('KeyF'); span(1);
        expect(play.walker.table.tools.machete).toBe('rides');
        span(48, 'KeyI'); span(4, 'KeyC');
        down = false; toggle('KeyF', 'KeyG'); span(1, 'KeyC');
        expect(handsHolding(handsOf(play), 'disc')).toEqual(['main', 'other']);
        span(8, 'KeyI');
        let forward = span(1, 'KeyW');
        expect(forward).toBeGreaterThan(0);
        for (let i = 0; i < 360 && forward > 1e-8; i++) forward = span(1, 'KeyW');
        expect(forward).toBeCloseTo(0, 7);
        expect(play.walker.feet[2]).toBeLessThan(stop);
        expect(handsHolding(handsOf(play), 'disc')).toEqual(['main', 'other']);
        strokes(4);
        toggle('KeyF', 'KeyG'); span(1);
        expect(play.walker.table.at).toBe('gate.fitted');
        expect(play.slots.gate).toMatchObject({ disc: 'fitted', vines: { cut: true, swings: 4 } });
        expect(play.slots.causeway).toMatchObject({ vines: { cut: true, swings: 4 } });
      }
      sample('open', first);
      sample('open', 'KeyC');
      sample('miss', 'KeyC', first); // Coming into reach while closed cannot lift it.
      for (let i = 0; i < 8; i++) sample('miss', 'KeyC', 'KeyK');
      sample('open', 'KeyC', first);
      sample('held', 'KeyC', first);
      push(); // Stand and try to advance on the very next tick.
      for (let i = 0; i < 8; i++) push();
      expect(push()).toBeCloseTo(0, 8);
      expect(log.filter(e => e.kind === 'table' || e.kind === 'refused' || e.kind === 'setBack' ||
        (e.kind === 'cue' && e.cue === 'P11'))).toEqual([
        { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'down', how: 'set down' } },
        { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'hand', how: 'picked up' } },
      ]);
    }
    run(48, 'KeyW'); keys(8);
    expect(state.tick).toBe(liftAt + 772);
    expect(state.walker.table.at).toBe(bothCut ? 'gate.socket' : 'gate.vines');
  }
  expect(events.filter(e => e.kind === 'table' && e.event.kind === 'tool' && e.event.tool === 'disc')).toEqual([taken]);
  expect(state.walker.table.tools).toMatchObject({ machete: 'rides', lantern: 'rides', disc: 'hand' });
  expect(state.slots.causeway).toMatchObject({ vines: { cut: true, swings: 4 } });
  expect(state.slots.gate).toMatchObject({ vines: { cut: bothCut, swings: bothCut ? 4 : 0 } });
  for (const cue of ['C07', 'C08', 'P11']) expect(events.filter(e => e.kind === 'cue' && e.cue === cue)).toHaveLength(1);
  expect(events.filter(e => e.kind === 'refused' || e.kind === 'setBack')).toEqual([]);

  if (first && !bothCut) {
    // At the uncut Gate, release only the palm that closed first in the shallows.
    const opening = first === 'KeyF' ? 'main' : 'other';
    const kept = opening === 'main' ? 'other' : 'main';
    const start = events.length;
    const tick = () => {
      const next = stepState(world, state, device.take());
      state = next.state;
      events.push(...next.events);
      expect(state.walker.table.at).toBe('gate.vines');
      expect(state.walker.waterYM).toBeNull();
      expect(state.walker.grip[kept]).toBe(true);
      expect(state.slots.causeway).toMatchObject({ vines: { cut: true, swings: 4 } });
      expect(state.slots.gate).toMatchObject({ vines: { cut: false, swings: 0 } });
    };
    expect(state.walker.grip).toEqual({ main: true, other: true });
    expect(handsHolding(handsOf(state), 'disc')).toEqual(['main', 'other']);
    tap(first); tick();
    const palm = state.walker.hands[opening].p;
    const rest = handsOf(state).things.disc.pose!;
    expect(rest.p[0]).toBeCloseTo(palm[0], 6);
    expect(rest.p[1]).toBeCloseTo(0.05, 6);
    expect(rest.p[2]).toBeCloseTo(palm[2], 6);
    const down = (closed: boolean) => {
      expect(state.walker.grip[opening]).toBe(closed);
      expect(state.walker.table.tools.disc).toBe('down');
      const slot = handsOf(state);
      expect(slot.things.disc.pose).toEqual(rest);
      for (const h of HAND_NAMES) expect(slot.hands[h].holds).toBeNull();
    };
    down(false);
    const reach = buildOf(world).reachM;
    const gap = (h: 'main' | 'other') => gapToThing(world, disc, rest, state.walker.hands[h].p);
    device.key('KeyC', true);
    tick(); down(false);
    expect(gap(opening)).toBeLessThanOrEqual(reach);
    expect(gap(kept)).toBeGreaterThan(reach);
    tap(first); tick(); down(true);

    // Looking down brings the second palm into range without a new edge.
    device.key('KeyK', true);
    for (let i = 0; i < 8; i++) { tick(); down(true); }
    device.key('KeyK', false);
    for (const h of HAND_NAMES) expect(gap(h)).toBeLessThanOrEqual(reach);
    tap(first); tick(); down(false);
    tap(first); tick();
    device.key('KeyC', false);
    expect(state.tick).toBe(liftAt + 785);
    expect(state.walker.grip).toEqual({ main: true, other: true });
    expect(state.walker.table.tools.disc).toBe('hand');
    expect(handsHolding(handsOf(state), 'disc')).toEqual(['main', 'other']);
    expect(events.slice(start).filter(e => e.kind === 'table' || e.kind === 'refused' || e.kind === 'setBack')).toEqual([
      { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'down', how: 'set down' } },
      { kind: 'table', event: { kind: 'tool', tool: 'disc', place: 'hand', how: 'picked up' } },
    ]);
    expect(events.filter(e => e.kind === 'cue' && e.cue === 'P11')).toHaveLength(1);
  }
}, SLOW_TEST_MS);
