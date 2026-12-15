// The reader of the `texels` view (kit/07-QUALITY-BAR.md, Measures: "Texture detail"; the lead's rulings TX-1,
// rule 7, and TX-2 of Dec 14, 2026). Pure: it is handed the pixels of the `texels` view and of the `ids` view of the same
// still and the names of the parts the still was drawn from, and it answers in numbers and in lines of text.
// Nothing here draws, opens a page or reads a file; no picture is opened or made. The code in a pixel is read by
// the one module that also writes it (src/world/texel-code.mjs).
import { NO_PATTERN, NO_PATTERN_NAMED, TEXEL_KINDS, TEXEL_LEAST, TEXEL_MEASURED, TEXEL_NO_PATTERN, TEXEL_NO_SURFACE, TEXEL_STAND_IN, TEXEL_STEPS, TEXEL_WATER_SHARE, decode, numberOfStep } from '../../src/world/texel-code.mjs';

/**
 * The colour a part is drawn with in the `ids` view, each of the three as a share of 1: the colour of its name
 * (src/core/standins.ts, colourOfName: FNV-1a over the name's letters, three bytes of the sum kept away from
 * black). tests/tools/texels.test.mjs holds the two together.
 */
export function idColourOf(name) {
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i += 1) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const share = (shift) => 0.25 + (0.75 * ((h >>> shift) & 0xff)) / 255;
  return [share(0), share(8), share(16)];
}

/** The three bytes of that colour where the page writes it whole: a diagnostic view goes into 8 bits plainly (src/core/renderer.ts). */
export function idBytesOf(name) {
  return idColourOf(name).map((v) => Math.round(255 * v));
}

/** What the reader calls the measured pixels whose place in the `ids` view shows no part of the list. */
export const NO_PART = '(no part of the ids view at these pixels)';

/** How far a byte of the `ids` view may lie from the part's own: the half a count of the write into 8 bits, and a tenth for the page's sums before it. */
export const ID_SLACK = 0.6;
/** The least share of its colour a part is still told by: under it three bytes say too little of a colour. */
export const ID_LEAST_SHARE = 0.05;
/** The share of the picture's pixels over which the reader says in a line that edge pixels are many (TX-2, point 6 b). They fail nothing. */
export const EDGE_SAID_SHARE = 0.001;
/**
 * The held things (TX-2, point 7: the lantern, the carried tool, the disc, the idol, the hands and arms), by the
 * ids of their parts in src/hands/parts.json. The arms are of the two hands' parts: each is one skin from the
 * fingers up the arm. The reader gives each of them at arm's length as well as where the view has it.
 */
export const HELD_PARTS = Object.freeze(['hands.main', 'hands.other', 'hands.machete', 'hands.lantern', 'hands.disc', 'hands.idol']);

/**
 * The parts by the colour of their names. The `ids` view draws a part in the colour of its name times one grey of
 * the face's direction (src/core/standins.ts: the tint times the grey, the same share of all three), so a pixel is
 * a part's where one share of the part's colour gives the pixel's three bytes, each within ID_SLACK. Where more
 * than one part fits, they are named together; where none fits, null.
 */
export function partsByColour(names) {
  const all = [...new Set(names)].sort().map((name) => ({ name, at: idColourOf(name) }));
  const found = new Map();
  return (r, g, b) => {
    const key = (r << 16) | (g << 8) | b;
    if (found.has(key)) return found.get(key);
    const fit = [];
    for (const { name, at } of all) {
      // The shares of the part's colour that give each byte: the three ranges must meet.
      const low = Math.max((r - ID_SLACK) / (255 * at[0]), (g - ID_SLACK) / (255 * at[1]), (b - ID_SLACK) / (255 * at[2]), ID_LEAST_SHARE);
      const high = Math.min((r + ID_SLACK) / (255 * at[0]), (g + ID_SLACK) / (255 * at[1]), (b + ID_SLACK) / (255 * at[2]), 1 + ID_SLACK / 255);
      if (low <= high) fit.push(name);
    }
    const said = fit.length === 0 ? null : fit.join(' or ');
    found.set(key, said);
    return said;
  };
}

