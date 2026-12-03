// The hall of roots' folder: every thing of the layout drawn at its size and place, floors that hold the walker
// along the path, the roots and the webs as the state has them at every state of the table that names them, each
// act of the folder reported once and none of another folder's, and the same frame from the same tick. Each test
// also shows a broken copy of what it guards failing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DrawList } from '../../core/draw.ts';
import { placeOf } from '../../walk/step.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { areaOf, creatureWords, groundOf, slotAt, statesOf } from '../logrun/blockout.ts';
import { drawnFaults, floorWorld, frameFaults, partsFaults, reportFaults, takeFaults, walkFaults, withOneMoved, withoutFloorAt } from '../logrun/checks.ts';
import { takeReaches, takesOf } from '../logrun/takes.ts';
import { drawing } from './draw.ts';
import { mechanism, system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const seed = sources.config.seed;
const area = areaOf(sources, UNIT);
const creatures = creatureWords(sources);
const foreign = (row: { thing?: string }) => creatures.some((c) => row.thing?.toLowerCase().includes(c));

describe('the hall of roots, drawn', () => {
  it('draws every thing of the layout at its size and place', () => {
    expect(drawnFaults(sources, UNIT, drawing.draw(undefined, 0, world))).toEqual([]);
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
    expect(partsFaults(sources, UNIT, file, list)).toEqual([]);
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.slice(1) }, list)).not.toEqual([]);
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
  it('gives the table a place for every state of the area that is walked into and is a place of its own', () => {
    const places = system.ground!(sources).places.map((p) => p.state);
    const own = statesOf(world.table, sources, UNIT).filter((s) => s.room === undefined && world.table.areas.some((a) => a.acts.some((r) => r.to === s.id && r.by === 'walker' && r.thing === undefined)));
    expect(own.length).toBeGreaterThan(0);
    for (const s of own) expect(places, s.id).toContain(placeOf(world.table, s.id));
    expect(system.ground!(sources).places.every((p) => area.path.some((x) => Math.abs(x.p[2] - p.shape.centre[2]) <= (p.shape.kind === 'box' ? p.shape.size[2] / 2 : 0)))).toBe(true);
  });
});

describe('the roots and the webs', () => {
  it('stand until their act of the table is taken and are gone from then on, at every state that names them and in the escape', () => {
    expect(takesOf(sources, world.table, UNIT).filter((t) => t.gone).length).toBe(3);
    expect(takeFaults(sources, world, UNIT, mechanism, (slot) => drawing.draw(slot, 0, world), (slot) => system.moving!(slot, 0, world).shapes)).toEqual([]);
  });
  it('fail on a broken copy: a mechanism that takes no row of the table', () => {
    const broken = { ...mechanism, on: (slot: ReturnType<typeof mechanism.rest>) => slot };
    expect(takeFaults(sources, world, UNIT, broken, (slot) => drawing.draw(slot, 0, world), (slot) => system.moving!(slot, 0, world).shapes)).not.toEqual([]);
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
});
