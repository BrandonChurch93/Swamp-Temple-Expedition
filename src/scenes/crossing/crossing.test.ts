// The crossing (src/scenes/crossing/): what it draws against world/layout.json, its floors from the broken end
// down into the water and along the wade, the stone disc at every state of the table, the fall off the broken
// end that sets the walker back, and the same frame from the same tick.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { walkSeam } from '../../capture/walked.ts';
import { gatherDrawings, gatherHandsSlots } from '../../capture/world.ts';
import { builtWaterOf, markFaultsOf, standInsOf, type BuiltModel } from '../../core/draw.ts';
import { awayFrom, moveToward, REACHED_M } from '../../walk/drive.ts';
import { WALKER_PART } from '../../walk/marks.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { allSetBacks } from '../../walk/table.ts';
import { partOf, pointAt, thingOf } from '../area.ts';
import { reachAt } from '../reach.ts';
import { ownParts, stillStandIns } from '../standins.ts';
import { makeState, makeWorld, slotOf, stillInputs } from '../../walk/state.ts';
import { actsIn, drawn, farFrom, foundIn, lastStateOf, layoutFaults, partsFaults, pathFaults, pathOf, ROOT, SEED, sources, stateIn, tableIn, tick, walkTo, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent } from '../../walk/contract.ts';
import { drawing } from './draw.ts';
import { brushAt, UNIT, statesOfTheFall, type CrossingSlot } from './system.ts';

const disc = thingOf(sources, UNIT, 'disc');
const part = partOf(UNIT, disc.name);
const setBack = allSetBacks(world.table).find((row) => row.obstacle.some((s) => s.startsWith(`${UNIT}.`)))!;
const before = pointAt(sources, UNIT, -1);

describe('the two lines of ripples by the legs', () => {
  it('passes on the crossing sheet alongside the moving walker, rising and fading without leaving a ring', () => {
    const whole = makeWorld(sources, gatherSystems());
    const roundSides = (sources.config as unknown as { engine: { standInRoundSidesCount: number } }).engine.standInRoundSidesCount;
    const seam = walkSeam(whole, gatherDrawings(), { roundSides, handsSlots: gatherHandsSlots() });
    const sheet = stillStandIns(sources, UNIT).find(t => t.shape.kind === 'water')!;
    const water = sources.layout.areas.find(a => a.unit === UNIT)!.solids.find(s => s.kind === 'water')!;
    const surface = water.centre[1] + water.size![1] / 2;
    const still = stillInputs(whole);
    let state = makeState(whole, SEED, UNIT);
    const marks = (s: CrossingSlot, n: number) => drawing.marks!(s, n, whole);
    const lanes: number[] = [];
    const signs: number[] = [];
    expect(marks(slotOf<CrossingSlot>(state, UNIT), state.tick)).toEqual([]);
    for (const stop of [1, 2]) {
      const [x, , z] = pointAt(sources, UNIT, stop);
      const goal: [number, number] = [x, z];
      for (let i = 0; i < 700 && awayFrom(state, goal) > REACHED_M; i++) {
        state = tick(state, { ...still, move: moveToward(whole, state, still, goal) }, [], whole);
        const slot = slotOf<CrossingSlot>(state, UNIT);
        if (!slot?.active || slot.active.born !== state.tick) continue;
        const { active } = slot;
        const saved = JSON.stringify(slot);
        const first = brushAt(slot, state.tick, whole)!;
        const depth = first.ripple[1] - first.shadow[1];
        lanes.push(first.lane);
        expect(marks(slot, state.tick - 1)).toEqual([]);
        expect(marks(slot, state.tick)).toEqual([]);
        let n = state.tick + 1;
        const strengths: number[] = [];
        for (; brushAt(slot, n + 1, whole); n++) {
          const sample = brushAt(slot, n, whole)!;
          const prev = brushAt(slot, n - 1, whole)!;
          const list = marks(slot, n);
          expect(markFaultsOf(list, n, [UNIT])).toEqual([]);
          expect(list).toHaveLength(1);
          const [m] = list;
          expect([m.part, m.unit, m.bornTick]).toEqual([sheet.part, UNIT, n]);
          expect(m.at).toEqual(sample.ripple);
          expect(m.at[1]).toBe(surface);
          const dx = m.at[0] - prev.ripple[0], dz = m.at[2] - prev.ripple[2];
          expect(m.headingDeg).toBeCloseTo(Math.atan2(-dx, -dz) * 180 / Math.PI, 10);
          expect(m.speedMps).toBeCloseTo(Math.hypot(dx, dz) * sources.config.clock.tickHz, 10);
          expect(m.strength).toBeCloseTo((sample.shadow[1] - first.shadow[1]) / depth, 10);
          expect(m.strength).toBeGreaterThan(0);
          strengths.push(m.strength);
        }
        expect(brushAt(slot, n, whole)).toBeDefined();
        expect(marks(slot, n)).toEqual([]);
        expect(marks(slot, n + 1)).toEqual([]);
        const mid = (n + state.tick) / 2;
        const peak = marks(slot, mid);
        expect(peak[0].strength).toBe(Math.max(...strengths));
        expect(peak[0].strength).toBeGreaterThan(strengths[0]);
        expect(strengths.at(-1)).toBeCloseTo(strengths[0], 10);
        signs.push(Math.sign(peak[0].headingDeg!));
        expect(marks(JSON.parse(saved), mid)).toEqual(peak);
        expect(JSON.stringify(slot)).toBe(saved);

        // The next real moving tick gathers both the leg wake and this first ripple.
        const next = tick(state, { ...still, move: moveToward(whole, state, still, goal) }, [], whole);
        const list = seam.picture(next).waterMarks ?? [];
        expect(list.filter(m => m.part === sheet.part)).toEqual(marks(slot, next.tick));
        expect(list.some(m => m.part === WALKER_PART && (m.speedMps ?? 0) > 0)).toBe(true);
        expect(marks({ ...slot, spent: 0 }, mid)).toEqual([]);
        for (const bad of [{ x: water.centre[0] + water.size![0] }, { z: NaN }, { side: 0 },
          { surface: water.centre[1] }, { born: active.born + 0.5 }]) {
          expect(marks({ ...slot, active: { ...active, ...bad } }, mid)).toEqual([]);
        }
      }
    }
    expect(lanes).toEqual([1, 2]);
    expect(signs[0] * signs[1]).toBe(-1);
  });

  it('is quiet without a pass, including a still start and a preset already in the water', () => {
    const start = makeState(world, SEED, UNIT);
    const waiting = tick(start, stillInputs(world));
    const later = stateIn(UNIT, 'crossing.water');
    for (const s of [waiting, later]) expect(drawing.marks!(slotOf<CrossingSlot>(s, UNIT), s.tick, world)).toEqual([]);
    expect(drawing.marks!(null, waiting.tick, world)).toEqual([]);
    expect(drawing.marks!({ spent: 3 }, waiting.tick, world)).toEqual([]);
  });
});