/**
 * The step at or under which `left` + 1 of the counted pixels lie, counting from `from` up: `steps` is the count of
 * pixels at each step.
 */
function stepAt(steps, left, from) {
  for (let step = from; step <= TEXEL_STEPS; step += 1) {
    if (left < steps[step]) return step;
    left -= steps[step];
  }
  return TEXEL_STEPS;
}

/**
 * The two values of a count of steps (TX-2, point 4), over the pixels that carry a number (those above step 0, the
 * code's least, which are counted apart): the lower middle (the step under which half of them, less one for an odd
 * count, lie) and the value under which 1 in 100 of them lie (the step of the pixel that has a hundredth of the
 * others, rounded down, under it: the lowest pixel itself where there are 100 or fewer). Null where no pixel
 * carries a number.
 */
function valuesOf(steps, pixels) {
  const numbered = pixels - steps[0];
  if (numbered <= 0) return { numbered: 0, middleStep: null, lowStep: null };
  return { numbered, middleStep: stepAt(steps, Math.floor((numbered - 1) / 2), 1), lowStep: stepAt(steps, Math.floor((numbered - 1) / 100), 1) };
}

/**
 * Reads a still of the `texels` view.
 *   texels  the picture's bytes, three a pixel, rows from the top (window.showcase.pixels())
 *   ids     the `ids` view of the same still, the same size, or null: then no part is named
 *   parts   the names of the parts the still was drawn from (the record's list)
 *   times   what a number of the picture as drawn is multiplied by to be the format's (formatTimes)
 *   bar     quality.measures.texelsPerPixelMin
 *   ruled   the rows of NO_PATTERN that a ruling of the lead's names (NO_PATTERN_NAMED: TX-3, point 1 a, water that
 *           flies; TX-7, point 3, the words shown to the walker): a pixel of such a row is let through and counted,
 *           with its share of the view
 *   held    the `texels` view of the same still drawn at a set distance (TX-2, point 7), or null
 *   heldParts  the parts that are given at that distance as well (HELD_PARTS)
 *   waters  the parts that hold a sheet of water (the record's list: `sheets` above 0)
 * A number is read as the lower end of its step: never higher than the one the page wrote.
 *
 * What fails the measure (TX-2, point 6 a and c): a measured pixel under the bar, the pixels at the code's least
 * among them; a stand-in pixel; a pixel of a surface with no pattern that no ruling names; a picture with no measured
 * pixel. A pixel of no surface is not counted. An edge pixel fails nothing.
 */
