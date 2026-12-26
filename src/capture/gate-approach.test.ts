import { describe, expect, it } from 'vitest';
import { Stream } from '../core/random.ts';
import { drawing, partOf } from '../hands/draw.ts';
import { handsHolding, type HandsSlot } from '../hands/slot.ts';
import { systems } from '../hands/systems.ts';
import { within } from '../scenes/area.ts';
import { discRows, doorState, socketShape, system, type GateSlot } from '../scenes/gate/system.ts';
import type { Pose, TickInputs, WalkerPart, WorldState } from '../walk/contract.ts';
import { readWalkSources } from '../walk/sources-node.ts';
import { makeWorld, slotOf, stepState } from '../walk/state.ts';
import { play, startWalk, step } from '../walk/step.ts';
import { allStates, outlineOf } from '../walk/table.ts';
import { DesktopDevice, keyTurnPerTick } from './desktop.ts';
import { gateApproach } from './gate-approach.ts';
import { walkSeam } from './walked.ts';

const sources = readWalkSources(process.cwd());
const world = makeWorld(sources, [system, ...systems]);
const { seed, walk } = sources.config;
const { fit, turn } = discRows(world);
const socket = socketShape(sources);
const gate = (state: WorldState) => slotOf<GateSlot>(state, system.name);
const hands = (state: WorldState) => slotOf<HandsSlot>(state, drawing.slot);
const unitOf = (at: string) => allStates(world.table).find((row) => row.id === at)?.unit;

// Follow the table up to the actual fit, including the stows that free both hands.
function onRoute() {
  let table = startWalk(world.table, seed).walker;
  const route = [table];
  for (const input of outlineOf(world.table)) {
    const next = play(world.table, table, [input]).walker;
    if (table.at === fit.from && next.at === fit.to && table.tools.disc === 'hand') return route;
    table = next;
    route.push(table);
  }
  throw new Error('No disc fit on the walk outline');
}

const route = onRoute();
const ready = route[route.length - 1];
const pose = (x: number, y: number, z: number): Pose => ({ p: [x, y, z], q: [0, 0, 0, 1] });
function push(extension = 0.45, run = false): TickInputs {
  return {
    head: pose(0, 1.65, 0),
    hands: { main: pose(0.22, 1.5, -extension), other: pose(-0.22, 1.5, -extension) },
    grip: { main: true, other: true }, move: { forward: 1, right: 0, run }, turnDeg: 0,
  };
}

function standing(z: number, input: TickInputs, table = ready): WorldState {
  // The unit is the preset. An intermediate table row need not be an entry preset.
  const preset = unitOf(table.at);
  if (!preset || !Object.hasOwn(sources.config.units, preset)) throw new Error(`No unit for ${table.at}`);
  const at = ({ p: [x, y, depth] }: Pose) => pose(0.01 + x, y, z + depth);
  const walker: WalkerPart = {
    rig: { p: [0.01, 0, z], yawDeg: 0 }, feet: [0.01, 0, z], head: at(input.head),
    hands: { main: at(input.hands.main), other: at(input.hands.other) },
    grip: { main: false, other: false }, waterYM: null, depthM: 0, gait: 'still', setBack: null, flashTicks: 0, table,
  };
  const slots: WorldState['slots'] = {};
  for (const s of world.systems) {
    const stream = (part?: string) => new Stream(seed, `${s.name}/preset/${preset}${part === undefined ? '' : `/${part}`}`);
    slots[s.name] = s.make({ world, seed, preset, table, walker, stream });
  }
  return { seed, preset, tick: 0, walker, slots };
}

const advance = (state: WorldState, input: TickInputs) => stepState(world, state, gateApproach(world, state, input)).state;
const still = (input: TickInputs): TickInputs => ({ ...input, move: { ...input.move, forward: 0, right: 0 } });

