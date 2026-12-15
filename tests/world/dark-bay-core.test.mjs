// The tools of the dark bay's test (tests/world/dark-bay-core.mjs), tried on numbers whose answer is known: the
// test of the page (tests/world/dark-bay.test.mjs) reads frames with them, and what it prints is worth what they are.
import { describe, expect, test } from 'vitest';
import { cornersOf, fallOf, flatLight, headOf, moveAgainst, pixelsOf, poolsOf, roundingOf, seenOf, slopeOf, spreadOf, tiltedLight, trianglesOf } from './dark-bay-core.mjs';

/** A wall as the bay's: its face across x, the flames before it on the side of smaller x; a light as the lantern's inside. */
const FACE = { axis: 0, at: 1.3, side: -1 };
const LIGHT = { reachM: 5.5, leastM: 1.5 };
const BEFORE_M = 1.6;
/** The cells of a patch of the face, 0.05 m apart, each with the logarithm of the second flame's light over the first's by the law itself. */
function cellsBy(first, second, strength = 1, bent = () => 1) {
  const cells = [];
  for (let y = 0.175; y < 1.6; y += 0.05) {
    for (let z = -12.575; z < -11.1; z += 0.05) {
      const point = [FACE.at, y, z];
      // What stands on the face (its colour, a relief lit the same from both flames) is in both frames and leaves the ratio.
      const on = bent(point);
      cells.push({ point, g: Math.log((strength * on * flatLight(point, second, FACE, LIGHT)) / (on * flatLight(point, first, FACE, LIGHT))) });
    }
  }
  return cells;
}
const START = [FACE.at, 0.875, -11.85];