export function readTexels({ texels, ids = null, width, height, parts = [], times = 1, bar, ruled = NO_PATTERN_NAMED, held = null, heldParts = HELD_PARTS, waters = [] }) {
  const pixels = width * height;
  if (texels.length !== pixels * 3) throw new Error(`The texels picture holds ${texels.length} bytes, and ${width}x${height} pixels of three bytes are ${pixels * 3}.`);
  if (ids !== null && ids.length !== texels.length) throw new Error(`The ids picture holds ${ids.length} bytes and the texels picture ${texels.length}: they are not one still.`);
  if (held !== null && held.length !== texels.length) throw new Error(`The texels picture at the set distance holds ${held.length} bytes and the texels picture ${texels.length}: they are not one still.`);
  if (held !== null && ids === null) throw new Error('The texels picture at the set distance is read by part, and no ids view of the still was handed in.');
  if (!(typeof bar === 'number' && bar > 0)) throw new Error('The bar (quality.measures.texelsPerPixelMin) is no number above 0.');
  if (!(typeof times === 'number' && times > 0 && Number.isFinite(times))) throw new Error('The factor to the format is no number above 0.');
  const partOf = ids === null ? null : partsByColour(parts);
  const heldSet = new Set(heldParts);
  const counts = { measured: 0, noSurface: 0, standIn: 0, noPattern: 0, edge: 0 };
  const noPattern = new Map();
  const all = new Uint32Array(TEXEL_STEPS + 1);
  const byPart = new Map();
  // The bar as a step: a pixel is under the bar where its number, read back and brought to the format, is under it.
  const under = new Uint8Array(TEXEL_STEPS + 1);
  // The same for the picture as it was drawn, with no factor (TX-2, point 3).
  const underDrawn = new Uint8Array(TEXEL_STEPS + 1);
  for (let step = 0; step <= TEXEL_STEPS; step += 1) {
    under[step] = numberOfStep(step) * times < bar ? 1 : 0;
    underDrawn[step] = numberOfStep(step) < bar ? 1 : 0;
  }
  let underBar = 0;
  let underBarDrawn = 0;
  for (let i = 0; i < pixels; i += 1) {
    const read = decode(texels[i * 3], texels[i * 3 + 1], texels[i * 3 + 2]);
    if (read.edge) { counts.edge += 1; continue; }
    if (read.cls === TEXEL_NO_SURFACE) { counts.noSurface += 1; continue; }
    if (read.cls === TEXEL_STAND_IN) { counts.standIn += 1; continue; }
    if (read.cls === TEXEL_NO_PATTERN) {
      counts.noPattern += 1;
      noPattern.set(read.bits, (noPattern.get(read.bits) ?? 0) + 1);
      continue;
    }
    if (read.cls !== TEXEL_MEASURED) throw new Error(`The code of pixel ${i} names the class ${String(read.cls)}, which is none.`);
    counts.measured += 1;
    all[read.bits] += 1;
    underBar += under[read.bits];
    underBarDrawn += underDrawn[read.bits];
    if (partOf !== null) {
      const name = partOf(ids[i * 3], ids[i * 3 + 1], ids[i * 3 + 2]) ?? NO_PART;
      let row = byPart.get(name);
      if (!row) byPart.set(name, (row = { steps: new Uint32Array(TEXEL_STEPS + 1), pixels: 0, under: 0, heldSteps: null, heldPixels: 0 }));
      row.steps[read.bits] += 1;
      row.pixels += 1;
      row.under += under[read.bits];
      if (held !== null && heldSet.has(name)) {
        // The same pixel of the same still, reckoned at the set distance: it is measured there as it is here.
        const at = decode(held[i * 3], held[i * 3 + 1], held[i * 3 + 2]);
        if (at.edge || at.cls !== TEXEL_MEASURED) throw new Error(`Pixel ${i} is measured in the texels view and not in the texels view at the set distance: the two are not one still.`);
        row.heldSteps ??= new Uint32Array(TEXEL_STEPS + 1);
        row.heldSteps[at.bits] += 1;
        row.heldPixels += 1;
      }
    }
  }
  const numberOf = (step) => (step === null ? null : numberOfStep(step) * times);
  const wholeValues = valuesOf(all, counts.measured);
  let leastStep = null;
  for (let step = 1; step <= TEXEL_STEPS && leastStep === null; step += 1) if (all[step] > 0) leastStep = step;
  const waterSet = new Set(waters);
  const rows = [...byPart.entries()].map(([part, row]) => {
    const values = valuesOf(row.steps, row.pixels);
    const out = { part, middle: numberOf(values.middleStep), middleStep: values.middleStep, low: numberOf(values.lowStep), lowStep: values.lowStep, pixels: row.pixels, under: row.under, atLeast: row.steps[0] };
    if (waterSet.has(part)) out.water = true;
    if (row.heldSteps !== null) {
      const at = valuesOf(row.heldSteps, row.heldPixels);
      out.held = { middle: numberOf(at.middleStep), low: numberOf(at.lowStep), pixels: row.heldPixels, atLeast: row.heldSteps[0], under: 0 };
      for (let step = 0; step <= TEXEL_STEPS; step += 1) out.held.under += under[step] * row.heldSteps[step];
    }
    return out;
    // A part with no pixel that carries a number stands first: nothing is lower than the code's least.
  }).sort((a, b) => (a.middleStep ?? 0) - (b.middleStep ?? 0) || b.pixels - a.pixels || (a.part < b.part ? -1 : 1));
  const plain = [...noPattern.entries()].sort((a, b) => a[0] - b[0]).map(([row, count]) => ({ row, name: NO_PATTERN[row] ?? `row ${row}, which the list does not hold`, pixels: count, ruled: ruled.includes(row) }));
  const unruled = plain.filter((p) => !p.ruled).reduce((sum, p) => sum + p.pixels, 0);
  // The pixels of the named rows: let through and counted, with their share of the view (TX-3, point 1 a).
  const namedPixels = counts.noPattern - unruled;
  return {
    width, height, pixels, counts, bar, times,
    // The least number that is one (above the code's least), and apart from it the count of pixels at the code's least.
    least: leastStep === null ? null : { number: numberOf(leastStep) },
    atLeast: all[0],
    middle: numberOf(wholeValues.middleStep), low: numberOf(wholeValues.lowStep),
    underBar, underShare: counts.measured > 0 ? underBar / counts.measured : null,
    underBarDrawn,
    edgeShare: pixels > 0 ? counts.edge / pixels : 0,
    parts: rows, lowest: rows.slice(0, 10), noPattern: plain, unruled, named: namedPixels, namedShare: pixels > 0 ? namedPixels / pixels : 0, namedRows: [...ruled],
    heldRead: held !== null, heldParts: [...heldParts],
    held: rows.filter((row) => heldSet.has(row.part)),
    waters: rows.filter((row) => row.water === true).map((row) => row.part),
    // The measure holds only where there is something measured, every measured pixel meets the bar, and no pixel is
    // a stand-in or of a surface with no pattern that no ruling names.
    pass: counts.measured > 0 && underBar === 0 && counts.standIn === 0 && unruled === 0,
  };
}

