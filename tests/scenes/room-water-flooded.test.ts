// The flooded room's water, to play (the lead's ruling of Dec 10, 2026, 5:29 PM MT: waters are built to play, not
// to look good). The folder draws it as ONE flat built sheet (src/core/draw.ts, `builtWaterOf`) at the level world/layout.json gives the room's
// water, and the walker wades it as the walk's table says: waist-deep at the foot of the stair, at the wading
// speed, with the wading step, and under its surface with his eyes. Each case also shows a broken copy failing.
// Nothing here draws a picture; the row reads built, by code: a first pass, unjudged (the lead's water rule on ruling W3;
// the helper's note n4030).
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { BuiltWater, DrawList, StandIn } from '../../src/core/draw.ts';
import type { Ground, System } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { allActs } from '../../src/walk/table.ts';
import { areaOf, slotAt, statesOf } from '../../src/scenes/logrun/blockout.ts';
import { KIND } from '../../src/scenes/logrun/words.ts';
import { drawing } from '../../src/scenes/flooded/draw.ts';
import { mechanism, system, UNIT, type FloodedSlot } from '../../src/scenes/flooded/system.ts';
import { layoutWater, sheetFaults, standing, wade } from './room-water.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const world = makeWorld(sources, [system]);
const area = areaOf(sources, UNIT);
const water = layoutWater(sources, UNIT, KIND.water);
const groundOfRoom = system.ground!;
const ground = groundOfRoom(sources);
const isSheet = (t: DrawList[number]): t is BuiltWater => t.is === 'water';
/** A copy of the list with its sheet of water changed. */
const withSheet = (list: DrawList, change: (sheet: BuiltWater) => DrawList): DrawList => list.flatMap((t) => (isSheet(t) ? change(t) : [t]));
/** A copy of the room's system whose ground hands the walk other waters. */
const withWaters = (change: (waters: Ground['waters']) => Ground['waters']): System => ({ ...system, ground: (s) => { const g = groundOfRoom(s); return { ...g, waters: change(g.waters) }; } }) as System;
// The way: from the preset at the foot of the stair up the stair out of the water, down again, and along the
// layout's path to its last stop before the far door (the door stands until the last catch holds).
const path = area.path.map((s) => [s.p[0], s.p[2]] as const);
const way = [path[0], ...path.slice(1, -1)];

describe('the flooded room\'s water, drawn to play', () => {
  it('stands in the layout as one water at the level the area names', () => {
    expect(area.water_level_y).toBe(water.levelY);
    expect(water.part).toBe('flooded.water-of-the-flooded-room');
  });

  it('is one flat built sheet at the layout\'s level, as far as the layout\'s water reaches, at rest and at every state of the room, and the walk is handed the same water', () => {
    const slots: (FloodedSlot | undefined)[] = [undefined, { ...mechanism.rest(world), sunk: true, share: 1 }, ...statesOf(world.table, sources, UNIT).map((state) => slotAt(mechanism, world, cfg.seed, state.id))];
    expect(slots.length).toBeGreaterThan(3);
    for (const slot of slots) expect(sheetFaults(water, drawing.draw(slot, 0, world), ground), slot?.at ?? 'at rest').toEqual([]);
  });

  it('fails on a broken copy: no sheet, two sheets, a sheet lower, half as wide, tilted, handed as a stand-in; a walk handed no water, or water lower', () => {
    const list = drawing.draw(undefined, 0, world);
    expect(sheetFaults(water, list, ground)).toEqual([]);
    const broken: [string, DrawList][] = [
      ['no sheet', withSheet(list, () => [])],
      ['two sheets', withSheet(list, (s) => [s, s])],
      ['lower', withSheet(list, (s) => [{ ...s, pose: { ...s.pose, p: [s.pose.p[0], s.pose.p[1] - 0.5, s.pose.p[2]] } }])],
      ['half as wide', withSheet(list, (s) => [{ ...s, shape: { ...s.shape, outline: s.shape.outline.map(([x, z]) => [x / 2, z] as const) } } as BuiltWater])],
      ['tilted', withSheet(list, (s) => [{ ...s, pose: { ...s.pose, q: [Math.sin(0.05), 0, 0, Math.cos(0.05)] } }])],
      ['of another part', withSheet(list, (s) => [{ ...s, part: `${s.part}-2` }])],
      ['the flag true', withSheet(list, (s) => [{ ...s, standIn: true } as unknown as BuiltWater])],
      ['handed as a stand-in', withSheet(list, (s) => [{ ...s, is: 'standin', standIn: true } as unknown as StandIn])],
    ];
    for (const [name, copy] of broken) expect(sheetFaults(water, copy, ground), name).not.toEqual([]);
    expect(sheetFaults(water, list, { waters: [] })).not.toEqual([]);
    expect(sheetFaults(water, list, { waters: ground.waters.map((w) => (w.shape.kind === 'box' ? { ...w, shape: { ...w.shape, centre: [w.shape.centre[0], w.shape.centre[1] - 0.5, w.shape.centre[2]] } } : w)) })).not.toEqual([]);
  });
});

