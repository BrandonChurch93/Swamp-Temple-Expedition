// The reader of the `texels` view (kit/07-QUALITY-BAR.md, Measures: "Texture detail"; the lead's ruling TX-1 of
// Dec 14, 2026, rule 7). Pure: it is handed the pixels of the `texels` view and of the `ids` view of the same
// still and the names of the parts the still was drawn from, and it answers in numbers and in lines of text.
// Nothing here draws, opens a page or reads a file; no picture is opened or made. The code in a pixel is read by
// the one module that also writes it (src/world/texel-code.mjs).
import { NO_PATTERN, TEXEL_MEASURED, TEXEL_NO_PATTERN, TEXEL_NO_SURFACE, TEXEL_STAND_IN, TEXEL_STEPS, decode, numberOfStep } from '../../src/world/texel-code.mjs';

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
const ID_SLACK = 0.6;
/** The least share of its colour a part is still told by: under it three bytes say too little of a colour. */
const ID_LEAST_SHARE = 0.05;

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

/** The lower middle of a count of steps: the step under which half the pixels, less one for an odd count, lie. */
function middleStep(steps, count) {
  let left = Math.floor((count - 1) / 2);
  for (let step = 0; step <= TEXEL_STEPS; step += 1) {
    if (left < steps[step]) return step;
    left -= steps[step];
  }
  return TEXEL_STEPS;
}

/**
 * Reads a still of the `texels` view.
 *   texels  the picture's bytes, three a pixel, rows from the top (window.showcase.pixels())
 *   ids     the `ids` view of the same still, the same size, or null: then no part is named
 *   parts   the names of the parts the still was drawn from (the record's list)
 *   times   what a number of the picture as drawn is multiplied by to be the format's (formatTimes)
 *   bar     quality.measures.texelsPerPixelMin
 *   ruled   the rows of NO_PATTERN that a ruling of the lead's names as surfaces with no pattern: none stands yet
 * A number is read as the lower end of its step: never higher than the one the page wrote.
 */
export function readTexels({ texels, ids = null, width, height, parts = [], times = 1, bar, ruled = [] }) {
  const pixels = width * height;
  if (texels.length !== pixels * 3) throw new Error(`The texels picture holds ${texels.length} bytes, and ${width}x${height} pixels of three bytes are ${pixels * 3}.`);
  if (ids !== null && ids.length !== texels.length) throw new Error(`The ids picture holds ${ids.length} bytes and the texels picture ${texels.length}: they are not one still.`);
  if (!(typeof bar === 'number' && bar > 0)) throw new Error('The bar (quality.measures.texelsPerPixelMin) is no number above 0.');
  if (!(typeof times === 'number' && times > 0 && Number.isFinite(times))) throw new Error('The factor to the format is no number above 0.');
  const partOf = ids === null ? null : partsByColour(parts);
  const counts = { measured: 0, noSurface: 0, standIn: 0, noPattern: 0, edge: 0 };
  const noPattern = new Map();
  const all = new Uint32Array(TEXEL_STEPS + 1);
  const byPart = new Map();
  // The bar as a step: a pixel is under the bar where its number, read back and brought to the format, is under it.
  const under = new Uint8Array(TEXEL_STEPS + 1);
  for (let step = 0; step <= TEXEL_STEPS; step += 1) under[step] = numberOfStep(step) * times < bar ? 1 : 0;
  let underBar = 0;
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
    if (partOf !== null) {
      const name = partOf(ids[i * 3], ids[i * 3 + 1], ids[i * 3 + 2]) ?? NO_PART;
      let row = byPart.get(name);
      if (!row) byPart.set(name, (row = { steps: new Uint32Array(TEXEL_STEPS + 1), pixels: 0, under: 0 }));
      row.steps[read.bits] += 1;
      row.pixels += 1;
      row.under += under[read.bits];
    }
  }
  let leastStep = null;
  for (let step = 0; step <= TEXEL_STEPS && leastStep === null; step += 1) if (all[step] > 0) leastStep = step;
  const numberOf = (step) => numberOfStep(step) * times;
  const rows = [...byPart.entries()].map(([part, row]) => {
    const step = middleStep(row.steps, row.pixels);
    return { part, middle: numberOf(step), middleStep: step, pixels: row.pixels, under: row.under };
  }).sort((a, b) => a.middleStep - b.middleStep || b.pixels - a.pixels || (a.part < b.part ? -1 : 1));
  const plain = [...noPattern.entries()].sort((a, b) => a[0] - b[0]).map(([row, count]) => ({ row, name: NO_PATTERN[row] ?? `row ${row}, which the list does not hold`, pixels: count, ruled: ruled.includes(row) }));
  const unruled = plain.filter((p) => !p.ruled).reduce((sum, p) => sum + p.pixels, 0);
  return {
    width, height, pixels, counts, bar, times,
    least: leastStep === null ? null : { number: numberOf(leastStep), atEndOfCode: leastStep === 0 },
    underBar, underShare: counts.measured > 0 ? underBar / counts.measured : null,
    parts: rows, lowest: rows.slice(0, 10), noPattern: plain, unruled,
    // The measure holds only where there is something measured, every measured pixel meets the bar, and no pixel is
    // a stand-in or of a surface with no pattern that no ruling names.
    pass: counts.measured > 0 && underBar === 0 && counts.standIn === 0 && unruled === 0,
  };
}

