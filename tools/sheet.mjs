// npm run sheet: makes a contact sheet of stills, to out/work/sheets/ (kit/05-ARCHITECTURE.md, The helper commands).
//   npm run sheet -- --stills a.png,b.png,c.png      or   --dir <folder> (its PNGs, by name)
//   --columns N   --cell <px> (the side a still is fitted into)   --name <name>   --names a,b,c   --no-names   --font <file>
// The stills stand side by side on a plain ground, each fitted whole and unmarked. No line, number, cell or ruler
// is drawn on or across a picture; a still's name stands in the plain band under it, never on it.
//   npm run sheet -- --unit <unit> [--check]   makes the unit's sheet of words again (kit/sheets/<unit>.md) from the config, the layout and
//   the kit's lines it copies; it is no picture. With --check nothing is written and the command ends 1 where the sheet would move.
import { existsSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, sha256Of, sha256OfFile, writeJson } from './lib/record.mjs';
import { fittedSize, holdsUnmarked, scaled } from './lib/picture-core.mjs';
import { picturesSettings, readPicture, sheetWithNames, writePicture } from './lib/picture-run.mjs';
import { runUnitSheet } from './lib/unit-sheet-run.mjs';

export function runSheet(config, { stills, columns, cell, name = 'sheet', names, font }) {
  const settings = picturesSettings(config);
  if (!stills.length) throw new Error('no still to put on a sheet');
  for (const f of stills) if (!existsSync(rootPath(f))) throw new Error(`${f}: no such file`);
  const side = cell ?? settings.sheetCellPx;
  const shown = stills.map((f) => { const p = readPicture(f); return scaled(p, fittedSize(p, { width: side, height: side })); });
  const bandNames = names === null ? stills.map(() => null) : (names ?? stills.map((f) => basename(f).replace(/\.png$/i, '')));
  if (bandNames.length !== shown.length) throw new Error(`--names gives ${bandNames.length} name(s) for ${shown.length} stills`);
  const sheet = sheetWithNames(shown, bandNames, settings, { columns: columns ?? settings.sheetColumns, fontFlag: font, scratch: join(settings.folders.sheets, 'scratch') });
  sheet.places.forEach((place, i) => { if (!holdsUnmarked(sheet, place, shown[i])) throw new Error(`the sheet does not hold still ${i + 1} unchanged: nothing is written`); });
  const file = join(settings.folders.sheets, `${name}.png`);
  const png = writePicture(file, sheet);
  writeJson(rootPath(`${file}.json`), makeRecord('sheet', {
    file, sha256: sha256Of(png), width: sheet.width, height: sheet.height, columns: Math.min(columns ?? settings.sheetColumns, stills.length), cellPx: side,
    stills: stills.map((f, i) => ({ file: f, sha256: sha256OfFile(rootPath(f)), shownAt: `${shown[i].width}x${shown[i].height}`, place: sheet.places[i].picture, name: bandNames[i] })),
    unmarked: 'checked by code: each still stands in the sheet byte for byte as it was fitted; names stand in the bands under them',
    overLargestUnscaled: sheet.width > settings.largestUnscaledPx || sheet.height > settings.largestUnscaledPx,
  }));
  return { file, sheet, overLargest: sheet.width > settings.largestUnscaledPx || sheet.height > settings.largestUnscaledPx };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const { flags } = readFlags();
    if (flags.unit !== undefined) {
      const got = runUnitSheet({ unit: flags.unit, check: flags.check === true });
      for (const line of got.lines) (got.code === 0 ? console.log : console.error)(`sheet: ${line}`);
      process.exit(got.code);
    }
    let stills = typeof flags.stills === 'string' ? flags.stills.split(',') : [];
    if (typeof flags.dir === 'string') stills = stills.concat(readdirSync(rootPath(flags.dir)).filter((f) => /\.png$/i.test(f)).sort().map((f) => join(flags.dir, f)));
    if (!stills.length) throw new Error('Give --stills a.png,b.png or --dir <folder>.');
    const got = runSheet(readConfig(), { stills, columns: flags.columns ? Number(flags.columns) : undefined, cell: flags.cell ? Number(flags.cell) : undefined, name: typeof flags.name === 'string' ? flags.name : undefined, names: flags['no-names'] === true ? null : (typeof flags.names === 'string' ? flags.names.split(',') : undefined), font: flags.font });
    console.log(`sheet: ${stills.length} stills, ${got.sheet.width}x${got.sheet.height}, side by side and unmarked, names in the bands under them -> ${got.file}`);
    if (got.overLargest) console.log('sheet: it is larger than a reviewer sees unscaled (tools.pictures.largestUnscaledPx): use fewer columns or a smaller --cell before it goes into a pack.');
  } catch (error) { console.error(`sheet: ${error.message}`); process.exit(1); }
}
