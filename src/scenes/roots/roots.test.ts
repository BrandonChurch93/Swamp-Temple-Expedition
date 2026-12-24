// The hall of roots' folder: every thing of the layout drawn at its size and place, floors that hold the walker
// along the path, the roots and the webs as the state has them at every state of the table that names them, each
// act of the folder reported once and none of another folder's, and the same frame from the same tick. Each test
// also shows a broken copy of what it guards failing.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type DrawList } from '../../core/draw.ts';
import { placeOf } from '../../walk/step.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import type { MovingShape, Shape } from '../../walk/contract.ts';
import { makeState, makeWorld } from '../../walk/state.ts';
import type { World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { areaOf, creatureWords, follow, groundOf, partId, partRows, slotAt, statesOf, walkedInto, walkShape } from '../logrun/blockout.ts';
import { drawnFaults, floorWorld, frameFaults, partsFaults, reportFaults, standsOf, takeFaults, walkFaults, withOneMoved, withoutFloorAt } from '../logrun/checks.ts';
import { goneDrawing, heldOf, takeReaches, takesOf, TO_THE_WALL, wallParts, type GoneSlot, type WallPart } from '../logrun/takes.ts';
import { dressing, handedIn, madeFaults } from './dressing.ts';
import { drawing } from './draw.ts';
import { orderPart } from './draw.ts';
import { mechanism, system, UNIT } from './system.ts';
import { BY_DANGER, BY_WALKER, KIND } from '../logrun/words.ts';
import { partsFaults as listFaults } from '../../../tests/scenes/checks.ts';


const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const seed = sources.config.seed;
const area = areaOf(sources, UNIT);
const creatures = creatureWords(sources);
const showcase = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; folders: { scenes: string }; file: string } }; units: Record<string, { build: { models: string } }> };
/** The words of a row of a list of parts, from the config: the states by the ways a part in each may be made, and the way a script makes one. */
const partsConfig = { states: { built: Object.keys(showcase.tools.parts.madeBy).find((state) => showcase.tools.parts.madeBy[state].includes(showcase.tools.parts.scriptMade))! }, scriptMade: showcase.tools.parts.scriptMade };
/** The bake's table and its folder, from the root of the repo: the config's. And this folder's drawing, as the rows name it. */
const modelsTable = showcase.units[UNIT].build.models;
const modelsFolder = modelsTable.slice(0, modelsTable.lastIndexOf('/'));
const drawFile = `${showcase.tools.parts.folders.scenes}/${UNIT}/draw.ts`;
const foreign = (row: { thing?: string }) => creatures.some((c) => row.thing?.toLowerCase().includes(c));
/** The unit's own parts, no things of the layout: the stand-ins to the walls beside the held webs. */
const walls = wallParts(world, UNIT);
const ownIds = walls.map((wall) => wall.own.part);
/** And the hall's dressing (./dressing.ts): parts of the unit's own under either width of the webs. */
const dressed = dressing.map((d) => d.part);
/** The things of the layout that a made file is handed in for (./dressing.ts): the page draws each as that file. */
const madeThings = handedIn.map((row) => row.part).filter((part) => !dressed.includes(part));
/** The hall as stand-ins alone, as it was drawn before the made shapes stood on the page. */
const grey = goneDrawing(UNIT);
/**
 * A drawing as the checks that every folder shares read it: each made shape of a thing of the layout swapped for
 * the grey stand-ins of its part at the same state, the made dressing left out. A made shape that is not drawn
 * brings no stand-in back, so a thing that is gone, left out or drawn twice still shows; `madeFaults` holds the
 * made shapes themselves.
 */
const greyOf = (list: DrawList, w: World = world, slot?: GoneSlot): DrawList => {
  const under = grey.draw(slot, 0, w);
  return list.flatMap((t) => (t.is === 'model' ? under.filter((u) => u.is === 'standin' && u.part === t.part) : [t]));
};
const greyAt = (w: World = world, slot?: GoneSlot): DrawList => greyOf(drawing.draw(slot, 0, w), w, slot);
/** The made things of the layout that a state has taken away: those the grey drawing of that state no longer holds. */
const takenAt = (w: World = world, slot?: GoneSlot): string[] => madeThings.filter((part) => !standInsOf(grey.draw(slot, 0, w)).some((u) => u.part === part));
/** A drawing as a list of parts reads it: each made shape as one grey thing under its part's id. */
const asParts = (list: DrawList): DrawList => { const one = standInsOf(list)[0] ?? standInsOf(grey.draw(undefined, 0, world))[0]; return list.map((t) => (t.is === 'model' ? { ...one, part: t.part } : t)); };

