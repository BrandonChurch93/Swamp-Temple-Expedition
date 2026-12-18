import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { schoolNumbers, schoolOf } from '../creatures/fish.ts';
import { dist, turned } from '../creatures/math.ts';
import { systems as hands } from '../hands/systems.ts';
import { heldAt, ringsOf, system, UNIT, type FloodedSlot } from '../scenes/flooded/system.ts';
import { areaOf, solidOf, waterSurfaceOf } from '../scenes/area.ts';
import type { HandName, Vec3, WorldState } from './contract.ts';
import { inRig } from './geometry.ts';
import { shoalAt } from './shoal.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from './state.ts';

const sources = readWalkSources(resolve(__dirname, '../..'));
const world = makeWorld(sources, [system, ...hands]);
const seed = sources.config.seed;
const area = areaOf(sources, UNIT);
const water = solidOf(area, 'Water of the flooded room');
const surface = water.centre[1] + water.size![1] / 2;
const first = ringsOf(sources, world.table).find(r => r.thing === 'ring 1')!;
const ring = first.part.solid.centre as Vec3;
const kerb = area.path.reduce((a, b) => dist(a.p as Vec3, ring) < dist(b.p as Vec3, ring) ? a : b).p;
const start = makeState(world, seed, UNIT);
const room = (state: WorldState) => slotOf<FloodedSlot>(state, UNIT);
const cycle = sources.config.clock.tickHz / schoolNumbers().swayHz;

// From the wade stop to the kerb stop. Give the rig the desired world positions, not a made-up slot:
// the production pull sees the hands system's preceding palm, and needs a new grip on the next tick.
function reach(before: WorldState, hand: HandName, point: Vec3, grip = false, duck = true) {
  const input = stillInputs(world);
  const eyes = duck ? surface - schoolNumbers().lengthMostM : kerb[1] + sources.config.walk.eyeHeightM;
  input.head.p = inRig([kerb[0], eyes, kerb[2]], before.walker);
  input.hands[hand].p = inRig(point, before.walker);
  input.grip[hand] = grip;
  return stepState(world, before, input);
}

