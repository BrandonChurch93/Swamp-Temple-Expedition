// The alligator hands the water its marks through the drawing's member `marks` (src/core/draw.ts, WaterMark; the
// lead's ruling n2410, Dec 4, 2026): one mark for each animal that went on along its line in the tick and is drawn,
// at that tick, with its place, heading, speed and strength as `wakeOf` reads them from the state of the tick, and
// none for an animal that lies still or is wholly under. The contract's own check finds no fault in them, the same
// state gives the same marks, and the picture of the tick carries them. The check is shown failing on broken copies.
import { describe, expect, it } from 'vitest';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots } from '../../src/capture/world.ts';
import { markFaultsOf, type WaterMark } from '../../src/core/draw.ts';
import type { World, WorldState } from '../../src/walk/contract.ts';
import { arrivalOf } from '../../src/walk/arrival.ts';
import { headingOf } from '../../src/walk/geometry.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { systems } from '../../src/creatures/systems.ts';
import { ALLIGATOR_PARTS, drawing } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, alligatorNumbers, wakeOf, type AlligatorNumbers, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { sources } from './hall.ts';

const seed = sources.config.seed;
const UNITS = Object.keys(sources.config.units);
/** How near a number of a mark must come to the one counted from the state: the test's own. */
const NEAR = 1e-9;

type Marks = (slot: AlligatorSlot, tick: number, world: World) => readonly WaterMark[];
interface MTick { tick: number; state: WorldState; slot: AlligatorSlot }

/** A walk from a preset with no inputs: the state after every tick, and the alligator's part of it. */
function played(world: World, preset: string, ticks: number): MTick[] {
  const out: MTick[] = [];
  let state: WorldState = makeState(world, seed, preset);
  for (let i = 0; i < ticks; i += 1) {
    state = stepState(world, state, stillInputs(world)).state;
    out.push({ tick: state.tick, state, slot: slotOf<AlligatorSlot>(state, ALLIGATOR) });
  }
  return out;
}

/**
 * What is wrong with the marks handed in over a walk. At every tick: the contract finds no fault in the list; there
 * is one mark for each animal that `wakeOf` gives one for, in the animals' order, and no other; each names its
 * animal's part and the alligator's unit, was born at the tick, and has the place, heading, speed and strength of
 * `wakeOf`; and the same state asked twice gives the same list.
 */
