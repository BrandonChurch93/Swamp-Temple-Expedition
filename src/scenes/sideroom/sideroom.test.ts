// The side room's folder: every thing of the layout drawn at its size and place, floors that hold the walker along
// the path, the journal as the state has it at every state of the table that names it, the reading reported once,
// and the same frame from the same tick. Each test also shows a broken copy of what it guards failing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtWaterOf, type DrawList, type StandIn } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { areaOf, groundOf, partRows, slotAt, standIn, statesOf, thingsOf, walkedInto } from '../logrun/blockout.ts';
import { KIND } from '../logrun/words.ts';
import { drawnFaults, floorWorld, frameFaults, partsFaults, reportFaults, walkFaults, withOneMoved, withoutFloorAt } from '../logrun/checks.ts';
import { takeReaches, takesOf } from '../logrun/takes.ts';
import { drawing as page } from './draw.ts';
import { greyOf, handedIn } from './made.ts';
import { mechanism, system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const seed = sources.config.seed;
const area = areaOf(sources, UNIT);
/**
 * The room's drawing as the checks that every folder shares read it: each made shape swapped for the grey stand-in
 * of its thing, moved as the made shape is moved (./made.ts). `made.test.ts` holds the made shapes themselves.
 */
const drawing: typeof page = { ...page, draw: (part, tick, w) => sheetAsGrey(greyOf(sources, page.draw(part, tick, w))) };
// THE WATER (the lead's water rule on ruling W3, his word of Dec 11, 2026, 1:16 AM MT; the helper's note n4030). The
// room's water is handed in as a built sheet (src/core/draw.ts, `builtWaterOf`): for the same checks it is read here
// as the stand-in sheet it was made from, and the first test below holds the built sheet to the layout's own sheet,
// once and nowhere as a stand-in.
const sheetAsGrey = (list: DrawList): DrawList => list.map((t) => (t.is === 'water' ? ({ ...t, is: 'standin', standIn: true } as StandIn) : t));
/** The room's waters as world/layout.json has them, and the parts they are of. */
const waters = thingsOf(sources, UNIT).filter((t) => t.solid.kind === KIND.water);
const waterParts = waters.map((t) => t.part);

describe('the side room, drawn', () => {
  it('draws every thing of the layout at its size and place', () => {
    expect(drawnFaults(sources, UNIT, drawing.draw(undefined, 0, world))).toEqual([]);
    // The water stands in the page's own drawing once: the built form of the layout's sheet, at the same place and in the same shape, and nowhere as a stand-in.
    expect(waters.length).toBe(1);
    expect(page.draw(undefined, 0, world).filter((t) => t.is === 'water')).toEqual(waters.map((t) => builtWaterOf(standIn(t))));
    expect(page.draw(undefined, 0, world).filter((t) => (t.is === 'standin' || t.is === 'model') && waterParts.includes(t.part))).toEqual([]);
  });
  it('fails on a broken copy: one thing moved, one left out', () => {
    const list = drawing.draw(undefined, 0, world);
    expect(drawnFaults(sources, UNIT, withOneMoved(list, list[0].is === 'standin' ? list[0].part : ''))).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, list.slice(1))).not.toEqual([]);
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
    // A row of a thing that the page draws as its made file names that file beside the drawing (`made.test.ts`
    // holds those rows); the list of the layout is held with each such row read as the row it began as.
    const asked = partRows(sources, UNIT);
    const began = { ...file, parts: file.parts.map((row: { id: string }) => (handedIn.some((r) => r.part === row.id) || waterParts.includes(row.id) ? asked.parts.find((r) => r.id === row.id) ?? row : row)) };
    expect(partsFaults(sources, UNIT, began, list)).toEqual([]);
    expect(partsFaults(sources, UNIT, { ...began, parts: began.parts.slice(1) }, list)).not.toEqual([]);
    // The broken copy: the file as it lies is no list of plain stand-ins once a row names a made file.
    expect(handedIn.length === 0 || partsFaults(sources, UNIT, file, list).length > 0).toBe(true);
  });
});

describe('the side room, walked', () => {
  it('holds the walker on its floors along the path of the layout, from the doorway to the cell and back', () => {
    expect(walkFaults(sources, UNIT)).toEqual([]);
  });
  it('fails on a broken copy: the floor under a point of the path taken away', () => {
    const p = area.path[1].p;
    expect(walkFaults(sources, UNIT, floorWorld(sources, UNIT, withoutFloorAt(groundOf(sources, UNIT, []), p[0], p[2])))).not.toEqual([]);
  });
  it('gives the table a place, under its own id, for every state of the area that a going leads into', () => {
    const places = system.ground!(sources).places.map((p) => p.state);
    const into = walkedInto(world.table, sources, UNIT);
    expect(into.length).toBeGreaterThan(3);
    for (const s of into) expect(places, s.id).toContain(s.id);
    // The broken copy: the same places with one left out.
    expect(into.every((s) => places.slice(1).includes(s.id))).toBe(false);
  });
});

describe('the journal', () => {
  it('lies on the raised slab at every state of the table that names it: the reading takes nothing away', () => {
    const takes = takesOf(sources, world.table, UNIT);
    expect(takes.map((t) => [t.by, t.gone, t.parts.length])).toEqual([['grip', false, 1]]);
    const states = statesOf(world.table, sources, UNIT);
    expect(states.length).toBeGreaterThan(1);
    for (const state of states) {
      const slot = slotAt(mechanism, world, seed, state.id);
      expect(drawnFaults(sources, UNIT, drawing.draw(slot, 0, world)), state.id).toEqual([]);
      expect(system.moving!(slot, 0, world).shapes, state.id).toEqual([]);
    }
  });
  it('fails on a broken copy: a drawing that takes the journal away once it is read', () => {
    const journal = takesOf(sources, world.table, UNIT)[0].parts[0].part;
    const states = statesOf(world.table, sources, UNIT);
    const broken = drawing.draw(slotAt(mechanism, world, seed, states[states.length - 1].id), 0, world).filter((s) => s.is !== 'standin' || s.part !== journal);
    expect(drawnFaults(sources, UNIT, broken)).not.toEqual([]);
  });
});

describe('the reading of the journal', () => {
  it('is reported once at every state of the table that names it, by a hand that closes on the journal', () => {
    expect(reportFaults(sources, system, UNIT, (slot, w) => takeReaches(slot, w, UNIT), () => false)).toEqual([]);
  });
  it('fails on a broken copy: a system that reports nothing', () => {
    expect(reportFaults(sources, { ...system, step: (slot) => slot }, UNIT, (slot, w) => takeReaches(slot, w, UNIT), () => false)).not.toEqual([]);
  });
});
