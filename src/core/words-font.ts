// The one font of the words that float in the world (kit/03-METHOD.md, Words in the world; the lead's ruling of
// Dec 3, 2026): a serif font under the SIL Open Font License, imported from its npm package, so that its licence
// text and its copyright line go into the built site with the notices (src/build/notices.ts). The bundler puts
// the file's bytes into the page's script: nothing is fetched at run time, and the letters are there before the
// first frame. opentype.js reads the outlines; src/core/letters.ts fills them.
import { parse, type OpenTypeFont } from 'opentype.js';
// Literata, weight 500, the latin file: of the serif fonts measured, the one whose thin strokes are the thickest
// for the height of a capital, which is what one sample a pixel loses first.
import fontFile from '@fontsource/literata/files/literata-latin-500-normal.woff?inline';
import type { LetterFont, PathStep } from './letters.ts';
import { pairStep } from './words-length.ts';

/** The bytes of the font file, out of the text the bundler made of them. */
export function fontBytes(): Uint8Array {
  const text = atob(fontFile.slice(fontFile.indexOf(',') + 1));
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i += 1) bytes[i] = text.charCodeAt(i);
  return bytes;
}

/** The capital whose height is the height of a capital: flat at its top and at its foot. */
const FLAT_CAPITAL = 'H';

function stepsOf(font: OpenTypeFont, letter: string): PathStep[] {
  return font.charToGlyph(letter).path.commands.map((c): PathStep => {
    const n = (v: number | undefined): number => v ?? 0;
    if (c.type === 'M' || c.type === 'L') return { type: c.type, x: n(c.x), y: n(c.y) };
    if (c.type === 'Q') return { type: 'Q', x1: n(c.x1), y1: n(c.y1), x: n(c.x), y: n(c.y) };
    if (c.type === 'C') return { type: 'C', x1: n(c.x1), y1: n(c.y1), x2: n(c.x2), y2: n(c.y2), x: n(c.x), y: n(c.y) };
    return { type: 'Z' };
  });
}

/** A font file read as the letters need it. Throws, in words, on a letter the font does not hold. */
export function readFont(bytes: Uint8Array): LetterFont {
  const font = parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  const known = new Map<string, { advance: number; path: readonly PathStep[] }>();
  const glyph = (letter: string): { advance: number; path: readonly PathStep[] } => {
    let g = known.get(letter);
    if (!g) {
      if (font.charToGlyphIndex(letter) === 0) throw new Error(`The font of the words holds no letter "${letter}" (U+${(letter.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}).`);
      g = { advance: font.charToGlyph(letter).advanceWidth, path: stepsOf(font, letter) };
      known.set(letter, g);
    }
    return g;
  };
  // The height of a capital, from the outline of a flat one: its highest point above the line.
  let capHeight = 0;
  for (const step of glyph(FLAT_CAPITAL).path) if (step.type !== 'Z' && step.y > capHeight) capHeight = step.y;
  return { capHeight, glyph };
}

let read: LetterFont | null = null;

/**
 * The font of the words, read once. Its pairs come from the table of the widths (./words-length.ts): opentype.js
 * leaves this font's pair adjustments unread, and the table is made from the font's own bytes
 * (src/build/words-widths.mjs).
 */
export function wordsFont(): LetterFont {
  read ??= { ...readFont(fontBytes()), kern: pairStep };
  return read;
}
