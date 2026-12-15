// The measures of the dark bay (tests/world/dark-bay.test.mjs), as plain functions on a frame's numbers: no
// browser, no file and no clock. A frame is its bytes, three a pixel (red, green, blue of 255), row by row from
// the top, with its width and height; a camera is what the page's record says the drawer drew from
// (`drawnFrom`: its place, its turn as a quaternion, the height of its view in degrees).

/** How bright a pixel is: its red, green and blue of 255 by the weights of Rec. 709, on the frame's own bytes. */
export const lumaAt = (rgb, i) => 0.2126 * rgb[3 * i] + 0.7152 * rgb[3 * i + 1] + 0.0722 * rgb[3 * i + 2];

const turned = (q, v) => {
  // v turned by the quaternion q = [x, y, z, w].
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]); const ty = 2 * (z * v[0] - x * v[2]); const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};

/** The ray of a pixel's middle, in the world: from the camera's place, along a direction of length one. */
export function rayOf(camera, width, height, col, row) {
  const tan = Math.tan((camera.viewHeightDegrees * Math.PI) / 360);
  const x = ((col + 0.5) / width * 2 - 1) * tan * (width / height);
  const y = (1 - (row + 0.5) / height * 2) * tan;
  const d = turned(camera.q, [x, y, -1]);
  const l = Math.hypot(d[0], d[1], d[2]);
  return { from: camera.p, along: [d[0] / l, d[1] / l, d[2] / l] };
}

/** Where a ray meets the plane on which one coordinate (`axis`: 0, 1 or 2) has the value `at`: the point, or null where it runs away from it. */
export function meets(ray, axis, at) {
  if (ray.along[axis] === 0) return null;
  const t = (at - ray.from[axis]) / ray.along[axis];
  return t > 0 ? [ray.from[0] + t * ray.along[0], ray.from[1] + t * ray.along[1], ray.from[2] + t * ray.along[2]] : null;
}

/**
 * The pixels of a frame that show a flat patch of the world: `patch` is { axis, at, min, max }, the plane and the
 * box of the patch on it (min and max are points; the coordinate of `axis` is not read from them). Returns
 * [{ i, point }], the pixel's number and the point of the patch at its middle.
 */
export function pixelsOf(camera, width, height, patch) {
  const out = [];
  const others = [0, 1, 2].filter((a) => a !== patch.axis);
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const point = meets(rayOf(camera, width, height, col, row), patch.axis, patch.at);
      if (point === null || others.some((a) => point[a] < patch.min[a] || point[a] > patch.max[a])) continue;
      out.push({ i: row * width + col, point });
    }
  }
  return out;
}

/** The colour of a pixel as one number. */
export const colourAt = (rgb, i) => (rgb[3 * i] << 16) | (rgb[3 * i + 1] << 8) | rgb[3 * i + 2];

/**
 * Of the pixels of a patch, those that show the patch's own part and nothing that stands before it: in the view
 * of the parts (`ids`), where every part has one colour of its own, the colour most of the patch's pixels have.
 * Returns { pixels, colour, share }: the pixels kept, that colour, and the share of the patch's pixels that have it.
 */
export function ownPixels(ids, pixels) {
  const count = new Map();
  for (const { i } of pixels) count.set(colourAt(ids, i), (count.get(colourAt(ids, i)) ?? 0) + 1);
  let colour = null; let most = 0;
  for (const [c, n] of count) if (n > most) { most = n; colour = c; }
  return { pixels: pixels.filter(({ i }) => colourAt(ids, i) === colour), colour, share: pixels.length ? most / pixels.length : 0 };
}

/** The mean and the greatest brightness of some pixels of a frame, of 255. */
export function brightness(rgb, pixels) {
  let sum = 0; let max = 0;
  for (const { i } of pixels) { const l = lumaAt(rgb, i); sum += l; if (l > max) max = l; }
  return { mean: pixels.length ? sum / pixels.length : NaN, max, pixels: pixels.length };
}

