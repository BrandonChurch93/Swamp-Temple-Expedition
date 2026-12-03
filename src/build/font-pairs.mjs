// How far a font moves two letters together or apart when they stand side by side (its pair adjustments,
// the font's `kern` feature), read from the font file's own bytes.
//
// Why a reader of our own: opentype.js, which reads the outlines and the widths, leaves unread the kind of table
// the font of the words keeps its pairs in (a positioning lookup that is an "extension" to another), and so sets
// every pair at nothing. This file reads that part of the OpenType format and no more: the table GPOS, the
// feature `kern` of the Latin script (or of the default script where a font has no Latin one), and in it the
// adjustment of pairs, by lists of pairs and by classes, also through an extension. It runs when the table of
// the widths is made (./words-widths.mjs), never in the page. What it cannot read it refuses in words.
//
// The layout of the bytes is the OpenType specification's (GPOS: the header, the script list, the feature list,
// the lookup list; lookup type 2, pair adjustment, formats 1 and 2; lookup type 9, extension; coverage tables
// and class definitions, formats 1 and 2; the value record). Every number is big-endian.
import { inflateSync } from 'node:zlib';

/** The kinds of lookup this file reads: the adjustment of a pair, and the extension that points at another kind. */
const PAIR = 2;
const EXTENSION = 9;
/** The bit of a value record that is the change of the pen's step, and the bits that stand before it in a record. */
const X_ADVANCE = 0x0004;
const VALUE_BITS = [0x0001, 0x0002, 0x0004, 0x0008, 0x0010, 0x0020, 0x0040, 0x0080];
/** The bit of a lookup's flag that says a set of marks follows its list of subtables. */
const USE_MARK_FILTERING_SET = 0x0010;

const tagAt = (view, at) => String.fromCharCode(view.getUint8(at), view.getUint8(at + 1), view.getUint8(at + 2), view.getUint8(at + 3));

/** The bytes of one table of a font file (.woff, .ttf or .otf), or null when the file has no such table. */
export function fontTable(bytes, tag) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const kind = tagAt(view, 0);
  if (kind === 'wOFF') {
    const count = view.getUint16(12);
    for (let i = 0; i < count; i += 1) {
      const at = 44 + 20 * i;
      if (tagAt(view, at) !== tag) continue;
      const [offset, packed, whole] = [view.getUint32(at + 4), view.getUint32(at + 8), view.getUint32(at + 12)];
      const part = bytes.subarray(offset, offset + packed);
      return packed < whole ? new Uint8Array(inflateSync(part)) : new Uint8Array(part);
    }
    return null;
  }
  if (kind === 'wOF2') throw new Error('font-pairs: a .woff2 file is packed in a way this reader does not unpack. Give it the .woff file of the same font.');
  const count = view.getUint16(4);
  for (let i = 0; i < count; i += 1) {
    const at = 12 + 16 * i;
    if (tagAt(view, at) === tag) return new Uint8Array(bytes.subarray(view.getUint32(at + 8), view.getUint32(at + 8) + view.getUint32(at + 12)));
  }
  return null;
}

/** A coverage table: for a glyph, its place in the table's order, or -1. */
function coverageAt(view, at) {
  const format = view.getUint16(at);
  const count = view.getUint16(at + 2);
  const place = new Map();
  if (format === 1) for (let i = 0; i < count; i += 1) place.set(view.getUint16(at + 4 + 2 * i), i);
  else if (format === 2) {
    for (let i = 0; i < count; i += 1) {
      const [first, last, start] = [view.getUint16(at + 4 + 6 * i), view.getUint16(at + 6 + 6 * i), view.getUint16(at + 8 + 6 * i)];
      for (let g = first; g <= last; g += 1) place.set(g, start + g - first);
    }
  } else throw new Error(`font-pairs: a coverage table of format ${format}, which this reader does not know.`);
  return (glyph) => place.get(glyph) ?? -1;
}

/** A class definition: for a glyph, its class; a glyph the table does not name is of class 0. */
function classesAt(view, at) {
  const format = view.getUint16(at);
  const of = new Map();
  if (format === 1) {
    const [first, count] = [view.getUint16(at + 2), view.getUint16(at + 4)];
    for (let i = 0; i < count; i += 1) of.set(first + i, view.getUint16(at + 6 + 2 * i));
  } else if (format === 2) {
    const count = view.getUint16(at + 2);
    for (let i = 0; i < count; i += 1) {
      const [first, last, cls] = [view.getUint16(at + 4 + 6 * i), view.getUint16(at + 6 + 6 * i), view.getUint16(at + 8 + 6 * i)];
      for (let g = first; g <= last; g += 1) of.set(g, cls);
    }
  } else throw new Error(`font-pairs: a class definition of format ${format}, which this reader does not know.`);
  return (glyph) => of.get(glyph) ?? 0;
}

/** How many bytes a value record of a format takes, and where in it the change of the pen's step stands (-1: nowhere). */
function valueShape(format) {
  let [size, advanceAt] = [0, -1];
  for (const bit of VALUE_BITS) {
    if (!(format & bit)) continue;
    if (bit === X_ADVANCE) advanceAt = size;
    size += 2;
  }
  return { size, advanceAt };
}