describe('one school at the first ring', () => {
  it('matches the upper face of the water and refuses a missing surface even with the solid present', () => {
    expect(water.kind).toBe('water');
    expect(water.shape).toBe('box');
    expect(waterSurfaceOf(area)).toBe(surface);
    const { id, unit, name, path, obstacles, solids } = area;
    expect(() => waterSurfaceOf({ id, unit, name, path, obstacles, solids })).toThrow(/surface/);
  });

  const far: Vec3 = [kerb[0], ring[1], kerb[2]];
  const dry: Vec3 = [ring[0], surface + schoolNumbers().lengthMostM, ring[2]];
  for (const hand of ['main', 'other'] as const) {
    it(`keeps duck and pull separate from the ${hand} palm's approach`, () => {
      const original = JSON.stringify(start);
      const duck = reach(start, hand, far);
      expect(duck.state.walker.table.at).toBe('flooded.under');
      expect(duck.events.filter(e => e.kind === 'cue' && e.from === 'small fish/-1')).toHaveLength(1);
      expect(room(duck.state)).toStrictEqual({ ...room(start), at: 'flooded.under' });
      expect(room(reach(start, hand, dry).state)).toStrictEqual(room(duck.state));
      const near = reach(duck.state, hand, ring);
      expect(dist(near.state.walker.hands[hand].p, ring)).toBeLessThan(1e-10);
      expect(near.state.walker.feet[2]).toBeCloseTo(kerb[2], 10);
      const flight = room(near.state).shoal!;
      expect(flight.startTick).toBe(near.state.tick);
      expect(near.state.walker.table.at).toBe('flooded.under');
      const pull = reach(near.state, hand, ring, true);
      expect(pull.state.walker.table.at).toBe('flooded.under1');
      expect(heldAt(world, room(pull.state).at)).toEqual([first.part.part]);
      expect(room(pull.state).shoal).toStrictEqual(flight);
      expect([...near.events, ...pull.events].filter(e => e.kind === 'cue' && e.from === 'small fish/-1')).toEqual([]);
      expect(reach(near.state, hand, ring, true)).toStrictEqual(pull);
      expect(JSON.stringify(start)).toBe(original);

      // Leave the closed hand there beyond regrouping. A withdrawal and a new approach rearm it.
      let held = pull.state;
      for (let age = 2; age <= 3 * cycle + 1; age++) {
        held = reach(held, hand, ring, true).state;
        expect(held.tick).toBe(flight.startTick + age);
        expect(held.walker.table.at).toBe('flooded.under1');
        if (held.tick < flight.startTick + 3 * cycle) expect(room(held).shoal).toStrictEqual(flight);
        else expect(room(held)).not.toHaveProperty('shoal');
      }
      const back = reach(held, hand, far, true).state;
      expect(room(back)).not.toHaveProperty('shoal');
      expect(room(reach(back, hand, ring, true).state).shoal?.startTick).toBe(back.tick + 1);
    });
  }

  it('responds with eyes up, persists through withdrawal, and clears on exit or set-back', () => {
    const near = reach(start, 'other', ring, false, false).state;
    expect(near.walker.table.at).toBe('flooded.foot');
    const active = room(near);
    expect(active.shoal?.startTick).toBe(near.tick);
    expect(room(reach(near, 'other', dry).state).shoal).toStrictEqual(active.shoal);
    const away = makeState(world, seed, 'roots');
    const old = { ...away, slots: { ...away.slots, [UNIT]: active } };
    const quiet = stepState(world, away, stillInputs(world)).state;
    expect(JSON.stringify(room(stepState(world, old, stillInputs(world)).state))).toBe(JSON.stringify(room(quiet)));
    const row = setBackPresets(world)[0].row;
    const reset = system.putBack!(active, { world, seed, tick: near.tick + 1, before: near, walker: away.walker, row,
      stream: () => { throw new Error('reset used a stream'); } });
    expect(reset).not.toHaveProperty('shoal');
    expect(active.shoal?.startTick).toBe(near.tick);
  });

  it('turns together, parts from the hand and regroups exactly, independent of query order', () => {
    const flight = room(reach(start, 'main', ring).state).shoal!;
    const tick = flight.startTick + cycle;
    const rest = shoalAt(world, seed, tick);
    const peak = shoalAt(world, seed, tick, flight);
    expect(peak.length).toBe(schoolOf(seed).length);
    const span = (poses: typeof rest) => Math.max(...poses.map(p => p.p[2])) - Math.min(...poses.map(p => p.p[2]));
    expect(span(peak)).toBeGreaterThan(span(rest));
    for (const [i, fish] of peak.entries()) {
      expect(dist(fish.p, ring)).toBeGreaterThan(dist(rest[i].p, ring));
      expect(turned(rest[i].q, [0, 0, 1])[0]).toBeGreaterThan(0);
      expect(turned(fish.q, [0, 0, 1])[0]).toBeLessThan(0);
    }
    const end = flight.startTick + 3 * cycle;
    expect(shoalAt(world, seed, end, flight)).toStrictEqual(shoalAt(world, seed, end));
    expect(shoalAt(world, seed + 1, tick, flight)).not.toStrictEqual(peak);
    const saved = JSON.stringify(peak);
    peak[0].p[0] = Infinity;
    expect(JSON.stringify(shoalAt(world, seed, tick, JSON.parse(JSON.stringify(flight))))).toBe(saved);
  });

  it('keeps whole fish in the deep main pool and clear of stone through every phase', () => {
    const solid = (name: string) => area.solids.find(s => s.name === name)!;
    const pool = solid('Floor of the deep pool, main part');
    const head = solid('Ring head under the surface, in the pool');
    const lip = solid('Kerb along the landing');
    const pad = schoolNumbers().lengthMostM / 2;
    const left = pool.centre[0] - pool.size![0] / 2;
    const right = head.centre[0] - head.size![0] / 2;
    const front = lip.centre[2] - lip.size![2] / 2;
    const rear = pool.centre[2] - pool.size![2] / 2;
    const { longM, wideM } = schoolNumbers();
    const contacts: Vec3[] = [ring, [right - longM, ring[1], front - wideM / 2],
      [right - longM, ring[1], front - wideM], [right - longM / 2, ring[1], front - wideM]];
    for (const p of contacts) {
      const flight = room(reach(start, 'other', p).state).shoal!;
      expect(flight.startTick).toBe(1);
      expect(Math.sign(flight.dx)).toBe(p[0] < right - longM / 2 - 2 * pad ? 1 : -1);
      for (const s of [seed, 1, 42]) {
        let clearance = Infinity;
        for (let age = 0; age <= 3 * cycle; age++) {
          for (const { p: [x, y, z] } of shoalAt(world, s, flight.startTick + age, flight)) {
            clearance = Math.min(clearance, x - left, right - x, front - z, z - rear, surface - y - 0.5, 1.5 - (surface - y));
          }
        }
        expect(clearance).toBeGreaterThanOrEqual(pad);
      }
    }
  });
});

