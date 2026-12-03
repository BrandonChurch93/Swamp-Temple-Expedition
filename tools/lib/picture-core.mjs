// What `crops`, `compare`, `sheet`, `measure` and `pack` share: pictures as plain rows of bytes, cut, fitted and
// set side by side by code. Nothing here draws on a picture: no line, number, cell or ruler. A picture is copied
// whole into its own place; a name stands in a plain band under it and is never drawn on it
// (AGENTS.md, Blocked turns; kit/07-QUALITY-BAR.md, Measures and Packs). No function here opens a picture to look at it.
import { decodePng, encodePng } from './png.mjs';

const whole = (n, what) => { if (!Number.isInteger(n) || n < 0) throw new Error(`${what} is not a whole number of 0 or more: ${n}`); return n; };

/** A decoded PNG as { width, height, data }, data being RGBA bytes. */
export function pictureOf(pngBytes) {
  const got = decodePng(pngBytes);
  if (got.channels === 4) return { width: got.width, height: got.height, data: got.data };
  const data = Buffer.alloc(got.width * got.height * 4, 255);
  for (let p = 0; p < got.width * got.height; p += 1) { data[p * 4] = got.data[p * 3]; data[p * 4 + 1] = got.data[p * 3 + 1]; data[p * 4 + 2] = got.data[p * 3 + 2]; }
  return { width: got.width, height: got.height, data };
}

/** The PNG of a picture. */
export function pngOf(picture) {
  const { width, data } = picture;
  return encodePng(width, picture.height, (x, y) => { const p = (y * width + x) * 4; return [data[p], data[p + 1], data[p + 2], data[p + 3]]; });
}

/** A plain picture of one colour, [r, g, b]. */
export function plain(width, height, colour) {
  const data = Buffer.alloc(width * height * 4);
  for (let p = 0; p < width * height; p += 1) { data[p * 4] = colour[0]; data[p * 4 + 1] = colour[1]; data[p * 4 + 2] = colour[2]; data[p * 4 + 3] = 255; }
  return { width, height, data };
}

/** The part of a picture inside a rect { x, y, width, height }, pixel for pixel. Throws when the rect leaves the picture. */
export function cropOf(picture, rect) {
  const x = whole(rect.x, 'x'); const y = whole(rect.y, 'y'); const w = whole(rect.width, 'width'); const h = whole(rect.height, 'height');
  if (w === 0 || h === 0 || x + w > picture.width || y + h > picture.height) throw new Error(`the crop ${x},${y} ${w}x${h} does not lie inside the picture (${picture.width}x${picture.height})`);
  const data = Buffer.alloc(w * h * 4);
  for (let row = 0; row < h; row += 1) picture.data.copy(data, row * w * 4, ((y + row) * picture.width + x) * 4, ((y + row) * picture.width + x + w) * 4);
  return { width: w, height: h, data };
}

/** The size a picture takes when it is fitted inside `max` (a width and a height), its shape kept. It is never made larger. */
export function fittedSize(size, max) {
  const scale = Math.min(1, max.width / size.width, max.height / size.height);
  return { width: Math.max(1, Math.round(size.width * scale)), height: Math.max(1, Math.round(size.height * scale)) };
}

/** A picture made smaller to a size: each new pixel is the mean of the pixels it covers. The same size gives the same bytes. */
export function scaled(picture, size) {
  if (size.width === picture.width && size.height === picture.height) return { width: picture.width, height: picture.height, data: Buffer.from(picture.data) };
  if (size.width > picture.width || size.height > picture.height) throw new Error('a picture is never made larger');
  const out = Buffer.alloc(size.width * size.height * 4);
  const sx = picture.width / size.width; const sy = picture.height / size.height;
  for (let y = 0; y < size.height; y += 1) {
    const y0 = Math.floor(y * sy); const y1 = Math.max(y0 + 1, Math.min(picture.height, Math.floor((y + 1) * sy)));
    for (let x = 0; x < size.width; x += 1) {
      const x0 = Math.floor(x * sx); const x1 = Math.max(x0 + 1, Math.min(picture.width, Math.floor((x + 1) * sx)));
      let r = 0; let g = 0; let b = 0; let a = 0;
      for (let v = y0; v < y1; v += 1) for (let u = x0; u < x1; u += 1) { const p = (v * picture.width + u) * 4; r += picture.data[p]; g += picture.data[p + 1]; b += picture.data[p + 2]; a += picture.data[p + 3]; }
      const n = (y1 - y0) * (x1 - x0); const q = (y * size.width + x) * 4;
      out[q] = Math.round(r / n); out[q + 1] = Math.round(g / n); out[q + 2] = Math.round(b / n); out[q + 3] = Math.round(a / n);
    }
  }
  return { width: size.width, height: size.height, data: out };
}