// THE WEBS UNDER EITHER WIDTH. A stand-in to the wall stands only where world/layout.json leaves a gap between the
// held webs and the wall beside them: the gap is read from the layout by code, and where the webs reach from wall
// to wall there is none. So that the folder holds whichever width the layout gives the webs, the tests of the
// stand-ins run on the layout as it stands and on a copy in memory with the other kind of webs: set from wall to
// wall where the layout leaves gaps, narrowed where it leaves none. The layout itself is never moved.
const EPS = 1e-9;
/** How many bodies wide the narrowed copy leaves the hall open on each side of the webs: more than one, so that a body passes. */
const BODIES_BESIDE = 2;
const body = sources.config.walk.bodyWidthM;
const low = (s: { centre: number[]; size?: number[] }, i: number): number => s.centre[i] - s.size![i] / 2;
const high = (s: { centre: number[]; size?: number[] }, i: number): number => s.centre[i] + s.size![i] / 2;
const heldParts = heldOf(sources, world.table, UNIT).parts;
const heldNames = takesOf(sources, world.table, UNIT).flatMap((t) => t.parts).filter((p) => heldParts.includes(p.part)).map((p) => p.name);
/** A held thing across the hall, by the layout's own numbers: its own two faces, and the faces of the walls that stand beside it. */
interface Across { name: string; min: number; max: number; left: number; right: number }
const acrossOf = (src: WalkSources): Across[] => {
  const solids = areaOf(src, UNIT).solids;
  return solids.filter((s) => heldNames.includes(s.name)).map((webs) => {
    const beside = solids.filter((s) => s.kind === KIND.wall && !s.moves && s.size !== undefined && [1, 2].every((i) => low(s, i) < high(webs, i) && high(s, i) > low(webs, i)));
    return {
      name: webs.name, min: low(webs, 0), max: high(webs, 0),
      left: Math.max(...beside.filter((s) => s.centre[0] < webs.centre[0]).map((s) => high(s, 0))),
      right: Math.min(...beside.filter((s) => s.centre[0] > webs.centre[0]).map((s) => low(s, 0))),
    };
  });
};
/** The gaps the layout leaves beside the held things, in metres, the narrowest first: none where a thing stands from wall to wall. */
const gapsOf = (src: WalkSources): number[] => acrossOf(src).flatMap((a) => [a.min - a.left, a.right - a.max]).filter((gap) => gap > EPS).sort((a, b) => a - b);
/** A copy of the sources in memory with each held thing set between two places across the hall. */
const withHeld = (place: (a: Across) => [number, number]): WalkSources => {
  const layout = structuredClone(sources.layout);
  const solids = layout.areas.find((a) => a.id === area.id)!.solids;
  for (const a of acrossOf(sources)) {
    const solid = solids.find((s) => s.name === a.name)!;
    const [min, max] = place(a);
    solid.centre[0] = (min + max) / 2;
    solid.size![0] = max - min;
  }
  return { ...sources, layout };
};
/** A layout the tests run on: its sources, its world, and the stand-ins to the walls that it asks for. */
interface Laid { name: string; src: WalkSources; world: World; walls: WallPart[]; ownIds: string[] }
const laid = (name: string, src: WalkSources, w: World = makeWorld(src, [system])): Laid => {
  const its = wallParts(w, UNIT);
  return { name, src, world: w, walls: its, ownIds: its.map((wall) => wall.own.part) };
};
const asLaid = laid('the layout as it stands', sources, world);
const gapped = gapsOf(sources).length > 0;
const other = gapped
  ? laid('a copy with the webs set from wall to wall', withHeld((a) => [a.left, a.right]))
  : laid('a copy with the webs narrowed', withHeld((a) => [a.left + BODIES_BESIDE * body, a.right - BODIES_BESIDE * body]));
const withGaps = gapped ? asLaid : other;
const wallToWall = gapped ? other : asLaid;
const eitherWidth = [asLaid, other];
/** The ids under which a stand-in to the wall is drawn and listed begin so. */
const wallId = partId(UNIT, TO_THE_WALL);

