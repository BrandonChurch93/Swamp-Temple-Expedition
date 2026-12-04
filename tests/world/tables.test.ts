// Every folder of built models that the page dresses holds its table (the lead's ruling of Dec 3, 2026, 4:21 PM MT).
// The look asks, for each built model it dresses, for the table beside it (src/world/maps.ts, Sheets.dress): the
// one its unit names (`units.<unit>.build.models`), else the look file's `surfaces.sheets.tableFile`. A folder
// without it answers 404, and the browser writes that to the console of the page. This test stands until every
// unit with models names its table and the fallback is taken out.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { unitTablesOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { Sheets } from '../../src/world/maps.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const look = readLook(read(config.look.file), config.look.lightGroups, (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id)));
const unitTables = unitTablesOf(config);
// The folder of the units' own tables is where the site's built models lie: the folder above the first of them.
const models = resolve(root, dirname(dirname(unitTables[0])));
const site = dirname(models);

describe('the tables beside the built models', () => {
  it('stand in every folder that holds a built model: the look asks for one beside each model it dresses, and a folder without it is a 404 on the page', () => {
    const sheets = new Sheets({ table: async () => null, picture: async () => { throw new Error('not read'); } }, look.surfaces.sheets, unitTables);
    const folders = readdirSync(models, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    expect(folders.length).toBeGreaterThan(0);
    const without: string[] = [];
    for (const folder of folders) {
      const built = readdirSync(resolve(models, folder)).filter((name) => name.endsWith('.glb'));
      if (built.length === 0) continue;
      const address = `${models.slice(site.length + 1)}/${folder}/${built[0]}`;
      const table = sheets.tableNameOf(address.startsWith('public/') ? address : `public/${address}`);
      if (!existsSync(resolve(models, folder, table))) without.push(`${folder}/${table}`);
    }
    expect(without).toEqual([]);
  });
});
