// The heavy test scene's pieces as one mesh for the light bake (kit/08-BUILD-ORDER.md, Phase 0, step 14).
// The pieces are read from out/work/testscene/pieces.json (`npm run still -- --pieces`): kind, place,
// turn and size of each. The unit shape of each kind is built here from the same formulae as
// src/testscene/shapes.ts, which pieces.json gives in words. Every piece is cut into charts: flat
// rectangles of surface, each with its size in metres, so that a second UV set can be packed for it.
// Nothing here ships, and nothing here reads a clock or a random number of its own.

const TAU = Math.PI * 2;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/**
 * A tube along a centre line, as `tube` in src/testscene/shapes.ts builds it: rings of radial + 1
 * points (the first and the last share a place), segments + 1 rings. One chart: round the tube by along it.
 */
export function tubeShape(line, radius, segments, radial, side) {
  const points = []; const uv = []; const centres = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const p = line(t);
    let tan = sub(line(Math.min(1, t + 1e-3)), p);
    if (dot(tan, tan) < 1e-12) tan = sub(p, line(Math.max(0, t - 1e-3)));
    tan = norm(tan);
    const d = dot(side, tan);
    const a = norm([side[0] - tan[0] * d, side[1] - tan[1] * d, side[2] - tan[2] * d]);
    const b = norm(cross(tan, a));
    centres.push(p);
    for (let j = 0; j <= radial; j += 1) {
      const ang = (j / radial) * TAU;
      const r = radius(t, ang);
      const c = Math.cos(ang); const s = Math.sin(ang);
      points.push([p[0] + (a[0] * c + b[0] * s) * r, p[1] + (a[1] * c + b[1] * s) * r, p[2] + (a[2] * c + b[2] * s) * r]);
      uv.push([j / radial, t]);
    }
  }
  const row = radial + 1; const triangles = []; const outward = [];
  for (let i = 0; i < segments; i += 1) {
    for (let j = 0; j < radial; j += 1) {
      const k = i * row + j;
      triangles.push([k, k + 1, k + row], [k + 1, k + row + 1, k + row]);
      outward.push({ ring: i }, { ring: i });
    }
  }
  return { charts: [{ how: 'tube', points, uv, triangles, smooth: true, rows: segments + 1, cols: row, centres }] };
}

/** A box between two corners: six charts, one a face, each facing out. */
export function boxShape(min, max) {
  const [x0, y0, z0] = min; const [x1, y1, z1] = max;
  const face = (p, normal) => ({ how: 'flat', points: p, uv: [[0, 0], [1, 0], [1, 1], [0, 1]], triangles: [[0, 1, 2], [0, 2, 3]], smooth: false, normal });
  return { charts: [
    face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0]),
    face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]),
    face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0]),
    face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]),
    face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]),
    face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1]),
  ] };
}

/** Half a tapered disc, as three.js CylinderGeometry(1, 0.8, 0.25, 16, 1, false, 0, PI): the round side and two half discs. The straight side is open. */
export function halfDiscShape(top = 1, bottom = 0.8, height = 0.25, radial = 16) {
  const ring = (r, y) => Array.from({ length: radial + 1 }, (_, j) => { const th = (j / radial) * Math.PI; return [r * Math.sin(th), y, r * Math.cos(th)]; });
  const up = ring(top, height / 2); const down = ring(bottom, -height / 2);
  const side = { how: 'grid', points: [...down, ...up], uv: [...down.map((_, j) => [j / radial, 0]), ...up.map((_, j) => [j / radial, 1])], triangles: [], smooth: true, rows: 2, cols: radial + 1, centre: [0, 0, 0] };
  for (let j = 0; j < radial; j += 1) side.triangles.push([j, j + 1, j + radial + 1], [j + 1, j + radial + 2, j + radial + 1]);
  const cap = (pts, r, y, normal) => {
    const points = [[0, y, 0], ...pts];
    return { how: 'flat', points, uv: points.map((p) => [(p[2] / r + 1) / 2, p[0] / r]), triangles: pts.slice(0, -1).map((_, j) => [0, j + 1, j + 2]), smooth: false, normal, span: [[0, y, -r], [0, y, r], [r, y, 0]] };
  };
  return { charts: [side, cap(up, top, height / 2, [0, 1, 0]), cap(down, bottom, -height / 2, [0, -1, 0])] };
}

