// The log run's folder: every thing of the layout drawn at its size and place, floors that hold the walker along
// the path, the logs as the state has them at every state of the table that names them, the act of the cut
// reported once, and the same frame from the same tick. Each test also shows a broken copy of what it guards failing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DrawList } from '../../core/draw.ts';
import type { MovingShape, System, TickInputs, World, WorldState } from '../../walk/contract.ts';
import { topOf } from '../../walk/geometry.ts';
import { swingAt } from '../../walk/logline.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../walk/state.ts';
import { startWalk } from '../../walk/step.ts';
import { allActs } from '../../walk/table.ts';
import type { ActRow } from '../../walk/types.ts';
import { areaOf, groundOf, partRows, rowsBetween, slotAt, stateRow, statesOf, thingActs, walkedInto, type Mechanism } from './blockout.ts';
import { drawnFaults, floorWorld, frameFaults, partsFaults, walkFaults, withHandAt, withOneMoved, withoutFloorAt, type Moved } from './checks.ts';
import { drawing, grey } from './draw.ts';
import { dressing, handedIn as dressingRows } from './dressing.ts';
import { logRows } from './logs.ts';
import { handedIn } from './stone.ts';
import { logsOf, mechanism, reachOf, swingOf, system, UNIT, type LogRunSlot } from './system.ts';
import { BY_WALKER, TOOL_IN_HAND } from './words.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const seed = sources.config.seed;
const logs = logsOf(sources);
const swing = swingOf(sources);
const rest = mechanism.rest(world);
const area = areaOf(sources, UNIT);
const across = [logs[0].solid.size![0] + 2 * swing.spikeReachM, logs[0].solid.size![0] + 2 * swing.spikeReachM, logs[0].solid.length!];

/** Where the layout, the config and the tick have the logs that swing: the test's own reading, not the folder's. */
const swinging = (tick: number): Record<string, Moved> => Object.fromEntries(logs.map((log, i) => [log.part, { size: across, p: [log.solid.centre[0] + swingAt(swing, i, tick * world.tickSeconds), log.solid.centre[1], log.solid.centre[2]] }]));

describe('the log run, drawn', () => {
  it('draws every thing of the layout at its size and place, the logs with the shape of the spiked log seen from above', () => {
    expect(logs.length).toBe(sources.config.walk.build.logSwingPhaseTurns.length);
    // The stand-ins alone (./draw.ts, grey): the list the made stone is laid over, thing for thing (./stone.test.ts holds what the page draws against it).
    for (const tick of [0, 37]) expect(drawnFaults(sources, UNIT, grey.draw(undefined, tick, world), swinging(tick))).toEqual([]);
  });
  it('fails on a broken copy: one thing moved, one left out, a log drawn at the layout\'s bare thickness', () => {
    const list = grey.draw(undefined, 0, world);
    expect(drawnFaults(sources, UNIT, withOneMoved(list, list[0].is === 'standin' ? list[0].part : ''), swinging(0))).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, list.slice(1), swinging(0))).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, list)).not.toEqual([]);
  });
  it('draws the same frame from the same tick, and a copy that counts its calls does not', () => {
    const slot = slotAt(mechanism, world, seed, statesOf(world.table, sources, UNIT)[1].id);
    expect(frameFaults((tick) => drawing.draw(slot, tick, world), [0, 7, 240])).toEqual([]);
    let calls = 0;
    const broken = (tick: number): DrawList => { calls += 1; return drawing.draw(slot, tick + calls, world); };
    expect(frameFaults(broken, [0, 7, 240])).not.toEqual([]);
  });
  it('keeps a parts.json that is the list of what it draws, each built row read as the row it began as, and a list with a row less is caught', () => {
    const file = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, 'parts.json'), 'utf8')) as { unit: string; parts: { id: string; state: string; madeOf: unknown }[] };
    // A part that the page draws as its made file (./stone.ts) is drawn: it is read here as the stand-in whose place it takes.
    const one = grey.draw(undefined, 0, world).find((t) => t.is === 'standin');
    expect(one).toBeDefined();
    const list: DrawList = drawing.draw(undefined, 0, world).filter((t, i, all) => t.is !== 'model' || all.findIndex((o) => o.is === 'model' && o.part === t.part) === i).map((t) => (t.is === 'model' ? { ...one!, part: t.part } : t));
    // The rows as they began: a row of a made file with the state and the making that the layout asks of a stand-in
    // (./stone.test.ts holds the built rows themselves).
    // The dressing (./dressing.ts) is the unit's own: no thing of the layout, each part a row after the layout's.
    expect(dressing.length).toBeGreaterThan(0);
    const asked = partRows(sources, UNIT, dressing);
    const made = [...handedIn, ...dressingRows, ...logRows];
    const began = { ...file, parts: file.parts.map((row) => { const was = asked.parts.find((r) => r.id === row.id); return was && made.some((m) => m.part === row.id) ? { ...row, state: was.state, madeOf: was.madeOf } : row; }) };
    expect(partsFaults(sources, UNIT, began, list, dressing)).toEqual([]);
    expect(partsFaults(sources, UNIT, { ...began, parts: began.parts.slice(1) }, list, dressing)).not.toEqual([]);
    // A broken copy: a drawing that leaves the made parts out, each a row that is not drawn.
    expect(made.length).toBeGreaterThan(0);
    expect(partsFaults(sources, UNIT, began, list.filter((t) => !('part' in t) || !made.some((m) => m.part === t.part)), dressing)).not.toEqual([]);
    // Two more: the list read with no dressing named (a row that the layout does not give), and a list without the dressing's rows (a part drawn with no row).
    expect(partsFaults(sources, UNIT, began, list)).not.toEqual([]);
    expect(partsFaults(sources, UNIT, { ...began, parts: began.parts.filter((row) => !dressing.some((d) => d.part === row.id)) }, list, dressing)).not.toEqual([]);
  });
});

