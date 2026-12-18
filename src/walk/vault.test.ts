import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Stream } from '../core/random.ts';
import { follow, slotAt } from '../scenes/logrun/blockout.ts';
import { withHandAt } from '../scenes/logrun/checks.ts';
import { goneSystem, takesOf } from '../scenes/logrun/takes.ts';
import { TOOL_IN_HAND, TOOL_RIDES } from '../scenes/logrun/words.ts';
import { batsAt, mechanism, placesOf, reach, system, UNIT, type RootsSlot } from '../scenes/roots/system.ts';
import type { TickInputs, Vec3, WorldState } from './contract.ts';
import { moveToward } from './drive.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from './state.ts';
import { allActs } from './table.ts';

const sources = readWalkSources(resolve(__dirname, '../..'));
const world = makeWorld(sources, [system]);
const bare = goneSystem(UNIT, placesOf);
const control = makeWorld(sources, [bare]);
const still = stillInputs(world);
const { seed, walk } = sources.config;
const slot = (state: WorldState) => slotOf<RootsSlot>(state, UNIT);
const cut = allActs(world.table).find(r => r.id === 'roots.curtains:cut:roots')!;
const thick = takesOf(sources, world.table, UNIT).find(t => t.thing === cut.thing)!.parts;
const gap = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

function standing(z: number, holding = false): WorldState {
  const state = makeState(world, seed, UNIT);
  const w = state.walker;
  const tools = Object.fromEntries(Object.keys(w.table.tools).map(t => [t, holding && t === cut.needs!.inHand![0] ? TOOL_IN_HAND : TOOL_RIDES]));
  const p: Vec3 = [0, 0, z];
  return { ...state, walker: { ...w, rig: { ...w.rig, p }, feet: p, table: { ...w.table, tools } } } as WorldState;
}

function hand(state: WorldState, part = thick[0], input = still) {
  return Object.keys(input.hands).reduce((i, h) => withHandAt(i, state.walker.rig, h, part.solid.centre), input);
}

// Compare each real tick to the unadorned cut mechanism on the same ground, without the new stamp.
function checked(state: WorldState, input: TickInputs) {
  function strip(s: WorldState) {
    const { vault, ...rest } = slot(s);
    return { ...s, slots: { ...s.slots, [UNIT]: rest } };
  }
  const saved = JSON.stringify(state);
  const result = stepState(world, state, input);
  const ref = stepState(control, strip(state), input);
  expect(JSON.stringify(state)).toBe(saved);
  expect(result.events).toStrictEqual(ref.events);
  expect(strip(result.state)).toStrictEqual(ref.state);
  expect(system.moving!(slot(result.state), result.state.tick, world)).toStrictEqual(bare.moving!(slot(ref.state), ref.state.tick, control));
  expect(reach(slot(result.state), world)).toStrictEqual(reach(slot(ref.state), control));
  return result;
}

