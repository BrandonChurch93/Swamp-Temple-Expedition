// The built models of the boardwalk: what the bake's table names lies in the repo as the drawer reads it,
// wears the names the look keys its surfaces on, stands where the layout has each thing, and the canopy is open where each shaft passes.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { boundsOf, rayMeets, readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { builtModels, modelsFolder, PIECES, standingModels, type ModelTable } from './models.ts';
import { UNIT } from './system.ts';

interface Solid { name: string; kind: string; centre: number[]; size: number[] }
interface Area { unit?: string; water_level_y: number; solids: Solid[] }
interface Shaft { name: string; lands: number[]; radiusM: number; gap: number[]; in: string }
interface Gaps { part: string; sun: number[]; bounds: { x: number[]; z: number[]; roofY: number }; shafts: Shaft[] }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; world: { layout: { path: string } }; units: Record<string, { build: { models: string } }> }>('config', 'showcase.json');
const layout = json<{ areas: Area[]; sun: { on_arrival: { direction_to_sun: number[] } } }>(config.world.layout.path);
const area = layout.areas.filter((a) => a.unit === UNIT)[0];
const tablePath = config.units[UNIT].build.models;
const folder = modelsFolder(tablePath);
const table = json<ModelTable>(tablePath);
const gaps = json<Gaps>(folder, 'canopy-gaps.json');
const things = builtModels(table, tablePath);
const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sun = layout.sun.on_arrival.direction_to_sun;
const unitSun = sun.map((v) => v / Math.hypot(...sun));

