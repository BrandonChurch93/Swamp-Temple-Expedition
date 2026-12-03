// The head under the water of the flooded room (kit/02-SUBJECT.md, Ring heads and the far door: "one is found by
// putting the head under the water"). The state with the head under and the state with it up are one place, so
// where he stands cannot tell the two acts; his eyes against the surface of the water at his feet do (types.ts,
// ActRow.head). These tests hold, in a pool of the tests' own: with his head up he stays as he is, wherever he
// stands; the tick his eyes are below the surface the table goes under, and the tick they are back at it the
// table comes up; a head lowered on dry ground is no head under water; and a place handed in for the state
// under the water tells nothing. Every name comes from the table.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { Ground, Shape, TickInputs, World, WorldState } from './contract.ts';
import { proveHeadActs, proveStepActs } from './proofs.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from './state.ts';
import { allActs, allStates, buildWalkTable } from './table.ts';
import { flatFloor, idleSystem } from './testworld.ts';
import type { ActRow, WalkTable } from './types.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const seed = sources.config.seed;
const table = buildWalkTable(sources);
const eyesM = sources.config.walk.eyeHeightM;

/** The acts of the head: the one that goes under from a state the walker walks into, and the one that leaves the state it leads to. */
const heads = allActs(table).filter((a) => a.head !== undefined);
const duck = heads.find((a) => a.head === 'under')!;
const rise = heads.find((a) => a.head === 'up' && a.from === duck.to)!;
const unit = allStates(table).find((s) => s.id === duck.from)!.unit;

/** The sizes of the test pool, the tests' own, in metres: the floor, how deep the water stands on it, and how far from the walker's start it begins. */
const POOL = { floorM: 40, deepM: 1, sheetM: 0.02, fromM: 2, alongM: 10, acrossM: 10, lowM: 0.2 } as const;

/** The pool: a flat floor at the preset of the unit, water over all of it from `fromM` behind him on, or none. With `hole`, a place for the state under the water where he stands. */
function pool(how: { hole?: boolean; deepM?: number } = {}): { world: World; start: WorldState; surfaceYM: number } {
  const first = makeWorld(sources, []);
  const made = makeState(first, seed, unit);
  const [x, y, z] = made.walker.feet;
  const surfaceYM = y + (how.deepM ?? POOL.deepM);
  // Behind him, so that the first ticks stand on dry ground: one tick of a walk back shows which way that is.
  const dry = makeWorld(sources, [idleSystem('floor', flatFloor({ x, y, z }, POOL.floorM))]);
  const back = stepState(dry, makeState(dry, seed, unit), { ...stillInputs(dry), move: { forward: -1, right: 0, run: false } }).state.walker.feet;
  const d = Math.hypot(back[0] - x, back[2] - z);
  const dir: [number, number] = [(back[0] - x) / d, (back[2] - z) / d];
  const mid = POOL.fromM + POOL.alongM / 2;
  const water: Shape = { kind: 'box', centre: [x + dir[0] * mid, surfaceYM - POOL.sheetM / 2, z + dir[1] * mid], size: [POOL.acrossM, POOL.sheetM, POOL.alongM], turnYDeg: made.walker.rig.yawDeg };
  const everywhere: Shape = { kind: 'box', centre: [x, y, z], size: [POOL.floorM, POOL.floorM, POOL.floorM], turnYDeg: 0 };
  const ground: Ground = {
    ...flatFloor({ x, y, z }, POOL.floorM),
    waters: [{ id: 'test water', shape: water }],
    places: how.hole ? [{ state: duck.to, shape: everywhere }] : [],
  };
  const world = makeWorld(sources, [idleSystem('test pool', ground)]);
  return { world, start: makeState(world, seed, unit), surfaceYM };
}

