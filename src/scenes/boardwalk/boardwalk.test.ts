// The boardwalk (src/scenes/boardwalk/): what it draws against world/layout.json, its floors along the path,
// the vine curtain at every state of the table, and the same frame from the same tick.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { cutStandIns, stillStandIns } from '../standins.ts';
import { PIECES } from './models.ts';
import { areaOf, buildOf, groundOf, partOf, roleOf, solidOf, type UnitBuild } from '../area.ts';
import { cutBuildOf, cutRow } from '../cut.ts';
import { makeState } from '../../walk/state.ts';
import { actsIn, bladeHand, builtByCode, builtSheetsOf, cutFaults, drawn, fallTicks, farFrom, layoutFaults, ROOT, SEED, sources, stateIn, statesOnTheWay, swing, tableBefore, walkTo, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent } from '../../walk/contract.ts';
import { UNIT, type BoardwalkSlot } from './system.ts';

const curtainOf = (slot: unknown) => (slot as BoardwalkSlot).curtain;
const rise = sources.config.walk.build.stepRiseM;
const modelsOf = (list: DrawList): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model');
const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
interface PartsRow { id: string; name: string; method: string; state: string; madeOf: { by: string; files: string[]; script?: { branch: string; commit: string; path: string } } }
const partsOf = json<{ tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; file: string } } }>('config', 'showcase.json').tools.parts;
const partsFile = json<{ unit: string; parts: PartsRow[] }>('src', 'scenes', UNIT, partsOf.file);
const made = builtByCode();

