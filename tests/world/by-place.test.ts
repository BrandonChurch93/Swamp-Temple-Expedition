// The outside's air and sky by place (`fog.byArea`, `sky.byArea` of the look file; the lead's note n2610 of
// Dec 4, 2026, point (h): a key by place, LOOK and S01 are not moved together).
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { outsideAtOf, placeShare } from '../../src/world/outside.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; views: Record<string, { beside: string; unit: string }> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
interface Area { id: string | number; unit?: string; fog_end_m?: number; bounds: { min: number[]; max: number[] }; cameras?: { scene: string; p: number[] }[]; path?: { p: number[] }[] }
const layout = read(config.world.layout.path) as { areas: Area[] };
const areaIds = layout.areas.map((a) => String(a.id));
const raw = () => read(config.look.file);
const look = readLook(raw(), config.look.lightGroups, areaIds);
const areas = layout.areas.map((a) => ({ id: String(a.id), bounds: a.bounds }));
/** The camera of a judged view, from the layout: of its unit's area, the one whose scene opens with the picture's key. */
const cameraOf = (view: string): number[] => {
  const { beside, unit } = config.views[view];
  const area = layout.areas.find((a) => a.unit === unit);
  const key = beside.replace(/^S(?=\d)/, '');
  const camera = area?.cameras?.find((c) => c.scene.startsWith(key));
  if (!camera) throw new Error(`world/layout.json has no camera of ${beside} in the unit ${unit}.`);
  return camera.p;
};
const own = { densityPerM: look.fog.densityPerM, skyScatter: look.fog.skyScatter, ambientTint: [1, 1, 1], horizonColour: look.skySeen.horizonColour, skyStrength: look.skySeen.strength };

