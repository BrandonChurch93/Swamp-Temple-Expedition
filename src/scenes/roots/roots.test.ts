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
import type { MovingShape, Shape } from '../../walk/contract.ts';
import { makeWorld } from '../../walk/state.ts';
import { areaOf, creatureWords, follow, groundOf, slotAt, statesOf, walkedInto, walkShape } from '../logrun/blockout.ts';
import { drawnFaults, floorWorld, frameFaults, partsFaults, reportFaults, standsOf, takeFaults, walkFaults, withOneMoved, withoutFloorAt } from '../logrun/checks.ts';
import { heldOf, takeReaches, takesOf, TO_THE_WALL, wallParts } from '../logrun/takes.ts';
import { drawing } from './draw.ts';
import { mechanism, system, UNIT } from './system.ts';
import { BY_DANGER, BY_WALKER } from '../logrun/words.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const seed = sources.config.seed;
const area = areaOf(sources, UNIT);
const creatures = creatureWords(sources);
const foreign = (row: { thing?: string }) => creatures.some((c) => row.thing?.toLowerCase().includes(c));
/** The unit's own parts, no things of the layout: the stand-ins to the walls beside the held webs. */
const walls = wallParts(world, UNIT);
const ownIds = walls.map((wall) => wall.own.part);

describe('the hall of roots, drawn', () => {
  it('draws every thing of the layout at its size and place', () => {
    expect(drawnFaults(sources, UNIT, drawing.draw(undefined, 0, world), {}, [], ownIds)).toEqual([]);
  });
  it('fails on a broken copy: one thing moved, one left out', () => {
    const list = drawing.draw(undefined, 0, world);
    expect(drawnFaults(sources, UNIT, withOneMoved(list, list[0].is === 'standin' ? list[0].part : ''), {}, [], ownIds)).not.toEqual([]);
    expect(drawnFaults(sources, UNIT, list.slice(1), {}, [], ownIds)).not.toEqual([]);
    // A part of the unit's own that the test is not told of is a fault too.
    expect(drawnFaults(sources, UNIT, list)).not.toEqual([]);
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
    const own = walls.map((wall) => wall.own);
    expect(partsFaults(sources, UNIT, file, list, own)).toEqual([]);
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.slice(1) }, list, own)).not.toEqual([]);
    // The stand-ins to the walls have their rows, each a stand-in: a list without them is caught.
    expect(own.length).toBeGreaterThan(0);
    expect(own.every((o) => file.parts.some((row: { id: string; state: string }) => row.id === o.part && row.state === 'stand-in'))).toBe(true);
    expect(partsFaults(sources, UNIT, { ...file, parts: file.parts.filter((row: { id: string }) => !ownIds.includes(row.id)) }, list, own)).not.toEqual([]);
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
    expect(takeFaults(sources, world, UNIT, mechanism, (slot) => drawing.draw(slot, 0, world), (slot) => system.moving!(slot, 0, world).shapes)).toEqual([]);
  });
  it('fail on a broken copy: a mechanism that takes no row of the table', () => {
    const broken = { ...mechanism, on: (slot: ReturnType<typeof mechanism.rest>) => slot };
    expect(takeFaults(sources, world, UNIT, broken, (slot) => drawing.draw(slot, 0, world), (slot) => system.moving!(slot, 0, world).shapes)).not.toEqual([]);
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
  const drawnAt = (slot: ReturnType<typeof mechanism.rest>): string[] => drawing.draw(slot, 0, world).flatMap((t) => (t.is === 'standin' ? [t.part] : []));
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
  /** The box of a shape that stands square to the hall. */
  const span = (shape: Shape): { min: number[]; max: number[] } | undefined =>
    shape.kind === 'box' && shape.turnYDeg === 0 ? { min: shape.centre.map((c, i) => c - shape.size[i] / 2), max: shape.centre.map((c, i) => c + shape.size[i] / 2) } : undefined;
  /** How wide the hall stands open beside and between what stops the body where the held webs hang, from the outermost solid on one side to that on the other. */
  const openAt = (shapes: readonly MovingShape[]): number[] => takesOf(sources, world.table, UNIT).flatMap((t) => t.parts).filter((p) => held.parts.includes(p.part)).flatMap((p) => {
    const webs = span(walkShape(p.solid))!;
    const across = [...world.ground.solids.map((solid) => solid.shape), ...shapes.filter((m) => m.solid).map((m) => m.shape)].map(span)
      .filter((b): b is { min: number[]; max: number[] } => b !== undefined && [1, 2].every((i) => b.min[i] < webs.max[i] && b.max[i] > webs.min[i])).sort((a, b) => a.min[0] - b.min[0]);
    const open: number[] = [];
    let reached = across[0].max[0];
    for (const b of across) { if (b.min[0] - reached > 1e-9) open.push(b.min[0] - reached); reached = Math.max(reached, b.max[0]); }
    return open;
  });
  const body = sources.config.walk.bodyWidthM;
  it('reach both walls by a named stand-in solid while they stand: no body passes beside them, before the cut and through the fight', () => {
    for (const state of [cut.from, ...fight]) {
      const shapes = system.moving!(slotAt(mechanism, world, seed, state), 0, world).shapes;
      expect(shapes.filter((m) => m.id.startsWith(TO_THE_WALL)).length, state).toBe(2 * held.parts.length);
      expect(openAt(shapes).filter((m) => m >= body), state).toEqual([]);
    }
    // Once the spider has fallen the way is open across the hall, and nothing of the stand-in is left.
    const after = system.moving!(slotAt(mechanism, world, seed, hit.toWhenDown!), 0, world).shapes;
    expect(after.some((m) => m.id.startsWith(TO_THE_WALL))).toBe(false);
    expect(openAt(after).some((m) => m >= body)).toBe(true);
  });
  it('fails on a broken copy: the webs at the layout\'s width alone, which a body passes on either side', () => {
    const shapes = system.moving!(slotAt(mechanism, world, seed, cut.to), 0, world).shapes.filter((m) => !m.id.startsWith(TO_THE_WALL));
    expect(openAt(shapes).filter((m) => m >= body).length).toBe(2);
  });
  /**
   * What is wrong with the stand-ins to the walls as drawn in a list, against what stops the body at the same slot:
   * each solid of the stand-in is drawn once, as a box of its size at its place, and none is drawn that stops no body.
   */
  const wallFaults = (list: DrawList, shapes: readonly MovingShape[]): string[] => {
    const faults: string[] = [];
    const solid = shapes.filter((m) => m.solid && m.id.startsWith(TO_THE_WALL));
    const drawn = list.flatMap((t) => (t.is === 'standin' && ownIds.includes(t.part) ? [t] : []));
    for (const m of solid) {
      const wall = walls.find((w) => w.own.name === m.id);
      const its = drawn.filter((t) => t.part === wall?.own.part);
      if (its.length !== 1) { faults.push(`"${m.id}" stops the body and is drawn ${its.length} times`); continue; }
      const t = its[0];
      const stops = m.shape;
      const seen = t.shape;
      if (stops.kind !== 'box' || seen.kind !== 'box' || t.unit !== UNIT || !t.standIn) { faults.push(`"${m.id}" is not drawn as a box of the unit's stand-ins`); continue; }
      if ([0, 1, 2].some((i) => Math.abs(t.pose.p[i] - stops.centre[i]) > 1e-9 || Math.abs(seen.size[i] - stops.size[i]) > 1e-9)) faults.push(`"${m.id}" is not drawn where it stops the body`);
    }
    for (const t of drawn) if (!solid.some((m) => walls.find((w) => w.own.name === m.id)?.own.part === t.part)) faults.push(`${t.part} is drawn and stops no body`);
    return faults;
  };
  const both = (state: string): [DrawList, MovingShape[]] => { const slot = slotAt(mechanism, world, seed, state); return [drawing.draw(slot, 0, world), system.moving!(slot, 0, world).shapes]; };
  it('are drawn in grey beside the webs wherever the stand-in stops the body: no unseen wall stands in the hall, and none is drawn once the spider has fallen', () => {
    expect(walls.length).toBe(2 * held.parts.length);
    for (const state of [cut.from, ...fight]) {
      const [list, shapes] = both(state);
      expect(list.filter((t) => t.is === 'standin' && ownIds.includes(t.part)).length, state).toBe(walls.length);
      expect(wallFaults(list, shapes), state).toEqual([]);
    }
    for (const state of [hit.toWhenDown!, world.table.last]) {
      const [list, shapes] = both(state);
      expect(list.some((t) => t.is === 'standin' && ownIds.includes(t.part)), state).toBe(false);
      expect(wallFaults(list, shapes), state).toEqual([]);
    }
    // At rest, with no slot, the webs stand and so do their stand-ins.
    expect(wallFaults(drawing.draw(undefined, 0, world), system.moving!(mechanism.rest(world), 0, world).shapes)).toEqual([]);
  });
  it('fails on a broken copy: a wall that stops the body and is not drawn, one drawn out of place, one drawn after the spider has fallen', () => {
    const [list, shapes] = both(cut.to);
    expect(wallFaults(list.filter((t) => !(t.is === 'standin' && ownIds.includes(t.part))), shapes)).not.toEqual([]);
    expect(wallFaults(withOneMoved(list, ownIds[0]), shapes)).not.toEqual([]);
    expect(wallFaults(list, both(hit.toWhenDown!)[1])).not.toEqual([]);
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
