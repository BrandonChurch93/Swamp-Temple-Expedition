import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { areaOf, pointAt, shapeOf, thingOf } from '../scenes/area.ts';
import { frogsAt, glideTicks, system, UNIT, type LandingSlot } from '../scenes/landing/system.ts';
import type { System, TickContext, WorldState } from './contract.ts';
import { moveToward } from './drive.ts';
import { inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from './state.ts';
import { step } from './step.ts';
import type { Input } from './types.ts';

const sources = readWalkSources(resolve(__dirname, '../..'));
const { seed } = sources.config;
const world = makeWorld(sources, [system]);
const still = stillInputs(world);
const slot = (s: WorldState) => slotOf<LandingSlot>(s, UNIT);
const arrival = pointAt(sources, UNIT, 1);
const platform = shapeOf(thingOf(sources, UNIT, 'platform'));
const water = world.ground.waters[0].shape;
const obstacles = areaOf(sources, UNIT).solids.filter(s => s.kind === 'pillar' || s.name === thingOf(sources, UNIT, 'boat').name).map(shapeOf);

// Launch at 12 plus 19 ticks in flight puts the second foot on the water at 31, not below it.
function expectLastContact(pair: LandingSlot['frogs']) {
  expect(pair?.age).toBe(31);
  expect(pair!.feet).toHaveLength(2);
  expect(pair!.feet[0]).toBeNull();
  const last = pair!.feet[1]!;
  expect(last).toHaveLength(3);
  expect(last[0]).toBeCloseTo(2.2, 12);
  expect(last[1]).toBe(-1.2);
  expect(last[1]).toBe(topOf(water));
  expect(last[2]).toBeCloseTo(63.6, 12);
}

describe('the frogs at the landing', () => {
  it('waits for the second launch, clears the lip, touches the surface once per frog and ends', () => {
    // Pins for the present layout and walk: 19 ticks in flight, 12 between launches.
    const track = Array.from({ length: 34 }, (_, age) => frogsAt(sources, age));
    const bytes = JSON.stringify(track);
    expect(JSON.stringify(track.map((_, i) => frogsAt(sources, i)))).toBe(bytes);
    for (const age of [-12, -1]) expect(frogsAt(sources, age)).toBeUndefined();
    expectLastContact(track[31]);
    expect(track[32]).toBeUndefined();
    expect(track[33]).toBeUndefined();
    for (let age = 0; age <= 31; age++) {
      const hop = track[age]!;
      expect(hop.age).toBe(age);
      for (const i of [0, 1]) {
        const elapsed = Math.max(0, age - i * 12);
        const foot = hop.feet[i];
        if (elapsed > 19) { expect(foot).toBeNull(); continue; }
        const [x, y, z] = foot!;
        const u = elapsed / 19;
        expect(x).toBeCloseTo(2.9 - 0.7 * u, 12);
        expect(z).toBeCloseTo(i ? 63.6 : 64, 12);
        expect(y).toBeCloseTo(-0.7 + 0.5 * u - u * u, 12);
        if (elapsed === 0) expect(foot).toEqual(track[0]!.feet[i]);
        else expect(inside(platform, x, z)).toBe(false);
        expect(inside(water, x, z)).toBe(true);
        if (elapsed === 19) expect(y).toBe(topOf(water));
        else expect(y).toBeGreaterThan(topOf(water));
        expect(obstacles.some(s => inside(s, x, z))).toBe(false);
      }
    }
    expect(JSON.stringify(track)).toBe(bytes);
  });

  it('starts on the real step off, never during approach; only the transient slot differs', () => {
    let state = makeState(world, seed, UNIT);
    const quiet = { at: 'landing.boat', glides: true };
    for (let n = 0; n < glideTicks(sources); n++) {
      expect(slot(state)).toStrictEqual(quiet);
      state = stepState(world, state, still).state;
    }
    // After the glide the old landing step only followed the table. Keep its ground and moving floors.
    const plain: System<LandingSlot> = { ...system, step: (s, t) => ({ ...s, at: t.table().at }) };
    const control = makeWorld(sources, [plain]);
    let other = state;
    let start: number | undefined;
    for (let n = 0; n < 5 * sources.config.clock.tickHz; n++) {
      const input = { ...still, move: moveToward(world, state, still, [arrival[0], arrival[2]]) };
      const before = JSON.stringify(slot(state));
      const next = stepState(world, state, input);
      const ref = stepState(control, other, input);
      expect(JSON.stringify(slot(state))).toBe(before);
      expect(next.events).toStrictEqual(ref.events);
      expect(next.state.walker).toStrictEqual(ref.state.walker);
      if (next.events.some(e => e.kind === 'table' && e.act === 'landing.boat:step off')) {
        expect(start).toBeUndefined();
        expect(slot(state)).toStrictEqual(quiet);
        expect(next.state.walker.table.at).toBe('landing.dock');
        expect(stepState(world, state, input)).toStrictEqual(next);
        start = n;
      }
      state = next.state;
      other = ref.state;
      const { frogs } = slot(state);
      const expected = { ...slot(other) };
      if (start !== undefined) {
        const off = glideTicks(sources) + 1 + start;
        const hits: NonNullable<LandingSlot['frogHits']> = [
          { bornTick: off + 19, at: [2.2, -1.2, 64] },
          { bornTick: off + 31, at: [2.2, -1.2, 63.6] },
        ];
        const live = hits.filter(h => h.bornTick <= other.tick && other.tick <= h.bornTick + 1080);
        if (live.length) expected.frogHits = live;
      }
      if (start !== undefined && n - start <= 31) {
        expect(frogs?.age).toBe(n - start);
        if (n - start === 19) expect(frogs!.feet[0]![1]).toBe(topOf(water));
        if (n - start === 31) expectLastContact(frogs);
        expected.frogs = frogsAt(sources, n - start);
        expect(slot(state)).toStrictEqual(expected);
        expect(system.moving!(slot(state), state.tick, world)).toStrictEqual(system.moving!(slot(other), other.tick, control));
      }
      expect(state).toStrictEqual({ ...other, slots: { ...other.slots, [UNIT]: expected } });
      if (start !== undefined && (n - start === 32 || n - start === 33)) {
        expect(slot(state)).not.toHaveProperty('frogs');
        if (n - start === 33) return;
      }
    }
    throw new Error('never completed the step off and both jumps');
  });

  it('does not start at a preset, on either take or on walking back; exit and reset clear an active pair', () => {
    const made = makeState(world, seed, 'boardwalk');
    expect(slot(made)).toStrictEqual({ at: made.walker.table.at, glides: false });
    // Exercise the scene with the actual table rows, including an early exit before impact.
    let context!: TickContext;
    const tap: System<LandingSlot> = { ...system, step(s, t) { context = t; return system.step(s, t); } };
    const observed = makeWorld(sources, [tap]);
    let first = makeState(observed, seed, UNIT);
    for (let n = 0; n < glideTicks(sources); n++) first = stepState(observed, first, still).state;
    stepState(observed, first, still);
    let table = first.walker.table;
    let current = slot(first);
    const act = (input: Input) => {
      const prior = table;
      const result = step(world.table, prior, input);
      expect(result.ok).toBe(true);
      table = result.walker;
      const before = { ...first, walker: { ...first.walker, table: prior } };
      current = system.step(current, { ...context, before, table: () => table });
    };
    act({ verb: 'step off' });
    const active = current;
    expect(active.frogs?.age).toBe(0);
    const back = { ...context, row: setBackPresets(world)[0].row };
    current = system.putBack!(active, back);
    expect(current).toStrictEqual({ at: 'landing.dock', glides: true });
    for (const thing of ['machete', 'lantern']) {
      act({ verb: 'take', thing });
      expect(current).toStrictEqual({ at: 'landing.dock', glides: true });
    }
    current = active;
    act({ verb: 'walk' });
    expect(current).toStrictEqual({ at: 'landing.run', glides: true });
    act({ verb: 'walk back' });
    expect(current).toStrictEqual({ at: 'landing.dock', glides: true });
    expect(active.frogs?.age).toBe(0);
  });
});
