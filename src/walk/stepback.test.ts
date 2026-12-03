// The step back of the fight (the lead's note of Dec 3, 2026, 4:08 AM MT, point 5; MEASURED by the creatures'
// builder on the page's world): the state of the rear and the state of the opening are one place, so a going by
// place went from the first to the second one tick after the rear was come to, and the lantern had no tick to be
// held up to the reared spider. The act is now a step of the walker's feet (types.ts, ActRow.step). These tests
// hold, in a hall of the tests' own with the two states at one place as the page has them: the table stands in
// the rear while he stands; the ground of one step back sets the act off, and no less; going back into the
// state counts for nothing until he has stood; a step in moves where the step is counted from; and an act
// that brings him to the state while he stands counts from there. Every name comes from the table.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { Ground, Shape, System, TickInputs, Vec3, World, WorldState } from './contract.ts';
import { proveStepActs } from './proofs.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, setBackPresets, stepState, stillInputs } from './state.ts';
import { allActs, allSetBacks, allStates, buildWalkTable } from './table.ts';
import { flatFloor, idleSystem } from './testworld.ts';
import type { ActRow, WalkTable } from './types.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const seed = sources.config.seed;
const table = buildWalkTable(sources);
const stepM = sources.config.walk.stepLengthM;
/** The ground of one tick at a walk. */
const tickM = sources.config.walk.walkSpeedMps / sources.config.clock.tickHz;

/** The step of the table, the going that leads to its state, the act that leads back to it, and the set-back of its obstacle. */
const step = allActs(table).find((a) => a.step !== undefined)!;
const into = allActs(table).find((a) => a.to === step.from && a.by === 'walker' && a.thing === undefined && a.step === undefined && a.from !== step.from)!;
const again = allActs(table).find((a) => a.from === step.to && a.to === step.from && a.thing !== undefined)!;
const row = allSetBacks(table).find((sb) => sb.obstacle.includes(step.from))!;
const preset = (world: World): string => setBackPresets(world).find((x) => x.row.to === into.from)!.name;

/** The sizes of the test hall, the tests' own: how far behind the set-back point the one place begins, and how long and wide it is. */
const HALL = { floorM: 60, placeFromM: 3, placeAlongM: 12, placeAcrossM: 6, placeHighM: 2 } as const;

/** A system that reports one act of the table at the ticks it is told to. */
function teller(at: Set<number>, act: ActRow): System<{ told: number }> {
  return {
    name: 'test teller',
    make: () => ({ told: 0 }),
    step: (slot, ctx) => (at.has(ctx.tick) && ctx.act({ verb: act.verb, ...(act.thing === undefined ? {} : { thing: act.thing }) }).ok ? { told: slot.told + 1 } : slot),
  };
}

/** The hall: a flat floor at the set-back point, and one box behind it that is the place of both states of the step, as the page's hall has them. */
function hall(tellAt: Set<number> = new Set()): World {
  const first = makeWorld(sources, []);
  const start = makeState(first, seed, preset(first));
  const [x, y, z] = start.walker.feet;
  // Behind the point: against the way the set-back faces. He is made facing it, so behind is where a walk back leads.
  const back = stepState(makeWorld(sources, [idleSystem('floor', flatFloor({ x, y, z }, HALL.floorM))]), start, { ...stillInputs(first), move: { forward: -1, right: 0, run: false } }).state.walker.feet;
  const dir: [number, number] = [(back[0] - x) / tickM, (back[2] - z) / tickM];
  const mid = HALL.placeFromM + HALL.placeAlongM / 2;
  const shape: Shape = { kind: 'box', centre: [x + dir[0] * mid, y + HALL.placeHighM / 2, z + dir[1] * mid], size: [HALL.placeAcrossM, HALL.placeHighM, HALL.placeAlongM], turnYDeg: start.walker.rig.yawDeg };
  const ground: Ground = { ...flatFloor({ x, y, z }, HALL.floorM), places: [{ state: step.from, shape }, { state: step.to, shape }] };
  return makeWorld(sources, [idleSystem('test hall', ground), teller(tellAt, again)]);
}

const drive = (world: World, forward: number): TickInputs => ({ ...stillInputs(world), move: { forward, right: 0, run: false } });
const gone = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
/** Steps a state by one share of the walking speed (forward of where he faces; under 0 is back) until a test says stop or the ticks run out. */
function walkOn(world: World, from: WorldState, forward: number, until: (s: WorldState) => boolean, most = 2000): WorldState {
  let s = from;
  for (let i = 0; i < most && !until(s); i += 1) s = stepState(world, s, drive(world, forward)).state;
  return s;
}
const stand = (world: World, from: WorldState, ticks: number): WorldState => {
  let s = from;
  for (let i = 0; i < ticks; i += 1) s = stepState(world, s, drive(world, 0)).state;
  return s;
};
/** He backs from the set-back point into the place, and stops in the tick the table comes to the state of the step. */
const backedIn = (world: World): WorldState => walkOn(world, makeState(world, seed, preset(world)), -1, (s) => s.walker.table.at === step.from);

