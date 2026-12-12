// The heart's folder: every thing of the layout drawn at its size and place, floors that hold the walker along the
// path, the roots round the idol as the state has them at every state of the table that names them, no idol drawn
// at any state (it is the hands' to draw; the lead's ruling of Dec 3, 2026, 4:20 AM MT),
// the cut reported once and the taking of the idol left to the hands, and the same frame from the same tick. Each
// test also shows a broken copy of what it guards failing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtWaterOf, standInsOf, type DrawList, type StandIn } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { areaOf, groundOf, partRows, slotAt, statesOf, walkedInto } from '../logrun/blockout.ts';
import { drawnFaults, floorWorld, frameFaults, partsFaults, reportFaults, takeFaults, walkFaults, withOneMoved, withoutFloorAt } from '../logrun/checks.ts';
import { GRIPPING, carriedOf, goneDrawing, goneList, handsParts, takeReaches, takesOf, type GoneSlot } from '../logrun/takes.ts';
import { reach } from './system.ts';
import { crown, crownStandIns, handedInOfCrown, hung } from './crown.ts';
import { drawing } from './draw.ts';
import { builtSheetsOf } from '../../../tests/scenes/checks.ts';
import { partOf } from '../area.ts';
import { PUDDLE, puddleOf } from './puddle.ts';
import { handedInPieces } from './roots.ts';
import { bake, handedIn } from './stone.ts';
import { mechanism, system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const seed = sources.config.seed;
const area = areaOf(sources, UNIT);
const foreign = (row: { verb: string }) => GRIPPING.includes(row.verb);

/** The idol: the one thing of the heart that the hands carry off, and so the hands' to draw in every state. */
const idol = handsParts(world, UNIT);
// THE MADE STONE (./stone.ts; the lead's note n2500 of Dec 4, 2026, 2:38 PM MT). A thing of the layout that the
// bake made a file for is drawn as that file and no longer as its grey box. The checks of size and place read
// stand-ins, so each made thing is read here as the grey box the layout gives it (what the page drew before the
// file); `stone.test.ts` holds each made file to its thing's box and to its place in the drawing.
const grey = goneDrawing(UNIT, (src) => crownStandIns(src));
// THE WATER (the lead's ruling of Dec 10, 2026, 11:50 PM MT, on ruling W3). The heart's sheets of water are handed
// in as built sheets (src/core/draw.ts, `builtWaterOf`): for the same checks each is read here as the stand-in sheet
// it was made from, and the first test below holds each built sheet to that sheet, once and nowhere as a stand-in.
const greyOf = (list: DrawList, slot?: GoneSlot): DrawList => {
  const under = grey.draw(slot, 0, world);
  return list.flatMap((t) => (t.is === 'model' || t.is === 'water' ? under.filter((u) => u.is === 'standin' && u.part === t.part && (t.is === 'model' || u.piece === t.piece)) : [t]));
};
/** The heart's sheets of water as its grey drawing has them at rest, and the parts they are of. */
const greyWaters = grey.draw(undefined, 0, world).filter((t): t is StandIn => t.is === 'standin' && t.shape.kind === 'water');
const waterParts = greyWaters.map((t) => t.part);
/** The parts the heart draws at rest as a built sheet of water and nowhere as a stand-in, by the scenes check's own helper of ruling W3 (`builtSheetsOf`). */
const builtAlone = ((list: DrawList): string[] => builtSheetsOf(list).map((t) => t.part).filter((part) => !standInsOf(list).some((t) => t.part === part)))(drawing.draw(undefined, 0, world));
const greyAt = (slot?: GoneSlot): DrawList => greyOf(drawing.draw(slot, 0, world), slot);

/** What of the idol a drawing of the heart draws, at every state of the table. */
function idolDrawn(draw: (slot: ReturnType<typeof mechanism.rest>) => DrawList): string[] {
  const found: string[] = [];
  for (const state of world.table.areas.flatMap((a) => a.states)) {
    for (const thing of draw(slotAt(mechanism, world, seed, state.id))) if (thing.is === 'standin' && idol.includes(thing.part)) found.push(`${state.id}: ${thing.part}`);
  }
  return found;
}

describe('the heart, drawn', () => {
  it('draws every thing of the layout at its size and place, but the idol, which is the hands\' to draw', () => {
    expect(drawnFaults(sources, UNIT, greyAt(), {}, idol, [crown.part])).toEqual([]);
    // And the made stone stands in the drawing itself: a model for each handed-in file, and no grey box of its thing.
    const drawnNow = drawing.draw(undefined, 0, world);
    expect(handedIn.length).toBeGreaterThan(0);
    expect(handedIn.filter((row) => drawnNow.filter((t) => t.is === 'model' && t.part === row.part).length !== 1 || drawnNow.some((t) => t.is === 'standin' && t.part === row.part)).map((row) => row.part)).toEqual([]);
    // And each water stands in the drawing itself once: the built sheet of its stand-in sheet, at the same place and in the same shape
    // (the puddle with its own rim inside the sheet's rectangle, ./puddle.ts), and nowhere as a stand-in.
    expect(greyWaters.length).toBe(2);
    expect(drawnNow.filter((t) => t.is === 'water')).toEqual(greyWaters.map((sheet) => (sheet.part === PUDDLE ? puddleOf(sheet) : builtWaterOf(sheet))));
    expect(drawnNow.filter((t) => (t.is === 'standin' || t.is === 'model') && waterParts.includes(t.part))).toEqual([]);
  });
  it('fails on a broken copy: one thing moved, one left out', () => {
    const list = greyAt();
    expect(drawnFaults(sources, UNIT, withOneMoved(list, list[0].is === 'standin' ? list[0].part : ''), {}, idol, [crown.part])).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, list.slice(1), {}, idol, [crown.part])).not.toEqual([]);
    // The crown is the heart's own and no thing of the layout: a check that is not told so finds it.
    expect(drawnFaults(sources, UNIT, list, {}, idol)).not.toEqual([]);
  });
  it('draws no idol at any state of the table, lists none in its parts, and still hands in the shape a hand reaches it by while it lies there', () => {
    expect(idol.length).toBe(1);
    expect(idolDrawn((slot) => drawing.draw(slot, 0, world))).toEqual([]);
    expect(drawing.draw(undefined, 0, world).some((t) => t.is === 'standin' && idol.includes(t.part))).toBe(false);
    const file = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, 'parts.json'), 'utf8')) as { parts: { id: string }[] };
    expect(file.parts.filter((row) => idol.includes(row.id))).toEqual([]);
    const lying = slotAt(mechanism, world, seed, statesOf(world.table, sources, UNIT)[0].id);
    expect(reach(lying, world).filter((r) => idol.includes(r.part)).map((r) => r.by)).toEqual(['hands']);
  });
  it('fails on a broken copy: a drawing that leaves out only what was taken away, and so draws the idol while it lies', () => {
    expect(idolDrawn((slot) => goneList(sources, UNIT, slot.gone))).not.toEqual([]);
  });
  it('draws the same frame from the same tick, and a copy that counts its calls does not', () => {
    const states = statesOf(world.table, sources, UNIT);
    const slot = slotAt(mechanism, world, seed, states[states.length - 1].id);
    expect(frameFaults((tick) => drawing.draw(slot, tick, world), [0, 7, 240])).toEqual([]);
    let calls = 0;
    const broken = (): DrawList => { calls += 1; return drawing.draw(slot, 0, world).slice(calls); };
    expect(frameFaults(broken, [0, 7, 240])).not.toEqual([]);
  });
  it('keeps a parts.json that is the list of what it draws, and a list with a row less is caught', () => {
    const onDisk = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, 'parts.json'), 'utf8')) as { unit: string; parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch?: string; commit?: string; path?: string } } }[] };
    // A row of a part that the page draws as its made file reads `built` (addendum 005, rules 54 to 56): made by
    // script, its files the made file and its table, its script named with its branch and commit; no other row
    // does. The list of the layout is held with each built row read as the row it began as.
    const partsConfig = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string } } }).tools.parts;
    const builtStates = Object.keys(partsConfig.madeBy).filter((state) => partsConfig.madeBy[state].includes(partsConfig.scriptMade));
    const builtFaults = (rows: typeof onDisk.parts, admitted: readonly string[] = builtAlone): string[] => rows.flatMap((row) => {
      const made = [...handedIn, ...handedInOfCrown, ...handedInPieces()].find((r) => r.part === row.id);
      // The one exception (the lead's ruling of Dec 11, 2026, 12:13 AM MT, on ruling W3): a row whose part is drawn as a built sheet of water and nowhere
      // as a stand-in has no made file and may read built; it names no script.
      if (!made && admitted.includes(row.id) && !row.madeOf.script) return [];
      if (!made) return builtStates.includes(row.state) || row.madeOf.script ? [`${row.id}: it reads built and no made file is handed in for it`] : [];
      // A made file that is laid and drawn while its row's word waits for the lead's look (the lead's note n2630 of Dec 4, 2026,
      // 8:10 PM MT, point 1: a row's word never changes on a builder's word): the row reads a stand-in still and names no script.
      if (!builtStates.includes(row.state)) return row.madeOf.by === partsConfig.scriptMade || row.madeOf.script ? [`${row.id}: its word waits for the lead's look and it names a script`] : [];
      const out: string[] = [];
      if (row.madeOf.by !== partsConfig.scriptMade) out.push(`${row.id}: a made file is drawn for it and its row does not read built by script`);
      if (!row.madeOf.script?.branch || !row.madeOf.script?.path || !/^[0-9a-f]{7,40}$/.test(row.madeOf.script?.commit ?? '')) out.push(`${row.id}: its script is not named with branch, commit and path`);
      return out;
    });
    expect(builtFaults(onDisk.parts)).toEqual([]);
    expect(builtFaults(onDisk.parts.map((row) => (row.id === handedIn[0].part ? { ...row, madeOf: { ...row.madeOf, script: undefined } } : row)))).not.toEqual([]);
    const waits = onDisk.parts.find((row) => handedIn.some((r) => r.part === row.id) && builtStates.includes(row.state));
    expect(waits).toBeDefined();
    expect(builtFaults(onDisk.parts.map((row) => (row.id === waits!.id ? { ...row, state: Object.keys(partsConfig.madeBy).find((state) => !builtStates.includes(state))! } : row)))).not.toEqual([]);
    // The exception is the two waters and no other row. A row with no made file that is no such water, made to read built, is caught:
    // a water's own row under an id the heart draws nothing for. And with the exception withheld each water's row, reading built, is caught.
    expect([...builtAlone].sort()).toEqual([...waterParts].sort());
    const noSuch = `${UNIT}.no-such-part`;
    expect(builtFaults([...onDisk.parts, { ...onDisk.parts.find((row) => row.id === builtAlone[0])!, id: noSuch }])).toEqual([`${noSuch}: it reads built and no made file is handed in for it`]);
    expect(builtFaults(onDisk.parts, [])).toEqual(onDisk.parts.filter((row) => builtAlone.includes(row.id)).map((row) => `${row.id}: it reads built and no made file is handed in for it`));
    // The tree's dressing is the heart's own too, and no thing of the layout (./stone.ts): its row stands under the
    // heading of the thing it clings to, and it has no stand-in to be drawn at rest.
    const things = partRows(sources, UNIT, [crown], idol);
    const own = [crown, ...hung, ...bake.dressing.map((d) => ({ part: d.part, name: d.name, method: things.parts.find((row) => row.id === partOf(UNIT, d.at))!.method }))];
    const asked = partRows(sources, UNIT, own, idol) as { parts: { id: string }[] };
    const file = { ...onDisk, parts: onDisk.parts.map((row) => ([...handedIn, ...handedInOfCrown, ...handedInPieces()].some((r) => r.part === row.id) || builtAlone.includes(row.id) ? asked.parts.find((a) => a.id === row.id) ?? row : row)) };
    const list = greyAt();
    expect(partsFaults(sources, UNIT, file, list, own, idol)).toEqual([]);
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.slice(1) }, list, own, idol)).not.toEqual([]);
    // The broken copy of the crown's row: a list without it.
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.filter((row: { id: string }) => row.id !== crown.part) }, list, own, idol)).not.toEqual([]);
    // The broken copy of the idol's row: a list that still holds it, as the layout alone gives it.
    expect(partsFaults(sources, UNIT, file, list, own)).not.toEqual([]);
  });
});