describe('recorded first-ring reaches in world metres', () => {
  // Saved palm positions, not a replay. Use the same rig and grip edge as the centre reach above.
  const arrival: Vec3 = [0.12317790765744452, -1.9000000000000001, -33.073387073892846];
  const miss: Vec3 = [0.0037139067635410528, -1.87, -32.747801247622306];
  const grips: [string, Vec3][] = [
    ['STAIR1', [0.20302690307357682, -1.87, -33.2460837383975]],
    ['BUTTON1', [0.1974808023066888, -1.87, -33.232218486480015]],
    ['SMOOTH', [0.20493337521219435, -1.87, -33.30470156681517]],
  ];
  for (const hand of ['main', 'other'] as const) for (const [name, point] of grips) {
    it(`parts once for ${hand} at ${name}, not on arrival or the early miss`, () => {
      let state = start;
      for (const p of [arrival, miss]) {
        state = reach(state, hand, p).state;
        expect(dist(state.walker.hands[hand].p, p)).toBeLessThan(1e-10);
        expect(state.walker.table.at).toBe('flooded.under');
        expect(room(state)).not.toHaveProperty('shoal');
      }
      const open = reach(state, hand, point).state;
      expect(dist(open.walker.hands[hand].p, point)).toBeLessThan(1e-10);
      expect(open.walker.grip[hand]).toBe(false);
      expect(open.walker.table.at).toBe('flooded.under');
      const flight = room(open).shoal!;
      expect(flight.startTick).toBe(open.tick);
      state = reach(open, hand, point, true).state;
      expect(state.walker.grip[hand]).toBe(true);
      expect(state.walker.table.at).toBe('flooded.under1');
      expect(heldAt(world, room(state).at)).toEqual([first.part.part]);
      expect(room(state).shoal).toStrictEqual(flight);
      for (let age = 2; age <= 3 * cycle + 1; age++) {
        state = reach(state, hand, point, true).state;
        expect(state.tick).toBe(open.tick + age);
        expect(state.walker.table.at).toBe('flooded.under1');
        if (age < 3 * cycle) expect(room(state).shoal).toStrictEqual(flight);
        else expect(room(state)).not.toHaveProperty('shoal');
      }
      const withdrawn = reach(state, hand, arrival).state;
      expect(room(withdrawn)).not.toHaveProperty('shoal');
      const returned = reach(withdrawn, hand, point).state;
      expect(room(returned).shoal?.startTick).toBe(withdrawn.tick + 1);
      expect(returned.walker.table.at).toBe('flooded.under1');
    });
  }
});
