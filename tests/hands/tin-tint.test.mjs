// The tin of the lantern the walker holds, as the look lays it: grey steel, not green and not rust-orange.
//
// The look multiplies a maker's colour sheet by the three numbers `sheetTint` of the surface that wears it
// (src/world/surfaces.ts). The hands' own things wear rows of their own in the place of the surfaces their files
// name (`surfaces.wearByUnit` of the look file, under the unit the folder's table names). The light of the world
// is warm and green among the leaves, so a tint that leaves the tin's sheet an even grey, or one that leans to
// the red, is drawn green or rust-orange beside the picture of the thing, whose tin is grey steel with a little
// rust at its seams (the deputy's note n4372 of Dec 11, 2026, after the look of that day). This test holds the
// reading that mends it: each such row leans to the blue.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { decodePng } from '../../tools/lib/png.mjs';

const record = JSON.parse(readFileSync(rootPath('src', 'hands', 'model.json'), 'utf8'));
const tableFile = rootPath(...record.tools.table.file.split('/'));
const table = JSON.parse(readFileSync(tableFile, 'utf8'));
const look = JSON.parse(readFileSync(rootPath(...readConfig().look.file.split('/')), 'utf8'));

/** One channel of a sheet, 0 to 255 as the file holds it, in linear light as the look multiplies it. */
const linear = (byte) => { const c = byte / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };

/** The mean colour of a sheet's drawn places in linear light: every pixel that is not the colour of its first corner, the sheet's empty ground. */
function drawnMean(path) {
  const picture = decodePng(readFileSync(path));
  const ground = [picture.data[0], picture.data[1], picture.data[2]];
  const sum = [0, 0, 0];
  let drawn = 0;
  for (let i = 0; i < picture.width * picture.height * picture.channels; i += picture.channels) {
    const pixel = [picture.data[i], picture.data[i + 1], picture.data[i + 2]];
    if (pixel.every((byte, k) => byte === ground[k])) continue;
    drawn += 1;
    pixel.forEach((byte, k) => { sum[k] += linear(byte); });
  }
  expect(drawn, path).toBeGreaterThan(0);
  return sum.map((channel) => channel / drawn);
}

describe('the tin of the lantern the hands hold, as the look lays it', () => {
  it('leans to the blue against the warm green light of the world, in each row of its own that the hands wear over a colour sheet: of the three numbers of the row\'s sheetTint blue is the greatest and red the least, and blue is the greatest of the sheet\'s own mean colour under it', () => {
    const rows = look.surfaces.wearByUnit[table.unit];
    expect(rows, `surfaces.wearByUnit.${table.unit}`).toBeTypeOf('object');
    const held = [];
    for (const [name, row] of Object.entries(rows)) {
      // A row that dresses a material with a colour sheet of the maker's: the tint is laid on that sheet. A material
      // with no sheet (the glass) takes no tint, and its row is not read here.
      const sheet = table.maps[name]?.colour;
      if (typeof row !== 'object' || !sheet) continue;
      const [red, green, blue] = look.surfaces.byName[row.wears].sheetTint;
      expect(blue, `${row.wears}: sheetTint, blue over green`).toBeGreaterThan(green);
      expect(green, `${row.wears}: sheetTint, green over red`).toBeGreaterThan(red);
      const laid = drawnMean(resolve(dirname(tableFile), sheet)).map((channel, k) => channel * [red, green, blue][k]);
      expect(laid[2], `${row.wears} on ${sheet}: blue over red, as laid`).toBeGreaterThan(laid[0]);
      expect(laid[2], `${row.wears} on ${sheet}: blue over green, as laid`).toBeGreaterThan(laid[1]);
      held.push(name);
    }
    // More than one such row is read: the lantern's tin and the darker tin of its cap.
    expect(held.length, held.join(', ')).toBeGreaterThan(1);
  });
});
