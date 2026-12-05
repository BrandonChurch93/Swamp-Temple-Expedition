// The made shapes of the flooded room: each thing that a made file is handed in for is drawn once as that file,
// where the state has its thing, both sets lie beside their tables byte for byte, the table is the one the config
// names, and each row of parts.json that hands a file in reads built by script. Each check fails on a broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { thingsOf } from '../logrun/blockout.ts';
import { drawing } from './draw.ts';
import { bake, builtOf, greyOf, handedIn, handedInBy, madeFaults, withMade } from './made.ts';
import { mechanism, sinkersOf, system, UNIT, type FloodedSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const showcase = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as {
  repo: { hostedFileMaxMb: number }; tiers: Record<string, unknown>;
  tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; folders: { scenes: string } } };
  units: Record<string, { build: { models: string; files?: Record<string, string> } }>;
};
const tablePath = showcase.units[UNIT].build.models;
const folder = tablePath.slice(0, tablePath.lastIndexOf('/'));
const built = Object.keys(showcase.tools.parts.madeBy).find((state) => showcase.tools.parts.madeBy[state].includes(showcase.tools.parts.scriptMade))!;
const drawFile = `${showcase.tools.parts.folders.scenes}/${UNIT}/draw.ts`;
const waits = Object.keys(showcase.tools.parts.madeBy)[0];
const file = JSON.parse(readFileSync(resolve(__dirname, 'parts.json'), 'utf8')) as { unit: string; parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch?: string; commit?: string; path?: string } } }[] };
const models = (list: DrawList): BuiltModel[] => list.flatMap((t) => (t.is === 'model' ? [t] : []));
const sunkSlot: FloodedSlot = { ...mechanism.rest(world), sunk: true, share: 1 };
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');