function markFaults(ticks: MTick[], marks: Marks, world: World, n: AlligatorNumbers): string[] {
  const faults: string[] = [];
  for (const t of ticks) {
    const list = marks(t.slot, t.tick, world);
    for (const f of markFaultsOf(list, t.tick, UNITS)) faults.push(`tick ${t.tick}: ${f}`);
    const owed = t.slot.animals.flatMap((a, k) => { const w = wakeOf(a, n); return w === null ? [] : [{ k, w }]; });
    if (list.length !== owed.length) { faults.push(`tick ${t.tick}: ${list.length} marks are handed in and ${owed.length} animals went on, drawn.`); continue; }
    owed.forEach(({ k, w }, i) => {
      const m = list[i];
      if (m.part !== ALLIGATOR_PARTS[k] || m.unit !== n.unit) faults.push(`tick ${t.tick}, animal ${k}: the mark names ${m.part} of ${m.unit}.`);
      if (m.bornTick !== t.tick) faults.push(`tick ${t.tick}, animal ${k}: the mark was born at tick ${m.bornTick}.`);
      if (Math.hypot(m.at[0] - w.p[0], m.at[1] - w.p[1], m.at[2] - w.p[2]) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark stands off its nose on its line.`);
      if (m.headingDeg === undefined || Math.abs(m.headingDeg - w.yawDeg) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark heads ${m.headingDeg} and the animal ${w.yawDeg}.`);
      if (m.speedMps === undefined || Math.abs(m.speedMps - w.speedMps) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark goes ${m.speedMps} m/s and the animal ${w.speedMps} m/s.`);
      if (Math.abs(m.strength - w.strong01) > NEAR) faults.push(`tick ${t.tick}, animal ${k}: the mark is ${m.strength} strong and the animal's wake ${w.strong01}.`);
    });
    if (JSON.stringify(marks(t.slot, t.tick, world)) !== JSON.stringify(list)) faults.push(`tick ${t.tick}: the same state gives other marks the second time.`);
  }
  return faults;
}

describe('the alligator hands the water its marks through the drawing', () => {
  const world = makeWorld(sources, systems);
  const n = alligatorNumbers(world);
  const a = arrivalOf(world);
  const own: Marks = (slot, tick, w) => drawing.marks!(slot, tick, w);

  it('Arrival: a mark at every tick of its crossing behind the boat, heading as the walk reads a heading, and none as it lies under or comes up at its rest', () => {
    const ticks = played(world, 'start', a.afloatTick + 60);
    expect(markFaults(ticks, own, world, n)).toEqual([]);
    const lists = ticks.map((t) => own(t.slot, t.tick, world));
    const gives = ticks.filter((_, i) => lists[i].length > 0).map((t) => t.tick);
    expect(gives[0]).toBe(1);
    expect(gives.at(-1)).toBe(a.underTick - 1);
    expect(gives.length).toBe(a.underTick - 1);
    // The heading is the walk's: the way from its place at one tick to its place at the next, as the walk reads it.
    const first = lists[0][0];
    const next = lists[1][0];
    expect(first.headingDeg).toBeCloseTo(headingOf(next.at[0] - first.at[0], next.at[2] - first.at[2]), 6);
    expect(first.strength).toBe(1);
    expect(first.part).toBe(ALLIGATOR_PARTS[0]);
  });

  it('Picture: the whole picture of a tick of the crossing carries the alligator\'s mark, and the picture of a tick at its rest none of its', () => {
    const whole = makeWorld(sources, gatherSystems());
    const roundSides = (sources.config as unknown as { engine: { standInRoundSidesCount: number } }).engine.standInRoundSidesCount;
    const seam = walkSeam(whole, gatherDrawings(), { roundSides, handsSlots: gatherHandsSlots() });
    const ticks = played(whole, 'start', a.afloatTick + 60);
    const mine = (t: MTick) => (seam.picture(t.state).waterMarks ?? []).filter((m) => m.unit === n.unit);
    const crossing = ticks[9];
    expect(mine(crossing).length).toBe(1);
    expect(mine(crossing)).toEqual([...own(crossing.slot, crossing.tick, whole)]);
    expect(mine(ticks.at(-1)!)).toEqual([]);
  });

  it('Pass: a mark at every tick of its glide past the broken end, and none once it lies under', () => {
    const ticks = played(world, 'setback.boardwalk.end', 1200);
    expect(markFaults(ticks, own, world, n)).toEqual([]);
    const gives = ticks.filter((t) => own(t.slot, t.tick, world).length > 0);
    expect(gives.length).toBeGreaterThan(100);
    expect(own(ticks.at(-1)!.slot, ticks.at(-1)!.tick, world)).toEqual([]);
  });

  it('Marks, broken: a mark born a tick late, one for an animal that lies still, one with no heading, and none at all all fail', () => {
    const ticks = played(world, 'start', a.afloatTick + 60);
    const late: Marks = (slot, tick, w) => own(slot, tick, w).map((m) => ({ ...m, bornTick: tick + 1 }));
    expect(markFaults(ticks, late, world, n).join(' ')).toMatch(/was born at tick/);
    const still: Marks = (slot, tick, w) => (tick === a.afloatTick + 30 ? [{ part: ALLIGATOR_PARTS[0], unit: n.unit, at: [0, 0, 0], bornTick: tick, strength: 1, headingDeg: 0, speedMps: 1 }] : own(slot, tick, w));
    expect(markFaults(ticks, still, world, n).join(' ')).toMatch(/1 marks are handed in and 0 animals went on/);
    const blind: Marks = (slot, tick, w) => own(slot, tick, w).map(({ headingDeg: _heading, ...m }) => m);
    expect(markFaults(ticks, blind, world, n).join(' ')).toMatch(/the mark heads undefined/);
    const none: Marks = () => [];
    expect(markFaults(ticks, none, world, n).length).toBeGreaterThan(a.underTick - 2);
  });
});
