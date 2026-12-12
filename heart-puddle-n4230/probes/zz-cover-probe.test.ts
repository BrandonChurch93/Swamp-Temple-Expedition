// Scratch probe (never committed): how much of the puddle's sheet lies under the made stone of the heart, seen from
// straight above. A lattice of 1 cm over the sheet's rectangle; at each point the highest top of any triangle of any
// made file of the heart over it; the point is open water where no top stands over the sheet's height.
import { readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { it } from 'vitest';
import { makeState } from '../../src/walk/state.ts';
import { builtSheetsOf, drawn, ROOT, SEED, world } from './checks.ts';
import { readGlb, trianglesOf } from './glb.ts';
const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.glb') ? [p] : []; });
it('probe', () => {
  const list = drawn('heart', makeState(world, SEED, 'heart'));
  const [sheet] = builtSheetsOf(list).filter((t) => t.part === 'heart.puddle-in-front-of-the-altar');
  const rim = sheet.shape.outline.map(([x, z]) => [x + sheet.pose.p[0], z + sheet.pose.p[2]]);
  const out: string[] = [];
  for (const which of ['the rectangle of the stand-in sheet (before)', 'the outline the branch hands in (after)']) {
  const rx = rim.map((p) => p[0]); const rz = rim.map((p) => p[1]);
  const ring = which.startsWith('the rectangle') ? [[Math.min(...rx), Math.min(...rz)], [Math.max(...rx), Math.min(...rz)], [Math.max(...rx), Math.max(...rz)], [Math.min(...rx), Math.max(...rz)]] : rim;
  const y = sheet.pose.p[1];
  const xs = ring.map((p) => p[0]); const zs = ring.map((p) => p[1]);
  const box = { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
  const inside = (x: number, z: number) => ring.reduce((odd, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return az > z !== bz > z && x < ax + ((z - az) * (bx - ax)) / (bz - az) ? !odd : odd; }, false);
  // The models the heart draws, by their files.
  const files = [...new Set((list as unknown as { is: string; file?: string }[]).filter((t) => t.is === 'model' && t.file).map((t) => t.file as string))];
  const near: { file: string; tris: number[] }[] = [];
  for (const file of files) {
    const path = resolve(ROOT, file.replace(/^\//, ''));
    let tris: Float32Array;
    try { tris = trianglesOf(readGlb(path)); } catch (e) { out.push(`could not read ${file} at ${path}: ${(e as Error).message.slice(0, 80)}`); continue; }
    const kept: number[] = [];
    for (let i = 0; i + 8 < tris.length; i += 9) {
      const tx = [tris[i], tris[i + 3], tris[i + 6]]; const tz = [tris[i + 2], tris[i + 5], tris[i + 8]];
      if (Math.max(...tx) < box.x0 || Math.min(...tx) > box.x1 || Math.max(...tz) < box.z0 || Math.min(...tz) > box.z1) continue;
      // What hangs over the eye (the crown, the boughs) hides no water from it: only what lies wholly under y -0.5 is counted.
      if (Math.min(tris[i + 1], tris[i + 4], tris[i + 7]) > -0.5) continue;
      for (let k = 0; k < 9; k += 1) kept.push(tris[i + k]);
    }
    if (kept.length) near.push({ file, tris: kept });
  }
  out.push(which);
  out.push(`sheet y ${y}; box x ${box.x0.toFixed(3)}..${box.x1.toFixed(3)} z ${box.z0.toFixed(3)}..${box.z1.toFixed(3)}; ${ring.length} points; files of the heart drawn: ${files.length}; with triangles over the box: ${near.map((n) => `${n.file} (${n.tris.length / 9})`).join(', ')}`);
  const step = 0.01;
  let [inRing, open, covered] = [0, 0, 0];
  const by: Record<string, number> = {};
  const tops: number[] = [];
  for (let x = box.x0 + step / 2; x < box.x1; x += step) for (let z = box.z0 + step / 2; z < box.z1; z += step) {
    if (!inside(x, z)) continue;
    inRing += 1;
    let top = -Infinity; let who = '';
    for (const n of near) for (let i = 0; i < n.tris.length; i += 9) {
      const t = n.tris;
      const [ax, ay, az, bx, by2, bz, cx, cy, cz] = [t[i], t[i + 1], t[i + 2], t[i + 3], t[i + 4], t[i + 5], t[i + 6], t[i + 7], t[i + 8]];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-12) continue;
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d; const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; const w = 1 - u - v;
      if (u < 0 || v < 0 || w < 0) continue;
      const h = u * ay + v * by2 + w * cy;
      if (h > top) { top = h; who = n.file; }
    }
    tops.push(top);
    if (top > y) { covered += 1; by[who] = (by[who] ?? 0) + 1; } else open += 1;
  }
  const a = step * step;
  out.push(`points in the outline ${inRing} (${(inRing * a).toFixed(4)} m2); open water ${open} (${(open * a).toFixed(4)} m2, ${((100 * open) / inRing).toFixed(1)} percent); under stone ${covered} (${(covered * a).toFixed(4)} m2)`);
  out.push(`under which file: ${Object.entries(by).map(([f, n]) => `${f} ${(n * a).toFixed(4)} m2`).join('; ')}`);
  const fin = tops.filter((t) => Number.isFinite(t)).sort((p, q) => p - q);
  out.push(`highest top over the sheet: least ${fin[0]?.toFixed(3)}, middle ${fin[Math.floor(fin.length / 2)]?.toFixed(3)}, most ${fin[fin.length - 1]?.toFixed(3)}; points with no made top under them ${tops.length - fin.length}`);
  }
  console.log(`PROBE\n${out.join('\n')}\nPROBE END`);
});