describe('the hall of roots, drawn', () => {
  it('draws every thing of the layout at its size and place, under either width of the webs', () => {
    for (const l of eitherWidth) {
      expect(drawnFaults(l.src, UNIT, greyAt(l.world), {}, [], l.ownIds), l.name).toEqual([]);
      // Each thing that the bake made a file of is drawn as that file, once, and as no stand-in beside it.
      const page = drawing.draw(undefined, 0, l.world);
      expect(madeFaults(l.src, page), l.name).toEqual([]);
      expect(standInsOf(page).filter((t) => handedIn.some((row) => row.part === t.part)), l.name).toEqual([]);
    }
    expect(madeThings.length).toBeGreaterThan(0);
  });
  it('fails on a broken copy: one thing moved, one left out, a made shape left out, drawn twice, drawn grey beside its file, or from a file that is not its own', () => {
    const list = greyAt();
    expect(drawnFaults(sources, UNIT, withOneMoved(list, standInsOf(list)[0].part), {}, [], ownIds)).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, list.slice(1), {}, [], ownIds)).not.toEqual([]);
    // A part of the unit's own that the test is not told of is a fault too: the stand-ins beside the narrower webs.
    expect(withGaps.ownIds.length).toBeGreaterThan(0);
    expect(drawnFaults(withGaps.src, UNIT, greyAt(withGaps.world), {}, [], [])).not.toEqual([]);
    // The made shapes: one of a thing of the layout left out, drawn twice, drawn grey beside its file, from another's file.
    const page = drawing.draw(undefined, 0, world);
    const one = page.find((t) => t.is === 'model' && madeThings.includes(t.part))!;
    const next = page.find((t) => t.is === 'model' && t !== one)!;
    if (one.is !== 'model' || next.is !== 'model') throw new Error('no made shape is drawn');
    expect(madeFaults(sources, page.filter((t) => t !== one))).not.toEqual([]);
    expect(madeFaults(sources, [...page, one])).not.toEqual([]);
    expect(madeFaults(sources, [...page, ...grey.draw(undefined, 0, world).filter((u) => u.is === 'standin' && u.part === one.part)])).not.toEqual([]);
    expect(madeFaults(sources, page.map((t) => (t === one ? { ...one, file: next.file } : t)))).not.toEqual([]);
    expect(madeFaults(sources, page.map((t) => (t === one ? { ...one, files: {} } : t)))).not.toEqual([]);
    // A thing that a state took away is drawn no more, grey or made: one still drawn is caught.
    expect(madeFaults(sources, page, [one.part])).not.toEqual([]);
  });
  it('draws the same frame from the same tick, and a copy that counts its calls does not', () => {
    const states = statesOf(world.table, sources, UNIT);
    const slot = slotAt(mechanism, world, seed, states[states.length - 1].id);
    expect(frameFaults((tick) => drawing.draw(slot, tick, world), [0, 7, 240])).toEqual([]);
    let calls = 0;
    const broken = (): DrawList => { calls += 1; return drawing.draw(slot, 0, world).slice(calls); };
    expect(frameFaults(broken, [0, 7, 240])).not.toEqual([]);
  });
  it('keeps a parts.json that is the list of what it draws, with the rows of the stand-ins to the walls where the webs leave gaps and none drawn where they leave none; a list with a row less is caught', () => {
    const file = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, 'parts.json'), 'utf8')) as { unit: string; parts: { id: string; name: string; state: string; ended?: { addendum: string; rule: number; commit: string } }[] };
    const wallRow = (row: { name: string; state: string }): boolean => row.state === 'stand-in' && heldNames.some((name) => row.name.startsWith(`${TO_THE_WALL}: ${name},`));
    // The file as it lies, against the layout as it stands. Where the layout's webs reach from wall to wall, a row
    // of a stand-in to their wall may still lie in the file and is let stand, named here: it is the row of what the
    // narrower webs draw, and it comes off the list with the lead's word. Every other row is held as before.
    const letStand = file.parts.filter((row) => wallRow(row) && !ownIds.includes(row.id));
    const sifted = { ...file, parts: file.parts.filter((row) => !letStand.includes(row)) };
    const list = asParts(drawing.draw(undefined, 0, world));
    const own = [...walls.map((wall) => wall.own), ...dressing];
    // And the words at the murals (./draw.ts, orderPart): a part of the unit's own that is not drawn at rest.
    own.push(orderPart);
    // A row of a part that the page draws as its made file reads `built` (addendum 005, rules 54 to 56): made by
    // script, its files the made file, the bake's table and this folder's drawing, its script named with its
    // branch and commit. Every other row is a stand-in's. The list of the layout is held with each built row
    // read as the row it began as.
    const asked = partRows(sources, UNIT, own);
    const builtFaults = (rows: typeof file.parts): string[] => rows.flatMap((row) => {
      const made = handedIn.find((r) => r.part === row.id);
      const of = (row as unknown as { madeOf: { by: string; files: string[]; script?: { branch?: string; commit?: string; path?: string } } }).madeOf;
      if (!made) return row.state === partsConfig.states.built ? [`${row.id}: it reads built and the bake made no file of it`] : [];
      const out: string[] = [];
      if (row.state !== partsConfig.states.built || of.by !== partsConfig.scriptMade) out.push(`${row.id}: it is drawn as a made file and its row does not read built by script`);
      if (!of.files.includes(`${modelsFolder}/${made.file}`) || !of.files.includes(modelsTable) || !of.files.includes(drawFile)) out.push(`${row.id}: its row does not name its made file, the bake's table and the drawing`);
      if (!of.files.every((f) => existsSync(resolve(ROOT, f)))) out.push(`${row.id}: a file of its row is not there`);
      if (!of.script?.branch || !of.script?.commit || !of.script?.path) out.push(`${row.id}: its row does not name the script's branch, commit and path`);
      return out;
    });
    expect(builtFaults(sifted.parts)).toEqual([]);
    const firstBuilt = sifted.parts.findIndex((row) => handedIn.some((r) => r.part === row.id));
    const withBuilt = (change: (row: Record<string, unknown>) => Record<string, unknown>): typeof file.parts => sifted.parts.map((row, i) => (i === firstBuilt ? change(JSON.parse(JSON.stringify(row)) as Record<string, unknown>) as unknown as typeof row : row));
    expect(builtFaults(withBuilt((row) => ({ ...row, state: asked.parts[0].state })))).not.toEqual([]);
    expect(builtFaults(withBuilt((row) => ({ ...row, madeOf: { ...(row.madeOf as object), files: [drawFile] } })))).not.toEqual([]);
    expect(builtFaults(withBuilt((row) => ({ ...row, madeOf: { ...(row.madeOf as object), script: {} } })))).not.toEqual([]);
    // A broken copy: a row that reads built and the bake made no file of it. While a row of the file is still a
    // stand-in's, that row read as built; once every row is a made file's, a row more, of a part no bake made.
    const greyRow = sifted.parts.findIndex((row) => !handedIn.some((r) => r.part === row.id));
    const readBuilt = greyRow >= 0
      ? sifted.parts.map((row, i) => (i === greyRow ? { ...row, state: partsConfig.states.built } : row))
      : [...sifted.parts, { ...sifted.parts[firstBuilt], id: `${sifted.parts[firstBuilt].id}-never-made`, state: partsConfig.states.built }];
    expect(builtFaults(readBuilt)).not.toEqual([]);
    // The rows as they began: a built row with the state and the making of the row the layout asks for.
    sifted.parts = sifted.parts.map((row) => { const began = asked.parts.find((r) => r.id === row.id); return began && handedIn.some((r) => r.part === row.id) ? { ...row, state: began.state, madeOf: began.madeOf } as typeof row : row; });
    expect(partsFaults(sources, UNIT, sifted, list, own)).toEqual([]);
    expect(partsFaults(sources, UNIT, { ...sifted, parts: sifted.parts.slice(1) }, list, own)).not.toEqual([]);
    // Nothing is let stand where the layout leaves gaps, and nothing but a row of a stand-in to the wall anywhere:
    // a row of anything else that nothing draws is caught.
    if (gapped) expect(letStand).toEqual([]);
    // A row that is let stand is the row of a part that an addendum of the manager's ended by name (addendum 012,
    // rule 7): it carries `ended`, with the addendum's file, which lies in the kit. One without it is caught.
    const unmarked = (rows: typeof letStand): string[] => rows.filter((row) => row.ended === undefined || !existsSync(resolve(ROOT, 'kit/addenda', row.ended.addendum))).map((row) => row.id);
    expect(unmarked(letStand)).toEqual([]);
    if (!gapped) {
      expect(letStand.length).toBeGreaterThan(0);
      expect(unmarked(letStand.map(({ ended: _gone, ...row }) => row))).toEqual(letStand.map((row) => row.id));
      expect(unmarked(letStand.map((row) => ({ ...row, ended: { ...row.ended!, addendum: `${row.ended!.addendum}.gone` } })))).toEqual(letStand.map((row) => row.id));
    }
    const stray = { ...sifted.parts[0], id: `${sifted.parts[0].id}-twice`, name: `${sifted.parts[0].name}, twice` };
    expect(partsFaults(sources, UNIT, { ...sifted, parts: [...sifted.parts, stray] }, list, own)).not.toEqual([]);
    // Under either width: the list that layout asks for is the list of what is drawn, and it holds a row for every
    // stand-in to the wall, each a stand-in, and for no other.
    for (const l of eitherWidth) {
      const asked = partRows(l.src, UNIT, [...l.walls.map((wall) => wall.own), ...dressing]);
      expect(partsFaults(l.src, UNIT, asked, asParts(drawing.draw(undefined, 0, l.world)), [...l.walls.map((wall) => wall.own), ...dressing]), l.name).toEqual([]);
      expect(asked.parts.filter(wallRow).map((row) => row.id).sort(), l.name).toEqual([...l.ownIds].sort());
      expect(l.ownIds.length, l.name).toBe(gapsOf(l.src).length);
      expect(l.ownIds.every((id) => id.startsWith(wallId)), l.name).toBe(true);
    }
    // Where the webs leave gaps, a list without the rows of the stand-ins is caught.
    const wide = partRows(withGaps.src, UNIT, [...withGaps.walls.map((wall) => wall.own), ...dressing]);
    expect(withGaps.ownIds.length).toBeGreaterThan(0);
    expect(partsFaults(withGaps.src, UNIT, { ...wide, parts: wide.parts.filter((row) => !withGaps.ownIds.includes(row.id)) }, asParts(drawing.draw(undefined, 0, withGaps.world)), [...withGaps.walls.map((wall) => wall.own), ...dressing])).not.toEqual([]);
    // Where they reach from wall to wall, none is asked for, and the list of the narrower webs is caught as it is.
    expect(wallToWall.ownIds).toEqual([]);
    expect(partsFaults(wallToWall.src, UNIT, wide, asParts(drawing.draw(undefined, 0, wallToWall.world)), dressing)).not.toEqual([]);
  });
  it('has an ended row asked the other way round by the list check that every folder shares: not drawn is no fault, drawn is the fault, and a row that is not ended and not drawn stays one', () => {
    const file = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, 'parts.json'), 'utf8')) as { parts: { id: string; ended?: unknown }[] };
    const ended = file.parts.filter((row) => row.ended !== undefined).map((row) => row.id);
    const live = file.parts.filter((row) => row.ended === undefined).map((row) => row.id);
    const list = drawing.draw(undefined, 0, world);
    const naming = (faults: string[], ids: string[]): string[] => ids.filter((id) => faults.some((fault) => fault.startsWith(`${id} `)));
    // As the layout stands the webs reach from wall to wall: nothing of an ended part is drawn, and none is named.
    if (!gapped) {
      expect(ended.length).toBeGreaterThan(0);
      expect(naming(listFaults(UNIT, [list]), ended)).toEqual([]);
      // Nothing drawn at all: every row that is not ended is named as never drawn, and no ended row is.
      expect(naming(listFaults(UNIT, [[]]), ended)).toEqual([]);
      expect(naming(listFaults(UNIT, [[]]), live)).toEqual(live);
      // A broken copy: the drawing with a stand-in that carries an ended part's id. Ended and drawn is the fault.
      // The stand-in is the page's own where it draws one, and else one of the drawing with no made file.
      const one = list.find((thing) => thing.is === 'standin') ?? grey.draw(undefined, 0, world).find((thing) => thing.is === 'standin');
      expect(one).toBeDefined();
      for (const id of ended) expect(naming(listFaults(UNIT, [[...list, { ...one!, part: id } as DrawList[number]]]), ended), id).toEqual([id]);
    }
  });
});


