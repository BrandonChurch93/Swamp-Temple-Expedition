// The length of a line of words without the font reader (src/core/words-length.ts), held to the font:
// the table of the widths is what the script makes from the font today, every one of its letters has the width
// the font reader gives, the function gives the length the engine draws for every message of the config, and
// neither the function's file nor the table's imports a font reader.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { lineWidth } from '../../src/core/letters.ts';
import { wordsFont } from '../../src/core/words-font.ts';
import { lineLengthM } from '../../src/core/words-length.ts';
import { WORDS_WIDTHS } from '../../src/core/words-widths.ts';
import { TABLE_FILE, fontOfTheWords, readTable, tableText } from '../../src/build/words-widths.mjs';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = readRawConfig(ROOT);
const HEIGHT_M = CONFIG.engine.wordsLetterHeightM;

/** Every text of a message that the config holds (as src/core/letters.test.ts gathers them). */
function messageTexts() {
  const m = CONFIG.messages;
  const out = [];
  for (const item of m.items) for (const key of ['take', 'dropped', 'leftBehind']) if (typeof item[key] === 'string') out.push(item[key]);
  for (const item of m.neededLater) if (typeof item.dropped === 'string') out.push(item.dropped);
  return out;
}

/** The imports of a source file: what stands between the quotes of each `from '…'` and each `import '…'`. */
function importsOf(file) {
  const text = readFileSync(resolve(ROOT, file), 'utf8');
  return [...text.matchAll(/^\s*(?:import|export)\b[^'"\n]*['"]([^'"]+)['"]/gm), ...text.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1]);
}

describe('the length of a line of words, with no font reader', () => {
  const font = wordsFont();

  it('reads a table that is what the script makes from the font today, byte for byte', () => {
    expect(readFileSync(TABLE_FILE, 'utf8')).toBe(tableText(readTable()));
    expect(WORDS_WIDTHS.font).toBe(fontOfTheWords().name);
  });

  it('holds every letter of the table at the width and the capital at the height the font reader gives', () => {
    const codes = Object.keys(WORDS_WIDTHS.advances).map(Number);
    expect(codes.length).toBeGreaterThan(90);
    expect(WORDS_WIDTHS.capHeight).toBe(font.capHeight);
    for (const code of codes) expect(WORDS_WIDTHS.advances[code], `U+${code.toString(16)}`).toBe(font.glyph(String.fromCodePoint(code)).advance);
  });

  it('gives the length the engine draws, for every message of the config and for every letter alone', () => {
    const texts = messageTexts();
    expect(texts.length).toBeGreaterThan(0);
    expect(HEIGHT_M).toBeGreaterThan(0);
    for (const text of texts) {
      expect(lineLengthM(text, HEIGHT_M), text).toBe(lineWidth(font, text) * HEIGHT_M);
      expect(lineLengthM(text, HEIGHT_M), text).toBeGreaterThan(0);
    }
    for (const code of Object.keys(WORDS_WIDTHS.advances).map(Number)) {
      const letter = String.fromCodePoint(code);
      expect(lineLengthM(letter, HEIGHT_M), `U+${code.toString(16)}`).toBe(lineWidth(font, letter) * HEIGHT_M);
    }
  });

  it('grows with the letters and with their height, and an empty line has no length', () => {
    expect(lineLengthM('', HEIGHT_M)).toBe(0);
    expect(lineLengthM('HH', HEIGHT_M)).toBe(2 * lineLengthM('H', HEIGHT_M));
    expect(lineLengthM('Hi', 2 * HEIGHT_M)).toBe(2 * lineLengthM('Hi', HEIGHT_M));
    expect(lineLengthM('W', HEIGHT_M)).toBeGreaterThan(lineLengthM('i', HEIGHT_M));
  });

  it('refuses, in words, a letter the font does not hold, as the font reader does', () => {
    expect(() => lineLengthM('\u4e2d', HEIGHT_M)).toThrow(/holds no letter "\u4e2d" \(U\+4E2D\)/);
    expect(() => font.glyph('\u4e2d')).toThrow(/holds no letter/);
  });

  it('imports the table alone, and the table imports nothing: no font reader on the way', () => {
    expect(importsOf('src/core/words-length.ts')).toEqual(['./words-widths.ts']);
    expect(importsOf('src/core/words-widths.ts')).toEqual([]);
    // The font reader's own file does import one, so the reading of imports above does see them.
    expect(importsOf('src/core/words-font.ts')).toContain('opentype.js');
  });
});
