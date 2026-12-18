import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { areaOf, pointAt, shapeOf, solidOf } from '../scenes/area.ts';
import { reach, snakeAt, system, UNIT, type CausewaySlot } from '../scenes/causeway/system.ts';
import { stepCut } from '../scenes/cut.ts';
import type { System, TickContext, Vec3, WorldState } from './contract.ts';
import { moveToward } from './drive.ts';
import { inside, topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from './state.ts';

const sources = readWalkSources(resolve(__dirname, '../..'));
const area = areaOf(sources, UNIT);
const shape = (name: string) => shapeOf(solidOf(area, name));
const water = shape('Swamp water, causeway left');
const bed = shape('Bed beside the causeway');
const wing = shape('Head platform, left wing');
const plinth = shape('Plinth of the near left head');
const slot = (s: WorldState) => slotOf<CausewaySlot>(s, UNIT);
const seed = sources.config.seed;
const gap = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

// Independent distance oracle on the fall: integral of sqrt(1.8² + (8u)²).
function distance(u: number) {
  return u * Math.hypot(1.8, 8 * u) / 2 + 1.8 ** 2 / 16 * Math.asinh(8 * u / 1.8);
}

describe('one snake on the near left head', () => {
  it('rests on the measured shelf, follows the bend by length and takes one lane all the way down', () => {
    const rest = snakeAt(sources)!;
    const saved = JSON.stringify(rest);
    expect(rest).toStrictEqual(snakeAt(sources, 0));
    expect(snakeAt(sources, -1)).toBeUndefined();
    expect(snakeAt(sources, 61)).toBeUndefined();
    expect(snakeAt(sources, 62)).toBeUndefined();
    for (let age = 0; age <= 60; age++) {
      const body = snakeAt(sources, age)!;
      expect(body).toHaveLength(29);
      expect(snakeAt(sources, age)).toStrictEqual(body);
      const u = age / 55;
      expect(body[0][0]).toBeCloseTo(-4.3 - 1.8 * u, 12);
      expect(body[0][1]).toBeCloseTo(2.8 - 4 * u * u, 12);
      expect(body[0][2]).toBeCloseTo(17.875, 12);
      let length = 0;
      body.forEach(([x, y, z], i) => {
        const along = distance(u) - i * 0.025;
        if (along >= 0) {
          const t = (-4.3 - x) / 1.8;
          expect(distance(t)).toBeCloseTo(along, 5);
          expect(y).toBeCloseTo(2.8 - 4 * t * t, 10);
          expect(z).toBeCloseTo(17.875, 12);
        } else {
          expect(y).toBeCloseTo(2.8, 12);
          if (-along <= Math.PI * 0.05 / 2) {
            expect(x).toBeCloseTo(-4.3 + 0.05 * Math.sin(-along / 0.05), 5);
            expect(z).toBeCloseTo(17.875 + 0.05 * (1 - Math.cos(-along / 0.05)), 5);
          } else {
            const b = z - 17.925;
            expect(b).toBeGreaterThan(0);
            expect(b).toBeLessThan(0.7 - Math.PI * 0.05 / 2);
            expect(x).toBeCloseTo(-4.25 - 0.03 * Math.sin(2 * Math.PI * b / 0.6) ** 2, 10);
          }
        }
        if (i) {
          const chord = gap(body[i - 1], body[i]);
          expect(chord).toBeGreaterThan(0.024);
          expect(chord).toBeLessThanOrEqual(0.025001);
          length += chord;
        }
        expect(inside(water, x, z)).toBe(true);
        expect(y).toBeGreaterThan(topOf(bed));
        if (inside(wing, x, z)) expect(y).toBeGreaterThan(topOf(wing));
        if (inside(plinth, x, z)) expect(y).toBeGreaterThan(topOf(plinth));
        if (age < 55) expect(y).toBeGreaterThan(topOf(water));
        if (age === 60) expect(y).toBeLessThan(topOf(water));
      });
      expect(length).toBeGreaterThan(0.698);
      expect(length).toBeLessThanOrEqual(0.70001);
      if (age === 55) {
        expect(body[0][0]).toBeCloseTo(-6.1, 12);
        expect(body[0][1]).toBe(topOf(water));
        expect(body[1][1]).toBeGreaterThan(topOf(water));
      }
    }
    expect(JSON.stringify(rest)).toBe(saved);
  });

  it('begins only at the real walk up; the rest of the walk, vines, reach and events match exactly', () => {
    const world = makeWorld(sources, [system]);
    const plain: System<CausewaySlot> = { ...system, step: (s, t) => ({ vines: stepCut(s.vines, t, UNIT) }) };
    const control = makeWorld(sources, [plain]);
    const still = stillInputs(world);
    const stop = pointAt(sources, UNIT, 2);
    let state = makeState(world, seed, UNIT);
    let other = makeState(control, seed, UNIT);
    expect(state.walker.table.at).toBe('causeway.flight');
    expect(slot(state)).not.toHaveProperty('snakeBorn');
    let born: number | undefined;
    for (let n = 0; n < 6 * sources.config.clock.tickHz; n++) {
      const input = n === 0 ? still : { ...still, move: moveToward(world, state, still, [stop[0], stop[2]]) };
      const before = JSON.stringify(slot(state));
      const next = stepState(world, state, input);
      const ref = stepState(control, other, input);
      expect(JSON.stringify(slot(state))).toBe(before);
      expect(next.events).toStrictEqual(ref.events);
      if (next.events.some(e => e.kind === 'table' && e.act === 'causeway.flight:walk')) {
        expect(born).toBeUndefined();
        expect(state.walker.table.at).toBe('causeway.flight');
        expect(next.state.walker.table.at).toBe('causeway.vines');
        expect(stepState(world, state, input)).toStrictEqual(next);
        born = n + 1;
        expect(next.state.tick).toBe(born);
      }
      state = next.state;
      other = ref.state;
      const { snakeBorn } = slot(state);
      const expected = { ...slot(other) };
      if (born !== undefined && other.tick <= born + 60) expected.snakeBorn = born;
      if (born !== undefined && other.tick >= born + 55 && other.tick <= born + 55 + 1080) {
        expected.snakeHit = { bornTick: born + 55, at: [-6.1, -1.2, 18.6 - 1.8 / 2 + 0.7 / 4] };
      }
      expect(state).toStrictEqual({ ...other, slots: { ...other.slots, [UNIT]: expected } });
      expect(system.moving!(slot(state), state.tick, world)).toStrictEqual(plain.moving!(slot(other), other.tick, control));
      expect(reach(slot(state), world)).toStrictEqual(reach(slot(other), control));
      if (born !== undefined && state.tick - born <= 60) {
        expect(snakeBorn).toBe(born);
        const body = snakeAt(sources, state.tick - snakeBorn!)!;
        expect(body.every(p => Math.abs(p[0] - state.walker.feet[0]) > sources.config.walk.bodyWidthM)).toBe(true);
        if (state.tick - born === 55) expect(body[0][1]).toBe(topOf(water));
        if (state.tick - born === 60) expect(body.at(-1)![1]).toBeLessThan(topOf(water));
      }
      if (born !== undefined && state.tick === born + 62) return;
    }
    throw new Error('missing approach or cleanup');
  });

  it('keeps the same birth across a cut, clears on reset or exit and never starts at a shortcut or return', () => {
    let ctx!: TickContext;
    const tap: System<CausewaySlot> = { ...system, step(s, t) { ctx = t; return system.step(s, t); } };
    const world = makeWorld(sources, [tap]);
    const first = makeState(world, seed, UNIT);
    expect(slot(makeState(world, seed, 'gate'))).not.toHaveProperty('snakeBorn');
    stepState(world, first, stillInputs(world));
    const change = (s: CausewaySlot, from: string, to: string, tick: number) => {
      const prior = { ...first.walker.table, at: from };
      const before = { ...first, tick: tick - 1, walker: { ...first.walker, table: prior } };
      return system.step(s, { ...ctx, tick, before, table: () => ({ ...prior, at: to }) });
    };
    const base = slot(first);
    const active = change(base, 'causeway.flight', 'causeway.vines', 10);
    expect(active.snakeBorn).toBe(10);
    expect(change(active, 'causeway.flight', 'causeway.vines', 11).snakeBorn).toBe(10);
    const opened = change(active, 'causeway.vines', 'causeway.open', 12);
    expect(opened.vines.cut).toBe(true);
    expect(opened.snakeBorn).toBe(10);
    expect(change(opened, 'causeway.open', 'gate.vines', 13)).not.toHaveProperty('snakeBorn');
    expect(system.putBack!(active, { ...ctx, row: setBackPresets(world)[0].row })).toStrictEqual(base);
    for (const [from, to] of [['causeway.vines', 'causeway.vines'], ['causeway.vines', 'causeway.open'],
      ['causeway.flight', 'causeway.open'], ['crossing.shallows', 'causeway.flight'], ['gate.backFlight', 'gate.backCauseway']]) {
      expect(change(base, from, to, 10)).not.toHaveProperty('snakeBorn');
    }
  });
});
