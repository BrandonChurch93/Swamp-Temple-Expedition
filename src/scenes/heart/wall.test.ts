// The chamber wall of the heart as pipeline/generated/heart/wall.py writes it (round 2 of the whole Heart: the
// lead's ruling of 2:56 PM MT, Dec 12, 2026, points 2 and 3; the deputy's note n4644). Two things are proved, from
// the files and the look as they stand:
// 1. The wall wears a row of its own: in both sets the files of the wall's fifteen runs and of the moss on the wall
//    name the stone the script's params name, and no other made file of the heart does; the look has that row, and
//    the shared row it was copied from still stands; a file that kept the shared name, and a look without the row,
//    are caught.
// 2. The rings' cuts are hollows to the look: on each of the seven runs that carry a relief, in both sets, the
//    points that lie CUT_M or more under the face's own level near them are at most OPEN_01 open by the file's mask
//    (COLOR_0, blue), and the points of the face are FACE_01 open or more on the mean. MEASURED on the files of
//    295e89621, before the script: 0.81 to 0.86 in the cuts of the full set and 0.73 to 0.80 of the smaller, the
//    face 0.75 to 0.85: no hollow. A mask left even is caught.
// Read: world/layout.json, the two tables, the files, config/look.json, the script's params. Not read: the shader,
// the light; whether the rings read as carved is seen in a still, not here. No point is read as moved or not: that
// is measured by code at the hand-in (pipeline/generated/heart/RECIPE.md).
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { areaOf, partOf } from '../area.ts';
import { ROOT, sources } from '../../../tests/scenes/checks.ts';
import { readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { UNIT } from './system.ts';

interface Solid { name: string; centre: number[]; size?: number[]; turn_y_deg?: number }
interface Row { part: string; file: string; materials: string[] }
interface Table { parts: Row[]; dressing?: { part: string; name: string }[] }
const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const params = json<{ sets: string[]; from: string; surface: string; wall: string; dressing: string[]; rings: { runs: number[]; centreOverFloorM: number; rings: number; pitchM: number; skinM: number[]; open01: number } }>('pipeline', 'generated', 'heart', 'wall.params.json');
const look = json<{ surfaces: { byName: Record<string, unknown>; coursesByName: Record<string, unknown> } }>('config', 'look.json').surfaces;
const solids = areaOf(sources, UNIT).solids as Solid[];
const walls = solids.filter((solid) => new RegExp(params.wall).test(solid.name));
const runOf = (solid: Solid): number => Number(new RegExp(params.wall).exec(solid.name)![1]);

/** Which rows of a set are the wall's: its runs and the dressing the params name. */
const wallRows = (table: Table): Row[] => {
  const parts = new Set([...walls.map((solid) => partOf(UNIT, solid.name)), ...(table.dressing ?? []).filter((d) => params.dressing.includes(d.name)).map((d) => d.part)]);
  return table.parts.filter((row) => parts.has(row.part));
};
/** What is wrong with how a set names the wall's stone, as lines; `named` reads the stones a file names. */
const nameFaults = (table: Table, named: (row: Row) => string[], surfaces: Record<string, unknown>): string[] => {
  const faults: string[] = [];
  const own = wallRows(table);
  if (!(params.surface in surfaces)) faults.push(`the look has no row ${params.surface}`);
  if (!(params.from in surfaces)) faults.push(`the look's shared row ${params.from} is gone`);
  for (const row of table.parts) {
    const names = named(row);
    const isWall = own.includes(row);
    if (isWall && !names.includes(params.surface)) faults.push(`${row.file} does not name ${params.surface}`);
    if (isWall && names.includes(params.from)) faults.push(`${row.file} still names ${params.from}`);
    if (!isWall && names.includes(params.surface)) faults.push(`${row.file} is no file of the wall and names ${params.surface}`);
    if ([...names].sort().join('|') !== [...row.materials].sort().join('|')) faults.push(`${row.file}: its row names ${row.materials.join(', ')}, the file ${names.join(', ')}`);
  }
  return faults;
};

describe('the heart\'s chamber wall wears a row of its own', () => {
  it('in both sets the fifteen runs and the moss on the wall name the wall\'s own stone, no other file does, and the look has the row beside the shared one; a file left with the shared name and a look without the row are caught', () => {
    expect(walls).toHaveLength(15);
    for (const set of params.sets) {
      const table = json<Table>(set);
      const named = (row: Row): string[] => (readGlb(resolve(ROOT, dirname(set), row.file)).json.materials ?? []).map((m) => m.name);
      expect(wallRows(table)).toHaveLength(16);
      expect(nameFaults(table, named, look.byName)).toEqual([]);
      const first = wallRows(table)[0];
      const left = (row: Row): string[] => (row === first ? named(row).map((name) => (name === params.surface ? params.from : name)) : named(row));
      expect(nameFaults(table, left, look.byName).length).toBeGreaterThan(0);
      const { [params.surface]: _gone, ...without } = look.byName;
      expect(nameFaults(table, named, without)).toContain(`the look has no row ${params.surface}`);
    }
    // No courses are drawn over the wall's own blocks: the row has none in the table of courses, the shared one keeps its own.
    expect(params.surface in look.coursesByName).toBe(false);
    expect(params.from in look.coursesByName).toBe(true);
  });
});

describe('the rings\' cuts of the heart\'s wall are hollows to the look', () => {
  const CUT_M = 0.03;
  const FACE_M = 0.008;
  const CELL_M = 0.1;
  const OPEN_01 = 0.2;
  const FACE_01 = 0.6;
  const LEAST = 200;
  const floor = json<{ areas: { unit?: string; floor_y?: number }[] }>('world', 'layout.json').areas.find((a) => a.unit === UNIT)!.floor_y!;
  const middle = [0, 2].map((axis) => walls.reduce((sum, solid) => sum + solid.centre[axis], 0) / walls.length);
  /** Each point of a file with how open its mask says it is: x, y, z, open. The wall's files stand at their place with no pose. */
  const masked = (glb: Glb): number[][] => {
    const out: number[][] = [];
    for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
      const at = (name: string): { p0: number; stride: number; count: number; type: number } => {
        const acc = glb.json.accessors[prim.attributes[name]]; const view = glb.json.bufferViews[acc.bufferView];
        return { p0: (view.byteOffset ?? 0) + (acc.byteOffset ?? 0), stride: view.byteStride ?? 0, count: acc.count, type: acc.componentType };
      };
      const p = at('POSITION'); const c = at('COLOR_0');
      expect(c.type).toBe(5123);
      for (let n = 0; n < p.count; n += 1) {
        const q = p.p0 + n * (p.stride || 12);
        out.push([glb.bin.readFloatLE(q), glb.bin.readFloatLE(q + 4), glb.bin.readFloatLE(q + 8), glb.bin.readUInt16LE(c.p0 + n * (c.stride || 8) + 4) / 65535]);
      }
    }
    return out;
  };
  /** The mean of the mask in the cuts and on the face of a run's relief, and how many points each holds. */
  const read = (run: Solid, points: number[][]): { cut: number; face: number; cuts: number; faces: number } => {
    const t = -((run.turn_y_deg ?? 0) * Math.PI) / 180;
    const back = (x: number, z: number): number[] => [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t)];
    const inward = Math.sign(back(middle[0] - run.centre[0], middle[1] - run.centre[2])[1]);
    const skin: { key: string; depth: number; open: number }[] = [];
    for (const [x, y, z, open] of points) {
      const [along, thick] = back(x - run.centre[0], z - run.centre[2]);
      const up = y - (floor + params.rings.centreOverFloorM);
      const depth = run.size![2] / 2 - thick * inward;
      if (Math.hypot(along, up) >= params.rings.rings * params.rings.pitchM || depth < params.rings.skinM[0] || depth > params.rings.skinM[1]) continue;
      skin.push({ key: `${Math.floor(along / CELL_M)}|${Math.floor(up / CELL_M)}`, depth, open });
    }
    const level = new Map<string, number>();
    for (const s of skin) level.set(s.key, Math.min(level.get(s.key) ?? Infinity, s.depth));
    const cut = skin.filter((s) => s.depth - level.get(s.key)! >= CUT_M);
    const face = skin.filter((s) => s.depth - level.get(s.key)! <= FACE_M);
    const mean = (list: { open: number }[]): number => list.reduce((sum, s) => sum + s.open, 0) / list.length;
    return { cut: mean(cut), face: mean(face), cuts: cut.length, faces: face.length };
  };

  it('on every run with a relief, in both sets, the cuts are at most a fifth open and the face over three fifths; a mask left even is caught', () => {
    expect(params.rings.open01).toBeLessThanOrEqual(OPEN_01);
    for (const set of params.sets) {
      const table = json<Table>(set);
      for (const run of walls.filter((solid) => params.rings.runs.includes(runOf(solid)))) {
        const row = table.parts.find((made) => made.part === partOf(UNIT, run.name))!;
        const points = masked(readGlb(resolve(ROOT, dirname(set), row.file)));
        const got = read(run, points);
        expect(got.cuts, `${set} ${row.file}`).toBeGreaterThanOrEqual(LEAST);
        expect(got.faces, `${set} ${row.file}`).toBeGreaterThanOrEqual(LEAST);
        expect(got.cut, `${set} ${row.file}`).toBeLessThanOrEqual(OPEN_01);
        expect(got.face, `${set} ${row.file}`).toBeGreaterThanOrEqual(FACE_01);
        const even = read(run, points.map(([x, y, z]) => [x, y, z, 0.8]));
        expect(even.cut).toBeGreaterThan(OPEN_01);
      }
    }
  });
});
