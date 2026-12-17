import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Stream } from '../core/random.ts';
import * as landing from '../scenes/landing/system.ts';
import * as escape from '../scenes/escape/system.ts';
import type { Vec3, WorldState } from './contract.ts';
import { moveToward } from './drive.ts';
import { topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, movingOf, slotOf, stepState, stillInputs } from './state.ts';
import { startWalk, step } from './step.ts';
import { outlineOf } from './table.ts';

const sources = readWalkSources(resolve(__dirname, '../..'));
const seed = sources.config.seed;
const world = makeWorld(sources, [landing.system, escape.system]);
const still = stillInputs(world);
const dock = (s: WorldState) => slotOf<landing.LandingSlot>(s, landing.UNIT);
const boat = (s: WorldState) => slotOf<escape.EscapeSlot>(s, escape.UNIT);
const boarding = escape.boarding(sources, world.table);

// Stand just before a real row with the inventory the outline gives. No row history in either stamp.
function beforeRow(act: string, p: Vec3): WorldState {
  let table = startWalk(world.table, seed).walker;
  for (const input of outlineOf(world.table)) {
    const r = step(world.table, table, input);
    if (!r.ok && input.ifHere && r.act === undefined) continue;
    if (!r.ok) throw new Error(String(r.why));
    if (r.act === act) {
      const preset = table.at.split('.')[0];
      const base = makeState(world, seed, preset);
      const walker = { ...base.walker, table, rig: { p, yawDeg: 0 }, feet: p, waterYM: null, depthM: 0 };
      const slots = Object.fromEntries(world.systems.map(sys => [sys.name, sys.make({
        world, walker, seed, preset, table, stream: part => new Stream(seed, sys.name + '/preset/' + preset + (part === undefined ? '' : '/' + part)),
      })]));
      return { ...base, tick: 900, walker, slots };
    }
    table = r.walker;
  }
  throw new Error(act);
}

const toward = (s: WorldState, z: number) => ({ ...still, move: moveToward(world, s, still, [s.walker.feet[0], z]) });

function entrance(s: WorldState, unit: 'landing' | 'escape', act: string, z: number) {
  const input = toward(s, z);
  const saved = JSON.stringify(s);
  const next = stepState(world, s, input);
  expect(JSON.stringify(s)).toBe(saved);
  expect(next.events.some(e => e.kind === 'table' && e.act === act)).toBe(true);
  const stamp = { born: next.state.tick, seed };
  const get = unit === 'landing' ? dock : boat;
  expect(get(s)).not.toHaveProperty('fireflies');
  expect(get(next.state).fireflies).toStrictEqual(stamp);
  // Control: the very same step, but with its first disturbance already behind it.
  const prior = { born: 5, seed };
  const control = stepState(world, { ...s, slots: { ...s.slots, [unit]: { ...get(s), fireflies: prior } } }, input);
  expect(get(control.state).fireflies).toEqual(prior);
  expect(control.events).toStrictEqual(next.events);
  expect(movingOf(world, control.state)).toStrictEqual(movingOf(world, next.state));
  expect({ ...next.state, slots: { ...next.state.slots, [unit]: { ...get(next.state), fireflies: prior } } }).toStrictEqual(control.state);
  console.log('fireflies', seed, s.preset, act, s.walker.feet, next.state.walker.feet, next.state.tick);
  return next.state;
}

describe('fireflies start on the walk, not a table replay', () => {
  it('does not arm from any of these presets', () => {
    for (const preset of ['landing', 'boardwalk', 'escape']) {
      const state = makeState(world, seed, preset);
      expect(dock(state)).not.toHaveProperty('fireflies');
      expect(boat(state)).not.toHaveProperty('fireflies');
      expect(landing.firefliesAt(dock(state), 900, world)).toEqual([]);
      expect(escape.firefliesAt(boat(state), 900, world)).toEqual([]);
    }
  });

  it('walks off the platform onto the run, back, then on again without restarting', () => {
    const act = 'landing.dock:walk';
    const s = beforeRow(act, [3.28, -.7, 60.415]);
    const first = entrance(s, 'landing', act, 59);
    expect(dock(first).at).toBe('landing.run');
    expect(boat(first)).not.toHaveProperty('fireflies');
    expect(landing.firefliesAt(dock(first), first.tick, world)).toEqual([]);
    const back = stepState(world, first, toward(first, 61)).state;
    expect(dock(back).at).toBe('landing.dock');
    const again = stepState(world, back, toward(back, 59)).state;
    expect(dock(again).at).toBe('landing.run');
    for (const state of [back, again]) expect(dock(state).fireflies).toEqual(dock(first).fireflies);
    expect(landing.firefliesAt(dock(again), first.tick + 180, world)).toHaveLength(12);
    for (const at of ['escape.altar', boarding.from, ...boarding.carried]) {
      expect(landing.firefliesAt({ ...dock(again), at }, first.tick + 180, world)).toEqual([]);
    }
  });

  it('boards across the actual reach boundary, retains the stamp after looking back, never on a preset boat', () => {
    const deck = escape.boatFloor(escape.mechanism.rest(world), sources).shape;
    const s = beforeRow(boarding.act, [0, topOf(deck), 22.34]);
    expect(boat(s).at).toBe(boarding.from);
    const first = entrance(s, 'escape', boarding.act, 24);
    expect(boat(first).at).toBe('escape.boat');
    expect(boat(first).boatM).toBeGreaterThan(0);
    expect(dock(first)).not.toHaveProperty('fireflies');
    const look = step(world.table, first.walker.table, { verb: 'look back' });
    expect(look.ok).toBe(true);
    const later = stepState(world, { ...first, walker: { ...first.walker, table: look.walker } }, still).state;
    expect(boat(later).at).toBe('escape.away');
    expect(boat(later).fireflies).toEqual(boat(first).fireflies);
    expect(boat(later).boatM).toBeGreaterThan(boat(first).boatM);
    expect(escape.firefliesAt(boat(later), first.tick + 180, world)).toHaveLength(24);
    const made = beforeRow('escape.boat:look back', [0, topOf(deck), 24.4]);
    expect(boat(made)).not.toHaveProperty('fireflies');
    expect(escape.firefliesAt(boat(made), 1200, world)).toEqual([]);
  });
});

