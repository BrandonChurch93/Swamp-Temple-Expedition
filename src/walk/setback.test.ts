// The set-back (kit/05-ARCHITECTURE.md, The state; kit/02-SUBJECT.md, How danger works): the flash for
// danger.flashSeconds, the walker at the set-back point, the obstacle put back; for every cause of danger.causes.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { Moving, Shape, System, TickEvent, TickInputs, WorldState } from './contract.ts';
import { awayFrom, moveToward } from './drive.ts';
import { headingOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from './state.ts';
import { actsFrom } from './step.ts';
import { allActs, allSetBacks, buildWalkTable } from './table.ts';
import { spot, testGround, type TestBase } from './testworld.ts';
import type { ActRow, SetBackRow } from './types.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const cfg = sources.config;
const table = buildWalkTable(sources);
const hz = cfg.clock.tickHz;
const rows = allSetBacks(table);
const flashTicks = Math.round(cfg.danger.flashSeconds * hz);

/** The test's own numbers, in metres and seconds: where its touching thing and its rising water lie from the set-back point. */
const T = { thingForwardM: 6, thingSideM: 1, waterForwardM: -6, waterSideM: 4, riseMps: 0.1, awayM: 2 };

/** The acts of the walker that lead from the state a set-back puts him back to into its obstacle: the shortest row of them. */
function wayIn(row: SetBackRow): ActRow[] {
  const queue: { at: string; acts: ActRow[] }[] = [{ at: row.to, acts: [] }];
  const seen = new Set([row.to]);
  for (let n = 0; n < queue.length; n += 1) {
    for (const act of actsFrom(table, queue[n].at)) {
      if (act.by !== 'walker' || seen.has(act.to)) continue;
      const acts = [...queue[n].acts, act];
      if (row.obstacle.includes(act.to)) return acts;
      seen.add(act.to);
      queue.push({ at: act.to, acts });
    }
  }
  throw new Error(`No way from ${row.to} into ${row.obstacle.join(', ')}.`);
}

interface TestSlot { told: number; backs: string[]; waterFrom: number }

/**
 * The test's system. It reports the next act of the way in when the main hand closes, asks for the set-back when the
 * other hand closes, and has one thing that touches and water that rises, which starts again when it is put back.
 */
function testSystem(base: TestBase, row: SetBackRow): System<TestSlot> {
  const way = wayIn(row);
  const box = (forwardM: number, sideM: number, bottomM: number, topM: number): Shape => {
    const [x, z] = spot(base, forwardM, 0);
    return { kind: 'box', centre: [x, base.p[1] + (bottomM + topM) / 2, z], size: [sideM, topM - bottomM, sideM], turnYDeg: base.yawDeg };
  };
  return {
    name: 'test',
    ground: () => testGround(base, cfg.walk.build.stepRiseM),
    make: () => ({ told: 0, backs: [], waterFrom: 0 }),
    step(slot, tick) {
      let told = slot.told;
      if (tick.gripped.main && told < way.length) {
        const act = way[told];
        if (tick.act({ verb: act.verb, ...(act.thing === undefined ? {} : { thing: act.thing }) }).ok) told += 1;
      }
      if (tick.gripped.other) tick.setBack('the test');
      return { ...slot, told };
    },
    moving(slot, tick, world): Moving {
      const upM = (tick - slot.waterFrom) * world.tickSeconds * T.riseMps;
      return {
        shapes: [{ id: 'test thing', shape: box(T.thingForwardM, T.thingSideM, 0, 2), solid: false, touch: true }],
        waters: [{ id: 'test rising water', shape: box(T.waterForwardM, T.waterSideM, -1, upM) }],
        floors: [],
      };
    },
    putBack: (slot, back) => ({ ...slot, backs: [...slot.backs, back.row.id], waterFrom: back.tick }),
  };
}

function setUp(row: SetBackRow) {
  const faces = sources.layout.areas.flatMap((a) => a.obstacles).find((o) => o.name === row.id)!.faces!;
  const base: TestBase = { p: [row.point[0], row.point[1], row.point[2]], yawDeg: headingOf(faces[0], faces[2]) };
  const world = makeWorld(sources, [testSystem(base, row)]);
  const still = stillInputs(world);
  const preset = setBackPresets(world).find((x) => x.row.to === row.to)!.name;
  const run = (state: WorldState, inputs: Partial<TickInputs>): { state: WorldState; events: TickEvent[] } => stepState(world, state, { ...still, ...inputs });
  const walkTo = (from: WorldState, p: [number, number], maxTicks = 60 * hz): { state: WorldState; events: TickEvent[] } => {
    let state = from;
    const events: TickEvent[] = [];
    for (let n = 0; n < maxTicks && awayFrom(state, p) > 1e-6; n += 1) {
      const r = run(state, { move: moveToward(world, state, still, p) });
      state = r.state;
      events.push(...r.events);
      if (r.events.some((e) => e.kind === 'setBack')) break;
    }
    return { state, events };
  };
  /** Into the obstacle: the acts of the way in, one a closing of the main hand. */
  const intoObstacle = (from: WorldState): WorldState => {
    let state = from;
    for (let n = 0; n < wayIn(row).length; n += 1) {
      state = run(state, { grip: { main: true, other: false } }).state;
      state = run(state, {}).state;
    }
    return state;
  };
  return { base, world, still, preset, run, walkTo, intoObstacle, first: () => makeState(world, cfg.seed, preset) };
}

describe('the set-back', () => {
  it('has a row for every cause of danger.causes, each with a point and a facing in world/layout.json', () => {
    expect(new Set(rows.map((r) => r.cause))).toEqual(new Set(cfg.danger.causes.map((_, i) => i)));
    for (const row of rows) {
      expect(row.point.length).toBe(3);
      expect(sources.layout.areas.flatMap((a) => a.obstacles).find((o) => o.name === row.id)?.faces?.length).toBe(3);
    }
    expect(flashTicks).toBeGreaterThan(0);
  });

  for (const row of rows) {
    const cause = cfg.danger.causes[row.cause];
    describe(`${cause.what} (from ${row.obstacle.join(', ')} to ${row.to})`, () => {
      const t = setUp(row);

      it('enters by its preset: the walker on the point, facing as the layout has it, the table in the state he is put back to', () => {
        const s = t.first();
        expect(s.walker.feet).toEqual(row.point);
        expect(s.walker.rig.yawDeg).toBe(t.base.yawDeg);
        expect(s.walker.table.at).toBe(row.to);
        expect(s.walker.flashTicks).toBe(0);
      });

      it('asked for by a system: the flash, the walker at the point, the obstacle put back, and nothing else', () => {
        let s = t.walkTo(t.first(), spot(t.base, T.awayM, 1)).state;
        // On the way from the point, still in the state he is put back to, he is got as well: he stands on the point again,
        // the table stays where it is, and the set-back's own cues sound.
        const waiting = t.run(s, { grip: { main: false, other: true } });
        expect(waiting.events.filter((e) => e.kind === 'setBack').length).toBe(1);
        expect(waiting.events.filter((e) => e.kind === 'cue').map((e) => (e.kind === 'cue' ? e.cue : ''))).toEqual([cause.cue, cfg.danger.returnCue]);
        expect(waiting.state.walker.feet).toEqual(row.point);
        expect(waiting.state.walker.table).toEqual(s.walker.table);
        s = t.run(waiting.state, {}).state;
        s = t.walkTo(s, spot(t.base, T.awayM, 1)).state;

        s = t.intoObstacle(s);
        expect(row.obstacle).toContain(s.walker.table.at);
        expect(s.walker.setBack).toEqual({ id: row.id, point: row.point });
        const toolsBefore = s.walker.table.tools;
        const r = t.run(s, { grip: { main: false, other: true }, turnDeg: 30 });
        const backs = r.events.filter((e) => e.kind === 'setBack');
        expect(backs).toEqual([{ kind: 'setBack', id: row.id, cause: row.cause, point: row.point, by: 'the test', flashSeconds: cfg.danger.flashSeconds, flashTicks }]);
        // Each set-back has its sound, and so has the return, in that order, at the point.
        expect(r.events.filter((e) => e.kind === 'cue').map((e) => (e.kind === 'cue' ? [e.cue, e.p] : null))).toEqual([[cause.cue, row.point], [cfg.danger.returnCue, row.point]]);
        expect(r.state.walker.feet).toEqual(row.point);
        expect(r.state.walker.rig.yawDeg).toBe(t.base.yawDeg);
        expect(r.state.walker.gait).toBe('still');
        expect(r.state.walker.table.at).toBe(row.to);
        expect(r.state.walker.flashTicks).toBe(flashTicks);
        expect(slotOf<TestSlot>(r.state, 'test').backs).toEqual([row.id, row.id]);
        expect(slotOf<TestSlot>(r.state, 'test').waterFrom).toBe(r.state.tick);
        // What the walker had done stays done: no tool is lost by it.
        for (const [tool, place] of Object.entries(toolsBefore)) if (place === 'hand' || place === 'rides') expect(['hand', 'rides']).toContain(r.state.walker.table.tools[tool]);
        // The flash runs for danger.flashSeconds and ends; nothing sets back a second time.
        s = r.state;
        for (let n = 1; n <= flashTicks + 3; n += 1) {
          const next = t.run(s, {});
          expect(next.events.filter((e) => e.kind === 'setBack')).toEqual([]);
          expect(next.state.walker.flashTicks).toBe(Math.max(0, flashTicks - n));
          s = next.state;
        }
        expect(s.walker.feet).toEqual(row.point);
      });

      it('touched by a moving thing: found from its shape at the tick the body meets it, never before', () => {
        const start = t.intoObstacle(t.first());
        const r = t.walkTo(start, spot(t.base, T.thingForwardM, 0));
        const back = r.events.find((e) => e.kind === 'setBack');
        expect(back).toMatchObject({ kind: 'setBack', id: row.id, by: 'test thing' });
        expect(r.events.filter((e) => e.kind === 'touch').length).toBe(1);
        expect(r.state.walker.feet).toEqual(row.point);
        // He was touched one body's half width before its near face, within a tick's step.
        const reachM = cfg.walk.walkSpeedMps / hz;
        const wentM = (r.state.tick - start.tick) * reachM;
        const nearM = T.thingForwardM - T.thingSideM / 2 - cfg.walk.bodyWidthM / 2;
        expect(wentM).toBeGreaterThanOrEqual(nearM - 1e-9);
        expect(wentM).toBeLessThan(nearM + reachM);
      });

      it('caught by water that rises when it closes over the eyes, and the water starts again', () => {
        const start = t.intoObstacle(t.first());
        const inWater = t.walkTo(start, spot(t.base, T.waterForwardM, 0));
        expect(inWater.events.some((e) => e.kind === 'setBack')).toBe(false);
        let s = inWater.state;
        let caught: TickEvent | undefined;
        const limit = Math.ceil((cfg.walk.eyeHeightM / T.riseMps) * hz) + 2;
        while (!caught && s.tick < limit) {
          const r = t.run(s, {});
          // Until it is over the eyes it catches nobody, however deep he stands.
          caught = r.events.find((e) => e.kind === 'setBack');
          if (!caught) expect(r.state.walker.depthM).toBeLessThan(cfg.walk.eyeHeightM);
          s = r.state;
        }
        expect(caught).toMatchObject({ kind: 'setBack', id: row.id, by: 'test rising water' });
        expect(s.tick).toBe(Math.ceil((cfg.walk.eyeHeightM / T.riseMps) * hz - 1e-9));
        expect(s.walker.feet).toEqual(row.point);
        expect(slotOf<TestSlot>(s, 'test').waterFrom).toBe(s.tick);
        // Back in it at once, he is not caught again until it has risen again from its start.
        const again = t.walkTo(t.intoObstacle(s), spot(t.base, T.waterForwardM, 0));
        expect(again.events.some((e) => e.kind === 'setBack')).toBe(false);
        expect(again.state.walker.depthM).toBeLessThan(cfg.walk.eyeHeightM);
      });
    });
  }

  it('where the table has no set-back nothing sets back: the ask is refused and says why, a touch is only a touch', () => {
    const t = setUp(rows[0]);
    const first = makeState(t.world, cfg.seed, 'start');
    expect(first.walker.setBack).toBeNull();
    const at = first.walker.feet;
    const refused = t.run(first, { grip: { main: false, other: true } });
    expect(refused.events.filter((e) => e.kind === 'setBack')).toEqual([]);
    expect(refused.events.filter((e) => e.kind === 'refused').length).toBe(1);
    expect(refused.state.walker.feet).toEqual(at);
    expect(refused.state.walker.flashTicks).toBe(0);
  });

  it('water that stands never catches: a head under the water of the ground sets nobody back', () => {
    const row = rows[0];
    const t = setUp(row);
    const g = testGround(t.base, cfg.walk.build.stepRiseM).waters[0].shape;
    const s = t.walkTo(t.intoObstacle(t.first()), [g.centre[0], g.centre[2]]).state;
    expect(s.walker.depthM).toBeGreaterThan(0);
    const under = t.run(s, { head: { p: [0, s.walker.depthM / 2, 0], q: t.still.head.q } });
    expect(under.state.walker.head.p[1]).toBeLessThan(under.state.walker.waterYM!);
    expect(under.events.some((e) => e.kind === 'setBack')).toBe(false);
  });

  it('after any set-back in the escape the tool the last act needs in the hand is in the hand', () => {
    const last = allActs(table).find((a) => a.to === table.last)!;
    const tool = last.needs!.inHand![0];
    const escape = rows.filter((r) => table.areas.find((a) => a.area === r.area)!.states.some((s) => s.id === table.last));
    expect(escape.length).toBeGreaterThan(0);
    for (const row of escape) {
      const t = setUp(row);
      const r = t.run(t.intoObstacle(t.first()), { grip: { main: false, other: true } });
      expect(r.events.some((e) => e.kind === 'setBack')).toBe(true);
      expect(r.state.walker.table.tools[tool]).toBe('hand');
    }
  });
});
