// The outdoor waters: each sheet has a surface at the layout's height, the walk's water agrees with it, and the
// look says by code which sheet it draws a surface for and which not. No picture is drawn here.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { builtWaterOf, turnAboutY, type BuiltWater, type StandIn } from '../../src/core/draw.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { stillStandIns } from '../../src/scenes/standins.ts';
import { systems } from '../../src/scenes/systems.ts';
import { inside, topOf } from '../../src/walk/geometry.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { areasOf, hidesBuiltWater, makeLook, waterFactsOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { standInTriangles } from '../../src/world/outside.ts';
import { cornersOf, sheetOf, surfaceOf, waterDrawnOf } from '../../src/world/water-drawn.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; unit?: string; fog_end_m?: number; water_level_y?: number; bounds: { min: number[]; max: number[] } }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const facts = { config, layout, inventory: null, lookFile };
const areas = areasOf(layout);
const water = waterFactsOf(areas, look);
const sources = readWalkSources(root);

// The sheets of water the scenes hand the drawer for the units under the open sky, as they stand still.
const outdoorUnits = [...new Set(layout.areas.filter((a) => typeof a.fog_end_m === 'number' && typeof a.unit === 'string').map((a) => a.unit as string))];
const sheets = outdoorUnits.flatMap((unit) => stillStandIns(sources, unit)).filter((thing) => thing.shape.kind === 'water');
const eyesOutside = (): [number, number, number] => {
  const a = layout.areas.find((x) => typeof x.fog_end_m === 'number')!;
  return [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2) as [number, number, number];
};
const moved = (sheet: StandIn, by: [number, number, number]): StandIn => ({ ...sheet, pose: { ...sheet.pose, p: [sheet.pose.p[0] + by[0], sheet.pose.p[1] + by[1], sheet.pose.p[2] + by[2]] } });
const picture = (things: (StandIn | BuiltWater)[], eyes: [number, number, number]): WorldPicture => ({ things, eyes: { p: eyes, q: [0, 0, 0, 1] } }) as unknown as WorldPicture;

describe('the outdoor waters', () => {
  it('are seven sheets, each in the one sheet of the open swamp, at the height the layout gives its area', () => {
    expect(outdoorUnits).toEqual(['landing', 'boardwalk', 'crossing', 'causeway', 'gate']);
    expect(sheets.length).toBe(7);
    const heights = new Set(layout.areas.filter((a) => typeof a.fog_end_m === 'number' && typeof a.water_level_y === 'number').map((a) => a.water_level_y));
    expect([...heights]).toEqual([water.waterY]);
    for (const sheet of sheets) {
      const [row] = waterDrawnOf([sheet], sheet.pose.p, water);
      expect(row, sheet.part).toEqual({ part: sheet.part, piece: sheet.piece ?? null, built: false, by: 'the open water', why: 'it lies in the one sheet of the open swamp' });
      for (const corner of cornersOf(sheetOf(sheet)!)) expect(corner[1], sheet.part).toBeCloseTo(water.waterY, 9);
      // Seen from any place under the open sky the answer is the same.
      expect(waterDrawnOf([sheet], eyesOutside(), water)[0].by, sheet.part).toBe('the open water');
    }
  });

  it('stand where the walk has water: at the middle and near each corner of a sheet the walk finds the same surface', () => {
    const waters = systems.flatMap((system) => system.ground?.(sources)?.waters ?? []);
    expect(waters.length).toBeGreaterThanOrEqual(7);
    const walkSurface = (x: number, z: number): number | null => {
      const tops = waters.filter((w) => inside(w.shape, x, z)).map((w) => topOf(w.shape));
      return tops.length ? Math.max(...tops) : null;
    };
    for (const sheet of sheets) {
      const [cx, , cz] = sheet.pose.p;
      const points = [[cx, cz], ...cornersOf(sheetOf(sheet)!).map((c) => [cx + (c[0] - cx) * 0.98, cz + (c[2] - cz) * 0.98])];
      for (const [x, z] of points) {
        const surface = walkSurface(x, z);
        expect(surface, `${sheet.part} at ${x}, ${z}`).not.toBeNull();
        expect(surface!, `${sheet.part} at ${x}, ${z}`).toBeCloseTo(water.waterY, 9);
      }
    }
  });
});