describe('first disturbance of the vault', () => {
  it('requires the actual cut, either side, and keeps the first tick even across a simultaneous or later crossing', () => {
    expect(thick).toHaveLength(2);
    const empty = standing(-14.6);
    expect(slot(checked(empty, hand(empty)).state)).not.toHaveProperty('vault');
    for (const part of thick) {
      for (const z of [-14.6, -16.999]) {
        const s = checked(standing(z, true), still).state;
        expect(slot(s)).not.toHaveProperty('vault');
        const forward = { ...still, move: moveToward(world, s, still, [0, -18]) };
        const hit = checked(s, hand(s, part, forward));
        expect(hit.events.some(e => e.kind === 'table' && e.act === cut.id)).toBe(true);
        expect(hit.state.walker.feet[2] <= -17).toBe(z === -16.999);
        expect(slot(hit.state).vault).toStrictEqual({ born: hit.state.tick, seed });
        console.log('cut', UNIT, seed, s.preset, part.name, z, hit.state.tick, hit.state.walker.feet);
        let next = hit.state;
        for (let n = 0; next.walker.feet[2] > -17 && n < 180; n++) next = stepState(world, next, forward).state;
        expect(next.walker.feet[2]).toBeLessThanOrEqual(-17);
        expect(slot(next).vault).toEqual(slot(hit.state).vault);
      }
    }
  });

  it('crosses before the pass row; neither the row, a later cut nor a second crossing resets it', () => {
    let s = standing(-16.98, true);
    const go = (z: number) => ({ ...still, move: moveToward(world, s, still, [0, z]) });
    const first = checked(s, go(-17));
    s = first.state;
    expect(s.walker.feet[2]).toBe(-17);
    expect(first.events.some(e => e.kind === 'table')).toBe(false);
    expect(slot(s).at).toBe(cut.from);
    const stamp = { seed, born: s.tick };
    expect(slot(s).vault).toEqual(stamp);
    const later = checked(s, hand(s, thick[1])).state;
    expect(slot(later).at).toBe(cut.to);
    expect(slot(later).vault).toEqual(stamp);
    s = checked(s, go(-16)).state;
    expect(s.walker.feet[2]).toBeGreaterThan(-17);
    for (let n = 0; n < 60 && slot(s).at === cut.from; n++) s = checked(s, go(-18)).state;
    expect(slot(s).at).toBe('roots.thin');
    expect(slot(s).vault).toEqual(stamp);
    console.log('pass', UNIT, seed, s.preset, stamp.born, first.state.walker.feet, s.tick, s.walker.feet);
    s = standing(-17.01);
    expect(slot(checked(s, go(-16)).state)).not.toHaveProperty('vault');
    s = standing(-17);
    expect(slot(checked(s, go(-18)).state)).not.toHaveProperty('vault');
  });

  it('never infers a flight from a preset or a folded row; keeps a real one through setbacks and escape', () => {
    const back = setBackPresets(world).find(b => b.row.to === 'roots.cutWebs')!;
    for (const preset of [UNIT, back.name]) {
      const made = makeState(world, seed, preset);
      expect(slot(made)).not.toHaveProperty('vault');
      console.log('preset', seed, preset, made.tick, slot(made).at);
    }
    const s = standing(-14.6, true);
    const hit = checked(s, hand(s)).state;
    let kept = slot(hit);
    for (const at of ['roots.backInLogRun', cut.to, 'roots.rears', 'escape.roots', 'escape.logrun']) {
      const made = slotAt(mechanism, world, seed, at);
      expect(made).not.toHaveProperty('vault');
      expect(batsAt(made, hit.tick, world, walk.eyeHeightM)).toEqual([]);
      kept = follow(mechanism, kept, world, at);
      if (at === 'roots.rears') kept = system.putBack!(kept, { world, seed, tick: hit.tick, before: hit, walker: hit.walker, row: back.row, stream: (part) => new Stream(seed, UNIT + '/back/' + hit.tick + (part === undefined ? '' : '/' + part)) });
      expect(kept.vault).toEqual({ born: hit.tick, seed });
      expect(batsAt(kept, hit.tick + 177, world, walk.eyeHeightM)).toEqual([]);
    }
  });
});

const flight = (s: RootsSlot, tick: number) => batsAt(s, tick, world, walk.eyeHeightM);
const marked = (seed: number): RootsSlot => ({ at: cut.to, gone: [], vault: { seed, born: 37 } });

// Independent ruler along the specified track: cumulative distance at each clipped corner.
function track(s: number, far: boolean) {
  const points: Vec3[] = [[.43 * s, 5.44, -14.6], [-.38 * s, 3.86, -18.2], [.25, 6.24, -20.13], [.25, 6.25, -21.36]];
  if (far) points.push([.12, 5.4, -22.25], [-.06, 4.72, -23.15], [-.16, 4.48, -23.63], [-.04, 4.6, -23.93],
    [-.1, 4.54, -24.53], [-.14, 4.46, -24.81], [-.5, 4.52, -25.08], [-.49, 4.54, -25.27],
    [-.64, 4.65, -25.6], [-.55, 5.29, -26.2], [-.68, 5.34, -26.55], [-.98, 5.49, -27.03],
    [-.83, 5.45, -27.33], [-.45, 5.81, -27.3], [0, 6.34, -27.35], [0, 7.47, -27.35]);
  else points.push([0, 6.3, -21.8], [0, 7.47, -22.04]);
  const path = [points[0]];
  for (let i = 1; i < points.length; i++) {
    for (const a of [83, 17]) path.push(points[i].map((x, j) => (a * points[i - 1][j] + (100 - a) * x) / 100) as Vec3);
  }
  path.push(points[points.length - 1]);
  const cumulative = [0];
  for (let j = 1; j < path.length; j++) cumulative.push(cumulative[j - 1] + gap(path[j], path[j - 1]));
  return (u: number) => {
    const d = cumulative[cumulative.length - 1] * u;
    const j = cumulative.findIndex(x => x >= d);
    if (!j) return path[0];
    const f = (d - cumulative[j - 1]) / (cumulative[j] - cumulative[j - 1]);
    return path[j].map((x, k) => f * x + (1 - f) * path[j - 1][k]) as Vec3;
  };
}

