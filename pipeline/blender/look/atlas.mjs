// The second UV set of the light bake: every chart gets its own rectangle of texels in one square
// atlas. Two kinds of chart:
//   a leaf      one texel, its own: a leaf carries one value of light, read at the texel's centre
//   a surface   width x height metres at one density (texels a metre), the same for every surface
// The leaves fill whole rows from the top; the surfaces are packed in shelves under them, with a
// gutter between charts. The density is the largest at which every surface fits. Pure arithmetic:
// the same charts and the same size give the same atlas on every machine.

export const GUTTER = 2; // texels between two charts
export const EDGE = 1;   // texels kept free at the atlas's edge
export const MIN_SIDE = 2; // a surface chart is never narrower than this

const texels = (metres, density) => Math.max(MIN_SIDE, Math.ceil(metres * density));

/** Packs the surfaces at one density. Returns the placements, or null when they do not fit. */
export function packAt(surfaces, size, firstRow, density) {
  const boxes = surfaces.map((c, i) => ({ i, w: texels(c.widthM, density), h: texels(c.heightM, density) }));
  for (const b of boxes) if (b.w > size - 2 * EDGE || b.h > size - firstRow - 2 * EDGE) return null;
  boxes.sort((a, b) => b.h - a.h || b.w - a.w || a.i - b.i);
  const placed = new Array(surfaces.length);
  let x = EDGE; let y = firstRow + EDGE; let shelf = 0;
  for (const b of boxes) {
    if (x + b.w > size - EDGE) { x = EDGE; y += shelf + GUTTER; shelf = 0; }
    if (y + b.h > size - EDGE) return null;
    placed[b.i] = { x, y, w: b.w, h: b.h };
    x += b.w + GUTTER;
    shelf = Math.max(shelf, b.h);
  }
  return placed;
}

/**
 * Packs every chart into one atlas of size x size texels.
 * Returns { size, density, rects (one a chart, in the order given: {x, y, w, h} in texels, y from the
 * top row down), leafRows, covered: { leaves, surfaces, all }, share (covered / all texels) }.
 */
export function packAtlas(charts, size) {
  if (!Number.isInteger(size) || size < 16) throw new Error(`An atlas is a whole number of texels a side, 16 or more, not ${size}.`);
  const leaves = charts.map((c, i) => ({ c, i })).filter((e) => e.c.leaf);
  const surfaces = charts.map((c, i) => ({ c, i })).filter((e) => !e.c.leaf);
  const leafRows = Math.ceil(leaves.length / size);
  if (leafRows >= size - 4) throw new Error(`${leaves.length} leaves do not leave room for a surface in an atlas of ${size}.`);
  const rects = new Array(charts.length);
  leaves.forEach((e, n) => { rects[e.i] = { x: n % size, y: Math.floor(n / size), w: 1, h: 1 }; });
  const firstRow = leafRows ? leafRows + GUTTER - EDGE : 0;
  let density = 0; let placed = null;
  if (surfaces.length) {
    const list = surfaces.map((e) => e.c);
    let low = 0; let high = 1;
    while (packAt(list, size, firstRow, high)) { low = high; high *= 2; if (high > 1e6) break; }
    if (low === 0 && !packAt(list, size, firstRow, 1e-6)) throw new Error(`The ${surfaces.length} surfaces do not fit an atlas of ${size} at any density.`);
    for (let k = 0; k < 40; k += 1) { const mid = (low + high) / 2; if (packAt(list, size, firstRow, mid)) low = mid; else high = mid; }
    density = low || 1e-6;
    placed = packAt(list, size, firstRow, density);
    surfaces.forEach((e, n) => { rects[e.i] = placed[n]; });
  }
  const coveredSurfaces = surfaces.reduce((a, e) => a + rects[e.i].w * rects[e.i].h, 0);
  const covered = { leaves: leaves.length, surfaces: coveredSurfaces, all: leaves.length + coveredSurfaces };
  return { size, density, rects, leafRows, covered, share: covered.all / (size * size) };
}

/** The place of a chart's own (u, v), 0 to 1, in the atlas, 0 to 1, with v up as an image's UV has it. A leaf's corners stand just inside its one texel. */
export function atlasUv(rect, uv, size, leaf) {
  const inset = leaf ? 0.05 : 0;
  const x = rect.x + inset + uv[0] * (rect.w - 2 * inset);
  const y = rect.y + inset + uv[1] * (rect.h - 2 * inset);
  return [x / size, 1 - y / size];
}

/**
 * Which kind of piece owns each texel: one byte a texel, 0 for none, else 1 + the place of the kind
 * in `kinds`. Rows run from the top, as the rectangles do. Data for a count by code, never a picture.
 */
export function ownerMap(charts, atlas, kinds) {
  const map = new Uint8Array(atlas.size * atlas.size);
  charts.forEach((chart, n) => {
    const r = atlas.rects[n]; const id = kinds.indexOf(chart.kind) + 1;
    for (let y = r.y; y < r.y + r.h; y += 1) map.fill(id, y * atlas.size + r.x, y * atlas.size + r.x + r.w);
  });
  return map;
}

/** True when no two rectangles share a texel and each lies inside the atlas. For the tests. */
export function rectsAreApart(rects, size) {
  const seen = new Uint8Array(size * size);
  for (const r of rects) {
    if (r.x < 0 || r.y < 0 || r.x + r.w > size || r.y + r.h > size) return false;
    for (let y = r.y; y < r.y + r.h; y += 1) for (let x = r.x; x < r.x + r.w; x += 1) { if (seen[y * size + x]) return false; seen[y * size + x] = 1; }
  }
  return true;
}
