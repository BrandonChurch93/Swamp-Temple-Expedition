// The boardwalk (src/scenes/boardwalk/): what it draws against world/layout.json, its floors along the path,
// the vine curtain at every state of the table, and the same frame from the same tick.
import { describe, expect, it } from 'vitest';
import { areaOf } from '../area.ts';
import { cutBuildOf, cutRow } from '../cut.ts';
import { makeState } from '../../walk/state.ts';
import { actsIn, bladeHand, cutFaults, drawn, fallTicks, farFrom, layoutFaults, partsFaults, SEED, sources, stateIn, statesOnTheWay, swing, tableBefore, walkTo, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent } from '../../walk/contract.ts';
import { UNIT, type BoardwalkSlot } from './system.ts';

const curtainOf = (slot: unknown) => (slot as BoardwalkSlot).curtain;
const rise = sources.config.walk.build.stepRiseM;

describe('the boardwalk', () => {
  it('draws every thing of its area of the layout at its size and place, as a stand-in under its part id', () => {
    expect(layoutFaults(UNIT, drawn(UNIT, makeState(world, SEED, UNIT)))).toEqual([]);
  });

  it('lists in parts.json every part it draws, each a stand-in under a heading of the kit', () => {
    expect(partsFaults(UNIT, wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s))))).toEqual([]);
  });

  it('holds the walker on its floors along the path of the layout, from its entry to its exit', () => {
    const states = statesOnTheWay(UNIT);
    let state = stateIn(UNIT, states[states.length - 1]);
    for (const at of areaOf(sources, UNIT).path) {
      state = walkTo(state, at.p);
      expect(farFrom(state, at.p), `at ${at.p.join(', ')}`).toBeLessThan(0.06);
      expect(Math.abs(state.walker.feet[1] - at.p[1])).toBeLessThanOrEqual(rise);
    }
  });

  it('stops the walker at the curtain while it is whole', () => {
    const path = areaOf(sources, UNIT).path;
    const state = walkTo(stateIn(UNIT, cutRow(world, UNIT).row.from), path[path.length - 1].p, { maxTicks: 1200 });
    expect(farFrom(state, path[path.length - 1].p)).toBeGreaterThan(3);
  });

  it('has the curtain whole before the cut and cut from it on, at every state the route stands in', () => {
    expect(cutFaults(UNIT, curtainOf)).toEqual([]);
  });

  it('is cut by the swings of the hand that holds the machete, and reports the cut to the table once', () => {
    const { row } = cutRow(world, UNIT);
    const build = cutBuildOf(sources, UNIT);
    const start = stateIn(UNIT, tableBefore(row.id));
    const events: TickEvent[] = [];
    // The hand without the blade cuts nothing.
    const other = swing(start, UNIT, bladeHand(UNIT) === 'main' ? 'other' : 'main', build.swings + 2, events);
    expect(curtainOf(other.slots[UNIT])).toMatchObject({ cut: false, swings: 0 });
    // One swing fewer than it takes leaves it whole.
    const almost = swing(start, UNIT, bladeHand(UNIT), build.swings - 1, events);
    expect(curtainOf(almost.slots[UNIT])).toMatchObject({ cut: false, swings: build.swings - 1 });
    expect(actsIn(events)).toEqual([]);
    const cut = swing(almost, UNIT, bladeHand(UNIT), 3, events);
    expect(curtainOf(cut.slots[UNIT]).cut).toBe(true);
    expect(cut.walker.table.at).toBe(row.to);
    expect(actsIn(events)).toEqual([row.id]);
  });

  it('draws the same frame from the same tick, and the cut pieces fall by the ticks of the slot', () => {
    const { row } = cutRow(world, UNIT);
    const run = () => {
      let state = swing(stateIn(UNIT, tableBefore(row.id)), UNIT, bladeHand(UNIT), cutBuildOf(sources, UNIT).swings);
      const frames = [JSON.stringify(drawn(UNIT, state))];
      for (let i = 0; i < fallTicks(world, UNIT) + 2; i++) {
        state = swing(state, UNIT, bladeHand(UNIT), 1);
        frames.push(JSON.stringify(drawn(UNIT, state)));
      }
      return frames;
    };
    const a = run();
    expect(run()).toEqual(a);
    expect(a[1]).not.toEqual(a[0]);
    // Once the ticks of the fall are over, nothing moves any more.
    expect(a[a.length - 1]).toEqual(a[a.length - 2]);
  });
});