/**
 * The share of one byte's step that the rounding of a pixel's brightness to whole bytes leaves in `lumaAt`, as a
 * variance: each of the three colours is rounded by itself, each by a twelfth of a step squared.
 */
export const ROUNDING_VAR = (0.2126 ** 2 + 0.7152 ** 2 + 0.0722 ** 2) / 12;

/**
 * Where a made file's own points lie along one axis, inside a box of the world: the middle one (the median) of
 * the coordinate `axis` of every point of the file (a .glb, as a buffer) that stands in the box { min, max }.
 * The files of the world stand at their place with no pose, so a point of the file is a point of the world.
 * Returns { at, points }; `at` is NaN where no point stands in the box.
 */
export function faceOf(glb, axis, box) {
  if (glb.readUInt32LE(0) !== 0x46546c67) throw new Error('The file is no .glb.');
  const jsonLength = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString('utf8'));
  const bin = glb.subarray(20 + jsonLength + 8);
  const found = [];
  for (const mesh of json.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      const accessor = json.accessors[primitive.attributes.POSITION];
      if (accessor.componentType !== 5126 || accessor.type !== 'VEC3') throw new Error('The points of the file are not three plain numbers each.');
      const view = json.bufferViews[accessor.bufferView];
      const from = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
      const stride = view.byteStride ?? 12;
      for (let i = 0; i < accessor.count; i += 1) {
        const p = [0, 1, 2].map((a) => bin.readFloatLE(from + i * stride + 4 * a));
        if (p.every((n, a) => n >= box.min[a] && n <= box.max[a])) found.push(p[axis]);
      }
    }
  }
  found.sort((a, b) => a - b);
  return { at: found.length ? found[(found.length - 1) >> 1] : NaN, points: found.length };
}

/**
 * What a made file (a .glb, as a buffer) holds that a baked map could lie in: how many images and how many sheets
 * (textures) its head names, and the names of the unwraps its meshes carry (`TEXCOORD_0`, ...), each once, sorted.
 */
export function headOf(glb) {
  if (glb.readUInt32LE(0) !== 0x46546c67) throw new Error('The file is no .glb.');
  const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8'));
  const unwraps = new Set();
  for (const mesh of json.meshes ?? []) for (const primitive of mesh.primitives ?? []) for (const name of Object.keys(primitive.attributes ?? {})) if (name.startsWith('TEXCOORD_')) unwraps.add(name);
  return { images: (json.images ?? []).length, textures: (json.textures ?? []).length, unwraps: [...unwraps].sort() };
}

/**
 * The fall of the carried light with the distance from its flame, as the build draws it: the square of the
 * distance, held from below at the light's least distance, times the fade to its reach read at the true distance
 * (src/core/models.ts, LEAST_DISTANCE_CHUNK; src/world/outside.ts, wakeLampFall, is the same line for the water).
 */
export function fallOf(distanceM, reachM, leastM) {
  const d2 = Math.max(distanceM * distanceM, 0.000001);
  const cut = Math.min(Math.max(1 - (d2 * d2) / reachM ** 4, 0), 1);
  return (cut * cut) / Math.max(d2, leastM * leastM);
}

/**
 * The light a flat face takes from the carried light, by the law of a matte face (Lambert's): the cosine between
 * the face's normal and the way to the flame, times the fall. `face` is { axis, at }, `flame` a point; the face
 * looks toward the flame's side. The number has no unit: only the ratio of two of them is used.
 */
export function flatLight(point, flame, face, light) {
  const d = Math.hypot(point[0] - flame[0], point[1] - flame[1], point[2] - flame[2]);
  return (Math.abs(flame[face.axis] - face.at) / d) * fallOf(d, light.reachM, light.leastM);
}

/**
 * The pixels of a patch gathered into square cells of `cellM` metres on the patch's plane. `frames` is a table
 * of frames by name (each the bytes of a frame of the same size and camera as `pixels`); a cell holds the sum of
 * its pixels' brightness in each. Returns [{ point, pixels, sums }], `point` the mean place of the cell's pixels.
 */