describe('the hall of roots, walked', () => {
  it('holds the walker on its floors along the path of the layout, from the log run to the way on', () => {
    expect(walkFaults(sources, UNIT)).toEqual([]);
  });
  it('fails on a broken copy: the floor under a point of the path taken away', () => {
    const p = area.path[2].p;
    expect(walkFaults(sources, UNIT, floorWorld(sources, UNIT, withoutFloorAt(groundOf(sources, UNIT, []), p[0], p[2])))).not.toEqual([]);
  });
  it('gives the table a place, under its own id, for every state of the area that a going leads into', () => {
    const places = system.ground!(sources).places.map((p) => p.state);
    const into = walkedInto(world.table, sources, UNIT);
    expect(into.length).toBeGreaterThan(3);
    for (const s of into) expect(places, s.id).toContain(s.id);
    // The broken copy: the places of the states that are places of their own, without those that share one.
    const bare = system.ground!(sources).places.filter((p) => placeOf(world.table, p.state) === p.state).map((p) => p.state);
    expect(into.every((s) => bare.includes(s.id))).toBe(false);
  });
});

describe('the roots and the webs', () => {
  it('stand until their act of the table is taken and are gone from then on, at every state that names them and in the escape', () => {
    expect(takesOf(sources, world.table, UNIT).filter((t) => t.gone).length).toBe(3);
    expect(takeFaults(sources, world, UNIT, mechanism, (slot) => greyOf(drawing.draw(slot, 0, world), world, slot), (slot) => system.moving!(slot, 0, world).shapes, dressed)).toEqual([]);
  });
  it('fail on a broken copy: a mechanism that takes no row of the table', () => {
    const broken = { ...mechanism, on: (slot: ReturnType<typeof mechanism.rest>) => slot };
    expect(takeFaults(sources, world, UNIT, broken, (slot) => greyOf(drawing.draw(slot, 0, world), world, slot), (slot) => system.moving!(slot, 0, world).shapes, dressed)).not.toEqual([]);
  });
});

