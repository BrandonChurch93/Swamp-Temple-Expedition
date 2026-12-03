// What the light bake needs beside the mesh and the atlas: where Blender is, the engine's own seeded
// stream and base colours (read from src/, never copied), the mesh as arrays for Blender, and the
// record. Run by bake.mjs. Nothing here ships.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { atlasUv } from './atlas.mjs';
import { toBlender } from './scene-mesh.mjs';

export const BAKE_DIR = 'out/work/bake';
export const PIECES_FILE = 'out/work/testscene/pieces.json';
export const CODE_DIR = 'pipeline/blender/look';

/** Blender for this repo: the one named by SWAMP_BLENDER, else the newest under .tools/, else the one on the path. Null when none is there. */
export function findBlender(root, env = process.env) {
  const tried = [];
  if (env.SWAMP_BLENDER) tried.push(env.SWAMP_BLENDER);
  const tools = join(root, '.tools');
  if (existsSync(tools)) for (const name of readdirSync(tools).filter((n) => /^blender-/.test(n)).sort().reverse()) tried.push(join(tools, name, 'blender'));
  tried.push('blender');
  for (const bin of tried) {
    try {
      const said = execFileSync(bin, ['-b', '--version'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      const version = (said.match(/^Blender (\S+)/m) || [])[1] || null;
      if (version) return { bin, version, line: said.split('\n')[0].trim() };
    } catch { /* not there: try the next */ }
  }
  return null;
}

/** The engine's seeded stream, from src/core/random.ts as it stands: its types are taken off and it is loaded. */
export async function loadStreamClass(root) {
  const source = join(root, 'src/core/random.ts');
  const { transformWithOxc } = await import('vite');
  const { code } = await transformWithOxc(readFileSync(source, 'utf8'), source, { lang: 'ts' });
  const file = join(root, BAKE_DIR, 'engine', 'random.mjs');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, code);
  const loaded = await import(`${pathToFileURL(file).href}?sha=${sha256(code)}`);
  if (typeof loaded.Stream !== 'function') throw new Error('src/core/random.ts no longer exports Stream.');
  return loaded.Stream;
}

/** The base colour of each kind of piece, read from the BASE table of src/testscene/index.ts. */
export function readBaseColours(text) {
  const out = {};
  const table = (text.match(/const BASE[^=]*=\s*\{([\s\S]*?)\n\};/) || [])[1];
  if (!table) throw new Error('The BASE table of src/testscene/index.ts was not found.');
  for (const m of table.matchAll(/^\s*(\w+):\s*\{\s*color:\s*\[([^\]]+)\]/gm)) out[m[1]] = m[2].split(',').map(Number);
  return out;
}

export function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

/** The files a bake is made by. A change in one of them makes every earlier run stale. */
export const BAKE_CODE = ['atlas.mjs', 'bake-lib.mjs', 'bake.mjs', 'bake_sun.py', 'scene-mesh.mjs'];

/** One sha256 over the named files of a folder, by name and bytes, in the order of their names. */
export function hashFiles(root, dir, names = BAKE_CODE) {
  const hash = createHash('sha256');
  for (const name of [...names].sort()) { hash.update(name); hash.update('\0'); hash.update(readFileSync(join(root, dir, name))); hash.update('\0'); }
  return { dir, files: [...names].sort(), sha256: hash.digest('hex') };
}

/** The charts as arrays Blender reads: points in Blender's frame, triangles, the atlas UV of each point, its albedo, and which triangles are smooth. */
export function meshArrays(charts, atlas) {
  const points = charts.reduce((a, c) => a + c.points.length, 0);
  const triangles = charts.reduce((a, c) => a + c.triangles.length, 0);
  const co = new Float32Array(points * 3); const uv = new Float32Array(points * 2); const albedo = new Float32Array(points * 3);
  const tri = new Uint32Array(triangles * 3); const smooth = new Uint8Array(triangles);
  let p = 0; let t = 0;
  charts.forEach((chart, n) => {
    const first = p;
    chart.points.forEach((point, k) => {
      co.set(toBlender(point), p * 3);
      uv.set(atlasUv(atlas.rects[n], chart.uv[k], atlas.size, chart.leaf), p * 2);
      albedo.set(chart.albedo, p * 3);
      p += 1;
    });
    for (const tr of chart.triangles) { tri.set([first + tr[0], first + tr[1], first + tr[2]], t * 3); smooth[t] = chart.smooth ? 1 : 0; t += 1; }
  });
  return { co, uv, albedo, tri, smooth, points, triangles };
}

export function writeArrays(dir, arrays) {
  mkdirSync(dir, { recursive: true });
  const out = {};
  for (const [name, file] of [['co', 'co.f32'], ['uv', 'uv.f32'], ['albedo', 'albedo.f32'], ['tri', 'tri.u32'], ['smooth', 'smooth.u8']]) {
    const bytes = Buffer.from(arrays[name].buffer, arrays[name].byteOffset, arrays[name].byteLength);
    writeFileSync(join(dir, file), bytes);
    out[file] = { bytes: bytes.length, sha256: sha256(bytes) };
  }
  return out;
}

/** The name of a run from its settings: "1024-64s-4t", with "-dn" when denoised and a mark for a repeat. */
export function runName({ size, samples, threads, denoise, mark }) {
  return `${size}-${samples}s-${threads}t${denoise ? '-dn' : ''}${mark ? `-${mark}` : ''}`;
}
