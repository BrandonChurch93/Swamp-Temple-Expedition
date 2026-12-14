// The cut ends of the cut curtain's thick strands (pipeline/blender/boardwalk/splinter_ends.py, a step on the laid
// file): the three tests of the step, word for word as they stand at the end of src/scenes/boardwalk/weather.test.ts
// on the line agent/boardwalk-quality (commit 73e9b548), in a file of their own for a trial line cut from main, which
// has no weather.test.ts; the two readers they use (numbersOf, pointsOfShape) are that file's, as written there.
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { readGlb } from '../../../tests/scenes/glb.ts';
import { modelsFolder, type ModelTable } from './models.ts';
import { UNIT } from './system.ts';

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ units: Record<string, { build: { models: string } }> }>('config/showcase.json');
const tablePath = config.units[UNIT].build.models;
const folder = modelsFolder(tablePath);
const table = json<ModelTable>(tablePath);

/** One attribute of a file, a list of numbers a point for each shape that has it (a normalized whole number is read as its share); a shape without it gives null. */
function numbersOf(file: string, name: string): (number[][] | null)[] {
  const glb = readGlb(resolve(ROOT, folder, file));
  const out: (number[][] | null)[] = [];
  for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
    const index = (prim.attributes as Record<string, number | undefined>)[name];
    if (index === undefined) { out.push(null); continue; }
    const acc = glb.json.accessors[index]; const view = glb.json.bufferViews[acc.bufferView];
    const width = ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 } as Record<string, number>)[acc.type];
    const size = acc.componentType === 5126 ? 4 : acc.componentType === 5123 ? 2 : 1;
    const p0 = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0); const stride = view.byteStride || width * size;
    expect(acc.count, `${file}: ${name}`).toBe(glb.json.accessors[prim.attributes.POSITION].count);
    const read = (at: number): number => (acc.componentType === 5126 ? glb.bin.readFloatLE(at) : acc.componentType === 5123 ? glb.bin.readUInt16LE(at) / 65535 : glb.bin.readUInt8(at) / 255);
    out.push(Array.from({ length: acc.count }, (_, i) => Array.from({ length: width }, (_, k) => read(p0 + i * stride + k * size))));
  }
  return out;
}

interface EndNumbers {
  take: number; file: string; material: string; bark: string; leave: string[]; cap: { leastM: number; barkNear: number };
  cup: { aroundLeast: number; rows: number[]; deepOfR: [number, number]; toneRim: number; toneDeep: number; toneStreak: number; openDeep: number };
  collar: { leastM: number; stations: number[]; tone: [number, number]; toneDark: [number, number]; toneWithin: [number, number]; toneFoot: number; toneTip: number };
}
const ends = json<EndNumbers>('pipeline/blender/boardwalk/splinter_ends.json');

interface CutEnd { shape: string; middle: number[]; bottom: number[]; radius: number; columns: number; places: number[][]; normals: number[][]; tones: number[]; fibres: { places: number[][]; tones: number[] }[] }

/**
 * The hollowed ends of the cut file, read from the file alone. A shape the step drew anew holds, in order, the pieces
 * it carried, then for each end its hollow (row after row from the rim to the deepest place, the last row at the
 * numbers' openDeep by the look's open mask) and after it the fibres of that end, stations of three corners each.
 */
