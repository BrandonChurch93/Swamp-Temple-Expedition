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

// The weathering of the boardwalk's planks (pipeline/blender/boardwalk/weather_planks.py, take 2, a step on the laid
// files): each file the step's numbers name carries a tone a point inside the step's own bounds; a file without `keep`
// has the look's moss mask at nought and moss in patches by a field of its own, never over the whole board; and each
// wears the planks' own sheets by its own row of the table.
interface PlankNumbers {
  take: number;
  files: { file: string; finer: number; keep?: { red: number } }[];
  tone: { least: number; most: number };
  sheet: { file: string; materials: string[] };
  mossSheet: { colour: string; normal: string };
}
const planks = json<PlankNumbers>('pipeline/blender/boardwalk/weather_planks.json');
type PlankRows = Record<string, Record<string, { colour?: string; normal?: string; height?: string; second?: { colour?: string; normal?: string; height?: string } }>>;
const plankRows = (table as unknown as { mapsByFile?: PlankRows }).mapsByFile ?? {};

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

describe('the weathering of the boardwalk\'s planks', () => {
  it('names files of the unit\'s own table, each once, in the planks\' two surfaces, as the table\'s rows have them', () => {
    expect(planks.files.length).toBeGreaterThan(0);
    for (const row of planks.files) {
      const part = table.parts.filter((p) => p.file === row.file);
      expect(part.length, row.file).toBe(1);
      for (const material of planks.sheet.materials) expect(part[0].materials, row.file).toContain(material);
      const glb = readGlb(resolve(ROOT, folder, row.file));
      expect((glb.json as unknown as { asset: { extras?: { weatherPlanks?: number } } }).asset.extras?.weatherPlanks, row.file).toBe(planks.take);
      let triangles = 0;
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) triangles += glb.json.accessors[prim.indices ?? 0].count / 3;
      expect(triangles, row.file).toBe(part[0].triangles);
      expect(statSync(resolve(ROOT, folder, row.file)).size, row.file).toBe(part[0].bytes);
    }
  });

  it('lays a tone on every point of each file, inside the step\'s bounds, and no file in one tone', () => {
    for (const row of planks.files) {
      const tones = tonesOf(row.file).flat();
      expect(tones.length, row.file).toBeGreaterThan(0);
      let least = Infinity; let most = -Infinity;
      for (const t of tones) { expect(Number.isFinite(t), row.file).toBe(true); least = Math.min(least, t); most = Math.max(most, t); }
      expect(least, row.file).toBeGreaterThanOrEqual(planks.tone.least - 1e-6);
      expect(most, row.file).toBeLessThanOrEqual(planks.tone.most + 1e-6);
      // Weathered, not one flat coat: the darkest point has under two thirds of the light of the lightest.
      expect(least / most, `${row.file}: darkest over lightest`).toBeLessThan(2 / 3);
    }
  });

  it('puts moss on a file in patches, never as a film: most points bare, some mossy, and the look\'s own mask at nought there', () => {
    const patched = planks.files.filter((row) => !row.keep?.red);
    expect(patched.length).toBeGreaterThan(0);
    for (const row of patched) {
      const fields = numbersOf(row.file, '_FIELD');
      for (const shape of fields) expect(shape, `${row.file}: a shape without _FIELD`).not.toBeNull();
      const all = fields.flatMap((shape) => (shape ?? []).map((v) => v[0]));
      for (const f of all) { expect(f, row.file).toBeGreaterThanOrEqual(0); expect(f, row.file).toBeLessThanOrEqual(1); }
      const mossy = all.filter((f) => f > 0.5).length / all.length;
      const bare = all.filter((f) => f < 0.05).length / all.length;
      expect(mossy, `${row.file}: the share of points in moss`).toBeGreaterThan(0.02);
      expect(mossy, `${row.file}: the share of points in moss`).toBeLessThan(0.4);
      expect(bare, `${row.file}: the share of bare points`).toBeGreaterThan(0.5);
      for (const shape of numbersOf(row.file, 'COLOR_0')) {
        expect(shape, `${row.file}: a shape without COLOR_0`).not.toBeNull();
        for (const colour of shape ?? []) expect(colour[0], `${row.file}: the look's moss mask`).toBe(0);
      }
    }
    // A file that keeps its masks as laid has no patch of the second set.
    for (const row of planks.files.filter((r) => r.keep?.red)) for (const shape of numbersOf(row.file, '_FIELD')) expect(shape, row.file).toBeNull();
  });

  it('dresses each file in the planks\' own sheets by a row of its own, the moss only where the file has patches, and no other file in them', () => {
    const own = [planks.sheet.file, planks.mossSheet.colour, planks.mossSheet.normal];
    for (const name of own) {
      const sheet = resolve(ROOT, folder, name);
      expect(existsSync(sheet), name).toBe(true);
      expect(statSync(sheet).size, name).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
    }
    for (const row of planks.files) {
      const rows = plankRows[row.file];
      expect(rows, row.file).toBeDefined();
      for (const material of planks.sheet.materials) {
        const entry = rows?.[material];
        expect(entry?.colour, `${row.file}: ${material}`).toBe(planks.sheet.file);
        expect(entry?.normal, `${row.file}: ${material}`).toBe((table.maps as Record<string, { normal?: string }>)[material].normal);
        expect(entry?.height, `${row.file}: ${material}`).toBe((table.maps as Record<string, { height?: string }>)[material].height);
        if (row.keep?.red) expect(entry?.second, `${row.file}: ${material}`).toBeUndefined();
        else expect(entry?.second, `${row.file}: ${material}`).toEqual({ colour: planks.mossSheet.colour, normal: planks.mossSheet.normal });
      }
    }
    const named = new Set(planks.files.map((row) => row.file));
    for (const [file, rows] of Object.entries(plankRows)) {
      if (named.has(file)) continue;
      for (const [material, entry] of Object.entries(rows)) for (const name of own) {
        expect(entry.colour, `${file}: ${material}`).not.toBe(name);
        expect(entry.second?.colour, `${file}: ${material}`).not.toBe(name);
      }
    }
    for (const [material, entry] of Object.entries(table.maps as Record<string, { colour?: string }>)) for (const name of own) expect(entry.colour, material).not.toBe(name);
  });
});