/** The inputs of a tick: a share of the walking speed forward of where he faces, and the height of his eyes above the floor. */
const drive = (world: World, forward: number, headM: number): TickInputs => {
  const still = stillInputs(world);
  return { ...still, head: { ...still.head, p: [still.head.p[0], headM, still.head.p[2]] }, move: { forward, right: 0, run: false } };
};
const stepped = (world: World, s: WorldState, forward: number, headM: number, ticks = 1): WorldState => {
  let at = s;
  for (let i = 0; i < ticks; i += 1) at = stepState(world, at, drive(world, forward, headM)).state;
  return at;
};
/** He backs into the water, his head up, until he stands a metre inside it. */
function inWater(p: { world: World; start: WorldState }): WorldState {
  let s = p.start;
  for (let i = 0; i < 2000 && s.walker.depthM === 0; i += 1) s = stepped(p.world, s, -1, eyesM);
  const wadeTickM = sources.config.walk.wadeSpeedMps / sources.config.clock.tickHz;
  return stepped(p.world, s, -1, eyesM, Math.ceil(1 / wadeTickM));
}

describe('the head under the water: one place, told by the walker\'s eyes', () => {
  it('is in the table: the two acts of the head, between two states of one place, and every way under has its way up', () => {
    expect(heads.length).toBeGreaterThanOrEqual(2);
    expect(duck).toBeDefined();
    expect(rise).toBeDefined();
    const states = new Map(allStates(table).map((s) => [s.id, s]));
    for (const a of [duck, rise]) expect(states.get(a.from)!.place ?? a.from, a.id).toBe(states.get(a.to)!.place ?? a.to);
    // Every act of the table named for the two is one of the head.
    for (const a of allActs(table)) if (a.verb === duck.verb || a.verb === rise.verb) expect(a.head, a.id).toBe(a.verb === duck.verb ? 'under' : 'up');
    expect(proveHeadActs(table)).toEqual([]);
    expect(proveStepActs(table)).toEqual([]);
    // The pool is deep enough to tell the two: his eyes are over the surface as he stands, and the lowered head of the tests is under it.
    expect(eyesM).toBeGreaterThan(POOL.deepM);
    expect(POOL.lowM).toBeLessThan(POOL.deepM);
  });

  it('the proof fails on a table broken each way it guards against', () => {
    const broken = (change: (t: WalkTable, d: ActRow, r: ActRow) => void, prove = proveHeadActs): string => {
      const t = structuredClone(table);
      change(t, allActs(t).find((a) => a.id === duck.id)!, allActs(t).find((a) => a.id === rise.id)!);
      return prove(t).join('\n');
    };
    expect(broken((_, d) => { d.thing = 'a thing'; })).toMatch(/names a thing/);
    expect(broken((_, d) => { d.line = 'back'; })).toMatch(/by the head and by the feet/);
    expect(broken((_, d) => { d.step = 'back'; })).toMatch(/by the head and by the feet/);
    expect(broken((_, d) => { d.by = 'danger'; })).toMatch(/not the walker's/);
    expect(broken((_, d) => { d.to = d.from; })).toMatch(/leads nowhere/);
    expect(broken((_, _d, r) => { delete r.head; })).toMatch(/which no head coming up leaves/);
    expect(broken((_, d) => { d.head = 'up'; })).toMatch(/would follow each other in one breath/);
    expect(broken((t, d) => { t.areas.find((a) => a.area === d.area)!.acts.push({ ...d, id: `${d.id} twice` }); })).toMatch(/left by 2 acts of the head/);
    // The table as it was: the two acts taken for goings by place again.
    expect(broken((_, d) => { delete d.head; }, proveStepActs)).toMatch(/happens in the tick after its state is come to/);
  });

  it('with his head up he stays as he is, in the water and out of it, though a place of the state under the water lies under his feet', () => {
    for (const hole of [false, true]) {
      const p = pool({ hole });
      expect(p.start.walker.table.at).toBe(duck.from);
      let s = p.start;
      for (let i = 0; i < 30; i += 1) { s = stepped(p.world, s, 0, eyesM); expect(s.walker.table.at, `dry, tick ${s.tick}`).toBe(duck.from); }
      s = inWater(p);
      expect(s.walker.depthM).toBeCloseTo(POOL.deepM, 9);
      for (let i = 0; i < 120; i += 1) { s = stepped(p.world, s, 0, eyesM); expect(s.walker.table.at, `wet, tick ${s.tick}`).toBe(duck.from); }
    }
  });

  it('the tick his eyes are below the surface the table goes under, with its cues; the tick they are back at it the table comes up', () => {
    const p = pool();
    const wet = inWater(p);
    // Down to a hair over the surface: nothing. At the surface: nothing. A hair under it: under.
    const hair = 1e-6;
    let s = stepped(p.world, wet, 0, POOL.deepM + hair, 5);
    expect(s.walker.table.at).toBe(duck.from);
    s = stepped(p.world, s, 0, POOL.deepM, 5);
    expect(s.walker.table.at).toBe(duck.from);
    const down = stepState(p.world, s, drive(p.world, 0, POOL.deepM - hair));
    expect(down.state.walker.table.at).toBe(duck.to);
    expect(down.state.walker.head.p[1]).toBeLessThan(p.surfaceYM);
    expect(down.events.some((e) => e.kind === 'table' && e.act === duck.id)).toBe(true);
    expect(down.events.flatMap((e) => (e.kind === 'cue' ? [e.cue] : []))).toEqual(expect.arrayContaining(duck.cues ?? []));
    expect((duck.cues ?? []).length).toBeGreaterThan(0);
    // He stays under for as long as his eyes do, standing or wading.
    s = down.state;
    for (let i = 0; i < 60; i += 1) { s = stepped(p.world, s, i % 2 ? -1 : 0, POOL.lowM); expect(s.walker.table.at, `tick ${s.tick}`).toBe(duck.to); }
    // Back at the surface: up, with its cues, once.
    const up = stepState(p.world, s, drive(p.world, 0, POOL.deepM));
    expect(up.state.walker.table.at).toBe(rise.to);
    expect(up.events.filter((e) => e.kind === 'table' && e.act === rise.id).length).toBeGreaterThan(0);
    expect(up.events.flatMap((e) => (e.kind === 'cue' ? [e.cue] : []))).toEqual(expect.arrayContaining(rise.cues ?? []));
    const after = stepState(p.world, up.state, drive(p.world, 0, POOL.deepM));
    expect(after.events.filter((e) => e.kind === 'table')).toEqual([]);
  });

  it('a head lowered on dry ground is no head under water', () => {
    const p = pool();
    let s = p.start;
    expect(s.walker.depthM).toBe(0);
    for (let i = 0; i < 30; i += 1) { s = stepped(p.world, s, 0, POOL.lowM); expect(s.walker.table.at, `tick ${s.tick}`).toBe(duck.from); }
  });

  it('a sheet of water whose surface lies at the floor he stands on wets nobody: he walks, and no head goes under it', () => {
    // The least a number of that size can be over the floor: a sheet at the floor's own height, as a sum of the layout's numbers leaves it.
    const y = pool().start.walker.feet[1];
    const p = pool({ deepM: Math.max(1, Math.abs(y)) * Number.EPSILON });
    expect(p.surfaceYM).toBeGreaterThan(y);
    let s = p.start;
    const backM = POOL.fromM + 1;
    for (let i = 0; i < Math.ceil((backM / sources.config.walk.walkSpeedMps) * sources.config.clock.tickHz); i += 1) {
      s = stepped(p.world, s, -1, POOL.lowM);
      expect(s.walker.waterYM, `tick ${s.tick}`).toBeNull();
      expect(s.walker.depthM).toBe(0);
      expect(s.walker.gait).toBe('walk');
      expect(s.walker.table.at).toBe(duck.from);
    }
    expect(Math.hypot(s.walker.feet[0] - p.start.walker.feet[0], s.walker.feet[2] - p.start.walker.feet[2])).toBeGreaterThan(POOL.fromM);
  });

  it('a walker under the water who walks out of it has his head up at the tick his feet leave it', () => {
    const p = pool();
    let s = stepped(p.world, inWater(p), 0, POOL.lowM, 2);
    expect(s.walker.table.at).toBe(duck.to);
    // Forward, where he came from, his head kept low: the water ends, and with it the state under it.
    let ticks = 0;
    while (s.walker.table.at === duck.to && ticks < 2000) {
      const next = stepState(p.world, s, drive(p.world, 1, POOL.lowM)).state;
      ticks += 1;
      if (next.walker.table.at === duck.to) expect(next.walker.waterYM, `tick ${next.tick}`).not.toBeNull();
      else expect(next.walker.waterYM).toBeNull();
      s = next;
    }
    expect(s.walker.table.at).toBe(rise.to);
  });
});