describe('the made shapes of the flooded room', () => {
  it('draws each thing that a made file is handed in for once, as that file and as no stand-in, where the bake built it', () => {
    const list = drawing.draw(undefined, 0, world);
    expect(handedIn.length).toBeGreaterThan(0);
    expect(bake.unit).toBe(UNIT);
    expect(madeFaults(sources, list)).toEqual([]);
    expect(standInsOf(list).filter((t) => handedIn.some((row) => row.part === t.part))).toEqual([]);
    for (const m of models(list)) expect(m.pose.p, m.part).toEqual([0, 0, 0]);
    // Every thing of the layout is still drawn once: as its made file or as its stand-in.
    for (const thing of thingsOf(sources, UNIT)) expect(list.filter((t) => 'part' in t && t.part === thing.part).length, thing.part).toBe(1);
  });
  it('fails on a broken copy: a made shape left out, drawn twice, drawn grey beside its file, turned, from another file, and one not handed in', () => {
    const list = drawing.draw(undefined, 0, world);
    const one = models(list)[0];
    expect(madeFaults(sources, list.filter((t) => t !== one))).not.toEqual([]);
    expect(madeFaults(sources, [...list, one])).not.toEqual([]);
    expect(madeFaults(sources, greyOf(sources, list))).not.toEqual([]);
    expect(madeFaults(sources, list.map((t) => (t === one ? { ...one, pose: { ...one.pose, q: [0, 1, 0, 0] as [number, number, number, number] } } : t)))).not.toEqual([]);
    expect(madeFaults(sources, list.map((t) => (t === one ? { ...one, file: `${folder}/another.glb` } : t)))).not.toEqual([]);
    expect(madeFaults(sources, [...list, { ...one, part: `${one.part}-never-made` }])).not.toEqual([]);
  });
  it('moves a made shape as the state moves its thing: the far door down by the layout\'s travel once it is sunk, every one down with the temple', () => {
    const door = sinkersOf(sources, world.table).find((t) => handedIn.some((row) => row.part === t.part));
    expect(door).toBeDefined();
    const sunk = models(drawing.draw(sunkSlot, 0, world)).find((m) => m.part === door!.part)!;
    expect(sunk.pose.p).toEqual(door!.solid.travel);
    const rest = mechanism.rest(world);
    const downM = 3;
    const down = models(drawing.draw({ ...rest, sink: { ...(rest.sink ?? {}), downM } as NonNullable<FloodedSlot['sink']> }, 0, world));
    expect(down.length).toBe(handedIn.length);
    for (const m of down) expect(m.pose.p[1], m.part).toBeCloseTo(-downM, 9);
    // The grey reading of the checks gives each stand-in back where the state has it.
    const grey = standInsOf(greyOf(sources, drawing.draw(sunkSlot, 0, world))).find((s) => s.part === door!.part)!;
    expect(grey.pose.p).toEqual(door!.solid.centre.map((v, i) => v + door!.solid.travel![i]));
    // The broken copy: a door that stands while the state has it sunk.
    expect(builtOf(sources, door!.part)!.pose.p).not.toEqual(sunk.pose.p);
    expect(withMade(sources, greyOf(sources, drawing.draw(sunkSlot, 0, world)))).toEqual(drawing.draw(sunkSlot, 0, world));
  });
  it('has each made file of both sets beside its table, byte for byte, and a table with another length or a changed byte is caught', () => {
    const tables = [tablePath, ...Object.values(showcase.units[UNIT].build.files ?? {})];
    expect(tables.length).toBe(2);
    for (const tier of Object.keys(showcase.units[UNIT].build.files ?? {})) expect(Object.keys(showcase.tiers)).toContain(tier);
    const faults = (grow = 0, flip = false): string[] => tables.flatMap((path) => {
      const set = JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as typeof bake;
      const out: string[] = set.parts.map((p) => p.part).join() === bake.parts.map((p) => p.part).join() ? [] : [`${path}: not the parts of the full set`];
      for (const row of set.parts) {
        const bytes = new Uint8Array(readFileSync(resolve(ROOT, path, '..', row.file)));
        if (flip) bytes[bytes.length - 1] ^= 1;
        if (bytes.length !== row.bytes + grow) out.push(`${path}: ${row.file} is ${bytes.length} bytes, the table has ${row.bytes + grow}`);
        if (sha(bytes) !== row.sha256) out.push(`${path}: ${row.file} is not the file the table names`);
        if (bytes.length >= showcase.repo.hostedFileMaxMb * 1024 * 1024) out.push(`${path}: ${row.file} is too large to host`);
      }
      return out;
    });
    expect(faults()).toEqual([]);
    expect(faults(1)).not.toEqual([]);
    expect(faults(0, true)).not.toEqual([]);
  });
  it('reads the table the config names (`units.<unit>.build.models`), and a table read from another place is caught', () => {
    const code = readFileSync(resolve(__dirname, 'made.ts'), 'utf8');
    const importedTable = (text: string): string[] => [...text.matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));
    expect(importedTable(code)).toEqual([tablePath]);
    expect(JSON.parse(readFileSync(resolve(ROOT, tablePath), 'utf8')).parts).toEqual(bake.parts);
    expect(importedTable(code.replace(/^import table from '[^']+';$/m, "import table from './models.json';"))).not.toEqual([tablePath]);
  });
  it('keeps a row for each made file handed in that names the file, the table and the drawing, and whose word and making agree; a broken row is caught', () => {
    const builtFaults = (rows: typeof file.parts): string[] => rows.flatMap((row) => {
      const made = handedInBy({ parts: rows }).find((r) => r.part === row.id);
      if (!made) return row.state === built ? [`${row.id}: it reads built and no made file is handed in for it`] : [];
      const out: string[] = [];
      if (!row.madeOf.files.includes(tablePath) || !row.madeOf.files.includes(drawFile)) out.push(`${row.id}: its row does not name the bake's table and the drawing`);
      if (!row.madeOf.files.every((f) => existsSync(resolve(ROOT, f)))) out.push(`${row.id}: a file of its row is not there`);
      const script = row.madeOf.script;
      // A row's word is the lead's (note n2650 of Dec 4, 2026, 8:52 PM MT). While it waits it reads the first state, made
      // as a stand-in, and names no script; once it reads built it is made by script and names the script's branch, commit and path.
      if (row.state === waits) { if (row.madeOf.by !== waits || script !== undefined) out.push(`${row.id}: it reads ${waits} and is not made as one, or names a script`); }
      else if (row.state !== built || row.madeOf.by !== showcase.tools.parts.scriptMade || !script?.branch || !script?.commit || !script?.path) out.push(`${row.id}: it does not read ${built} by a script it names`);
      return out;
    });
    expect(file.unit).toBe(UNIT);
    expect(builtFaults(file.parts)).toEqual([]);
    expect(handedIn.length).toBe(bake.parts.length);
    const first = file.parts.findIndex((row) => handedIn.some((r) => r.part === row.id));
    const withFirst = (change: (row: (typeof file.parts)[number]) => (typeof file.parts)[number]): typeof file.parts => file.parts.map((row, i) => (i === first ? change(JSON.parse(JSON.stringify(row))) : row));
    expect(builtFaults(withFirst((row) => ({ ...row, state: 'stand-in' })))).not.toEqual([]);
    // A row that waits and names its made file: called built on no word, or given a script, it is caught.
    const waiting = file.parts.findIndex((row) => row.state === waits && handedIn.some((r) => r.part === row.id));
    expect(waiting).toBeGreaterThan(-1);
    expect(builtFaults(file.parts.map((row, i) => (i === waiting ? { ...row, state: built } : row)))).not.toEqual([]);
    expect(builtFaults(file.parts.map((row, i) => (i === waiting ? { ...row, madeOf: { ...row.madeOf, script: { branch: 'b', commit: 'c', path: 'p' } } } : row)))).not.toEqual([]);
    expect(builtFaults(withFirst((row) => ({ ...row, madeOf: { ...row.madeOf, files: row.madeOf.files.filter((f) => f !== tablePath) } })))).not.toEqual([]);
    expect(builtFaults(withFirst((row) => ({ ...row, madeOf: { ...row.madeOf, script: {} } })))).not.toEqual([]);
    const grey = file.parts.findIndex((row) => !handedIn.some((r) => r.part === row.id));
    expect(builtFaults(file.parts.map((row, i) => (i === grey ? { ...row, state: built } : row)))).not.toEqual([]);
  });
});
