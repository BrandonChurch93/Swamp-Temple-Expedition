// npm run measure: takes the measures of kit/07-QUALITY-BAR.md, Measures, to out/work/measure/.
//   npm run measure -- --view boardwalk.test --still <png>   the patches of the view's still against the same patches of its picture
//   npm run measure -- --list                               the measures of the kit's table and which command takes each
//   npm run measure -- --texels --view boardwalk.look        the texture detail of a judged view, read in the `texels` view of the built
//                                                           page at the film tier for the format of the scene stills: text only, no file
//                                                           (tools/lib/texels-core.mjs; the lead's ruling TX-1 of Dec 14, 2026). It is no
//                                                           gate of the whole test run: it says truly what the world holds today
//   npm run measure -- --texels --take whole                 the texture detail over a whole take of the performer (stage B; the lead's
//                                                           ruling TX-2 of Dec 14, 2026, point 9; tools/lib/texels-take.mjs): two passes
//                                                           of small frames at the film tier; text only, no pass line, in no gate; its
//                                                           record, which lets a stopped run go on, lies in out/work/texels-take/
//   npm run measure -- --texels --take whole --record        the same text from that kept record alone: nothing is drawn (the lead's
//                                                           ruling TX-6 of Dec 14, 2026, point 8)
//   npm run measure -- --texels --take whole --kinds         the kind of each part's mark, from that record and three draws of each
//                                                           part's lowest frame alone (the lead's ruling TX-7 of Dec 14, 2026,
//                                                           point 5, way 1): text only, no pass line, in no gate
// Every measure is read by code from unmarked files. Nothing is drawn on a picture or on a render to measure it:
// the places of the patches are numbers in the record. A measure has no opinion in it and decides nothing.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, sha256OfFile, writeJson } from './lib/record.mjs';
import { patchPlaces, patchRect, patchesAgainst } from './lib/picture-core.mjs';
import { picturesSettings, readPicture } from './lib/picture-run.mjs';
import { comparePlan } from './lib/judge-core.mjs';