describe('the record of the sheets drawn with a surface and without', () => {
  const [first] = sheets;

  it('gives a built sheet the answer its stand-in gets, and says that it is built', () => {
    for (const sheet of sheets) {
      const built = builtWaterOf(sheet);
      const [row] = waterDrawnOf([built], sheet.pose.p, water);
      expect(row.built, sheet.part).toBe(true);
      expect(row.by, sheet.part).toBe('the open water');
      expect(surfaceOf(sheetOf(built)!, water), sheet.part).toBe(true);
    }
  });

  it('names a sheet at another height as drawn from its own triangles, and gives no surface beyond the reach or to a sheet tilted through the line', () => {
    const lifted = builtWaterOf(moved(first, [0, 1, 0]));
    expect(waterDrawnOf([lifted], eyesOutside(), water)[0].by).toBe('its own triangles');
    const far = builtWaterOf(moved(first, [water.reachM * 2, 0, 0]));
    expect(waterDrawnOf([far], eyesOutside(), water)[0]).toMatchObject({ by: null, why: 'it lies at the open water beyond where that sheet reaches' });
    // Tilted about one of its own edges: that edge stays at the water's height, the far edge leaves it.
    const hinged: StandIn = { ...first, shape: { kind: 'water', outline: [[-1, 0], [1, 0], [1, 2], [-1, 2]], depthM: null }, pose: { ...first.pose, q: [Math.sin(0.2), 0, 0, Math.cos(0.2)] } };
    expect(waterDrawnOf([builtWaterOf(hinged)], eyesOutside(), water)[0]).toMatchObject({ by: null, why: 'part of it lies at the open water and part does not' });
    // Tilted about its middle no corner is left at the water's height: it is drawn as it stands.
    const tilted = builtWaterOf({ ...first, pose: { ...first.pose, q: [Math.sin(0.2), 0, 0, Math.cos(0.2)] } });
    expect(waterDrawnOf([tilted], eyesOutside(), water)[0].by).toBe('its own triangles');
    // A sheet turned about the upright axis stays flat, whatever the turn.
    const turned = builtWaterOf({ ...first, pose: { ...first.pose, q: turnAboutY(37) } });
    expect(waterDrawnOf([turned], eyesOutside(), water)[0].by).toBe('the open water');
    // With the eyes in a room no sheet of the outside is drawn; a sheet of that room's water is.
    const room = layout.areas.find((a) => typeof a.fog_end_m !== 'number' && typeof a.water_level_y === 'number')!;
    const eyesInRoom = [0, 1, 2].map((i) => (room.bounds.min[i] + room.bounds.max[i]) / 2);
    expect(waterDrawnOf([first], eyesInRoom, water)[0].by).toBeNull();
    expect(waterDrawnOf([first], eyesInRoom, water, [first.part])[0].by).toBe('the water of a room');
    // What is no sheet of water is left out.
    expect(waterDrawnOf([{ is: 'standin', part: 'a box', shape: { kind: 'box', size: [1, 1, 1] }, pose: first.pose }, null, 3], eyesOutside(), water)).toEqual([]);
  });

  it('is what the hook says: a word on each built sheet, and the sheets without a surface named in what the look left out', () => {
    const hook = makeLook(facts);
    for (const sheet of sheets) expect(hook.surfaceOf(builtWaterOf(sheet)), sheet.part).toBe(true);
    const far = builtWaterOf({ ...moved(first, [water.reachM * 2, 0, 0]), part: 'a.far.water' });
    const lifted = builtWaterOf({ ...moved(first, [0, 1, 0]), part: 'a.lifted.water' });
    expect(hook.surfaceOf(far)).toBe(false);
    expect(hook.without ?? []).toEqual([]);
    hook.setPicture(picture([builtWaterOf(first), far, lifted, sheets[1]], eyesOutside()));
    // The reason is the function's own, asked as the hook asks it: with the eyes at the sheet's own place.
    const why = waterDrawnOf([far], far.pose.p, water)[0].why;
    expect(why.length).toBeGreaterThan(0);
    expect(hook.without).toEqual([{ part: 'a.far.water', why }]);
    // The next picture's list decides anew.
    hook.setPicture(picture([builtWaterOf(first)], eyesOutside()));
    expect(hook.without).toEqual([]);
  });

  it('lays a built sheet as it lays a stand-in sheet, so that one at another height is drawn', () => {
    const lifted = moved(first, [0, 1, 0]);
    const asStandIn = standInTriangles(picture([lifted], eyesOutside()), config.engine.standInRoundSidesCount).water;
    const asBuilt = standInTriangles(picture([builtWaterOf(lifted)], eyesOutside()), config.engine.standInRoundSidesCount).water;
    expect(asStandIn.length).toBeGreaterThan(0);
    expect([...asBuilt]).toEqual([...asStandIn]);
  });

  it('hides the flat shape the drawer makes for a built sheet only where a surface is drawn for it', () => {
    const drawn = waterDrawnOf([builtWaterOf(first), builtWaterOf({ ...moved(first, [water.reachM * 2, 0, 0]), part: 'a.far.water' })], eyesOutside(), water);
    expect(hidesBuiltWater({ part: first.part, piece: null, standIn: false, water: true }, drawn)).toBe(true);
    expect(hidesBuiltWater({ part: 'a.far.water', piece: null, standIn: false, water: true }, drawn)).toBe(false);
    expect(hidesBuiltWater({ part: first.part, piece: 'another', standIn: false, water: true }, drawn)).toBe(false);
    expect(hidesBuiltWater({ part: first.part, standIn: false }, drawn)).toBe(false);
    expect(hidesBuiltWater({}, drawn)).toBe(false);
  });
});
