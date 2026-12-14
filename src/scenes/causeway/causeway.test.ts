// The causeway (src/scenes/causeway/): what it draws against world/layout.json (the sample head as its built
// model, the lead's note n2340, Dec 4, 2026, 3:55 AM MT, point 2; the other upright heads as variants of it, the
// lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2; every other thing as a stand-in), its floors
// along the path, the thick vines at every state of the table (scenes_near_builder's built file while they are whole,
// by its own table: the lead's notes n2660 and n2740, Dec 4, 2026), and the same frame from the same tick.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtWaterOf, standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { partOf, thingOf } from '../area.ts';
import { CUT, cutBuildOf, cutRow } from '../cut.ts';
import { standInOf, stillStandIns } from '../standins.ts';
import { makeState } from '../../walk/state.ts';
import { actsIn, bladeHand, cutFaults, drawn, fallTicks, farFrom, lastStateOf, layoutFaults, partsFaults, pathFaults, pathOf, ROOT, SEED, sources, stateIn, swing, tableBefore, walkTo, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent } from '../../walk/contract.ts';
import { bedSolids, builtHeads, fallenHeadSolids, filesFaults, otherHeadSolids, plinthSolids, sampleHeadSolid, stoneSolids } from './sample/head.ts';
import { builtVines } from './draw.ts';
import { upperWaters, weirs } from './draw.ts';
import { drawingOf } from '../../../tests/scenes/checks.ts';
import { UNIT, type CausewaySlot } from './system.ts';

const vinesOf = (slot: unknown) => (slot as CausewaySlot).vines;
// The thick vines of the layout, and their part: scenes_near_builder's table draws them while they are whole (the lead's notes n2660 and n2740, Dec 4, 2026).
const vinesSolid = thingOf(sources, UNIT, CUT);
const vinesPart = partOf(UNIT, vinesSolid.name);
/** Whether a list draws a part as a model and as a stand-in at once. */
const twice = (list: DrawList, part: string): boolean => list.some((t) => t.is === 'model' && t.part === part) && standInsOf(list).some((t) => t.part === part);