describe('the flooded room\'s water, waded', () => {
  const waist = (sources.layout as { waist_deep_m?: number }).waist_deep_m as number;

  it('is waded as the table says: out of it up the stair and down again, waist-deep from the foot of the stair, along the path to the far door', () => {
    const walked = wade(world, water, UNIT, way);
    expect(walked.faults).toEqual([]);
    // He has stood dry on the stair and wet in the room, has waded at the wading speed, and his steps there had the wading cue.
    expect(walked.dryTicks).toBeGreaterThan(0);
    expect(walked.wetTicks).toBeGreaterThan(cfg.clock.tickHz);
    expect(walked.fullSpeedTicks).toBeGreaterThan(cfg.clock.tickHz);
    expect(walked.wadingCues).toBeGreaterThan(3);
    // Waist-deep, as the layout has the word, on the ledge the path runs on.
    expect(walked.deepestM).toBeCloseTo(waist, 6);
    expect(walked.state.walker.depthM).toBeCloseTo(waist, 6);
    expect(walked.state.walker.waterYM).toBeCloseTo(water.levelY, 9);
    // The stair is no place of a state: he stands in the state the preset made the whole way.
    expect(walked.stood).toHaveLength(1);
    expect(statesOf(world.table, sources, UNIT).map((s) => s.id)).toContain(walked.stood[0]);
  });

  it('fails on a broken copy: a room whose walk is handed no water, water half a metre lower, water over half the room', () => {
    expect(wade(makeWorld(sources, [withWaters(() => [])]), water, UNIT, way).faults).not.toEqual([]);
    const lower = withWaters((waters) => waters.map((w) => (w.shape.kind === 'box' ? { ...w, shape: { ...w.shape, centre: [w.shape.centre[0], w.shape.centre[1] - 0.5, w.shape.centre[2]] } } : w)));
    expect(wade(makeWorld(sources, [lower]), water, UNIT, way).faults).not.toEqual([]);
    const half = withWaters((waters) => waters.map((w) => (w.shape.kind === 'box' ? { ...w, shape: { ...w.shape, centre: [w.shape.centre[0], w.shape.centre[1], w.shape.centre[2] + w.shape.size[2] / 4], size: [w.shape.size[0], w.shape.size[1], w.shape.size[2] / 2] } } : w)));
    expect(wade(makeWorld(sources, [half]), water, UNIT, way).faults).not.toEqual([]);
  });

  it('takes his head: eyes under its surface lead the table under, and eyes over it lead it up again', () => {
    const heads = allActs(world.table).filter((a) => a.head !== undefined);
    const start = wade(world, water, UNIT, []).state.walker.table.at;
    const duck = heads.find((a) => a.head === 'under' && a.from === start)!;
    const rise = heads.find((a) => a.head === 'up' && a.from === duck.to)!;
    expect(duck).toBeDefined();
    expect(rise.to).toBe(start);
    // The desktop's lowered head is under the surface of water that is waist-deep.
    const lowM = (cfg.engine as unknown as { desktopLoweredHeadM: number }).desktopLoweredHeadM;
    expect(lowM).toBeGreaterThan(0);
    expect(lowM).toBeLessThan(waist);
    const second = cfg.clock.tickHz;
    const under = wade(world, water, UNIT, [], standing(world, lowM, second));
    expect(under.faults).toEqual([]);
    expect(under.stood).toEqual([start, duck.to]);
    expect(under.state.walker.headUnder).toBe(true);
    const up = wade(world, water, UNIT, [], [...standing(world, lowM, second), ...standing(world, cfg.walk.eyeHeightM, second)]);
    expect(up.stood).toEqual([start, duck.to, rise.to]);
    expect(up.state.walker.headUnder).toBeUndefined();
    // A broken copy: with no water handed to the walk the same head leads nowhere.
    expect(wade(makeWorld(sources, [withWaters(() => [])]), water, UNIT, [], standing(world, lowM, second)).stood).toEqual([start]);
  });
});
