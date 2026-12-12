// The weathering of the boardwalk's plank files (pipeline/blender/boardwalk/weather_planks.py, a step on the laid
// files): each file the step's numbers name carries a tone a point, board by board unlike, inside the step's own
// bounds; wears the planks' own colour sheet by its own row of the table; and that sheet is wood alone, no moss.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { readGlb } from '../../../tests/scenes/glb.ts';
import { modelsFolder, type ModelTable } from './models.ts';
import { UNIT } from './system.ts';

interface Numbers {
  take: number; endsMaterial: string;
  files: { file: string; finer: number; wear?: boolean }[];
  tone: { least: number; most: number };
  sheet: { file: string; from: string; materials: string[] };
}
type Rows = Record<string, Record<string, { colour?: string; normal?: string; height?: string }>>;

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; units: Record<string, { build: { models: string } }> }>('config/showcase.json');
const tablePath = config.units[UNIT].build.models;
const folder = modelsFolder(tablePath);
const table = json<ModelTable & { mapsByFile?: Rows }>(tablePath);
const numbers = json<Numbers>('pipeline/blender/boardwalk/weather_planks.json');

/** The tones of one file, a number a point, primitive by primitive; a primitive without the attribute throws by the test's own word. */
function tonesOf(file: string): number[][] {
  const glb = readGlb(resolve(ROOT, folder, file));
  const out: number[][] = [];
  for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
    const index = prim.attributes._TONE;
    expect(index, `${file}: a shape without _TONE`).toBeDefined();
    const acc = glb.json.accessors[index]; const view = glb.json.bufferViews[acc.bufferView];
    expect(acc.type, file).toBe('SCALAR');
    expect(acc.componentType, file).toBe(5126);
    expect(acc.count, file).toBe(glb.json.accessors[prim.attributes.POSITION].count);
    const p0 = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0); const stride = view.byteStride || 4;
    out.push(Array.from({ length: acc.count }, (_, i) => glb.bin.readFloatLE(p0 + i * stride)));
  }
  return out;
}

describe('the weathering of the boardwalk\'s planks', () => {
  it('names files of the unit\'s own table, each of the planks\' two surfaces', () => {
    expect(numbers.files.length).toBeGreaterThan(0);
    for (const row of numbers.files) {
      const part = table.parts.filter((p) => p.file === row.file);
      expect(part.length, row.file).toBe(1);
      expect([...part[0].materials].sort(), row.file).toEqual([...numbers.sheet.materials].sort());
    }
  });

  it('lays a tone on every point of each file, inside the step\'s bounds, and no file in one tone', () => {
    for (const row of numbers.files) {
      const tones = tonesOf(row.file).flat();
      expect(tones.length, row.file).toBeGreaterThan(0);
      let least = Infinity; let most = -Infinity; let sum = 0;
      for (const t of tones) { expect(Number.isFinite(t), row.file).toBe(true); least = Math.min(least, t); most = Math.max(most, t); sum += t; }
      expect(least, row.file).toBeGreaterThanOrEqual(numbers.tone.least - 1e-6);
      expect(most, row.file).toBeLessThanOrEqual(numbers.tone.most + 1e-6);
      // Weathered, not one flat coat: the darkest point has under two thirds of the light of the lightest.
      expect(least / most, `${row.file}: darkest over lightest`).toBeLessThan(2 / 3);
      // And not dark all over: the mean stays over half, so that the wood's own colour still shows.
      expect(sum / tones.length, `${row.file}: mean tone`).toBeGreaterThan(0.5);
    }
  });

  it('dresses each file in the planks\' own colour sheet by a row of its own, with the relief the unit names', () => {
    const sheet = resolve(ROOT, folder, numbers.sheet.file);
    expect(existsSync(sheet), numbers.sheet.file).toBe(true);
    expect(statSync(sheet).size, numbers.sheet.file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
    for (const row of numbers.files) {
      const rows = table.mapsByFile?.[row.file];
      expect(rows, row.file).toBeDefined();
      for (const material of numbers.sheet.materials) {
        expect(rows?.[material]?.colour, `${row.file}: ${material}`).toBe(numbers.sheet.file);
        expect(rows?.[material]?.normal, `${row.file}: ${material}`).toBe(table.maps[material].normal);
        expect(rows?.[material]?.height, `${row.file}: ${material}`).toBe(table.maps[material].height);
      }
    }
    // No file the step does not name wears the sheet: the dock's wood and every other unit's keep their own.
    const named = new Set(numbers.files.map((row) => row.file));
    for (const [file, rows] of Object.entries(table.mapsByFile ?? {})) {
      if (named.has(file)) continue;
      for (const [material, entry] of Object.entries(rows)) expect(entry.colour, `${file}: ${material}`).not.toBe(numbers.sheet.file);
    }
    for (const [material, entry] of Object.entries(table.maps)) expect(entry.colour, material).not.toBe(numbers.sheet.file);
  });
});

// The weathering of the boardwalk's hanging vines (pipeline/blender/boardwalk/weather_vines.py, a step on the laid
// file): the file the step's numbers name is one shape in the surface the numbers say it wears, bark and not the
// yellow of the door's vines; carries a tone a point inside the step's own bounds, vine by vine unlike; carries
// moss in places and not all over; and wears sheets that lie in the unit's folder already.
interface VineNumbers {
  take: number; file: string; material: string; wears: string;
  sheets: { colour: string; normal: string; height: string };
  tone: { clamp: [number, number] };
}
const vines = json<VineNumbers>('pipeline/blender/boardwalk/weather_vines.json');

describe('the weathering of the boardwalk\'s hanging vines', () => {
  const glb = readGlb(resolve(ROOT, folder, vines.file));

  it('writes one shape in the surface the numbers say it wears, marked with the step\'s take, as the table\'s row has it', () => {
    const part = table.parts.filter((p) => p.file === vines.file);
    expect(part.length, vines.file).toBe(1);
    expect(part[0].materials, vines.file).toEqual([vines.wears]);
    expect((glb.json.materials ?? []).map((m) => m.name), vines.file).toEqual([vines.wears]);
    expect(vines.wears).not.toBe(vines.material);
    expect((glb.json as unknown as { asset: { extras?: { weatherVines?: number } } }).asset.extras?.weatherVines, vines.file).toBe(vines.take);
    let triangles = 0;
    for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
      expect(prim.indices, vines.file).toBeDefined();
      triangles += glb.json.accessors[prim.indices ?? 0].count / 3;
    }
    expect(triangles, vines.file).toBe(part[0].triangles);
    expect(statSync(resolve(ROOT, folder, vines.file)).size, vines.file).toBe(part[0].bytes);
  });

  it('lays a tone on every point inside the step\'s bounds, the vines unlike one another', () => {
    const tones = tonesOf(vines.file).flat();
    expect(tones.length).toBeGreaterThan(0);
    let least = Infinity; let most = -Infinity;
    for (const t of tones) { expect(Number.isFinite(t)).toBe(true); least = Math.min(least, t); most = Math.max(most, t); }
    expect(least).toBeGreaterThanOrEqual(vines.tone.clamp[0] - 1e-6);
    expect(most).toBeLessThanOrEqual(vines.tone.clamp[1] + 1e-6);
    expect(least / most, 'darkest over lightest').toBeLessThan(2 / 3);
  });

  it('carries moss in places and not all over: some points bare, some mossy, by the red of the masks', () => {
    let bare = 0; let mossy = 0; let all = 0;
    for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
      const index = prim.attributes.COLOR_0;
      expect(index, 'a shape without masks').toBeDefined();
      const acc = glb.json.accessors[index]; const view = glb.json.bufferViews[acc.bufferView];
      const parts = acc.type === 'VEC4' ? 4 : 3;
      const size = acc.componentType === 5126 ? 4 : acc.componentType === 5123 ? 2 : 1;
      const p0 = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0); const stride = view.byteStride || size * parts;
      for (let i = 0; i < acc.count; i += 1) {
        const at = p0 + i * stride;
        const red = size === 4 ? glb.bin.readFloatLE(at) : size === 2 ? glb.bin.readUInt16LE(at) / 65535 : glb.bin.readUInt8(at) / 255;
        all += 1; if (red < 0.1) bare += 1; if (red > 0.5) mossy += 1;
      }
    }
    expect(all).toBeGreaterThan(0);
    expect(bare / all, 'bare points').toBeGreaterThan(0.2);
    expect(mossy / all, 'mossy points').toBeGreaterThan(0.02);
    expect(mossy / all, 'mossy points').toBeLessThan(0.6);
  });

  it('wears sheets of the unit\'s own folder by a row of its own, and adds no sheet', () => {
    const rows = table.mapsByFile?.[vines.file];
    expect(rows, vines.file).toBeDefined();
    expect(Object.keys(rows ?? {}), vines.file).toEqual([vines.wears]);
    expect(rows?.[vines.wears], vines.file).toEqual(vines.sheets);
    for (const sheet of Object.values(vines.sheets)) expect(existsSync(resolve(ROOT, folder, sheet)), sheet).toBe(true);
    expect(vines.sheets.normal).toBe(table.maps[vines.wears].normal);
    expect(vines.sheets.height).toBe(table.maps[vines.wears].height);
  });
});