/** The name of a kind of mark by its row of TEXEL_KINDS. */
export const kindName = (kind) => TEXEL_KINDS[kind] ?? `kind ${kind}, which the list does not hold`;

/**
 * Reads the kinds of the marks of one still (the lead's ruling TX-7 of Dec 14, 2026, point 5, way 1): three
 * pictures of it, the same size, three bytes a pixel, rows from the top.
 *   texels  the `texels` view as it always is: the number of each measured pixel
 *   kinds   the `texels` view asked for with the word `kinds`: a measured pixel carries the row of TEXEL_KINDS of
 *           its mark in the place of its number; every other pixel is as in `texels`
 *   ids     the `ids` view; parts: the names of the parts the still was drawn from
 *   times, bar  as for readTexels: a pixel is under the bar where its number, brought to the format, is under it
 * For each part, as readTexels names it: its measured pixels and those under the bar, and the same for each kind
 * among them, the kind with the most pixels first. `differ` counts the pixels where the two pictures are not of
 * one class (or, for a class that is not measured, not of one row): they are in no part's row. It is 0 where the
 * two are draws of one still. Nothing fails here: it is no gate.
 */
export function readKinds({ texels, kinds, ids, width, height, parts = [], times = 1, bar }) {
  const pixels = width * height;
  if (texels.length !== pixels * 3) throw new Error(`The texels picture holds ${texels.length} bytes, and ${width}x${height} pixels of three bytes are ${pixels * 3}.`);
  if (!kinds || kinds.length !== texels.length) throw new Error(`The picture of the kinds holds ${kinds ? kinds.length : 'no'} bytes and the texels picture ${texels.length}: they are not one still.`);
  if (!ids || ids.length !== texels.length) throw new Error(`The ids picture holds ${ids ? ids.length : 'no'} bytes and the texels picture ${texels.length}: they are not one still.`);
  if (!(typeof bar === 'number' && bar > 0)) throw new Error('The bar (quality.measures.texelsPerPixelMin) is no number above 0.');
  if (!(typeof times === 'number' && times > 0 && Number.isFinite(times))) throw new Error('The factor to the format is no number above 0.');
  const partOf = partsByColour(parts);
  const under = new Uint8Array(TEXEL_STEPS + 1);
  for (let step = 0; step <= TEXEL_STEPS; step += 1) under[step] = numberOfStep(step) * times < bar ? 1 : 0;
  const byPart = new Map();
  let differ = 0;
  let measured = 0;
  for (let i = 0; i < pixels; i += 1) {
    const read = decode(texels[i * 3], texels[i * 3 + 1], texels[i * 3 + 2]);
    const kind = decode(kinds[i * 3], kinds[i * 3 + 1], kinds[i * 3 + 2]);
    if (read.edge || kind.edge) { if (read.edge !== kind.edge) differ += 1; continue; }
    if (read.cls !== kind.cls || (read.cls !== TEXEL_MEASURED && read.bits !== kind.bits)) { differ += 1; continue; }
    if (read.cls !== TEXEL_MEASURED) continue;
    measured += 1;
    const name = partOf(ids[i * 3], ids[i * 3 + 1], ids[i * 3 + 2]) ?? NO_PART;
    let row = byPart.get(name);
    if (!row) byPart.set(name, (row = { pixels: 0, under: 0, kinds: new Map() }));
    let of = row.kinds.get(kind.bits);
    if (!of) row.kinds.set(kind.bits, (of = { pixels: 0, under: 0 }));
    row.pixels += 1;
    row.under += under[read.bits];
    of.pixels += 1;
    of.under += under[read.bits];
  }
  const rows = [...byPart.entries()].map(([part, row]) => ({
    part, pixels: row.pixels, under: row.under,
    kinds: [...row.kinds.entries()].map(([kind, of]) => ({ kind, name: kindName(kind), pixels: of.pixels, under: of.under })).sort((a, b) => b.pixels - a.pixels || a.kind - b.kind),
  })).sort((a, b) => (a.part < b.part ? -1 : 1));
  return { width, height, pixels, measured, differ, parts: rows };
}