describe('the log run, walked', () => {
  it('holds the walker on its floors along the path of the layout, from the sill to the hall', () => {
    expect(walkFaults(sources, UNIT)).toEqual([]);
  });
  it('fails on a broken copy: the floor under a point of the path taken away', () => {
    const p = area.path[2].p;
    expect(walkFaults(sources, UNIT, floorWorld(sources, UNIT, withoutFloorAt(groundOf(sources, UNIT, []), p[0], p[2])))).not.toEqual([]);
  });
  it('gives the table a place, under its own id, for every state of the area that a going leads into', () => {
    const places = system.ground!(sources).places.map((p) => p.state);
    const into = walkedInto(world.table, sources, UNIT);
    expect(into.length).toBeGreaterThan(0);
    for (const s of into) expect(places, s.id).toContain(s.id);
    // The broken copy: the same places without those of one state.
    const fewer = places.filter((id) => id !== into[0].id);
    expect(into.every((s) => fewer.includes(s.id))).toBe(false);
  });
});

/** The logs as a mechanism has them at every state of the table that names them, against the table's own count of cut ropes. */
function logFaults(mech: Mechanism<LogRunSlot>): string[] {
  const faults: string[] = [];
  const rope = thingActs(world.table, sources, UNIT)[0];
  const states = statesOf(world.table, sources, UNIT);
  const floor = Math.max(...groundOf(sources, UNIT, []).floors.map((f) => topOf(f.shape)));
  for (const state of states) {
    const cut = rowsBetween(world.table, states[0].id, state.id).filter((r) => r.verb === rope.verb && r.thing === rope.thing).length;
    // The state past the logs is reached with any count: the walker of a preset comes the outline's way, with one rope cut.
    const walkedPast = !rowsBetween(world.table, states[0].id, state.id).every((r) => r.thing !== undefined || r.by !== BY_WALKER) && cut === 0 && state.id === states[states.length - 1].id;
    const slot = slotAt(mech, world, seed, state.id);
    if (!walkedPast && slot.down.length !== cut) faults.push(`${state.id}: ${slot.down.length} logs are down, the table has ${cut} ropes cut`);
    for (const tick of [0, 11, 95]) {
      const shapes: MovingShape[] = system.moving!(slot, tick, world).shapes;
      if (shapes.length !== logs.length) faults.push(`${state.id}: ${shapes.length} logs stand in the walk`);
      shapes.forEach((shape, i) => {
        const down = slot.down.includes(i);
        if (shape.solid !== down || shape.touch === down) faults.push(`${state.id}: log ${i + 1} is ${down ? 'down' : 'swinging'} and solid ${shape.solid}, touch ${shape.touch}`);
        const x = down ? logs[i].solid.centre[0] : logs[i].solid.centre[0] + swingAt(swing, i, tick * world.tickSeconds);
        if (Math.abs(shape.shape.centre[0] - x) > 1e-9) faults.push(`${state.id}: log ${i + 1} is at x ${shape.shape.centre[0]} at tick ${tick}, not ${x}`);
        if (down && Math.abs(topOf(shape.shape) - (floor + across[1])) > 1e-9) faults.push(`${state.id}: the fallen log ${i + 1} does not lie on the floor`);
        if (shape.shape.kind !== 'box' || shape.shape.size.some((v, k) => Math.abs(v - across[k]) > 1e-9)) faults.push(`${state.id}: log ${i + 1} has not the shape of the spiked log seen from above`);
      });
    }
  }
  // In the escape every log that still hangs hangs dead: none swings, none gets the walker.
  const lastArea = world.table.areas[world.table.areas.length - 1];
  for (const state of lastArea.states) {
    const slot = slotAt(mech, world, seed, state.id);
    if (!slot.dead) faults.push(`${state.id}: the logs are not dead in the escape`);
    const shapes = system.moving!(slot, 50, world).shapes;
    if (shapes.some((s) => s.touch || !s.solid)) faults.push(`${state.id}: a log of the escape still gets the walker`);
  }
  return faults;
}

