// The crossing (src/scenes/crossing/): what it draws against world/layout.json, its floors from the broken end
// down into the water and along the wade, the stone disc at every state of the table, the fall off the broken
// end that sets the walker back, and the same frame from the same tick.
import { describe, expect, it } from 'vitest';
import { standInsOf } from '../../core/draw.ts';
import { allSetBacks } from '../../walk/table.ts';
import { buildOf, partOf, pointAt, thingOf, within } from '../area.ts';
import { reachAt } from '../reach.ts';
import { makeState, stillInputs } from '../../walk/state.ts';
import { actsIn, drawn, farFrom, lastStateOf, layoutFaults, partsFaults, pathFaults, pathOf, SEED, sources, stateIn, tableIn, tick, walkTo, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent } from '../../walk/contract.ts';
import { UNIT, statesOfTheFall, type CrossingBuild, type CrossingSlot } from './system.ts';

const build = buildOf<CrossingBuild>(sources, UNIT);
const disc = thingOf(sources, UNIT, 'disc');
const part = partOf(UNIT, disc.name);
const setBack = allSetBacks(world.table).find((row) => row.obstacle.some((s) => s.startsWith(`${UNIT}.`)))!;
const before = pointAt(sources, UNIT, -1);

describe('the crossing', () => {
  it('draws every thing of its area of the layout at its size and place, as a stand-in under its part id', () => {
    expect(layoutFaults(UNIT, drawn(UNIT, makeState(world, SEED, UNIT)))).toEqual([]);
  });

  it('lists in parts.json every part it draws, each a stand-in under a heading of the kit', () => {
    expect(partsFaults(UNIT, wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s))))).toEqual([]);
  });

  it('holds the walker down the steps off the broken end and along the wade of the layout, from its entry to its exit', () => {
    // From the broken end of the boardwalk, in the state that stands there: down the steps, and the table goes with him.
    const top = walkTo(stateIn(setBack.to.split('.')[0], setBack.to), before);
    const events: TickEvent[] = [];
    expect(pathFaults(top, pathOf(UNIT), events)).toEqual([]);
    expect(events.filter((e) => e.kind === 'setBack')).toEqual([]);
    expect(actsIn(events).length).toBeGreaterThan(0);
    expect(pathFaults(stateIn(UNIT, lastStateOf(UNIT)), pathOf(UNIT))).toEqual([]);
  });

  it('hands over where a hand reaches the disc in the shallows while the table has it found, and draws it in no state the route stands in', () => {
    const seen = new Set<boolean>();
    for (const stateId of wayStates()) {
      const state = stateIn(UNIT, stateId);
      const found = tableIn(stateId).tools[build.disc.tool] === 'found';
      seen.add(found);
      expect((state.slots[UNIT] as CrossingSlot).disc, stateId).toBe(found);
      // The disc is the hands' to draw in every state (the lead's ruling 5): the scene draws it in none.
      expect(standInsOf(drawn(UNIT, state)).filter((t) => t.part === part).length, stateId).toBe(0);
      const reach = reachAt(world, state).filter((r) => r.unit === UNIT);
      expect(reach.length, stateId).toBe(found ? 1 : 0);
      // The lifting is the hands' act to report; a hand at the disc is within its reach shape.
      if (found) {
        expect(reach[0]).toMatchObject({ by: 'hands', verb: build.disc.verb, thing: build.disc.tool, part });
        expect(within(reach[0].shape, disc.centre)).toBe(true);
      }
    }
    expect([...seen].sort()).toEqual([false, true]);
  });

  it('sets the walker back when he falls off the broken end, in the states of the fall, and reports no act of its own', () => {
    const drop = pathOf(UNIT)[0];
    // Off the end beside the steps, on the side where no loose plank stands in the way.
    const beside: number[] = [drop[0] - 1, drop[1], drop[2] - 0.2];
    for (const stateId of statesOfTheFall(world)) {
      const events: TickEvent[] = [];
      const top = walkTo(stateIn(setBack.to.split('.')[0], stateId), before);
      // He walks off; the walk stops at the tick the set-back comes, and he stands still after it.
      let fallen = top;
      for (let i = 0; i < 600 && !events.some((e) => e.kind === 'setBack'); i++) fallen = walkTo(fallen, beside, { events, maxTicks: 1 });
      for (let i = 0; i < 30; i++) fallen = tick(fallen, stillInputs(world), events);
      const backs = events.filter((e) => e.kind === 'setBack');
      expect(backs.length, stateId).toBe(1);
      expect(farFrom(fallen, setBack.point), stateId).toBeLessThan(1e-9);
      expect(fallen.walker.table.at, stateId).toBe(setBack.to);
      expect(Math.abs(fallen.walker.feet[1] - setBack.point[1]), stateId).toBeLessThan(1e-9);
      expect(actsIn(events).filter((id) => !id.startsWith(setBack.obstacle[0]) && !id.startsWith(setBack.to))).toEqual([]);
    }
    // In a state that is not of the fall he lands in the water and wades on: no set-back.
    const events: TickEvent[] = [];
    const later = walkTo(walkTo(stateIn(setBack.to.split('.')[0], lastStateOf(UNIT)), before), beside, { events, maxTicks: 600 });
    expect(events.filter((e) => e.kind === 'setBack')).toEqual([]);
    expect(later.walker.feet[1]).toBeLessThan(setBack.point[1] - 1);
  });

  it('draws the same frame from the same tick', () => {
    const run = () => {
      const state = walkTo(stateIn(UNIT, lastStateOf(UNIT)), pathOf(UNIT)[1], { maxTicks: 120 });
      return JSON.stringify([state.walker.feet, drawn(UNIT, state), drawn(UNIT, makeState(world, SEED, UNIT))]);
    };
    expect(run()).toEqual(run());
  });
});