// The fallen branch (pipeline/blender/boardwalk/weather_branch.py, a step on the laid file): the limb is round and runs
// without going from side to side, lies where the layout has it, carries a tone a point inside the step's bounds, bare
// wood in places by a field of its own, the look's moss mask at nought, wet only at the water, and wears sheets of the
// unit's own folder by its own row of the table.
interface BranchNumbers {
  take: number; file: string; bark: string; endsMaterial: string;
  body: { rings: number; sides: number; radiusM: [number, number][] };
  tone: { least: number; most: number };
  wet: { deck: number; at: [number, number] };
  sheet: { file: string };
  maps: { colour: string; secondNormal: string };
}
const branch = json<BranchNumbers>('pipeline/blender/boardwalk/weather_branch.json');

describe('the fallen branch drawn anew along its laid line', () => {
  const glb = readGlb(resolve(ROOT, folder, branch.file));
  const shapeOf = (material: string): number => glb.json.meshes.findIndex((mesh) => (glb.json.materials ?? [])[mesh.primitives[0].material ?? -1]?.name === material);

  it('is one file of the unit\'s table in its two surfaces, marked with the step\'s take, as the table\'s row has it', () => {
    const part = table.parts.filter((p) => p.file === branch.file);
    expect(part.length, branch.file).toBe(1);
    expect([...part[0].materials].sort(), branch.file).toEqual([branch.bark, branch.endsMaterial].sort());
    expect((glb.json as unknown as { asset: { extras?: { weatherBranch?: number } } }).asset.extras?.weatherBranch, branch.file).toBe(branch.take);
    let triangles = 0;
    for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) triangles += glb.json.accessors[prim.indices ?? 0].count / 3;
    expect(triangles, branch.file).toBe(part[0].triangles);
    expect(statSync(resolve(ROOT, folder, branch.file)).size, branch.file).toBe(part[0].bytes);
  });

  it('is a round limb that runs in one bend: no ring dented, no step of its line turned sharply, and all its turns together under twice its bend from end to end', () => {
    const at = shapeOf(branch.bark);
    expect(at).toBeGreaterThanOrEqual(0);
    const points = (numbersOf(branch.file, 'POSITION')[at] ?? []);
    const { rings, sides } = branch.body;
    expect(points.length).toBeGreaterThanOrEqual(rings * (sides + 1));
    const middles: number[][] = [];
    for (let r = 0; r < rings; r += 1) {
      const ring = points.slice(r * (sides + 1), r * (sides + 1) + sides);
      const c = [0, 1, 2].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / sides);
      middles.push(c);
      // The first ring is the torn end: its points stand out and back along the limb.
      if (r === 0) continue;
      const radii = ring.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]));
      expect(Math.max(...radii) / Math.min(...radii), `ring ${r}: widest over narrowest`).toBeLessThan(1.15);
      const [least, most] = [Math.min(...branch.body.radiusM.map((pair) => pair[1])), Math.max(...branch.body.radiusM.map((pair) => pair[1]))];
      expect(Math.min(...radii), `ring ${r}`).toBeGreaterThan(0.8 * least);
      expect(Math.max(...radii), `ring ${r}`).toBeLessThan(1.2 * most);
    }
    const ways = middles.slice(1).map((m, i) => { const d = [0, 1, 2].map((k) => m[k] - middles[i][k]); const n = Math.hypot(d[0], d[1], d[2]); return d.map((v) => v / n); });
    const angle = (a: number[], b: number[]): number => (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI;
    let all = 0; let sharpest = 0;
    for (let i = 1; i < ways.length; i += 1) { const turn = angle(ways[i - 1], ways[i]); all += turn; sharpest = Math.max(sharpest, turn); }
    const bend = angle(ways[0], ways[ways.length - 1]);
    // MEASURED on the file as the bake laid it: 822 degrees of turns for a bend of 107, the sharpest step 34.
    expect(sharpest, 'the sharpest turn between two steps, in degrees').toBeLessThan(10);
    expect(all, 'all its turns, in degrees').toBeLessThan(2 * bend);
  });

  it('lays a tone on every point inside the step\'s bounds, and bare wood in places: most of the bark whole, some of it off', () => {
    const tones = tonesOf(branch.file).flat();
    expect(tones.length).toBeGreaterThan(0);
    for (const t of tones) { expect(t).toBeGreaterThanOrEqual(branch.tone.least - 1e-6); expect(t).toBeLessThanOrEqual(branch.tone.most + 1e-6); }
    const fields = numbersOf(branch.file, '_FIELD');
    const bark = (fields[shapeOf(branch.bark)] ?? []).map((v) => v[0]);
    expect(bark.length).toBeGreaterThan(0);
    for (const f of bark) { expect(f).toBeGreaterThanOrEqual(0); expect(f).toBeLessThanOrEqual(1); }
    const bare = bark.filter((f) => f > 0.5).length / bark.length;
    const whole = bark.filter((f) => f < 0.05).length / bark.length;
    expect(bare, 'the share of points in bare wood').toBeGreaterThan(0.03);
    expect(bare, 'the share of points in bare wood').toBeLessThan(0.3);
    expect(whole, 'the share of points in whole bark').toBeGreaterThan(0.6);
    // The torn faces have no second set.
    expect(fields[shapeOf(branch.endsMaterial)]).toBeNull();
  });

  it('has the look\'s moss mask at nought, and is wet only at the water: dry on the deck, wet under the water\'s level', () => {
    const colours = numbersOf(branch.file, 'COLOR_0'); const places = numbersOf(branch.file, 'POSITION');
    let deck = 0; let under = 0;
    colours.forEach((shape, s) => {
      expect(shape, 'a shape without COLOR_0').not.toBeNull();
      (shape ?? []).forEach((colour, i) => {
        expect(colour[0], 'the look\'s moss mask').toBe(0);
        const y = (places[s] ?? [])[i][1];
        if (y >= branch.wet.at[0]) { deck += 1; expect(colour[1], `wet at height ${y}`).toBeCloseTo(branch.wet.deck, 3); }
        if (y <= branch.wet.at[1]) { under += 1; expect(colour[1], `wet at height ${y}`).toBeCloseTo(1, 3); }
      });
    });
    expect(deck).toBeGreaterThan(0);
    expect(under).toBeGreaterThan(0);
    expect(deck).toBeGreaterThan(under);
  });

  it('wears the folder\'s grey bark by a row of its own with the bare wood as its second set, and no other file wears the bare wood\'s sheet', () => {
    const rows = (table as unknown as { mapsByFile?: PlankRows }).mapsByFile ?? {};
    const sheet = resolve(ROOT, folder, branch.sheet.file);
    expect(existsSync(sheet), branch.sheet.file).toBe(true);
    expect(statSync(sheet).size, branch.sheet.file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
    for (const name of [branch.maps.colour, branch.maps.secondNormal]) expect(existsSync(resolve(ROOT, folder, name)), name).toBe(true);
    const of = (table.maps as Record<string, { normal?: string; height?: string }>)[branch.bark];
    expect(rows[branch.file]).toEqual({ [branch.bark]: { colour: branch.maps.colour, normal: of.normal, height: of.height, second: { colour: branch.sheet.file, normal: branch.maps.secondNormal } } });
    for (const [file, row] of Object.entries(rows)) {
      if (file === branch.file) continue;
      for (const [material, entry] of Object.entries(row)) {
        expect(entry.colour, `${file}: ${material}`).not.toBe(branch.sheet.file);
        expect(entry.second?.colour, `${file}: ${material}`).not.toBe(branch.sheet.file);
      }
    }
    for (const [material, entry] of Object.entries(table.maps as Record<string, { colour?: string }>)) expect(entry.colour, material).not.toBe(branch.sheet.file);
  });
});