/**
 * One subtable that adjusts pairs: for two glyphs, the change of the pen's step between them, or null where the
 * subtable does not speak of the pair (the next subtable of its lookup is then asked).
 */
function pairSubtableAt(view, at) {
  const format = view.getUint16(at);
  const covered = coverageAt(view, at + view.getUint16(at + 2));
  const [first, second] = [valueShape(view.getUint16(at + 4)), valueShape(view.getUint16(at + 6))];
  const record = first.size + second.size;
  const step = (recordAt) => (first.advanceAt < 0 ? 0 : view.getInt16(recordAt + first.advanceAt));
  if (format === 1) {
    const sets = view.getUint16(at + 8);
    const pairs = new Map();
    return (a, b) => {
      const i = covered(a);
      if (i < 0 || i >= sets) return null;
      let set = pairs.get(i);
      if (!set) {
        set = new Map();
        const setAt = at + view.getUint16(at + 10 + 2 * i);
        const count = view.getUint16(setAt);
        for (let k = 0; k < count; k += 1) {
          const pairAt = setAt + 2 + k * (2 + record);
          set.set(view.getUint16(pairAt), step(pairAt + 2));
        }
        pairs.set(i, set);
      }
      return set.has(b) ? set.get(b) : null;
    };
  }
  if (format === 2) {
    const [classOfFirst, classOfSecond] = [classesAt(view, at + view.getUint16(at + 8)), classesAt(view, at + view.getUint16(at + 10))];
    const [rows, columns] = [view.getUint16(at + 12), view.getUint16(at + 14)];
    return (a, b) => {
      if (covered(a) < 0) return null;
      const [row, column] = [classOfFirst(a), classOfSecond(b)];
      if (row >= rows || column >= columns) return 0;
      return step(at + 16 + (row * columns + column) * record);
    };
  }
  throw new Error(`font-pairs: a pair adjustment of format ${format}, which this reader does not know.`);
}

/** The lookups of the feature `kern` that the Latin script's default language names (the default script's, where there is no Latin one), in the lookup list's order. */
function kernLookups(view) {
  const [scriptsAt, featuresAt] = [view.getUint16(4), view.getUint16(6)];
  let scriptAt = -1;
  for (const wanted of ['latn', 'DFLT']) {
    for (let i = 0; i < view.getUint16(scriptsAt) && scriptAt < 0; i += 1) {
      if (tagAt(view, scriptsAt + 2 + 6 * i) === wanted) scriptAt = scriptsAt + view.getUint16(scriptsAt + 6 + 6 * i);
    }
  }
  if (scriptAt < 0 || view.getUint16(scriptAt) === 0) return [];
  const langAt = scriptAt + view.getUint16(scriptAt);
  const lookups = new Set();
  for (let i = 0; i < view.getUint16(langAt + 4); i += 1) {
    const feature = view.getUint16(langAt + 6 + 2 * i);
    if (tagAt(view, featuresAt + 2 + 6 * feature) !== 'kern') continue;
    const featureAt = featuresAt + view.getUint16(featuresAt + 6 + 6 * feature);
    for (let k = 0; k < view.getUint16(featureAt + 2); k += 1) lookups.add(view.getUint16(featureAt + 4 + 2 * k));
  }
  return [...lookups].sort((a, b) => a - b);
}

/**
 * The pair adjustments of a font, from the bytes of its table GPOS (null: the font has none): a function from
 * two glyphs, by their numbers in the font, to the change of the pen's step between them, in the font's units.
 * Negative brings the two together. A font with no such table, or no `kern` in it, gives 0 for every pair.
 */
export function pairAdjustments(gpos) {
  if (!gpos) return () => 0;
  const view = new DataView(gpos.buffer, gpos.byteOffset, gpos.byteLength);
  const listAt = view.getUint16(8);
  const lookups = kernLookups(view).map((index) => {
    const at = listAt + view.getUint16(listAt + 2 + 2 * index);
    const [type, flag, count] = [view.getUint16(at), view.getUint16(at + 2), view.getUint16(at + 4)];
    if (flag & USE_MARK_FILTERING_SET) throw new Error(`font-pairs: lookup ${index} of \`kern\` filters by a set of marks, which this reader does not follow.`);
    const subtables = [];
    for (let i = 0; i < count; i += 1) {
      let subAt = at + view.getUint16(at + 6 + 2 * i);
      let kind = type;
      if (kind === EXTENSION) {
        kind = view.getUint16(subAt + 2);
        subAt += view.getUint32(subAt + 4);
      }
      if (kind !== PAIR) throw new Error(`font-pairs: lookup ${index} of \`kern\` is of type ${kind}, and this reader knows the adjustment of pairs (type ${PAIR}) alone.`);
      subtables.push(pairSubtableAt(view, subAt));
    }
    return subtables;
  });
  return (a, b) => {
    let moved = 0;
    for (const subtables of lookups) {
      // Within one lookup the first subtable that speaks of the pair settles it.
      for (const sub of subtables) {
        const step = sub(a, b);
        if (step !== null) {
          moved += step;
          break;
        }
      }
    }
    return moved;
  };
}