describe('the boardwalk', () => {
  it('draws every thing of its area of the layout once: as the built model of its part, or as a stand-in at its size and place where no model stands for it', () => {
    const state = makeState(world, SEED, UNIT);
    const list = drawn(UNIT, state);
    const models = modelsOf(list);
    const standIns = standInsOf(list);
    expect(faultsOf(list, Object.keys(sources.config.units))).toEqual([]);
    expect(models.length).toBeGreaterThan(0);
    expect(models.every((m) => m.unit === UNIT && m.standIn === false)).toBe(true);
    expect(standIns.filter((s) => models.some((m) => m.part === s.part)).map((s) => s.part)).toEqual([]);
    // A model is held to the solid of its thing in models.test.ts. Here the layout's own stand-in of each part that
    // a model stands for takes the model's place, so that the one check of the layout reads the whole area.
    const replaced = [...stillStandIns(sources, UNIT), ...cutStandIns(curtainOf(state.slots[UNIT]), world, UNIT)].filter((t) => models.some((m) => m.part === t.part));
    expect(layoutFaults(UNIT, [...standIns, ...replaced])).toEqual([]);
  });

  it('lists in parts.json every part it draws: a model as built by the script of the bake, with its files; the rest as stand-ins', () => {
    const lists = wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s)));
    const models = lists.flatMap(modelsOf);
    const standIns = new Set(lists.flatMap((list) => standInsOf(list).map((t) => t.part)));
    const headings = new Set([...readFileSync(resolve(ROOT, 'kit', '03-METHOD.md'), 'utf8').matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1].trim()));
    const ids = partsFile.parts.map((p) => p.id);
    // The one exception to a row that reads built with no made file (the lead's ruling of Dec 11, 2026, 12:13 AM MT, on ruling W3): a row whose part is
    // drawn as a built sheet of water and nowhere as a stand-in, decided with the scenes check's own helper of ruling W3 (builtSheetsOf).
    const builtAlone = [...new Set(lists.flatMap((list) => builtSheetsOf(list).map((t) => t.part)))].filter((id) => !standIns.has(id)).sort();
    const builtStates = Object.keys(partsOf.madeBy).filter((state) => partsOf.madeBy[state].includes(partsOf.scriptMade));
    /** The rows with no made file that read built or name a script, but for the admitted: what the loop's last branch holds, as a list. */
    const builtWithNoFile = (rows: PartsRow[], admitted: readonly string[] = builtAlone): string[] => rows.filter((row) => !models.some((m) => m.part === row.id) && !admitted.includes(row.id) && (builtStates.includes(row.state) || row.madeOf.script !== undefined)).map((row) => row.id);
    expect(partsFile.unit).toBe(UNIT);
    expect(new Set(ids).size).toBe(ids.length);
    for (const row of partsFile.parts) {
      const files = [...new Set(models.filter((m) => m.part === row.id).map((m) => m.file))];
      expect(row.id.startsWith(`${UNIT}.`) && !/\s/.test(row.id), row.id).toBe(true);
      expect(headings.has(row.method), `${row.id}: ${row.method}`).toBe(true);
      expect(row.name, row.id).toBeTruthy();
      expect(row.madeOf.files.length, row.id).toBeGreaterThan(0);
      expect(row.madeOf.files.filter((f) => !existsSync(resolve(ROOT, f))), row.id).toEqual([]);
      expect(partsOf.madeBy[row.state], `${row.id}: ${row.state}`).toContain(row.madeOf.by);
      if (files.length) {
        expect(row.madeOf.by, row.id).toBe(partsOf.scriptMade);
        expect(standIns.has(row.id), `${row.id} is a model and a stand-in`).toBe(false);
        expect(files.filter((f) => !row.madeOf.files.includes(f)), row.id).toEqual([]);
        expect(row.madeOf.script?.branch, row.id).toBeTruthy();
        expect(row.madeOf.script?.path, row.id).toBeTruthy();
        expect(row.madeOf.script?.commit ?? '', row.id).toMatch(/^[0-9a-f]{7,40}$/);
      } else if (builtAlone.includes(row.id)) {
        // The exception: drawn as a built sheet of water and nowhere as a stand-in, the row reads built, by code, and names no script. A first pass, unjudged.
        expect([row.state, row.madeOf.by], row.id).toEqual([made.state, made.by]);
        expect(row.madeOf.script, row.id).toBeUndefined();
      } else {
        expect(standIns.has(row.id), `${row.id} is in parts.json and is never drawn`).toBe(true);
        expect(Object.keys(partsOf.madeBy).filter((state) => partsOf.madeBy[state].includes(partsOf.scriptMade)), row.id).not.toContain(row.state);
        expect(row.madeOf.script, row.id).toBeUndefined();
      }
    }
    // The exception is the unit's waters and no other row. A row with no made file that is no such water, made to read built, is caught: a water's own
    // row under an id the unit draws nothing for. And with the exception withheld each water's row, reading built, is caught.
    expect(builtAlone).toEqual(stillStandIns(sources, UNIT).filter((t) => t.shape.kind === 'water').map((t) => t.part).sort());
    expect(builtAlone.length).toBeGreaterThan(0);
    expect(builtWithNoFile(partsFile.parts)).toEqual([]);
    const stranger = { ...partsFile.parts.find((row) => row.id === builtAlone[0])!, id: `${UNIT}.no-thing-of-the-layout` };
    expect(builtWithNoFile([...partsFile.parts, stranger])).toEqual([stranger.id]);
    expect(builtWithNoFile(partsFile.parts, []).sort()).toEqual(builtAlone);
    expect([...new Set([...models.map((m) => m.part), ...standIns])].filter((part) => !ids.includes(part))).toEqual([]);
  });

  it('draws in both states of the curtain the built files of its table by name, leaves no stand-in for a thing that has a built file, and hands in the same bytes on a second run', () => {
    // The lead's note n2200 of Dec 4, 2026, point 2. The table is the one the config names; a part in two pieces
    // (the curtain, whole and cut) is drawn as the piece its state says and as no other.
    interface TableRow { part: string; piece?: string; file: string }
    const tablePath = buildOf<UnitBuild & { models: string }>(sources, UNIT).models;
    const rows = json<{ parts: TableRow[] }>(tablePath).parts;
    const folder = tablePath.slice(0, tablePath.lastIndexOf('/'));
    const { row } = cutRow(world, UNIT);
    const faults = (list: DrawList, cut: boolean): string[] => {
      const out: string[] = [];
      const standing = cut ? PIECES.cut : PIECES.whole;
      const wanted = rows.filter((r) => r.piece === undefined || r.piece === standing).map((r) => `${folder}/${r.file}`).sort();
      const files = modelsOf(list).map((m) => m.file).sort();
      if (JSON.stringify(files) !== JSON.stringify(wanted)) out.push(`the files drawn are not those of the table for the ${standing} curtain: ${files.filter((f) => !wanted.includes(f)).concat(wanted.filter((f) => !files.includes(f))).join(', ')}`);
      for (const file of files) if (!existsSync(resolve(ROOT, file))) out.push(`${file} is not in the repo`);
      for (const model of modelsOf(list)) if (model.node !== undefined) out.push(`${model.file}: the node ${model.node} alone is drawn at rest`);
      for (const thing of standInsOf(list)) if (rows.some((r) => r.part === thing.part)) out.push(`${thing.part} has a built file and is drawn as a stand-in`);
      return out;
    };
    const states: [boolean, ReturnType<typeof stateIn>][] = [[false, stateIn(UNIT, tableBefore(row.id))], [true, stateIn(UNIT, row.to)]];
    const noFile: string[][] = [];
    for (const [cut, state] of states) {
      const list = drawn(UNIT, state);
      expect(faults(list, cut), cut ? 'cut' : 'whole').toEqual([]);
      expect(JSON.stringify(drawn(UNIT, state))).toBe(JSON.stringify(list));
      noFile.push([...new Set(standInsOf(list).map((t) => t.part))].sort());
      // Broken copies: the other state's piece; one model gone; the layout's stand-in beside its model.
      expect(faults(list, !cut).length, 'the other piece').toBeGreaterThan(0);
      expect(faults(list.filter((t) => t !== modelsOf(list)[0]), cut).length, 'a model gone').toBeGreaterThan(0);
      expect(faults([...list, ...stillStandIns(sources, UNIT)], cut).length, 'a stand-in beside its model').toBeGreaterThan(0);
      expect(faults(list.map((t) => (t.is === 'model' && t === modelsOf(list)[0] ? { ...t, file: `${t.file}.gone` } : t)), cut).length, 'a file that is not there').toBeGreaterThan(0);
    }
    // What still has no built file is the same before the cut and after it, and is some thing of the layout's.
    expect(noFile[1]).toEqual(noFile[0]);
    expect(noFile[0].every((part) => !rows.some((r) => r.part === part))).toBe(true);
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

  it('draws each thing its build names as stopping no body where the layout has it, hands in no solid for it and a solid for every other still thing that stops, and lets the walker stand on the place of its middle', () => {
    const build = buildOf(sources, UNIT);
    const area = areaOf(sources, UNIT);
    const states = statesOnTheWay(UNIT);
    // Past the cut curtain: the deck is open to its broken end.
    const open = stateIn(UNIT, states[states.length - 1]);
    const solids = new Set(groundOf(sources, UNIT).solids.map((solid) => solid.id));
    const stops = area.solids.filter((solid) => solid.moves !== true && roleOf(sources, UNIT, solid.kind) === 'solids').map((solid) => solid.name);
    for (const name of build.noStop ?? []) {
      const thing = solidOf(area, name);
      expect(stops, name).toContain(name);
      expect(solids.has(partOf(UNIT, name)), `${name} is handed in as a solid`).toBe(false);
      expect(drawn(UNIT, open).filter((d) => (d as { part?: string }).part === partOf(UNIT, name)).length, `${name} is drawn`).toBeGreaterThan(0);
      // Thinner than a step is high, so the body goes over it; a thing as high as a step would have to stop.
      expect(thing.size?.[1] ?? rise).toBeLessThan(rise);
      const state = walkTo(open, thing.centre);
      expect(farFrom(state, thing.centre), `the walker comes to the middle of ${name}`).toBeLessThan(0.06);
    }
    expect([...solids].sort()).toEqual(stops.filter((name) => !(build.noStop ?? []).includes(name)).map((name) => partOf(UNIT, name)).sort());
    // What addendum 012, rule 2, orders stands in the config and is read from there.
    expect((build.noStop ?? []).length).toBeGreaterThan(0);
  });

  it('stops the walker at the curtain while it is whole', () => {
    const path = areaOf(sources, UNIT).path;
    const state = walkTo(stateIn(UNIT, cutRow(world, UNIT).row.from), path[path.length - 1].p, { maxTicks: 1200 });
    expect(farFrom(state, path[path.length - 1].p)).toBeGreaterThan(3);
  });

  it('has the curtain whole before the cut and cut from it on, at every state the route stands in, and draws the piece of it that the state names', () => {
    const standing = (things: DrawList, cut: boolean) => things.length === 1 && things[0].is === 'model' && things[0].piece === (cut ? PIECES.cut : PIECES.whole);
    expect(cutFaults(UNIT, curtainOf, standing)).toEqual([]);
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

  it('draws the same frame from the same tick: the whole curtain before the cut, its pieces one by one while they fall, the cut one at rest', () => {
    const { row } = cutRow(world, UNIT);
    const total = fallTicks(world, UNIT);
    const before = JSON.stringify(drawn(UNIT, stateIn(UNIT, tableBefore(row.id))));
    const vines = (frame: string) => (JSON.parse(frame) as DrawList).filter((thing) => thing.is === 'model' && thing.piece !== undefined);
    const run = () => {
      let state = swing(stateIn(UNIT, tableBefore(row.id)), UNIT, bladeHand(UNIT), cutBuildOf(sources, UNIT).swings);
      const frames = [{ fallen: curtainOf(state.slots[UNIT]).fallenTicks, frame: JSON.stringify(drawn(UNIT, state)) }];
      for (let i = 0; i < total + 2; i++) {
        state = swing(state, UNIT, bladeHand(UNIT), 1);
        frames.push({ fallen: curtainOf(state.slots[UNIT]).fallenTicks, frame: JSON.stringify(drawn(UNIT, state)) });
      }
      return frames;
    };
    const a = run();
    expect(run()).toEqual(a);
    expect(a[0].frame).not.toEqual(before);
    const moving = a.filter((f) => f.fallen < total);
    const atRest = a.filter((f) => f.fallen >= total);
    expect(moving.length).toBeGreaterThan(0);
    expect(atRest.length).toBeGreaterThan(1);
    // While the pieces fall each is a model of its own, a node of the cut file, and no two ticks draw alike.
    for (const f of moving) {
      const pieces = vines(f.frame);
      expect(pieces.length, `tick ${f.fallen} of the fall`).toBeGreaterThan(1);
      expect(pieces.every((thing) => thing.is === 'model' && thing.node !== undefined && thing.piece?.startsWith(`${PIECES.cut}:`))).toBe(true);
      expect(new Set(pieces.map((thing) => (thing.is === 'model' ? thing.node : undefined))).size).toBe(pieces.length);
    }
    expect(new Set(moving.map((f) => f.frame)).size).toBe(moving.length);
    // At rest the cut file stands whole, as the state made after the cut has it, and nothing of it moves again.
    expect(new Set(atRest.map((f) => f.frame)).size).toBe(1);
    const rest = vines(atRest[0].frame);
    expect(rest.length).toBe(1);
    expect(rest[0].is === 'model' && rest[0].piece === PIECES.cut && rest[0].node === undefined).toBe(true);
    expect(atRest[0].frame).toEqual(JSON.stringify(drawn(UNIT, stateIn(UNIT, row.to))));
  });
});