// The same step on files where the vines are one shape among a trunk's others (the numbers' `among`; the deputy's
// note n4637): the vines there wear the bark of their own trunk, by the trunk's own surface in the file, and the
// file's row in the table that holds it says what the file has.
interface AmongNumbers { among?: { file: string; table: string }[] }
const among = json<AmongNumbers>('pipeline/blender/boardwalk/weather_vines.json').among ?? [];

describe('the weathering of the vines on the trunks the step names', () => {
  it('names files of a table of the unit\'s folder, each once', () => {
    expect(among.length).toBeGreaterThan(0);
    expect(new Set(among.map((row) => row.file)).size).toBe(among.length);
    for (const row of among) {
      const other = json<ModelTable>(folder, row.table);
      expect(other.parts.filter((p) => p.file === row.file).length, row.file).toBe(1);
    }
  });

  it('leaves no shape in the vines\' old surface: the vines are one shape more in the trunk\'s bark, toned, and the row agrees', () => {
    for (const row of among) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      const names = (glb.json.materials ?? []).map((m) => m.name);
      expect(names, row.file).not.toContain(vines.material);
      expect(names.filter((n) => n === vines.wears).length, row.file).toBe(1);
      const bark = names.indexOf(vines.wears);
      const inBark = glb.json.meshes.flatMap((mesh) => mesh.primitives).filter((prim) => prim.material === bark);
      expect(inBark.length, `${row.file}: the trunk and its vines`).toBe(2);
      expect(inBark.filter((prim) => prim.attributes._TONE !== undefined).length, `${row.file}: the toned shape`).toBe(1);
      expect((glb.json as unknown as { asset: { extras?: { weatherVines?: number } } }).asset.extras?.weatherVines, row.file).toBe(vines.take);
      const part = json<ModelTable>(folder, row.table).parts.filter((p) => p.file === row.file)[0];
      expect([...part.materials].sort(), row.file).toEqual([...new Set(names)].sort());
      let triangles = 0;
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) triangles += glb.json.accessors[prim.indices ?? 0].count / 3;
      expect(triangles, row.file).toBe(part.triangles);
      expect(statSync(resolve(ROOT, folder, row.file)).size, row.file).toBe(part.bytes);
    }
  });
});
