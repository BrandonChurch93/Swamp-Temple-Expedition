// npm run crops: cuts full-size crops from a still, to out/work/crops/<name>/ (kit/05-ARCHITECTURE.md, The helper
// commands; kit/07-QUALITY-BAR.md, Packs: a still larger than the largest a reviewer sees unscaled goes as crops).
//   npm run crops -- --still <png>                      the crops that cover the still whole, none over tools.pictures.largestUnscaledPx
//   npm run crops -- --still <png> --at 600,200,800,600  one crop: across, down, width, height (give --at more than once for more)
//   --max <px>   another largest side      --name <name>   the folder's name (default: the still's own name)
// A crop is the still's own pixels, cut and nothing else. Where it lies is written in the record, in words and
// in numbers; nothing is drawn on the still or on a crop.
import { basename, join } from 'node:path';
import { readConfig, rootPath } from './lib/config.mjs';
import { makeRecord, sha256Of, sha256OfFile, writeJson } from './lib/record.mjs';
import { coveringCrops, cropOf, placeInWords } from './lib/picture-core.mjs';
import { picturesSettings, readPicture, writePicture } from './lib/picture-run.mjs';

/** The rects asked for with --at, from the raw arguments (the flag may come more than once). */
export function rectsOf(argv) {
  const rects = [];
  argv.forEach((a, i) => {
    const value = a === '--at' ? argv[i + 1] : a.startsWith('--at=') ? a.slice(5) : null;
    if (value === null) return;
    const n = String(value).split(',').map(Number);
    if (n.length !== 4 || n.some((v) => !Number.isInteger(v) || v < 0)) throw new Error(`--at takes four whole numbers, across,down,width,height; got "${value}"`);
    rects.push({ x: n[0], y: n[1], width: n[2], height: n[3] });
  });
  return rects;
}

export function runCrops(config, { still, rects = [], max, name }) {
  const settings = picturesSettings(config);
  const picture = readPicture(still);
  const most = max ?? settings.largestUnscaledPx;
  const list = rects.length ? rects : coveringCrops(picture, most);
  const folder = join(settings.folders.crops, name ?? basename(still).replace(/\.png$/i, ''));
  const crops = list.map((rect, i) => {
    const file = join(folder, `crop-${String(i + 1).padStart(2, '0')}.png`);
    const png = writePicture(file, cropOf(picture, rect));
    return { file, ...rect, where: placeInWords(rect, picture), sha256: sha256Of(png), bytes: png.length, overLargest: rect.width > most || rect.height > most };
  });
  const record = makeRecord('crops', { still: { file: still, sha256: sha256OfFile(rootPath(still)), width: picture.width, height: picture.height }, largestSidePx: most, scaled: false, crops });
  writeJson(rootPath(folder, 'record.json'), record);
  return { folder, crops, picture };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const { readFlags } = await import('./lib/config.mjs');
    const { flags } = readFlags();
    if (typeof flags.still !== 'string') throw new Error('Give --still <png>. Example: npm run crops -- --still out/work/stills/view-boardwalk.test.png');
    const got = runCrops(readConfig(), { still: flags.still, rects: rectsOf(process.argv.slice(2)), max: flags.max ? Number(flags.max) : undefined, name: typeof flags.name === 'string' ? flags.name : undefined });
    console.log(`crops: ${got.crops.length} crop(s) of ${flags.still} (${got.picture.width}x${got.picture.height}), at full size, unmarked -> ${got.folder}/`);
    for (const c of got.crops) console.log(`  ${basename(c.file)}: ${c.where}${c.overLargest ? ' (larger than a reviewer sees unscaled)' : ''}`);
    console.log(`crops: record -> ${got.folder}/record.json`);
  } catch (error) { console.error(`crops: ${error.message}`); process.exit(1); }
}