describe('the rows between two states', () => {
  const ended = allActs(world.table).filter((r) => r.toWhenDown !== undefined);
  it('reach the state behind a fight by the hit that ends it, for every hit of the table', () => {
    expect(ended.length).toBeGreaterThan(0);
    for (const hit of ended) {
      expect(rowsBetween(world.table, hit.from, hit.toWhenDown!).map((r) => r.id), hit.id).toEqual([hit.id]);
      // And on from there: the state behind the fight is joined to the first state of the walk.
      const way = rowsBetween(world.table, startWalk(world.table, seed).walker.at, hit.toWhenDown!);
      expect(way.length, hit.id).toBeGreaterThan(0);
      expect(way[way.length - 1].id, hit.id).toBe(hit.id);
    }
  });
  it('fail on a broken copy: rows followed by the state they name first alone give none across the fight', () => {
    const byToAlone = (row: ActRow): string[] => [row.to];
    for (const hit of ended) expect(rowsBetween(world.table, hit.from, hit.toWhenDown!, byToAlone), hit.id).toEqual([]);
  });
});

describe('the three logs', () => {
  it('stand as the state says at every state of the table that names them: a cut log down, the others swinging by the tick', () => {
    expect(logFaults(mechanism)).toEqual([]);
  });
  it('fail on a broken copy: a mechanism that takes no row of the table', () => {
    expect(logFaults({ ...mechanism, on: (slot) => slot })).not.toEqual([]);
  });
  it('never wait for the walker: they swing on while he stands, and the same tick has them in the same place', () => {
    let state = makeState(world, seed, UNIT);
    const at = (s: WorldState) => system.moving!(slotOf<LogRunSlot>(s, UNIT), s.tick, world).shapes.map((m) => m.shape.centre[0]);
    const first = at(state);
    for (let i = 0; i < 30; i += 1) state = stepState(world, state, stillInputs(world)).state;
    expect(at(state)).not.toEqual(first);
    expect(at(state)).toEqual(logs.map((log, i) => log.solid.centre[0] + swingAt(swing, i, 30 * world.tickSeconds)));
  });
});

/** A walker on the sill with the machete in his hand brings it to the rope of a log: what the table hears of it. */
function cutFaults(sys: System<LogRunSlot>): string[] {
  const faults: string[] = [];
  const w: World = makeWorld(sources, [sys]);
  const rope = thingActs(w.table, sources, UNIT)[0];
  let state = makeState(w, seed, UNIT);
  state = { ...state, walker: { ...state.walker, table: { ...state.walker.table, tools: { ...state.walker.table.tools, [rope.tool!]: TOOL_IN_HAND } } } };
  const hand = sources.config.hands.items[rope.tool!].hand;
  const reach = reachOf(slotOf<LogRunSlot>(state, UNIT), w)[1];
  const inRope: TickInputs = withHandAt(stillInputs(w), state.walker.rig, hand, reach.shape.centre);
  const acts: string[] = [];
  const run = (inputs: TickInputs, ticks: number) => {
    for (let i = 0; i < ticks; i += 1) {
      const stepped = stepState(w, state, inputs);
      state = stepped.state;
      // One act of the table gives one event of kind `moved` (and one more for each mechanism it sets off).
      for (const e of stepped.events) if (e.kind === 'table' && e.act !== undefined && e.event.kind === 'moved') acts.push(e.act);
      for (const e of stepped.events) if (e.kind === 'refused') faults.push(`refused: ${e.what} (${e.why})`);
    }
  };
  run(stillInputs(w), 2);
  if (acts.length > 0) faults.push(`an act was reported with the hand at rest: ${acts.join(', ')}`);
  const from = state.walker.table.at;
  run(inRope, 5);
  const cuts = acts.filter((id) => { const row = w.table.areas.flatMap((a) => a.acts).find((r) => r.id === id); return row?.verb === rope.verb && row.thing === rope.thing; });
  if (cuts.length !== 1) faults.push(`the cut of one rope was reported ${cuts.length} times`);
  if (acts.length !== cuts.length) faults.push(`acts of another folder were reported: ${acts.join(', ')}`);
  const slot = slotOf<LogRunSlot>(state, UNIT);
  if (slot.down.length !== 1 || slot.down[0] !== 1) faults.push(`the log whose rope was cut is not the one down: ${JSON.stringify(slot.down)}`);
  if (state.walker.table.at === from || stateRow(w.table, state.walker.table.at) === undefined) faults.push('the table did not step');
  return faults;
}

describe('the cut of a rope', () => {
  it('is reported once, by the hand that holds the machete, and fells the log whose rope it was', () => {
    expect(cutFaults(system)).toEqual([]);
  });
  it('fails on a broken copy: a system that reports nothing', () => {
    expect(cutFaults({ ...system, step: (slot) => slot })).not.toEqual([]);
  });
});