describe('the tools of the dark bay\'s test', () => {
  test('the fall of the carried light is the square of the distance, held from below at the least distance, and ends at the reach', () => {
    expect(fallOf(0.2, 5.5, 1.5)).toBeCloseTo(fallOf(1.5, 5.5, 1.5) * (1 - (0.2 / 5.5) ** 4) ** 2 / (1 - (1.5 / 5.5) ** 4) ** 2, 12);
    expect(fallOf(3, 5.5, 1.5) / fallOf(2, 5.5, 1.5)).toBeCloseTo((4 / 9) * ((1 - (3 / 5.5) ** 4) / (1 - (2 / 5.5) ** 4)) ** 2, 12);
    expect(fallOf(5.5, 5.5, 1.5)).toBe(0);
    expect(fallOf(7, 5.5, 1.5)).toBe(0);
  });

  test('a flat matte face is brightest at the foot of the flame', () => {
    const flame = [FACE.at - BEFORE_M, 1.0, -12.0];
    const foot = flatLight([FACE.at, 1.0, -12.0], flame, FACE, LIGHT);
    for (const [dy, dz] of [[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]]) expect(flatLight([FACE.at, 1.0 + dy, -12.0 + dz], flame, FACE, LIGHT)).toBeLessThan(foot);
  });

  test('the two pools are found where the two flames stand, from the ratio of the frames alone, whatever the face\'s colour and the flames\' strengths', () => {
    const first = [FACE.at - BEFORE_M, 1.075, -12.027];
    const second = [FACE.at - BEFORE_M, 1.075, -11.627];
    const stained = (point) => 0.2 + 0.8 * Math.abs(Math.sin(37 * point[1]) * Math.cos(23 * point[2]));
    for (const cells of [cellsBy(first, second), cellsBy(first, second, 1.3, stained)]) {
      const pools = poolsOf(cells, FACE, BEFORE_M, LIGHT, START);
      for (const [pool, flame] of [[pools.first, first], [pools.second, second]]) {
        expect(pool[0]).toBe(FACE.at);
        expect(Math.hypot(pool[1] - flame[1], pool[2] - flame[2])).toBeLessThan(0.002);
      }
      expect(pools.residual).toBeLessThan(0.001);
      const against = moveAgainst([0, 1, 2].map((a) => pools.second[a] - pools.first[a]), [0, 0, 0.4]);
      expect(against.ratio).toBeCloseTo(1, 2);
      expect(against.cosine).toBeGreaterThan(0.9999);
    }
  });

  test('a pool that does not move is found not to move, and one that moves the other way is found to move the other way', () => {
    const flame = [FACE.at - BEFORE_M, 1.0, -11.9];
    const still = poolsOf(cellsBy(flame, flame, 1.2), FACE, BEFORE_M, LIGHT, START);
    expect(Math.hypot(still.second[1] - still.first[1], still.second[2] - still.first[2])).toBeLessThan(0.002);
    const back = poolsOf(cellsBy([FACE.at - BEFORE_M, 1.0, -11.7], [FACE.at - BEFORE_M, 1.0, -12.0]), FACE, BEFORE_M, LIGHT, START);
    const against = moveAgainst([0, 1, 2].map((a) => back.second[a] - back.first[a]), [0, 0, 0.3]);
    expect(against.along).toBeLessThan(0);
    expect(against.cosine).toBeLessThan(-0.9999);
  });

  test('boards that lie each a little its own way: the law of one flat face names a wrong place for both flames, and the same law read with each cell\'s own normal finds them', () => {
    // A walk of boards as the boardwalk's, made by hand: the boards lie across the walk, each 0.21 m wide, each
    // tilted its own way by the parts of its normal across and along; the light is the lantern's outdoors (its
    // least distance 3 m: within it the light does not fall with the distance, and the pool is the cosine alone).
    const walk = { axis: 1, at: -0.72, side: 1 };
    const lantern = { reachM: 5.5, leastM: 3 };
    const overM = 1.49;
    const first = [-0.2, walk.at + overM, 40.185];
    const second = [0.2, walk.at + overM, 40.185];
    const tilts = [[0.12, 0.02], [-0.06, 0.03], [0.05, -0.01], [-0.10, 0.08], [0.07, 0.07], [-0.01, 0.04], [0.11, 0.05]];
    const cells = [];
    for (let z = 39.2; z < 40.65; z += 0.05) {
      const [nx, nz] = tilts[Math.floor((z - 39.2) / 0.21) % tilts.length];
      const normal = [nx, Math.sqrt(1 - nx * nx - nz * nz), nz];
      for (let x = -0.6; x < 0.9; x += 0.05) {
        const point = [x, walk.at, z];
        cells.push({ point, normal, g: Math.log((1.1 * tiltedLight(point, normal, second, lantern)) / tiltedLight(point, normal, first, lantern)) });
      }
    }
    const start = [0.15, walk.at, 39.9];
    const off = (pool, flame) => Math.hypot(pool[0] - flame[0], pool[2] - flame[2]);
    // Read as one flat face (the cells without their normals), the law leaves much unexplained and its two feet
    // stand off the flames by more than the 0.12 m the boardwalk's test holds its pools to.
    const flat = poolsOf(cells.map(({ point, g }) => ({ point, g })), walk, overM, lantern, start);
    expect(off(flat.first, first)).toBeGreaterThan(0.12);
    expect(off(flat.second, second)).toBeGreaterThan(0.12);
    expect(flat.residual).toBeGreaterThan(0.01);
    // Read with each cell's own normal, the same law and the same search find both flames, and the strengths' ratio.
    const tilted = poolsOf(cells, walk, overM, lantern, start);
    expect(off(tilted.first, first)).toBeLessThan(0.002);
    expect(off(tilted.second, second)).toBeLessThan(0.002);
    expect(tilted.first[1]).toBe(walk.at);
    expect(tilted.residual).toBeLessThan(0.001);
    expect(tilted.strength).toBeCloseTo(Math.log(1.1), 3);
  });

  test('the law of a tilted face is the law of the flat face where the face looks straight along its axis, and a face turned from the flame takes no light', () => {
    const flame = [FACE.at - BEFORE_M, 1.0, -12.0];
    for (const point of [[FACE.at, 1.0, -12.0], [FACE.at, 0.4, -11.3], [FACE.at, 1.5, -12.5]]) expect(tiltedLight(point, [-1, 0, 0], flame, LIGHT)).toBe(flatLight(point, flame, FACE, LIGHT));
    // Tilted toward the flame's side it takes more, tilted from it less; turned away it is held at a millionth of the fall.
    const point = [FACE.at, 0.4, -12.0];
    const toward = [-Math.cos(0.2), Math.sin(0.2), 0];
    const from = [-Math.cos(0.2), -Math.sin(0.2), 0];
    expect(tiltedLight(point, toward, flame, LIGHT)).toBeGreaterThan(flatLight(point, flame, FACE, LIGHT));
    expect(tiltedLight(point, from, flame, LIGHT)).toBeLessThan(flatLight(point, flame, FACE, LIGHT));
    expect(tiltedLight(point, [1, 0, 0], flame, LIGHT)).toBeCloseTo(0.000001 * fallOf(Math.hypot(BEFORE_M, 0.6), LIGHT.reachM, LIGHT.leastM), 15);
  });

  test('one move against another: its length, its share along the other and the cosine between them', () => {
    const a = moveAgainst([0, 0.3, 0.4], [0, 0, 0.5]);
    expect(a.lengthM).toBeCloseTo(0.5, 12);
    expect(a.ratio).toBeCloseTo(1, 12);
    expect(a.cosine).toBeCloseTo(0.8, 12);
    expect(a.along).toBeCloseTo(0.4, 12);
    expect(Number.isNaN(moveAgainst([0, 0, 0], [0, 0, 0.5]).cosine)).toBe(true);
  });

  test('faces lit flat give no spread, and the rounding of the bytes alone grows with the frames that stand in a number', () => {
    // The wall as it ships over the wall lit flat is 1 in every cell where the lantern lights the faces flat: its logarithm 0, its spread 0.
    expect(spreadOf([0, 0, 0, 0])).toEqual({ mean: 0, rms: 0 });
    expect(spreadOf([1, 3]).mean).toBe(2);
    expect(spreadOf([1, 3]).rms).toBe(1);
    expect(roundingOf(100, 400, 400, 2) / roundingOf(100, 400, 400)).toBeCloseTo(Math.SQRT2, 12);
    // A cell of 100 pixels at 4 of 255 each, against the same: each sum is rounded by the root of 100 parts of a step.
    expect(roundingOf(100, 400, 400)).toBeCloseTo(Math.sqrt(2 * 100 * ((0.2126 ** 2 + 0.7152 ** 2 + 0.0722 ** 2) / 12)) / 400, 12);
  });

  test('the head of a made file says what a baked map could lie in: its images, its sheets and its unwraps', () => {
    /** A .glb of a head alone: the twelve bytes of the file's start, then the head as one piece padded with spaces. */
    const glbOf = (head) => {
      let text = JSON.stringify(head);
      while (text.length % 4) text += ' ';
      const out = Buffer.alloc(20 + text.length);
      out.writeUInt32LE(0x46546c67, 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(out.length, 8);
      out.writeUInt32LE(text.length, 12); out.writeUInt32LE(0x4e4f534a, 16); out.write(text, 20, 'utf8');
      return out;
    };
    const plain = { meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2, COLOR_0: 3 } }, { attributes: { POSITION: 4, TEXCOORD_0: 5 } }] }] };
    expect(headOf(glbOf(plain))).toEqual({ images: 0, textures: 0, unwraps: ['TEXCOORD_0'] });
    const baked = { images: [{ uri: 'a.png' }], textures: [{ source: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0, TEXCOORD_1: 2, TEXCOORD_0: 1 } }] }] };
    expect(headOf(glbOf(baked))).toEqual({ images: 1, textures: 1, unwraps: ['TEXCOORD_0', 'TEXCOORD_1'] });
    expect(headOf(glbOf({}))).toEqual({ images: 0, textures: 0, unwraps: [] });
    expect(() => headOf(Buffer.alloc(24))).toThrow('no .glb');
  });

  /** A .glb of a head and its numbers: the points as plain numbers, the corners of the triangles as whole numbers of two bytes. */
  const madeOf = (points, corners, more = {}) => {
    const bin = Buffer.alloc(points.length * 4 + corners.length * 2 + ((corners.length * 2) % 4));
    points.forEach((n, i) => bin.writeFloatLE(n, 4 * i));
    corners.forEach((n, i) => bin.writeUInt16LE(n, points.length * 4 + 2 * i));
    const head = {
      materials: [{ name: 'wood' }], nodes: [{ mesh: 0 }], ...more,
      accessors: [{ bufferView: 0, componentType: 5126, type: 'VEC3', count: points.length / 3 }, { bufferView: 1, componentType: 5123, type: 'SCALAR', count: corners.length }],
      bufferViews: [{ byteOffset: 0, byteLength: points.length * 4 }, { byteOffset: points.length * 4, byteLength: corners.length * 2 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }] }],
    };
    let text = JSON.stringify(head);
    while (text.length % 4) text += ' ';
    const out = Buffer.alloc(20 + text.length + 8 + bin.length);
    out.writeUInt32LE(0x46546c67, 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(out.length, 8);
    out.writeUInt32LE(text.length, 12); out.writeUInt32LE(0x4e4f534a, 16); out.write(text, 20, 'utf8');
    out.writeUInt32LE(bin.length, 20 + text.length); out.writeUInt32LE(0x004e4942, 24 + text.length); bin.copy(out, 28 + text.length);
    return out;
  };

  test('the triangles of a made file are its own points, corner by corner, with the name of their material; a file with a posed node is refused', () => {
    const points = [0, 0, 0, 1, 0, 0, 1, 2, 0, 0, 2, 0.5];
    const pieces = trianglesOf(madeOf(points, [0, 1, 2, 0, 2, 3]));
    expect(pieces.length).toBe(1);
    expect(pieces[0].material).toBe('wood');
    expect([...pieces[0].points]).toEqual([0, 0, 0, 1, 0, 0, 1, 2, 0, 0, 0, 0, 1, 2, 0, 0, 2, 0.5]);
    expect(trianglesOf(madeOf(points, [0, 1, 2], { nodes: [{ mesh: 0, translation: [0, 0, 0], scale: [1, 1, 1] }] })).length).toBe(1);
    expect(() => trianglesOf(madeOf(points, [0, 1, 2], { nodes: [{ mesh: 0, translation: [0, 0.1, 0] }] }))).toThrow('posed');
    expect(() => trianglesOf(Buffer.alloc(24))).toThrow('no .glb');
    // The corners alone, with where each piece's points begin among all the file's points: read of a posed file too.
    expect(cornersOf(madeOf(points, [0, 1, 2, 0, 2, 3], { nodes: [{ mesh: 0, translation: [0, 0.1, 0] }] }))).toEqual([{ material: 'wood', from: 0, count: 4, corners: [0, 1, 2, 0, 2, 3] }]);
    expect(() => cornersOf(Buffer.alloc(24))).toThrow('no .glb');
  });

  /** A camera as a walker's eyes: tipped down and turned a little, the view as high as a capture's at 1280 by 720. */
  const EYES = { p: [0.1, 0.95, 40.6], q: [-0.4539905, -0.1, 0.02, 0.8851], viewHeightDegrees: 42.996 };
  {
    const l = Math.hypot(...EYES.q);
    EYES.q = EYES.q.map((n) => n / l);
  }
  const [W, H] = [320, 180];
  /** A flat square of two triangles on the plane on which the coordinate `axis` is `at`, from `min` to `max` on the other two. */
  const square = (axis, at, min, max) => {
    const [u, v] = [0, 1, 2].filter((a) => a !== axis);
    const corner = (i, k) => { const p = [0, 0, 0]; p[axis] = at; p[u] = i ? max[u] : min[u]; p[v] = k ? max[v] : min[v]; return p; };
    return { pieces: [{ points: Float64Array.from([...corner(0, 0), ...corner(1, 0), ...corner(1, 1), ...corner(0, 0), ...corner(1, 1), ...corner(0, 1)]) }] };
  };

  test('what a camera sees of a flat square by its triangles is what the patch\'s own rays find: the same pixels, the same points, the normal toward the camera', () => {
    const patch = { axis: 1, at: -0.69, min: [-0.613, 0, 39.957], max: [0.487, 0, 40.531] };
    const seen = seenOf(EYES, W, H, [square(1, patch.at, patch.min, patch.max)]);
    const rays = pixelsOf(EYES, W, H, patch);
    expect(rays.length).toBeGreaterThan(2000);
    const found = [];
    for (let i = 0; i < W * H; i += 1) if (seen.thing[i] === 0) found.push(i);
    expect(found).toEqual(rays.map(({ i }) => i));
    let furthestOff = 0; let normalOff = 0;
    for (const { i, point } of rays) {
      for (let a = 0; a < 3; a += 1) furthestOff = Math.max(furthestOff, Math.abs(seen.points[3 * i + a] - point[a]));
      [0, 1, 0].forEach((n, a) => { normalOff = Math.max(normalOff, Math.abs(seen.normals[3 * i + a] - n)); });
      expect(seen.piece[i]).toBe(0);
    }
    expect(furthestOff).toBeLessThan(1e-9);
    expect(normalOff).toBeLessThan(1e-6);
  });

  test('the nearer thing hides the further, whatever the order they are given in, and a triangle that reaches behind the camera is cut and not thrown about the frame', () => {
    const floor = { axis: 1, at: -0.69, min: [-30, 0, 20], max: [30, 0, 60] };
    const board = { axis: 1, at: -0.2, min: [-0.2, 0, 40.1], max: [0.3, 0, 40.4] };
    const things = [square(1, floor.at, floor.min, floor.max), square(1, board.at, board.min, board.max)];
    const onBoard = new Set(pixelsOf(EYES, W, H, board).map(({ i }) => i));
    expect(onBoard.size).toBeGreaterThan(500);
    const onFloor = pixelsOf(EYES, W, H, floor);
    // The floor runs behind the camera and under it: every pixel whose ray meets its plane before the camera shows it.
    expect(onFloor.length).toBe(W * H);
    for (const order of [[0, 1], [1, 0]]) {
      const seen = seenOf(EYES, W, H, order.map((k) => things[k]));
      const boardIs = order.indexOf(1);
      let wrongThing = 0; let furthestOff = 0;
      for (const { i, point } of onFloor) {
        if (onBoard.has(i)) { if (seen.thing[i] !== boardIs) wrongThing += 1; furthestOff = Math.max(furthestOff, Math.abs(seen.points[3 * i + 1] - board.at)); } else {
          if (seen.thing[i] !== 1 - boardIs) wrongThing += 1;
          for (let a = 0; a < 3; a += 1) furthestOff = Math.max(furthestOff, Math.abs(seen.points[3 * i + a] - point[a]));
        }
      }
      expect(wrongThing).toBe(0);
      expect(furthestOff).toBeLessThan(1e-9);
    }
    // A thing behind the camera is not seen at all.
    const behind = seenOf(EYES, W, H, [square(1, 2.5, [-1, 0, 41], [1, 0, 43])]);
    expect(behind.thing.every((t) => t === -1)).toBe(true);
  });

  test('the slope of a number along a way is found by least squares, with what the rounding alone can move it by', () => {
    const cells = [];
    for (let x = -0.5; x <= 0.5; x += 0.05) for (let z = 0; z < 0.3; z += 0.05) cells.push({ point: [x, 1, z], g: 0.3 * x - 2 * z + 0.7, rounding: 0.01 });
    const acrossX = slopeOf(cells, [1, 0, 0]);
    expect(acrossX.slope).toBeCloseTo(0.3, 9);
    expect(acrossX.cells).toBe(cells.length);
    expect(acrossX.spanM).toBeCloseTo(1, 9);
    expect(slopeOf(cells, [0, 0, 1]).slope).toBeCloseTo(-2, 9);
    // Rounding alike in every cell: the slope's rounding is that rounding over the root of the sum of the squares of the places about their mean.
    const mean = cells.reduce((sum, cell) => sum + cell.point[0], 0) / cells.length;
    expect(acrossX.rounding).toBeCloseTo(0.01 / Math.sqrt(cells.reduce((sum, cell) => sum + (cell.point[0] - mean) ** 2, 0)), 12);
    // A number that does not rise along the way has no slope.
    expect(Math.abs(slopeOf(cells.map((cell) => ({ ...cell, g: 4 })), [1, 0, 0]).slope)).toBeLessThan(1e-12);
  });
});
