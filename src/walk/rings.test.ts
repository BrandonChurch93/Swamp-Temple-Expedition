// The rings the walker leaves behind on the water (./marks.ts; the lead's note of Dec 4, 2026, 12:15 PM MT): when
// one is born, when it leaves, that there is none where his mark has none, that the list is made from the ticks
// alone, and how long the list gets over the performer's whole take. The first worlds are the test's own: a flat
// floor with water on it, water a tick raises, and a floor that moves. Every number is the config's or measured
// from the state.
// Broken copies run by hand on Dec 4, 2026, each failed a test here: a step that bears no ring; a ring that never
// leaves; one that leaves a tick early; no ring at coming to a stand; no ring as the mark begins; rings that are
// not handed to the engine; a mark that does not look at the head under, and one that does not look at the floor
// that moves; a ring as strong as can be; rings that are not carried from tick to tick.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { markFaultsOf, type WaterMark } from '../core/draw.ts';
import { buildOf } from '../perform/numbers.ts';
import { perform } from '../perform/take.ts';
import type { TimedEvent } from './play.ts';
import type { Moving, System, TickInputs, Vec3, World, WorldState } from './contract.ts';
import { drawing } from './draw.ts';
import { ringKeepTicks, WALKER_PART, WALKER_SLOT, type WalkerRing, type WalkerWater } from './marks.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, presetPlace, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS, flatFloor } from './testworld.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const UNITS = Object.keys(cfg.units);
const PRESET = 'start';
const base = presetPlace(sources, PRESET);
/** The test's own sizes: the floor's side in metres, and how many steps a walker of a test takes. */
const SIDE_M = 400;
const STEPS = 4;
const eyes = cfg.walk.eyeHeightM;
const WADE_M = cfg.walk.build.wadeFullDepthM;
const STEP_M = cfg.walk.stepLengthM;
/** Shallow water: a tenth of the full wading depth, in which a step has no cue on a floor that names no kind. */
const SHALLOW_M = WADE_M / 10;
const KEEP = Math.round(cfg.walk.ringKeepSeconds * hz);
/** The keys a ring has in the state, and the keys the engine's member is handed for it: no heading and no speed. */
const RING_KEYS = ['unit', 'at', 'bornTick', 'strength'];
const HANDED_KEYS = ['part', 'unit', 'at', 'bornTick', 'strength'];

const box = (at: Vec3, deep: number) => ({ kind: 'box' as const, centre: [at[0], at[1] + deep / 2, at[2]] as Vec3, size: [SIDE_M, deep, SIDE_M] as Vec3, turnYDeg: 0 });
/** A world of one flat floor, with water `depthM` deep standing on it (none at 0), or water of a height a tick gives. */
function worldOf(depthM: number | ((tick: number) => number), more: Partial<System<{ idle: true }>> = {}): World {
  const water = (deep: number) => (deep > 0 ? [{ id: 'test water', shape: box(base.p, deep) }] : []);
  const site: System<{ idle: true }> = {
    name: 'site',
    ground: () => ({ ...flatFloor({ x: base.p[0], y: base.p[1], z: base.p[2] }, SIDE_M), waters: typeof depthM === 'number' ? water(depthM) : [] }),
    make: () => ({ idle: true }),
    step: (slot) => slot,
    moving: (_slot, tick): Moving => ({ shapes: [], floors: [], waters: typeof depthM === 'number' ? [] : water(depthM(tick)) }),
    ...more,
  };
  return makeWorld(sources, [site]);
}
const waterOf = (state: WorldState): WalkerWater | undefined => state.slots[WALKER_SLOT] as WalkerWater | undefined;
const ringsIn = (state: WorldState): readonly WalkerRing[] => waterOf(state)?.rings ?? [];
const bornAt = (state: WorldState): WalkerRing[] => ringsIn(state).filter((r) => r.bornTick === state.tick);
/** The states of a walker over some ticks, each with the state before it. */
function run(world: World, ticks: number, inputs: (still: TickInputs, tick: number) => TickInputs, from?: WorldState): { before: WorldState; after: WorldState }[] {
  const still = stillInputs(world);
  let state = from ?? makeState(world, cfg.seed, PRESET);
  const out: { before: WorldState; after: WorldState }[] = [];
  for (let t = 0; t < ticks; t += 1) {
    const after = stepState(world, state, inputs(still, t)).state;
    out.push({ before: state, after });
    state = after;
  }
  return out;
}
const forward = (still: TickInputs): TickInputs => ({ ...still, move: { forward: 1, right: 0, run: false } });
/** How many ticks a walker takes over some steps in water of a depth, measured by walking it. */
function ticksFor(world: World, steps: number): number {
  const still = stillInputs(world);
  let state = makeState(world, cfg.seed, PRESET);
  const x0 = state.walker.feet[0];
  const z0 = state.walker.feet[2];
  let ticks = 0;
  while (Math.hypot(state.walker.feet[0] - x0, state.walker.feet[2] - z0) < steps * STEP_M) { state = stepState(world, state, forward(still)).state; ticks += 1; }
  return ticks + 1;
}