describe('the cut webs, held in the way until the spider has fallen (kit/addenda/008, rule 10)', () => {
  const rows = world.table.areas.find((a) => a.area === area.id)!.acts;
  const hit = rows.find((r) => r.hits !== undefined && r.toWhenDown !== undefined)!;
  const backTo = [...new Set(rows.filter((r) => r.by === BY_DANGER).map((r) => r.to))];
  const cut = rows.find((r) => r.by === BY_WALKER && r.thing !== undefined && backTo.includes(r.to))!;
  const held = heldOf(sources, world.table, UNIT);
  const names = takesOf(sources, world.table, UNIT).flatMap((t) => t.parts).filter((p) => held.parts.includes(p.part)).map((p) => p.name);
  const solidAt = (slot: ReturnType<typeof mechanism.rest>): string[] => system.moving!(slot, 0, world).shapes.filter((m) => m.solid).map((m) => m.id);
  const drawnAt = (slot: ReturnType<typeof mechanism.rest>): string[] => drawing.draw(slot, 0, world).flatMap((t) => (t.is === 'standin' || t.is === 'model' ? [t.part] : []));
  /** The states of the fight: from the state the cut leads to, by the table's rows, as far as the state the last hit leads to. */
  const fight = (() => {
    const seen = [cut.to];
    for (let n = 0; n < seen.length; n += 1) for (const r of rows) if (r.from === seen[n] && r.to !== hit.toWhenDown && !seen.includes(r.to) && r.to !== cut.from) seen.push(r.to);
    return seen;
  })();
  /** What is wrong with the held webs at the states of the fight and after it, for a way of making the slot at a state. */
  const heldFaults = (slotOf: (state: string) => ReturnType<typeof mechanism.rest>): string[] => {
    const faults: string[] = [];
    for (const state of fight) {
      const slot = slotOf(state);
      for (const name of names) if (!solidAt(slot).includes(name)) faults.push(`${state}: "${name}" does not stop the body`);
      for (const part of held.parts) if (!drawnAt(slot).includes(part)) faults.push(`${state}: ${part} is not drawn`);
    }
    const after = [hit.toWhenDown!, ...rows.filter((r) => r.from === hit.toWhenDown).map((r) => r.to), world.table.last];
    for (const state of after) {
      const slot = slotOf(state);
      for (const name of names) if (solidAt(slot).includes(name)) faults.push(`${state}: "${name}" still stops the body`);
      for (const part of held.parts) if (drawnAt(slot).includes(part)) faults.push(`${state}: ${part} is still drawn`);
    }
    return faults;
  };
  it('are the things whose cut leads to where the fight\'s set-back returns, held until the state the last hit leads to', () => {
    expect(held.until).toEqual([hit.toWhenDown]);
    expect(held.parts.length).toBeGreaterThan(0);
    expect(held.parts).toEqual(takesOf(sources, world.table, UNIT).filter((t) => t.verb === cut.verb && t.thing === cut.thing).flatMap((t) => t.parts.map((p) => p.part)));
    expect(fight.length).toBeGreaterThan(1);
    expect(fight).not.toContain(hit.toWhenDown);
  });
  it('stop the body and are drawn at every state of the fight, and are gone once the spider has fallen and from then on', () => {
    expect(heldFaults((state) => slotAt(mechanism, world, seed, state))).toEqual([]);
    // Before the cut they stand as any thing that can be cut; the cut itself is reported once (the acts' test).
    expect(names.every((name) => solidAt(slotAt(mechanism, world, seed, cut.from)).includes(name))).toBe(true);
  });
  it('open at the tick the table comes to the state the last hit leads to, and stay shut through a set-back', () => {
    const atCut = slotAt(mechanism, world, seed, cut.to);
    for (const row of rows.filter((r) => r.by === BY_DANGER)) {
      const back = system.putBack!(follow(mechanism, atCut, world, row.from), { world, row } as never);
      expect(names.every((name) => solidAt(back).includes(name)), row.id).toBe(true);
    }
    const fallen = follow(mechanism, follow(mechanism, atCut, world, hit.from), world, hit.toWhenDown!);
    expect(names.some((name) => solidAt(fallen).includes(name))).toBe(false);
  });
  it('keeps one world box per remaining footing, curtain or mural, including the held webs until the way opens', () => {
    const eligible = [
      'Floor slabs', 'Hanging roots, thick, near left', 'Hanging roots, thin, across the hall',
      'Hanging roots, thick, right (over the murals)', 'Murals on the right wall', 'Webs across the far end',
    ].map((name) => partId(UNIT, name));
    const [floor, left, thin, right, mural, webs] = eligible;
    expect(held.parts).toContain(webs);

    type Slot = ReturnType<typeof mechanism.rest>;
    function check(w: World, slot?: Slot, showOrder = false) {
      const boxes = standInsOf(grey.draw(slot, 0, w)).filter((s) => eligible.includes(s.part));
      const page = drawing.draw(slot, 0, w);
      const models = page.filter((t) => t.is === 'model');
      expect(page.filter((t) => t.is === 'words' && t.id === orderPart.part)).toHaveLength(showOrder ? 1 : 0);
      const active = boxes.map((s) => s.part).sort();
      expect(models.filter((m) => m.failedStandIn !== undefined).map((m) => m.part).sort()).toEqual(active);
      expect(models.filter((m) => eligible.includes(m.part)).map((m) => m.part).sort()).toEqual(active);
      expect(standInsOf(page).filter((s) => eligible.includes(s.part))).toEqual([]);
      for (const box of boxes) {
        const model = models.find((m) => m.part === box.part)!;
        expect(model).toMatchObject({ unit: UNIT, standIn: false });
        expect(model.piece).toBeUndefined();
        expect(box).toMatchObject({ is: 'standin', standIn: true, unit: UNIT, shape: { kind: 'box' } });
        expect(box.piece).toBeUndefined();
        expect(model.failedStandIn, box.part).toEqual(box);
        const solid = areaOf(w.sources, UNIT).solids.find((s) => partId(UNIT, s.name) === box.part)!;
        const [x, y, z] = solid.centre;
        const down = slot?.sink?.downM ?? 0;
        expect(box.shape).toEqual({ kind: 'box', size: solid.size });
        expect(box.pose.p).toEqual([x, y - down, z]);
        expect(model.pose.p).toEqual([0, 0 - down, 0]);
      }
      expect(active).toContain(floor);
      expect(active).toContain(mural);
      return active;
    }

    for (const { world: w } of eitherWidth) {
      expect(check(w)).toEqual([...eligible].sort());
      const sink = { fromM: 0, downM: sources.config.walk.eyeHeightM };
      expect(check(w, { ...mechanism.rest(w), sink })).toEqual([...eligible].sort());
    }

    const curtain = rows.find((r) => r.by === BY_WALKER && r.thing === 'roots')!;
    const light = rows.find((r) => r.by === BY_WALKER && r.thing === 'murals')!;
    const passage = rows.find((r) => r.by === BY_WALKER && r.thing === 'thin roots')!;
    const skip = rows.find((r) => r.from === curtain.from && r.to === passage.from)!;
    const onward = rows.find((r) => r.from === light.to && r.to === passage.from)!;
    function take(slot: Slot, row: typeof curtain): Slot {
      expect(slot.at).toBe(row.from);
      return { ...mechanism.on(slot, row, world), at: row.to };
    }
    const at = (state: string) => slotAt(mechanism, world, seed, state);
    const start = at(curtain.from);
    expect(check(world, start)).toEqual([...eligible].sort());
    const uncovered = take(start, curtain);
    const seen = [floor, thin, mural, webs].sort();
    expect(check(world, uncovered)).toEqual(seen);
    const lit = take(uncovered, light);
    expect(check(world, lit, true)).toEqual(seen);
    const ahead = take(lit, onward);
    expect(check(world, ahead)).toEqual(seen);
    expect(check(world, take(ahead, passage))).toEqual([floor, mural, webs].sort());
    const past = take(start, skip);
    expect(check(world, past)).toEqual([...eligible].sort());
    expect(check(world, take(past, passage))).toEqual([floor, left, right, mural, webs].sort());

    const atCut = at(cut.to);
    expect(check(world, atCut)).toContain(webs);
    for (const state of fight) expect(check(world, at(state)), state).toContain(webs);
    const setbacks = rows.filter((r) => r.by === BY_DANGER);
    expect(setbacks.length).toBeGreaterThan(0);
    for (const row of setbacks) {
      const back = system.putBack!(follow(mechanism, atCut, world, row.from), { world, row } as never);
      expect(check(world, back), row.id).toContain(webs);
    }
    const open = follow(mechanism, follow(mechanism, atCut, world, hit.from), world, hit.toWhenDown!);
    expect(check(world, open)).not.toContain(webs);
    expect(check(world, at(world.table.last))).not.toContain(webs);
    expect(check(world)).toEqual([...eligible].sort());
  });

  /** The box of a shape that stands square to the hall. */
  const span = (shape: Shape): { min: number[]; max: number[] } | undefined =>
    shape.kind === 'box' && shape.turnYDeg === 0 ? { min: shape.centre.map((c, i) => c - shape.size[i] / 2), max: shape.centre.map((c, i) => c + shape.size[i] / 2) } : undefined;
  /** How wide the hall stands open beside and between what stops the body where the held webs hang, from the outermost solid on one side to that on the other. */
  const openAt = (w: World, shapes: readonly MovingShape[]): number[] => takesOf(w.sources, w.table, UNIT).flatMap((t) => t.parts).filter((p) => held.parts.includes(p.part)).flatMap((p) => {
    const webs = span(walkShape(p.solid))!;
    const across = [...w.ground.solids.map((solid) => solid.shape), ...shapes.filter((m) => m.solid).map((m) => m.shape)].map(span)
      .filter((b): b is { min: number[]; max: number[] } => b !== undefined && [1, 2].every((i) => b.min[i] < webs.max[i] && b.max[i] > webs.min[i])).sort((a, b) => a.min[0] - b.min[0]);
    const open: number[] = [];
    let reached = across[0].max[0];
    for (const b of across) { if (b.min[0] - reached > EPS) open.push(b.min[0] - reached); reached = Math.max(reached, b.max[0]); }
    return open;
  });
  const shapesAt = (l: Laid, state: string): MovingShape[] => system.moving!(slotAt(mechanism, l.world, seed, state), 0, l.world).shapes;
  /**
   * What is wrong with what stops the body beside the held webs, against the layout's own numbers: a stand-in to
   * the wall in every gap the layout leaves beside them, as wide as that gap; none where it leaves none; and
   * nowhere a body's width left open.
   */
  const besideFaults = (l: Laid, shapes: readonly MovingShape[]): string[] => {
    const faults: string[] = [];
    const gaps = gapsOf(l.src);
    const stand = shapes.filter((m) => m.solid && m.id.startsWith(TO_THE_WALL)).map((m) => (m.shape.kind === 'box' ? m.shape.size[0] : Number.NaN)).sort((a, b) => a - b);
    if (stand.length !== gaps.length) faults.push(`${stand.length} stand-ins to the walls stand where the layout leaves ${gaps.length} gaps beside the webs`);
    else gaps.forEach((gap, i) => { if (!(Math.abs(stand[i] - gap) <= EPS)) faults.push(`a stand-in to the wall ${stand[i]} m wide stands in a gap of ${gap} m`); });
    for (const open of openAt(l.world, shapes).filter((m) => m >= body)) faults.push(`${open} m stand open beside the webs: a body passes`);
    return faults;
  };
  it('reach both walls while they stand, by a named stand-in solid only where the layout leaves a gap beside them and by themselves where it leaves none: no body passes beside them, before the cut and through the fight, under either width of the webs', () => {
    // The two kinds of webs are both under test, whichever of them the layout holds.
    expect(gapsOf(withGaps.src).length).toBe(2 * held.parts.length);
    expect(gapsOf(wallToWall.src)).toEqual([]);
    for (const l of eitherWidth) {
      for (const state of [cut.from, ...fight]) expect(besideFaults(l, shapesAt(l, state)), `${l.name}, ${state}`).toEqual([]);
      // Once the spider has fallen the way is open across the hall, and nothing of a stand-in is left.
      const after = shapesAt(l, hit.toWhenDown!);
      expect(after.some((m) => m.id.startsWith(TO_THE_WALL)), l.name).toBe(false);
      expect(openAt(l.world, after).some((m) => m >= body), l.name).toBe(true);
    }
  });
  it('fails on a broken copy: the narrower webs alone, which a body passes on either side; and stand-ins set beside webs that reach the walls', () => {
    const narrow = shapesAt(withGaps, cut.to);
    const alone = narrow.filter((m) => !m.id.startsWith(TO_THE_WALL));
    expect(openAt(withGaps.world, alone).filter((m) => m >= body).length).toBe(gapsOf(withGaps.src).filter((gap) => gap >= body).length);
    expect(openAt(withGaps.world, alone).filter((m) => m >= body).length).toBeGreaterThan(0);
    expect(besideFaults(withGaps, alone)).not.toEqual([]);
    // A stand-in where the layout leaves no gap is a fault as much as none where it leaves one.
    expect(besideFaults(wallToWall, [...shapesAt(wallToWall, cut.to), ...narrow.filter((m) => m.id.startsWith(TO_THE_WALL))])).not.toEqual([]);
  });
  /**
   * What is wrong with the stand-ins to the walls as drawn in a list, against what stops the body at the same slot:
   * each solid of the stand-in is drawn once, as a box of its size at its place, none is drawn that stops no body,
   * and none that is no stand-in of this layout's.
   */
  const wallFaults = (l: Laid, list: DrawList, shapes: readonly MovingShape[]): string[] => {
    const faults: string[] = [];
    const solid = shapes.filter((m) => m.solid && m.id.startsWith(TO_THE_WALL));
    const drawn = list.flatMap((t) => (t.is === 'standin' && t.part.startsWith(wallId) ? [t] : []));
    for (const m of solid) {
      const wall = l.walls.find((w) => w.own.name === m.id);
      const its = drawn.filter((t) => t.part === wall?.own.part);
      if (its.length !== 1) { faults.push(`"${m.id}" stops the body and is drawn ${its.length} times`); continue; }
      const t = its[0];
      const stops = m.shape;
      const seen = t.shape;
      if (stops.kind !== 'box' || seen.kind !== 'box' || t.unit !== UNIT || !t.standIn) { faults.push(`"${m.id}" is not drawn as a box of the unit's stand-ins`); continue; }
      if ([0, 1, 2].some((i) => Math.abs(t.pose.p[i] - stops.centre[i]) > EPS || Math.abs(seen.size[i] - stops.size[i]) > EPS)) faults.push(`"${m.id}" is not drawn where it stops the body`);
    }
    for (const t of drawn) {
      if (!l.ownIds.includes(t.part)) faults.push(`${t.part} is drawn and is no stand-in of ${l.name}`);
      else if (!solid.some((m) => l.walls.find((w) => w.own.name === m.id)?.own.part === t.part)) faults.push(`${t.part} is drawn and stops no body`);
    }
    return faults;
  };
  const both = (l: Laid, state: string): [DrawList, MovingShape[]] => { const slot = slotAt(mechanism, l.world, seed, state); return [greyOf(drawing.draw(slot, 0, l.world), l.world, slot), system.moving!(slot, 0, l.world).shapes]; };
  const drawnWalls = (list: DrawList): number => list.filter((t) => t.is === 'standin' && t.part.startsWith(wallId)).length;
  it('are drawn in grey beside the webs wherever a stand-in stops the body and nowhere else: no unseen wall stands in the hall, none is drawn where the webs reach the walls, and none once the spider has fallen', () => {
    for (const l of eitherWidth) {
      expect(l.walls.length, l.name).toBe(gapsOf(l.src).length);
      for (const state of [cut.from, ...fight]) {
        const [list, shapes] = both(l, state);
        expect(drawnWalls(list), `${l.name}, ${state}`).toBe(l.walls.length);
        expect(wallFaults(l, list, shapes), `${l.name}, ${state}`).toEqual([]);
      }
      for (const state of [hit.toWhenDown!, l.world.table.last]) {
        const [list, shapes] = both(l, state);
        expect(drawnWalls(list), `${l.name}, ${state}`).toBe(0);
        expect(wallFaults(l, list, shapes), `${l.name}, ${state}`).toEqual([]);
      }
      // At rest, with no slot, the webs stand and so do their stand-ins.
      expect(wallFaults(l, greyAt(l.world), system.moving!(mechanism.rest(l.world), 0, l.world).shapes), l.name).toEqual([]);
    }
    expect(drawnWalls(drawing.draw(undefined, 0, withGaps.world))).toBeGreaterThan(0);
    expect(drawnWalls(drawing.draw(undefined, 0, wallToWall.world))).toBe(0);
  });
  it('fails on a broken copy: a wall that stops the body and is not drawn, one drawn out of place, one drawn after the spider has fallen, one drawn where the webs reach the walls', () => {
    const [list, shapes] = both(withGaps, cut.to);
    expect(wallFaults(withGaps, list.filter((t) => !(t.is === 'standin' && withGaps.ownIds.includes(t.part))), shapes)).not.toEqual([]);
    expect(wallFaults(withGaps, withOneMoved(list, withGaps.ownIds[0]), shapes)).not.toEqual([]);
    expect(wallFaults(withGaps, list, both(withGaps, hit.toWhenDown!)[1])).not.toEqual([]);
    expect(wallFaults(wallToWall, list, both(wallToWall, cut.to)[1])).not.toEqual([]);
  });
  it('fail on a broken copy: webs that are gone with the cut, and webs that never open', () => {
    const goneWithTheCut = (state: string) => { const { shut: _shut, ...slot } = slotAt(mechanism, world, seed, state); return slot; };
    expect(heldFaults(goneWithTheCut)).not.toEqual([]);
    const neverOpen = (state: string) => ({ ...slotAt(mechanism, world, seed, state), at: cut.to, shut: held.parts });
    expect(heldFaults(neverOpen)).not.toEqual([]);
  });
});