/** A number as it is printed: three figures that count, cut off and never rounded up (a number under the bar is never printed as the bar). */
export function shown(number) {
  if (number === null || !Number.isFinite(number)) return 'none';
  if (!(number > 0)) return '0';
  const scale = 10 ** (2 - Math.floor(Math.log10(number)));
  return Number((Math.floor(number * scale * (1 + 1e-12)) / scale).toPrecision(3)).toString();
}

const hundredths = (share) => (share === null ? 'none' : `${(100 * share).toFixed(2)} in 100`);

/**
 * The reader's text: the format; the counts by class and of edge pixels; the least number; the share of measured
 * pixels under the bar; the ten parts with the lowest middle value, each with its count of pixels; one pass line
 * in the words of the kit's table (kit/07-QUALITY-BAR.md, Measures: "`quality.measures.texelsPerPixelMin` texture
 * points per pixel, or more, on everything in a judged view").
 */
export function linesOf(got, { view, tier, format, drawn }) {
  const lines = [];
  const c = got.counts;
  lines.push(`texels: ${view} at the ${tier} tier, read for the format ${format.name}: ${format.width}x${format.height}, ${shown(format.fovWidthDegrees)} degrees wide (one pixel takes 1 part in ${format.focalPx.toFixed(1)} of the distance at the picture's middle). Drawn at ${drawn.width}x${drawn.height} with a view ${Number(drawn.fovWidthDegrees.toFixed(3))} degrees wide: each number as drawn times ${Number(got.times.toFixed(6))}.`);
  lines.push(`texels: ${got.pixels} pixels: measured ${c.measured}, no surface ${c.noSurface}, stand-in ${c.standIn}, no pattern ${c.noPattern}; edge ${c.edge} (blended, read as no number).`);
  lines.push(`texels: the least number: ${got.least === null ? 'none (no pixel is measured)' : `${shown(got.least.number)}${got.least.atEndOfCode ? ' or less (the least the code carries)' : ''} texture points per pixel`}.`);
  lines.push(`texels: under the bar of ${got.bar}: ${got.underBar} of ${c.measured} measured pixels (${hundredths(got.underShare)}).`);
  if (got.lowest.length > 0) {
    lines.push(`texels: the ${got.lowest.length === 10 ? 'ten' : got.lowest.length} parts with the lowest middle value of ${got.parts.length} seen (the part named by the ids view; middle; pixels; of them under the bar):`);
    got.lowest.forEach((row, i) => lines.push(`texels:   ${i + 1}. ${row.part}: ${shown(row.middle)}; ${row.pixels}; ${row.under}`));
  } else lines.push('texels: no part is named: no measured pixel, or no ids view of the still.');
  for (const row of got.noPattern) lines.push(`texels: no pattern${row.ruled ? ' (ruled)' : ', which no ruling names yet'}: ${row.name}: ${row.pixels} pixels.`);
  const said = `${got.bar} texture points per pixel, or more, on everything in a judged view (quality.measures.texelsPerPixelMin)`;
  if (got.pass) lines.push(`texels: PASS: ${said}.`);
  else {
    const why = [];
    if (c.measured === 0) why.push('no pixel is measured');
    if (got.underBar > 0) why.push(`${got.underBar} measured pixels are under it`);
    if (c.standIn > 0) why.push(`${c.standIn} pixels are of a stand-in`);
    if (got.unruled > 0) why.push(`${got.unruled} pixels are of a surface with no pattern that no ruling names`);
    lines.push(`texels: FAIL: not ${said}: ${why.join('; ')}.`);
  }
  return lines;
}
