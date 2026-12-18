import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { walkSeam } from '../../src/capture/walked.ts';
import { visitorTicks } from '../../src/capture/wild-cues.ts';
import { WorldRun } from '../../src/capture/world.ts';
import { withHandAt } from '../../src/scenes/logrun/checks.ts';
import { takesOf } from '../../src/scenes/logrun/takes.ts';
import { batsAt, system, UNIT, type RootsSlot } from '../../src/scenes/roots/system.ts';
import type { TickEvent, TickInputs, Vec3, WorldState } from '../../src/walk/contract.ts';
import { moveToward } from '../../src/walk/drive.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stillInputs } from '../../src/walk/state.ts';

const sources = readWalkSources(resolve(__dirname, '../..'));
const { seed } = sources.config;
const world = makeWorld(sources, [system]);
const seam = walkSeam(world, [], { roundSides: 8 });
const project = seam.visitorEvents!;
const still = stillInputs(world);
const roots = (state: WorldState) => slotOf<RootsSlot>(state, UNIT);
const flight = (s: WorldState) => batsAt(roots(s), s.tick, world, s.walker.head.p[1]);
const native = (cue: string) => ({ kind: 'cue', cue, from: 'bats/-1' });
const targets = (events: readonly unknown[]) => (events as readonly TickEvent[]).filter(
  (e): e is Extract<TickEvent, { kind: 'cue' }> => e.kind === 'cue' && (e.cue === 'L11' || e.cue === 'L12'));

// Place the rig just short of the line. The actual system still has to see the
// passage or report the cut. No changes to the seam's step or event storage.
function near(z = -16.98) {
  const s = makeState(world, seed, UNIT);
  const p: Vec3 = [0, 0, z];
  const tools = { ...s.walker.table.tools, machete: 'hand' };
  const initial = { ...s, walker: { ...s.walker, rig: { ...s.walker.rig, p }, feet: p,
    table: { ...s.walker.table, tools } } } as WorldState;
  return new WorldRun({ ...seam, make: () => initial }, seed, UNIT, 60);
}
const go = (s: WorldState, z: number) => ({ ...still, move: moveToward(world, s, still, [0, z]) });
function cross() {
  const run = near();
  run.drive(go(run.state, -17));
  return run;
}

describe('visitor events at the physical flights', () => {
  it('projects even an empty tick once, resets for a new run, and leaves the late table burst on record only', () => {
    const batches: (readonly unknown[])[] = [];
    const tell = visitorTicks(events => batches.push(events));
    const run = cross();
    expect(run.eventsAt(1)).toEqual([]);
    expect(roots(run.state).vault?.born).toBe(1);
    const point = flight(run.state).find(b => b.i === 0)!.p;
    tell(run);
    tell(run);
    expect(batches).toEqual([[{ ...native('L11'), p: point }]]);
    expect(run.events()).toEqual([]);
    tell(cross());
    expect(batches).toHaveLength(2);
    run.drive(go(run.state, -16));
    tell(run);
    while (roots(run.state).at === 'roots.curtains' && run.tick < 60) {
      run.drive(go(run.state, -18));
      tell(run);
      tell(run);
    }
    expect(roots(run.state).at).toBe('roots.thin');
    expect(targets(run.eventsAt(run.tick))).toMatchObject([native('L11')]);
    expect(targets(run.events().map(e => e.event))).toMatchObject([native('L11')]);
    expect(targets(batches.flat())).toHaveLength(2);
    console.log('pass birth 1', point, 'late raw row', run.tick, 'without second burst');
  });

  it('positions the first cut at the departing bat, without changing the raw position or other events', () => {
    const run = near(-14.6);
    run.drive(still);
    const part = takesOf(sources, world.table, UNIT).find(t => t.thing === 'roots')!.parts[0];
    const input = Object.keys(still.hands).reduce<TickInputs>((i, h) =>
      withHandAt(i, run.state.walker.rig, h, part.solid.centre), still);
    run.drive(input);
    const raw = Object.freeze(run.eventsAt(run.tick));
    const saved = JSON.stringify([run.state, raw, run.events()]);
    expect(targets(raw)).toMatchObject([native('L11')]);
    const projected = project(run.state, raw);
    const point = flight(run.state)[0].p;
    expect(targets(projected)).toEqual([{ ...native('L11'), p: point }]);
    expect(targets(raw)[0].p).not.toEqual(point);
    expect(projected.filter(e => !targets([e]).length)).toEqual(raw.filter(e => !targets([e]).length));
    expect(JSON.stringify([run.state, run.eventsAt(run.tick), run.events()])).toBe(saved);
    console.log('cut birth', run.tick, point);
  });

  it('follows the first real high sample only, not a room change, clearance return or set-back', () => {
    const run = cross();
    const sent: unknown[] = [];
    const tell = visitorTicks(events => sent.push(...events));
    let onset: WorldState | undefined;
    for (let t = 2; t <= 920; t++) {
      const s = run.drive(still);
      if (!onset && flight(s).some(b => b.i === 8)) onset = s;
      tell(run);
      tell(run);
    }
    const first = onset!;
    const p = flight(first)[0].p;
    expect(targets(sent)).toEqual([{ ...native('L12'), p }]);
    expect(targets(run.events().map(e => e.event))).toEqual([]);
    const inRoom = (at: string, dt: number): WorldState => ({ ...first, tick: first.tick + dt,
      slots: { ...first.slots, [UNIT]: { ...roots(first), at } },
      walker: { ...first.walker, table: { ...first.walker.table, at } } });
    for (const at of ['roots.backInLogRun', 'escape.logrun', 'escape.roots']) {
      const there = inRoom(at, 0);
      expect(project(there, [])).toEqual([{ ...native('L12'), p: flight(there)[0].p }]);
      expect(flight(inRoom(at, 1))).toHaveLength(1);
      expect(project(inRoom(at, 1), [native('L12')])).toEqual([]);
    }
    const high = { ...first, walker: { ...first.walker, head: { ...first.walker.head, p: [0, 5, 0] as Vec3 } } };
    expect(project(high, [])).toEqual([]);
    expect(project(inRoom('heart.chamber', 0), [])).toEqual([]);
    const back = { kind: 'setBack' };
    expect(project(first, [back, native('L12')])).toEqual([back]);
    expect(project(inRoom('roots.thin', 1), [])).toEqual([]);
    expect(project(inRoom('roots.thin', -1), [])).toEqual([]);
    console.log('high onset', first.tick, p);
  });

  it('does not infer a flight from presets, and leaves unrelated events and small worlds alone', () => {
    const a = { kind: 'cue', cue: 'L09', from: 'other' }, b = { kind: 'table' };
    const raw = Object.freeze([a, native('L11'), b, native('L12')]);
    for (const preset of [UNIT, setBackPresets(world).find(b => b.row.to === 'roots.cutWebs')!.name]) {
      const s = makeState(world, seed, preset);
      expect(project(s, raw)).toEqual([a, b]);
      expect(project({ ...s, slots: {} }, raw)).toBe(raw);
    }
    const bare = walkSeam(makeWorld(sources, []), [], { roundSides: 8 });
    expect(bare.visitorEvents?.(bare.make(seed, UNIT), raw) ?? raw).toBe(raw);
    const seen: unknown[] = [];
    const tell = visitorTicks(events => seen.push(...events));
    const small = new WorldRun({ ...bare, visitorEvents: undefined,
      step: (state: WorldState) => ({ state, events: raw }) }, seed, UNIT, 60);
    small.drive(still);
    tell(small);
    tell(small);
    expect(seen).toEqual(raw);
  });
});