describe('the acts of the hall of roots', () => {
  it('are each reported once at every state that names one, and the acts on the spider are left to the creatures', () => {
    expect(reportFaults(sources, system, UNIT, (slot, w) => takeReaches(slot, w, UNIT), foreign)).toEqual([]);
  });
  it('fail on a broken copy: a system that reports nothing, and one that reports the spider\'s acts too', () => {
    expect(reportFaults(sources, { ...system, step: (slot) => slot }, UNIT, (slot, w) => takeReaches(slot, w, UNIT), foreign)).not.toEqual([]);
    const greedy = { ...system, step: (slot: ReturnType<typeof mechanism.rest>, tick: Parameters<typeof system.step>[1]) => { for (const row of world.table.areas.flatMap((a) => a.acts)) if (row.from === tick.table().at && row.thing !== undefined && foreign(row)) tick.act({ verb: row.verb, thing: row.thing }, { p: tick.walker.feet }); return system.step(slot, tick); } };
    expect(reportFaults(sources, greedy, UNIT, (slot, w) => takeReaches(slot, w, UNIT), foreign)).not.toEqual([]);
  });
  // The stops of the path that lie in a state's own place, beside the point the check has always stood him at:
  // the stop before the thin roots is one, a body's width from them, where the hand at rest is in their shape already.
  const unitStates = statesOf(world.table, sources, UNIT).map((state) => state.id);
  const stops = unitStates.flatMap((at) => standsOf(world, area, at, unitStates).slice(1).map((p) => ({ at, p })));
  const named = (p: readonly number[]) => `standing at (${p.join(', ')})`;
  it('are heard from every stop of the path in a state\'s own place too, the hand drawn back first where it rests in the shape', () => {
    expect(stops.length).toBeGreaterThan(0);
    expect(stops.some((stop) => world.table.areas.flatMap((a) => a.acts).some((r) => r.from === stop.at && r.by === BY_WALKER && r.thing !== undefined && !foreign(r)))).toBe(true);
    expect(reportFaults(sources, system, UNIT, (slot, w) => takeReaches(slot, w, UNIT), foreign)).toEqual([]);
  });
  it('fail on a broken copy: a system deaf at those stops, and a check that leaves the hand at rest inside the shape', () => {
    const atStop = (feet: readonly number[]) => stops.some((stop) => stop.p[0] === feet[0] && stop.p[2] === feet[2]);
    const deaf = { ...system, step: (slot: ReturnType<typeof mechanism.rest>, tick: Parameters<typeof system.step>[1]) => (atStop(tick.walker.feet) ? slot : system.step(slot, tick)) };
    const faults = reportFaults(sources, deaf, UNIT, (slot, w) => takeReaches(slot, w, UNIT), foreign);
    expect(faults.length).toBeGreaterThan(0);
    expect(faults.every((fault) => stops.some((stop) => fault.includes(named(stop.p))))).toBe(true);
    // The check as it stood: the act counts as the hand comes into the shape, and a hand that rests in it never comes in.
    const stays = reportFaults(sources, system, UNIT, (slot, w) => takeReaches(slot, w, UNIT), foreign, true);
    expect(stays.length).toBeGreaterThan(0);
    expect(stays.every((fault) => stops.some((stop) => fault.includes(named(stop.p))))).toBe(true);
  });
});