export function cellsOf(pixels, cellM, frames) {
  const names = Object.keys(frames);
  const cells = new Map();
  for (const { i, point } of pixels) {
    const key = point.map((n) => Math.floor(n / cellM)).join(',');
    let cell = cells.get(key);
    if (!cell) { cell = { point: [0, 0, 0], pixels: 0, sums: Object.fromEntries(names.map((name) => [name, 0])) }; cells.set(key, cell); }
    for (let a = 0; a < 3; a += 1) cell.point[a] += point[a];
    cell.pixels += 1;
    for (const name of names) cell.sums[name] += lumaAt(frames[name], i);
  }
  return [...cells.values()].map((cell) => ({ ...cell, point: cell.point.map((n) => n / cell.pixels) }));
}

/**
 * How much the rounding to whole bytes alone can move the logarithm of the ratio of two sums of a cell: its
 * standard deviation, for sums `a` and `b` of `pixels` pixels each. Where a sum is the difference of two frames
 * (a frame less the same frame with the lantern out), `framesEach` is 2: each frame brings its own rounding.
 */
export const roundingOf = (pixels, a, b, framesEach = 1) => Math.sqrt(framesEach * pixels * ROUNDING_VAR * (1 / (a * a) + 1 / (b * b)));

/**
 * Where the pool of the carried light stands on a flat face in two frames drawn with the flame at two places,
 * read from the frames alone. The colour of the face is not known, so one frame cannot say where its pool's
 * middle is: a pale stone beside a dark one is brighter under less light. The ratio of the two frames at the
 * same place of the face knows no colour: it is the ratio of the light alone. So the two flames are sought
 * together: the two places, each at `distanceM` before the face, whose light by the law of a flat matte face
 * (`flatLight`) gives ratios nearest to the measured ones, over all the cells, by least squares of the
 * logarithms; one number more is left free, the ratio of the two flames' strengths (the flame flickers). The
 * search starts with both flames at the same place, `start` (a point of the face): it is told nothing of where
 * the hand was or which way it went. A pool's middle is the foot of its flame on the face.
 *
 * `cells` is [{ point, g }], g the logarithm of the second frame's light over the first's; `face` is { axis, at }
 * with `side` (+1 or -1: the side of the face the flames stand on).
 * Returns { first, second, residual, strength, steps }: the two pools' middles (points of the face), the root of
 * the mean square of what the law leaves unexplained, and the logarithm of the strengths' ratio.
 */