describe('the causeway', () => {
  it('draws every thing of its area of the layout once: every head that has a built form as its model where the layout has its thing, with a file for every tier, and every other thing as a stand-in at its size and place', () => {
    const list = drawn(UNIT, makeState(world, SEED, UNIT));
    const models = list.filter((thing): thing is BuiltModel => thing.is === 'model');
    const heads = builtHeads(sources);
    const solids = [sampleHeadSolid(sources), ...otherHeadSolids(sources), ...plinthSolids(sources), ...bedSolids(sources), ...fallenHeadSolids(sources), ...stoneSolids(sources)];
    // The built models are the heads as hero_builder's folder hands them in with no tier named (the sample head, and
    // the other upright heads as variants of it, the plinths under them and the fallen heads: the lead's note n2500, Dec 4, 2026, points 2 and 3): the drawer takes the
    // file of the page's tier from each one's list.
    // Before the cut the vines' built files stand with them (./draw.ts, builtVines): each is the layout's vines and nothing else.
    const vines = builtVines(sources, false);
    expect(models).toEqual([...vines, ...heads]);
    expect(vines.length).toBeGreaterThan(0);
    expect(vines.filter((model) => model.part !== vinesPart)).toEqual([]);
    expect(heads.length).toBe(solids.length);
    for (const model of heads) expect(filesFaults(model, sources), model.part).toEqual([]);
    // The two waters are handed in as built sheets (./draw.ts, sheetOf: the lead's word of Dec 10, 2026, 11:50 PM MT, on ruling W3): each once, as the
    // sheet its stand-in was, at the same place, and nowhere as a stand-in. Nothing else is neither a model nor a stand-in.
    const waters = stillStandIns(sources, UNIT).filter((thing) => thing.shape.kind === 'water');
    expect(waters.length).toBe(2);
    expect(list.filter((thing) => thing.is !== 'model' && thing.is !== 'standin')).toEqual(waters.map(builtWaterOf));
    // The causeway's own water is no thing of the layout and stands in a list of its own, by its own name (./draw.ts,
    // drawing.raised: Brandon's yes of Dec 12, 2026, 1:02 PM MT; the lead's rulings SS4 and AAA3, the deputy's notes n4860
    // and n4876 of Dec 13, 2026), which the engine joins after the list above (src/capture/world.ts, drawEach). In it:
    // exactly two raised sheets, by name, each at its place; after them what holds the water and runs from it (./draw.ts,
    // weirs), and nothing else. No thing of it stands in the unit's own list.
    const start = makeState(world, SEED, UNIT);
    const raised = drawingOf(UNIT).raised?.(start.slots[UNIT], start.tick, world) ?? [];
    const raisedSheets = raised.filter((thing) => thing.is !== 'model' && thing.is !== 'standin');
    expect(raisedSheets.length).toBe(2);
    expect(raisedSheets).toEqual(upperWaters());
    const upper = [{ name: 'Swamp water, causeway left', x: [-9, -1.4], z: [4, 20], top: -0.04 }, { name: 'Swamp water, causeway right', x: [1.4, 9], z: [4, 20], top: -0.04 }];
    for (const [i, own] of upper.entries()) {
      const sheet = raisedSheets[i] as unknown as { is: string; part: string; piece: string; standIn: boolean; pose: { p: number[] }; shape: { kind: string; outline: number[][] } };
      expect([sheet.is, sheet.shape.kind, sheet.part, sheet.piece, sheet.standIn]).toEqual(['water', 'water', partOf(UNIT, own.name), 'upper', false]);
      const [xs, zs] = [0, 1].map((k) => sheet.shape.outline.map((corner) => corner[k] + sheet.pose.p[k * 2]));
      for (const [got, want] of [[Math.min(...xs), own.x[0]], [Math.max(...xs), own.x[1]], [Math.min(...zs), own.z[0]], [Math.max(...zs), own.z[1]], [sheet.pose.p[1], own.top]]) expect(got).toBeCloseTo(want, 9);
    }
    expect(raised.filter((thing) => thing.is === 'model')).toEqual(weirs(sources));
    expect(raised.length).toBe(2 + weirs(sources).length);
    expect(list.filter((thing) => raised.some((one) => JSON.stringify(one) === JSON.stringify(thing)))).toEqual([]);
    expect(standInsOf(list).filter((s) => s.shape.kind === 'water')).toEqual([]);
    expect(standInsOf(list).filter((s) => models.some((model) => model.part === s.part))).toEqual([]);
    // Each is held to its solid in ./sample/head.test.ts, ./sample/others.test.ts, ./sample/plinth.test.ts, ./sample/fallen.test.ts and ./sample/stone.test.ts (the stone floors and walls: the lead's notes n2550 and n2570). Here the layout's own stand-in
    // of each head takes the model's place, so that the one check of the layout reads the whole area.
    const held = [...solids, vinesSolid];
    const stood = held.map((solid) => standInOf(UNIT, solid));
    expect(layoutFaults(UNIT, [...standInsOf(list), ...stood])).toEqual([]);
    // The broken copies: a head left out is missed by name, each in turn, and a head drawn as a model and as a stand-in is found.
    for (const solid of held) {
      expect(layoutFaults(UNIT, [...standInsOf(list), ...stood.filter((s) => s.part !== standInOf(UNIT, solid).part)]).some((fault) => fault.includes(solid.name)), solid.name).toBe(true);
      expect(layoutFaults(UNIT, [...standInsOf(list), ...stood, standInOf(UNIT, solid)]).some((fault) => fault.includes(solid.name)), solid.name).toBe(true);
    }
  });

  it('lists in parts.json every part it draws under a heading of the kit: each built head as made by the script of its bake, with its files; the rest as stand-ins', () => {
    const lists = wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s)));
    const models = lists.flatMap((list) => list.filter((t): t is BuiltModel => t.is === 'model'));
    // The stand-ins, and every other row of the file, are held as they were: the check reads the rows of the parts no model stands for.
    const others = partsFaults(UNIT, lists).filter((fault) => !models.some((m) => fault.startsWith(`${m.part} `) || fault.startsWith(`${m.part}:`)));
    expect(others).toEqual([]);
    expect([...new Set(models.map((m) => m.part))].sort()).toEqual([...new Set([...builtVines(sources, false), ...builtVines(sources, true), ...builtHeads(sources)].map((model) => model.part))].sort());
    const partsOf = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; file: string } } }).tools.parts;
    const rows = (JSON.parse(readFileSync(resolve(ROOT, 'src', 'scenes', UNIT, partsOf.file), 'utf8')) as { parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch: string; commit: string; path: string } } }[] }).parts;
    for (const part of new Set(models.map((m) => m.part))) {
      const row = rows.find((r) => r.id === part);
      expect(row, `${part} is drawn and is not in parts.json`).toBeDefined();
      // A made file drawn for a part whose row still reads stand-in carries the flag of a stand-in (`BuiltModel.standIn`): the bed beside the paved way, a recorded stand-in. Its row is made by the first way of the first state and names no script; every other model's row is made by the script of its bake.
      const waits = row!.state === Object.keys(partsOf.madeBy)[0];
      expect(models.filter((m) => m.part === part).every((m) => m.standIn === waits), `${part}: the flag is not the row's word`).toBe(true);
      expect(row!.madeOf.by, part).toBe(waits ? partsOf.madeBy[row!.state][0] : partsOf.scriptMade);
      expect(partsOf.madeBy[row!.state], `${part}: ${row!.state}`).toContain(row!.madeOf.by);
      // Every file the drawer may draw for it, at any tier, stands in its row; and every file of the row is there.
      const drawnFiles = models.filter((m) => m.part === part).flatMap((m) => [m.file, ...Object.values(m.files ?? {})]);
      expect(drawnFiles.filter((f) => !row!.madeOf.files.includes(f)), part).toEqual([]);
      expect(row!.madeOf.files.filter((f) => !existsSync(resolve(ROOT, f))), part).toEqual([]);
      if (waits) expect(row!.madeOf.script, part).toBeUndefined();
      if (!waits) expect(row!.madeOf.script?.branch, part).toBeTruthy();
      if (!waits) expect(row!.madeOf.script?.path, part).toBeTruthy();
      if (!waits) expect(row!.madeOf.script?.commit ?? '', part).toMatch(/^[0-9a-f]{7,40}$/);
      // No state draws a part as a model and as a stand-in at once. (The vines are a built file while whole and, until their cut file is made, grey pieces from the cut on: never both in one state.) A head is no stand-in at any state.
      expect(lists.some((list) => twice(list, part)), `${part} is a model and a stand-in at once`).toBe(false);
      if (part !== vinesPart) expect(lists.flatMap((list) => standInsOf(list)).some((t) => t.part === part), `${part} is a model and a stand-in`).toBe(false);
    }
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
    // Before the cut: the built files of the table's own rows and no grey slab. From the cut on: the table's cut rows where it has them; where it has none, the slot's grey pieces, every one fallen.
    const drawnRight = (things: DrawList, cut: boolean): boolean => {
      const built = builtVines(sources, cut);
      if (built.length > 0) return JSON.stringify(things) === JSON.stringify(built);
      const pieces = standInsOf(things);
      if (pieces.length !== things.length) return false;
      if (!cut) return pieces.length === 1 && pieces[0].piece === undefined;
      return pieces.length === cutBuildOf(sources, UNIT).pieces && pieces.every((t) => t.piece !== undefined && t.pose.p[1] < vinesSolid.centre[1]);
    };
    expect(cutFaults(UNIT, vinesOf, drawnRight)).toEqual([]);
    // The broken copies: the states read the wrong way round; the grey slab beside the built file; and the first test's list with the slab added reads as drawn twice.
    expect(cutFaults(UNIT, vinesOf, (things, cut) => drawnRight(things, !cut))).not.toEqual([]);
    const whole = drawn(UNIT, makeState(world, SEED, UNIT));
    expect(drawnRight(whole.filter((t) => (t as { part?: string }).part === vinesPart), false)).toBe(true);
    expect(drawnRight([...whole.filter((t) => (t as { part?: string }).part === vinesPart), standInOf(UNIT, vinesSolid)], false)).toBe(false);
    expect(twice(whole, vinesPart)).toBe(false);
    expect(twice([...whole, standInOf(UNIT, vinesSolid)], vinesPart)).toBe(true);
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
