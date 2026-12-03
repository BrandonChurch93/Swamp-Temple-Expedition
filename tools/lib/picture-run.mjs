// The disk side of `crops`, `compare`, `sheet`, `measure` and `pack`: reading and writing pictures, the settings of
// tools.pictures, and the names in the plain bands. ffmpeg draws the letters as a mask; nothing here opens a picture.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { rootPath } from './config.mjs';
import { findSerif, lineMask } from './animatic-run.mjs';
import { nameInBand, pictureOf, pngOf, sideBySide } from './picture-core.mjs';

const isColour = (c) => Array.isArray(c) && c.length === 3 && c.every((v) => Number.isInteger(v) && v >= 0 && v <= 255);

/** The settings of tools.pictures, checked. Throws with the key that is missing or wrong. */
export function picturesSettings(config) {
  const s = config?.tools?.pictures;
  if (!s || typeof s !== 'object') throw new Error('config/showcase.json does not hold tools.pictures');
  const wrong = [];
  for (const k of ['largestUnscaledPx', 'gapPx', 'bandPx', 'letterPx', 'sheetColumns', 'sheetCellPx', 'patchColumns']) if (!Number.isInteger(s[k]) || s[k] <= 0) wrong.push(k);
  if (!(typeof s.patchSideOfHeight === 'number' && s.patchSideOfHeight > 0 && s.patchSideOfHeight < 1)) wrong.push('patchSideOfHeight');
  for (const k of ['ground', 'letters']) if (!isColour(s[k])) wrong.push(k);
  for (const k of ['crops', 'compare', 'sheets', 'measure', 'packs', 'packKeys']) if (typeof s.folders?.[k] !== 'string' || !s.folders[k].startsWith('out/work/')) wrong.push(`folders.${k}`);
  if (wrong.length) throw new Error(`tools.pictures: missing or wrong: ${wrong.join(', ')}`);
  if (s.letterPx >= s.bandPx) throw new Error('tools.pictures: letterPx is smaller than bandPx, so that a name stays inside its band');
  const fonts = config.film?.roughCut?.fonts;
  if (!Array.isArray(fonts) || fonts.length === 0) throw new Error('config/showcase.json does not hold film.roughCut.fonts');
  const patches = config.quality?.measures?.patchesPerView;
  if (!Number.isInteger(patches) || patches <= 0) throw new Error('config/showcase.json does not hold quality.measures.patchesPerView');
  return { ...s, fonts, patchesPerView: patches };
}

export const readPicture = (file) => pictureOf(readFileSync(rootPath(file)));
export function writePicture(file, picture) {
  mkdirSync(dirname(rootPath(file)), { recursive: true });
  const png = pngOf(picture);
  writeFileSync(rootPath(file), png);
  return png;
}

/**
 * Pictures side by side with their names in the bands under them. `names` may hold null for a picture with no name.
 * Returns the sheet of `sideBySide`. The font is the first of film.roughCut.fonts the machine has; none is downloaded.
 */
export function sheetWithNames(pictures, names, settings, { columns, fontFlag, scratch }) {
  const sheet = sideBySide(pictures, { columns, gap: settings.gapPx, band: settings.bandPx, ground: settings.ground, bandColour: settings.ground });
  if (names.some((n) => n)) {
    const font = findSerif(fontFlag, settings.fonts);
    mkdirSync(rootPath(scratch), { recursive: true });
    sheet.places.forEach((place, i) => {
      if (!names[i]) return;
      const baseline = Math.round(place.band.height / 2 + settings.letterPx * 0.35);
      const mask = lineMask({ text: names[i], fontFile: font.file, letterSize: settings.letterPx, width: place.band.width, height: place.band.height, x: 0, baseline, textFile: join(rootPath(scratch), 'name.txt') });
      nameInBand(sheet, place, mask, settings.letters);
    });
    sheet.font = { family: font.family, file: font.file };
  }
  return sheet;
}
