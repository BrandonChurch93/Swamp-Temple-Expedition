// The made files and sheets of the causeway's folder that the scenes ask for on the route, by node: each is
// asked by an address the site serves, lies at that address, and reads as what it is (a model whose geometry
// unpacks and that asks for nothing outside itself; a table; a PNG sheet named by the table for a material of
// the model). Read from the public folder, which the build copies whole into the site; with HERO_SITE set to a
// built site's folder (`npm run build` writes `dist`), read from there as well: an address with no file there
// is a 404 on the page. No page is run and no picture is opened: a sheet is known by its first eight bytes.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { isPacked, plainModel, readGlb } from '../../src/build/pack-model.ts';
import { addressOfModel } from '../../src/core/models.ts';
import { PUBLIC_DIR } from '../../src/core/public-dir.ts';
import { Sheets, sheetsOf } from '../../src/world/maps.ts';
import { drawn, sources, stateIn, statesOnTheWay } from './checks.ts';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const MINE = `${PUBLIC_DIR}/models/causeway/`;
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const folders: { name: string; at: string }[] = [{ name: PUBLIC_DIR, at: join(ROOT, PUBLIC_DIR) }];
if (process.env.HERO_SITE) folders.push({ name: process.env.HERO_SITE, at: join(ROOT, process.env.HERO_SITE) });

type Model = { is: string; part: string; file?: string; files?: Record<string, string> };
/** Every file of the causeway's folder that a scene of the route asks for, with the units and tiers that ask. */
function asked(): Map<string, { units: Set<string>; tiers: Set<string>; parts: Set<string> }> {
  const out = new Map<string, { units: Set<string>; tiers: Set<string>; parts: Set<string> }>();
  for (const unit of Object.keys(sources.config.units)) {
    for (const id of statesOnTheWay(unit)) {
      for (const thing of drawn(unit, stateIn(unit, id)) as unknown as Model[]) {
        if (thing.is !== 'model') continue;
        for (const [tier, file] of Object.entries({ ...(thing.files ?? {}), drawn: thing.file ?? '' })) {
          if (!file.startsWith(MINE)) continue;
          const row = out.get(file) ?? { units: new Set(), tiers: new Set(), parts: new Set() };
          row.units.add(unit); row.parts.add(thing.part); if (tier !== 'drawn') row.tiers.add(tier);
          out.set(file, row);
        }
      }
    }
  }
  return out;
}

const tables = Object.values(sources.config.units).map((u) => (u as { build?: { models?: unknown } }).build?.models).filter((t): t is string => typeof t === 'string');
const sheets = new Sheets({ table: async () => null, picture: async () => { throw new Error('no picture is read here'); } }, { alphaCut01: 0.5, anisotropy: 1 }, tables);
const files = asked();
const lines: string[] = [];
const faults: string[] = [];

beforeAll(async () => { await MeshoptDecoder.ready; });

describe.each(folders)('the causeway\'s made files on the route, from $name', ({ name, at }) => {
  it('is a folder with files in it', () => {
    expect(existsSync(at), `${name} stands`).toBe(true);
    if (name !== PUBLIC_DIR) expect(existsSync(join(at, 'index.html')), `${name} is a built site`).toBe(true);
    expect(files.size).toBeGreaterThan(0);
  });

  it('serves every model the scenes ask for, its table and every sheet the table names for it', () => {
    const seen = new Set<string>();
    const say = (address: string, ok: boolean, words: string) => {
      if (!ok) faults.push(`${name}/${address}: ${words}`);
      if (seen.has(address)) return;
      seen.add(address);
      lines.push(`${ok ? 'loads' : 'STOP'}  ${name}/${address}  ${words}`);
    };
    for (const [file, row] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
      const who = `asked by ${[...row.units].join(', ')} at ${[...row.tiers].join(', ') || 'every tier, one file'}`;
      const address = addressOfModel(file);
      if (address === null) { say(file, false, `the scene's path is none the site serves; ${who}`); continue; }
      const path = join(at, address);
      if (!existsSync(path)) { say(address, false, `no file at the address (a 404); ${who}`); continue; }
      let materials: string[] = [];
      try {
        const bytes = readFileSync(path);
        const packed = isPacked(readGlb(bytes).json);
        const { json } = readGlb(packed ? plainModel(bytes, MeshoptDecoder) : bytes);
        const outside = [...(json.buffers ?? []), ...((json as { images?: { uri?: string }[] }).images ?? [])].filter((b) => typeof (b as { uri?: string }).uri === 'string' && !(b as { uri: string }).uri.startsWith('data:'));
        if (outside.length > 0) throw new Error(`it asks for ${outside.length} file(s) outside itself`);
        materials = ((json as { materials?: { name?: string }[] }).materials ?? []).map((m) => m.name ?? '');
        say(address, true, `model, ${bytes.length} bytes, ${packed ? 'packed, unpacks' : 'plain'}, ${(json.meshes ?? []).length} mesh(es); ${who}`);
      } catch (e) {
        say(address, false, `the file does not read as a model: ${String((e as Error).message).split('\n')[0]}; ${who}`);
        continue;
      }
      const tableName = sheets.tableNameOf(file);
      const beside = sheets.tableFolderOf(file);
      if (tableName === null || beside === null) { say(address, false, 'no unit names a table for its folder'); continue; }
      const tablePath = join(at, beside + tableName);
      if (!existsSync(tablePath)) { say(beside + tableName, false, 'no table at the address (a 404)'); continue; }
      let table: unknown;
      try { table = JSON.parse(readFileSync(tablePath, 'utf8')); say(beside + tableName, true, 'table, reads as JSON'); } catch (e) { say(beside + tableName, false, `the table does not read: ${String((e as Error).message)}`); continue; }
      for (const material of materials) {
        const entry = sheetsOf(table, material, file);
        if (entry === null) continue;
        for (const [kind, sheet] of Object.entries({ colour: entry.colour, normal: entry.normal, height: entry.height, colour2: entry.second?.colour ?? null, normal2: entry.second?.normal ?? null, height2: entry.second?.height ?? null })) {
          if (sheet === null) continue;
          const sheetPath = join(at, beside + sheet);
          if (!existsSync(sheetPath)) { say(beside + sheet, false, `no sheet at the address (a 404): ${kind} of "${material}" of ${address}`); continue; }
          const head = readFileSync(sheetPath).subarray(0, 8);
          say(beside + sheet, PNG.every((b, i) => head[i] === b), `sheet, ${kind} of "${material}", PNG by its first bytes`);
        }
      }
    }
    if (process.env.HERO_LINES) {
      mkdirSync(dirname(join(ROOT, process.env.HERO_LINES)), { recursive: true });
      writeFileSync(join(ROOT, process.env.HERO_LINES), `${lines.join('\n')}\n`);
    }
    console.log(`${name}: ${files.size} model files asked on the route; ${lines.filter((l) => l.startsWith(`loads  ${name}/`)).length} addresses load, ${lines.filter((l) => l.startsWith(`STOP  ${name}/`)).length} stop`);
    expect(faults.filter((f) => f.startsWith(`${name}/`))).toEqual([]);
  });
});
