// The side passage's water, to play (the lead's ruling of Dec 10, 2026, 5:29 PM MT: waters are built to play, not
// to look good). The side room's folder draws it as ONE flat built sheet (src/core/draw.ts, `builtWaterOf`) at the level world/layout.json gives it,
// which is the flooded room's level: one surface through the doorway, with no gap between the two waters. The
// walker wades it as the walk's table says: from the dry cell down the steps into it, deeper step by step to
// waist-deep, and on through the doorway into the flooded room and back. Each case also shows a broken copy
// failing. Nothing here draws a picture; the row reads built, by code: a first pass, unjudged (the lead's water rule on
// ruling W3; the helper's note n4030).
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Ground, System } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { areaOf, slotAt, statesOf, wayOf } from '../../src/scenes/logrun/blockout.ts';
import { KIND } from '../../src/scenes/logrun/words.ts';
import { system as floodedSystem, UNIT as FLOODED } from '../../src/scenes/flooded/system.ts';
import { drawing } from '../../src/scenes/sideroom/draw.ts';
import { mechanism, system, UNIT } from '../../src/scenes/sideroom/system.ts';
import { brokenSheets, layoutWater, lowerWaters, sheetFaults, wade } from './room-water.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const world = makeWorld(sources, [system]);
const water = layoutWater(sources, UNIT, KIND.water);
const roomWater = layoutWater(sources, FLOODED, KIND.water);
const groundOfRoom = system.ground!;
const ground = groundOfRoom(sources);
const waist = (sources.layout as { waist_deep_m?: number }).waist_deep_m as number;
/** A copy of the side room's system whose ground hands the walk other waters. */
const withWaters = (change: (waters: Ground['waters']) => Ground['waters']): System => ({ ...system, ground: (s) => { const g = groundOfRoom(s); return { ...g, waters: change(g.waters) }; } }) as System;
// The way inside the side room alone: from the preset in the cell along the layout's path down into the passage,
// to a body's width before the doorway, and up again.
const path = areaOf(sources, UNIT).path.map((s) => [s.p[0], s.p[2]] as const);
const z = (water.min[1] + water.max[1]) / 2;
const low = [water.max[0] - cfg.walk.bodyWidthM, z] as const;
const way = [path[1], low, path[1], path[2]];

describe('the side passage\'s water, drawn to play', () => {
  it('stands in the layout as one water, at the flooded room\'s level, and meets the flooded room\'s water at the doorway with no gap', () => {
    expect(water.part).toBe('sideroom.water-in-the-side-passage');
    expect(water.levelY).toBe(roomWater.levelY);
    expect(water.levelY).toBe(areaOf(sources, FLOODED).water_level_y);
    // The doorway is in the flooded room's left wall: the passage's water ends where the room's begins, and lies within the room's reach along the wall.
    expect(water.max[0]).toBeCloseTo(roomWater.min[0], 9);
    expect(water.min[1]).toBeGreaterThanOrEqual(roomWater.min[1]);
    expect(water.max[1]).toBeLessThanOrEqual(roomWater.max[1]);
  });

  it('is one flat built sheet at the layout\'s level, as far as the layout\'s water reaches, at rest and at every state of the room, and the walk is handed the same water', () => {
    const states = statesOf(world.table, sources, UNIT);
    expect(states.length).toBeGreaterThan(0);
    expect(sheetFaults(water, drawing.draw(undefined, 0, world), ground)).toEqual([]);
    for (const state of states) expect(sheetFaults(water, drawing.draw(slotAt(mechanism, world, cfg.seed, state.id), 0, world), ground), state.id).toEqual([]);
  });

  it('fails on a broken copy: no sheet, two sheets, a sheet lower, half as wide, tilted, handed as a stand-in; a walk handed no water, or water lower', () => {
    const list = drawing.draw(undefined, 0, world);
    const broken = brokenSheets(list);
    expect(broken.length).toBe(8);
    for (const [name, copy] of broken) expect(sheetFaults(water, copy, ground), name).not.toEqual([]);
    expect(sheetFaults(water, list, { waters: [] })).not.toEqual([]);
    expect(sheetFaults(water, list, { waters: lowerWaters(ground.waters) })).not.toEqual([]);
  });
});

describe('the side passage\'s water, waded', () => {
  it('is waded as the table says: from the dry cell down the steps into it, to waist-deep before the doorway, and up again into the dry', () => {
    const walked = wade(world, water, UNIT, way);
    expect(walked.faults).toEqual([]);
    expect(walked.dryTicks).toBeGreaterThan(cfg.clock.tickHz);
    expect(walked.wetTicks).toBeGreaterThan(cfg.clock.tickHz);
    expect(walked.fullSpeedTicks).toBeGreaterThan(cfg.clock.tickHz);
    expect(walked.wadingCues).toBeGreaterThan(3);
    expect(walked.deepestM).toBeCloseTo(waist, 6);
    // He ends dry in the cell, in the state the preset made: the passage is the room's own ground and no other state.
    expect(walked.state.walker.waterYM).toBeNull();
    expect(walked.stood).toHaveLength(1);
    expect(statesOf(world.table, sources, UNIT).map((s) => s.id)).toContain(walked.stood[0]);
  });

  it('fails on a broken copy: a passage whose walk is handed no water, and water half a metre lower', () => {
    expect(wade(makeWorld(sources, [withWaters(() => [])]), water, UNIT, way).faults).not.toEqual([]);
    expect(wade(makeWorld(sources, [withWaters(lowerWaters)]), water, UNIT, way).faults).not.toEqual([]);
  });

  it('is one water with the flooded room\'s through the doorway: the way of the layout from the cell into the flooded room and back is waded without a dry tick under the level, and the table follows', () => {
    const both = makeWorld(sources, [floodedSystem, system]);
    const through = wayOf(sources, UNIT).map((p) => [p[0], p[2]] as const);
    const walked = wade(both, [water, roomWater], UNIT, through);
    expect(walked.faults).toEqual([]);
    expect(walked.wetTicks).toBeGreaterThan(cfg.clock.tickHz);
    expect(walked.dryTicks).toBeGreaterThan(cfg.clock.tickHz);
    expect(walked.deepestM).toBeCloseTo(waist, 6);
    // The table goes from the side room's state to one of the flooded room's and back, and to the flooded room's again at the end of the way.
    const mine = statesOf(both.table, sources, UNIT).map((s) => s.id);
    const rooms = statesOf(both.table, sources, FLOODED).map((s) => s.id);
    expect(walked.stood).toHaveLength(4);
    expect(mine).toContain(walked.stood[0]);
    expect(rooms).toContain(walked.stood[1]);
    expect(walked.stood[2]).toBe(walked.stood[0]);
    expect(walked.stood[3]).toBe(walked.stood[1]);
    // A broken copy: the passage's water gone from the joined world. He is dry under the level in the passage.
    expect(wade(makeWorld(sources, [floodedSystem, withWaters(() => [])]), [water, roomWater], UNIT, through).faults).not.toEqual([]);
  });
});