/**
 * The crops that cover a still whole at full size, none larger than `max` pixels on a side: as few as cover it,
 * spread evenly, so that neighbours overlap rather than leave a strip out. Returns rects, row by row.
 */
export function coveringCrops(size, max) {
  const along = (length) => {
    const count = Math.ceil(length / max); const side = Math.min(max, length);
    return Array.from({ length: count }, (_, i) => ({ at: count === 1 ? 0 : Math.round((i * (length - side)) / (count - 1)), side }));
  };
  const columns = along(size.width); const rows = along(size.height);
  return rows.flatMap((r) => columns.map((c) => ({ x: c.at, y: r.at, width: c.side, height: r.side })));
}

/** Where a rect lies in a picture, in words: "the upper left", "the middle", "the lower right" and so on. */
export function placeInWords(rect, size) {
  const third = (centre, length, names) => names[Math.min(2, Math.floor((centre / length) * 3))];
  const v = third(rect.y + rect.height / 2, size.height, ['upper', 'middle', 'lower']);
  const h = third(rect.x + rect.width / 2, size.width, ['left', 'middle', 'right']);
  const where = v === 'middle' && h === 'middle' ? 'the middle' : v === 'middle' ? `the middle ${h}` : h === 'middle' ? `the ${v} middle` : `the ${v} ${h}`;
  return `${where} of the picture: ${rect.width} by ${rect.height} pixels from ${rect.x} across and ${rect.y} down, of ${size.width} by ${size.height}`;
}

/**
 * Sets pictures side by side on a plain ground, in rows of `columns`, each in a cell of its own with a plain band
 * under it for its name. Returns { width, height, data, places }, where places[i] = { picture: rect, band: rect }.
 * A picture is copied whole and unchanged into its rect; the ground between cells and the bands are one plain colour each.
 */
export function sideBySide(pictures, { columns = pictures.length, gap, band, ground, bandColour }) {
  if (pictures.length === 0) throw new Error('no picture to set side by side');
  const cols = Math.min(columns, pictures.length); const rows = Math.ceil(pictures.length / cols);
  const colWidth = Array.from({ length: cols }, (_, c) => Math.max(...pictures.filter((_, i) => i % cols === c).map((p) => p.width)));
  const rowHeight = Array.from({ length: rows }, (_, r) => Math.max(...pictures.slice(r * cols, (r + 1) * cols).map((p) => p.height)));
  const width = gap + colWidth.reduce((a, w) => a + w + gap, 0);
  const height = gap + rowHeight.reduce((a, h) => a + h + band + gap, 0);
  const out = plain(width, height, ground);
  const places = [];
  pictures.forEach((picture, i) => {
    const c = i % cols; const r = Math.floor(i / cols);
    const cellX = gap + colWidth.slice(0, c).reduce((a, w) => a + w + gap, 0);
    const cellY = gap + rowHeight.slice(0, r).reduce((a, h) => a + h + band + gap, 0);
    const x = cellX + Math.floor((colWidth[c] - picture.width) / 2);
    const y = cellY + (rowHeight[r] - picture.height);
    for (let row = 0; row < picture.height; row += 1) picture.data.copy(out.data, ((y + row) * width + x) * 4, row * picture.width * 4, (row + 1) * picture.width * 4);
    const bandRect = { x: cellX, y: cellY + rowHeight[r], width: colWidth[c], height: band };
    for (let row = 0; row < band; row += 1) for (let u = 0; u < bandRect.width; u += 1) { const p = ((bandRect.y + row) * width + bandRect.x + u) * 4; out.data[p] = bandColour[0]; out.data[p + 1] = bandColour[1]; out.data[p + 2] = bandColour[2]; }
    places.push({ picture: { x, y, width: picture.width, height: picture.height }, band: bandRect });
  });
  return { ...out, places };
}

/**
 * Lays a mask of letters (one byte a pixel, the size of the band) into a band of a sheet made by `sideBySide`.
 * It writes inside that band and nowhere else: a place that is not a band of this sheet is refused.
 */