function clear(state: WorldState) {
  const door = doorState(gate(state), world).shape;
  if (door.kind !== 'box') throw new Error('Expected the flat gate face');
  const face = door.centre[2] + door.size[2] / 2;
  for (const hand of Object.values(state.walker.hands)) expect(hand.p[2]).toBeGreaterThan(face);
  const disc = drawing.draw(hands(state), state.tick, world).find((thing) => thing.is !== 'words' && thing.part === partOf('disc'));
  if (!disc || !('carryPress' in disc) || !disc.carryPress) throw new Error('No carried disc press');
  expect(disc.carryPress).toHaveLength(3);
  for (const sphere of disc.carryPress) expect(sphere.at[2] - sphere.radiusM).toBeGreaterThan(face);
}

function approach(input: TickInputs) {
  const start = 0.5 - input.hands.main.p[2];
  const held = advance(standing(start, input), still(input));
  return walkToStop(held, () => input);
}

function walkToStop(held: WorldState, take: () => TickInputs, move = advance) {
  const start = held.walker.feet[2];
  const stride = world.tickSeconds * Math.min(walk.walkSpeedMps, walk.runSpeedMps);
  expect(handsHolding(hands(held), 'disc')).toHaveLength(2);
  clear(held);
  let state = held;
  for (let i = 0; i < Math.ceil(0.5 / stride) + 2; ++i) {
    const next = move(state, take());
    clear(next);
    if (Math.abs(next.walker.feet[2] - state.walker.feet[2]) < 1e-9) {
      expect(next.walker.feet[2]).toBeLessThan(start);
      for (const hand of Object.values(next.walker.hands)) expect(within(socket, hand.p)).toBe(true);
      return next;
    }
    state = next;
  }
  throw new Error('Forward push did not stop at the gate');
}

function desktopNumber(key: string): number {
  const value: unknown = Reflect.get(sources.config.engine, key);
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`Missing engine.${key}`);
  return value;
}