describe('the step back of the fight: one place, told by the walker\'s feet', () => {
  it('is in the table: one step, between two states of one place, out of an obstacle', () => {
    expect(allActs(table).filter((a) => a.step !== undefined).map((a) => a.id)).toEqual([step.id]);
    const states = new Map(allStates(table).map((s) => [s.id, s]));
    expect(states.get(step.from)!.place ?? step.from).toBe(states.get(step.to)!.place ?? step.to);
    expect(row.obstacle).toContain(step.from);
    expect(stepM).toBeGreaterThan(tickM);
    expect(proveStepActs(table)).toEqual([]);
  });

  it('the proof fails on a table broken each way it guards against', () => {
    const broken = (change: (t: WalkTable, s: ActRow) => void): string => {
      const t = structuredClone(table);
      change(t, allActs(t).find((a) => a.id === step.id)!);
      return proveStepActs(t).join('\n');
    };
    expect(broken((_, s) => { s.thing = 'a thing'; })).toMatch(/names a thing/);
    expect(broken((_, s) => { s.line = 'back'; })).toMatch(/passing of a line/);
    expect(broken((_, s) => { s.by = 'danger'; })).toMatch(/not the walker's/);
    expect(broken((_, s) => { s.to = into.from; })).toMatch(/between two places/);
    expect(broken((t) => { for (const a of t.areas) for (const sb of a.setBacks) sb.obstacle = sb.obstacle.filter((id) => id !== step.from); })).toMatch(/of no set-back's obstacle/);
    // The table as it was: the step taken for a going by place again.
    expect(broken((_, s) => { delete s.step; })).toMatch(/happens in the tick after its state is come to/);
    expect(broken((t, s) => { t.areas.find((a) => a.area === s.area)!.acts.push({ ...s, id: `${s.id} twice` }); })).toMatch(/left by 2 steps/);
  });

  it('while he stands, the table stands in the state of the rear: the lantern has its ticks', () => {
    const world = hall();
    const came = backedIn(world);
    expect(came.walker.table.at).toBe(step.from);
    // He stands for two seconds: under the going by place the table left the state in the first of these ticks.
    let s = came;
    for (let i = 0; i < 2 * sources.config.clock.tickHz; i += 1) {
      s = stepState(world, s, drive(world, 0)).state;
      expect(s.walker.table.at, `tick ${s.tick}`).toBe(step.from);
    }
    expect(s.walker.stoodAt).toEqual(s.walker.feet);
  });

  it('the ground of one step back sets the act off, and not a tick before', () => {
    const world = hall();
    const stood = stand(world, backedIn(world), 3);
    const from = stood.walker.feet;
    let s = stood;
    let ticks = 0;
    while (s.walker.table.at === step.from && ticks < 2000) {
      const next = stepState(world, s, drive(world, -1));
      ticks += 1;
      if (next.state.walker.table.at === step.from) {
        expect(gone(next.state.walker.feet, from), `tick ${next.state.tick}`).toBeLessThan(stepM);
      } else {
        // The tick of the act: his feet are a step back, the act is the table's, and it is said once.
        expect(gone(next.state.walker.feet, from)).toBeGreaterThanOrEqual(stepM);
        expect(gone(s.walker.feet, from)).toBeLessThan(stepM);
        expect(next.events.filter((e) => e.kind === 'table' && e.act === step.id).length).toBeGreaterThan(0);
      }
      s = next.state;
    }
    expect(s.walker.table.at).toBe(step.to);
    expect(ticks).toBe(Math.ceil(stepM / tickM - 1e-9));
    // In the state the step leads to, nothing is counted.
    expect(s.walker.stoodAt).toBeUndefined();
  });

  it('a walk to the side or forward is no step back', () => {
    const world = hall();
    const stood = stand(world, backedIn(world), 3);
    let s = stood;
    for (let i = 0; i < Math.ceil((2 * stepM) / tickM); i += 1) s = stepState(world, s, { ...stillInputs(world), move: { forward: 0, right: 1, run: false } }).state;
    expect(gone(s.walker.feet, stood.walker.feet)).toBeGreaterThan(stepM);
    expect(s.walker.table.at).toBe(step.from);
    const half = Math.floor(stepM / tickM / 2);
    for (let i = 0; i < half; i += 1) s = stepState(world, s, drive(world, 1)).state;
    expect(s.walker.table.at).toBe(step.from);
  });

  it('going back into the state counts for nothing until he has stood: then one step is one step', () => {
    const world = hall();
    const came = backedIn(world);
    // He came in going back: no place to count from yet.
    expect(came.walker.stoodAt).toBeUndefined();
    // He goes on back, three steps' ground without a stop: the table stands in the state of the rear.
    let s = came;
    for (let i = 0; i < Math.ceil((3 * stepM) / tickM); i += 1) {
      s = stepState(world, s, drive(world, -1)).state;
      expect(s.walker.table.at, `tick ${s.tick}`).toBe(step.from);
      expect(s.walker.stoodAt).toBeUndefined();
    }
    // One tick of standing, and the step is counted from there.
    s = stand(world, s, 1);
    expect(s.walker.stoodAt).toEqual(s.walker.feet);
    const from = s.walker.feet;
    s = walkOn(world, s, -1, (x) => x.walker.table.at !== step.from);
    expect(s.walker.table.at).toBe(step.to);
    expect(gone(s.walker.feet, from)).toBeGreaterThanOrEqual(stepM);
    expect(gone(s.walker.feet, from)).toBeLessThan(stepM + tickM);
  });

  it('a step in moves where the step is counted from: the farthest forward he has stood', () => {
    const world = hall();
    const stood = stand(world, backedIn(world), 2);
    // Half a step back, then a whole step in: he stands half a step before where he first stood.
    const half = Math.floor(stepM / tickM / 2);
    let s = stood;
    for (let i = 0; i < half; i += 1) s = stepState(world, s, drive(world, -1)).state;
    expect(s.walker.stoodAt).toEqual(stood.walker.feet);
    for (let i = 0; i < 2 * half; i += 1) s = stepState(world, s, drive(world, 1)).state;
    expect(s.walker.stoodAt).toEqual(s.walker.feet);
    const from = s.walker.feet;
    // Back to where he first stood is not a step; a step from the farthest forward is.
    for (let i = 0; i < half; i += 1) s = stepState(world, s, drive(world, -1)).state;
    expect(s.walker.table.at).toBe(step.from);
    s = walkOn(world, s, -1, (x) => x.walker.table.at !== step.from);
    expect(s.walker.table.at).toBe(step.to);
    expect(gone(s.walker.feet, from)).toBeGreaterThanOrEqual(stepM);
    expect(gone(s.walker.feet, from)).toBeLessThan(stepM + tickM);
  });

  it('an act that brings the table back to the state counts the next step from his feet at that tick, each time', () => {
    // The teller reports the act that leads back (the hit) at ticks the test picks, after the first step back.
    const world0 = hall();
    const first = walkOn(world0, stand(world0, backedIn(world0), 2), -1, (x) => x.walker.table.at !== step.from);
    expect(first.walker.table.at).toBe(step.to);
    const tellAt = new Set([first.tick + 5]);
    const world = hall(tellAt);
    let s = walkOn(world, stand(world, backedIn(world), 2), -1, (x) => x.walker.table.at !== step.from);
    expect(s.tick).toBe(first.tick);
    s = stand(world, s, 5);
    // The act led back, if the table lets it at this state of the tools; where it does not, the test says so.
    expect(s.walker.table.at, 'the act that leads back to the state of the step was refused in the test hall').toBe(step.from);
    expect(s.walker.stoodAt).toEqual(s.walker.feet);
    const from = s.walker.feet;
    s = stand(world, s, 30);
    expect(s.walker.table.at).toBe(step.from);
    s = walkOn(world, s, -1, (x) => x.walker.table.at !== step.from);
    expect(s.walker.table.at).toBe(step.to);
    expect(gone(s.walker.feet, from)).toBeGreaterThanOrEqual(stepM);
    expect(gone(s.walker.feet, from)).toBeLessThan(stepM + tickM);
  });

  it('an act that brings the table back while he goes back counts from his feet at that tick: only a walk in waits', () => {
    const world0 = hall();
    const first = walkOn(world0, stand(world0, backedIn(world0), 2), -1, (x) => x.walker.table.at !== step.from);
    const world = hall(new Set([first.tick + 5]));
    let s = walkOn(world, stand(world, backedIn(world), 2), -1, (x) => x.walker.table.at !== step.from);
    // He goes on back without a stop, and the act comes in the fifth of these ticks.
    for (let i = 0; i < 5; i += 1) s = stepState(world, s, drive(world, -1)).state;
    expect(s.walker.table.at).toBe(step.from);
    expect(s.walker.stoodAt).toEqual(s.walker.feet);
    const from = s.walker.feet;
    s = walkOn(world, s, -1, (x) => x.walker.table.at !== step.from);
    expect(s.walker.table.at).toBe(step.to);
    expect(gone(s.walker.feet, from)).toBeGreaterThanOrEqual(stepM);
    expect(gone(s.walker.feet, from)).toBeLessThan(stepM + tickM);
  });

  it('nothing is counted in a state that no step leaves', () => {
    const world = hall();
    for (const name of [...Object.keys(sources.config.units), ...setBackPresets(world).map((x) => x.name)]) {
      const made = makeState(world, seed, name);
      if (made.walker.table.at === step.from) continue;
      expect(made.walker.stoodAt, name).toBeUndefined();
      expect(stepState(world, made, stillInputs(world)).state.walker.stoodAt, name).toBeUndefined();
    }
  });
});
