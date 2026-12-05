// The causeway (src/scenes/causeway/): what it draws against world/layout.json (the sample head as its built
// model, the lead's note n2340, Dec 4, 2026, 3:55 AM MT, point 2; the other upright heads as variants of it, the
// lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2; every other thing as a stand-in), its floors
// along the path, the thick vines at every state of the table, and the same frame from the same tick.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel } from '../../core/draw.ts';
import { cutBuildOf, cutRow } from '../cut.ts';
import { standInOf } from '../standins.ts';
import { makeState } from '../../walk/state.ts';
import { actsIn, bladeHand, cutFaults, drawn, fallTicks, farFrom, lastStateOf, layoutFaults, partsFaults, pathFaults, pathOf, ROOT, SEED, sources, stateIn, swing, tableBefore, walkTo, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent } from '../../walk/contract.ts';
import { builtHeads, fallenHeadSolids, filesFaults, otherHeadSolids, plinthSolids, sampleHeadSolid, stoneSolids } from './sample/head.ts';
import { UNIT, type CausewaySlot } from './system.ts';

const vinesOf = (slot: unknown) => (slot as CausewaySlot).vines;

describe('the causeway', () => {
  it('draws every thing of its area of the layout once: every head that has a built form as its model where the layout has its thing, with a file for every tier, and every other thing as a stand-in at its size and place', () => {
    const list = drawn(UNIT, makeState(world, SEED, UNIT));
    const models = list.filter((thing): thing is BuiltModel => thing.is === 'model');
    const heads = builtHeads(sources);
    const solids = [sampleHeadSolid(sources), ...otherHeadSolids(sources), ...plinthSolids(sources), ...fallenHeadSolids(sources), ...stoneSolids(sources)];
    // The built models are the heads as hero_builder's folder hands them in with no tier named (the sample head, and
    // the other upright heads as variants of it, the plinths under them and the fallen heads: the lead's note n2500, Dec 4, 2026, points 2 and 3): the drawer takes the
    // file of the page's tier from each one's list.
    expect(models).toEqual(heads);
    expect(heads.length).toBe(solids.length);
    for (const model of models) expect(filesFaults(model, sources), model.part).toEqual([]);
    expect(list.filter((thing) => thing.is !== 'model' && thing.is !== 'standin')).toEqual([]);
    expect(standInsOf(list).filter((s) => heads.some((head) => head.part === s.part))).toEqual([]);
    // Each is held to its solid in ./sample/head.test.ts, ./sample/others.test.ts, ./sample/plinth.test.ts, ./sample/fallen.test.ts and ./sample/stone.test.ts (the stone floors and walls: the lead's notes n2550 and n2570). Here the layout's own stand-in
    // of each head takes the model's place, so that the one check of the layout reads the whole area.
    const stood = solids.map((solid) => standInOf(UNIT, solid));
    expect(layoutFaults(UNIT, [...standInsOf(list), ...stood])).toEqual([]);
    // The broken copies: a head left out is missed by name, each in turn, and a head drawn as a model and as a stand-in is found.
    for (const solid of solids) {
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
    expect([...new Set(models.map((m) => m.part))]).toEqual(builtHeads(sources).map((head) => head.part));
    const partsOf = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; file: string } } }).tools.parts;
    const rows = (JSON.parse(readFileSync(resolve(ROOT, 'src', 'scenes', UNIT, partsOf.file), 'utf8')) as { parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch: string; commit: string; path: string } } }[] }).parts;
    for (const part of new Set(models.map((m) => m.part))) {
      const row = rows.find((r) => r.id === part);
      expect(row, `${part} is drawn and is not in parts.json`).toBeDefined();
      expect(row!.madeOf.by, part).toBe(partsOf.scriptMade);
      expect(partsOf.madeBy[row!.state], `${part}: ${row!.state}`).toContain(row!.madeOf.by);
      // Every file the drawer may draw for it, at any tier, stands in its row; and every file of the row is there.
      const drawnFiles = models.filter((m) => m.part === part).flatMap((m) => [m.file, ...Object.values(m.files ?? {})]);
      expect(drawnFiles.filter((f) => !row!.madeOf.files.includes(f)), part).toEqual([]);
      expect(row!.madeOf.files.filter((f) => !existsSync(resolve(ROOT, f))), part).toEqual([]);
      expect(row!.madeOf.script?.branch, part).toBeTruthy();
      expect(row!.madeOf.script?.path, part).toBeTruthy();
      expect(row!.madeOf.script?.commit ?? '', part).toMatch(/^[0-9a-f]{7,40}$/);
      expect(lists.flatMap((list) => standInsOf(list)).some((t) => t.part === part), `${part} is a model and a stand-in`).toBe(false);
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
