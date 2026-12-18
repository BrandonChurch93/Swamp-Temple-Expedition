import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { walkSeam } from '../../src/capture/walked.ts';
import { visitorTicks } from '../../src/capture/wild-cues.ts';
import { WorldRun } from '../../src/capture/world.ts';
import { schoolNumbers } from '../../src/creatures/fish.ts';
import { dist } from '../../src/creatures/math.ts';
import { systems as hands } from '../../src/hands/systems.ts';
import { areaOf, pointAt, shapeOf, solidOf } from '../../src/scenes/area.ts';
import { system as boardwalk } from '../../src/scenes/boardwalk/system.ts';
import { snakeAt, system as causeway, type CausewaySlot } from '../../src/scenes/causeway/system.ts';
import { brushAt, system as crossing, type CrossingSlot } from '../../src/scenes/crossing/system.ts';
import { ringsOf, system as flooded, type FloodedSlot } from '../../src/scenes/flooded/system.ts';
import { glideTicks, system as landing, type LandingSlot } from '../../src/scenes/landing/system.ts';
import { areaOf as roomOf } from '../../src/scenes/logrun/blockout.ts';
import type { TickEvent, TickInputs, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { awayFrom, moveToward } from '../../src/walk/drive.ts';
import { inRig, topOf } from '../../src/walk/geometry.ts';
import { shoalAt } from '../../src/walk/shoal.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld, slotOf, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const src = readWalkSources(resolve(__dirname, '../..'));
const { seed, clock: { tickHz: hz } } = src.config;
const seam = (w: World) => walkSeam(w, [], { roundSides: 8 });
const combined = seam(makeWorld(src, gatherSystems()));
const names = { L03: 'frogs', C06: 'things under the water', C07: 'snake', C08: 'snake', C09: 'small fish' };
type Id = keyof typeof names;
const native = (cue: Id) => ({ kind: 'cue', cue, from: names[cue] + '/-1' });
type Cue = Extract<TickEvent, { kind: 'cue' }>;
const cues = (events: readonly unknown[]) => (events as TickEvent[]).filter((e): e is Cue => e.kind === 'cue' && Object.hasOwn(names, e.cue));
const ids = (events: readonly unknown[]) => cues(events).map(e => e.cue);

function route(w: World, preset: string) {
  const real = seam(w);
  const run = new WorldRun(real, seed, preset, hz);
  const hits: [number, string, Vec3 | undefined][] = [];
  const tell = visitorTicks(events => {
    for (const e of cues(events)) hits.push([run.tick, e.cue, e.p]);
  });
  const step = (input: TickInputs) => {
    const state = run.drive(input);
    const raw = Object.freeze(run.eventsAt(run.tick));
    const before = JSON.stringify([state, raw]);
    const projected = real.visitorEvents!(state, raw);
    tell(run);
    tell(run);
    expect(JSON.stringify([state, run.eventsAt(run.tick)])).toBe(before);
    if (cues(projected).length) {
      expect(combined.visitorEvents!(state, raw)).toEqual(projected);
      expect(cues(real.visitorEvents!(state, [...raw, { kind: 'setBack' }]))).toEqual([]);
      const away = { ...state, walker: { ...state.walker, table: { ...state.walker.table, at: 'heart.chamber' } } };
      expect(cues(real.visitorEvents!(away, raw))).toEqual([]);
    }
    return state;
  };
  const walk = (stop: number) => {
    const [x, , z] = pointAt(src, preset, stop);
    const input = stillInputs(w);
    return () => step({ ...input, move: moveToward(w, run.state, input, [x, z]) });
  };
  return { run, step, hits, walk, raw: () => ids(run.events().map(e => e.event)) };
}

describe('visitor water cues from live scene samples', () => {
  it('gives each jumping foot its one surface tick, not an approach or preset', () => {
    const w = makeWorld(src, [landing]);
    const r = route(w, 'landing');
    const surface = topOf(w.ground.waters[0].shape);
    const still = stillInputs(w);
    while (r.run.tick < glideTicks(src)) r.step(still);
    expect(r.hits).toEqual([]);
    const go = r.walk(1);
    const expected: unknown[] = [];
    for (let i = 0; i < 5 * hz; i++) {
      const s = go();
      for (const foot of slotOf<LandingSlot>(s, 'landing').frogs?.feet ?? []) {
        if (foot && foot[1] === surface) expected.push([s.tick, 'L03', foot]);
      }
    }
    expect(expected).toHaveLength(2);
    expect(r.hits).toEqual(expected);
    console.log('frog contacts', r.hits, 'raw', r.raw());
  });

  it('leaves one recorded brush but delivers both underwater births, even on a restart', () => {
    const w = makeWorld(src, [{ name: boardwalk.name, ground: boardwalk.ground, make: () => null, step: s => s }, crossing]);
    const r = route(w, 'crossing');
    const expected: unknown[] = [];
    for (const stop of [1, 2]) {
      const go = r.walk(stop);
      const [x, , z] = pointAt(src, 'crossing', stop);
      for (let i = 0; i < 700 && awayFrom(r.run.state, [x, z]) > 1e-6; i++) {
        const s = go();
        const slot = slotOf<CrossingSlot>(s, 'crossing');
        if (slot?.active?.born !== s.tick) continue;
        const sample = brushAt(slot, s.tick, w)!;
        expect(sample.shadow[1]).toBeLessThan(sample.ripple[1]);
        expected.push([s.tick, 'C06', sample.shadow]);
      }
    }
    expect(r.raw()).toEqual(['C06']);
    expect(expected).toHaveLength(2);
    expect(r.hits).toEqual(expected);
    const again = route(w, 'crossing');
    const go = again.walk(1);
    for (let i = 0; i < r.hits[0][0]; i++) go();
    expect(again.hits).toEqual([r.hits[0]]);
    console.log('brush births', r.hits, 'raw', r.raw());
  });

  it('separates the two recorded snake cues by the nose reaching the water', () => {
    const w = makeWorld(src, [causeway]);
    const surface = topOf(shapeOf(solidOf(areaOf(src, 'causeway'), 'Swamp water, causeway left')));
    const r = route(w, 'causeway');
    const go = r.walk(2);
    const expected: unknown[] = [];
    r.step(stillInputs(w));
    for (let i = 1; i < 6 * hz; i++) {
      const s = go(), born = slotOf<CausewaySlot>(s, 'causeway').snakeBorn;
      if (born === undefined) continue;
      const nose = snakeAt(src, s.tick - born)![0];
      if (born === s.tick) expected.push([s.tick, 'C07', nose]);
      if (nose[1] === surface) expected.push([s.tick, 'C08', nose]);
    }
    expect(r.raw()).toEqual(['C07', 'C08']);
    expect(expected).toHaveLength(2);
    expect(r.hits).toEqual(expected);
    expect(r.hits[1][0]).toBeGreaterThan(r.hits[0][0]);
    console.log('snake nose', r.hits, 'raw', r.raw());
  });

  it('needs the hand and submerged eyes together, not duck alone or eyes lowered later', () => {
    const w = makeWorld(src, [flooded, ...hands]);
    const area = roomOf(src, 'flooded');
    const ring = ringsOf(src, w.table).find(r => r.thing === 'ring 1')!.part.solid.centre as Vec3;
    const kerb = area.path.reduce((a, b) => dist(a.p as Vec3, ring) < dist(b.p as Vec3, ring) ? a : b).p;
    const reach = (r: ReturnType<typeof route>, near: boolean, duck: boolean) => {
      const input = stillInputs(w);
      const eyes = duck ? area.water_level_y! - schoolNumbers().lengthMostM : kerb[1] + src.config.walk.eyeHeightM;
      input.head.p = inRig([kerb[0], eyes, kerb[2]], r.run.state.walker);
      input.hands.main.p = inRig(near ? ring : [kerb[0], ring[1], kerb[2]], r.run.state.walker);
      return r.step(input);
    };
    const r = route(w, 'flooded');
    reach(r, false, true);
    expect(r.raw()).toEqual(['C09']);
    expect(r.hits).toEqual([]);
    const s = reach(r, true, true);
    const flight = slotOf<FloodedSlot>(s, 'flooded').shoal!;
    expect(flight.startTick).toBe(s.tick);
    const fish = shoalAt(w, seed, s.tick, flight);
    const centre = [0, 1, 2].map(i => fish.reduce((sum, f) => sum + f.p[i], 0) / fish.length);
    reach(r, true, true);
    expect(r.hits).toEqual([[s.tick, 'C09', centre]]);
    const dry = route(w, 'flooded');
    expect(slotOf<FloodedSlot>(reach(dry, true, false), 'flooded').shoal?.startTick).toBe(1);
    reach(dry, true, true);
    expect(dry.hits).toEqual([]);
    console.log('fish scatter', r.hits, 'raw', r.raw());
  });

  it('filters exact installed pairs only, including null crossing, and keeps the bat seam', () => {
    const raw = Object.freeze([native('C06'), native('C07'), native('L03'), native('C08'), native('C09')]);
    const bare = seam(makeWorld(src, []));
    const s = bare.make(seed, 'crossing');
    expect(bare.visitorEvents?.(s, raw) ?? raw).toBe(raw);
    const other = [{ ...native('C06'), from: 'other' }, { ...native('C06'), cue: 'L03' }, { kind: 'table' }];
    const one = seam(makeWorld(src, [crossing]));
    const start = one.make(seed, 'crossing');
    expect(start.slots.crossing).toBeNull();
    expect(one.visitorEvents!(start, other)).toBe(other);
    expect(one.visitorEvents!(start, raw)).toEqual(raw.slice(1));
    const all = combined.make(seed, 'roots');
    expect(combined.visitorEvents!(all, [...raw, { kind: 'cue', from: 'bats/-1', cue: 'L11' }])).toEqual([]);
    expect(combined.visitorEvents!(all, other)).toBe(other);
  });
});