const anchors: Record<'landing' | 'escape', Vec3[]> = {
  landing: [[.82,.62,56.4],[1.32,1.03,55.68],[.68,1.6,55.21],[.21,1.05,54.46],[4.76,.66,57.54],[5.56,.98,57.27],[4.92,.45,56.84],[.28,.52,51.11],[-.97,1.27,50.14],[-1.25,.54,49.6],[4.51,1.26,52.25],[5.47,1.88,51.88]],
  escape: [[-1.59,1.47,23.49],[-1.53,.37,24.9],[-1.94,.72,24.25],[-4.14,1.07,25.67],[-2.04,.96,23.52],[-1.21,.39,23.38],[-3.74,.58,26.04],[2.12,.54,23.7],[2.99,1.05,24.17],[3.39,.46,24.42],[3.62,1.63,24.94],[4.52,.55,25.1],[4.26,1.15,25.72],[3.72,1.41,26.26],[4.33,.66,27.94],[4.61,1.02,28.62],[3.52,.65,28.76],[3.79,.51,30.02],[3.55,1.03,30.32],[1.98,.38,27.13],[1.89,1.08,26.78],[1.93,1.53,25.29],[2.38,.42,29.58],[3.39,.31,32.11]],
};

describe('independent drifts and pulses', () => {
  for (const unit of ['landing', 'escape'] as const) it(unit + ' follows seed, index and elapsed seconds', () => {
    const points = anchors[unit];
    const stamp = { seed, born: 87 };
    const sample = (age: number, mark = stamp, scale = 1) => {
      const w = { ...world, tickSeconds: world.tickSeconds / scale };
      const tick = mark.born + age * scale;
      return unit === 'landing'
        ? landing.firefliesAt({ at: 'landing.run', glides: false, fireflies: mark }, tick, w)
        : escape.firefliesAt({ ...escape.mechanism.rest(w), at: 'escape.boat', fireflies: mark }, tick, w);
    };
    expect(sample(-1)).toEqual([]);
    expect(sample(0)).toEqual([]);
    const full = sample(180);
    expect(full).toHaveLength(points.length);
    expect(sample(181).every((f, i) => f.p.every((v, k) => v !== full[i].p[k] && Math.abs(v - full[i].p[k]) < .01))).toBe(true);
    expect(sample(180, JSON.parse(JSON.stringify(stamp)))).toStrictEqual(full);
    expect(sample(180, { seed, born: 12345 }, 2)).toStrictEqual(full);
    expect(sample(180, { ...stamp, seed: seed + 1 })).not.toEqual(full);
    const ids = full.map(f => f.id);
    expect(new Set(ids).size).toBe(points.length);
    const seen = new Map<string, number>();
    let least = Infinity, low = 1, high = 0, contrast = 1, jump = 0;
    const variation = points.map(() => [Infinity, -Infinity]);
    let previous = sample(0);
    for (let age = 1; age <= 600; age++) {
      const now = sample(age);
      if (age >= 180) expect(now.map(f => f.id)).toStrictEqual(ids);
      let min = 1, max = 0;
      for (const [j, { id, p, pulse }] of now.entries()) {
        const i = ids.indexOf(id);
        if (!seen.has(id)) seen.set(id, age);
        if (!(pulse > 0 && pulse <= 1)) throw new Error('pulse outside range ' + id);
        for (let k = 0; k < 3; k++) {
          if (Math.abs(p[k] - points[i][k]) > [.14, .11, .15][k] + 1e-12) throw new Error('drift ' + id);
        }
        if (unit === 'escape' && p[1] < .2 - 1e-12) throw new Error('below crest allowance');
        const prev = previous.find(f => f.id === id);
        jump = Math.max(jump, Math.abs(pulse - (prev?.pulse ?? 0)));
        for (let k = 0; k < j; k++) {
          const q = now[k].p;
          least = Math.min(least, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]));
        }
        if (age >= 180) {
          variation[i][0] = Math.min(variation[i][0], pulse);
          variation[i][1] = Math.max(variation[i][1], pulse);
          min = Math.min(min, pulse);
          max = Math.max(max, pulse);
        }
      }
      if (age >= 180) { low = Math.min(low, min); high = Math.max(high, max); contrast = Math.min(contrast, max - min); }
      previous = now;
    }
    expect(sample(180)).toStrictEqual(full);
    expect(new Set(seen.values()).size).toBeGreaterThan(1);
    expect(jump).toBeLessThan(.1);
    expect(contrast).toBeGreaterThan(.05);
    expect(least).toBeGreaterThan(.17);
    expect(variation.every(([a, b]) => b - a > .5)).toBe(true);
    console.log('fireflies', unit, seed, 'ages 1..600 full by 180', full.length, 'onsets', [...seen.values()], { least, low, high, contrast, jump });
  });
});
