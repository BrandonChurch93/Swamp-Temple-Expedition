// The first estimate of the light bake of the whole world: the arithmetic, on small made-up layouts and on world/layout.json itself. No Blender here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { BAKED_GROUPS, INSIDE, OUTSIDE, estimate, layoutSurfaces, planUnion, sentences, sizeLaw, solidArea, timeLaw } from '../../pipeline/blender/look/estimate.mjs';

const config = readConfig();
const layout = JSON.parse(readFileSync(rootPath('world/layout.json'), 'utf8'));
const box = (kind, size, more = {}) => ({ name: kind, kind, shape: 'box', centre: [0, 0, 0], size, turn_y_deg: 0, moves: false, ...more });
const area = (id, solids, min = [0, 0, 0], max = [10, 5, 10]) => ({ id, name: `area ${id}`, unit: `u${id}`, bounds: { min, max }, solids });
const run = (size, samples, seconds, more = {}) => ({
  run: `${size}-${samples}s-4t`, machine: { cpus: 4 }, settings: { samples, threads: 4, denoise: false, ...more },
  atlas: { size, texels: size * size, share: 0.75, covered: { all: size * size * 0.75, leaves: 100, surfaces: size * size * 0.75 - 100 } },
  mesh: { surfacesAreaM2: 1000 }, seconds: { bake: seconds },
  files: [{ file: `out/work/bake/x/sun-${size}-half-zip.exr`, made: true, bytes: size * size * 3 }, { file: `out/work/bake/x/sun-${size}-half-dwaa.exr`, made: false }],
});

describe('the surfaces the layout gives', () => {
  it('measures a box by its six faces and a cylinder by its side and two ends', () => {
    expect(solidArea(box('prop', [2, 3, 4])).all).toBe(2 * (6 + 12 + 8));
    const c = solidArea({ name: 'trunk', kind: 'tree', shape: 'cylinder', axis: 'y', size: [2, 10, 2] });
    expect(c.all).toBeCloseTo(Math.PI * 2 * 10 + 2 * Math.PI, 9);
    const lying = solidArea({ name: 'log', kind: 'prop', shape: 'cylinder', axis: 'z', size: [1, 1, 6] });
    expect(lying.all).toBeCloseTo(Math.PI * 6 + 2 * Math.PI * 0.25, 9);
    expect(() => solidArea({ name: 'x', kind: 'prop', shape: 'ball', size: [1, 1, 1] })).toThrow(/does not know/);
  });

  it('counts of a floor, a ceiling and a wall only the largest face', () => {
    expect(solidArea(box('floor', [10, 0.2, 6])).seen).toBe(60);
    expect(solidArea(box('wall', [0.5, 4, 8])).seen).toBe(32);
    expect(solidArea(box('prop', [1, 1, 1])).seen).toBe(6);
  });

  it('leaves out the water, the voids and what moves, and says how much', () => {
    const s = layoutSurfaces({ areas: [area('1', [box('floor', [10, 0.2, 10]), box('water', [10, 0.02, 10]), box('void', [1, 1, 1]), box('prop', [1, 1, 1], { moves: true }), box('prop', [1, 2, 1])])] });
    expect(s['1'].solids).toBe(2);
    expect(s['1'].seenM2).toBe(100 + 10);
    expect(s['1'].leftOut.water.solids).toBe(1);
    expect(s['1'].leftOut.void.solids).toBe(1);
    expect(s['1'].leftOut.moving).toEqual({ solids: 1, m2: 6 });
    expect(s['1'].planM2).toBe(100);
  });

  it('names what lies wholly under the water\'s surface, and still counts it', () => {
    const wet = { ...area('1', [box('floor', [10, 0.2, 10], { centre: [0, -2.3, 0] }), box('platform', [2, 0.1, 4], { centre: [0, -0.75, 0] })]), water_level_y: -1.2 };
    const s = layoutSurfaces({ areas: [wet] });
    expect(s['1'].underWaterM2).toBe(100);
    expect(s['1'].seenM2).toBe(100 + 2 * (0.2 + 0.4 + 8));
  });

  it('counts the plan of areas that overlap once', () => {
    const two = { areas: [area('1', [], [0, 0, 0], [10, 5, 10]), area('2', [], [5, 0, 0], [15, 5, 10])] };
    expect(planUnion(two, ['1', '2'])).toBe(150);
    expect(planUnion(two, ['1'])).toBe(100);
    expect(planUnion(two, [])).toBe(0);
  });

  it('reads every solid of world/layout.json, and every area a group names is there', () => {
    const s = layoutSurfaces(layout);
    for (const ids of Object.values(BAKED_GROUPS)) for (const id of ids) expect(s[id], `area ${id}`).toBeDefined();
    const counted = Object.values(s).reduce((a, x) => a + x.solids + x.leftOut.water.solids + x.leftOut.void.solids + x.leftOut.moving.solids, 0);
    expect(counted).toBe(layout.areas.reduce((a, x) => a + (x.solids || []).length, 0));
    for (const x of Object.values(s)) expect(x.seenM2).toBeLessThanOrEqual(x.allM2);
  });
});