export function poolsOf(cells, face, distanceM, light, start) {
  const across = [0, 1, 2].filter((a) => a !== face.axis);
  const flameAt = (u, v) => { const p = [0, 0, 0]; p[face.axis] = face.at + face.side * distanceM; p[across[0]] = u; p[across[1]] = v; return p; };
  const cost = (q) => {
    const first = flameAt(q[0], q[1]); const second = flameAt(q[2], q[3]);
    let sum = 0;
    const left = cells.map((cell) => { const r = cell.g - Math.log(flatLight(cell.point, second, face, light) / flatLight(cell.point, first, face, light)); sum += r; return r; });
    const strength = sum / cells.length;
    let squares = 0;
    for (const r of left) squares += (r - strength) ** 2;
    return { residual: Math.sqrt(squares / cells.length), strength };
  };
  // What the law leaves of each cell, less the mean of all (the strengths' ratio): the numbers whose squares are summed.
  const leftOf = (q) => {
    const first = flameAt(q[0], q[1]); const second = flameAt(q[2], q[3]);
    const left = cells.map((cell) => cell.g - Math.log(flatLight(cell.point, second, face, light) / flatLight(cell.point, first, face, light)));
    const mean = left.reduce((sum, r) => sum + r, 0) / left.length;
    return left.map((r) => r - mean);
  };
  let q = [start[across[0]], start[across[1]], start[across[0]], start[across[1]]];
  let now = cost(q); let steps = 0;
  // Both flames at one place: the ratio there knows no way to go. One coarse search along each of the four numbers
  // gives the two a first distance apart.
  for (let step = 0.4; step >= 0.05; step /= 2) {
    for (let k = 0; k < 4; k += 1) {
      for (const s of [-step, step]) {
        const tried = q.slice(); tried[k] += s;
        const c = cost(tried);
        if (c.residual < now.residual) { q = tried; now = c; steps += 1; }
      }
    }
  }
  // Then the least squares are sought by their own slope (Gauss and Newton's step, damped as Levenberg and
  // Marquardt damp it): the slope of what is left against each of the four numbers, by a step of a tenth of a
  // millimetre to each side; a step that does not help is taken shorter. It ends when a step is under a hundredth
  // of a millimetre, or after 200 rounds.
  const SLOPE_M = 0.0001;
  let damp = 0.001;
  for (let round = 0; round < 200; round += 1) {
    const left = leftOf(q);
    const slopes = [0, 1, 2, 3].map((k) => {
      const up = q.slice(); up[k] += SLOPE_M; const down = q.slice(); down[k] -= SLOPE_M;
      const [a, b] = [leftOf(up), leftOf(down)];
      return a.map((n, i) => (n - b[i]) / (2 * SLOPE_M));
    });
    const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
    const normal = slopes.map((a) => slopes.map((b) => dot(a, b)));
    const right = slopes.map((a) => -dot(a, left));
    let stepped = false; let shortest = Infinity;
    for (let tries = 0; tries < 12 && !stepped; tries += 1) {
      const step = solved(normal.map((row, i) => row.map((n, j) => (i === j ? n * (1 + damp) + 1e-12 : n))), right);
      if (step === null) { damp *= 10; continue; }
      const tried = q.map((n, k) => n + step[k]);
      const c = cost(tried);
      shortest = Math.hypot(...step);
      if (c.residual < now.residual) { q = tried; now = c; steps += 1; damp = Math.max(damp / 10, 1e-9); stepped = true; } else damp *= 10;
    }
    if (!stepped || shortest < 0.00001) break;
  }
  const foot = (u, v) => { const p = [0, 0, 0]; p[face.axis] = face.at; p[across[0]] = u; p[across[1]] = v; return p; };
  return { first: foot(q[0], q[1]), second: foot(q[2], q[3]), residual: now.residual, strength: now.strength, steps };
}

/** The answer of a small set of linear equations (`rows` times x is `right`), by Gauss's way with the largest pivot; null where there is none. */
function solved(rows, right) {
  const n = right.length;
  const m = rows.map((row, i) => [...row, right[i]]);
  for (let c = 0; c < n; c += 1) {
    let best = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(m[r][c]) > Math.abs(m[best][c])) best = r;
    if (!(Math.abs(m[best][c]) > 0)) return null;
    [m[c], m[best]] = [m[best], m[c]];
    for (let r = 0; r < n; r += 1) {
      if (r === c) continue;
      const f = m[r][c] / m[c][c];
      for (let k = c; k <= n; k += 1) m[r][k] -= f * m[c][k];
    }
  }
  const x = m.map((row, i) => row[n] / row[i]);
  return x.every(Number.isFinite) ? x : null;
}

/** One move against another: how long the first is of the second, and the cosine of the angle between them. */
export function moveAgainst(move, hand) {
  const dot = move[0] * hand[0] + move[1] * hand[1] + move[2] * hand[2];
  const m = Math.hypot(...move); const h = Math.hypot(...hand);
  return { lengthM: m, handM: h, ratio: m / h, cosine: m > 0 && h > 0 ? dot / (m * h) : NaN, along: h > 0 ? dot / h : NaN };
}

/** The root of the mean square of some numbers about their mean, and the mean. */
export function spreadOf(numbers) {
  const mean = numbers.reduce((s, n) => s + n, 0) / numbers.length;
  return { mean, rms: Math.sqrt(numbers.reduce((s, n) => s + (n - mean) ** 2, 0) / numbers.length) };
}