function cutEndsOf(): { ends: CutEnd[]; shapes: string[]; chipsToned: number; othersToned: number } {
  const glb = readGlb(resolve(ROOT, folder, ends.file));
  const places = numbersOf(ends.file, 'POSITION');
  const normals = numbersOf(ends.file, 'NORMAL');
  const masks = numbersOf(ends.file, 'COLOR_0');
  const tones = numbersOf(ends.file, '_TONE');
  const names: string[] = [];
  const surfaces: string[] = [];
  const first: number[] = [];
  let nth = 0;
  for (const mesh of glb.json.meshes) { first.push(nth); for (const prim of mesh.primitives) { surfaces.push((glb.json.materials ?? [])[prim.material ?? -1]?.name ?? ''); nth += 1; } }
  for (const node of glb.json.nodes ?? []) if (node.mesh !== undefined) names[first[node.mesh]] = node.name ?? '';
  const out: CutEnd[] = [];
  const shapes: string[] = [];
  let chipsToned = 0; let othersToned = 0;
  const rows = ends.cup.rows.length; const corners = ends.collar.stations.length * 3;
  for (let s = 0; s < surfaces.length; s += 1) {
    const tone = tones[s];
    if (tone === null) continue;
    if (surfaces[s] !== ends.material) { othersToned += 1; continue; }
    if (ends.leave.some((word) => (names[s] ?? '').startsWith(word))) { chipsToned += 1; continue; }
    shapes.push(names[s]);
    const p = places[s] as number[][]; const n = normals[s] as number[][]; const m = masks[s] as number[][];
    // The look's open mask is written in sixteen bits: the deepest place is the numbers' openDeep to within one step of that.
    const isDeep = (i: number): boolean => Math.abs(m[i][2] - ends.cup.openDeep) < 1 / 65535;
    // The runs of points at the deepest place: each the last row of one hollow.
    const runs: [number, number][] = [];
    for (let i = 0; i < p.length; i += 1) if (isDeep(i)) { const from = i; while (i + 1 < p.length && isDeep(i + 1)) i += 1; runs.push([from, i + 1]); }
    runs.forEach(([from, to], k) => {
      const columns = to - from; const start = to - rows * columns;
      const until = k + 1 < runs.length ? runs[k + 1][1] - rows * (runs[k + 1][1] - runs[k + 1][0]) : p.length;
      const rim = p.slice(start, start + columns - 1);
      const middle = [0, 1, 2].map((c) => rim.reduce((sum, q) => sum + q[c], 0) / rim.length);
      const radius = rim.reduce((sum, q) => sum + Math.hypot(q[0] - middle[0], q[1] - middle[1], q[2] - middle[2]), 0) / rim.length;
      const fibres: CutEnd['fibres'] = [];
      for (let i = to; i + corners <= until; i += corners) fibres.push({ places: p.slice(i, i + corners), tones: tone.slice(i, i + corners).map((t) => t[0]) });
      expect((until - to) % corners, `${names[s]}: the points after a hollow are whole fibres`).toBe(0);
      out.push({ shape: names[s], middle, bottom: p[to - 1], radius, columns, places: p.slice(start, to), normals: n.slice(start, to), tones: tone.slice(start, to).map((t) => t[0]), fibres });
    });
  }
  return { ends: out, shapes, chipsToned, othersToned };
}

