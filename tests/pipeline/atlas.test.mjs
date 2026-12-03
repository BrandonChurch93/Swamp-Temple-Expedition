// The second UV set of the light bake: the packing, by arithmetic alone. No Blender here.
import { describe, expect, it } from 'vitest';
import { EDGE, GUTTER, MIN_SIDE, atlasUv, ownerMap, packAt, packAtlas, rectsAreApart } from '../../pipeline/blender/look/atlas.mjs';

const surface = (widthM, heightM, kind = 'plank') => ({ kind, leaf: false, widthM, heightM });
const leaf = () => ({ kind: 'leaves', leaf: true, widthM: 0.2, heightM: 0.2 });
// Sizes from a fixed rule, so that the test is the same on every run.
const many = (n) => Array.from({ length: n }, (_, i) => surface(0.2 + ((i * 37) % 23) / 10, 0.3 + ((i * 53) % 41) / 10, i % 3 ? 'plank' : 'trunk'));

describe('the atlas of the light bake', () => {
  it('gives every chart its own texels, inside the atlas, with a gutter between', () => {
    const charts = [...many(60), ...Array.from({ length: 300 }, leaf)];
    const atlas = packAtlas(charts, 256);
    expect(atlas.rects).toHaveLength(charts.length);
    expect(rectsAreApart(atlas.rects, 256)).toBe(true);
    const grown = atlas.rects.map((r, i) => (charts[i].leaf ? r : { x: r.x, y: r.y, w: r.w + GUTTER - 1, h: r.h + GUTTER - 1 }));
    expect(rectsAreApart(grown, 256 + GUTTER)).toBe(true);
    for (const [i, r] of atlas.rects.entries()) {
      if (charts[i].leaf) continue;
      expect(r.x).toBeGreaterThanOrEqual(EDGE);
      expect(r.x + r.w).toBeLessThanOrEqual(256 - EDGE);
      expect(r.y + r.h).toBeLessThanOrEqual(256 - EDGE);
      expect(Math.min(r.w, r.h)).toBeGreaterThanOrEqual(MIN_SIDE);
    }
  });

  it('counts the covered texels as the sum of its rectangles, and the owner map agrees', () => {
    const charts = [...many(40), ...Array.from({ length: 100 }, leaf)];
    const atlas = packAtlas(charts, 128);
    const sum = atlas.rects.reduce((a, r) => a + r.w * r.h, 0);
    expect(atlas.covered.all).toBe(sum);
    expect(atlas.covered.leaves).toBe(100);
    expect(atlas.share).toBeCloseTo(sum / (128 * 128), 12);
    const map = ownerMap(charts, atlas, ['leaves', 'plank', 'trunk']);
    const counts = [0, 0, 0, 0];
    for (const id of map) counts[id] += 1;
    expect(counts[1]).toBe(100);
    expect(counts[1] + counts[2] + counts[3]).toBe(sum);
    expect(counts[0]).toBe(128 * 128 - sum);
  });

  it('gives a leaf one texel, in whole rows from the top', () => {
    const atlas = packAtlas([...Array.from({ length: 70 }, leaf), surface(1, 1)], 32);
    expect(atlas.leafRows).toBe(3);
    expect(atlas.rects[0]).toEqual({ x: 0, y: 0, w: 1, h: 1 });
    expect(atlas.rects[33]).toEqual({ x: 1, y: 1, w: 1, h: 1 });
    expect(atlas.rects[70].y).toBeGreaterThanOrEqual(3 + GUTTER);
  });

  it('takes the largest density at which every surface fits', () => {
    const charts = many(80);
    const atlas = packAtlas(charts, 512);
    expect(packAt(charts, 512, 0, atlas.density)).not.toBeNull();
    expect(packAt(charts, 512, 0, atlas.density * 1.02)).toBeNull();
    const twice = packAtlas(charts, 1024);
    expect(twice.density / atlas.density).toBeGreaterThan(1.8);
    expect(twice.density / atlas.density).toBeLessThan(2.3);
  });

  it('is the same atlas for the same charts, every time', () => {
    const charts = [...many(50), ...Array.from({ length: 40 }, leaf)];
    expect(JSON.stringify(packAtlas(charts, 256))).toBe(JSON.stringify(packAtlas(charts, 256)));
  });

  it('puts a chart\'s own corners on the corners of its rectangle, with v up, and a leaf inside its one texel', () => {
    const rect = { x: 10, y: 20, w: 8, h: 4 };
    expect(atlasUv(rect, [0, 0], 100, false)).toEqual([0.1, 0.8]);
    expect(atlasUv(rect, [1, 1], 100, false)).toEqual([0.18, 0.76]);
    const one = { x: 5, y: 0, w: 1, h: 1 };
    const [u0, v0] = atlasUv(one, [0, 0], 100, true);
    const [u1, v1] = atlasUv(one, [1, 1], 100, true);
    // The texel's centre, where the bake reads the light, lies inside the leaf's square.
    expect(u0).toBeGreaterThan(0.05); expect(u0).toBeLessThan(0.055); expect(u1).toBeGreaterThan(0.055); expect(u1).toBeLessThan(0.06);
    expect(v0).toBeLessThan(1); expect(v0).toBeGreaterThan(0.995); expect(v1).toBeLessThan(0.995); expect(v1).toBeGreaterThan(0.99);
  });

  it('says so when the leaves leave no room, or the size is no size', () => {
    expect(() => packAtlas(Array.from({ length: 4000 }, leaf), 64)).toThrow(/leaves do not leave room/);
    expect(() => packAtlas([surface(1, 1)], 10.5)).toThrow(/whole number/);
  });
});
