// The weathering of the boardwalk's vines (pipeline/blender/boardwalk/weather_vines.py, a step on the laid files):
// the file the step's numbers name is one shape in the surface they say it wears, carries a tone a point inside the
// step's own bounds, moss in places by its masks, and wears sheets of the unit's own folder by its own row of the table.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { readGlb } from '../../../tests/scenes/glb.ts';
import { modelsFolder, type ModelTable } from './models.ts';
import { UNIT } from './system.ts';

type Rows = Record<string, Record<string, { colour?: string; normal?: string; height?: string }>>;

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; units: Record<string, { build: { models: string } }> }>('config/showcase.json');
const tablePath = config.units[UNIT].build.models;
const folder = modelsFolder(tablePath);
const table = json<ModelTable & { mapsByFile?: Rows }>(tablePath);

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

// The numbers a single vine may have of its own (`each`, by the vine's number in the laid order) and the bounds of
// the tone of the stems on the trunks (`amongStem`): added with the step's take 2 (the lead's ruling of 3:32 PM MT,
// Dec 12, 2026: the right vine's band, the roots that climb the right trunk).
interface OwnNumbers {
  each?: Record<string, Record<string, unknown>>;
  amongStem: { tone: [number, number]; clamp?: [number, number] };
  tone: { own: [number, number]; clamp: [number, number] };
}
const own = json<OwnNumbers>('pipeline/blender/boardwalk/weather_vines.json');

describe('the numbers one vine has of its own, and the tone of the stems on the trunks', () => {
  it('gives a vine of its own only names the file\'s numbers have, by a whole number of the laid order', () => {
    const all = own as unknown as Record<string, unknown>;
    for (const [nth, row] of Object.entries(own.each ?? {})) {
      expect(Number.isInteger(Number(nth)) && Number(nth) >= 0, nth).toBe(true);
      for (const [name, value] of Object.entries(row)) {
        if (name === 'note') continue;
        expect(all[name], `${nth}: ${name}`).toBeDefined();
        if (typeof value !== 'object' || value === null) continue;
        for (const inner of Object.keys(value)) expect((all[name] as Record<string, unknown>)[inner], `${nth}: ${name}.${inner}`).toBeDefined();
      }
    }
  });

  it('keeps the tone of every stem on the trunks inside the bounds the numbers give those stems', () => {
    const [least, most] = own.amongStem.clamp ?? own.tone.clamp;
    expect(least).toBeLessThanOrEqual(own.amongStem.tone[0]);
    expect(most).toBeGreaterThanOrEqual(own.amongStem.tone[1]);
    for (const row of among) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      let toned = 0;
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        const index = prim.attributes._TONE;
        if (index === undefined) continue;
        const acc = glb.json.accessors[index]; const view = glb.json.bufferViews[acc.bufferView];
        const p0 = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0); const stride = view.byteStride || 4;
        for (let i = 0; i < acc.count; i++) {
          const t = glb.bin.readFloatLE(p0 + i * stride);
          expect(t, row.file).toBeGreaterThanOrEqual(least - 1e-6);
          expect(t, row.file).toBeLessThanOrEqual(most + 1e-6);
          toned++;
        }
      }
      expect(toned, row.file).toBeGreaterThan(0);
    }
  });
});