/** A clump of leaves, as `leafClump` in src/testscene/shapes.ts: 500 flat quads from the stream "testscene.leafshape". Each quad is a chart of its own kind: a leaf. */
export function leafClumpShape(stream, count = 500) {
  const charts = [];
  for (let i = 0; i < count; i += 1) {
    let c;
    do c = [stream.range(-1, 1), stream.range(-1, 1), stream.range(-1, 1)]; while (dot(c, c) > 1);
    c[1] *= 0.55;
    const u = norm([stream.range(-1, 1), stream.range(-0.35, 0.35), stream.range(-1, 1)]);
    let v = [stream.range(-1, 1), stream.range(-0.35, 0.35), stream.range(-1, 1)];
    const d = dot(v, u);
    v = norm([v[0] - u[0] * d, v[1] - u[1] * d, v[2] - u[2] * d]);
    const w = stream.range(0.07, 0.16);
    const h = stream.range(0.07, 0.16);
    const points = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([su, sv]) => [c[0] + u[0] * w * su + v[0] * h * sv, c[1] + u[1] * w * su + v[1] * h * sv, c[2] + u[2] * w * su + v[2] * h * sv]);
    charts.push({ how: 'leaf', points, uv: [[0, 0], [1, 0], [1, 1], [0, 1]], triangles: [[0, 1, 2], [0, 2, 3]], smooth: false });
  }
  return { charts };
}

/** The unit shape of each kind, with the numbers of src/testscene/shapes.ts. */
export function unitShapes(leafStream) {
  return {
    trunk: tubeShape((t) => [0, -1.2 + t * 23.2, 0], (t, a) => { const h = Math.max(0, -1.2 + t * 23.2); return (0.55 + 0.85 * Math.exp(-h / 1.7)) * (1 + 0.16 * Math.exp(-h / 2.2) * Math.sin(5 * a + 0.3 * h)); }, 44, 64, [1, 0, 0]),
    root: tubeShape((t) => [t, 1 - 1.55 * Math.pow(t, 1.5) + 0.25 * Math.sin(Math.PI * t), 0.05 * Math.sin(4 * t)], (t) => 0.075 - 0.05 * t, 32, 12, [0, 0, 1]),
    plank: boxShape([-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]),
    beam: boxShape([-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]),
    post: boxShape([-0.5, -1, -0.5], [0.5, 0, 0.5]),
    vine: tubeShape((t) => [0.02 * Math.sin(7 * t) * 25, -t, 0.02 * Math.sin(5 * t + 1) * 25], () => 0.5, 64, 8, [1, 0, 0]),
    drape: tubeShape((t) => [t - 0.5, -0.3 * (1 - (2 * t - 1) * (2 * t - 1)) - 0.02 * Math.sin(9 * t), 0], () => 0.009, 64, 8, [0, 0, 1]),
    moss: tubeShape((t) => [0, -t, 0], (t) => 0.5 - 0.42 * t, 12, 4, [1, 0, 0]),
    leaves: leafClumpShape(leafStream),
    log: tubeShape((t) => [t - 0.5, 0, 0], () => 0.5, 12, 16, [0, 1, 0]),
    branch: tubeShape((t) => [t - 0.5, 0, 0.06 * Math.sin(Math.PI * t)], (t) => 0.5 - 0.3 * t, 24, 10, [0, 1, 0]),
    fungus: halfDiscShape(),
  };
}

/** The matrix of a piece at rest, as three.js makes it: place, then turns about X, Y, Z in that order (Euler 'XYZ'), then size. */
export function pieceTransform(piece) {
  const [rx, ry, rz] = piece.rotation;
  const a = Math.cos(rx); const b = Math.sin(rx); const c = Math.cos(ry); const d = Math.sin(ry); const e = Math.cos(rz); const f = Math.sin(rz);
  // The rows of three.js Matrix4.makeRotationFromEuler, order XYZ.
  const R = [
    [c * e, -c * f, d],
    [a * f + b * e * d, a * e - b * f * d, -b * c],
    [b * f - a * e * d, b * e + a * f * d, a * c],
  ];
  const [sx, sy, sz] = piece.scale; const [px, py, pz] = piece.position;
  const point = (p) => { const x = p[0] * sx; const y = p[1] * sy; const z = p[2] * sz; return [R[0][0] * x + R[0][1] * y + R[0][2] * z + px, R[1][0] * x + R[1][1] * y + R[1][2] * z + py, R[2][0] * x + R[2][1] * y + R[2][2] * z + pz]; };
  const direction = (n) => norm([R[0][0] * n[0] + R[0][1] * n[1] + R[0][2] * n[2], R[1][0] * n[0] + R[1][1] * n[1] + R[1][2] * n[2], R[2][0] * n[0] + R[2][1] * n[1] + R[2][2] * n[2]]);
  return { point, direction };
}

const dist = (a, b) => len(sub(a, b));
const triArea = (a, b, c) => len(cross(sub(b, a), sub(c, a))) / 2;

/**
 * Every piece as charts in the world's own frame (metres; +y up; forward into the site is -z).
 * A chart: { piece, kind, leaf, points, uv (0 to 1 inside the chart), triangles (facing out),
 * smooth, widthM, heightM, areaM2, albedo }. `flipped` counts the triangles whose winding had to be
 * turned so that the face looks out (a tube) or up (a leaf).
 */