// HR-1, HR-3 and HR-9: a hand can leave the only ripple. The state holds all
// of them, even when only the newest few will be drawn. Check the act log
// independently: do not use the walk's own handActsIn or handRingsOf here.
type WaterSample = {
  tick: number;
  state: string;
  present: boolean;
  body: boolean;
  hands?: readonly WalkerRing[];
};

function waterTrail(world: World, frames: readonly WaterSample[], events: readonly TimedEvent[]) {
  const rows = world.table.free.filter((f) => f.verb === 'hand through' && f.thing === 'water');
  expect(rows).toHaveLength(1);
  const row = rows[0].id;
  const units = new Map(world.table.areas.flatMap((a) => a.states.map((s) => [s.id, s.unit] as const)));
  let cursor = 0, births = 0, alone = 0, firstAlone: number | undefined;
  const live: WalkerRing[] = [];
  for (const [i, frame] of frames.entries()) {
    const { tick, state, present, body, hands } = frame;
    const where = 'tick ' + tick + ', ' + state;
    if (tick !== i + 1) throw new Error(where + ': missing or duplicate observation');
    const unit = units.get(state);
    if (unit === undefined) throw new Error(where + ': unknown state');
    while (live.length && live[0].bornTick < tick - KEEP) live.shift();

    const begin = cursor;
    while (cursor < events.length && events[cursor].tick === tick) cursor++;
    const now = events.slice(begin, cursor);
    if (!now.some((e) => e.kind === 'setBack')) {
      // A table event starts a new group. A sound on its own is not an act.
      for (let j = 0; j < now.length; j++) {
        const act = now[j];
        if (act.kind !== 'table' || act.act !== row || act.event.kind !== 'free') continue;
        for (let k = j + 1; k < now.length; k++) {
          const e = now[k];
          if (e.kind === 'table') break;
          if (e.kind !== 'cue' || e.from !== row || e.p === undefined) continue;
          live.push({ at: [...e.p], bornTick: tick, unit, strength: cfg.walk.handRingStrength });
          births++;
          break;
        }
      }
    }
    // Occupancy follows independently expected hands, not a flag from the slot.
    if (present !== (body || live.length > 0)) throw new Error(where + ': wrong water slot occupancy');
    if (hands !== undefined || live.length) expect(hands, where + ': hand ripples').toStrictEqual(live.length ? live : undefined);
    if (!body && live.length) {
      firstAlone ??= tick;
      alone++;
    }
  }
  expect(cursor, 'the event stream ends with the take').toBe(events.length);
  return { births, alone, firstAlone };
}