describe('the outside\'s air and sky by place', () => {
  it('reads a row of the fog and a row of the sky for the landing, an area of the layout that lies outside', () => {
    const ids = Object.keys(look.fog.byArea);
    expect(ids.length).toBeGreaterThan(0);
    expect(Object.keys(look.skySeen.byArea)).toEqual(ids);
    const landing = layout.areas.find((a) => a.unit === config.views['landing.test'].unit);
    expect(ids).toContain(String(landing?.id));
    for (const id of ids) {
      expect(typeof layout.areas.find((a) => String(a.id) === id)?.fog_end_m).toBe('number');
      expect(look.fog.byArea[id]).toEqual({ densityPerM: raw().fog.byArea[id].densityPerM, skyScatter: raw().fog.byArea[id].skyScatter, ambientTint: raw().fog.byArea[id].ambientTint, fromEdgeM: raw().fog.byArea[id].fromEdgeM });
      expect(look.skySeen.byArea[id]).toEqual({ horizonColour: raw().sky.byArea[id].horizonColour, strength: raw().sky.byArea[id].strength });
    }
  });

  it('leaves the look picture\'s camera with the file\'s own air and sky, and gives the landing\'s camera the landing\'s row whole', () => {
    // LOOK and S01 are not moved together: LOOK's camera stands at the boardwalk, just inside the landing's box.
    expect(outsideAtOf(look, areas, cameraOf('boardwalk.look'))).toEqual(own);
    expect(outsideAtOf(look, areas, cameraOf('boardwalk.test'))).toEqual(own);
    expect(outsideAtOf(look, areas, cameraOf('crossing.test'))).toEqual(own);
    const landing = String(layout.areas.find((a) => a.unit === config.views['landing.test'].unit)?.id);
    const fog = look.fog.byArea[landing];
    const sky = look.skySeen.byArea[landing];
    expect(outsideAtOf(look, areas, cameraOf('landing.test'))).toEqual({ densityPerM: fog.densityPerM, skyScatter: fog.skyScatter, ambientTint: fog.ambientTint, horizonColour: sky.horizonColour, skyStrength: sky.strength });
    // The row differs from the file's own, or it would be no row: the landing's mist is lit more, and gold.
    expect(fog.skyScatter).toBeGreaterThan(look.fog.skyScatter);
    expect(fog.ambientTint[0]).toBeGreaterThan(fog.ambientTint[2]);
    expect(sky.horizonColour[0]).toBeGreaterThan(sky.horizonColour[2]);
    // Nowhere, and with no areas, the file's own.
    expect(outsideAtOf(look, areas, [0, 1e6, 1e6])).toEqual(own);
    expect(outsideAtOf(look, [], cameraOf('landing.test'))).toEqual(own);
  });

  it('brings a row in over a stretch of the way, a smooth function of the place on the ground alone', () => {
    const box = { min: [-10, 0, -20], max: [10, 5, 20] };
    const edge: [number, number] = [4, 14];
    expect(placeShare(box, edge, [0, 1, 30])).toBe(0);
    expect(placeShare(box, edge, [0, 1, 20])).toBe(0);
    expect(placeShare(box, edge, [0, 1, 16])).toBe(0);
    expect(placeShare(box, edge, [-4, 1, 0])).toBeGreaterThan(0);
    expect(placeShare(box, edge, [-4, 1, 0])).toBeLessThan(0.2);
    expect(placeShare({ min: [-30, 0, -30], max: [30, 5, 30] }, edge, [0, 1, 21])).toBeCloseTo(0.5, 12);
    expect(placeShare({ min: [-30, 0, -30], max: [30, 5, 30] }, edge, [0, 1, 16])).toBe(1);
    expect(placeShare({ min: [-30, 0, -30], max: [30, 5, 30] }, edge, [0, 1, 0])).toBe(1);
    // The height of the eyes changes nothing; the nearest side wall counts, whichever it is.
    expect(placeShare(box, edge, [3, -40, 0])).toBe(placeShare(box, edge, [3, 40, 0]));
    expect(placeShare(box, edge, [3, 1, 0])).toBe(placeShare(box, edge, [-3, 1, 0]));
    let last = 0;
    for (let z = 30; z >= 0; z -= 0.25) {
      const w = placeShare({ min: [-30, 0, -30], max: [30, 5, 30] }, edge, [0, 1, z]);
      expect(w).toBeGreaterThanOrEqual(last);
      expect(w - last).toBeLessThan(0.05);
      last = w;
    }
    // Halfway in, the numbers stand halfway between the file's own and the row's.
    const id = Object.keys(look.fog.byArea)[0];
    const b = areas.find((a) => a.id === id)!.bounds;
    const from = look.fog.byArea[id].fromEdgeM;
    const mid = [(b.min[0] + b.max[0]) / 2, 0, b.min[2] + (from[0] + from[1]) / 2];
    expect(placeShare(b, from, mid)).toBeCloseTo(0.5, 12);
    expect(outsideAtOf(look, areas, mid).skyScatter).toBeCloseTo((look.fog.skyScatter + look.fog.byArea[id].skyScatter) / 2, 12);
    expect(outsideAtOf(look, areas, mid).skyStrength).toBeCloseTo((look.skySeen.strength + look.skySeen.byArea[id].strength) / 2, 12);
  });

  it('fails loudly on a row for an area the layout has not, on a row of the one table without the other\'s, and on depths that do not rise', () => {
    const id = Object.keys(look.fog.byArea)[0];
    const unknown = raw();
    unknown.fog.byArea['no such area'] = unknown.fog.byArea[id];
    unknown.sky.byArea['no such area'] = unknown.sky.byArea[id];
    expect(() => readLook(unknown, config.look.lightGroups, areaIds)).toThrow(/no such area/);
    const lone = raw();
    delete lone.sky.byArea[id];
    expect(() => readLook(lone, config.look.lightGroups, areaIds)).toThrow(/a place has a row in both/);
    const back = raw();
    back.fog.byArea[id].fromEdgeM = [14, 4];
    expect(() => readLook(back, config.look.lightGroups, areaIds)).toThrow(/fromEdgeM/);
    const under = raw();
    under.fog.byArea[id].skyScatter = -0.1;
    expect(() => readLook(under, config.look.lightGroups, areaIds)).toThrow(/under 0/);
  });

  it('keeps the landing\'s mist where the walker arrives, whole at the boat and the platform, and none of it from where the boardwalk begins (the lead\'s notes n2730 and n2770 of Dec 4, 2026)', () => {
    // The mist of the landing's picture is bright, and a line of the words that float needs a dark ground round it:
    // the row stands at the arrival and has thinned to the file's own air where the walker goes on, so that words
    // read back over the open water from the boardwalk stand before the swamp's common air.
    const area = layout.areas.find((a) => a.unit === config.views['landing.test'].unit);
    const path = area?.path ?? [];
    expect(path.length).toBeGreaterThan(3);
    const fog = look.fog.byArea[String(area?.id)];
    const share = (p: readonly number[]): number => placeShare(area!.bounds, fog.fromEdgeM, p);
    // Whole at the picture's camera, in the boat and on the platform: the path's first two points.
    expect(share(cameraOf('landing.test'))).toBe(1);
    expect(share(path[0].p)).toBe(1);
    expect(share(path[1].p)).toBe(1);
    // None of it from the path's third point on, where the boardwalk begins, to the way on.
    for (const point of path.slice(2)) {
      expect(share(point.p)).toBe(0);
      expect(outsideAtOf(look, areas, point.p)).toEqual(own);
    }
    // And between the two the row comes in over a walk of some steps, not at one step.
    expect(fog.fromEdgeM[1] - fog.fromEdgeM[0]).toBeGreaterThanOrEqual(2);
  });

  it('hands the place to the outside at every picture and lays its numbers into the fog and the dome, no number of the code', () => {
    const index = readFileSync(resolve(root, 'src/world/index.ts'), 'utf8');
    expect(index).toContain('outside.setPlace(outsideAtOf(look, areas, picture.eyes.p));');
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source).toContain('fu.uAmbient.value.copy(vec(k.colour, k.strength * at.skyScatter * on(sky))).multiply(vec(at.ambientTint));');
    expect(source).toContain('fu.uDensity.value = at.densityPerM;');
    expect(source).toContain('du.uHorizon.value.copy(vec(at.horizonColour, at.skyStrength));');
    expect(source).toContain('du.uZenith.value.copy(vec(look.skySeen.zenithColour, at.skyStrength));');
    expect(source).not.toContain('k.strength * look.fog.skyScatter * on(sky)');
  });
});
