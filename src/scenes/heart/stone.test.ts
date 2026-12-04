// The made stone of the heart (./stone.ts; the lead's note n2500 of Dec 4, 2026, 2:38 PM MT, a first built pass):
// the table the config names is the one the code reads; every row of it is a file the drawer reads as it stands,
// its bytes the table's, its surfaces the look's; every file lies in its own thing's box of world/layout.json,
// the box turned as the layout turns it, within the share the config lets a block stand proud; the page draws
// each handed-in file at every state of the route in the place of its thing's grey box and never both, lower by
// what the temple took it down; the smaller set names the same things; and a made file whose row of parts.json
// does not name it is not handed in. Nothing here judges how the stone looks.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { areaOf, partOf } from '../area.ts';
import { ROOT, drawn, sources, stateIn, wayStates } from '../../../tests/scenes/checks.ts';
import { pointsOf, readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { bake, handedIn, handedInBy, stoneOf, type Made } from './stone.ts';
import { UNIT } from './system.ts';
import rows from './parts.json';

interface Solid { name: string; kind: string; centre: number[]; size?: number[]; turn_y_deg?: number }
const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; look: { file: string }; units: Record<string, { build: { stone: { models: string; files: Record<string, string>; proudM: number } } }> }>('config', 'showcase.json');
const stone = config.units[UNIT].build.stone;
const surfaces = json<{ surfaces: { byName: Record<string, unknown> } }>(config.look.file).surfaces.byName;
const solids = areaOf(sources, UNIT).solids as Solid[];
const solidOfPart = (part: string): Solid | undefined => solids.filter((solid) => partOf(UNIT, solid.name) === part)[0];
const modelsOf = (list: DrawList): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model');
/** What a file of code imports as its table, as a path from the root of the repo. */
const importedTable = (code: string): string[] => [...code.matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));

/** Every point of a file as it stands there. */
const allPoints = (glb: Glb): number[][] => {
  const nodes = glb.json.nodes ?? [];
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  return nodes.flatMap((node, i) => (children.has(i) ? [] : pointsOf(glb, node.name ?? '')));
};
/**
 * The lowest and highest corner of a file's points in its thing's own square frame: each point turned back about
 * the thing's upright by what the layout turns the thing (src/core/draw.ts, turnAboutY), so that a turned box of
 * the layout is measured as the box it is.
 */
function squareBounds(points: number[][], solid: Solid | undefined): { min: number[]; max: number[] } {
  const t = -((solid?.turn_y_deg ?? 0) * Math.PI) / 180;
  const c = solid?.centre ?? [0, 0, 0];
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  for (const p of points) {
    const [x, z] = [p[0] - c[0], p[2] - c[2]];
    const q = [c[0] + x * Math.cos(t) + z * Math.sin(t), p[1], c[2] - x * Math.sin(t) + z * Math.cos(t)];
    q.forEach((v, i) => { min[i] = Math.min(min[i], v); max[i] = Math.max(max[i], v); });
  }
  return { min, max };
}

/** The faults of one made file against its thing's box: how far its lowest and highest corner stand out of the box, over what the config lets a block stand proud. */
function boxFaults(row: Made, min: number[], max: number[], proudM: number): string[] {
  const solid = solidOfPart(row.part);
  if (!solid || !solid.size) return [`${row.part}: no box of the layout under this part id`];
  const out = [0, 1, 2].map((i) => Math.max((solid.centre[i] - solid.size![i] / 2) - min[i], max[i] - (solid.centre[i] + solid.size![i] / 2)));
  const faults = out.flatMap((v, i) => (v > proudM ? [`${row.part}: stands ${v} m out of its box on axis ${i}`] : []));
  // And it fills its box: no side of the box is left bare by more than the same share.
  const short = [0, 1, 2].map((i) => Math.max(min[i] - (solid.centre[i] - solid.size![i] / 2), (solid.centre[i] + solid.size![i] / 2) - max[i]));
  return [...faults, ...short.flatMap((v, i) => (v > proudM ? [`${row.part}: falls ${v} m short of its box on axis ${i}`] : []))];
}