describe('the water history check', () => {
  it('requires an act, a place and the right hand history, even with dry feet or a body mark', () => {
    const world = makeWorld(sources, gatherSystems());
    const first = world.table.areas[0].states[0];
    const row = world.table.free.find((f) => f.verb === 'hand through' && f.thing === 'water')!;
    const act: TimedEvent = { tick: 1, kind: 'table', act: row.id, event: { kind: 'free', id: row.id, cues: row.cues } };
    const cue: TimedEvent = { tick: 1, kind: 'cue', cue: row.cues[0], from: row.id, p: [1, 2, 3] };
    const a: WalkerRing = { bornTick: 1, at: [1, 2, 3], unit: first.unit, strength: cfg.walk.handRingStrength };
    const b: WalkerRing = { ...a, at: [4, 5, 6] };
    const frame: WaterSample = { tick: 1, state: first.id, present: true, body: false, hands: [a] };
    const two = [act, { ...cue, p: undefined }, cue, { ...cue, p: b.at }, act, { ...cue, p: b.at }];
    expect(waterTrail(world, [{ ...frame, hands: [a, b] }], two)).toEqual({ births: 2, alone: 1, firstAlone: 1 });
    expect(() => waterTrail(world, [{ ...frame, hands: [b, a] }], two)).toThrow(/hand ripples/);
    for (const hands of [undefined, [], [b], [a, a], [{ ...a, strength: a.strength + 1 }], [{ ...a, unit: '' }]]) {
      expect(() => waterTrail(world, [{ ...frame, body: true, hands }], [act, cue])).toThrow(/hand ripples/);
    }
    for (const list of [[], [act], [cue], [cue, act], [act, { ...cue, from: '' }]]) {
      expect(() => waterTrail(world, [frame], list)).toThrow(/occupancy/);
    }
    expect(() => waterTrail(world, [{ ...frame, hands: undefined }], [])).toThrow(/occupancy/);
    const back: TimedEvent = { tick: 2, kind: 'setBack', id: 'test', by: 'test', cause: 0, point: [0, 0, 0], flashSeconds: 0, flashTicks: 0 };
    const events = [act, cue, { ...act, tick: 2 }, { ...cue, tick: 2 }, back];
    const kept = Array.from({ length: KEEP + 1 }, (_, i) => ({ ...frame, tick: i + 1 }));
    const expired = { ...frame, tick: KEEP + 2, hands: undefined, present: false };
    expect(waterTrail(world, [...kept, expired], events)).toEqual({ births: 1, alone: KEEP + 1, firstAlone: 1 });
    expect(() => waterTrail(world, [...kept, { ...frame, tick: expired.tick }], events)).toThrow(/occupancy/);
    expect(() => waterTrail(world, [...kept.slice(0, -1), { ...expired, tick: KEEP + 1 }], events)).toThrow(/occupancy/);
  });
});