describe('measured vault paths', () => {
  it('swaps lanes as a group, staggers eight paths by eight ticks, stays clear and leaves both holes', () => {
    const signs = new Set<number>();
    for (let k = seed; k < seed + 32 && signs.size < 2; k++) {
      const s = marked(k);
      const sign = Math.sign(flight(s, 37)[0].p[0]);
      if (signs.has(sign)) continue;
      signs.add(sign);
      const paths = Array.from({ length: 8 }, (_, i) => track(i % 2 ? -sign : sign, i < 2));
      let least = Infinity;
      const saved = JSON.stringify(s);
      const clone: RootsSlot = JSON.parse(saved);
      for (let age = -1; age <= 177; age++) {
        const flock = flight(s, 37 + age);
        expect(flight(clone, 37 + age)).toStrictEqual(flock);
        expect(batsAt(s, 37 + 2 * age, { ...world, tickSeconds: 1 / 120 }, walk.eyeHeightM)).toStrictEqual(flock);
        const ids = Array.from({ length: 8 }, (_, i) => i).filter(i => age >= i * 8 && age <= i * 8 + (i < 2 ? 168 : 96));
        expect(flock.map(b => b.i)).toEqual(ids);
        for (const { i, p } of flock) {
          const t = age - i * 8;
          expect(gap(p, paths[i](t / (i < 2 ? 168 : 96)))).toBeLessThan(1e-10);
          if (!t) expect(gap(p, [.43 * sign * (i % 2 ? -1 : 1), 5.44, -14.6])).toBeLessThan(1e-10);
          if (t === (i < 2 ? 168 : 96)) expect(gap(p, [0, 7.47, i < 2 ? -27.35 : -22.04])).toBeLessThan(1e-10);
          if (p[1] > 6.5) {
            expect(Math.abs(p[0] - (i < 2 ? 0 : .3))).toBeLessThan(.6);
            expect(Math.abs(p[2] - (i < 2 ? -27.1 : -21.95))).toBeLessThan(.8);
          }
          if (t > 0) {
            const prev = flight(s, 36 + age).find(b => b.i === i)!;
            expect(gap(p, prev.p)).toBeLessThan(.2);
          }
          for (const other of flock) if (i < other.i) least = Math.min(least, gap(p, other.p));
        }
      }
      expect(least).toBeGreaterThan(.58);
      expect(JSON.stringify(s)).toBe(saved);
      console.log('burst', s.at, k, sign, 'ticks 37..213, least gap m', least);
    }
    expect(signs.size).toBe(2);
  });

  it('allows one high second in each twelve after the burst, by room, seed and clearance', () => {
    const s = marked(seed);
    const starts = new Set<number>();
    const directions = new Set<number>();
    for (let w = 0; w < 12; w++) {
      const ticks = Array.from({ length: 720 }, (_, j) => 37 + 180 + w * 720 + j).filter(t => flight(s, t).length);
      expect(ticks).toHaveLength(60);
      const t = ticks[0];
      expect(ticks[59]).toBe(t + 59);
      starts.add(t % 720);
      const first = flight(s, t)[0].p;
      directions.add(Math.sign(first[0]));
      console.log('solo', seed, w, t, first);
      for (const at of ['roots.murals', 'roots.backInLogRun', 'escape.roots', 'escape.behindHallDoor', 'escape.logrun']) {
        const room = { ...s, at };
        const logs = at.toLowerCase().includes('logrun');
        const a = flight(room, t);
        expect(a).toHaveLength(1);
        const left: Vec3 = logs ? [-.9, 2.85, -8.74] : [-1.36, 4.2, -18.4];
        const right: Vec3 = logs ? [.95, 2.89, -8.74] : [1.34, 4.13, -19.4];
        expect(gap(a[0].p, first[0] < 0 ? left : right)).toBeLessThan(1e-10);
        expect(gap(flight(room, t + 59)[0].p, first[0] < 0 ? right : left)).toBeLessThan(1e-10);
        const sunk = (downM: number) => flight({ ...room, sink: { fromM: 0, downM } }, t);
        expect(sunk(.2)[0].p[1]).toBeCloseTo(a[0].p[1] - .2, 10);
        expect(sunk(4)).toEqual([]);
        expect(batsAt(room, t, world, 5)).toEqual([]);
      }
      expect(flight({ ...s, at: 'escape.heart' }, t)).toEqual([]);
      expect(flight({ at: s.at, gone: [] }, t)).toEqual([]);
    }
    expect(starts.size).toBeGreaterThan(1);
    expect(directions.size).toBe(2);
  });
});