// The deck mended at the break (pipeline/blender/boardwalk/mend_deck.py, a step before the planks' weathering; the
// reader's words in the deputy's note n4726, d: the approved picture has "a level mossy deck"; kit/00-README.md: "the
// boardwalk holds what S02 shows, with its broken end"). As laid, the deck had no board at the walker's stop at the
// broken end, its last boards sloped, and three torn boards lay heaped on them.
interface DeckNumbers { take: number; files: { file: string; boards: { do: string; board: number[]; to?: number[] }[] }[] }
interface DeckLayout {
  areas: {
    unit?: string; floor_y: number; water_level_y: number; path: { p: number[]; stop_s: number }[];
    solids: { name: string; kind: string; centre: number[]; size: number[]; turn_y_deg?: number }[];
  }[];
}
const mend = json<DeckNumbers>('pipeline/blender/boardwalk/mend_deck.json');

describe('the deck mended at the break', () => {
  const area = json<DeckLayout>('world/layout.json').areas.filter((a) => a.unit === UNIT)[0];
  const run = area.solids.filter((solid) => solid.kind === 'platform').sort((a, b) => a.centre[2] - b.centre[2])[0];
  const top = run.centre[1] + run.size[1] / 2;
  const [x0, x1] = [run.centre[0] - run.size[0] / 2, run.centre[0] + run.size[0] / 2];
  const [z0, z1] = [run.centre[2] - run.size[2] / 2, run.centre[2] + run.size[2] / 2];
  const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const deckFile = table.parts.filter((p) => p.part === `${UNIT}.${slug(run.name)}`)[0].file;
  /** The faces of a file that look up, as [the three corners, the middle's height]. */
  const tops = (file: string): { corners: number[][]; y: number }[] => {
    const out: { corners: number[][]; y: number }[] = [];
    const points = numbersOf(file, 'POSITION');
    const glb = readGlb(resolve(ROOT, folder, file));
    let k = 0;
    for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
      const mine = points[k] as number[][]; k += 1;
      const ia = glb.json.accessors[prim.indices as number]; const iv = glb.json.bufferViews[ia.bufferView]; const i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
      const index = (i: number): number => (ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + i * 4) : glb.bin.readUInt16LE(i0 + i * 2));
      for (let f = 0; f < ia.count; f += 3) {
        const [a, b, c] = [mine[index(f)], mine[index(f + 1)], mine[index(f + 2)]];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const twice = Math.hypot(...n);
        if (twice < 1e-12 || n[1] / twice < 0.8) continue;
        out.push({ corners: [a, b, c], y: (a[1] + b[1] + c[1]) / 3 });
      }
    }
    return out;
  };
  /** Whether a board's top of the deck lies under a place in plan, at the height of the layout's floor. */
  const boardUnder = (faces: { corners: number[][]; y: number }[], x: number, z: number): boolean => faces.some(({ corners: [a, b, c], y }) => {
    if (Math.abs(y - top) > 0.03) return false;
    const side = (p: number[], q: number[]): number => (q[0] - p[0]) * (z - p[2]) - (q[2] - p[2]) * (x - p[0]);
    const [s1, s2, s3] = [side(a, b), side(b, c), side(c, a)];
    return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
  });

  it('names files of the planks\' step, each marked with this step\'s take and with the weathering\'s', () => {
    expect(mend.files.length).toBeGreaterThan(0);
    expect(mend.files.map((row) => row.file)).toContain(deckFile);
    for (const row of mend.files) {
      expect(planks.files.map((p) => p.file), row.file).toContain(row.file);
      const extras = (readGlb(resolve(ROOT, folder, row.file)).json as unknown as { asset: { extras?: { mendDeck?: number; weatherPlanks?: number } } }).asset.extras;
      expect(extras?.mendDeck, row.file).toBe(mend.take);
      expect(extras?.weatherPlanks, row.file).toBe(planks.take);
      for (const deed of row.boards) expect(['lay', 'copy', 'drop'], row.file).toContain(deed.do);
    }
  });

  it('has a board of the deck under the walker at every point of the layout\'s path inside the last run, and at his stop at the broken end a body\'s width of it', () => {
    const faces = tops(deckFile);
    // Inside: a point on the seam with the run before it lies on that run's last board as much as on this one's first.
    const onRun = area.path.filter(({ p }) => p[0] > x0 && p[0] < x1 && p[2] > z0 + 0.05 && p[2] < z1 - 0.05 && Math.abs(p[1] - top) < 1e-6);
    expect(onRun.length).toBeGreaterThan(0);
    for (const { p } of onRun) expect(boardUnder(faces, p[0], p[2]), `no board under [${p.join(', ')}]`).toBe(true);
    const stop = onRun.filter(({ stop_s }) => stop_s > 0).sort((a, b) => a.p[2] - b.p[2])[0];
    expect(stop).toBeDefined();
    for (const dx of [-0.25, 0, 0.25]) expect(boardUnder(faces, stop.p[0] + dx, stop.p[2]), `no board at the stop, ${dx} m aside`).toBe(true);
    // A copy with the boards of that row away: caught.
    const without = faces.filter(({ corners }) => !corners.every((c) => Math.abs(c[2] - stop.p[2]) < 0.2));
    expect(boardUnder(without, stop.p[0], stop.p[2])).toBe(false);
  });

  it('lays the tops of the last metre of the deck level, at the height of the layout\'s floor: none dips and none stands up', () => {
    // MEASURED on the file before this step: tops from 0.10 m under the floor to 0.02 m over it (boards sloped 3 to 7 degrees).
    const last = tops(deckFile).filter(({ corners, y }) => y > top - 0.15 && corners.every((c) => c[2] > z0 && c[2] < z0 + 1));
    expect(last.length).toBeGreaterThan(100);
    // The beams the boards lie on show their tops between the boards, a board's thickness lower.
    for (const { y } of last) { expect(y).toBeGreaterThan(top - 0.07); expect(y).toBeLessThan(top + 0.02); }
  });

  it('leaves no torn board heaped on the deck: what of the torn boards lies over the middle of the floor lies in the deck\'s own layer', () => {
    const torn = mend.files.filter((row) => row.file !== deckFile);
    expect(torn.length).toBeGreaterThan(0);
    for (const row of torn) {
      let over = 0;
      for (const points of numbersOf(row.file, 'POSITION')) for (const p of points ?? []) {
        if (p[0] < x0 + 0.1 || p[0] > x1 - 0.1 || p[2] < z0 || p[2] > z1 || p[1] < area.water_level_y) continue;
        over += 1;
        expect(p[1], `${row.file}: a point over the floor at [${p.join(', ')}]`).toBeLessThan(top + 0.02);
        expect(p[1], `${row.file}: a point over the floor at [${p.join(', ')}]`).toBeGreaterThan(top - 0.08);
      }
      // One torn board lies in the deck's last rows.
      expect(over, row.file).toBeGreaterThan(0);
    }
  });
});