describe('the laws read from the measured bakes', () => {
  it('finds the time a texel a sample from bakes that follow one law', () => {
    const law = timeLaw([run(1024, 64, 1024 * 1024 * 0.75 * 64 * 0.5e-6), run(2048, 256, 2048 * 2048 * 0.75 * 256 * 0.5e-6)]);
    expect(law.microsecondsPerTexelSample).toBeCloseTo(0.5, 9);
    expect(law.furthestFromTheFit).toBeLessThan(1e-9);
    expect(law.runs).toHaveLength(2);
  });

  it('keeps a denoised bake and a bake on fewer threads out of the law, and says how far a bake lies from it', () => {
    const law = timeLaw([run(1024, 64, 30), run(1024, 64, 300, { threads: 1 }), run(1024, 64, 300, { denoise: true }), run(1024, 256, 150)]);
    expect(law.runs).toHaveLength(2);
    expect(law.furthestFromTheFit).toBeGreaterThan(0.1);
    expect(timeLaw([run(1024, 64, 300, { threads: 1 })])).toBeNull();
  });

  it('takes the bytes a texel from the largest atlas measured, of the files that were made', () => {
    const sizes = sizeLaw([run(1024, 64, 30), run(2048, 64, 120)]);
    expect(sizes.run).toBe('2048-64s-4t');
    expect(sizes.bytesPerAtlasTexel).toEqual({ 'half-zip.exr': 3 });
  });
});

describe('the estimate for the whole world', () => {
  const runs = [run(1024, 64, 1024 * 1024 * 0.75 * 64 * 0.5e-6)];
  const scene = { surfacesM2: 1000, leaves: 100, planM2: 500, planIs: 'made up' };

  it('bakes four groups and never the lantern', () => {
    expect(Object.keys(BAKED_GROUPS)).toEqual(['sun', 'sky', 'openings', 'dusk']);
    expect(config.look.lightGroups.filter((g) => g !== 'lantern').sort()).toEqual(Object.keys(BAKED_GROUPS).sort());
    expect(OUTSIDE.some((id) => INSIDE.includes(id))).toBe(false);
  });

  it('grows with the square of the density and in line with the samples', () => {
    const e = estimate({ layout, config, runs, scene: null, densities: [16, 32], samples: [64, 256] });
    for (const g of Object.keys(BAKED_GROUPS)) {
      expect(e.groups[g].at[32].texelsLayoutOnly / e.groups[g].at[16].texelsLayoutOnly).toBeCloseTo(4, 3);
      expect(e.groups[g].at[16].hours[256].layoutOnly / e.groups[g].at[16].hours[64].layoutOnly).toBeCloseTo(4, 9);
      expect(e.groups[g].at[16].texels).toBe(e.groups[g].at[16].texelsLayoutOnly);
    }
    expect(e.groups.sun.at[16].texels).toBe(e.groups.sky.at[16].texels);
    expect(e.whole[16].texels).toBe(Object.values(e.groups).reduce((a, g) => a + g.at[16].texels, 0));
  });

  it('follows its own law: hours are texels times samples times the measured time', () => {
    const e = estimate({ layout, config, runs, scene: null, densities: [16], samples: [64] });
    const g = e.groups.openings.at[16];
    expect(g.hours[64].layoutOnly).toBeCloseTo((g.texelsLayoutOnly * 64 * 0.5e-6) / 3600, 6);
    expect(g.atlases).toBe(Math.ceil(g.texels / 0.75 / (2048 * 2048)));
    expect(g.megabytes['half-zip.exr'].each).toBeCloseTo((2048 * 2048 * 3) / 1e6, 9);
  });

  it('adds the growth only outside, and names it', () => {
    const e = estimate({ layout, config, runs, scene, densities: [16], samples: [64] });
    expect(e.groups.openings.dressingM2).toBe(0);
    expect(e.groups.sun.dressingM2).toBe(OUTSIDE.length * 1000);
    expect(e.groups.sun.at[16].texels).toBe(Math.round((e.groups.sun.layoutM2 + 5000) * 256 + 500));
    expect(sentences(e).join('\n')).toMatch(/ASSUMED for the growth outside/);
  });

  it('gives texels and no hours where no bake was measured, and says so', () => {
    const e = estimate({ layout, config, runs: [], scene: null });
    expect(e.law).toBeNull();
    expect(e.groups.sun.at[16].texelsLayoutOnly).toBeGreaterThan(0);
    expect(e.groups.sun.at[16].atlases).toBeNull();
    expect(sentences(e).join('\n')).toMatch(/UNKNOWN here/);
  });

  it('uses none of the three words the build does not use, with a bake measured and without one, so that a new record does not bring one back', () => {
    // The words are put together here from their halves, so that this file does not hold them either.
    const barred = new RegExp(`\\b(${[['ga', 'me'], ['le', 'vel'], ['pla', 'yer']].map((halves) => halves.join('')).join('|')})s?\\b`, 'i');
    expect(barred.test(`a ${['le', 'vel'].join('')} b`)).toBe(true);
    for (const e of [estimate({ layout, config, runs, scene }), estimate({ layout, config, runs: [], scene: null })]) {
      for (const sentence of sentences(e)) expect(sentence).not.toMatch(barred);
    }
  });

  it('labels what it says and holds it against the config\'s own budgets', () => {
    const e = estimate({ layout, config, runs, scene });
    const text = sentences(e).join('\n');
    for (const word of ['MEASURED', 'STATED', 'ASSUMED', 'UNKNOWN']) expect(text).toContain(word);
    expect(e.budgets.hostedFileMaxMb).toBe(config.repo.hostedFileMaxMb);
    expect(e.budgets.site.totalMb).toBe(config.budgets.site.totalMb);
    expect(text).toContain(`budgets.site.totalMb ${config.budgets.site.totalMb}`);
    expect(text).not.toMatch(/lantern \d/);
  });
});
