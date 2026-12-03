// The causeway (src/scenes/causeway/): what it draws against world/layout.json, its floors along the path,
// the thick vines at every state of the table, and the same frame from the same tick.
import { describe, expect, it } from 'vitest';
import { cutBuildOf, cutRow } from '../cut.ts';
import { makeState } from '../../walk/state.ts';
import { actsIn, bladeHand, cutFaults, drawn, fallTicks, farFrom, lastStateOf, layoutFaults, partsFaults, pathFaults, pathOf, SEED, sources, stateIn, swing, tableBefore, walkTo, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent } from '../../walk/contract.ts';
import { UNIT, type CausewaySlot } from './system.ts';

const vinesOf = (slot: unknown) => (slot as CausewaySlot).vines;

describe('the causeway', () => {
  it('draws every thing of its area of the layout at its size and place, as a stand-in under its part id', () => {
    expect(layoutFaults(UNIT, drawn(UNIT, makeState(world, SEED, UNIT)))).toEqual([]);
  });

  it('lists in parts.json every part it draws, each a stand-in under a heading of the kit', () => {
    expect(partsFaults(UNIT, wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s))))).toEqual([]);
  });

  it('holds the walker on its floors along the path of the layout, from its entry to its exit', () => {
    expect(pathFaults(stateIn(UNIT, lastStateOf(UNIT)), pathOf(UNIT))).toEqual([]);
  });

  it('stops the walker at the vines while they are whole', () => {
    const path = pathOf(UNIT);
    const state = walkTo(stateIn(UNIT, cutRow(world, UNIT).row.from), path[path.length - 1], { maxTicks: 2400 });
    expect(farFrom(state, path[path.length - 1])).toBeGreaterThan(3);
  });

  it('has the vines whole before the cut and cut from it on, at every state the route stands in', () => {
    expect(cutFaults(UNIT, vinesOf)).toEqual([]);
  });

  it('is cut by the swings of the hand that holds the machete, and reports the cut to the table once', () => {
    const { row } = cutRow(world, UNIT);
    const build = cutBuildOf(sources, UNIT);
    const start = stateIn(UNIT, tableBefore(row.id));
    const events: TickEvent[] = [];
    const other = swing(start, UNIT, bladeHand(UNIT) === 'main' ? 'other' : 'main', build.swings + 2, events);
    expect(vinesOf(other.slots[UNIT])).toMatchObject({ cut: false, swings: 0 });
    const almost = swing(start, UNIT, bladeHand(UNIT), build.swings - 1, events);
    expect(vinesOf(almost.slots[UNIT])).toMatchObject({ cut: false, swings: build.swings - 1 });
    expect(actsIn(events)).toEqual([]);
    const cut = swing(almost, UNIT, bladeHand(UNIT), 3, events);
    expect(vinesOf(cut.slots[UNIT]).cut).toBe(true);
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
    expect(a[a.length - 1]).toEqual(a[a.length - 2]);
  });
});