// The vines wound in pairs (pipeline/blender/boardwalk/weather_vines.py, take 3, the numbers' `twine`; the reader's
// lines in the deputy's note n4726: the vines had "lost" their "twist", one read "as a hose or pipe"): of each three
// hanging tubes two are strands of one girth of skin that wind round each other all the way down, and each stem on the
// trunks the step names is such a pair. Read from the files: every skin by itself, its rings' middles, and the turns
// the way from one strand's middle to the other's makes round the way along them.
interface TwineNumbers {
  stem: { sides: number };
  hang: { driftM: [number, number]; from: number };
  twine: { second: [number, number]; turnEveryM: [number, number] };
  amongStem: { sides: number; twine: { second: [number, number]; turnEveryM: [number, number] } };
  among: { file: string; table: string }[];
}
const twine = json<TwineNumbers>('pipeline/blender/boardwalk/weather_vines.json');

interface Skin { rings: number; middles: number[][]; radius: number; lengthM: number }

/** The skins of the toned shapes of a file whose rings have `ringPoints` points: each a run of points of its own, ring after ring. */
function skinsOf(file: string, ringPoints: number): Skin[] {
  const glb = readGlb(resolve(ROOT, folder, file));
  const out: Skin[] = [];
  const places = numbersOf(file, 'POSITION');
  let nth = -1;
  for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
    nth += 1;
    if (prim.attributes._TONE === undefined) continue;
    const points = places[nth] ?? [];
    const acc = glb.json.accessors[prim.indices ?? -1]; const view = glb.json.bufferViews[acc.bufferView];
    const p0 = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const corner = (i: number): number => (acc.componentType === 5125 ? glb.bin.readUInt32LE(p0 + 4 * i) : glb.bin.readUInt16LE(p0 + 2 * i));
    // The farthest point each point shares a triangle with: a skin ends where no point before reaches past.
    const reach = new Int32Array(points.length).map((_, i) => i);
    const next = new Int32Array(points.length).fill(-1);
    for (let i = 0; i < acc.count; i += 3) {
      const tri = [corner(i), corner(i + 1), corner(i + 2)];
      const [least, most] = [Math.min(...tri), Math.max(...tri)];
      for (const v of tri) {
        if (most > reach[v]) reach[v] = most;
        // The nearest point past its neighbour in the ring that `least` shares a triangle with: one ring on.
        if (v - least > 1 && (next[least] < 0 || v < next[least])) next[least] = v;
      }
    }
    let from = 0; let far = 0;
    for (let v = 0; v < points.length; v += 1) {
      far = Math.max(far, reach[v]);
      if (far !== v) continue;
      const k = next[from] - from;
      const count = v + 1 - from;
      if (k === ringPoints && count % k === 0) {
        const middles: number[][] = []; let radius = 0;
        for (let r = 0; r < count / k; r += 1) {
          const ring = points.slice(from + r * k, from + r * k + k - 1);
          const c = [0, 1, 2].map((a) => ring.reduce((sum, p) => sum + p[a], 0) / ring.length);
          middles.push(c);
          radius += ring.reduce((sum, p) => sum + Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]), 0) / ring.length;
        }
        let lengthM = 0;
        for (let r = 1; r < middles.length; r += 1) lengthM += Math.hypot(...[0, 1, 2].map((a) => middles[r][a] - middles[r - 1][a]));
        out.push({ rings: count / k, middles, radius: radius / (count / k), lengthM });
      }
      from = v + 1;
    }
  }
  return out;
}