describe('the cut ends of the thick strands, hollowed and torn at the rim', () => {
  const glb = readGlb(resolve(ROOT, folder, ends.file));
  const read = cutEndsOf();
  const away = (a: number[], b: number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  it('is the cut file of the unit\'s table, marked with the step\'s take, every node it had and the chips as they were laid, as the table\'s row has it', () => {
    const part = table.parts.filter((p) => p.file === ends.file);
    expect(part.length, ends.file).toBe(1);
    expect((glb.json as unknown as { asset: { extras?: { splinterEnds?: number } } }).asset.extras?.splinterEnds, ends.file).toBe(ends.take);
    // MEASURED on the laid file and on the written one: 395 nodes and 266 shapes in both; 32 shapes of bare wood drawn anew.
    expect((glb.json.nodes ?? []).length, ends.file).toBe(395);
    expect(glb.json.meshes.length, ends.file).toBe(266);
    expect(read.shapes.length, ends.file).toBe(32);
    expect(new Set(read.shapes).size, ends.file).toBe(read.shapes.length);
    for (const name of read.shapes) expect(name.endsWith(`:${ends.material}`), name).toBe(true);
    // The step tones the ends it draws and nothing else: no chip and no shape of another surface carries a tone.
    expect(read.chipsToned, ends.file).toBe(0);
    expect(read.othersToned, ends.file).toBe(0);
    let triangles = 0;
    for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) triangles += glb.json.accessors[prim.indices ?? 0].count / 3;
    expect(triangles, ends.file).toBe(part[0].triangles);
    expect(statSync(resolve(ROOT, folder, ends.file)).size, ends.file).toBe(part[0].bytes);
  });

  it('hollows every end it draws: the wall falls from the laid rim into the strand, its faces look to the hollow\'s middle line, and it darkens row by row to the deepest place', () => {
    const rows = ends.cup.rows.length;
    // MEASURED on the written file: 37 ends hollowed in the 32 shapes; the deepest place 0.76 to 1.24 of the rim's radius under the rim's middle.
    expect(read.ends.length, ends.file).toBe(37);
    let withBark = 0;
    for (const end of read.ends) {
      const name = end.shape; const columns = end.columns;
      expect(columns - 1, name).toBeGreaterThanOrEqual(ends.cup.aroundLeast);
      // How deep: the deepest place under the rim's middle, of the rim's radius.
      const deep = away(end.bottom, end.middle);
      expect(deep / end.radius, name).toBeGreaterThanOrEqual(ends.cup.deepOfR[0] * 0.85);
      expect(deep / end.radius, name).toBeLessThanOrEqual(ends.cup.deepOfR[1] * 1.1);
      const axis = [0, 1, 2].map((c) => (end.middle[c] - end.bottom[c]) / deep);
      let inward = 0; let outward = 0; let wall = 0;
      for (let row = 0; row < rows; row += 1) for (let col = 0; col < columns; col += 1) {
        const i = row * columns + col;
        // Darker row by row down every column, from the rim's tone to the deepest place's.
        if (row > 0) expect(end.tones[i], `${name}: row ${row}`).toBeLessThan(end.tones[i - columns]);
        if (row === 0) {
          expect(end.tones[i], name).toBeGreaterThanOrEqual(ends.cup.toneRim * (1 - ends.cup.toneStreak) - 1e-6);
          expect(end.tones[i], name).toBeLessThanOrEqual(ends.cup.toneRim * (1 + ends.cup.toneStreak) + 1e-6);
        }
        if (row === rows - 1) expect(end.tones[i], name).toBeLessThanOrEqual(ends.cup.toneDeep * (1 + ends.cup.toneStreak) + 1e-6);
        if (row === 0 || row === rows - 1) continue;
        // A point of the wall: from it to the middle line, and whether its face looks that way and out of the end.
        const p = end.places[i]; const d = [0, 1, 2].map((c) => p[c] - end.bottom[c]);
        const along = d[0] * axis[0] + d[1] * axis[1] + d[2] * axis[2];
        const toLine = [0, 1, 2].map((c) => end.bottom[c] + along * axis[c] - p[c]);
        const nrm = end.normals[i];
        wall += 1;
        if (nrm[0] * toLine[0] + nrm[1] * toLine[1] + nrm[2] * toLine[2] > 0) inward += 1;
        if (nrm[0] * axis[0] + nrm[1] * axis[1] + nrm[2] * axis[2] > 0) outward += 1;
      }
      // MEASURED on the written file: the least share over the 37 ends is 0.86 looking to the middle line and 1 looking out.
      expect(inward / wall, `${name}: the wall's faces look to the middle line`).toBeGreaterThan(0.8);
      expect(outward / wall, `${name}: the wall's faces look out of the end`).toBeGreaterThan(0.8);
      // Into the strand: the strand's own bark beyond the rim's ring (the nearest of it) lies on the side of the deepest place.
      // MEASURED on the written file: the least over the 37 ends is 1.16 of the rim's radius that way.
      const bark = pointsOfShape(glb, `${name.slice(0, -ends.material.length)}${ends.bark}`).map((q) => ({ q, far: away(q, end.middle) })).filter((b) => b.far > 1.5 * end.radius);
      if (bark.length === 0) continue;
      withBark += 1;
      const near = bark.sort((a, b) => a.far - b.far).slice(0, ends.cap.barkNear);
      const side = near.reduce((sum, b) => sum - [0, 1, 2].reduce((dot, c) => dot + (b.q[c] - end.middle[c]) * axis[c], 0), 0) / near.length;
      expect(side / end.radius, `${name}: the hollow goes into the strand`).toBeGreaterThan(0.5);
    }
    expect(withBark, ends.file).toBe(read.ends.length);
  });

  it('tears the rim of the thick ends: fibres stand round the hollow, each narrowing to its tip, unlike in length and in tone, none paler than the bare wood itself', () => {
    const stations = ends.collar.stations.length;
    const least = Math.min(ends.collar.tone[0], ends.collar.toneDark[0], ends.collar.toneWithin[0]) * Math.min(ends.collar.toneFoot, ends.collar.toneTip);
    const most = Math.max(ends.collar.tone[1], ends.collar.toneDark[1], ends.collar.toneWithin[1]) * Math.max(ends.collar.toneFoot, ends.collar.toneTip);
    expect(most, 'no fibre paler than the surface\'s own colour').toBeLessThanOrEqual(1);
    const torn = read.ends.filter((end) => end.fibres.length > 0);
    // MEASURED on the written file: 14 ends wear fibres, 890 fibres in all.
    expect(torn.length, ends.file).toBe(14);
    expect(torn.reduce((sum, end) => sum + end.fibres.length, 0), ends.file).toBe(890);
    for (const end of torn) {
      const name = end.shape;
      expect(end.radius, name).toBeGreaterThanOrEqual(ends.collar.leastM * 0.95);
      const lengths: number[] = []; const each: number[] = [];
      for (const fibre of end.fibres) {
        const mid = (s: number): number[] => [0, 1, 2].map((c) => (fibre.places[s * 3][c] + fibre.places[s * 3 + 1][c]) / 2);
        const wide = (s: number): number => away(fibre.places[s * 3], fibre.places[s * 3 + 1]);
        expect(wide(stations - 1), name).toBeLessThan(wide(0) * 0.25);
        for (let s = 1; s < stations; s += 1) expect(wide(s), name).toBeLessThan(wide(s - 1));
        // Its foot at the end it belongs to: inside the rim's radius of the hollow's middle line, a little over for the rim's own unevenness.
        const foot = mid(0); const deep = away(end.bottom, end.middle);
        const axis = [0, 1, 2].map((c) => (end.middle[c] - end.bottom[c]) / deep);
        const d = [0, 1, 2].map((c) => foot[c] - end.bottom[c]);
        const along = d[0] * axis[0] + d[1] * axis[1] + d[2] * axis[2];
        expect(Math.hypot(d[0] - along * axis[0], d[1] - along * axis[1], d[2] - along * axis[2]), name).toBeLessThan(end.radius * 1.35);
        lengths.push(away(mid(stations - 1), foot));
        for (const tone of fibre.tones) {
          expect(tone, name).toBeGreaterThanOrEqual(least - 1e-6);
          expect(tone, name).toBeLessThanOrEqual(most + 1e-6);
        }
        each.push(fibre.tones[0]);
      }
      // Ragged: the longest fibre at least twice the shortest; and some of them dark as torn bark, some as the wood.
      expect(Math.max(...lengths), name).toBeGreaterThan(2 * Math.min(...lengths));
      expect(Math.max(...each), name).toBeGreaterThan(1.5 * Math.min(...each));
    }
  });
});

/** The points of one named node's own shape, as they are written (no node of this file places or turns its shapes' points apart from its strand's). */
function pointsOfShape(glb: ReturnType<typeof readGlb>, name: string): number[][] {
  const node = (glb.json.nodes ?? []).find((n) => n.name === name);
  if (node?.mesh === undefined) return [];
  const out: number[][] = [];
  for (const prim of glb.json.meshes[node.mesh].primitives) {
    const acc = glb.json.accessors[prim.attributes.POSITION]; const view = glb.json.bufferViews[acc.bufferView];
    const p0 = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0); const stride = view.byteStride || 12;
    for (let i = 0; i < acc.count; i += 1) out.push([0, 4, 8].map((o) => glb.bin.readFloatLE(p0 + i * stride + o)));
  }
  return out;
}
