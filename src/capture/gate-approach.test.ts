import { describe, expect, it } from 'vitest';
import { Stream } from '../core/random.ts';
import { drawing, partOf } from '../hands/draw.ts';
import { buildOf } from '../hands/numbers.ts';
import { handsHolding, type HandsSlot } from '../hands/slot.ts';
import { systems } from '../hands/systems.ts';
import { within } from '../scenes/area.ts';
import { cutRow } from '../scenes/cut.ts';
import { discRows, discSize, doorState, rollTicks, socketShape, system, UNIT, type GateSlot } from '../scenes/gate/system.ts';
import { logsOf, system as logrun, type LogRunSlot } from '../scenes/logrun/system.ts';
import type { Pose, TickInputs, WalkerPart, WorldState } from '../walk/contract.ts';
import { readWalkSources } from '../walk/sources-node.ts';
import { makeWorld, slotOf, stepState } from '../walk/state.ts';
import { actsFrom, play, startWalk, step } from '../walk/step.ts';
import { allSetBacks, allStates, outlineOf } from '../walk/table.ts';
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

function standing(z: number, input: TickInputs, table = ready, scene = world): WorldState {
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
  for (const s of scene.systems) {
    const stream = (part?: string) => new Stream(seed, `${s.name}/preset/${preset}${part === undefined ? '' : `/${part}`}`);
    slots[s.name] = s.make({ world: scene, seed, preset, table, walker, stream });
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
  for (const run of [false, true]) {
    it(`stops the carried disc at the intact curtain through release, ${run ? 'running' : 'walking'}`, () => {
      const from = cutRow(world, UNIT).row.from;
      const table = route.find((t) => t.at === from && t.tools.disc === 'hand');
      if (!table) throw new Error('No disc at the intact gate on the walk outline');
      expect(table.tools).toMatchObject({ machete: 'rides', lantern: 'rides' });
      const input = push(0.45, run);
      const z = 1.2183892304;
      const half = world.tickSeconds * (run ? walk.runSpeedMps : walk.walkSpeedMps) / 2;
      const held = advance(standing(z + half, input, table), still(input));
      expect(gate(held).vines.cut).toBe(false);
      expect(handsHolding(hands(held), 'disc')).toHaveLength(2);
      const stop = advance(held, input);
      expect(stop.walker.feet[2]).toBeCloseTo(z, 8);
      expect(handsHolding(hands(stop), 'disc')).toHaveLength(2);
      clear(stop);
      const release = { ...input, grip: { main: false, other: false } };
      const limited = gateApproach(world, stop, structuredClone(release));
      expect(limited.move.forward).toBeCloseTo(0, 8);
      expect({ ...limited, move: release.move }).toEqual(release);
      const down = step(world.table, table, { verb: 'set down', thing: 'disc' }).walker;
      expect(down.tools.disc).toBe('down');
      const empty = standing(z, release, down);
      expect(gateApproach(world, empty, structuredClone(release))).toEqual(release);
    });
  }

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

  const gateOnly = world;
  const corridor = makeWorld(sources, [system, logrun, ...systems]);
  for (const edge of [null, 'panel', 'disc', 'rear', 'close rear', 'close side', 'held W', 're-pressed W']) it.each(
    edge === 'rear' || edge === 'close rear' || edge === 'close side' ? [true] : [false, true])(
    edge === 'held W' || edge === 're-pressed W'
      ? `passes the rolling gate, stops on the sill and clears the piers after two returns with ${edge}, run: %s`
      : `fits, re-grips and turns home from desktop rest with W held ${edge ? 'until the ' + edge + ' edge' : 'throughout'}, run after lock: %s`, (run) => {
    const world = edge === 'held W' || edge === 're-pressed W' ? corridor : gateOnly;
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
    state = standing(0.5 - rest.hands.main.p[2], rest, ready, world);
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

    const radius = Math.hypot(...buildOf(world).handSizeM) / 2;
    const { acrossM, thickM } = discSize(sources);
    const passage = (input: TickInputs) => {
      const door = doorState(gate(state), world);
      expect(door.stands).toBe('rolling aside');
      const { shape } = door;
      if (shape.kind !== 'box') throw new Error('Expected the rolling gate face');
      const face = shape.centre[2] + shape.size[2] / 2;
      expect(input.move.forward).toBe(1);
      const before = state.walker.feet[2];
      state = move(state, input);
      expect(state.walker.flashTicks).toBe(0);
      expect(seam.ended?.(state)).toBe(false);
      for (const hand of Object.values(state.walker.hands)) {
        const side = Math.abs(hand.p[0] - shape.centre[0]) - radius;
        const front = hand.p[2] - radius;
        if (side <= shape.size[0] / 2) expect(front).toBeGreaterThanOrEqual(face - 1e-9);
        if (side <= acrossM / 2) expect(front).toBeGreaterThanOrEqual(face + thickM / 2 - 1e-9);
      }
      return before - state.walker.feet[2];
    };
    expect(passage(next)).toBeGreaterThan(0);
    if (run) expect(device.key('ShiftLeft', true)).toBe(true);
    const door = doorState(gate(state), world).shape;
    if (door.kind !== 'box') throw new Error('Expected the rolling gate face');
    const through = door.centre[2] - door.size[2] / 2 - walk.bodyWidthM / 2;
    if (world === corridor) {
      const stride = world.tickSeconds * (run ? walk.runSpeedMps : walk.walkSpeedMps);
      const ticks = (seconds: number) => Math.round(seconds / world.tickSeconds);
      const go = (from: string) => actsFrom(world.table, from).find(a => a.by === 'walker' && a.thing === undefined)?.to;
      const row = allSetBacks(world.table).find(r => r.to === go(turn.to));
      if (!row) throw new Error('No sill beyond the gate');
      const beside = go(row.to);
      const past = beside && go(beside);
      const place = world.ground.places.find(p => p.state === past)?.shape;
      if (!past || place?.kind !== 'box') throw new Error('No place beyond the piers');
      const far = place.centre[2] + place.size[2] / 2;
      const z = () => state.walker.feet[2];
      const slot = () => slotOf<LogRunSlot>(state, logrun.name);
      const logs = logsOf(sources);
      expect(logs).toHaveLength(3);
      const press = (down: boolean) => expect(device.key('KeyW', down)).toBe(true);
      for (let i = 0; i < rollTicks(world) && z() > row.point[2]; ++i) {
        const input = device.take();
        expect(input.move.run).toBe(run);
        passage(input);
      }
      expect(z()).toBeLessThan(through);
      expect(z()).toBeLessThanOrEqual(row.point[2]);
      expect(z()).toBeGreaterThan(row.point[2] - stride);
      expect(state.walker.table.at).toBe(row.to);
      expect(slot().backs ?? 0).toBe(0);
      const drive = (forward: number) => {
        const input = device.take();
        expect(input.move).toEqual({ forward, right: 0, run });
        const next = stepState(world, state, desktopInput(state, input));
        state = next.state;
        const hits = next.events.filter(e => e.kind === 'setBack');
        expect(hits.length).toBeLessThanOrEqual(1);
        return hits[0];
      };
      press(false);
      const stop = state.walker.feet;
      for (let i = 0; i < 2 * ticks(walk.build.logSwingSeconds); ++i) {
        expect(drive(0)).toBeUndefined();
        expect(state.walker.feet).toEqual(stop);
        expect(state.walker.table.at).toBe(row.to);
        expect(state.walker.flashTicks).toBe(0);
      }
      press(true);
      const flash = ticks(sources.config.danger.flashSeconds);
      const release = edge === 're-pressed W';
      const quiet = release ? walk.build.setBackRestTicks : 0;
      const hold = release ? Math.max(flash, quiet) : flash + ticks(walk.build.setBackStandSeconds);
      const cross = Math.ceil((row.point[2] - far + walk.bodyWidthM / 2) / stride);
      const parked = () => {
        const shapes = logrun.moving?.(slot(), state.tick, world).shapes;
        expect(shapes).toHaveLength(logs.length);
        logs.forEach(({ name, solid }, i) => {
          const [x, y, depth] = solid.centre;
          expect(shapes?.[i]).toMatchObject({ id: name, solid: true, touch: false,
            shape: { kind: 'box', centre: [x - solid.travel![0], y, depth] } });
        });
      };
      const tools = () => expect(state.walker.table.tools).toMatchObject({ disc: 'done', machete: 'rides', lantern: 'rides' });
      const apart = ticks(walk.build.flashApartSeconds);
      let firstTick = 0;
      for (const count of [1, 2]) {
        let hit: ReturnType<typeof drive> | undefined;
        for (let i = 0; i < cross; ++i) {
          const before = z();
          const at = state.walker.table.at;
          hit = drive(1);
          if (hit) {
            expect(at).toBe(beside);
            break;
          }
          expect(before - z()).toBeCloseTo(stride, 8);
        }
        if (!hit || hit.kind !== 'setBack') throw new Error('Missed the swinging logs');
        expect(hit).toMatchObject({ id: row.id, point: row.point });
        expect(logs.map(l => l.name)).toContain(hit.by);
        expect(state.walker.table.at).toBe(row.to);
        expect(state.walker.feet).toEqual(row.point);
        expect(slot().backs).toBe(count);
        tools();
        if (count === 1) firstTick = state.tick;
        else {
          const elapsed = state.tick - firstTick;
          if (release) expect(elapsed).toBeLessThan(apart);
          else expect(elapsed).toBeGreaterThanOrEqual(apart);
          parked();
        }
        const expected = count === 2 && release ? 0 : flash;
        expect(hit.flashTicks).toBe(expected);
        expect(state.walker.flashTicks).toBe(expected);
        if (!expected) expect(state.walker.stands?.holdTicks).toBe(flash);
        // A second hit inside the flash spacing still holds for the full duration.
        if (release) press(false);
        for (let i = 0; i < hold; ++i) {
          expect(drive(i < quiet ? 0 : 1)).toBeUndefined();
          expect(state.walker.feet).toEqual(row.point);
          if (i + 1 === quiet) press(true);
        }
        expect(state.walker.flashTicks).toBe(0);
        expect(state.walker.stands).toBeUndefined();
      }
      for (let i = 0; i < cross; ++i) {
        const before = z();
        expect(drive(1)).toBeUndefined();
        expect(before - z()).toBeCloseTo(stride, 8);
        expect(state.walker.feet[0]).toBe(row.point[0]);
      }
      expect(z()).toBeLessThan(far);
      expect(z() + walk.bodyWidthM / 2).toBeLessThan(far);
      expect(state.walker.table.at).toBe(past);
      expect(slot().backs).toBe(2);
      tools();
      parked();
      return;
    }
    if (edge) {
      const stride = world.tickSeconds * (run ? walk.runSpeedMps : walk.walkSpeedMps);
      const front = door.centre[2] + door.size[2] / 2 + (edge === 'disc' ? thickM / 2 : 0);
      const entered = () => Object.values(state.walker.hands).some(hand => hand.p[2] - radius < front - 1e-9);
      const key = (code: string, down: boolean) => expect(device.key(code, down)).toBe(true);
      const travel = (forward: number, right: number, dx: number, dz: number) => {
        const input = device.take();
        expect(input.move).toMatchObject({ forward, right, run });
        const [x, , z] = state.walker.feet;
        state = move(state, input);
        expect(state.walker.flashTicks).toBe(0);
        expect(seam.ended?.(state)).toBe(false);
        expect(state.walker.feet[0] - x).toBeCloseTo(dx, 8);
        expect(state.walker.feet[2] - z).toBeCloseTo(dz, 8);
      };
      const rear = edge === 'rear' || edge === 'close rear';
      const closeSide = edge === 'close side';
      if (edge === 'disc' || rear || closeSide) {
        key('KeyR', true);
        key('KeyR', false);
        const reset = device.take();
        expect(reset.hands).toEqual(rest.hands);
        passage(reset);
        expect(entered()).toBe(false);
        if (edge === 'close rear' || closeSide) {
          for (const aim of ['KeyE', 'KeyQ']) {
            key(aim, true);
            key('KeyN', true);
            key('KeyN', false);
            key(aim, false);
          }
          // Both closed hands pull in over the same samples. Never pause the
          // stride, advance the door by itself, or skip clearance on the way.
          const down = desktopNumber('desktopHandDownM') - desktopNumber('desktopHandRestDownM');
          const inward = desktopNumber('desktopHandRestNearM') - desktopNumber('desktopHandNearM');
          const distance = Math.hypot(down, inward);
          const step = desktopNumber('desktopHandWheelStepM') / 4;
          const ticks = Math.ceil(distance / step);
          expect(ticks).toBe(17);
          for (let i = 1; i <= ticks; ++i) {
            const close = device.take();
            expect(close.move).toEqual({ forward: 1, right: 0, run });
            expect(close.grip).toEqual({ main: true, other: true });
            const fraction = Math.min(1, i * step / distance);
            for (const name of ['main', 'other'] as const) {
              const hand = close.hands[name], from = rest.hands[name];
              expect(hand.q).toEqual(from.q);
              expect(hand.p[0]).toBeCloseTo((name === 'main' ? 1 : -1) * desktopNumber('desktopHandSideM'), 8);
              expect(hand.p[1]).toBeCloseTo(from.p[1] - down * fraction, 8);
              expect(hand.p[2]).toBeCloseTo(from.p[2] + inward * fraction, 8);
              if (i === ticks) expect(hand.p[2]).toBeCloseTo(-desktopNumber('desktopHandNearM'), 8);
            }
            passage(close);
            expect(entered()).toBe(false);
          }
        }
      }
      if (rear) {
        // Keep W until both spread palms have just cleared the back.
        const back = door.centre[2] - door.size[2] / 2;
        const room = () => back - radius - Math.max(...Object.values(state.walker.hands).map(hand => hand.p[2]));
        for (let i = 0; i < rollTicks(world) && room() < 0; ++i) passage(device.take());
        expect(room()).toBeGreaterThan(0);
        key('KeyW', false);
        key('KeyD', true);
        for (let i = 0; i < 7; ++i) travel(0, 1, stride, 0);
        key('KeyD', false);
        const underStone = () => {
          const { shape, stands } = doorState(gate(state), world);
          expect(stands).toBe('rolling aside');
          if (shape.kind !== 'box') throw new Error('Expected the rolling gate face');
          return Object.values(state.walker.hands).some(hand =>
            Math.abs(hand.p[0] - shape.centre[0]) < shape.size[0] / 2 + radius);
        };
        expect(underStone()).toBe(true);
        // An unguarded stride crosses the back from either side of the old feet cutoff.
        expect(state.walker.feet[2] < front).toBe(edge === 'close rear');
        expect(room()).toBeGreaterThan(0);
        expect(room()).toBeLessThan(stride);
        key('KeyS', true);
        travel(-1, 0, 0, room());
        expect(room()).toBeCloseTo(0, 8);
        travel(-1, 0, 0, 0);
        key('KeyS', false);
        // Slide at contact, then move away while still under the panel.
        key('KeyA', true);
        travel(0, -1, -stride, 0);
        key('KeyA', false);
        expect(underStone()).toBe(true);
        key('KeyW', true);
        travel(1, 0, 0, -stride);
        key('KeyW', false);
        key('KeyA', true);
        for (let i = 0; i < rollTicks(world) && underStone(); ++i) travel(0, -1, -stride, 0);
        key('KeyA', false);
        expect(underStone()).toBe(false);
        key('KeyS', true);
        travel(-1, 0, 0, stride);
        travel(-1, 0, 0, stride);
        key('KeyS', false);
        key('KeyW', true);
        for (let i = 0; i < rollTicks(world) && state.walker.feet[2] >= through; ++i) {
          expect(passage(device.take())).toBeCloseTo(stride, 8);
        }
        expect(state.walker.feet[2]).toBeLessThan(through);
        expect(doorState(gate(state), world).stands).toBe('rolling aside');
        return;
      }
      if (edge === 'disc') {
        // Also cover spread palms and free lateral motion in front of both faces.
        key('KeyW', false);
        key('KeyD', true);
        travel(0, 1, stride, 0);
        key('KeyD', false);
        key('KeyW', true);
      }
      // Stop W on the very first step into this band, not at the earlier pause.
      for (let i = 0; i < rollTicks(world) && !entered(); ++i) passage(device.take());
      expect(entered()).toBe(true);
      if (closeSide) {
        // The feet have just passed the face, but the palms still flank the panel.
        for (let i = 0; i < rollTicks(world) && state.walker.feet[2] >= front; ++i) {
          expect(passage(device.take())).toBeCloseTo(stride, 8);
        }
        expect(state.walker.feet[2]).toBeLessThan(front);
        for (const hand of Object.values(state.walker.hands)) {
          expect(hand.p[2] + radius).toBeGreaterThan(front - door.size[2]);
        }
      }
      key('KeyW', false);
      key('KeyD', true);
      let clipped = false;
      for (let i = 0; i < (closeSide ? 6 : 10); ++i) {
        const { shape, stands } = doorState(gate(state), world);
        expect(stands).toBe('rolling aside');
        if (shape.kind !== 'box') throw new Error('Expected the rolling gate face');
        const left = shape.centre[0] - (edge === 'disc' ? acrossM : shape.size[0]) / 2;
        const outer = () => Math.max(...Object.values(state.walker.hands).map(hand => hand.p[0])) + radius;
        const room = left - outer();
        expect(room).toBeGreaterThan(0);
        if (room < stride) clipped = true;
        travel(0, 1, Math.min(stride, room), 0);
        expect(outer()).toBeLessThanOrEqual(left + 1e-9);
      }
      expect(clipped).toBe(true);
      key('KeyD', false);
      key('KeyW', true);
      if (closeSide) {
        for (let i = 0; i < rollTicks(world) && state.walker.feet[2] >= through; ++i) {
          expect(passage(device.take())).toBeCloseTo(stride, 8);
        }
        expect(state.walker.feet[2]).toBeLessThan(through);
        expect(doorState(gate(state), world).stands).toBe('rolling aside');
        return;
      }
      expect(passage(device.take())).toBeGreaterThan(0);
      key('KeyW', false);
      key('KeyA', true);
      travel(0, -1, -stride, 0);
      key('KeyA', false);
      key('KeyS', true);
      travel(-1, 0, 0, stride);
      key('KeyS', false);
      key('KeyW', true);
      expect(passage(device.take())).toBeGreaterThan(0);
      for (let i = 0; i < rollTicks(world) && state.walker.feet[2] >= through; ++i) passage(device.take());
      expect(state.walker.feet[2]).toBeLessThan(through);
      expect(doorState(gate(state), world).stands).toBe('rolling aside');
      return;
    }
    let paused = false;
    for (let i = 0; i < rollTicks(world) && state.walker.feet[2] >= through; ++i) {
      const input = device.take();
      expect(input.move.run).toBe(run);
      const progress = passage(input);
      if (!paused && Math.abs(progress) < 1e-9) {
        paused = true;
        const x = state.walker.feet[0];
        expect(device.key('KeyD', true)).toBe(true);
        expect(passage(device.take())).toBeCloseTo(0, 8);
        expect(state.walker.feet[0]).toBeGreaterThan(x);
        expect(device.key('KeyD', false)).toBe(true);
      }
    }
    expect(paused).toBe(true);
    expect(state.walker.feet[2]).toBeLessThan(through);
    expect(doorState(gate(state), world).stands).toBe('rolling aside');
  });

  for (const { reach, steps } of [{ reach: 0.9, steps: 0 }, { reach: 0.85, steps: 56 }]) {
    it(`recovers from a refused ${steps ? 'partial' : 'first'} desktop turn at ${reach} m`, () => {
      const seam = walkSeam(world, [], { roundSides: desktopNumber('standInRoundSidesCount') });
      const { desktopInput, discTurn } = seam;
      if (!desktopInput) throw new Error('walkSeam is missing desktopInput');
      if (!discTurn) throw new Error('walkSeam is missing discTurn');
      const move = (before: WorldState, input: TickInputs) => {
        const next = seam.step(before, desktopInput(before, input)).state;
        expect(seam.ended?.(next)).toBe(false);
        expect(next.walker.flashTicks).toBe(0);
        return next;
      };
      const degrees = keyTurnPerTick(walk.turn.smoothDegreesPerSecond, sources.config.clock.tickHz);
      expect(degrees).toBeCloseTo(1.5, 8);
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

      const tap = (key: string) => {
        expect(device.key(key, true)).toBe(true);
        expect(device.key(key, false)).toBe(true);
      };
      const toggle = () => { tap('KeyF'); tap('KeyG'); };
      const rest = device.take();
      for (const key of ['KeyE', 'KeyQ']) {
        expect(device.key(key, true)).toBe(true);
        for (let i = 0; i < Math.round((reach - 0.3) / 0.05); ++i) tap('KeyM');
        expect(device.key(key, false)).toBe(true);
      }
      const aimed = device.take();
      for (const hand of Object.values(aimed.hands)) expect(hand.p[2]).toBeCloseTo(-reach, 8);
      state = standing(0.5 + reach, aimed);
      toggle();
      state = move(state, device.take());
      expect(device.key('KeyW', true)).toBe(true);
      const forward = () => {
        const input = device.take();
        expect(input.move.forward).toBe(1);
        return input;
      };
      state = walkToStop(state, forward, move);
      const far = state.walker.feet[2];
      const atStop = (z: number) => {
        state = move(state, forward());
        expect(state.walker.feet[2]).toBeCloseTo(z, 8);
        for (const hand of Object.values(state.walker.hands)) expect(within(socket, hand.p)).toBe(true);
      };
      toggle();
      atStop(far);
      expect(state.walker.table.at).toBe(turn.from);
      expect(gate(state).disc).toBe('fitted');
      expect(discTurn(state)).toBe(0);
      toggle();
      atStop(far);
      expect(discTurn(state)).toBe(1);
      expect(device.key('KeyT', true)).toBe(true);
      // At .85 m the .22 m half-span can roll through 84 degrees, but not 85.5.
      for (let i = 1; i <= steps; ++i) {
        atStop(far);
        expect(gate(state).turnedDeg).toBeCloseTo(i * degrees, 7);
      }
      const saved = gate(state).turnedDeg;
      expect(saved).toBeCloseTo(steps * degrees, 7);
      const palms = structuredClone(state.walker.hands);
      const refused = () => {
        atStop(far);
        expect(state.walker.hands).toEqual(palms);
        expect(gate(state)).toMatchObject({ disc: 'fitted', turnedDeg: saved, turning: steps > 0 });
        expect(discTurn(state)).toBe(1);
      };
      refused();
      expect(device.key('KeyT', true, true)).toBe(false);
      refused();
      device.key('KeyT', false);

      // Check the reset at the old feet, before taking even one step closer.
      device.key('KeyW', false);
      toggle();
      tap('KeyR');
      const reset = device.take();
      expect(reset.hands).toEqual(rest.hands);
      expect(reset.grip).toEqual({ main: false, other: false });
      state = move(state, reset);
      expect(state.walker.feet[2]).toBeCloseTo(far, 8);
      for (const hand of Object.values(state.walker.hands)) expect(within(socket, hand.p)).toBe(false);
      const resting = () => {
        expect(state.walker.table.at).toBe(turn.from);
        expect(gate(state)).toMatchObject({ disc: 'fitted', turnedDeg: saved, handsDeg: null, turning: false });
        expect(discTurn(state)).toBe(0);
      };
      resting();
      expect(device.key('KeyW', true)).toBe(true);
      const near = far - (reach - 0.45);
      const stride = world.tickSeconds * walk.walkSpeedMps;
      for (let i = 0; i < Math.ceil(0.5 / stride) + 2; ++i) {
        const before = state.walker.feet[2];
        state = move(state, forward());
        resting();
        if (Math.abs(state.walker.feet[2] - before) < 1e-9) break;
      }
      atStop(near);
      resting();
      toggle();
      atStop(near);
      expect(discTurn(state)).toBe(1);
      atStop(near);
      expect(gate(state)).toMatchObject({ turnedDeg: saved, turning: false });
      expect(device.key('KeyT', true)).toBe(true);
      atStop(near);
      expect(gate(state).turnedDeg).toBeCloseTo(saved + degrees, 7);
      for (let i = 0; i < Math.ceil(360 / degrees) && gate(state).disc !== 'home'; ++i) atStop(near);
      expect(gate(state).disc).toBe('home');
      expect(state.walker.table.at).toBe(turn.to);
      expect(discTurn(state)).toBe(0);
    });
  }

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
