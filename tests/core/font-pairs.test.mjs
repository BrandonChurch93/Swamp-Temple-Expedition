// The reader of a font's pair adjustments (src/build/font-pairs.mjs), on a table written here byte by byte:
// a list of pairs and a table of classes, both behind an extension, as the font of the words keeps its own.
import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { fontTable, pairAdjustments } from '../../src/build/font-pairs.mjs';
import { fontOfTheWords } from '../../src/build/words-widths.mjs';

/** Bytes from a list of parts: [size in bytes, value] or a tag of four letters. Numbers are big-endian. */
function bytesOf(parts) {
  const out = [];
  for (const part of parts) {
    if (typeof part === 'string') for (const c of part) out.push(c.charCodeAt(0));
    else {
      const [size, value] = part;
      const v = value < 0 ? value + 2 ** (8 * size) : value;
      for (let i = size - 1; i >= 0; i -= 1) out.push(Math.floor(v / 2 ** (8 * i)) % 256);
    }
  }
  return out;
}
const u16 = (v) => [2, v];
const u32 = (v) => [4, v];

// Glyphs 5 and 6 stand first in pairs; 7, 8 and 9 second.
// A list of pairs (format 1): after glyph 5, glyph 7 is brought 50 units nearer. Its records hold the step alone.
const LIST = bytesOf([u16(1), u16(18), u16(0x0004), u16(0), u16(1), u16(12), /* the set of glyph 5, at 12 */ u16(1), u16(7), u16(-50), /* coverage, at 18 */ u16(1), u16(1), u16(5)]);
// A table of classes (format 2): glyphs 5 and 6 are covered; 6 is of the first's class 1; 8 is of the second's
// class 1 and 9 of class 2. Its records hold a shift and then the step, so the step is the second number of a record.
const CLASSES = bytesOf([
  u16(2), u16(40), u16(0x0005), u16(0), u16(50), u16(60), u16(2), u16(3),
  /* row 0 (glyph 5): with class 0, 1, 2 */ u16(11), u16(0), u16(11), u16(-20), u16(11), u16(30),
  /* row 1 (glyph 6) */ u16(11), u16(0), u16(11), u16(-70), u16(11), u16(0),
  /* coverage, at 40: one range, 5 to 6 */ u16(2), u16(1), u16(5), u16(6), u16(0),
  /* classes of the first, at 50: format 2, one range: 6 is of class 1 */ u16(2), u16(1), u16(6), u16(6), u16(1),
  /* classes of the second, at 60: format 1 from glyph 8: 8 is of class 1, 9 of class 2 */ u16(1), u16(8), u16(2), u16(1), u16(2),
]);

/** A GPOS table whose `kern` of a script holds one lookup of two subtables, each behind an extension. */
function gposOf(script, feature = 'kern') {
  // The header (10 bytes), the script list at 10, the feature list at 30, the lookup list at 44.
  const head = bytesOf([u16(1), u16(0), u16(10), u16(30), u16(44)]);
  // One script, at 8 in the list; its default language at 4 in the script: no required feature, one feature, number 0.
  const scripts = bytesOf([u16(1), script, u16(8), u16(4), u16(0), u16(0), u16(0xffff), u16(1), u16(0)]);
  // One feature, at 8 in the list: one lookup, number 0.
  const features = bytesOf([u16(1), feature, u16(8), u16(0), u16(1), u16(0)]);
  // One lookup, at 4 in the list: an extension, two subtables at 10 and 18 in the lookup; each points on by 4 bytes.
  const lookup = bytesOf([u16(9), u16(8), u16(2), u16(10), u16(18), u16(1), u16(2), u32(16), u16(1), u16(2), u32(8 + LIST.length)]);
  return new Uint8Array([...head, ...scripts, ...features, ...bytesOf([u16(1), u16(4)]), ...lookup, ...LIST, ...CLASSES]);
}

describe('the pair adjustments of a font, read from its bytes', () => {
  it('reads a list of pairs and a table of classes through an extension, the first subtable that speaks of a pair settling it', () => {
    const step = pairAdjustments(gposOf('latn'));
    // The list speaks of 5 with 7 and settles it; the table of classes would have said nothing of the pair's own (class 0).
    expect(step(5, 7)).toBe(-50);
    // Of 5 with 8 and with 9 the list says nothing, so the table of classes speaks.
    expect(step(5, 8)).toBe(-20);
    expect(step(5, 9)).toBe(30);
    // 6 is in the classes alone.
    expect(step(6, 7)).toBe(0);
    expect(step(6, 8)).toBe(-70);
    expect(step(6, 9)).toBe(0);
    // A first glyph no subtable covers moves nothing, and so does the order turned round.
    expect(step(9, 7)).toBe(0);
    expect(step(7, 5)).toBe(0);
  });

  it('takes the default script where a font has no Latin one, and nothing from a feature that is not `kern` or from no table', () => {
    expect(pairAdjustments(gposOf('DFLT'))(5, 7)).toBe(-50);
    expect(pairAdjustments(gposOf('grek'))(5, 7)).toBe(0);
    expect(pairAdjustments(gposOf('latn', 'mark'))(5, 7)).toBe(0);
    expect(pairAdjustments(null)(5, 7)).toBe(0);
  });

  it('refuses, in words, what it does not read', () => {
    const other = gposOf('latn');
    // The first extension is made to point at a lookup of type 4.
    other[44 + 4 + 10 + 3] = 4;
    expect(() => pairAdjustments(other)).toThrow(/is of type 4, and this reader knows the adjustment of pairs \(type 2\) alone/);
    const strange = gposOf('latn');
    // The list of pairs is given a format this reader does not know.
    strange[44 + 4 + 26 + 1] = 3;
    expect(() => pairAdjustments(strange)).toThrow(/a pair adjustment of format 3/);
  });

  it('finds a table in a font file: packed in a .woff, plain in a .woff and in a .ttf, and null where there is none', () => {
    const table = gposOf('latn');
    const packed = deflateSync(table);
    expect(packed.length).toBeLessThan(table.length);
    const woff = (body, length) => new Uint8Array([...bytesOf(['wOFF', u32(0), u32(0), u16(1), u16(0), ...Array.from({ length: 7 }, () => u32(0)), 'GPOS', u32(64), u32(length), u32(table.length), u32(0)]), ...body]);
    expect([...fontTable(woff(packed, packed.length), 'GPOS')]).toEqual([...table]);
    expect([...fontTable(woff(table, table.length), 'GPOS')]).toEqual([...table]);
    expect(fontTable(woff(table, table.length), 'kern')).toBeNull();
    const ttf = new Uint8Array([...bytesOf([u32(0x00010000), u16(1), u16(0), u16(0), u16(0), 'GPOS', u32(0), u32(28), u32(table.length)]), ...table]);
    expect([...fontTable(ttf, 'GPOS')]).toEqual([...table]);
    expect(fontTable(ttf, 'head')).toBeNull();
    expect(() => fontTable(new Uint8Array(bytesOf(['wOF2', u32(0), u32(0)])), 'GPOS')).toThrow(/\.woff2/);
  });

  it('unpacks the tables of the font of the words: its `head` carries the format\'s own mark', () => {
    const head = fontTable(new Uint8Array(readFileSync(fontOfTheWords().file)), 'head');
    // The fourth number of a font's table `head` is the same in every font: the specification's mark, 5F0F3CF5.
    expect(Buffer.from(head.subarray(12, 16)).toString('hex')).toBe('5f0f3cf5');
  });
});
