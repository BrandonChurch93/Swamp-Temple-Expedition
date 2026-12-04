// The heart's folder: every thing of the layout drawn at its size and place, floors that hold the walker along the
// path, the roots round the idol as the state has them at every state of the table that names them, no idol drawn
// at any state (it is the hands' to draw; the lead's ruling of Dec 3, 2026, 4:20 AM MT),
// the cut reported once and the taking of the idol left to the hands, and the same frame from the same tick. Each
// test also shows a broken copy of what it guards failing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DrawList } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { areaOf, groundOf, slotAt, statesOf, walkedInto } from '../logrun/blockout.ts';
import { drawnFaults, floorWorld, frameFaults, partsFaults, reportFaults, takeFaults, walkFaults, withOneMoved, withoutFloorAt } from '../logrun/checks.ts';
import { GRIPPING, carriedOf, goneList, handsParts, takeReaches, takesOf } from '../logrun/takes.ts';
import { reach } from './system.ts';
import { crown } from './crown.ts';
import { drawing } from './draw.ts';
import { mechanism, system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const seed = sources.config.seed;
const area = areaOf(sources, UNIT);
const foreign = (row: { verb: string }) => GRIPPING.includes(row.verb);

/** The idol: the one thing of the heart that the hands carry off, and so the hands' to draw in every state. */
const idol = handsParts(world, UNIT);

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
    expect(drawnFaults(sources, UNIT, drawing.draw(undefined, 0, world), {}, idol, [crown.part])).toEqual([]);
  });
  it('fails on a broken copy: one thing moved, one left out', () => {
    const list = drawing.draw(undefined, 0, world);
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
    const file = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, 'parts.json'), 'utf8'));
    const list = drawing.draw(undefined, 0, world);
    expect(partsFaults(sources, UNIT, file, list, [crown], idol)).toEqual([]);
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.slice(1) }, list, [crown], idol)).not.toEqual([]);
    // The broken copy of the crown's row: a list without it.
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.filter((row: { id: string }) => row.id !== crown.part) }, list, [crown], idol)).not.toEqual([]);
    // The broken copy of the idol's row: a list that still holds it, as the layout alone gives it.
    expect(partsFaults(sources, UNIT, file, list, [crown])).not.toEqual([]);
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
    expect(takeFaults(sources, world, UNIT, mechanism, (slot) => drawing.draw(slot, 0, world), (slot) => system.moving!(slot, 0, world).shapes, [crown.part])).toEqual([]);
  });
  it('fail on a broken copy: a mechanism that takes no row of the table', () => {
    const broken = { ...mechanism, on: (slot: ReturnType<typeof mechanism.rest>) => slot };
    expect(takeFaults(sources, world, UNIT, broken, (slot) => drawing.draw(slot, 0, world), (slot) => system.moving!(slot, 0, world).shapes, [crown.part])).not.toEqual([]);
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
