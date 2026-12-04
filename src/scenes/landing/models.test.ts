// The landing's first built pass (the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2): the dock's platform and
// the first run, the posts, the trunks, the sunken plank and the bed as files of the bake, each in the place of
// its grey stand-in. The boat (it moves), the bow step, the pale roots and the water stay as they were. Each check
// here finds a broken copy of what it holds.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf } from '../../core/draw.ts';
import { makeState } from '../../walk/state.ts';
import { drawn, ROOT, SEED, sources, world } from '../../../tests/scenes/checks.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { areaOf, buildOf, partOf, thingOf, type UnitBuild } from '../area.ts';
import { modelsFolder, type ModelTable } from '../boardwalk/models.ts';
import { ownParts, stillStandIns } from '../standins.ts';
import { UNIT } from './system.ts';

const config = sources.config as unknown as { repo: { hostedFileMaxMb: number }; units: Record<string, { build?: { models?: string } }> };
const json = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;
const tablePath = buildOf<UnitBuild & { models: string }>(sources, UNIT).models;
const table = json<ModelTable>(tablePath);
const things = table.parts.map((row) => ({ part: row.part, file: `${modelsFolder(tablePath)}/${row.file}` }));
/** The parts of the area that no file may stand for: the boat, which moves, and the unit's ways of steps. */
const moving = [partOf(UNIT, thingOf(sources, UNIT, 'boat').name), ...ownParts(sources, UNIT)];

/** What is wrong with the parts of the table: a part it names twice, one the layout does not lay in this area, one that moves. */
function tableFaults(parts: string[], laid: string[], kept: string[]): string[] {
  return [
    ...parts.filter((part, i) => parts.indexOf(part) !== i).map((part) => `${part}: twice`),
    ...parts.filter((part) => !laid.includes(part)).map((part) => `${part}: no thing of this area`),
    ...parts.filter((part) => kept.includes(part)).map((part) => `${part}: it moves, or is a way of steps`),
  ];
}

/**
 * The foot of a built thing against its solid of the layout, between the solid's own foot and the walker's eyes
 * over it: how many corners of its triangles lie there, and how far the middle of them lies off the solid seen
 * from above (0: on it).
 */
function footOf(points: ArrayLike<number>, solid: { name: string; centre: number[]; size?: number[]; turn_y_deg?: number }, eyeHeightM: number): { corners: number; middleOff: number } {
  const size = solid.size; if (size === undefined) throw new Error(`"${solid.name}" has no size in the layout.`);
  const foot = solid.centre[1] - size[1] / 2;
  const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180;
  const off = (x: number, z: number): number => {
    const dx = x - solid.centre[0]; const dz = z - solid.centre[2];
    const along = dx * Math.cos(turn) - dz * Math.sin(turn); const across = dx * Math.sin(turn) + dz * Math.cos(turn);
    return Math.hypot(Math.max(Math.abs(along) - size[0] / 2, 0), Math.max(Math.abs(across) - size[2] / 2, 0));
  };
  let corners = 0; let sumX = 0; let sumZ = 0;
  for (let i = 0; i < points.length; i += 3) {
    if (points[i + 1] < foot || points[i + 1] > foot + eyeHeightM) continue;
    corners += 1; sumX += points[i]; sumZ += points[i + 2];
  }
  return { corners, middleOff: corners === 0 ? Infinity : off(sumX / corners, sumZ / corners) };
}