export function sceneCharts(doc, shapes, baseColours) {
  const charts = []; const flipped = {};
  for (const piece of doc.pieces) {
    const shape = shapes[piece.kind];
    if (!shape) throw new Error(`No unit shape for the kind "${piece.kind}".`);
    const base = baseColours[piece.kind];
    if (!base) throw new Error(`No base colour for the kind "${piece.kind}".`);
    const albedo = [base[0] * piece.tint[0], base[1] * piece.tint[1], base[2] * piece.tint[2]];
    const { point, direction } = pieceTransform(piece);
    for (const unit of shape.charts) {
      const points = unit.points.map(point);
      let widthM; let heightM;
      const outOf = [];
      if (unit.how === 'tube' || unit.how === 'grid') {
        const { rows, cols } = unit;
        let round = 0; let along = 0;
        for (let i = 0; i < rows; i += 1) for (let j = 0; j < cols - 1; j += 1) round += dist(points[i * cols + j], points[i * cols + j + 1]);
        for (let i = 0; i < rows - 1; i += 1) for (let j = 0; j < cols; j += 1) along += dist(points[i * cols + j], points[(i + 1) * cols + j]);
        widthM = round / rows; heightM = along / cols;
        const centres = unit.how === 'tube' ? unit.centres.map(point) : null;
        const middle = unit.how === 'grid' ? point(unit.centre) : null;
        for (const tri of unit.triangles) {
          const g = [0, 1, 2].map((k) => (points[tri[0]][k] + points[tri[1]][k] + points[tri[2]][k]) / 3);
          if (centres) { const i = Math.floor(tri[0] / cols); const c = [0, 1, 2].map((k) => (centres[i][k] + centres[Math.min(rows - 1, i + 1)][k]) / 2); outOf.push(sub(g, c)); } else outOf.push(sub(g, middle));
        }
      } else if (unit.how === 'flat') {
        const span = (unit.span || [unit.points[0], unit.points[1], unit.points[3]]).map(point);
        widthM = dist(span[0], span[1]);
        heightM = unit.span ? dist([(span[0][0] + span[1][0]) / 2, (span[0][1] + span[1][1]) / 2, (span[0][2] + span[1][2]) / 2], span[2]) : dist(span[0], span[2]);
        const n = direction(unit.normal);
        for (let k = 0; k < unit.triangles.length; k += 1) outOf.push(n);
      } else {
        widthM = dist(points[0], points[1]); heightM = dist(points[0], points[3]);
        for (let k = 0; k < unit.triangles.length; k += 1) outOf.push([0, 1, 0]);
      }
      let areaM2 = 0;
      const triangles = unit.triangles.map((tri, k) => {
        const [a, b, c] = tri.map((i) => points[i]);
        areaM2 += triArea(a, b, c);
        if (dot(cross(sub(b, a), sub(c, a)), outOf[k]) < 0) { flipped[piece.kind] = (flipped[piece.kind] || 0) + 1; return [tri[0], tri[2], tri[1]]; }
        return tri;
      });
      // A chart takes no more texels than its own area gives at the atlas's density. Where the mean
      // ring times the mean length says more than the area (a tube cut far from square to its line,
      // as the test scene's vine is after its scale), both sides shrink alike.
      let shrunk = 1;
      if (unit.how !== 'leaf' && widthM * heightM > areaM2 * 1.05 && areaM2 > 0) { shrunk = Math.sqrt(areaM2 / (widthM * heightM)); widthM *= shrunk; heightM *= shrunk; }
      charts.push({ piece: `${piece.kind} ${piece.index}`, kind: piece.kind, leaf: unit.how === 'leaf', points, uv: unit.uv, triangles, smooth: unit.smooth, widthM, heightM, areaM2, albedo, shrunk });
    }
  }
  return { charts, flipped };
}

/** The world's frame to Blender's: +z up, so (x, y, z) goes to (x, -z, y). A turn, so no face is mirrored. */
export function toBlender(p) {
  return [p[0], -p[2], p[1]];
}

/** The numbers of a chart list: how many, how much surface, and how much of it is leaves. */
export function chartTotals(charts) {
  const by = {};
  for (const c of charts) { const k = (by[c.kind] ||= { charts: 0, areaM2: 0, triangles: 0 }); k.charts += 1; k.areaM2 += c.areaM2; k.triangles += c.triangles.length; }
  const sum = (leaf, key) => charts.filter((c) => c.leaf === leaf).reduce((a, c) => a + (key === 'n' ? 1 : c[key] === undefined ? c.triangles.length : c[key]), 0);
  return { byKind: by, surfaces: { charts: sum(false, 'n'), areaM2: sum(false, 'areaM2') }, leaves: { charts: sum(true, 'n'), areaM2: sum(true, 'areaM2') }, triangles: charts.reduce((a, c) => a + c.triangles.length, 0), points: charts.reduce((a, c) => a + c.points.length, 0) };
}
