// The landing (src/scenes/landing/): what it draws against world/layout.json, its floors from the boat to the
// first run, the machete and the lantern at every state of the table (the hands draw them and take them), the cue of
// the start of the walk set off once at the bow, and the same frame from the same tick.
import { describe, expect, it } from 'vitest';
import { standInsOf } from '../../core/draw.ts';
import { buildOf, grown, partOf, shapeOf, thingOf, within } from '../area.ts';
import { reachAt } from '../reach.ts';
import { gapTo } from '../../walk/geometry.ts';
import { makeState, stillInputs } from '../../walk/state.ts';
import { step } from '../../walk/step.ts';
import { actsIn, drawn, foundIn, handAt, lastStateOf, layoutFaults, partsFaults, pathFaults, pathOf, SEED, sources, stateIn, tableIn, tick, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent, WorldState } from '../../walk/contract.ts';
import { UNIT, boatFloor, bowPoint, type LandingBuild } from './system.ts';

const build = buildOf<LandingBuild>(sources, UNIT);
/** The things the table has found here, each with the act that takes it and where a hand grips it (the hands' own measure). */
const tools = foundIn(UNIT);
const post = partOf(UNIT, thingOf(sources, UNIT, 'post').name);
const toolsDrawn = (state: WorldState) => standInsOf(drawn(UNIT, state)).filter((t) => t.part === post && t.piece !== undefined).map((t) => t.piece).sort();

describe('the landing', () => {
  it('draws every thing of its area of the layout at its size and place, as a stand-in under its part id', () => {
    expect(layoutFaults(UNIT, drawn(UNIT, makeState(world, SEED, UNIT)))).toEqual([]);
  });

  it('lists in parts.json every part it draws, each a stand-in under a heading of the kit', () => {
    expect(partsFaults(UNIT, wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s))))).toEqual([]);
  });

  it('stands the walker in the boat at the height the layout gives, and holds him from the boat to the first run', () => {
    const start = makeState(world, SEED, UNIT);
    expect(start.walker.feet).toEqual(pathOf(UNIT)[0]);
    const floor = boatFloor(sources);
    expect(floor.shape.centre[1] + (floor.shape.kind === 'box' ? floor.shape.size[1] : 0) / 2).toBeCloseTo(pathOf(UNIT)[build.boatFloorPoint][1], 9);
    expect(pathFaults(stateIn(UNIT, lastStateOf(UNIT)), pathOf(UNIT))).toEqual([]);
  });

  it('keeps no state of the tools found at the post, hands over no shape for them, and draws neither in any state the route stands in', () => {
    expect(tools.length).toBeGreaterThan(0);
    for (const stateId of wayStates()) {
      const state = stateIn(UNIT, stateId);
      // The scene keeps nothing of them (the lead's ruling of 7:25 AM MT): its slot is the same in every state.
      expect(state.slots[UNIT], stateId).toBeNull();
      // The tools are the hands' to draw in every state (the lead's ruling 5): the scene draws neither.
      expect(toolsDrawn(state), stateId).toEqual([]);
      // The taking is the hands' act, by the hands' own measure (the lead's ruling of 6:01 AM MT): the scene hands over no shape for it.
      expect(reachAt(world, state).filter((r) => r.unit === UNIT), stateId).toEqual([]);
    }
    // Each tool before and after its own taking, by the table's own act.
    const dock = tableIn(tools[0].take.from);
    for (const { tool, take } of tools) {
      const taken = step(world.table, dock, { verb: take.verb, thing: take.thing });
      expect(taken.ok, tool.id).toBe(true);
      const before = stateIn(UNIT, dock.at);
      const after = tick({ ...before, walker: { ...before.walker, table: taken.walker } }, stillInputs(world));
      expect(after.slots[UNIT], tool.id).toBeNull();
      expect(toolsDrawn(before)).toEqual([]);
      expect(toolsDrawn(after)).toEqual([]);
    }
  });

  it('reports no act of its own: the tools are the hands to take', () => {
    const events: TickEvent[] = [];
    // In the state in which the tools can be taken, with the hands closing and opening where a hand grips them.
    const dock = wayStates().find((s) => tools.every(({ take }) => step(world.table, tableIn(s), { verb: take.verb, thing: take.thing }).ok)) as string;
    let state = stateIn(UNIT, dock);
    for (let i = 0; i < 30; i++) state = tick(state, { ...handAt(state, i % 4 < 2 ? 'main' : 'other', tools[i % tools.length].at), grip: { main: i % 2 === 0, other: i % 2 === 1 } }, events);
    expect(state.walker.table.at).toBe(dock);
    expect(actsIn(events)).toEqual([]);
  });

  it('sets off the cue of the start of the walk once, at the bow of the boat, at the first tick of a walk that starts in the boat', () => {
    // The table names the cue (src/walk/WALK.md, the start of the walk); the scene draws the boat, so it sets it off.
    const cues = world.table.start.cues;
    expect(cues.length).toBeGreaterThan(0);
    const mine = (events: TickEvent[]) => events.flatMap((e) => (e.kind === 'cue' && e.from === UNIT ? [e] : []));
    const events: TickEvent[] = [];
    const start = makeState(world, SEED, UNIT);
    expect(start.walker.table.at).toBe(world.table.first);
    let state = tick(start, stillInputs(world), events);
    expect(mine(events).map((e) => e.cue)).toEqual(cues);
    // Where: at the rim of the boat's hull, in the middle of the end that lies toward the platform of the dock.
    const hull = shapeOf(thingOf(sources, UNIT, 'boat'));
    const dock = shapeOf(thingOf(sources, UNIT, 'platform'));
    const bow = bowPoint(sources);
    for (const e of mine(events)) expect(e.p).toEqual(bow);
    if (hull.kind !== 'box') throw new Error('the boat of the layout is no box');
    expect(within(grown(hull, 1e-6), bow)).toBe(true);
    expect(bow[1]).toBeCloseTo(hull.centre[1] + hull.size[1] / 2, 9);
    expect(Math.hypot(bow[0] - hull.centre[0], bow[2] - hull.centre[2])).toBeCloseTo(Math.max(hull.size[0], hull.size[2]) / 2, 9);
    const stern = [2 * hull.centre[0] - bow[0], bow[1], 2 * hull.centre[2] - bow[2]];
    expect(gapTo(dock, bow[0], bow[2])).toBeLessThan(gapTo(dock, stern[0], stern[2]));
    // Once: not again while he stands in the boat, and not in a walk that begins further along the way.
    for (let i = 0; i < 120; i++) state = tick(state, stillInputs(world), events);
    expect(mine(events).length).toBe(cues.length);
    for (const stateId of wayStates().filter((s) => s !== world.table.first)) {
      const later: TickEvent[] = [];
      tick(stateIn(UNIT, stateId), stillInputs(world), later);
      expect(mine(later), stateId).toEqual([]);
    }
  });

  it('draws the same frame from the same tick', () => {
    const run = () => {
      const events: TickEvent[] = [];
      const state = stateIn(UNIT, lastStateOf(UNIT));
      pathFaults(state, pathOf(UNIT).slice(0, 2), events);
      return JSON.stringify([drawn(UNIT, state), drawn(UNIT, makeState(world, SEED, UNIT))]);
    };
    expect(run()).toEqual(run());
  });
});