/** The whole turns the way from one line's points to the other's makes round the way along the two. */
function turnsOf(a: number[][], b: number[][]): number {
  const sub = (p: number[], q: number[]): number[] => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const dot = (p: number[], q: number[]): number => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const cross = (p: number[], q: number[]): number[] => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  let before: number[] | null = null; let all = 0;
  for (let i = 1; i + 1 < a.length; i += 1) {
    const along = sub([0, 1, 2].map((k) => a[i + 1][k] + b[i + 1][k]), [0, 1, 2].map((k) => a[i - 1][k] + b[i - 1][k]));
    const n = Math.hypot(along[0], along[1], along[2]);
    if (n < 1e-9) continue;
    const t = along.map((v) => v / n);
    const d = sub(b[i], a[i]);
    const across = sub(d, t.map((v) => v * dot(d, t)));
    if (Math.hypot(across[0], across[1], across[2]) < 1e-4) continue;
    if (before) all += Math.atan2(dot(t, cross(before, across)), dot(before, across));
    before = across;
  }
  return Math.abs(all) / (2 * Math.PI);
}

/** The pairs of a file: two skins one after the other with as many rings, that begin and end at one place. */
function pairsOf(skins: Skin[]): [Skin, Skin][] {
  const out: [Skin, Skin][] = [];
  const apart = (p: number[], q: number[]): number => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (let i = 0; i + 1 < skins.length; i += 1) {
    const [a, b] = [skins[i], skins[i + 1]];
    if (a.rings !== b.rings || apart(a.middles[0], b.middles[0]) > 1e-3 || apart(a.middles[a.rings - 1], b.middles[b.rings - 1]) > 1e-3) continue;
    out.push([a, b]);
    i += 1;
  }
  return out;
}

