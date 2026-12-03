// Makes the table of the widths of the letters of the words in the world: src/core/words-widths.ts.
//
// The world's part of the page reckons how long a line of words is (where a message floats beside its thing)
// and must not carry the font reader for it. So the widths are read from the font once, here, and written down:
// for every letter the font file holds, how far the pen moves on, in the font's own units, and the height of a
// capital in the same units. src/core/words-length.ts reads the table; tests/core/words-length.test.mjs holds it
// to the font, letter by letter, and to what this script makes today.
//
//   node src/build/words-widths.mjs           writes the table
//   node src/build/words-widths.mjs --check   writes nothing; exit 1, in words, if the table is not the font's
//
// Which font: the one file that src/core/words-font.ts imports. Its name is read from that import and stands
// nowhere else.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FONT_MODULE = join(ROOT, 'src', 'core', 'words-font.ts');
export const TABLE_FILE = join(ROOT, 'src', 'core', 'words-widths.ts');
/** The capital whose height is the height of a capital: flat at its top and at its foot. As in src/core/words-font.ts. */
const FLAT_CAPITAL = 'H';
/** How many letters stand in one row of the written table. A matter of the file's width, not of the world. */
const A_ROW = 10;

/** The font file that src/core/words-font.ts imports, as that file names it. */
export function fontOfTheWords() {
  const found = /^import fontFile from '([^']+)\?inline';$/m.exec(readFileSync(FONT_MODULE, 'utf8'));
  if (!found) throw new Error('src/core/words-font.ts imports no font file in the way this script reads it (import fontFile from \'<package>/<file>?inline\').');
  return { name: found[1], file: join(ROOT, 'node_modules', ...found[1].split('/')) };
}

/** The table, read from the font: the font's name, the height of a capital, and each letter's width by its code point, in rising order. */
export function readTable() {
  const { name, file } = fontOfTheWords();
  const bytes = readFileSync(file);
  const font = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  let capHeight = 0;
  for (const c of font.charToGlyph(FLAT_CAPITAL).path.commands) if (c.type !== 'Z' && c.y > capHeight) capHeight = c.y;
  if (!(capHeight > 0)) throw new Error(`The font ${name} gives no height for the capital "${FLAT_CAPITAL}".`);
  const advances = [];
  for (const [code, index] of Object.entries(font.tables.cmap.glyphIndexMap)) {
    if (index === 0) continue;
    const advance = font.glyphs.get(index).advanceWidth;
    if (!Number.isFinite(advance)) throw new Error(`The font ${name} gives no width for the letter U+${Number(code).toString(16).toUpperCase().padStart(4, '0')}.`);
    advances.push([Number(code), advance]);
  }
  advances.sort((a, b) => a[0] - b[0]);
  return { font: name, capHeight, advances };
}

/** The text of src/core/words-widths.ts for a table. */
export function tableText(table) {
  const rows = [];
  for (let i = 0; i < table.advances.length; i += A_ROW) rows.push(`    ${table.advances.slice(i, i + A_ROW).map(([code, advance]) => `${code}: ${advance}`).join(', ')},`);
  return [
    '// MADE BY src/build/words-widths.mjs FROM THE FONT OF THE WORDS. Never edited by hand: run the script again.',
    '//',
    '// The widths of the letters of the words in the world, so that a line can be reckoned without the font reader',
    '// (./words-length.ts). `advances` gives, for the code point of each letter the font file holds, how far the pen',
    '// moves on after it; `capHeight` is the height of a capital. Both in the font\'s own units. This file imports nothing.',
    'export const WORDS_WIDTHS: { readonly font: string; readonly capHeight: number; readonly advances: Readonly<Record<number, number>> } = {',
    `  font: ${JSON.stringify(table.font)},`,
    `  capHeight: ${table.capHeight},`,
    '  advances: {',
    ...rows,
    '  },',
    '};',
    '',
  ].join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const table = readTable();
  const text = tableText(table);
  if (process.argv.includes('--check')) {
    let stands = '';
    try {
      stands = readFileSync(TABLE_FILE, 'utf8');
    } catch {
      stands = '';
    }
    if (stands !== text) {
      console.error('words-widths: src/core/words-widths.ts is not what the font gives today. Run `node src/build/words-widths.mjs` and commit the file.');
      process.exit(1);
    }
    console.log(`words-widths: the table stands as the font gives it (${table.advances.length} letters of ${table.font}, a capital ${table.capHeight} units high).`);
  } else {
    writeFileSync(TABLE_FILE, text);
    console.log(`words-widths: wrote src/core/words-widths.ts (${table.advances.length} letters of ${table.font}, a capital ${table.capHeight} units high).`);
  }
}