// The view of the murals (the lead's note n2440 of Dec 4, 2026, point 3: the key views.roots.murals): a test
// view at the walker's eyes where the walk first turns him to a mural. Held here: its place is the stop of the
// layout's path that names the murals, it looks at the middle of the layout's solid, and in the state it names
// the curtain over the murals is cut, so that the still sees paint and not roots.
describe('the view of the murals', () => {
  const MURALS = 'Murals on the right wall';
  const CURTAIN = 'Hanging roots, thick, right (over the murals)';
  type MuralsView = { unit?: string; beside?: string; state?: { preset?: string; tick?: number }; place?: { p?: number[]; lookAt?: number[] } };
  const view = (showcase as unknown as { views: Record<string, MuralsView> }).views[`${UNIT}.murals`];
  const layoutArea = (JSON.parse(readFileSync(resolve(ROOT, 'world/layout.json'), 'utf8')) as { areas: { unit?: string; solids: { name: string; centre: number[] }[]; path: { p: number[]; note?: string }[] }[] }).areas.find((a) => a.unit === UNIT)!;
  const viewFaults = (v: MuralsView | undefined): string[] => {
    if (!v) return [`the config has no view ${UNIT}.murals`];
    const faults: string[] = [];
    const stops = layoutArea.path.filter((point) => /mural/i.test(point.note ?? ''));
    const solid = layoutArea.solids.find((s) => s.name === MURALS);
    if (v.unit !== UNIT) faults.push(`its unit is ${String(v.unit)}`);
    if (v.beside !== 'none') faults.push('it sits beside a picture: it is a test view at no picture\'s camera');
    if (stops.length === 0 || !v.place?.p || v.place.p[0] !== stops[0].p[0] || v.place.p[1] !== stops[0].p[2]) faults.push(`its place ${JSON.stringify(v.place?.p)} is not the first stop of the path that names the murals, ${JSON.stringify(stops[0]?.p)}`);
    if (!solid || !v.place?.lookAt || v.place.lookAt.some((n, i) => n !== solid.centre[i])) faults.push(`it looks at ${JSON.stringify(v.place?.lookAt)}, not at the middle of the solid "${MURALS}", ${JSON.stringify(solid?.centre)}`);
    if (!v.state || typeof v.state.preset !== 'string' || typeof v.state.tick !== 'number') return [...faults, 'it names no state'];
    let slot: { gone?: string[] } | undefined;
    try {
      slot = makeState(world, seed, v.state.preset).slots[UNIT] as { gone?: string[] };
    } catch (fault) {
      return [...faults, `its preset "${v.state.preset}" makes no state: ${fault instanceof Error ? fault.message : String(fault)}`];
    }
    if (!slot?.gone?.includes(partId(UNIT, CURTAIN))) faults.push(`at the preset "${v.state.preset}" the curtain over the murals still hangs: the still would see roots`);
    return faults;
  };
  it('stands at the stop where the walk turns the walker to the murals, looks at their middle, and names a state in which their curtain is cut', () => {
    expect(viewFaults(view)).toEqual([]);
  });
  it('fails on a broken copy: no view, a place off the stop, a look past the solid, a state with the curtain uncut, a preset that is none', () => {
    expect(viewFaults(undefined)).toHaveLength(1);
    expect(viewFaults({ ...view, place: { ...view.place, p: [0, -16] } }).join()).toContain('is not the first stop');
    expect(viewFaults({ ...view, place: { ...view.place, lookAt: [2.475, 1.7, -19] } }).join()).toContain('not at the middle');
    expect(viewFaults({ ...view, state: { preset: UNIT, tick: 0 } }).join()).toContain('still hangs');
    expect(viewFaults({ ...view, state: { preset: 'no-such-preset', tick: 0 } }).join()).toMatch(/makes no state|still hangs/);
    expect(viewFaults({ ...view, beside: 'S07' }).join()).toContain('beside a picture');
  });
});