describe('the crossing', () => {
  it('draws every thing of its area of the layout at its size and place, as a stand-in under its part id, and beside them only the built way of steps', () => {
    const list = drawn(UNIT, makeState(world, SEED, UNIT));
    // A thing of the layout that a built file stands for hands in no stand-in: its stand-in takes the file's place here,
    // so that the one check of the layout reads the whole area (as ../boardwalk/boardwalk.test.ts does).
    // A built thing may be drawn in pieces under its one part id (the fallen head left of the steps and the mound it rests on, the lead's note n3010, Dec 5, 2026, point 3): each part is counted once.
    // The water is handed in as a built sheet (./draw.ts, sheetOf: the lead's word of Dec 10, 2026, 11:50 PM MT, on ruling W3): once, as the sheet its
    // stand-in was, at the same place, and nowhere as a stand-in. It is read apart from the built files below.
    const waters = stillStandIns(sources, UNIT).filter((thing) => thing.shape.kind === 'water');
    expect(waters.length).toBe(1);
    expect(list.filter((thing) => thing.is === 'water')).toEqual(waters.map(builtWaterOf));
    expect(standInsOf(list).filter((thing) => thing.shape.kind === 'water')).toEqual([]);
    const built = [...new Set(list.filter((thing) => thing.is !== 'standin' && thing.is !== 'water').map((thing) => (thing.is === 'model' ? thing.part : thing.is)))].sort();
    const replaced = stillStandIns(sources, UNIT).filter((thing) => built.includes(thing.part) && !ownParts(sources, UNIT).includes(thing.part));
    expect(standInsOf(list).filter((thing) => built.includes(thing.part))).toEqual([]);
    expect(layoutFaults(UNIT, [...standInsOf(list), ...replaced])).toEqual([]);
    // What is no stand-in is a built way of steps of the unit (./models.test.ts holds it to the walk's footing) or a built thing of its area.
    expect(built).toEqual([...ownParts(sources, UNIT), ...replaced.map((thing) => thing.part)].sort());
    // The broken copy: without the stand-ins the files stand for, the layout's check finds each of them missing.
    if (replaced.length) expect(layoutFaults(UNIT, standInsOf(list)).length).toBe(replaced.length);
  });

  it('lists in parts.json every part it draws under a heading of the kit: the built way of steps as made by the script of the bake, with its files; the rest as stand-ins', () => {
    const lists = wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s)));
    const models = lists.flatMap((list) => list.filter((t): t is BuiltModel => t.is === 'model'));
    // The stand-ins, and every other row of the file, are held as they were: the check reads the rows of the parts no model stands for.
    const others = partsFaults(UNIT, lists).filter((fault) => !models.some((m) => fault.startsWith(`${m.part} `) || fault.startsWith(`${m.part}:`)));
    expect(others).toEqual([]);
    expect(models.length).toBeGreaterThan(0);
    const partsOf = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; file: string } } }).tools.parts;
    const rows = (JSON.parse(readFileSync(resolve(ROOT, 'src', 'scenes', UNIT, partsOf.file), 'utf8')) as { parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch: string; commit: string; path: string } } }[] }).parts;
    for (const part of new Set(models.map((m) => m.part))) {
      const row = rows.find((r) => r.id === part);
      expect(row, `${part} is drawn and is not in parts.json`).toBeDefined();
      expect(row!.madeOf.by, part).toBe(partsOf.scriptMade);
      expect(partsOf.madeBy[row!.state], `${part}: ${row!.state}`).toContain(row!.madeOf.by);
      expect(models.filter((m) => m.part === part).map((m) => m.file).filter((f) => !row!.madeOf.files.includes(f)), part).toEqual([]);
      expect(row!.madeOf.files.filter((f) => !existsSync(resolve(ROOT, f))), part).toEqual([]);
      expect(row!.madeOf.script?.branch, part).toBeTruthy();
      expect(row!.madeOf.script?.path, part).toBeTruthy();
      expect(row!.madeOf.script?.commit ?? '', part).toMatch(/^[0-9a-f]{7,40}$/);
      expect(lists.flatMap((list) => standInsOf(list)).some((t) => t.part === part), `${part} is a model and a stand-in`).toBe(false);
    }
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

  it('keeps no state of the disc found in the shallows, hands over no shape for it, and draws it in no state the route stands in', () => {
    // The table finds one thing here, and the layout names it.
    const found = foundIn(UNIT);
    expect(found.length).toBe(1);
    const seen = new Set<boolean>();
    for (const stateId of wayStates()) {
      const state = stateIn(UNIT, stateId);
      seen.add(tableIn(stateId).tools[found[0].tool.id] === 'found');
      // The scene keeps nothing of it (the lead's ruling of 7:25 AM MT): its slot is the same in every state.
      expect(state.slots[UNIT], stateId).toBeNull();
      // The disc is the hands' to draw in every state (the lead's ruling 5): the scene draws it in none.
      expect(standInsOf(drawn(UNIT, state)).filter((t) => t.part === part).length, stateId).toBe(0);
      // The lifting is the hands' act, by the hands' own measure (the lead's ruling of 6:01 AM MT): the scene hands over no shape for it.
      expect(reachAt(world, state).filter((r) => r.unit === UNIT), stateId).toEqual([]);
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
      // The acts reported are the table's own, of the states the fall's row names and of the state it returns to (addendum 013, rule 2): none is the scene's.
      const ofTheRow = [...setBack.obstacle, setBack.to];
      expect(actsIn(events).filter((id) => !ofTheRow.some((s) => id.startsWith(s))), stateId).toEqual([]);
    }
    // In a state of the crossing that the fall's row does not name he lands in the water and wades on: no set-back.
    // Since addendum 013, rule 2, the row may name every state of the crossing; then no such state is left and this part runs over none.
    for (const stateId of wayStates().filter((s) => s.startsWith(`${UNIT}.`) && !statesOfTheFall(world).has(s))) {
      const events: TickEvent[] = [];
      const later = walkTo(walkTo(stateIn(setBack.to.split('.')[0], stateId), before), beside, { events, maxTicks: 600 });
      expect(events.filter((e) => e.kind === 'setBack'), stateId).toEqual([]);
      expect(later.walker.feet[1], stateId).toBeLessThan(setBack.point[1] - 1);
    }
  });

  it('draws the same frame from the same tick', () => {
    const run = () => {
      const state = walkTo(stateIn(UNIT, lastStateOf(UNIT)), pathOf(UNIT)[1], { maxTicks: 120 });
      return JSON.stringify([state.walker.feet, drawn(UNIT, state), drawn(UNIT, makeState(world, SEED, UNIT))]);
    };
    expect(run()).toEqual(run());
  });
});
