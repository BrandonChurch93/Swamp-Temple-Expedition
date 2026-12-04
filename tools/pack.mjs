// npm run pack: builds a reviewer's pack for a unit and a round, to out/work/packs/<unit>-round-NN/
// (kit/05-ARCHITECTURE.md, The helper commands; kit/07-QUALITY-BAR.md, Packs).
//   npm run pack -- --unit boardwalk --round 1 --files a.png,b.png,clip.mp4
// Files get neutral names in the order given; the key from name to source is written outside the pack, to
// tools.pictures.folders.packKeys, and stays private until the reviews are in. No picture in a pack is larger than
// the largest a reviewer sees unscaled (tools.pictures.largestUnscaledPx): a larger still goes in as full-size
// crops that cover it. Nothing in a pack carries a grid, cells, numbered squares, rulers or lines: a picture is
// copied or cut, never drawn on.
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, sha256Of, sha256OfFile, writeJson } from './lib/record.mjs';
import { pngSize } from './lib/png.mjs';
import { coveringCrops, cropOf, placeInWords } from './lib/picture-core.mjs';
import { picturesSettings, readPicture, writePicture } from './lib/picture-run.mjs';
import { packFolder, packNames, recordsBeside, stillViewOf } from './lib/judge-core.mjs';

export function runPack(config, { unit, round, files }) {
  const settings = picturesSettings(config);
  const name = packFolder(config, unit, round);
  if (!files.length) throw new Error('no file for the pack: give --files a.png,b.png');
  for (const f of files) if (!existsSync(rootPath(f))) throw new Error(`${f}: no such file`);
  const folder = join(settings.folders.packs, name);
  rmSync(rootPath(folder), { recursive: true, force: true });
  mkdirSync(rootPath(folder), { recursive: true });
  const most = settings.largestUnscaledPx;
  const key = [];
  for (const { source, name: neutral } of packNames(files)) {
    const isPng = /\.png$/i.test(source);
    // A working still is packed like any other; the private key says beside its source that it is one and at which
    // tick (the lead's ruling of Dec 3, 2026, 7:19 PM MT). Nothing of it reaches the pack.
    const beside = recordsBeside(source).find((f) => existsSync(rootPath(f)));
    let view = null;
    if (beside) { try { view = stillViewOf(JSON.parse(readFileSync(rootPath(beside), 'utf8'))); } catch { view = null; } }
    const working = view && view.working ? { working: `a working still, at tick ${view.tick ?? view.tickAsked}` } : {};
    const size = isPng ? pngSize(readFileSync(rootPath(source)).subarray(0, 33)) : null;
    if (isPng && !size) throw new Error(`${source} is not a PNG this tool can read`);
    if (size && (size.width > most || size.height > most)) {
      // Larger than a reviewer sees unscaled: it goes as crops, at full size, cut and nothing else.
      const picture = readPicture(source);
      coveringCrops(picture, most).forEach((rect, i) => {
        const cropName = neutral.replace(/\.png$/i, `-crop-${String(i + 1).padStart(2, '0')}.png`);
        const png = writePicture(join(folder, cropName), cropOf(picture, rect));
        key.push({ name: cropName, source, ...working, crop: rect, where: placeInWords(rect, picture), sha256: sha256Of(png), size: `${rect.width}x${rect.height}` });
      });
    } else {
      copyFileSync(rootPath(source), rootPath(folder, neutral));
      key.push({ name: neutral, source, ...working, crop: null, where: null, sha256: sha256OfFile(rootPath(source)), size: size ? `${size.width}x${size.height}` : null, bytes: statSync(rootPath(source)).size });
    }
  }
  const keyFile = join(settings.folders.packKeys, `${name}.json`);
  writeJson(rootPath(keyFile), makeRecord('pack', { unit, round: Number(round), pack: folder, largestUnscaledPx: most, private: 'the key to the neutral names: kept out of the pack until the reviews are in', files: key }));
  return { folder, keyFile, files: key };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const { flags } = readFlags();
    if (typeof flags.unit !== 'string' || flags.round === undefined || typeof flags.files !== 'string') throw new Error('Give --unit <unit> --round <N> --files a.png,b.png. Example: npm run pack -- --unit boardwalk --round 1 --files out/work/compare/compare-boardwalk.test.png');
    const got = runPack(readConfig(), { unit: flags.unit, round: flags.round, files: flags.files.split(',') });
    const crops = got.files.filter((f) => f.crop).length;
    console.log(`pack: ${got.files.length} file(s) under neutral names -> ${got.folder}/${crops ? ` (${crops} of them full-size crops of stills larger than a reviewer sees unscaled)` : ''}`);
    console.log(`pack: the key to the names, private until the reviews are in -> ${got.keyFile}`);
    console.log('pack: send the files of the folder, not repo access.');
  } catch (error) { console.error(`pack: ${error.message}`); process.exit(1); }
}