/** The rows of the kit's table of measures, each with the command that takes it today, or what it waits for. */
export function measuresTable(text) {
  const at = text.indexOf('\n### Measures');
  const end = text.indexOf('\n### ', at + 5);
  const rows = text.slice(at, end < 0 ? undefined : end).split('\n').filter((r) => r.startsWith('| ') && !/^\| (Measure|---)/.test(r)).map((r) => r.split(' | ')[0].replace(/^\| /, ''));
  const takenBy = [
    [/^Patches of each test still/, 'npm run measure -- --view <view> --still <png>'],
    [/^Texture detail/, 'npm run measure -- --texels --view <view>'],
    [/^The shipped site/, 'npm run hostcheck'],
    [/^Frame time per tier/, 'npm run budget'],
    [/^The length of the performer's whole unhurried play/, 'npm run walk (it reports the length of a take)'],
    [/^Sound/, 'npm run sound and, once it is built, npm run mix'],
  ];
  return rows.map((row) => { const hit = takenBy.find(([re]) => re.test(row)); return { measure: row, takenBy: hit ? hit[1] : null, waitsFor: hit ? null : 'the scene: this measure is read from the built world at every tick or from a diagnostic view, and no command takes it yet' }; });
}

export function runPatches(config, { view, still }) {
  const settings = picturesSettings(config);
  const plan = comparePlan(config, view);
  if (plan.lookTargets) throw new Error(`${view} stands beside no picture: the patch measure reads a test still against the picture it sits beside`);
  if (!still || !existsSync(rootPath(still))) throw new Error(`--still ${still ?? ''}: no such file`);
  const a = readPicture(still); const b = readPicture(plan.beside[0].file);
  const places = patchPlaces(settings.patchesPerView, settings.patchColumns, settings.patchSideOfHeight);
  const got = patchesAgainst(a, b, places);
  const file = join(settings.folders.measure, `patches-${view}.json`);
  let before = null;
  try { before = JSON.parse(readFileSync(rootPath(file), 'utf8')); } catch { before = null; }
  const sameShape = Math.abs(a.width / a.height - b.width / b.height) < 0.01;
  const record = makeRecord('measure', {
    measure: 'patches of a test still against the same patches of its picture', passLine: 'none: it falls or holds from round to round; a rise is explained in the log (kit/07-QUALITY-BAR.md, Measures)',
    view, still: { file: still, sha256: sha256OfFile(rootPath(still)), size: `${a.width}x${a.height}` }, picture: { key: plan.beside[0].key, file: plan.beside[0].file, sha256: sha256OfFile(rootPath(plan.beside[0].file)), size: `${b.width}x${b.height}` },
    sameShape, patchesPerView: settings.patchesPerView, places: places.map((p) => ({ index: p.index, inStill: patchRect(p, a), inPicture: patchRect(p, b) })),
    light: got.light, colour: got.colour, patches: got.patches,
    before: before ? { when: before.when, commit: before.code?.commit ?? null, light: before.light, colour: before.colour } : null,
  });
  writeJson(rootPath(file), record);
  return { file, record, before };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const config = readConfig();
    const { flags } = readFlags();
    if (flags.texels !== undefined && flags.take !== undefined) {
      // The texture detail over a whole take (stage B): text, no gate, no pass line.
      const [{ runTexelsTake }, capture] = await Promise.all([import('./lib/texels-take.mjs'), import('./lib/capture.mjs')]);
      const { lines } = await runTexelsTake({ flags, config, capture, say: (line) => console.log(line) });
      for (const line of lines) console.log(line);
    } else if (flags.texels !== undefined) {
      const [{ runTexels }, capture] = await Promise.all([import('./lib/texels-run.mjs'), import('./lib/capture.mjs')]);
      const { lines, got } = await runTexels({ flags, config, capture });
      for (const line of lines) console.log(line);
      if (!got.pass) process.exitCode = 1;
    } else if (flags.list === true) {
      for (const row of measuresTable(readFileSync(rootPath('kit/07-QUALITY-BAR.md'), 'utf8'))) console.log(`measure: ${row.measure.slice(0, 90)}${row.measure.length > 90 ? '…' : ''}\n  ${row.takenBy ? `taken by ${row.takenBy}` : `NOT TAKEN YET, waits for ${row.waitsFor}`}`);
    } else {
      if (typeof flags.view !== 'string') throw new Error('Give --view <view> --still <png>, or --list. Example: npm run measure -- --view boardwalk.test --still out/work/stills/view-boardwalk.test.png');
      const { file, record, before } = runPatches(config, { view: flags.view, still: flags.still });
      console.log(`measure: ${record.patchesPerView} patches of ${record.still.file} against ${record.picture.key}, read by code; nothing is drawn on either.`);
      console.log(`measure: light (0 to 1): mean difference ${record.light.meanDifference}, mean unsigned ${record.light.meanAbsDifference}; from darkest to brightest patch ${record.light.spreadStill} in the still, ${record.light.spreadPicture} in the picture.`);
      console.log(`measure: colour (sRGB bytes): mean distance ${record.colour.meanDistance}, largest ${record.colour.largestDistance}.`);
      if (!record.sameShape) console.log('measure: the still and its picture do not have the same shape: a judged still is made at the size of its picture.');
      if (before) { const d = record.light.meanAbsDifference - before.light.meanAbsDifference; console.log(`measure: against the last record (${before.when}): the unsigned light difference ${d > 0 ? 'ROSE' : d < 0 ? 'fell' : 'holds'} from ${before.light.meanAbsDifference} to ${record.light.meanAbsDifference}${d > 0 ? ': a rise is explained in the log' : ''}.`); }
      console.log(`measure: no pass line. record -> ${file}`);
    }
  } catch (error) { console.error(`measure: ${error.message}`); process.exit(1); }
}
