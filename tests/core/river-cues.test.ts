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
import { setBackPresets, stepState } from '../../src/walk/state.ts';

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

describe('visitor M15 follows the last hand to open, not the catch', () => {
  const w = makeWorld(src, [flooded]);
  const real = seam(w);
  const project = real.visitorEvents!;
  const begin = () => new WorldRun(real, seed, 'flooded', hz);
  const ring = (n: number) => ringsOf(src, w.table).find(r => r.thing === `ring ${n}`)!.part.solid;
  const source = (at: string, n: number) => `flooded.${at}:pull:ring ${n}`;
  const returned = (at: string, n: number) => ({
    kind: 'cue', cue: 'M15', from: source(at, n), p: ring(n).centre.map((v, i) => v + ring(n).travel![i]),
  });
  const echoes = (list: readonly unknown[]) => (list as readonly TickEvent[]).filter((e): e is Cue => e.kind === 'cue' && e.cue === 'M15');
  // A negative number approaches with fingers open, five closes away from all rings.
  function input(s: WorldState, main: number, other: number, duck = false) {
    const next = stillInputs(w);
    if (duck) next.head.p[1] = src.config.walk.eyeHeightM / 4;
    for (const hand of ['main', 'other'] as const) {
      const n = hand === 'main' ? main : other;
      next.grip[hand] = n > 0;
      next.hands[hand].p = !n || n === 5 ? [0, 3, 0] : inRig(ring(Math.abs(n)).centre as Vec3, s.walker);
    }
    return next;
  }
  function drive(run: ReturnType<typeof begin>, main: number, other: number, duck = false) {
    const before = run.state;
    const saved = JSON.stringify(before);
    const s = run.drive(input(before, main, other, duck));
    const raw = Object.freeze(run.eventsAt(run.tick));
    const record = JSON.stringify([s, raw, run.events()]);
    const projected = project(s, raw);
    expect(combined.visitorEvents!(s, raw)).toStrictEqual(projected);
    expect(project(s, raw)).toStrictEqual(projected);
    expect(JSON.stringify([s, run.eventsAt(run.tick), run.events()])).toBe(record);
    expect(JSON.stringify(before)).toBe(saved);
    return { s, raw, projected, heard: echoes(projected), recorded: echoes(raw).map(e => e.from) };
  }

  it('keeps the pull on record, delivers the return once even on an empty tick, and replays from earlier snapshots', () => {
    const heard: Cue[] = [];
    const tell = visitorTicks(batch => heard.push(...echoes(batch)));
    for (const main of [true, false]) {
      const run = begin();
      const close = input(run.state, main ? 2 : 0, main ? 0 : 2);
      const open = input(run.state, 0, 0);
      run.add([{ tick: 0, ...close }, { tick: 2, ...open }]);
      const pulled = run.goTo(1);
      const raw = Object.freeze(run.eventsAt(1));
      expect(echoes(raw).map(e => e.from)).toEqual([source('foot', 2)]);
      expect((raw as TickEvent[]).flatMap(e => e.kind === 'cue' && e.from === source('foot', 2) ? [e.cue] : [])).toEqual(['M13', 'M14', 'M15']);
      const record = JSON.stringify([pulled, run.events()]);
      tell(run);
      expect(project(pulled, raw)).toEqual(raw.filter(e => e !== echoes(raw)[0]));
      expect(JSON.stringify([pulled, run.events()])).toBe(record);
      run.goTo(2);
      tell(run);
      const opened = run.goTo(3);
      const before = JSON.stringify([opened, run.events()]);
      expect(echoes(run.eventsAt(3))).toEqual([]);
      expect(project(opened, [])).toStrictEqual([returned('foot', 2)]);
      tell(run);
      tell(run);
      expect(JSON.stringify([opened, run.events()])).toBe(before);
      expect(echoes(project(run.goTo(4), []))).toEqual([]);
      tell(run);
      expect(run.goTo(0).tick).toBe(0);
      expect(run.goTo(3)).toStrictEqual(opened);
      expect(JSON.stringify([opened, run.events()])).toBe(before);
      expect(echoes(project(run.state, []))).toStrictEqual([returned('foot', 2)]);
      expect(echoes(run.events().map(e => e.event))).toStrictEqual(echoes(raw));
    }
    expect(heard).toStrictEqual([returned('foot', 2), returned('foot', 2)]);
  });

  it('keeps the submerged pull, fish and all later catches separate through the open door', () => {
    const run = begin();
    drive(run, 0, 0, true);
    const first = drive(run, 1, 0, true);
    expect(first.recorded).toEqual([source('under', 1)]);
    expect(first.heard).toEqual([]);
    expect(ids(first.projected)).toEqual(['C09']);
    expect((first.raw as TickEvent[]).flatMap(e => e.kind === 'cue' && e.from === source('under', 1) ? [e.cue] : [])).toEqual(['M13', 'M18', 'M15']);
    expect(drive(run, 0, 0, true).heard).toStrictEqual([returned('under', 1)]);
    drive(run, 0, 0);
    for (const n of [2, 3, 4]) {
      const at = `catch${n - 1}`;
      const pull = drive(run, 0, n);
      expect(pull.recorded).toEqual([source(at, n)]);
      expect(pull.heard).toEqual([]);
      expect(pull.projected).toStrictEqual(pull.raw.filter(e => e !== echoes(pull.raw)[0]));
      if (n === 4) {
        expect(pull.s.walker.table.at).toBe('flooded.open');
        const seconds = (src.config.units as unknown as Record<string, { build: { doorSinkSeconds: number } }>).flooded.build.doorSinkSeconds;
        for (let i = 0; i < Math.round(seconds * hz); i++) {
          run.drive(input(run.state, 0, 4));
          expect(echoes(project(run.state, run.eventsAt(run.tick)))).toEqual([]);
        }
        expect(slotOf<FloodedSlot>(run.state, 'flooded').share).toBe(1);
      }
      expect(drive(run, 0, 0).heard).toStrictEqual([returned(at, n)]);
    }
  });

  it('selects the actual final owner on a repeated part, resolves ties main first and silences same-tick takeover', () => {
    for (const mainFirst of [true, false]) {
      const run = begin();
      drive(run, 0, 0, true);
      const a = drive(run, mainFirst ? 1 : 0, mainFirst ? 0 : 1, true);
      const b = drive(run, 1, 1, true);
      expect(a.recorded).toEqual([source('under', 1)]);
      expect(b.recorded).toEqual([source('under1', 1)]);
      expect(b.s.walker.table.at).toBe('flooded.under');
      expect([...a.heard, ...b.heard]).toEqual([]);
      for (const keepMain of [true, false]) {
        const one = real.step(b.s, input(b.s, keepMain ? 1 : 0, keepMain ? 0 : 1, true));
        expect(echoes(project(one.state, one.events))).toEqual([]);
        const last = real.step(one.state, input(one.state, 0, 0, true));
        expect(echoes(project(last.state, last.events))).toStrictEqual([returned(mainFirst === keepMain ? 'under' : 'under1', 1)]);
      }
      expect(drive(run, 0, 0, true).heard).toStrictEqual([returned(mainFirst ? 'under' : 'under1', 1)]);
      const transfer = real.step(a.s, input(a.s, mainFirst ? 0 : 1, mainFirst ? 1 : 0, true));
      expect(echoes(transfer.events).map(e => e.from)).toEqual([source('under1', 1)]);
      expect(echoes(project(transfer.state, transfer.events))).toEqual([]);
      const home = real.step(transfer.state, input(transfer.state, 0, 0, true));
      expect(echoes(project(home.state, home.events))).toStrictEqual([returned('under1', 1)]);
    }
  });

  it('projects distinct parts separately, including a release on another self-loop pull tick', () => {
    const run = begin();
    const both = drive(run, 3, 2);
    expect(both.recorded).toEqual([source('foot', 2), source('foot', 3)]);
    expect(both.heard).toEqual([]);
    expect(drive(run, 0, 0).heard).toStrictEqual([returned('foot', 3), returned('foot', 2)]);
    drive(run, 2, 0);
    const swap = drive(run, 0, 3);
    expect(swap.recorded).toEqual([source('foot', 3)]);
    expect(swap.heard).toStrictEqual([returned('foot', 2)]);
    expect(drive(run, 0, 0).heard).toStrictEqual([returned('foot', 3)]);
  });

  it('uses the preceding palm that really met the ring when both grips closed', () => {
    const shaped = new WorldRun(seam(makeWorld(src, [flooded, ...hands])), seed, 'flooded', hz);
    drive(shaped, 0, -1, true);
    const hit = drive(shaped, 5, 1, true);
    expect(hit.recorded).toEqual([source('under', 1)]);
    expect(hit.heard).toEqual([]);
    expect(drive(shaped, 0, 5, true).heard).toEqual([]);
    const opened = drive(shaped, 0, 0, true);
    expect(opened.heard).toStrictEqual([returned('under', 1)]);
    const closed = { ...opened.s, walker: { ...opened.s.walker, grip: hit.s.walker.grip } };
    expect(project(closed, [])).toEqual([]);
    const next = drive(shaped, 0, 0, true);
    expect(next.heard).toEqual([]);
    expect(project({ ...next.s, tick: opened.s.tick }, [])).toEqual([]);
  });

  it('requires the installed system and the exact accepted source, and keeps other objects in order', () => {
    const run = begin();
    const pull = drive(run, 2, 0);
    const foreign = [{ kind: 'cue', cue: 'M15', from: 'elsewhere' }, { kind: 'cue', cue: 'M15', from: source('foot', 3) },
      { kind: 'cue', cue: 'M16', from: source('foot', 2) }, { kind: 'table' }];
    const raw = Object.freeze([foreign[0], ...pull.raw, ...foreign.slice(1)]);
    const keep = raw.filter(e => e !== echoes(pull.raw)[0]);
    const filtered = project(pull.s, raw);
    expect(filtered).toStrictEqual(keep);
    keep.forEach((e, i) => expect(filtered[i]).toBe(e));
    const bare = seam(makeWorld(src, []));
    expect(bare.visitorEvents?.(pull.s, raw) ?? raw).toBe(raw);
    const held = drive(run, 2, 0);
    expect(project(held.s, raw)).toBe(raw);
    const opened = drive(run, 0, 0);
    expect(project(opened.s, foreign)).toStrictEqual([...foreign, returned('foot', 2)]);
    expect(bare.visitorEvents?.(opened.s, foreign) ?? foreign).toBe(foreign);
    expect(project({ ...opened.s, tick: opened.s.tick + 1 }, foreign)).toBe(foreign);
    expect(project(begin().state, foreign)).toBe(foreign);
    const bats = { kind: 'cue', cue: 'L11', from: 'bats/-1' };
    const roots = combined.make(seed, 'roots').slots.roots;
    const together = { ...opened.s, slots: { ...opened.s.slots, roots } };
    expect(combined.visitorEvents!(together, [bats, ...foreign])).toStrictEqual([...foreign, returned('foot', 2)]);
  });

  it('ignores a miss, refusal, engine reset, putBack and exit, without dropping foreign events', () => {
    const run = begin();
    expect(drive(run, 5, 0).heard).toEqual([]);
    expect(drive(run, 0, 0).heard).toEqual([]);
    let attempts = 0;
    const reject: typeof flooded = { ...flooded, step: (slot, tick) => flooded.step(slot, { ...tick, act: () => {
      attempts++;
      return { ok: false, act: source('foot', 2), walker: tick.table(), events: [] };
    } }) };
    const refused = makeWorld(src, [reject]);
    const miss = stepState(refused, run.state, input(run.state, 2, 0));
    expect(attempts).toBe(1);
    const same = [{ kind: 'cue', cue: 'M15', from: source('foot', 2) }];
    expect(project(miss.state, same)).toBe(same);
    const opened = real.step(miss.state, input(miss.state, 0, 0));
    expect(echoes(project(opened.state, opened.events))).toEqual([]);
    const pull = drive(run, 2, 0);
    const release = drive(run, 0, 0);
    const back = { kind: 'setBack' };
    const other = { kind: 'cue', cue: 'M15', from: 'elsewhere' };
    expect(project(pull.s, [...pull.raw, other, back])).toStrictEqual([...pull.projected, other, back]);
    expect(project(release.s, [other, back])).toStrictEqual([other, back]);
    const away = real.make(seed, 'roots');
    for (const s of [pull.s, release.s]) {
      const slot = slotOf<FloodedSlot>(s, 'flooded');
      const clean = flooded.putBack!(slot, { world: w, seed, before: s, tick: s.tick, walker: away.walker,
        row: setBackPresets(w)[0].row, stream: () => { throw new Error('unexpected stream'); } });
      const reset = { ...s, slots: { ...s.slots, flooded: clean } };
      expect(project(reset, [other, back])).toStrictEqual([other, back]);
      expect(project(reset, [...pull.raw, other, back])).toStrictEqual([...pull.projected, other, back]);
      const old = { ...away, walker: { ...away.walker, grip: s.walker.grip }, slots: { ...away.slots, flooded: slot } };
      const gone = real.step(old, input(old, 0, 0));
      expect(echoes(project(gone.state, gone.events))).toEqual([]);
      expect(project({ ...s, walker: away.walker }, [other])).toStrictEqual([other]);
    }
  });
});