describe('the vines wound in pairs', () => {
  it('lets no vine hang aside of its laid line but one the numbers name by itself', () => {
    expect(twine.hang.driftM).toEqual([0, 0]);
    expect(twine.hang.from).toBeGreaterThan(0);
    expect(twine.hang.from).toBeLessThan(1);
  });

  it('winds two strands round each other in most of the hanging vines: a turn at least every most of turnEveryM, give or take a third, the second strand thinner but not a thread', () => {
    const pairs = pairsOf(skinsOf(vines.file, twine.stem.sides + 1));
    // MEASURED on the written file: 19 pairs, 5.3 to 9.4 m long, 5.4 to 13.4 turns each, the second strand 0.72 to 0.97 of the first. On the file of take 2: no pair.
    expect(pairs.length, 'pairs of strands among the hanging vines').toBeGreaterThanOrEqual(12);
    for (const [a, b] of pairs) {
      expect(turnsOf(a.middles, b.middles), `a pair ${a.lengthM.toFixed(1)} m long`).toBeGreaterThan((a.lengthM / twine.twine.turnEveryM[1]) * (2 / 3));
      expect(b.radius / a.radius).toBeGreaterThan(0.8 * twine.twine.second[0]);
      expect(b.radius / a.radius).toBeLessThan(1.2 * twine.twine.second[1]);
    }
  });

  it('makes each stem on the trunks the step names such a pair, and winds them', () => {
    for (const row of twine.among) {
      const pairs = pairsOf(skinsOf(row.file, twine.amongStem.sides + 1));
      // MEASURED on the written files: 4 and 6 pairs, 3.1 to 13.3 m long, 4.0 to 19.3 turns each. On the files of take 2: no pair.
      expect(pairs.length, row.file).toBeGreaterThanOrEqual(1);
      let [lengthM, turns] = [0, 0];
      for (const [a, b] of pairs) { lengthM += a.lengthM; turns += turnsOf(a.middles, b.middles); }
      expect(turns, `${row.file}: the turns of its ${pairs.length} pairs over ${lengthM.toFixed(1)} m`).toBeGreaterThan((lengthM / twine.amongStem.twine.turnEveryM[1]) * (2 / 3));
    }
  });
});

