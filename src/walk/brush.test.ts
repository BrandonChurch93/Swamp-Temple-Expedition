import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pointAt } from '../scenes/area.ts';
import { system as boardwalk } from '../scenes/boardwalk/system.ts';
import { brushAt, FALL, statesOfTheFall, system, UNIT, type CrossingSlot } from '../scenes/crossing/system.ts';
import type { System, TickContext, TickInputs, Vec3, WorldState } from './contract.ts';
import { awayFrom, moveToward } from './drive.ts';
import { inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from './state.ts';

const sources = readWalkSources(resolve(__dirname, '../..'));
const { seed } = sources.config;
// The boardwalk owns the floor a fall ends on. It precedes the crossing's bed of equal height.
const brokenEnd: System<null> = {
  name: boardwalk.name, ground: boardwalk.ground, make: () => null, step: slot => slot,
};
const world = makeWorld(sources, [brokenEnd, system]);
const still = stillInputs(world);
const slot = (s: WorldState) => slotOf<CrossingSlot>(s, UNIT);
const sample = (s: WorldState) => brushAt(slot(s), s.tick, world);

// The old scene: ground and fall only. No other change to a tick is allowed.
const plain: System<null> = {
  name: UNIT, ground: system.ground, make: () => null,
  step(s, t) {
    if (t.before.walker.feet[1] - t.walker.feet[1] > sources.config.walk.build.stepRiseM + 1e-6
      && statesOfTheFall(t.world).has(t.table().at)) t.setBack(FALL);
    return s;
  },
};
const control = makeWorld(sources, [brokenEnd, plain]);
const strip = (s: WorldState) => ({ ...s, slots: { ...s.slots, [UNIT]: null } });
function checked(s: WorldState, input: TickInputs) {
  const saved = JSON.stringify(s);
  const next = stepState(world, s, input);
  const ref = stepState(control, strip(s), input);
  expect(JSON.stringify(s)).toBe(saved);
  expect(next.events).toStrictEqual(ref.events);
  expect(strip(next.state)).toStrictEqual(ref.state);
  return next;
}

function placed(s: WorldState, x: number, z: number, y = -2.2): WorldState {
  const p: Vec3 = [x, y, z];
  return { ...s, walker: { ...s.walker, rig: { p, yawDeg: 0 }, feet: p } };
}
const go = (s: WorldState, z: number) => ({ ...still, move: moveToward(world, s, still, [s.walker.feet[0], z]) });
const start = (k = seed) => makeState(world, k, UNIT);

describe('two passing signs under the water, no one seen whole', () => {
  it('takes the real route, stays within the surveyed lanes, leaves the disc and all events alone', () => {
    let s = start();
    expect(s.walker.table.at).toBe('crossing.climb');
    expect(slot(s)).toBeNull();
    const times = [0, 0], gaps = [Infinity, Infinity], sides = [0, 0];
    let cue = 0, entries = 0;
    for (const bend of [1, 2]) {
      const [x, , z] = pointAt(sources, UNIT, bend);
      const to: [number, number] = [x, z];
      for (let n = 0; n < 700 && awayFrom(s, to) > 1e-6; n++) {
        const input = { ...still, move: moveToward(world, s, still, to) };
        const next = checked(s, input);
        cue += next.events.filter(e => e.kind === 'cue' && e.cue === 'C06').length;
        const at = next.state;
        const pass = sample(at);
        if (s.walker.table.at === 'crossing.climb' && at.walker.table.at === 'crossing.water') {
          entries++;
          expect(next.events.some(e => e.kind === 'cue' && e.cue === 'C06')).toBe(true);
          expect(s.walker.table.at).toBe('crossing.climb');
          expect(at.walker.table.at).toBe('crossing.water');
          expect(pass?.lane).toBe(1);
          expect(slot(at)?.active?.born).toBe(at.tick);
          expect(stepState(world, s, input)).toStrictEqual(next);
        }
        s = at;
        if (!pass) continue;
        const i = pass.lane - 1;
        const u = times[i]++ / (i ? 60 : 54);
        const a = slot(s)!.active!;
        expect(a.born).toBe(s.tick - times[i] + 1);
        if (u === 0) {
          expect([a.x, a.z]).toEqual([s.walker.feet[0], s.walker.feet[2]]);
          sides[i] = Math.sign(pass.shadow[0] - a.x);
          console.log('brush', UNIT, seed, s.preset, pass.lane, a.born, s.walker.feet, pass);
        }
        expect(brushAt(JSON.parse(JSON.stringify(slot(s))), s.tick, world)).toStrictEqual(pass);
        expect(brushAt(slot(s), a.born + 2 * (s.tick - a.born), { ...world, tickSeconds: 1 / 120 })).toStrictEqual(pass);
        const [px, py, pz] = pass.shadow;
        expect(pass.ripple).toEqual([px, -1.2, pz]);
        expect(px).toBeCloseTo(a.x + sides[i] * .82 * (1 - 2 * u), 10);
        expect(pz).toBeCloseTo(a.z - (i ? .73 : .64) - (i ? .19 : .25) * (2 * u - 1) ** 2, 10);
        expect(Math.abs(px)).toBeLessThanOrEqual(i ? 2.18 : 1.78);
        expect(pz).toBeGreaterThanOrEqual(i ? 29.38 : 37.68);
        expect(pz).toBeLessThanOrEqual(i ? 30.10 : 38.32);
        expect(py).toBeGreaterThanOrEqual(-1.38 - 1e-12);
        expect(py).toBeLessThanOrEqual(-1.28 + 1e-12);
        gaps[i] = Math.min(gaps[i], Math.hypot(px - s.walker.feet[0], pz - s.walker.feet[2]));
      }
      expect(awayFrom(s, to)).toBeLessThanOrEqual(1e-6);
      expect(slot(s)).toStrictEqual({ spent: bend === 1 ? 1 : 3 });
    }
    expect(entries).toBe(1);
    expect(cue).toBe(1);
    expect(times).toEqual([55, 61]);
    expect(sides[0]).toBe(-sides[1]);
    for (const d of gaps) {
      expect(d).toBeGreaterThan(sources.config.walk.bodyWidthM / 2);
      expect(d).toBeLessThan(.6);
    }
    console.log('brush', seed, 'ticks sampled', times, 'min plan gap to feet m', gaps, 'C06', cue);
    // A return across the same lane in either direction has no second onset.
    for (const z of [30.45, 38.75]) {
      const there = placed(s, 0, z);
      for (const target of [z + 1, z - 1]) expect(slot(checked(there, go(there, target)).state)).toEqual({ spent: 3 });
    }
  });

  it('arms on a real going even if standing, not on a later preset, and counts head movement without a push', () => {
    for (const preset of [UNIT, 'boardwalk', 'causeway', 'escape']) expect(slot(makeState(world, seed, preset))).toBeNull();
    const there = placed(start(), 0, 38.76);
    const ready = checked(there, still).state;
    expect(ready.walker.table.at).toBe('crossing.water');
    expect(slot(ready)).toStrictEqual({ spent: 0 });
    expect(slot(checked(ready, go(ready, 39)).state)).toEqual({ spent: 0 });
    const head: TickInputs = { ...still, head: { ...still.head, p: [0, still.head.p[1], -.02] } };
    const next = checked(ready, head).state;
    expect(next.walker.gait).toBe('still');
    expect(sample(next)?.lane).toBe(1);
    expect(slot(checked(strip(ready), head).state)).toBeNull();
    const gone = placed(next, 0, 24);
    const shallow = checked(gone, still).state;
    expect(shallow.walker.table.at).toBe('crossing.shallows');
    expect(slot(shallow)).toStrictEqual({ spent: 1 });
    expect(sample(shallow)).toBeUndefined();
  });

  it('requires both tables, wet feet and the crossing surface, not a ride', () => {
    let t!: TickContext;
    const tap = makeWorld(sources, [{ ...system, step(s, tick) { t = tick; return s; } }]);
    const s = placed(start(), 0, 38.76);
    stepState(tap, s, go(s, 37));
    expect(system.step(null, t)?.spent).toBe(1);
    const boat = { ...t.walker.table, at: 'escape.boat' };
    expect(system.step(null, { ...t, table: () => boat })).toBeNull();
    for (const change of [{ table: boat }, { waterYM: null }, { waterYM: -.8 }, { depthM: 0 }]) {
      expect(system.step(null, { ...t, walker: { ...t.walker, ...change } })).toBeNull();
    }
  });

  it('can miss the first lane, rejects the margins and gives the second its own chance', () => {
    const first = placed(start(), 1.1, 38.66);
    const off = checked(first, go(first, 37)).state;
    expect(slot(off)).toEqual({ spent: 0 });
    for (const [x, z] of [[1.28, 30.49], [0, 30.55], [0, 30.36]]) {
      const outside = placed(off, x, z);
      expect(slot(checked(outside, go(outside, 29)).state)).toEqual({ spent: 0 });
    }
    const within = placed(off, 0, 30.49);
    const hit = checked(within, go(within, 29)).state;
    expect(sample(hit)?.lane).toBe(2);
    expect(slot(hit)?.spent).toBe(2);
    expect(brushAt(slot(hit), hit.tick - 1, world)).toBeUndefined();
    expect(brushAt(slot(hit), hit.tick + 61, world)).toBeUndefined();
  });

  it('has both seeded directions and clears only on the crossing fall, ready for a fresh wade', () => {
    const signs = new Set<number>();
    for (let k = seed; k < seed + 32 && signs.size < 2; k++) {
      const s = placed(start(k), 0, 38.76);
      const live = checked(s, go(s, 37)).state;
      signs.add(Math.sign(sample(live)!.shadow[0]));
      const drop = placed(live, -.9, 39.2, -.7);
      expect(drop.walker.table.at).toBe('crossing.water');
      const [x, , z] = drop.walker.feet;
      for (const w of [world, control]) {
        const floor = w.ground.floors.find(f => f.fall && inside(f.shape, x, z));
        expect(floor?.id).toMatch(/^boardwalk\.fall\//);
        expect(topOf(floor!.shape)).toBeCloseTo(-2.2, 10);
      }
      const fallen = checked(drop, still);
      const backs = fallen.events.filter(e => e.kind === 'setBack');
      console.log('brush fall', k, 'side', Math.sign(sample(live)!.shadow[0]), drop.walker.feet,
        drop.walker.table.at, fallen.state.tick, backs, fallen.state.walker.table.at, slot(fallen.state));
      expect(backs).toHaveLength(1);
      expect(backs[0]).toMatchObject({ by: FALL, point: [0, -.7, 40.6] });
      expect(fallen.state.walker.feet).toEqual([0, -.7, 40.6]);
      expect(fallen.events.some(e => e.kind === 'setBack' && e.by === FALL)).toBe(true);
      expect(fallen.state.walker.table.at).toBe('boardwalk.end');
      expect(slot(fallen.state)).toBeNull();
      const retry = { ...s, tick: fallen.state.tick + 180, slots: fallen.state.slots };
      expect(slot(checked(retry, go(retry, 37)).state)?.active?.born).toBe(retry.tick + 1);
      console.log('brush retry', k, 'birth', retry.tick + 1);
    }
    expect(signs.size).toBe(2);
  });
});
