// How long a line of the words in the world is, in metres, reckoned with no font reader.
//
// The engine draws a message from the font's outlines (./letters.ts, ./words-font.ts), and the reader of those
// outlines is heavy and belongs to the engine's part of the page. A folder of the world that must know how long
// a line is, to set a message beside its thing, calls the one function below. It gives the length the engine
// draws: the letters' own widths, one after another, and what the font moves each pair together or apart, in
// heights of a capital, times the height of a capital in metres (the `letterHeightM` of the words, as ./draw.ts
// has it).
//
// This file imports the table of the widths and nothing else. The table is made from the font by
// src/build/words-widths.mjs; tests/core/words-length.test.mjs holds it to the font, letter by letter and pair
// by pair.
import { WORDS_WIDTHS } from './words-widths.ts';

/**
 * How far the font moves the pen between two letters that stand side by side, in the font's own units: below
 * nothing brings them together ("T" and "a"), nothing for most pairs. The engine's font takes it from here
 * (./words-font.ts), so the line that is drawn and the line that is reckoned are one.
 */
export function pairStep(before: string, after: string): number {
  const row = WORDS_WIDTHS.pairRows[before.codePointAt(0) ?? 0];
  const column = WORDS_WIDTHS.pairColumns[after.codePointAt(0) ?? 0];
  if (row === undefined || column === undefined) return 0;
  return WORDS_WIDTHS.pairSteps[row]?.[column] ?? 0;
}

/** The length of one line of words, in metres, at a height of a capital in metres. Throws, in words, on a letter the font does not hold. */
export function lineLengthM(text: string, letterHeightM: number): number {
  let units = 0;
  let before: string | null = null;
  for (const letter of text) {
    const code = letter.codePointAt(0) ?? 0;
    const advance = WORDS_WIDTHS.advances[code];
    if (advance === undefined) throw new Error(`The font of the words holds no letter "${letter}" (U+${code.toString(16).toUpperCase().padStart(4, '0')}).`);
    if (before !== null) units += pairStep(before, letter);
    units += advance;
    before = letter;
  }
  return (units / WORDS_WIDTHS.capHeight) * letterHeightM;
}
