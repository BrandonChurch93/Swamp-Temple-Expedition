// Every folder of built models that the page dresses has its table (the lead's ruling of Dec 3, 2026, 4:21 PM MT).
// The look asks, for each built model it dresses, for the table beside it (src/world/maps.ts, Sheets.dress): the
// one its unit names in the config (`units.<unit>.build.models`). The look file names no table of its own any
// more. A folder for which no unit names one gets no sheets at all, and a named table that does not lie there
// answers 404, which the browser writes to the console of the page: both are faults this test names.
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync, statSync } from 'node:fs';
import { dirname, posix, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { unitTablesOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { Sheets } from '../../src/world/maps.ts';
import { surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const look = readLook(read(config.look.file), config.look.lightGroups, (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id)));
const unitTables = unitTablesOf(config);
// The folder of the units' own tables is where the site's built models lie: the folder above the first of them.
const models = resolve(root, dirname(dirname(unitTables[0])));
const site = dirname(models);

describe('the tables beside the built models', () => {
  it('resolves every built model, including smaller sets, to the nearest declared table on disk', () => {
    const sheets = new Sheets({ table: async () => null, picture: async () => { throw new Error('not read'); } }, look.surfaces.sheets, unitTables);
    const tables = new Map(unitTables.map((table) => [posix.dirname(table), table]));
    const found = new Set<string>();
    function visit(dir: string): void {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = resolve(dir, entry.name);
        if (entry.isDirectory()) visit(path);
        if (!entry.isFile() || !entry.name.endsWith('.glb')) continue;
        const file = relative(root, path).split(sep).join('/');
        const folder = posix.dirname(file);
        found.add(folder);
        let nearest = folder;
        while (!tables.has(nearest) && nearest !== '.') nearest = posix.dirname(nearest);
        const name = sheets.tableNameOf(file);
        const base = sheets.tableFolderOf(file);
        if (!name || !base) throw new Error(`No unit table for ${file}`);
        const resolved = `public/${base}${name}`;
        expect(resolved, file).toBe(tables.get(nearest));
        expect(statSync(resolve(root, resolved)).isFile(), resolved).toBe(true);
      }
    }
    visit(models);
    expect(found.has('public/models/escape/made')).toBe(true);
    expect(found.has('public/models/escape/made/rough')).toBe(true);
  });

  it('requires the escape stone table and does not admit other nested model keys', () => {
    const key = 'units.escape.build.stone.models';
    expect(unitTablesOf({}, ['units.gate.build.stone.models', 'units.escape.build.other.models'])).toEqual([]);
    for (const stone of [{}, { models: 42 }]) {
      const broken = { units: { escape: { build: { stone } } } };
      expect(() => unitTablesOf(broken, [key])).toThrow(`\`${key}\` of the config is no path of a table of models.`);
    }
  });

  it('are named by a unit and stand in every folder that holds a built model: the look asks for the one its unit names beside each model it dresses', () => {
    const sheets = new Sheets({ table: async () => null, picture: async () => { throw new Error('not read'); } }, look.surfaces.sheets, unitTables);
    const folders = readdirSync(models, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    expect(folders.length).toBeGreaterThan(0);
    const without: string[] = [];
    for (const folder of folders) {
      const built = readdirSync(resolve(models, folder)).filter((name) => name.endsWith('.glb'));
      if (built.length === 0) continue;
      const address = `${models.slice(site.length + 1)}/${folder}/${built[0]}`;
      const table = sheets.tableNameOf(address.startsWith('public/') ? address : `public/${address}`);
      if (table === null) without.push(`${folder}/: no unit names a table`);
      else if (!existsSync(resolve(models, folder, table))) without.push(`${folder}/${table}`);
    }
    expect(without).toEqual([]);
  });
  it('hold no material the look file has no surface for: the look dresses a built model by the names of its materials, and a name it lacks is a loud failure on the page', () => {
    const have = new Set(surfaceNames(look));
    const without: string[] = [];
    let files = 0;
    for (const folder of readdirSync(models, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) {
      for (const name of readdirSync(resolve(models, folder)).filter((n) => n.endsWith('.glb'))) {
        // The first chunk of a binary glTF is its JSON: twelve bytes of header, then the chunk's length and kind.
        const file = openSync(resolve(models, folder, name), 'r');
        const head = Buffer.alloc(20);
        readSync(file, head, 0, head.length, 0);
        const json = Buffer.alloc(head.readUInt32LE(12));
        readSync(file, json, 0, json.length, head.length);
        closeSync(file);
        files += 1;
        const materials = (JSON.parse(json.toString('utf8')) as { materials?: { name?: string }[] }).materials ?? [];
        for (const material of materials) if (!have.has(String(material.name))) without.push(`${folder}/${name}: ${String(material.name)}`);
      }
    }
    expect(files).toBeGreaterThan(0);
    expect(without).toEqual([]);
  });
});