interface FungiNumbers {
  take: number; file: string; material: string; node: string; wood: string[];
  shelf: { around: number; ringsTop: number; ringsUnder: number; deepOfWide: [number, number]; sinkM: number };
  tone: { least: number; most: number; marginFrom: number };
  shelves: { at: [number, number, number]; outDeg: number; wideM: number }[];
}
const fungi = json<FungiNumbers>('pipeline/blender/boardwalk/grow_fungi.json');

describe('the shelf fungi grown at the deck\'s edge', () => {
  const glb = readGlb(resolve(ROOT, folder, fungi.file));
  const each = (fungi.shelf.ringsTop + 1 + fungi.shelf.ringsUnder + 1) * (fungi.shelf.around + 1);
  const places = numbersOf(fungi.file, 'POSITION');
  const tones = numbersOf(fungi.file, '_TONE');

  it('keeps the laid shape first and adds one shape in the same surface, toned, marked with the step\'s take, as the table\'s row has it', () => {
    const part = table.parts.filter((p) => p.file === fungi.file);
    expect(part.length, fungi.file).toBe(1);
    expect(part[0].materials, fungi.file).toEqual([fungi.material]);
    expect((glb.json as unknown as { asset: { extras?: { growFungi?: number } } }).asset.extras?.growFungi, fungi.file).toBe(fungi.take);
    expect(glb.json.meshes.length, fungi.file).toBe(2);
    for (const mesh of glb.json.meshes) expect((glb.json.materials ?? [])[mesh.primitives[0].material ?? -1]?.name, fungi.file).toBe(fungi.material);
    // The laid shape, as the bake wrote it: 3,489 points and 4,800 triangles, no tone. The grown one after it.
    expect(tones[0], fungi.file).toBeNull();
    expect(places[0]?.length, fungi.file).toBe(3489);
    expect(glb.json.accessors[glb.json.meshes[0].primitives[0].indices ?? -1].count, fungi.file).toBe(14400);
    expect(tones[1]?.length, fungi.file).toBe(fungi.shelves.length * each);
    expect((glb.json as unknown as { nodes: { name: string }[] }).nodes[1].name, fungi.file).toBe(fungi.node);
    let triangles = 0;
    for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) triangles += glb.json.accessors[prim.indices ?? 0].count / 3;
    expect(triangles, fungi.file).toBe(part[0].triangles);
    expect(statSync(resolve(ROOT, folder, fungi.file)).size, fungi.file).toBe(part[0].bytes);
  });

  it('grows every shelf out of the deck\'s wood: its grown line lies on a face of the files the numbers name, the shelf stands out from there over the water\'s side, and none lies on the boards\' tops', () => {
    // The triangles of the wood the numbers name.
    const faces: number[][][] = [];
    for (const file of fungi.wood) {
      expect(table.parts.some((p) => p.file === file), file).toBe(true);
      const wood = readGlb(resolve(ROOT, folder, file));
      const points = numbersOf(file, 'POSITION');
      let k = 0;
      for (const mesh of wood.json.meshes) for (const prim of mesh.primitives) {
        const mine = points[k] as number[][]; k += 1;
        const ia = wood.json.accessors[prim.indices as number]; const iv = wood.json.bufferViews[ia.bufferView]; const i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
        const index = (i: number): number => (ia.componentType === 5125 ? wood.bin.readUInt32LE(i0 + i * 4) : wood.bin.readUInt16LE(i0 + i * 2));
        for (let f = 0; f < ia.count; f += 3) faces.push([mine[index(f)], mine[index(f + 1)], mine[index(f + 2)]]);
      }
    }
    const sub = (a: number[], b: number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    /** How far a place lies from a triangle (Ericson, Real-Time Collision Detection, 5.1.5). */
    const away = (p: number[], [a, b, c]: number[][]): number => {
      const [ab, ac, ap] = [sub(b, a), sub(c, a), sub(p, a)];
      const [d1, d2] = [dot(ab, ap), dot(ac, ap)];
      const at = (v: number, w: number): number => Math.hypot(...sub(p, [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w]));
      if (d1 <= 0 && d2 <= 0) return at(0, 0);
      const bp = sub(p, b); const [d3, d4] = [dot(ab, bp), dot(ac, bp)];
      if (d3 >= 0 && d4 <= d3) return at(1, 0);
      const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) return at(d1 / (d1 - d3), 0);
      const cp = sub(p, c); const [d5, d6] = [dot(ab, cp), dot(ac, cp)];
      if (d6 >= 0 && d5 <= d6) return at(0, 1);
      const vb = d5 * d2 - d1 * d6;
      if (vb <= 0 && d2 >= 0 && d6 <= 0) return at(0, d2 / (d2 - d6));
      const va = d3 * d6 - d5 * d4;
      if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return at(1 - (d6 - d5) / (d4 - d3 + (d5 - d6)), (d6 - d5) / (d4 - d3 + (d5 - d6)));
      const sum = va + vb + vc;
      return at(vb / sum, vc / sum);
    };
    const all = places[1] as number[][];
    fungi.shelves.forEach((row, k) => {
      const name = `shelf ${k} at ${row.at.join(' ')}`;
      // MEASURED on the written file: the grown lines lie 0.000 to 0.005 m from a face of the wood.
      const near = Math.min(...faces.map((face) => away(row.at, face)));
      expect(near, name).toBeLessThan(0.02);
      const turn = (row.outDeg * Math.PI) / 180; const out = [Math.cos(turn), 0, Math.sin(turn)];
      const mine = all.slice(k * each, (k + 1) * each);
      const reach = mine.map((p) => dot(sub(p, row.at), out));
      // It stands out by its depth, less what is sunk in the wood, and reaches back into the wood no farther than it is sunk (and what its hang turns it).
      expect(Math.max(...reach), name).toBeGreaterThan(row.wideM * fungi.shelf.deepOfWide[0] * 0.8 - fungi.shelf.sinkM);
      expect(Math.min(...reach), name).toBeGreaterThan(-fungi.shelf.sinkM - 0.012);
      // No wider than its width, and thin: a bracket, at the wood's own height.
      for (const p of mine) {
        expect(Math.hypot(p[0] - row.at[0], p[2] - row.at[2]), name).toBeLessThan(row.wideM * 1.1);
        expect(Math.abs(p[1] - row.at[1]), name).toBeLessThan(row.wideM * 0.3);
      }
      // Its middle lies off the wood in plan: past the grown line, not on a board.
      const middle = [row.at[0] + out[0] * row.wideM * 0.3, row.at[1], row.at[2] + out[2] * row.wideM * 0.3];
      // MEASURED: 0.016 to 0.067 m from the nearest face of the wood.
      expect(Math.min(...faces.map((face) => away(middle, face))), name).toBeGreaterThan(0.01);
    });
  });

  it('rings every shelf: dark at the wood, palest at its rim, zones between, every tone inside the step\'s bounds', () => {
    const all = (tones[1] as number[][]).map((t) => t[0]);
    const columns = fungi.shelf.around + 1;
    fungi.shelves.forEach((row, k) => {
      const name = `shelf ${k}`;
      const mine = all.slice(k * each, (k + 1) * each);
      for (const tone of mine) {
        expect(tone, name).toBeGreaterThanOrEqual(fungi.tone.least - 1e-6);
        expect(tone, name).toBeLessThanOrEqual(fungi.tone.most + 1e-6);
      }
      // Up the middle of the top, from the wood to the rim. MEASURED on the written file: 0.32 to 0.49 at the wood, 1.84 to 2.26 at the rim, 4 turns between.
      const line = Array.from({ length: fungi.shelf.ringsTop + 1 }, (_, i) => mine[i * columns + Math.floor(columns / 2)]);
      expect(line[0], name).toBeLessThan(0.6);
      expect(line[line.length - 1], name).toBeGreaterThan(1.8);
      expect(line[line.length - 1], name).toBe(Math.max(...line));
      let turns = 0;
      for (let i = 2; i < line.length; i += 1) if ((line[i] - line[i - 1]) * (line[i - 1] - line[i - 2]) < 0) turns += 1;
      expect(turns, name).toBeGreaterThanOrEqual(2);
    });
  });
});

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
