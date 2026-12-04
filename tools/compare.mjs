// npm run compare: puts a frame beside its picture, a key of the final picture set, both unmarked, to
// out/work/compare/ (kit/05-ARCHITECTURE.md, The helper commands; kit/07-QUALITY-BAR.md, Judged views).
//   npm run compare -- --view boardwalk.test --still <png>   the view's still beside its picture; a view that stands
//                                                           beside none is put beside its look targets
//   npm run compare -- --key S08 --still <png>               a compare still (R1): a frame beside a further picture
//   --number NN   name the file by export.files (unitStill, or unitStillLookTargets), for a status or a review stop
//   --full        every picture at its own size (default: fitted so that the whole is no wider than tools.pictures.largestUnscaledPx)
//   --names a,b   other names for the bands (a pack's neutral names)      --font <file>
// The pictures stand side by side on a plain ground. No line, number, cell or ruler is drawn on or across a
// picture; a name stands in the plain band under its picture, never on it.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, sha256Of, sha256OfFile, writeJson } from './lib/record.mjs';
import { fittedSize, holdsUnmarked, scaled } from './lib/picture-core.mjs';
import { picturesSettings, readPicture, sheetWithNames, writePicture } from './lib/picture-run.mjs';
import { compareFileName, compareKey, compareNames, comparePlan, stillSays } from './lib/judge-core.mjs';

export function runCompare(config, { view, key, still, number, full = false, names, font }) {
  const settings = picturesSettings(config);
  if (!still || !existsSync(rootPath(still))) throw new Error(`--still ${still ?? ''}: no such file. Draw it first: npm run still -- --view <view>`);
  const plan = view ? comparePlan(config, view) : { view: null, unit: null, unitName: null, beside: [compareKey(config, key)], lookTargets: false, pattern: null };
  const sources = [{ what: 'still', file: still }, ...plan.beside.map((b) => ({ what: b.key, file: b.file }))];
  const read = sources.map((s) => readPicture(s.file));
  const cellMost = Math.floor((settings.largestUnscaledPx - settings.gapPx * (read.length + 1)) / read.length);
  const shown = read.map((p) => (full ? p : scaled(p, fittedSize(p, { width: cellMost, height: p.height }))));
  // A still that the page drew as a stand-in is named as one: its own record, beside it, says so.
  // The same record says which view the still is of and the state of the world it was drawn in; the gate of
  // Phase 3 holds that state against views.<view>.state.
  let beside = null;
  try { beside = JSON.parse(readFileSync(rootPath(still.replace(/\.png$/i, '.json')), 'utf8')); } catch { beside = null; }
  const { standIn, says: standInSays, still: stillOf, refuse } = stillSays(beside, sha256OfFile(rootPath(still)));
  // A working still (drawn at a tick asked for, not in the state its view names) is put beside no picture.
  if (refuse) throw new Error(`${still}: ${refuse} Nothing is written.`);
  const own = names ?? (view ? compareNames(plan) : ['the build', `the picture: ${key}`]);
  const bandNames = names || !standIn ? own : [`${own[0]}, a stand-in`, ...own.slice(1)];
  if (bandNames.length !== shown.length) throw new Error(`--names gives ${bandNames.length} name(s) for ${shown.length} pictures`);
  const sheet = sheetWithNames(shown, bandNames, settings, { fontFlag: font, scratch: join(settings.folders.compare, 'scratch') });
  // The proof that nothing lies on a picture: each one is found again in the sheet, byte for byte.
  sheet.places.forEach((place, i) => { if (!holdsUnmarked(sheet, place, shown[i])) throw new Error(`the sheet does not hold picture ${i + 1} unchanged: nothing is written`); });
  const base = number !== undefined && plan.pattern ? compareFileName(plan.pattern, { unitName: plan.unitName, number, width: sheet.width, height: sheet.height }) : `compare-${view ?? key}.png`;
  const file = join(settings.folders.compare, base);
  const png = writePicture(file, sheet);
  const record = makeRecord('compare', {
    file, sha256: sha256Of(png), width: sheet.width, height: sheet.height, standIn, standInSays, still: stillOf, view: plan.view, unit: plan.unit, besideLookTargets: plan.lookTargets, fitted: !full,
    pictures: sources.map((s, i) => ({ what: s.what, file: s.file, sha256: sha256OfFile(rootPath(s.file)), ownSize: `${read[i].width}x${read[i].height}`, shownAt: `${shown[i].width}x${shown[i].height}`, place: sheet.places[i].picture, name: bandNames[i], nameIn: sheet.places[i].band })),
    unmarked: 'checked by code: each picture stands in the sheet byte for byte as it was fitted; names stand in the bands under them',
    font: sheet.font ?? null,
  });
  writeJson(rootPath(`${file}.json`), record);
  return { file, sheet, plan, record };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const { flags } = readFlags();
    if (typeof flags.view !== 'string' && typeof flags.key !== 'string') throw new Error('Give --view <view> or --key <key>, and --still <png>. Example: npm run compare -- --view boardwalk.test --still out/work/stills/view-boardwalk.test.png');
    const got = runCompare(readConfig(), { view: typeof flags.view === 'string' ? flags.view : null, key: flags.key, still: flags.still, number: typeof flags.number === 'string' ? flags.number : undefined, full: flags.full === true, names: typeof flags.names === 'string' ? flags.names.split(',') : undefined, font: flags.font });
    console.log(`compare: ${got.record.pictures.map((p) => `${p.what} (${p.ownSize} shown at ${p.shownAt})`).join(' beside ')}${got.plan.lookTargets ? ', its look targets: what it was made from, not a camera match' : ''}`);
    if (got.record.standIn) console.log('compare: STAND-IN: the still is a stand-in by its own record, and its name in the band says so. A stand-in is never shown at a review stop.');
    if (got.record.standIn === null) console.log(`compare: ${got.record.standInSays}. Whether the still is a stand-in is not known, and the gate takes no such comparison.`);
    console.log(`compare: ${got.sheet.width}x${got.sheet.height}, side by side and unmarked, names in the bands under the pictures -> ${got.file}`);
  } catch (error) { console.error(`compare: ${error.message}`); process.exit(1); }
}
