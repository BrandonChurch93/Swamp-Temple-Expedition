// The heavy test scene's pieces as charts for the light bake: shapes, places, turns and which way a face looks. No Blender here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { packAtlas } from '../../pipeline/blender/look/atlas.mjs';
import { meshArrays, readBaseColours, runName } from '../../pipeline/blender/look/bake-lib.mjs';
import { boxShape, chartTotals, leafClumpShape, pieceTransform, sceneCharts, toBlender, tubeShape, unitShapes } from '../../pipeline/blender/look/scene-mesh.mjs';

const seed = readConfig().seed;
const shapes = unitShapes(new Stream(seed, 'testscene.leafshape'));
const KINDS = ['trunk', 'root', 'plank', 'beam', 'post', 'vine', 'drape', 'moss', 'leaves', 'log', 'branch', 'fungus'];
const colours = Object.fromEntries(KINDS.map((k) => [k, [0.5, 0.4, 0.3]]));
const piece = (kind, more = {}) => ({ kind, index: 0, position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], tint: [1, 1, 1], ...more });
const normalOf = (c, t) => {
  const [a, b, d] = t.map((i) => c.points[i]);
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
};

describe('the pieces as charts', () => {
  it('has a unit shape for every kind of piece the test scene places', () => {
    for (const kind of KINDS) expect(shapes[kind].charts.length, kind).toBeGreaterThan(0);
    expect(shapes.plank.charts).toHaveLength(6);
    expect(shapes.trunk.charts).toHaveLength(1);
    expect(shapes.fungus.charts).toHaveLength(3);
    expect(shapes.leaves.charts).toHaveLength(500);
  });

  it('gives a plank its six faces, each with its own size, all facing out', () => {
    const { charts, flipped } = sceneCharts({ pieces: [piece('plank', { position: [3, 1, -2], scale: [2, 0.1, 0.4] })] }, shapes, colours);
    expect(charts).toHaveLength(6);
    expect(chartTotals(charts).surfaces.areaM2).toBeCloseTo(2 * (2 * 0.1 + 0.1 * 0.4 + 0.4 * 2), 9);
    expect(charts.map((c) => (c.widthM * c.heightM).toFixed(6)).sort()).toEqual([0.04, 0.04, 0.2, 0.2, 0.8, 0.8].map((n) => n.toFixed(6)).sort());
    for (const c of charts) for (const t of c.triangles) {
      const n = normalOf(c, t);
      const g = [0, 1, 2].map((k) => (c.points[t[0]][k] + c.points[t[1]][k] + c.points[t[2]][k]) / 3);
      expect(n[0] * (g[0] - 3) + n[1] * (g[1] - 1) + n[2] * (g[2] + 2)).toBeGreaterThan(0);
    }
    expect(flipped).toEqual({});
  });

  it('places, turns and sizes a piece as three.js does (Euler XYZ)', () => {
    const quarter = Math.PI / 2;
    const about = (rotation, p) => pieceTransform(piece('plank', { rotation })).point(p).map((n) => Math.round(n * 1e9) / 1e9 + 0);
    expect(about([0, quarter, 0], [1, 0, 0])).toEqual([0, 0, -1]);
    expect(about([quarter, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]);
    expect(about([0, 0, quarter], [1, 0, 0])).toEqual([0, 1, 0]);
    // X first on the point's own axes, then Y, then Z: the matrix is Rx Ry Rz.
    expect(about([quarter, quarter, 0], [1, 0, 0])).toEqual([0, 1, 0]);
    const moved = pieceTransform(piece('plank', { position: [10, 20, 30], scale: [2, 3, 4] })).point([1, 1, 1]);
    expect(moved).toEqual([12, 23, 34]);
  });

  it('turns every face of a tube to look out from its line, and sizes its chart by its area', () => {
    const { charts } = sceneCharts({ pieces: [piece('log', { scale: [4, 0.8, 0.8] })] }, shapes, colours);
    expect(charts).toHaveLength(1);
    const c = charts[0];
    // A log is a round tube 4 m long and 0.8 m thick: its side is near pi x 0.8 x 4.
    expect(c.areaM2).toBeGreaterThan(Math.PI * 0.8 * 4 * 0.97);
    expect(c.areaM2).toBeLessThan(Math.PI * 0.8 * 4 * 1.001);
    expect(c.widthM * c.heightM).toBeLessThanOrEqual(c.areaM2 * 1.05 + 1e-9);
    for (const t of c.triangles) {
      const n = normalOf(c, t);
      const g = [0, 1, 2].map((k) => (c.points[t[0]][k] + c.points[t[1]][k] + c.points[t[2]][k]) / 3);
      expect(n[1] * g[1] + n[2] * g[2]).toBeGreaterThan(0);
    }
  });

  it('shrinks a chart that would take more texels than its area: the vine, cut far from square to its line', () => {
    const { charts } = sceneCharts({ pieces: [piece('vine', { scale: [0.07, 6.6, 0.07] })] }, shapes, colours);
    expect(charts[0].shrunk).toBeLessThan(0.5);
    expect(charts[0].widthM * charts[0].heightM).toBeCloseTo(charts[0].areaM2, 6);
  });

  it('makes a leaf one chart of its own kind, with its face turned up', () => {
    const { charts } = sceneCharts({ pieces: [piece('leaves', { position: [0, 12, 0], rotation: [0.3, 1.1, -0.2], scale: [3, 2, 3] })] }, shapes, colours);
    expect(charts).toHaveLength(500);
    for (const c of charts) {
      expect(c.leaf).toBe(true);
      for (const t of c.triangles) expect(normalOf(c, t)[1]).toBeGreaterThanOrEqual(0);
    }
  });

  it('draws the leaves from the engine\'s own stream: the same seed, the same leaves', () => {
    const a = leafClumpShape(new Stream(seed, 'testscene.leafshape'));
    const b = leafClumpShape(new Stream(seed, 'testscene.leafshape'));
    const other = leafClumpShape(new Stream(seed + 1, 'testscene.leafshape'));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(other));
  });

  it('gives a chart the base colour of its kind times the piece\'s tint, and says so when a kind is not known', () => {
    const { charts } = sceneCharts({ pieces: [piece('post', { tint: [0.5, 1, 2] })] }, shapes, colours);
    expect(charts[0].albedo).toEqual([0.25, 0.4, 0.6]);
    expect(() => sceneCharts({ pieces: [piece('stone')] }, shapes, colours)).toThrow(/No unit shape/);
    expect(() => sceneCharts({ pieces: [piece('plank')] }, shapes, {})).toThrow(/No base colour/);
  });

  it('reads the base colours from the test scene\'s own table', () => {
    const read = readBaseColours(readFileSync(rootPath('src/testscene/index.ts'), 'utf8'));
    expect(Object.keys(read).sort()).toEqual([...KINDS].sort());
    for (const rgb of Object.values(read)) { expect(rgb).toHaveLength(3); for (const n of rgb) { expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(1); } }
    expect(() => readBaseColours('const OTHER = {};')).toThrow(/BASE table/);
  });

  it('turns the world\'s frame to Blender\'s without a mirror', () => {
    expect(toBlender([1, 2, 3])).toEqual([1, -3, 2]);
    const [x, y, z] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(toBlender);
    const det = x[0] * (y[1] * z[2] - y[2] * z[1]) - x[1] * (y[0] * z[2] - y[2] * z[0]) + x[2] * (y[0] * z[1] - y[1] * z[0]);
    expect(det).toBe(1);
  });

  it('writes the mesh as arrays of the right lengths, every UV inside its chart\'s rectangle', () => {
    const { charts } = sceneCharts({ pieces: [piece('plank', { scale: [2, 0.1, 0.4] }), piece('log', { position: [0, 2, 0], scale: [3, 0.5, 0.5] }), piece('leaves', { position: [0, 6, 0], scale: [2, 2, 2] })] }, shapes, colours);
    const atlas = packAtlas(charts, 128);
    const arrays = meshArrays(charts, atlas);
    const totals = chartTotals(charts);
    expect(arrays.points).toBe(totals.points);
    expect(arrays.triangles).toBe(totals.triangles);
    expect(arrays.co).toHaveLength(totals.points * 3);
    expect(arrays.uv).toHaveLength(totals.points * 2);
    expect(arrays.tri).toHaveLength(totals.triangles * 3);
    expect(Math.max(...arrays.tri)).toBe(totals.points - 1);
    let p = 0;
    charts.forEach((c, n) => {
      const r = atlas.rects[n];
      for (let k = 0; k < c.points.length; k += 1, p += 1) {
        const u = arrays.uv[p * 2] * 128; const v = (1 - arrays.uv[p * 2 + 1]) * 128;
        expect(u).toBeGreaterThanOrEqual(r.x - 1e-3); expect(u).toBeLessThanOrEqual(r.x + r.w + 1e-3);
        expect(v).toBeGreaterThanOrEqual(r.y - 1e-3); expect(v).toBeLessThanOrEqual(r.y + r.h + 1e-3);
      }
    });
  });

  it('names a run by its settings', () => {
    expect(runName({ size: 1024, samples: 64, threads: 4, denoise: false, mark: null })).toBe('1024-64s-4t');
    expect(runName({ size: 2048, samples: 256, threads: 1, denoise: true, mark: 'again' })).toBe('2048-256s-1t-dn-again');
  });

  it('builds a tube and a box that close on themselves', () => {
    const t = tubeShape((u) => [0, u, 0], () => 0.5, 4, 8, [1, 0, 0]).charts[0];
    expect(t.points).toHaveLength(5 * 9);
    expect(t.triangles).toHaveLength(4 * 8 * 2);
    const b = boxShape([-1, -1, -1], [1, 1, 1]);
    expect(b.charts.reduce((a, c) => a + c.triangles.length, 0)).toBe(12);
  });
});
