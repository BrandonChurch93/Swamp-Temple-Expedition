// The files' side of `npm run sheet -- --unit <unit>`: reads the unit's sheet, the config, the layout and the kit's files the sheet copies
// from, has unit-sheet-core.mjs make the sheet again, and writes it where it stood. With a fault nothing is written.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, normalize } from 'node:path';
import { CONFIG_FILE, ROOT } from './config.mjs';
import { sheetAgain } from './unit-sheet-core.mjs';

/** Where the units' sheets lie (`kit/05-ARCHITECTURE.md`, Folders: "`kit/sheets/<unit>.md` is a unit's sheet"): a path of the kit that no key of the config holds. */
export const SHEETS = 'kit/sheets';

/** The files of the repo on disk, as the command reads and writes them: a path outside the repo reads as not there. */
export function repoFiles(root = ROOT) {
  const inside = (path) => { const at = normalize(path); return isAbsolute(at) || at.startsWith('..') ? null : join(root, at); };
  return {
    read: (path) => { const at = inside(path); return at !== null && existsSync(at) ? readFileSync(at, 'utf8') : null; },
    write: (path, text) => { writeFileSync(inside(path), text); },
  };
}

/** Makes the sheet of `unit` again. Returns `{ code, lines, file, moved, faults }`; `check` writes nothing and gives 1 where the sheet would move. `files` is the repo (a test hands in one held in memory). */
export function runUnitSheet({ unit, check = false, files = repoFiles() }) {
  if (typeof unit !== 'string' || !/^[a-z][a-z0-9-]*$/.test(unit)) return { code: 1, lines: ['Give --unit <unit>, a unit of units, as its id.'], file: null, moved: [], faults: [] };
  const { read } = files;
  const file = `${SHEETS}/${unit}.md`;
  const sheet = read(file);
  const config = read(CONFIG_FILE);
  if (config === null) return { code: 1, lines: [`${CONFIG_FILE} cannot be read`], file, moved: [], faults: [] };
  const layoutFile = JSON.parse(config).world?.layout?.path;
  const layout = typeof layoutFile === 'string' ? read(layoutFile) : null;
  if (layout === null) return { code: 1, lines: [`the layout that world.layout.path names cannot be read`], file, moved: [], faults: [] };
  // A sheet is first written by its unit's owner, who chooses what of the kit it gathers; the tool makes an existing sheet again and writes no first one.
  if (sheet === null) return { code: 1, lines: [`${file} is not there: the unit's owner writes a sheet first (kit/05-ARCHITECTURE.md, Folders); this command makes a sheet again, it writes no first one`], file, moved: [], faults: [] };
  const got = sheetAgain({ sheet, unit, config, layout, paths: { config: CONFIG_FILE, layout: layoutFile }, readFile: read });
  if (got.faults.length) return { code: 1, lines: [`${file} is not made again, and nothing is written: ${got.faults.length} fault(s)`, ...got.faults], file, moved: got.moved, faults: got.faults };
  const heldSays = `${got.held} line(s) copied from the kit's files stand there at their line numbers`;
  if (got.moved.length === 0) return { code: 0, lines: [`${file} made again holds the same bytes: every block copied from ${CONFIG_FILE} and ${layoutFile} is as the tree has it; ${heldSays}`], file, moved: [], faults: [] };
  if (check) return { code: 1, lines: [`${file} is behind the tree in ${got.moved.length} block(s): ${got.moved.join('; ')}. Nothing is written (--check); \`npm run sheet -- --unit ${unit}\` makes it again`], file, moved: got.moved, faults: [] };
  files.write(file, got.text);
  return { code: 0, lines: [`${file} is made again: ${got.moved.length} block(s) moved to what the tree has: ${got.moved.join('; ')}; ${heldSays}; no other line moved`], file, moved: got.moved, faults: [] };
}