describe('the landing\'s first built pass', () => {
  it('hands to the page the table the config names, each part of it a still thing of its area once, and no stand-in of them; the boat and the bow step stay stand-ins', () => {
    const drawTs = resolve(ROOT, 'src', 'scenes', UNIT, 'draw.ts');
    const tables = [...readFileSync(drawTs, 'utf8').matchAll(/from '([^']+\.json)'/g)].map((m) => resolve(drawTs, '..', m[1]));
    expect(tables).toEqual([resolve(ROOT, tablePath)]);
    expect(table.unit).toBe(UNIT);
    const parts = things.map((thing) => thing.part).sort();
    const laid = stillStandIns(sources, UNIT).map((thing) => thing.part);
    expect(parts.length).toBeGreaterThan(0);
    expect(tableFaults(parts, laid, moving)).toEqual([]);
    // The broken copies: a table with a part twice, one with a part this area does not lay, one with the boat in it.
    expect(tableFaults([...parts, parts[0]], laid, moving)).not.toEqual([]);
    expect(tableFaults([...parts, `${UNIT}.no-thing-of-the-layout`], laid, moving)).not.toEqual([]);
    expect(tableFaults([...parts, moving[0]], laid, moving)).not.toEqual([]);
    const list = drawn(UNIT, makeState(world, SEED, UNIT));
    const models = list.filter((thing) => thing.is === 'model');
    expect(models.map((thing) => thing.part).sort()).toEqual(parts);
    expect(models.every((thing) => thing.unit === UNIT && thing.standIn === false)).toBe(true);
    expect(standInsOf(list).filter((thing) => parts.includes(thing.part))).toEqual([]);
    // Every other still thing of the area is drawn as its stand-in, as before.
    expect(laid.filter((part) => !parts.includes(part) && !standInsOf(list).some((thing) => thing.part === part))).toEqual([]);
  });

  it('holds each file to its row of the table and to the sheets of the folder it lies in, and a material of no table is found', () => {
    // The sheets of a file are those of the table a unit names for the file's own folder (src/world/maps.ts).
    const beside = Object.values(config.units).flatMap((unit) => (typeof unit === 'object' && unit.build?.models && unit.build.models !== tablePath && modelsFolder(unit.build.models) === modelsFolder(tablePath) && Object.keys(json<ModelTable>(unit.build.models).maps ?? {}).length > 0 ? [unit.build.models] : []));
    expect(beside.length).toBe(1);
    const sheets = Object.keys(json<ModelTable>(beside[0]).maps);
    // A material that wears no sheet is one a part of that table wears too.
    const bare = json<ModelTable>(beside[0]).parts.flatMap((part) => part.materials).filter((name) => !sheets.includes(name));
    const unknown = (names: string[]): string[] => names.filter((name) => !sheets.includes(name) && !bare.includes(name));
    expect(unknown([...sheets, ...bare, 'a material of no table'])).toEqual(['a material of no table']);
    things.forEach((thing, i) => {
      const row = table.parts[i];
      expect(thing.file).toMatch(/^public\/([A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.glb$/);
      const path = resolve(ROOT, thing.file);
      expect(existsSync(path), thing.file).toBe(true);
      expect(statSync(path).size, thing.file).toBe(row.bytes);
      expect(row.bytes, thing.file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      const glb = readGlb(path);
      expect(glb.magic, thing.file).toBe('glTF');
      expect(glb.version, thing.file).toBe(2);
      expect((glb.json.extensionsUsed ?? []).filter((name) => /meshopt|draco|basisu/i.test(name)), thing.file).toEqual([]);
      for (const node of glb.json.nodes ?? []) {
        expect(node.scale ?? [1, 1, 1], thing.file).toEqual([1, 1, 1]);
        (node.translation ?? [0, 0, 0]).forEach((v) => expect(Math.abs(v), `${thing.file}: ${node.name} is moved`).toBeLessThan(1e-5));
        expect(Math.abs((node.rotation ?? [0, 0, 0, 1])[3]), `${thing.file}: ${node.name} is turned`).toBeGreaterThan(1 - 1e-9);
      }
      const materials = (glb.json.materials ?? []).map((material) => material.name);
      expect(materials.sort(), thing.file).toEqual([...row.materials].sort());
      expect(unknown(materials), thing.file).toEqual([]);
      expect(trianglesOf(glb).length / 9, thing.file).toBe(row.triangles);
    });
  });

  it('stands each built thing on its own solid of the layout where the walker comes up to it, and a copy pushed aside by the solid\'s width is found', () => {
    const area = areaOf(sources, UNIT);
    const placed = things.flatMap((thing) => area.solids.filter((solid) => partOf(UNIT, solid.name) === thing.part).map((solid) => ({ thing, solid })));
    expect(placed.map(({ thing }) => thing.part).sort()).toEqual(things.map((thing) => thing.part).sort());
    const { eyeHeightM } = sources.config.walk;
    for (const { thing, solid } of placed) {
      const points = trianglesOf(readGlb(resolve(ROOT, thing.file)));
      const found = footOf(points, solid, eyeHeightM);
      expect(found.corners, `${thing.file}: corners between its foot and his eyes`).toBeGreaterThan(0);
      expect(found.middleOff, `${thing.file}: the middle of its foot lies off the solid`).toBe(0);
      // The broken copy: the same thing pushed aside by the width of its solid.
      const pushed = footOf(Float32Array.from(points, (v, i) => (i % 3 === 0 ? v + (solid.size ?? [])[0] : v)), solid, eyeHeightM);
      expect(pushed.middleOff, 'the copy pushed aside').toBeGreaterThan(0);
    }
  });
});
