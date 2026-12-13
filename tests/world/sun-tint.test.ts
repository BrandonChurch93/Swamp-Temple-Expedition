// The sun's light in a place's mist, tinted by place (`fog.sunTintByArea` of the look file; the lead's placing of
// Dec 12, 2026: the landing's light, whose right third a blind reader saw as flat white with no golden colour).
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { fogSunTintAtOf, outsideAtOf, placeShare } from '../../src/world/outside.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; views: Record<string, { beside: string; unit: string }> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
interface Area { id: string | number; unit?: string; bounds: { min: number[]; max: number[] }; cameras?: { scene: string; p: number[] }[] }
const layout = read(config.world.layout.path) as { areas: Area[] };
const areaIds = layout.areas.map((a) => String(a.id));
const raw = () => read(config.look.file);
const look = readLook(raw(), config.look.lightGroups, areaIds);
const areas = layout.areas.map((a) => ({ id: String(a.id), bounds: a.bounds }));
const cameraOf = (view: string): number[] => {
  const { beside, unit } = config.views[view];
  const area = layout.areas.find((a) => a.unit === unit);
  const camera = area?.cameras?.find((c) => c.scene.startsWith(beside.replace(/^S(?=\d)/, '')));
  if (!camera) throw new Error(`world/layout.json has no camera of ${beside} in the unit ${unit}.`);
  return camera.p;
};
const landing = layout.areas.find((a) => a.unit === config.views['landing.test'].unit) as Area;
const id = String(landing.id);

describe('the sun\'s light in the mist, tinted by place', () => {
  it('reads the landing\'s row as the file has it', () => {
    expect(look.fog.sunTintByArea?.[id]).toEqual({ tint: raw().fog.sunTintByArea[id].tint, fromEdgeM: raw().fog.sunTintByArea[id].fromEdgeM });
    expect(Object.keys(look.fog.sunTintByArea ?? {})).not.toContain('note');
  });

  it('gives the whole row at the landing\'s camera and 1, 1, 1 at the boardwalk\'s', () => {
    expect(fogSunTintAtOf(look, areas, cameraOf('landing.test'))).toEqual(look.fog.sunTintByArea?.[id].tint);
    expect(fogSunTintAtOf(look, areas, cameraOf('boardwalk.test'))).toEqual([1, 1, 1]);
  });

  it('mixes by the place\'s share between the two depths, and holds nothing outside the box', () => {
    const row = look.fog.sunTintByArea?.[id] as { tint: readonly number[]; fromEdgeM: readonly [number, number] };
    const b = landing.bounds;
    const midZ = (b.min[2] + b.max[2]) / 2;
    const at = (depth: number) => [b.min[0] + depth, 1.6, midZ];
    const half = at((row.fromEdgeM[0] + row.fromEdgeM[1]) / 2);
    const w = placeShare(b, row.fromEdgeM, half);
    expect(w).toBeGreaterThan(0);
    expect(w).toBeLessThan(1);
    const mixed = fogSunTintAtOf(look, areas, half);
    for (let i = 0; i < 3; i++) expect(mixed[i]).toBeCloseTo(1 + (row.tint[i] - 1) * w, 12);
    expect(fogSunTintAtOf(look, areas, at(row.fromEdgeM[0]))).toEqual([1, 1, 1]);
    expect(fogSunTintAtOf(look, areas, [b.min[0] - 5, 1.6, midZ])).toEqual([1, 1, 1]);
  });

  it('is 1, 1, 1 everywhere for a look file without the table, and leaves what outsideAtOf gives alone', () => {
    const bare = raw();
    delete bare.fog.sunTintByArea;
    const without = readLook(bare, config.look.lightGroups, areaIds);
    expect(without.fog.sunTintByArea).toBeUndefined();
    expect(fogSunTintAtOf(without, areas, cameraOf('landing.test'))).toEqual([1, 1, 1]);
    expect(outsideAtOf(without, areas, cameraOf('landing.test'))).toEqual(outsideAtOf(look, areas, cameraOf('landing.test')));
    expect(Object.keys(outsideAtOf(look, areas, cameraOf('landing.test'))).sort()).toEqual(['ambientTint', 'densityPerM', 'horizonColour', 'skyScatter', 'skyStrength', 'sunGlow01', 'sunPale01', 'sunScatter']);
  });

  it('refuses a row for an area the layout has not, a number under 0, and depths out of order', () => {
    const bad = (change: (file: { fog: { sunTintByArea: Record<string, { tint: number[]; fromEdgeM: number[] }> } }) => void) => () => {
      const file = raw();
      change(file);
      readLook(file, config.look.lightGroups, areaIds);
    };
    expect(bad((f) => { f.fog.sunTintByArea['no-such-area'] = { tint: [1, 1, 1], fromEdgeM: [0, 1] }; })).toThrow(/sunTintByArea/);
    expect(bad((f) => { f.fog.sunTintByArea[id].tint = [1, -0.1, 1]; })).toThrow(/under 0/);
    expect(bad((f) => { f.fog.sunTintByArea[id].fromEdgeM = [5, 5]; })).toThrow(/two depths/);
    expect(bad(() => undefined)).not.toThrow();
  });
});