describe('the built models of the boardwalk', () => {
  it('hands to the page the table the config names, and of a part in pieces the one piece its state says', () => {
    const drawTs = resolve(ROOT, 'src', 'scenes', UNIT, 'draw.ts');
    const tables = [...readFileSync(drawTs, 'utf8').matchAll(/from '([^']+\.json)'/g)].map((m) => resolve(drawTs, '..', m[1]));
    expect(tables).toEqual([resolve(ROOT, tablePath)]);
    const inPieces = table.parts.filter((row) => row.piece !== undefined);
    expect(inPieces.length).toBeGreaterThan(0);
    expect([...new Set(inPieces.map((row) => row.piece))].sort()).toEqual(Object.values(PIECES).sort());
    const parts = new Set(things.map((thing) => thing.part));
    for (const cut of [false, true]) {
      const standing = standingModels(things, cut);
      expect(standing.map((thing) => thing.part).sort()).toEqual([...parts].sort());
      expect([...new Set(standing.filter((thing) => thing.piece !== undefined).map((thing) => thing.piece))]).toEqual([cut ? PIECES.cut : PIECES.whole]);
    }
  });

  it('names for every row of the bake a binary glTF 2 under public/ that the drawer reads as it stands, under the hosted size', () => {
    expect(table.unit).toBe(UNIT);
    expect(things.length).toBe(table.parts.length);
    expect(things.length).toBeGreaterThan(0);
    const seen = new Set<string>();
    things.forEach((thing, i) => {
      const row = table.parts[i];
      expect(thing.file).toMatch(/^public\/([A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.glb$/);
      expect(thing.file).not.toContain('..');
      expect(thing.part.startsWith(`${UNIT}.`), thing.part).toBe(true);
      expect(seen.has(`${thing.part}#${thing.piece ?? ''}`), `${thing.part} twice`).toBe(false);
      seen.add(`${thing.part}#${thing.piece ?? ''}`);
      const path = resolve(ROOT, thing.file);
      expect(existsSync(path), thing.file).toBe(true);
      const bytes = statSync(path).size;
      expect(bytes, thing.file).toBe(row.bytes);
      expect(bytes, thing.file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      const glb = readGlb(path);
      expect(glb.magic, thing.file).toBe('glTF');
      expect(glb.version, thing.file).toBe(2);
      expect(glb.json.extensionsRequired ?? [], thing.file).toEqual([]);
      expect((glb.json.extensionsUsed ?? []).filter((name) => /meshopt|draco|basisu/i.test(name)), thing.file).toEqual([]);
      // Nothing in the file moves or sizes what it holds: the pose alone places it.
      for (const node of glb.json.nodes ?? []) {
        expect(node.translation ?? [0, 0, 0], thing.file).toEqual([0, 0, 0]);
        expect(node.scale ?? [1, 1, 1], thing.file).toEqual([1, 1, 1]);
        expect(node.rotation ?? [0, 0, 0, 1], thing.file).toEqual([0, 0, 0, 1]);
      }
    });
  });

  it('puts on every mesh a material name of kit/02-SUBJECT.md, Materials, in lower case with hyphens, or the one name the kit lacks, and gives each map it names', () => {
    const kit = readFileSync(resolve(ROOT, 'kit', '02-SUBJECT.md'), 'utf8');
    const section = kit.slice(kit.indexOf('\n## Materials'));
    const list = section.slice(0, section.indexOf('\n## ', 4)).split('\n').filter((line) => line.startsWith('- '));
    const names = new Set(list.flatMap((line) => line.slice(line.indexOf('):') + 2).split(';').map((name) => slug(name))));
    expect(names.size).toBeGreaterThan(30);
    // The kit names no leaf of the crowns: the canopy is a caster of shadow, named to the lead and to look_builder (Dec 3).
    names.add('canopy-leaf');
    things.forEach((thing, i) => {
      const glb = readGlb(resolve(ROOT, thing.file));
      const inFile = [...new Set((glb.json.materials ?? []).map((m) => m.name))].sort();
      expect(inFile, thing.file).toEqual([...table.parts[i].materials].sort());
      for (const name of inFile) expect(names.has(name), `${thing.file}: ${name}`).toBe(true);
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        expect(prim.material, thing.file).not.toBeUndefined();
        for (const key of ['POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0']) expect(prim.attributes[key], `${thing.file}: ${key}`).not.toBeUndefined();
      }
    });
    for (const [name, row] of Object.entries(table.maps)) {
      expect(names.has(name), name).toBe(true);
      for (const kind of ['normal', 'height'] as const) {
        const path = resolve(ROOT, folder, row[kind]);
        expect(existsSync(path), row[kind]).toBe(true);
        const data = readFileSync(path);
        expect(data.subarray(1, 4).toString('latin1'), row[kind]).toBe('PNG');
        expect([data.readUInt32BE(16), data.readUInt32BE(20)], row[kind]).toEqual([row.sizePx, row.sizePx]);
        expect(data.length, row[kind]).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      }
    }
  });

  it('stands each model where world/layout.json has its thing', () => {
    const built = area.solids.filter((solid) => things.some((thing) => thing.part === `${UNIT}.${slug(solid.name)}`));
    expect(built.length).toBeGreaterThanOrEqual(area.solids.filter((solid) => solid.kind !== 'water').length);
    for (const solid of built) {
      for (const thing of things.filter((t) => t.part === `${UNIT}.${slug(solid.name)}`)) {
        const { min, max } = boundsOf(readGlb(resolve(ROOT, thing.file)));
        // The solid's own middle lies inside the model in plan, and the model reaches up to the solid at least.
        for (const i of [0, 2]) {
          expect(min[i], `${thing.file} axis ${i}`).toBeLessThanOrEqual(solid.centre[i] + 0.05);
          expect(max[i], `${thing.file} axis ${i}`).toBeGreaterThanOrEqual(solid.centre[i] - 0.05);
        }
        expect(max[1], thing.file).toBeGreaterThanOrEqual(solid.centre[1] - solid.size[1] / 2);
      }
    }
    // Every model under the canopy lies inside the bounds the canopy's table gives, in plan.
    for (const thing of things.filter((t) => t.part !== gaps.part)) {
      const { min, max } = boundsOf(readGlb(resolve(ROOT, thing.file)));
      expect(min[0], thing.file).toBeGreaterThanOrEqual(gaps.bounds.x[0]);
      expect(max[0], thing.file).toBeLessThanOrEqual(gaps.bounds.x[1]);
      expect(min[2], thing.file).toBeGreaterThanOrEqual(gaps.bounds.z[0]);
      expect(max[2], thing.file).toBeLessThanOrEqual(gaps.bounds.z[1]);
    }
  });

  it('opens the canopy where the axis of each shaft, followed towards the sun of the layout, leaves it, and nowhere beside it', () => {
    const canopy = things.filter((thing) => thing.part === gaps.part)[0];
    const tris = trianglesOf(readGlb(resolve(ROOT, canopy.file)));
    expect(tris.length).toBeGreaterThan(0);
    expect(gaps.shafts.length).toBeGreaterThan(0);
    expect(gaps.sun.map((v) => Math.round(v * 1000))).toEqual(sun.map((v) => Math.round(v * 1000)));
    const side = [-unitSun[2], 0, unitSun[0]].map((v) => v / Math.hypot(unitSun[2], unitSun[0]));
    let besides = 0;
    for (const shaft of gaps.shafts) {
      const from = [shaft.lands[0], area.water_level_y, shaft.lands[1]];
      expect(rayMeets(tris, from, unitSun), `${shaft.name}: the axis`).toBe(false);
      // The gap the table names lies on that axis.
      const d = shaft.gap.map((v, i) => v - from[i]); const along = d[0] * unitSun[0] + d[1] * unitSun[1] + d[2] * unitSun[2];
      expect(Math.hypot(...d.map((v, i) => v - along * unitSun[i])), `${shaft.name}: the gap`).toBeLessThan(0.05);
      // Beside every shaft the sheet is closed: well out to the side of an axis, clear of the other shafts, a ray meets leaves.
      const out = shaft.radiusM * 4 + 3;
      for (const sign of [-1, 1]) {
        const beside = from.map((v, i) => v + side[i] * out * sign);
        const clear = gaps.shafts.every((other) => {
          const o = [beside[0] - other.lands[0], 0, beside[2] - other.lands[1]]; const a = o[0] * unitSun[0] + o[2] * unitSun[2];
          return Math.hypot(o[0] - a * unitSun[0], -a * unitSun[1], o[2] - a * unitSun[2]) > other.radiusM * 2 + 1;
        });
        if (clear) { besides += 1; expect(rayMeets(tris, beside, unitSun), `${shaft.name}: beside it`).toBe(true); }
      }
    }
    expect(besides).toBeGreaterThan(0);
  });
});