describe('gate approach', () => {
  for (const extension of [0.3, 0.45, 0.9]) for (const run of [false, true]) {
    it(`keeps both palms in reach and the disc clear at ${extension} m, ${run ? 'running' : 'walking'}`, () => {
      const input = push(extension, run);
      const stop = approach(input);
      const z = stop.walker.feet[2];
      const half = world.tickSeconds * (run ? walk.runSpeedMps : walk.walkSpeedMps) / 2;
      const near = advance(standing(z + half, input), still(input));
      const last = advance(near, input);
      expect(last.walker.feet[2]).toBeCloseTo(z, 7);
      clear(last);
    });
  }

  it('slides along the face and leaves retreat and rest alone', () => {
    const input = push(0.45, true);
    const stop = approach(input);
    const slide = advance(stop, { ...input, move: { ...input.move, right: 1 } });
    expect(slide.walker.feet[0]).toBeGreaterThan(stop.walker.feet[0]);
    expect(slide.walker.feet[2]).toBeCloseTo(stop.walker.feet[2], 8);
    clear(slide);
    for (const forward of [-1, 0]) {
      const wanted = { ...input, move: { ...input.move, forward } };
      expect(gateApproach(world, stop, structuredClone(wanted))).toEqual(wanted);
    }
  });

  it('preserves poses, grips, run and a partial rig turn under forward pressure', () => {
    const input = push(0.45, true);
    const stop = approach(input);
    const wanted = { ...input, turnDeg: 2 };
    const result = gateApproach(world, stop, structuredClone(wanted));
    expect({ ...result, move: wanted.move }).toEqual(wanted);
    expect(result.move.run).toBe(true);
    const next = stepState(world, stop, result).state;
    expect(next.walker.rig.yawDeg).toBe(2);
    clear(next);
  });

  it('fits, re-grips and turns home from desktop rest with W held throughout', () => {
    const seam = walkSeam(world, [], { roundSides: desktopNumber('standInRoundSidesCount') });
    const { desktopInput, discTurn } = seam;
    if (!desktopInput) throw new Error('walkSeam is missing desktopInput');
    if (!discTurn) throw new Error('walkSeam is missing discTurn');
    const move = (before: WorldState, input: TickInputs) => seam.step(before, desktopInput(before, input)).state;
    const degrees = keyTurnPerTick(walk.turn.smoothDegreesPerSecond, sources.config.clock.tickHz);
    expect(degrees).toBeGreaterThan(0);
    let state: WorldState;
    const device = new DesktopDevice({
      eyeHeightM: walk.eyeHeightM, keyTurnDegreesPerTick: degrees,
      mouseDegreesPerPixel: desktopNumber('desktopMouseDegreesPerPixel'),
      pitchLimitDegrees: desktopNumber('desktopPitchLimitDegrees'),
      loweredHeadM: desktopNumber('desktopLoweredHeadM'),
      handSideM: desktopNumber('desktopHandSideM'), handDownM: desktopNumber('desktopHandDownM'),
      handNearM: desktopNumber('desktopHandNearM'), handFarM: desktopNumber('desktopHandFarM'),
      handWheelStepM: desktopNumber('desktopHandWheelStepM'),
      handRestDownM: desktopNumber('desktopHandRestDownM'), handRestNearM: desktopNumber('desktopHandRestNearM'),
    }, () => discTurn(state));
    const toggle = () => {
      for (const key of ['KeyF', 'KeyG']) {
        expect(device.key(key, true)).toBe(true);
        device.key(key, false);
      }
    };
    const rest = device.take();
    state = standing(0.5 - rest.hands.main.p[2], rest);
    expect(state.walker.table.at).toBe(fit.from);
    expect(state.walker.table.tools).toMatchObject({ disc: 'hand', machete: 'rides', lantern: 'rides' });
    toggle();
    state = move(state, device.take());
    expect(device.key('KeyW', true)).toBe(true);
    state = walkToStop(state, () => device.take(), move);
    const stopped = state.walker.feet[2];
    const tick = () => {
      const input = device.take();
      expect(input.move.forward).toBe(1);
      state = move(state, input);
      expect(state.walker.feet[2]).toBeCloseTo(stopped, 8);
      for (const hand of Object.values(state.walker.hands)) expect(within(socket, hand.p)).toBe(true);
    };
    toggle();
    tick();
    expect(state.walker.table.at).toBe(turn.from);
    expect(gate(state).disc).toBe('fitted');
    expect(discTurn(state)).toBe(0);
    expect(handsHolding(hands(state), 'disc')).toHaveLength(0);
    toggle();
    tick();
    expect(gate(state).handsDeg).not.toBeNull();
    expect(device.key('KeyT', true)).toBe(true);
    tick();
    expect(gate(state).turning).toBe(true);
    expect(Math.abs(gate(state).turnedDeg)).toBeGreaterThan(0);
    for (let i = 0; i < Math.ceil(360 / degrees) && gate(state).disc !== 'home'; ++i) {
      tick();
    }
    expect(gate(state).disc).toBe('home');
    expect(state.walker.table.at).toBe(turn.to);
    expect(discTurn(state)).toBe(0);
    const next = device.take();
    expect(next.move.forward).toBe(1);
    expect(desktopInput(state, structuredClone(next))).toEqual(next);
    expect(gateApproach(world, state, structuredClone(next))).toEqual(next);
  });

  it('does not limit another scene or an empty approach', () => {
    const input = push();
    const z = approach(input).walker.feet[2];
    const elsewhere = route.find((t) => t.tools.disc === 'hand' && unitOf(t.at) !== system.name);
    if (!elsewhere) throw new Error('No earlier scene carrying the disc');
    const down = step(world.table, ready, { verb: 'set down', thing: 'disc' }).walker;
    expect(down.tools.disc).toBe('down');
    for (const table of [elsewhere, down]) {
      const state = standing(z, input, table);
      expect(gateApproach(world, state, structuredClone(input))).toEqual(input);
    }
  });
});
