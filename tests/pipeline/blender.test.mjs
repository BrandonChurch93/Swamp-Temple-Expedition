// The light bake itself, in Blender with no window. It runs only where Blender is there (SWAMP_BLENDER,
// .tools/blender-*/ or the path); elsewhere it is skipped and says so. A few plain pieces in the open,
// small enough to bake in a second: what a face holds is known by arithmetic, so the sun's direction,
// the scale of the light, the shadow and the second UV set are each checked by a number. The baked
// image is read by code inside Blender and never opened.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import { ROOT, readConfig } from '../../tools/lib/config.mjs';
import { ownerMap, packAtlas } from '../../pipeline/blender/look/atlas.mjs';
import { findBlender, meshArrays, writeArrays } from '../../pipeline/blender/look/bake-lib.mjs';
import { chartTotals, sceneCharts, toBlender, unitShapes } from '../../pipeline/blender/look/scene-mesh.mjs';

const blender = findBlender(ROOT);
const config = readConfig();
const WORK = join(ROOT, 'out/work/tests/pipeline-bake');
const SUN = [0.33, 0.259, -0.908];
const shapes = unitShapes(new Stream(config.seed, 'testscene.leafshape'));
const grey = { plank: [0.5, 0.5, 0.5], beam: [0.5, 0.5, 0.5] };
const piece = (kind, position, scale) => ({ kind, index: 0, position, rotation: [0, 0, 0], scale, tint: [1, 1, 1] });

function bake(name, pieces, { size = 64, samples = 16, threads = 2 } = {}) {
  const { charts } = sceneCharts({ pieces }, shapes, grey);
  const atlas = packAtlas(charts, size);
  const dir = join(WORK, name);
  mkdirSync(dir, { recursive: true });
  writeArrays(join(dir, 'mesh'), meshArrays(charts, atlas));
  const kinds = Object.keys(chartTotals(charts).byKind).sort();
  writeFileSync(join(dir, 'mesh', 'owner.u8'), ownerMap(charts, atlas, kinds));
  const job = { name, size, samples, threads, denoise: false, seed: config.seed, margin: 0, meshDir: join(dir, 'mesh'), outDir: dir, kinds, sun: { directionTo: toBlender(SUN), strength: 1, angleDegrees: 0.526 }, water: { centre: [0, 0], z: -1.2, size: 640 }, exrCodecs: ['ZIP'], others: [] };
  writeFileSync(join(dir, 'job.json'), JSON.stringify(job));
  const ran = spawnSync(blender.bin, ['-b', '--factory-startup', '-noaudio', '--python-exit-code', '1', '--python', join(ROOT, 'pipeline/blender/look/bake_sun.py'), '--', join(dir, 'job.json')], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (ran.status !== 0) throw new Error(`Blender ended ${ran.status}: ${`${ran.stdout}${ran.stderr}`.trim().split('\n').slice(-8).join('\n')}`);
  return { result: JSON.parse(readFileSync(join(dir, 'result.json'), 'utf8')), charts, atlas };
}

describe.skipIf(!blender)('the bake of the sun in Blender (runs only where Blender is there)', () => {
  afterAll(() => rmSync(WORK, { recursive: true, force: true }));
  const plank = piece('plank', [0, 1, 0], [2, 0.1, 0.4]);

  it('lights a plank in the open as arithmetic says: the sun\'s direction, the scale, and every texel of its charts', () => {
    const { result, charts, atlas } = bake('open', [plank]);
    const s = result.stats;
    expect(s.written).toBe(atlas.covered.all);
    expect(s.writtenOutsideAChart).toBe(0);
    expect(s.inAChartNotWritten).toBe(0);
    expect(s.notFinite).toBe(0);
    // The face square to -z looks most nearly at the sun: it holds the cosine over pi. Nothing bounces: a plank alone over black water.
    const length = Math.hypot(...SUN);
    expect(s.max).toBeGreaterThan((0.908 / length / Math.PI) * 0.99);
    expect(s.max).toBeLessThan((0.908 / length / Math.PI) * 1.01);
    // Three faces look towards the sun and three away: the lit texels are those of the three.
    const towards = charts.map((c, n) => ({ c, r: atlas.rects[n] })).filter(({ c }) => {
      const [a, b, d] = c.triangles[0].map((i) => c.points[i]);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      return n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2] > 0;
    });
    expect(towards).toHaveLength(3);
    expect(s.lit).toBe(towards.reduce((a, { r }) => a + r.w * r.h, 0));
    expect(result.files[0].made).toBe(true);
    expect(result.settings.device).toBe('CPU');
    expect(result.settings.adaptive).toBe(false);
  });

  it('leaves the plank dark behind a slab that stands between it and the sun', () => {
    const slab = piece('beam', [0 + 3 * SUN[0], 1 + 3 * SUN[1], 0 + 3 * SUN[2]], [5, 5, 0.2]);
    const { result } = bake('shaded', [plank, slab]);
    expect(result.byKind.plank.lit).toBe(0);
    expect(result.byKind.beam.lit).toBeGreaterThan(0);
  });

  it('bakes the same numbers twice', () => {
    const a = bake('twice-a', [plank]).result.stats;
    const b = bake('twice-b', [plank]).result.stats;
    expect(b.rgbSha256).toBe(a.rgbSha256);
  });
});

describe.skipIf(Boolean(blender))('the bake of the sun in Blender', () => {
  it('is skipped here: Blender is not on this machine', () => { expect(blender).toBeNull(); });
});