describe('the rings the walker leaves behind', () => {
  it('one is born as he is put into the water, and one at each step of his that falls in it, at the surface over his feet, with his mark\'s strength and no heading or speed', () => {
    for (const deep of [WADE_M, SHALLOW_M]) {
      const world = worldOf(deep);
      const made = makeState(world, cfg.seed, PRESET);
      // Put into the water: his first ring, at tick 0.
      expect(ringsIn(made)).toEqual([{ unit: waterOf(made)!.mark!.unit, at: [made.walker.feet[0], made.walker.waterYM, made.walker.feet[2]], bornTick: 0, strength: waterOf(made)!.mark!.strength }]);
      const states = run(world, ticksFor(world, STEPS), forward);
      let born = 0;
      for (const { before, after } of states) {
        // A step fell where the ground he has covered since his last step is less than it was: the state's own count began anew.
        const fell = (after.walker.trodM ?? 0) < (before.walker.trodM ?? 0);
        const rings = bornAt(after);
        expect(rings.length, `depth ${deep}, tick ${after.tick}`).toBe(fell ? 1 : 0);
        if (!fell) continue;
        born += 1;
        const mark = waterOf(after)!.mark!;
        expect(rings[0]).toEqual({ unit: mark.unit, at: [after.walker.feet[0], after.walker.waterYM, after.walker.feet[2]], bornTick: after.tick, strength: mark.strength });
        expect(rings[0].strength).toBeCloseTo(deep / eyes, 9);
        expect(Object.keys(rings[0]).sort()).toEqual([...RING_KEYS].sort());
      }
      expect(born).toBe(STEPS);
      // The list: the first and one for each step, oldest first, each a step's length from the one before.
      const list = ringsIn(states[states.length - 1].after);
      expect(list.length).toBe(STEPS + 1);
      for (let i = 1; i < list.length; i += 1) expect(list[i].bornTick).toBeGreaterThan(list[i - 1].bornTick);
      for (let i = 2; i < list.length; i += 1) expect(Math.hypot(list[i].at[0] - list[i - 1].at[0], list[i].at[2] - list[i - 1].at[2])).toBeGreaterThan(STEP_M * 0.9);
    }
  });

  it('one is born at the tick he comes to a stand in water after moving, and none while he stands on', () => {
    const world = worldOf(WADE_M);
    // He goes less than a step, then stands.
    const goes = Math.floor(ticksFor(world, 1) / 2);
    const states = run(world, goes + hz, (still, t) => (t < goes ? forward(still) : still));
    for (const { after } of states.slice(0, goes)) expect(bornAt(after), `tick ${after.tick}`).toEqual([]);
    const stood = states[goes].after;
    expect(waterOf(stood)!.mark!.speedMps).toBeUndefined();
    expect(bornAt(stood)).toEqual([{ unit: waterOf(stood)!.mark!.unit, at: [stood.walker.feet[0], stood.walker.waterYM, stood.walker.feet[2]], bornTick: stood.tick, strength: waterOf(stood)!.mark!.strength }]);
    for (const { after } of states.slice(goes + 1)) expect(bornAt(after), `tick ${after.tick}`).toEqual([]);
    expect(ringsIn(states[states.length - 1].after).map((r) => r.bornTick)).toEqual([0, stood.tick]);
  });

  it('one is born as his mark begins: his first cutting of a surface that rises to him, and his head coming up', () => {
    // Water that rises over a dry walker from one tick on.
    const from = hz;
    const rising = worldOf((tick) => (tick >= from ? WADE_M : 0));
    const states = run(rising, 2 * hz, (still) => still);
    for (const { after } of states) {
      if (after.tick < from) { expect(Object.hasOwn(after.slots, WALKER_SLOT), `tick ${after.tick}`).toBe(false); continue; }
      expect(bornAt(after).length, `tick ${after.tick}`).toBe(after.tick === from ? 1 : 0);
      expect(ringsIn(after).map((r) => r.bornTick)).toEqual([from]);
    }
    // Water that stands over his eyes, and falls below them at one tick.
    const band = cfg.walk.headUnderBandM;
    const falling = worldOf((tick) => (tick >= from ? WADE_M : eyes + band + WADE_M));
    for (const { after } of run(falling, 2 * hz, (still) => still)) {
      if (after.tick < from) { expect(ringsIn(after), `tick ${after.tick}`).toEqual([]); expect(waterOf(after)?.mark).toBeUndefined(); continue; }
      expect(ringsIn(after).map((r) => r.bornTick), `tick ${after.tick}`).toEqual([from]);
    }
  });

  it('a ring leaves when it is older than walk.ringKeepSeconds, wherever he is by then; when the last has left the slot is gone', () => {
    expect(ringKeepTicks(worldOf(0))).toBe(KEEP);
    // A config whose key is no time stops the world in words.
    expect(() => makeWorld({ ...sources, config: { ...cfg, walk: { ...cfg.walk, ringKeepSeconds: 0 } } }, [])).toThrow(/walk\.ringKeepSeconds is no time/);
    // Water for the first second, then none: he stands, and his rings age on a dry floor.
    const until = hz;
    const world = worldOf((tick) => (tick < until ? WADE_M : 0));
    const states = run(world, until + KEEP + hz, (still) => still);
    // The one ring: born as he is first in the water, read from the list.
    const born = ringsIn(states[0].after)[0].bornTick;
    for (const { after } of states) {
      const age = after.tick - born;
      if (age <= KEEP) {
        expect(ringsIn(after).map((r) => r.bornTick), `tick ${after.tick}`).toEqual([born]);
        // On the dry floor he has no mark, and the ring is still handed to the engine.
        if (after.tick >= until) expect(waterOf(after)!.mark).toBeUndefined();
        expect(drawing.marks(waterOf(after), after.tick, world).slice(waterOf(after)!.mark === undefined ? 0 : 1).map((m) => m.bornTick)).toEqual([born]);
      } else {
        expect(Object.hasOwn(after.slots, WALKER_SLOT), `tick ${after.tick}`).toBe(false);
        expect(drawing.marks(waterOf(after), after.tick, world)).toEqual([]);
      }
    }
    expect(states[states.length - 1].after.tick - born).toBeGreaterThan(KEEP);
    // A walker who wades on: no ring of his list is ever older than the config keeps it, and the oldest that could be there is.
    const wade = worldOf(WADE_M);
    const long = run(wade, KEEP + 2 * hz, forward);
    let left = 0;
    for (const { before, after } of long) {
      for (const r of ringsIn(after)) expect(after.tick - r.bornTick).toBeLessThanOrEqual(KEEP);
      for (const r of ringsIn(before)) {
        const stays = ringsIn(after).some((x) => x.bornTick === r.bornTick);
        expect(stays, `tick ${after.tick}, born ${r.bornTick}`).toBe(after.tick - r.bornTick <= KEEP);
        if (!stays) left += 1;
      }
    }
    expect(left).toBeGreaterThan(0);
  });

  it('there is no ring where his mark has none: on a dry floor, on a floor that moves, and while his head is under', () => {
    const dry = worldOf(0);
    for (const { after } of run(dry, ticksFor(dry, STEPS), forward)) expect(Object.hasOwn(after.slots, WALKER_SLOT), `tick ${after.tick}`).toBe(false);
    // Water over his eyes: he walks under it, and steps fall.
    const under = worldOf(eyes + WADE_M);
    const sunk = run(under, ticksFor(under, STEPS), forward);
    for (const { after } of sunk) expect(Object.hasOwn(after.slots, WALKER_SLOT), `tick ${after.tick}`).toBe(false);
    expect(Math.hypot(sunk[sunk.length - 1].after.walker.feet[0] - base.p[0], sunk[sunk.length - 1].after.walker.feet[2] - base.p[2])).toBeGreaterThanOrEqual(STEPS * STEP_M);
    // A deck that moves, a little under the water: he walks on it, in water, and steps fall.
    const SUNK_M = WADE_M / 2;
    const deck = { id: 'test deck', shape: { kind: 'box' as const, centre: [base.p[0], base.p[1] + SUNK_M / 2, base.p[2]] as Vec3, size: [SIDE_M / 2, SUNK_M, SIDE_M / 2] as Vec3, turnYDeg: 0 } };
    const water = [{ id: 'test water', shape: box(base.p, SUNK_M + WADE_M) }];
    const ground = (floors: (typeof deck)[]) => () => { const g = flatFloor({ x: base.p[0], y: base.p[1], z: base.p[2] }, SIDE_M); return { ...g, floors: [...g.floors, ...floors], waters: water }; };
    const moving = worldOf(0, { ground: ground([]), moving: (): Moving => ({ shapes: [], floors: [deck], waters: [] }) });
    const ridden = run(moving, ticksFor(moving, STEPS), forward);
    for (const { after } of ridden) {
      expect(after.walker.depthM, `tick ${after.tick}`).toBeCloseTo(WADE_M, 9);
      expect(Object.hasOwn(after.slots, WALKER_SLOT), `tick ${after.tick}`).toBe(false);
    }
    // The same deck as a floor of the ground: the rings are there.
    const fixed = worldOf(0, { ground: ground([deck]) });
    const walked = run(fixed, ticksFor(fixed, STEPS), forward);
    expect(ringsIn(walked[walked.length - 1].after).length).toBe(STEPS + 1);
  });

  it('what the drawing hands the engine: his mark of the tick first, then his rings, oldest first, each a ring to the engine\'s own check', () => {
    const world = worldOf(WADE_M);
    for (const { after } of run(world, ticksFor(world, STEPS), forward)) {
      const list = drawing.marks(waterOf(after), after.tick, world);
      const rings = ringsIn(after);
      expect(list.length).toBe(1 + rings.length);
      expect(list[0].bornTick).toBe(after.tick);
      expect(list[0].speedMps).toBeGreaterThan(0);
      expect(list.slice(1)).toEqual(rings.map((r) => ({ part: WALKER_PART, unit: r.unit, at: r.at, bornTick: r.bornTick, strength: r.strength })));
      for (const m of list.slice(1)) expect(Object.keys(m).sort()).toEqual([...HANDED_KEYS].sort());
      // The engine's own contract takes the list as it is, with no cast and no fault.
      const asEngine: readonly WaterMark[] = list;
      expect(markFaultsOf(asEngine, after.tick, UNITS)).toEqual([]);
    }
  });

  it('the list is made from the ticks alone: the same inputs give the same list, byte for byte', () => {
    const world = worldOf(WADE_M);
    const ticks = ticksFor(world, STEPS) + hz;
    const inputs = (still: TickInputs, t: number): TickInputs => (t % hz < hz / 2 ? forward(still) : still);
    const a = run(world, ticks, inputs).map(({ after }) => JSON.stringify(after.slots[WALKER_SLOT]));
    const b = run(worldOf(WADE_M), ticks, inputs).map(({ after }) => JSON.stringify(after.slots[WALKER_SLOT]));
    expect(b).toEqual(a);
    expect(a.some((x) => x !== undefined && (JSON.parse(x) as WalkerWater).rings!.length > 2)).toBe(true);
  });

  it('over the performer\'s whole take: no ring where his mark has none, none older than the config keeps it, and the list\'s greatest length', () => {
    const world = makeWorld(sources, gatherSystems());
    let greatest = 0;
    let greatestAt = -1;
    let born = 0;
    let ticks = 0;
    let withRings = 0;
    // The performer appends the current events after calling this watch.
    const waterFrames: WaterSample[] = [];
    const run =
    perform(world, buildOf(world).wholeTake, cfg.seed, (_was, _inputs, state) => {
      ticks += 1;
      const water = waterOf(state);
      const rings = water?.rings ?? [];
      if (water?.rings !== undefined) expect(rings.length).toBeGreaterThan(0);
      // A body ring still requires a mark on its birth tick. A hand does not.
      waterFrames.push({
        tick: state.tick, state: state.walker.table.at, present: water !== undefined,
        body: water?.mark !== undefined || rings.length > 0,
        hands: water?.handRings?.map((r) => ({ ...r, at: [...r.at] as Vec3 })),
      });
      if (rings.length > 0) withRings += 1;
      for (const r of rings) {
        if (state.tick - r.bornTick > KEEP) throw new Error(`tick ${state.tick}: a ring born at ${r.bornTick} is older than the config keeps it.`);
        if (r.bornTick !== state.tick) continue;
        born += 1;
        // Born with his mark of this tick, at its place.
        if (water?.mark === undefined) throw new Error(`tick ${state.tick}: a ring is born where he has no mark.`);
        expect(r.at).toEqual(water.mark.at);
        expect(r.strength).toBe(water.mark.strength);
        expect(UNITS).toContain(r.unit);
      }
      if (rings.length > greatest) { greatest = rings.length; greatestAt = state.tick; }
    });
    expect(run.told?.stoppedAt).toBeNull();
    expect(ticks).toBe(run.played.ticks);
    const hands = waterTrail(world, waterFrames, run.played.events);
    expect(hands.births).toBeGreaterThan(0);
    expect(hands.alone).toBeGreaterThan(0);
    console.log('HAND RIPPLES: births ' + hands.births + '; alone ' + hands.alone + '; first alone ' + hands.firstAlone);
    console.log(`RINGS over the performer's whole take: ${ticks} ticks; ${born} rings born; ${withRings} ticks with a ring in the list; the list's greatest length ${greatest}, first at tick ${greatestAt}; kept ${KEEP} ticks (${cfg.walk.ringKeepSeconds} s)`);
    expect(born).toBeGreaterThan(0);
    expect(greatest).toBeGreaterThan(1);
    // A step's length a ring at the least, a tick a ring at the most: the list is never longer than the ticks a ring is kept.
    expect(greatest).toBeLessThanOrEqual(KEEP + 1);
  }, SLOW_TEST_MS);
});
