// The dressing of the hall of roots, as the page draws it until the made shapes are judged: one grey box for each
// part, where the bake built it, against the wall or the pier it names, clear of the walker's way, stopping
// nobody and carrying no state. And the hall's made files: each is the file the bake's table names, the table is
// the one the config names, and together they keep under the rough tier's triangles. Each check fails on a broken
// copy of what it guards.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { partId, slotAt, statesOf, thingsOf } from '../logrun/blockout.ts';
import { bake, clearOf, dressing, dressingFaults, dressingStandIns, type Dressed } from './dressing.ts';
import { drawing } from './draw.ts';
import { mechanism, system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const body = sources.config.walk.bodyWidthM;
const atRest = (): ReturnType<typeof standInsOf> => standInsOf(drawing.draw(undefined, 0, world));
const config = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { repo: { hostedFileMaxMb: number }; budgets: { rough: { triangles: number } }; units: Record<string, { build: { models: string } }> };
/** The path of the bake's table, from the root of the repo: the config's. The files the table names lie beside it. */
const tablePath = config.units[UNIT].build.models;
const folder = resolve(ROOT, tablePath, '..');
/** What `dressing.ts` imports as its table, as a path from the root of the repo. */
const importedTable = (code: string): string[] => [...code.matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
/** A part of the dressing set elsewhere: its box moved by so many metres. */
const movedBy = (d: Dressed, by: readonly number[]): Dressed => ({ ...d, min: d.min.map((v, k) => v + by[k]), max: d.max.map((v, k) => v + by[k]) });
const withOne = (other: Dressed): Dressed[] => bake.dressing.map((d) => (d.part === other.part ? other : d));

describe('the dressing of the hall of roots', () => {
  it('is drawn as one grey box for each part where the bake built it, against the solid it names, inside the hall and clear of the walker\'s way', () => {
    expect(bake.dressing.length).toBeGreaterThan(0);
    expect(dressingFaults(sources, atRest(), body)).toEqual([]);
    expect(bake.unit).toBe(UNIT);
    for (const d of dressing) expect(d.part).toBe(partId(UNIT, d.name));
    // No part of the dressing is a thing of the layout: nothing of world/layout.json is drawn twice or moved by it.
    expect(thingsOf(sources, UNIT).filter((t) => dressing.some((d) => d.part === t.part || d.name === t.name))).toEqual([]);
  });
  it('fails on a broken copy: a part left out, one drawn twice, one drawn elsewhere than built, one off its wall, one in the wall, one in the walker\'s way, one outside the hall, one against a solid the layout has not', () => {
    const list = atRest();
    const first = bake.dressing[0];
    const mine = list.find((s) => s.part === first.part)!;
    const others = list.filter((s) => s !== mine);
    const drawnAs = (table: Dressed[]) => [...list.filter((s) => !table.some((d) => d.part === s.part)), ...dressingStandIns(sources, table)];
    const faultsOf = (table: Dressed[]): string[] => dressingFaults(sources, drawnAs(table), body, table);
    expect(dressingFaults(sources, others, body)).not.toEqual([]);
    expect(dressingFaults(sources, [...list, mine], body)).not.toEqual([]);
    expect(dressingFaults(sources, [...others, { ...mine, pose: { ...mine.pose, p: [mine.pose.p[0], mine.pose.p[1] + body, mine.pose.p[2]] as [number, number, number] } }], body)).not.toEqual([]);
    const deep = first.max[0] - first.min[0];
    const inward = first.min[0] + first.max[0] < 0 ? 1 : -1;
    // Off its wall by more than it is deep; and into the wall.
    expect(faultsOf(withOne(movedBy(first, [inward * (deep + body), 0, 0])))).not.toEqual([]);
    expect(faultsOf(withOne(movedBy(first, [-inward * body, 0, 0])))).not.toEqual([]);
    // Into the walker's way: set across the hall's middle line.
    expect(faultsOf(withOne({ ...first, min: [Math.min(first.min[0], -body), first.min[1], first.min[2]], max: [Math.max(first.max[0], body), first.max[1], first.max[2]] }))).not.toEqual([]);
    // Over the hall's roof.
    expect(faultsOf(withOne(movedBy(first, [0, 2 * (first.max[1] - first.min[1]), 0])))).not.toEqual([]);
    expect(faultsOf(withOne({ ...first, at: `${first.at}, twice` }))).not.toEqual([]);
    // And the measure itself: a leg that runs through a box is 0 m from it, one that passes beside it is as far off as it passes.
    expect(clearOf(first, [first.min[0] - body, 0, first.min[2]], [first.max[0] + body, 0, first.max[2]])).toBeCloseTo(0, 9);
    expect(clearOf(first, [first.max[0] + body, 0, first.min[2] - body], [first.max[0] + body, 0, first.max[2] + body])).toBeCloseTo(body, 6);
  });
  it('is no solid, no floor and nothing a hand reaches: nothing of the walk is named for it, at rest or at any state, and it is drawn the same at every state', () => {
    const named = (id: string): boolean => dressing.some((d) => id === d.part || id === d.name);
    expect(world.ground.solids.filter((s: { id: string }) => named(s.id))).toEqual([]);
    expect(world.ground.floors.filter((f: { id: string }) => named(f.id))).toEqual([]);
    for (const state of statesOf(world.table, sources, UNIT)) {
      const slot = slotAt(mechanism, world, sources.config.seed, state.id);
      expect(system.moving!(slot, 0, world).shapes.filter((m) => named(m.id)), state.id).toEqual([]);
      expect(dressingFaults(sources, standInsOf(drawing.draw(slot, 0, world)), body), state.id).toEqual([]);
    }
    // The broken copy of the first check: a list of solids that names a part of the dressing is caught by the same filter.
    expect([...world.ground.solids, { id: dressing[0].part }].filter((s: { id: string }) => named(s.id))).not.toEqual([]);
  });
  it('has every made file beside its table as the table names it, byte for byte, no file beside it that the table does not name, and all of them under the rough tier\'s triangles', () => {
    const faults = (rows: typeof bake.parts): string[] => rows.flatMap((row) => {
      const file = resolve(folder, row.file);
      const out: string[] = [];
      if (statSync(file).size !== row.bytes) out.push(`${row.file}: ${statSync(file).size} bytes on disk, ${row.bytes} in the table`);
      if (sha(readFileSync(file)) !== row.sha256) out.push(`${row.file}: not the bytes the table names`);
      if (statSync(file).size >= config.repo.hostedFileMaxMb * 1024 * 1024) out.push(`${row.file}: over the largest file the repo hosts`);
      return out;
    });
    expect(faults(bake.parts)).toEqual([]);
    expect(faults(bake.parts.map((row, i) => (i === 0 ? { ...row, bytes: row.bytes + 1 } : row)))).not.toEqual([]);
    expect(faults(bake.parts.map((row, i) => (i === 0 ? { ...row, sha256: sha(new Uint8Array([i])) } : row)))).not.toEqual([]);
    const tableName = relative(folder, resolve(ROOT, tablePath));
    const strays = (names: string[]): string[] => names.filter((name) => name !== tableName && !bake.parts.some((row) => row.file === name));
    expect(strays(readdirSync(folder))).toEqual([]);
    expect(strays([...readdirSync(folder), `${bake.parts[0].file}.old`])).not.toEqual([]);
    // Every file hangs on a part: a thing of the layout that the unit draws, or a part of the dressing.
    const known = new Set([...thingsOf(sources, UNIT).map((t) => t.part), ...dressing.map((d) => d.part)]);
    const orphans = (rows: typeof bake.parts): string[] => rows.filter((row) => !known.has(row.part)).map((row) => row.part);
    expect(orphans(bake.parts)).toEqual([]);
    expect(orphans([...bake.parts, { ...bake.parts[0], part: `${bake.parts[0].part}-twice` }])).not.toEqual([]);
    for (const d of dressing) expect(bake.parts.filter((row) => row.part === d.part).length, d.part).toBe(1);
    // The budget of the rough tier (the lead's note of Dec 3, 2026, 5:54 PM MT): met before the files are offered.
    const triangles = (rows: typeof bake.parts): number => rows.reduce((sum, row) => sum + row.triangles, 0);
    expect(triangles(bake.parts)).toBe(bake.triangles);
    expect(triangles(bake.parts)).toBeLessThanOrEqual(config.budgets.rough.triangles);
    expect(triangles([...bake.parts, { ...bake.parts[0], triangles: config.budgets.rough.triangles }])).toBeGreaterThan(config.budgets.rough.triangles);
  });
  it('reads the table the config names (`units.<unit>.build.models`), and a table read from another place is caught', () => {
    const code = readFileSync(resolve(__dirname, 'dressing.ts'), 'utf8');
    expect(importedTable(code)).toEqual([tablePath]);
    expect(JSON.parse(readFileSync(resolve(ROOT, tablePath), 'utf8'))).toEqual(JSON.parse(JSON.stringify(bake)));
    // The broken copy: the table of a folder beside the code.
    expect(importedTable(code.replace(/^import table from '[^']+';$/m, "import table from './dressing/models.json';"))).not.toEqual([tablePath]);
  });
});
