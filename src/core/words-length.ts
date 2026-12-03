// How long a line of the words in the world is, in metres, reckoned with no font reader.
//
// The engine draws a message from the font's outlines (./letters.ts, ./words-font.ts), and the reader of those
// outlines is heavy and belongs to the engine's part of the page. A folder of the world that must know how long
// a line is, to set a message beside its thing, calls the one function below. It gives the length the engine
// draws: the letters' own widths, one after another, in heights of a capital, times the height of a capital in
// metres (the `letterHeightM` of the words, as ./draw.ts has it). The letters are set unkerned, here as there.
//
// This file imports the table of the widths and nothing else. The table is made from the font by
// src/build/words-widths.mjs; tests/core/words-length.test.mjs holds it to the font, letter by letter.
import { WORDS_WIDTHS } from './words-widths.ts';

/** The length of one line of words, in metres, at a height of a capital in metres. Throws, in words, on a letter the font does not hold. */
export function lineLengthM(text: string, letterHeightM: number): number {
  let units = 0;
  for (const letter of text) {
    const code = letter.codePointAt(0) ?? 0;
    const advance = WORDS_WIDTHS.advances[code];
    if (advance === undefined) throw new Error(`The font of the words holds no letter "${letter}" (U+${code.toString(16).toUpperCase().padStart(4, '0')}).`);
    units += advance;
  }
  return (units / WORDS_WIDTHS.capHeight) * letterHeightM;
}