describe('the heart, walked', () => {
  it('holds the walker on its floors along the path of the layout, from the far door to the altar', () => {
    expect(walkFaults(sources, UNIT)).toEqual([]);
  });
  it('fails on a broken copy: the floor under a point of the path taken away', () => {
    const p = area.path[2].p;
    expect(walkFaults(sources, UNIT, floorWorld(sources, UNIT, withoutFloorAt(groundOf(sources, UNIT, []), p[0], p[2])))).not.toEqual([]);
  });
  it('gives the table a place, under its own id, for every state of the area that a going leads into', () => {
    const places = system.ground!(sources).places.map((p) => p.state);
    const into = walkedInto(world.table, sources, UNIT);
    expect(into.length).toBeGreaterThan(1);
    for (const s of into) expect(places, s.id).toContain(s.id);
    // The broken copy: the same places with one left out.
    expect(into.every((s) => places.slice(1).includes(s.id))).toBe(false);
  });
});

describe('the roots round the idol, and the idol', () => {
  it('stand until their act of the table is taken and are gone from then on, at every state that names them and in the escape', () => {
    expect(takesOf(sources, world.table, UNIT).map((t) => [t.by, t.gone, t.parts.length])).toEqual([['tool', true, 1]]);
    expect(carriedOf(sources, world.table, UNIT).map((t) => t.parts.length)).toEqual([1]);
    expect(takeFaults(sources, world, UNIT, mechanism, (slot) => greyAt(slot), (slot) => system.moving!(slot, 0, world).shapes, [crown.part])).toEqual([]);
  });
  it('fail on a broken copy: a mechanism that takes no row of the table', () => {
    const broken = { ...mechanism, on: (slot: ReturnType<typeof mechanism.rest>) => slot };
    expect(takeFaults(sources, world, UNIT, broken, (slot) => greyAt(slot), (slot) => system.moving!(slot, 0, world).shapes, [crown.part])).not.toEqual([]);
  });
});

describe('the acts of the heart', () => {
  it('are each reported once at every state that names one, and the taking of the idol is left to the hands', () => {
    expect(reportFaults(sources, system, UNIT, (slot, w) => takeReaches(slot, w, UNIT), foreign)).toEqual([]);
  });
  it('fail on a broken copy: a system that reports nothing, and one that reports the taking of the idol too', () => {
    expect(reportFaults(sources, { ...system, step: (slot) => slot }, UNIT, (slot, w) => takeReaches(slot, w, UNIT), foreign)).not.toEqual([]);
    const greedy = { ...system, step: (slot: ReturnType<typeof mechanism.rest>, tick: Parameters<typeof system.step>[1]) => { for (const row of world.table.areas.flatMap((a) => a.acts)) if (row.from === tick.table().at && row.thing !== undefined && foreign(row)) tick.act({ verb: row.verb, thing: row.thing }, { p: tick.walker.feet }); return system.step(slot, tick); } };
    expect(reportFaults(sources, greedy, UNIT, (slot, w) => takeReaches(slot, w, UNIT), foreign)).not.toEqual([]);
  });
});