/** A number as it is printed: three figures that count, cut off and never rounded up (a number under the bar is never printed as the bar). */
export function shown(number) {
  if (number === null || !Number.isFinite(number)) return 'none';
  if (!(number > 0)) return '0';
  const scale = 10 ** (2 - Math.floor(Math.log10(number)));
  return Number((Math.floor(number * scale * (1 + 1e-12)) / scale).toPrecision(3)).toString();
}

/** The row of NO_PATTERN that holds the words shown to the walker (the lead's ruling TX-7 of Dec 14, 2026, point 3). */
export const WORDS_ROW = NO_PATTERN.findIndex((name) => name.startsWith('the words shown to the walker'));

/**
 * The known limit of that row, said beside its share in the still's print and as the last sentence of the take's
 * line of the words (the lead's rulings TX-9-B, row 4, of Dec 14, 2026, and TX-10, point 1, of Dec 15, 2026): the
 * view writes the whole sheet as the row, so what shows through its clear parts has no number in those pixels.
 */
export const WORDS_LIMIT = 'The whole sheet of a line of words is counted, its clear parts with its letters: what stands behind a sheet is not measured in those pixels.';

const hundredths = (share) => (share === null ? 'none' : `${(100 * share).toFixed(2)} in 100`);

/** The words for the pixels at the code's least (TX-2, point 4). */
export const AT_LEAST_WORDS = 'a mapping that gives a texture point no area';

