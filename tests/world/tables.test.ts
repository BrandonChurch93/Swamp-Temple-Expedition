// Every folder of built models that the page dresses has its table (the lead's ruling of Dec 3, 2026, 4:21 PM MT).
// The look asks, for each built model it dresses, for the table beside it (src/world/maps.ts, Sheets.dress): the
// one its unit names in the config (`units.<unit>.build.models`). The look file names no table of its own any
// more. A folder for which no unit names one gets no sheets at all, and a named table that does not lie there
// answers 404, which the browser writes to the console of the page: both are faults this test names.
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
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
  it('are found for every built model in every folder however deep: each is read by the table a unit names in its own folder or else in the nearest folder above it, and that table lies there', () => {
    const sheets = new Sheets({ table: async () => null, picture: async () => { throw new Error('not read'); } }, look.surfaces.sheets, unitTables);
    // The folder of the models as the site serves it, and as the scenes name it from the root of the repo.
    const served = `${models.slice(site.length + 1)}/`;
    const fromRoot = `${site.slice(root.length + 1)}/${served}`;
    const without: string[] = [];
    const deeper: string[] = [];
    let files = 0;
    const walk = (within: string): void => {
      const entries = readdirSync(resolve(models, within), { withFileTypes: true });
      const built = entries.filter((e) => e.isFile() && e.name.endsWith('.glb')).map((e) => e.name).sort();
      if (built.length > 0 && within.split('/').length > 2) deeper.push(within);
      for (const name of built) {
        files += 1;
        const file = `${fromRoot}${within}${name}`;
        const table = sheets.tableNameOf(file);
        const beside = sheets.tableFolderOf(file);
        if (table === null || beside === null) {
          if (!without.includes(`${within}: no unit names a table`)) without.push(`${within}: no unit names a table`);
        } else if (!`${served}${within}`.startsWith(beside)) without.push(`${within}${name}: ${beside}${table} lies in no folder above the file`);
        else if (!existsSync(resolve(site, beside + table))) without.push(`${within}${name}: ${beside}${table}`);
      }
      for (const name of entries.filter((e) => e.isDirectory()).map((e) => e.name).sort()) walk(`${within}${name}/`);
    };
    walk('');
    expect(files).toBeGreaterThan(0);
    // The walk went under the first folders: a unit's smaller set, and a unit's made things, lie a folder or two deeper.
    expect(deeper.length).toBeGreaterThan(0);
    expect(without).toEqual([]);
  });
  it('are read for the escape\'s made things by the one table the unit names under its stone: the full set beside it, and the smaller set a folder deeper by the same table as its nearest above', async () => {
    const stone = (config.units as Record<string, { build: { stone?: { models?: unknown; files?: Record<string, unknown> } } }>).escape.build.stone!;
    const named = stone.models as string;
    expect(typeof named).toBe('string');
    expect(unitTables.filter((table) => table === named)).toEqual([named]);
    // The smaller set's own list of files is no table of sheets: the look does not read it as one.
    expect(typeof stone.files?.rough).toBe('string');
    expect(unitTables).not.toContain(stone.files?.rough);
    const fromRoot = `${site.slice(root.length + 1)}/`;
    expect(named.startsWith(fromRoot)).toBe(true);
    const tableName = basename(named);
    const tableFolder = `${dirname(named).slice(fromRoot.length)}/`;
    const fullFolder = dirname(named);
    const roughFolder = dirname(stone.files!.rough as string);
    // The smaller set lies under the table's folder, and holds the same shipped files by the same names.
    expect(roughFolder.startsWith(`${fullFolder}/`)).toBe(true);
    const builtIn = (folder: string) => readdirSync(resolve(root, folder)).filter((name) => name.endsWith('.glb')).sort();
    const full = builtIn(fullFolder);
    expect(full.length).toBeGreaterThan(0);
    expect(builtIn(roughFolder)).toEqual(full);
    const materialsOf = (path: string): string[] => {
      const bytes = readFileSync(resolve(root, path));
      return ((JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8')) as { materials?: { name?: string }[] }).materials ?? []).map((m) => String(m.name));
    };
    const asked: string[] = [];
    const sheets = new Sheets({
      table: async (address) => { asked.push(address); return JSON.parse(readFileSync(resolve(site, address.replace(/^\//, '')), 'utf8')); },
      picture: async (address) => { asked.push(address); throw new Error('no sheet is named for these files'); },
    }, look.surfaces.sheets, unitTables);
    let dressed = 0;
    for (const folder of [fullFolder, roughFolder]) {
      for (const name of full) {
        const file = `${folder}/${name}`;
        expect(sheets.tableNameOf(file), file).toBe(tableName);
        expect(sheets.tableFolderOf(file), file).toBe(tableFolder);
        for (const material of materialsOf(file)) {
          const surface = new THREE.MeshStandardMaterial({ name: material });
          sheets.dress(file, surface, material);
          dressed += 1;
        }
      }
    }
    await sheets.settled();
    expect(dressed).toBeGreaterThan(0);
    // Neither folder is left out, and the one table is asked for once: it names no sheet, so no picture is asked.
    expect(sheets.without).toEqual([]);
    expect(asked).toEqual([tableFolder + tableName]);
  });
});