export function nameInBand(sheet, place, mask, colour) {
  const band = place.band;
  if (!sheet.places.some((p) => p.band === band)) throw new Error('a name is laid only into a band of the sheet, under its picture');
  if (mask.length !== band.width * band.height) throw new Error('the mask of a name has the size of its band');
  for (let y = 0; y < band.height; y += 1) for (let x = 0; x < band.width; x += 1) {
    const m = mask[y * band.width + x] / 255; if (m === 0) continue;
    const p = ((band.y + y) * sheet.width + band.x + x) * 4;
    for (let k = 0; k < 3; k += 1) sheet.data[p + k] = Math.round(sheet.data[p + k] * (1 - m) + colour[k] * m);
  }
}

/** Whether the part of a sheet inside a place's picture rect is that picture, byte for byte. */
export function holdsUnmarked(sheet, place, picture) {
  const r = place.picture;
  if (r.width !== picture.width || r.height !== picture.height) return false;
  for (let row = 0; row < r.height; row += 1) {
    const from = ((r.y + row) * sheet.width + r.x) * 4;
    if (sheet.data.compare(picture.data, row * r.width * 4, (row + 1) * r.width * 4, from, from + r.width * 4) !== 0) return false;
  }
  return true;
}

/**
 * The fixed patches of a view: `count` squares in rows of `columns`, each `sideOfHeight` of the picture's height on
 * a side, their centres spread evenly. They are given as parts of the picture (0 to 1), so that a still and the
 * picture it sits beside are read at the same places whatever their sizes. Nothing marks them on a picture.
 */
export function patchPlaces(count, columns, sideOfHeight) {
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, i) => ({ index: i + 1, cx: ((i % columns) + 0.5) / columns, cy: (Math.floor(i / columns) + 0.5) / rows, sideOfHeight }));
}

/** A patch as a rect of whole pixels of a picture. */
export function patchRect(place, size) {
  const side = Math.max(1, Math.round(place.sideOfHeight * size.height));
  const x = Math.min(size.width - side, Math.max(0, Math.round(place.cx * size.width - side / 2)));
  const y = Math.min(size.height - side, Math.max(0, Math.round(place.cy * size.height - side / 2)));
  return { x, y, width: side, height: side };
}

const toLinear = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const round = (n, places = 4) => Number(n.toFixed(places));

/** The mean of a rect of a picture: its colour as sRGB bytes, and its light as relative luminance (0 to 1, linear, Rec. 709). */
export function patchMean(picture, rect) {
  let r = 0; let g = 0; let b = 0; let light = 0;
  for (let y = rect.y; y < rect.y + rect.height; y += 1) for (let x = rect.x; x < rect.x + rect.width; x += 1) {
    const p = (y * picture.width + x) * 4; const R = picture.data[p]; const G = picture.data[p + 1]; const B = picture.data[p + 2];
    r += R; g += G; b += B; light += 0.2126 * toLinear(R) + 0.7152 * toLinear(G) + 0.0722 * toLinear(B);
  }
  const n = rect.width * rect.height;
  return { colour: [round(r / n, 2), round(g / n, 2), round(b / n, 2)], light: round(light / n, 5) };
}

/**
 * The patches of a still against the same patches of its picture. Returns { patches, light, colour }: for each
 * patch both means and their difference; over all patches the mean difference of light (signed and unsigned) and
 * of colour (the distance between the two mean colours, in sRGB bytes). There is no pass line (kit/07, Measures).
 */
export function patchesAgainst(still, picture, places) {
  const patches = places.map((place) => {
    const a = patchMean(still, patchRect(place, still)); const b = patchMean(picture, patchRect(place, picture));
    return { index: place.index, at: { across: round(place.cx), down: round(place.cy) }, still: a, picture: b, lightDifference: round(a.light - b.light, 5), colourDistance: round(Math.hypot(a.colour[0] - b.colour[0], a.colour[1] - b.colour[1], a.colour[2] - b.colour[2]), 2) };
  });
  const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length;
  return {
    patches,
    light: { meanDifference: round(mean(patches.map((p) => p.lightDifference)), 5), meanAbsDifference: round(mean(patches.map((p) => Math.abs(p.lightDifference))), 5), spreadStill: round(Math.max(...patches.map((p) => p.still.light)) - Math.min(...patches.map((p) => p.still.light)), 5), spreadPicture: round(Math.max(...patches.map((p) => p.picture.light)) - Math.min(...patches.map((p) => p.picture.light)), 5) },
    colour: { meanDistance: round(mean(patches.map((p) => p.colourDistance)), 2), largestDistance: round(Math.max(...patches.map((p) => p.colourDistance)), 2) },
  };
}