/**
 * The reader's text: the format; where the picture's own camera is not the format's, the factor and the count
 * under the bar as drawn; the counts by class and of edge pixels; the least number; the share of measured pixels
 * under the bar; the ten parts with the lowest middle value, each with its middle value, the value under which 1 in
 * 100 of its pixels lie, its count of pixels and of them those under the bar and those at the code's least; the
 * held things at arm's length beside where the view has them; what a water's number is of; how a pixel is given to
 * a part; one pass line in the words of the kit's table (kit/07-QUALITY-BAR.md, Measures:
 * "`quality.measures.texelsPerPixelMin` texture points per pixel, or more, on everything in a judged view").
 *   heldAtM  quality.measures.texelsHeldAtM, where the still was drawn at that distance too
 */
export function linesOf(got, { view, tier, format, drawn, heldAtM = null, readAt = null }) {
  const lines = [];
  // The first words, where the view is not the one the measure is read at (TX-3, point 4).
  if (readAt !== null) lines.push(`texels: ${view} is not the view this measure is read at: for its unit the walker's still, ${readAt}, is read in place of the test view (kit/07-QUALITY-BAR.md, Measures, Texture detail). What follows is of ${view}, says what it holds, and gives no pass line. Read the measure: npm run measure -- --texels --view ${readAt}`);
  const c = got.counts;
  lines.push(`texels: ${view} at the ${tier} tier, read for the format ${format.name}: ${format.width}x${format.height}, ${shown(format.fovWidthDegrees)} degrees wide (one pixel takes 1 part in ${format.focalPx.toFixed(1)} of the distance at the picture's middle). Drawn at ${drawn.width}x${drawn.height} with a view ${Number(drawn.fovWidthDegrees.toFixed(3))} degrees wide: each number is the drawn picture's times ${Number(got.times.toFixed(6))}.`);
  if (got.times !== 1) lines.push(`texels: the picture as drawn is not the format's (its size or its camera's width of view): the factor to the format is ${Number(got.times.toFixed(6))}; as drawn, with no factor, ${got.underBarDrawn} of ${c.measured} measured pixels are under the bar (${hundredths(c.measured > 0 ? got.underBarDrawn / c.measured : null)}). The pass line is reckoned for the format alone.`);
  lines.push(`texels: ${got.pixels} pixels: measured ${c.measured}, no surface ${c.noSurface}, stand-in ${c.standIn}, no pattern ${c.noPattern}; edge ${c.edge} (blended, read as no number). Of the pixels of no pattern, ${got.named} are of a surface the lead has named (${got.namedRows.map((row) => (NO_PATTERN[row] ?? `row ${row}`).split(' (')[0]).join('; ')}), let through and counted: ${hundredths(got.namedShare)} of the view.`);
  if (got.edgeShare > EDGE_SAID_SHARE) lines.push(`texels: edge pixels are more than ${EDGE_SAID_SHARE * 1000} in 1000 of the picture: ${c.edge} of ${got.pixels} (${(1000 * got.edgeShare).toFixed(2)} in 1000). They fail nothing; no number is read from them.`);
  const floor = got.atLeast > 0 ? `; apart from it ${got.atLeast} measured pixels are at the least the code carries (${TEXEL_LEAST} or less: ${AT_LEAST_WORDS}), and count under the bar` : '';
  lines.push(`texels: the least number: ${c.measured === 0 ? 'none (no pixel is measured)' : got.least === null ? 'none above the least the code carries' : `${shown(got.least.number)} texture points per pixel`}${floor}.`);
  lines.push(`texels: under the bar of ${got.bar}: ${got.underBar} of ${c.measured} measured pixels (${hundredths(got.underShare)}).`);
  const rowOf = (row) => `${row.middle === null ? 'none' : shown(row.middle)}; ${row.low === null ? 'none' : shown(row.low)}; ${row.pixels}; ${row.under}; ${row.atLeast}`;
  if (got.lowest.length > 0) {
    lines.push(`texels: the ${got.lowest.length === 10 ? 'ten' : got.lowest.length} parts with the lowest middle value of ${got.parts.length} seen (the part named by the ids view; middle; the value under which 1 in 100 of its pixels lie; pixels; of them under the bar; of them at the least the code carries, ${AT_LEAST_WORDS}. The two values are reckoned over the part's pixels that carry a number; those at the least are in neither value, are counted apart, and still count under the bar):`);
    got.lowest.forEach((row, i) => lines.push(`texels:   ${i + 1}. ${row.part}: ${rowOf(row)}`));
  } else lines.push('texels: no part is named: no measured pixel, or no ids view of the still.');
  if (heldAtM !== null) {
    const seen = got.held.filter((row) => row.held);
    if (seen.length === 0) lines.push(`texels: held things (${got.heldParts.join(', ')}): none is seen measured in this view.`);
    else {
      lines.push(`texels: the held things seen, each where the view has it and at arm's length (quality.measures.texelsHeldAtM: ${heldAtM} m from the eye, straight on; one pixel of the format is then ${shown((1000 * heldAtM) / format.focalPx)} mm wide on it). Each: middle; the value under which 1 in 100 of its pixels lie; pixels; under the bar; at the least the code carries. The pass line is of where the view has them:`);
      for (const row of seen) {
        lines.push(`texels:   ${row.part}, where the view has it: ${rowOf(row)}`);
        lines.push(`texels:   ${row.part}, at arm's length: ${rowOf(row.held)}`);
      }
    }
  }
  if (got.waters.length > 0) lines.push(`texels: water (${got.waters.join(', ')}): the number of a water is of its ripple pattern alone: one texture point of it is the finest length its recipe draws over the whole sheet at ${TEXEL_WATER_SHARE} of its strongest or more (TEXEL_WATER_SHARE of src/world/texel-code.mjs). What a water mirrors is not counted. The mark takes no account of water.rippleFade (config/look.json), by which a recipe lets a ripple go out where the picture cannot hold it.`);
  if (got.parts.length > 0) lines.push(`texels: a pixel is given to a part where one share of the part's colour in the ids view gives the pixel's three bytes, each within ${ID_SLACK} of a count (ID_SLACK), at a share of ${ID_LEAST_SHARE} or more (ID_LEAST_SHARE): tools/lib/texels-core.mjs.`);
  for (const row of got.noPattern) lines.push(`texels: no pattern${row.ruled ? ', named by the lead\'s ruling and let through' : ', which no ruling names: it fails'}: ${row.name}: ${row.pixels} pixels (${hundredths(got.pixels > 0 ? row.pixels / got.pixels : null)} of the view).${row.row === WORDS_ROW ? ` ${WORDS_LIMIT}` : ''}`);
  const said = `${got.bar} texture points per pixel, or more, on everything in a judged view (quality.measures.texelsPerPixelMin)`;
  const through = got.named > 0 ? `; ${got.named} pixels of a surface with no pattern that the lead has named are let through (${hundredths(got.namedShare)} of the view)` : '';
  if (readAt !== null) lines.push(`texels: NO PASS LINE: ${view} is not the view the measure is read at; it is read at ${readAt}.`);
  else if (got.pass) lines.push(`texels: PASS: ${said}${through}.`);
  else {
    const why = [];
    if (c.measured === 0) why.push('no pixel is measured');
    if (got.underBar > 0) why.push(`${got.underBar} measured pixels are under it`);
    if (c.standIn > 0) why.push(`${c.standIn} pixels are of a stand-in`);
    if (got.unruled > 0) why.push(`${got.unruled} pixels are of a surface with no pattern that no ruling names`);
    lines.push(`texels: FAIL: not ${said}: ${why.join('; ')}${through}.`);
  }
  return lines;
}