describe('the made stone of the heart', () => {
  it('reads the table the config names (`units.heart.build.stone.models`), and a table read from another place is caught', () => {
    const code = readFileSync(resolve(__dirname, 'stone.ts'), 'utf8');
    expect(importedTable(code)).toEqual([stone.models]);
    expect(importedTable(code.replace(/^import table from '[^']+';$/m, "import table from '../../../public/models/heart/models.json';"))).not.toEqual([stone.models]);
    expect(bake.unit).toBe(UNIT);
    expect(bake.parts.length).toBeGreaterThan(0);
  });

  it('names for every row a binary glTF 2 beside the table, its bytes and its hash the table\'s, under the hosted size, wearing only surfaces the look holds; and a changed byte is caught', () => {
    const folder = dirname(stone.models);
    const parts = new Set<string>();
    for (const row of bake.parts) {
      expect(parts.has(row.part), `${row.part} twice`).toBe(false);
      parts.add(row.part);
      const path = resolve(ROOT, folder, row.file);
      expect(existsSync(path), row.file).toBe(true);
      const data = readFileSync(path);
      expect(data.length, row.file).toBe(row.bytes);
      expect(data.length, row.file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      expect(createHash('sha256').update(data).digest('hex'), row.file).toBe(row.sha256);
      const glb = readGlb(path);
      expect(glb.magic, row.file).toBe('glTF');
      expect(glb.version, row.file).toBe(2);
      expect(glb.json.extensionsRequired ?? [], row.file).toEqual([]);
      expect((glb.json.materials ?? []).map((m) => m.name).sort(), row.file).toEqual([...row.materials].sort());
      expect(row.materials.filter((name) => !(name in surfaces)), row.file).toEqual([]);
      expect(row.materials.length, row.file).toBeGreaterThan(0);
    }
    // Red on a broken copy: one byte of a file changed is not the table's hash.
    const first = bake.parts[0];
    const broken = Buffer.from(readFileSync(resolve(ROOT, folder, first.file)));
    broken[broken.length - 1] ^= 1;
    expect(createHash('sha256').update(broken).digest('hex')).not.toBe(first.sha256);
  });

  it('lays every file in its own thing\'s box of the layout, no farther out of it and no shorter of it than the config lets a block stand proud; a file moved or under another thing\'s id is caught', () => {
    const folder = dirname(stone.models);
    expect(stone.proudM).toBeGreaterThan(0);
    const bounds = new Map(bake.parts.map((row) => [row.part, squareBounds(allPoints(readGlb(resolve(ROOT, folder, row.file))), solidOfPart(row.part))]));
    // Some thing of the heart is turned by the layout, so that the turning back is tried.
    expect(bake.parts.some((row) => (solidOfPart(row.part)?.turn_y_deg ?? 0) !== 0)).toBe(true);
    for (const row of bake.parts) {
      const b = bounds.get(row.part)!;
      expect(boxFaults(row, b.min, b.max, stone.proudM), row.part).toEqual([]);
    }
    // Red on a broken copy: a turned thing's file measured without turning it back stands out of its box.
    const turnedRow = bake.parts.filter((row) => ((solidOfPart(row.part)?.turn_y_deg ?? 0) % 90) !== 0)[0];
    const unturned = squareBounds(allPoints(readGlb(resolve(ROOT, folder, turnedRow.file))), { ...solidOfPart(turnedRow.part)!, turn_y_deg: 0 });
    expect(boxFaults(turnedRow, unturned.min, unturned.max, stone.proudM)).not.toEqual([]);
    // Red on broken copies: the file a metre to one side; the file under another thing's part id; a part id of no thing.
    const [a, other] = [bake.parts[0], bake.parts[bake.parts.length - 1]];
    const b = bounds.get(a.part)!;
    expect(boxFaults(a, b.min.map((v, i) => v + (i === 0 ? 1 : 0)), b.max.map((v, i) => v + (i === 0 ? 1 : 0)), stone.proudM)).not.toEqual([]);
    expect(boxFaults({ ...a, part: other.part }, b.min, b.max, stone.proudM)).not.toEqual([]);
    expect(boxFaults({ ...a, part: `${a.part}-of-no-thing` }, b.min, b.max, stone.proudM)).not.toEqual([]);
  });

  it('is drawn at every state of the route: each handed-in file once, under its thing\'s part id, with no pose, and no grey box of that thing beside it; a made file whose row of parts.json does not name it is not handed in', () => {
    expect(handedIn.length).toBe(bake.parts.length);
    const modelsAt = (downM: number): BuiltModel[] => handedIn.map((row) => stoneOf(sources, row.part, downM)!);
    const models = modelsAt(0);
    expect(models.map((m) => m.part)).toEqual(handedIn.map((row) => row.part));
    const states = wayStates();
    expect(states.length).toBeGreaterThan(1);
    const byPart = (a: BuiltModel, b: BuiltModel): number => a.part.localeCompare(b.part);
    for (const state of states) {
      const at = stateIn(UNIT, state);
      const downM = (at.slots[UNIT] as { sink?: { downM: number } } | undefined)?.sink?.downM ?? 0;
      const list = drawn(UNIT, at);
      const files = new Set(models.map((m) => m.file));
      expect(modelsOf(list).filter((m) => files.has(m.file)).sort(byPart), state).toEqual(modelsAt(downM).sort(byPart));
      expect(standInsOf(list).filter((s) => models.some((m) => m.part === s.part)).map((s) => s.part), state).toEqual([]);
    }
    expect(stoneOf(sources, `${handedIn[0].part}-of-no-thing`)).toBeUndefined();
    expect(stoneOf(sources, handedIn[0].part, 1)?.pose.p).toEqual([0, -1, 0]);
    for (const m of models) {
      expect(m.unit).toBe(UNIT);
      expect(m.standIn).toBe(false);
      expect(m.pose).toEqual({ p: [0, 0, 0], q: [0, 0, 0, 1] });
      expect(existsSync(resolve(ROOT, m.file)), m.file).toBe(true);
    }
    // Red on a broken copy: a row that no longer names the made file hands nothing in for its part, and the others stay.
    const first = handedIn[0];
    const without = { parts: rows.parts.map((row) => (row.id === first.part ? { ...row, madeOf: { ...row.madeOf, files: row.madeOf.files.filter((f) => !f.endsWith(`/${first.file}`)) } } : row)) };
    expect(handedInBy(without).map((row) => row.part)).toEqual(handedIn.filter((row) => row.part !== first.part).map((row) => row.part));
    expect(handedInBy({ parts: [] })).toEqual([]);
  });

  it('names in each smaller set the same things under the same file names, each a file beside its table and no heavier than the full set\'s; a set that lacks a thing is caught', () => {
    const full = bake.parts.map((row) => `${row.part} ${row.file}`).sort();
    expect(Object.keys(stone.files).length).toBeGreaterThan(0);
    for (const [tier, path] of Object.entries(stone.files)) {
      const small = json<{ unit: string; parts: Made[]; triangles: number }>(path);
      expect(small.unit, tier).toBe(UNIT);
      expect(small.parts.map((row) => `${row.part} ${row.file}`).sort(), tier).toEqual(full);
      expect(small.parts.slice(1).map((row) => `${row.part} ${row.file}`).sort(), tier).not.toEqual(full);
      expect(small.triangles, tier).toBeLessThanOrEqual(bake.triangles);
      for (const row of small.parts) {
        const file = resolve(ROOT, dirname(path), row.file);
        expect(existsSync(file), `${tier}: ${row.file}`).toBe(true);
        expect(statSync(file).size, `${tier}: ${row.file}`).toBe(row.bytes);
      }
      for (const m of handedIn.map((row) => stoneOf(sources, row.part)!)) expect(m.files?.[tier], `${tier}: ${m.part}`).toBe(`${dirname(path)}/${m.file.slice(m.file.lastIndexOf('/') + 1)}`);
    }
  });
});
