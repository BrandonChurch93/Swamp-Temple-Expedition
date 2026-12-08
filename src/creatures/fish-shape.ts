// The one small fish as a shape (kit/02-SUBJECT.md, the creatures' table, Small fish: "Silver, slim."; picture 10),
// made by code from the numbers of ./fish.json: no script of a bake and no clock. Plain numbers in, plain numbers
// out. The fish's frame is a built model's (src/core/draw.ts, BuiltModel): metres, +y up, its front along +z; its
// origin is its middle, half way from the tip of the nose to the tips of the tail.
//
// What it is: a body of rings from the nose to the root of the tail, closed at both ends, its faces looking out;
// a forked tail and one fin on the back, each a thin blade that is seen from both sides (two faces, back to back).
// Each point carries its tone (the attribute the look multiplies onto the surface's own colour): the back darker
// than the sides and the belly.
import data from './fish.json';

/** The numbers of the fish's shape, as ./fish.json keeps them. */
export interface ShapeNumbers {
  material: string;
  node: string;
  tone: string;
  backTone: number;
  bellyTone: number;
  finTone: number;
  backFrom01: number;
  sides: number;
  rootAt01: number;
  rings: readonly { at01: number; halfHigh: number; halfWide: number }[];
  tail: { halfHigh: number; notchAt01: number };
  back: { from01: number; to01: number; peakAt01: number; high01: number };
}

/** A fish as plain arrays: three numbers a point for its place and for its normal, one for its tone, three corners a face. */
export interface FishMesh {
  positions: number[];
  normals: number[];
  tones: number[];
  indices: number[];
  /** How many of the corners, from the first, are the closed body's; the rest are the blades'. */
  bodyCorners: number;
}

const fault = (key: string, why: string): Error => new Error(`src/creatures/fish.json, shape.${key}: ${why}.`);

/** The shape's numbers, each checked as it is read: a number that cannot be drawn stops here, by its name. */
export function shapeNumbers(from: unknown = data.shape): ShapeNumbers {
  const s = from as ShapeNumbers;
  const share = (key: string, value: unknown, least = 0, most = 1): void => {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < least || value > most) throw fault(key, `${String(value)} is no number from ${least} to ${most}`);
  };
  for (const key of ['material', 'node', 'tone'] as const) if (typeof s[key] !== 'string' || !/^[A-Za-z0-9_-]+$/.test(s[key])) throw fault(key, 'is no plain name');
  if (!s.tone.startsWith('_')) throw fault('tone', 'an attribute of the file\'s own begins with an underscore');
  share('backTone', s.backTone); share('bellyTone', s.bellyTone); share('finTone', s.finTone);
  share('backFrom01', s.backFrom01, 0, 0.99);
  if (!Number.isInteger(s.sides) || s.sides < 4 || s.sides % 2 !== 0) throw fault('sides', 'a ring has four points at least and an even count: one at the top of the back, one at the bottom of the belly');
  share('rootAt01', s.rootAt01, 0.1, 0.95);
  if (!Array.isArray(s.rings) || s.rings.length < 2) throw fault('rings', 'a body has two rings at least');
  s.rings.forEach((ring, i) => {
    share(`rings[${i}].at01`, ring.at01, 0.001, 1);
    share(`rings[${i}].halfHigh`, ring.halfHigh, 0.001, 0.5);
    share(`rings[${i}].halfWide`, ring.halfWide, 0.001, 0.5);
    if (i > 0 && ring.at01 <= s.rings[i - 1].at01) throw fault(`rings[${i}].at01`, 'the rings follow one another from the nose to the tail');
  });
  if (s.rings[s.rings.length - 1].at01 !== 1) throw fault('rings', 'the last ring lies at the root of the tail (at01 1)');
  share('tail.halfHigh', s.tail.halfHigh, 0.001, 0.5); share('tail.notchAt01', s.tail.notchAt01, 0, 0.99);
  share('back.from01', s.back.from01); share('back.to01', s.back.to01); share('back.peakAt01', s.back.peakAt01); share('back.high01', s.back.high01, 0.001, 0.5);
  if (!(s.back.from01 < s.back.to01) || s.back.peakAt01 < s.back.from01 || s.back.peakAt01 > s.back.to01) throw fault('back', 'the fin stands from `from01` to `to01`, its peak between them');
  return s;
}

const smooth = (x: number): number => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

/** The name of the node of the file that holds the fish of one length: the shape's `node`, a hyphen, the number of the length. */
export function nodeOf(size: number, numbers: ShapeNumbers = shapeNumbers()): string {
  return `${numbers.node}-${size}`;
}

/** One fish of a length, in metres: see the head of this file for its frame and its parts. */
export function fishMesh(lengthM: number, numbers: ShapeNumbers = shapeNumbers()): FishMesh {
  if (!(lengthM > 0) || !Number.isFinite(lengthM)) throw new Error(`a fish of ${lengthM} m has no shape.`);
  const s = numbers;
  const positions: number[] = [];
  const normals: number[] = [];
  const tones: number[] = [];
  const indices: number[] = [];
  const point = (x: number, y: number, z: number, tone: number, normal: readonly number[] = [0, 0, 0]): number => {
    positions.push(x * lengthM, y * lengthM, z * lengthM);
    normals.push(normal[0], normal[1], normal[2]);
    tones.push(tone);
    return tones.length - 1;
  };
  // Along the fish, 0 the tip of the nose and 1 the tips of the tail: its place on the fish's own z.
  const zAt = (along01: number): number => 0.5 - along01;
  const onBody = (at01: number): number => at01 * s.rootAt01;
  // The belly's tone below `backFrom01` of the way up, the back's at the top, each to the last digit at its end.
  const toneAt = (up: number): number => { const k = smooth((up - s.backFrom01) / (1 - s.backFrom01)); return s.bellyTone * (1 - k) + s.backTone * k; };

  // The body: the tip of the nose, the rings, the middle of the root.
  const nose = point(0, 0, zAt(0), toneAt(0));
  const rings = s.rings.map((ring) => Array.from({ length: s.sides }, (_, k) => {
    // Round the ring from the top of the back, turning to the left as seen from the front.
    const a = Math.PI / 2 + (2 * Math.PI * k) / s.sides;
    return point(ring.halfWide * Math.cos(a), ring.halfHigh * Math.sin(a), zAt(onBody(ring.at01)), toneAt(Math.sin(a)));
  }));
  const root = point(0, 0, zAt(s.rootAt01), toneAt(0));
  const next = (k: number): number => (k + 1) % s.sides;
  for (let k = 0; k < s.sides; k += 1) indices.push(nose, rings[0][k], rings[0][next(k)]);
  for (let i = 0; i + 1 < rings.length; i += 1) {
    for (let k = 0; k < s.sides; k += 1) {
      const a = rings[i][k]; const b = rings[i][next(k)]; const c = rings[i + 1][next(k)]; const d = rings[i + 1][k];
      indices.push(a, d, c, a, c, b);
    }
  }
  const last = rings[rings.length - 1];
  for (let k = 0; k < s.sides; k += 1) indices.push(root, last[next(k)], last[k]);
  const bodyCorners = indices.length;

  // The body's normals: at each point the mean of its faces', each by its size.
  for (let f = 0; f < bodyCorners; f += 3) {
    const [a, b, c] = [indices[f], indices[f + 1], indices[f + 2]];
    const at = (i: number, axis: number): number => positions[i * 3 + axis];
    const u = [at(b, 0) - at(a, 0), at(b, 1) - at(a, 1), at(b, 2) - at(a, 2)];
    const v = [at(c, 0) - at(a, 0), at(c, 1) - at(a, 1), at(c, 2) - at(a, 2)];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const i of [a, b, c]) for (let axis = 0; axis < 3; axis += 1) normals[i * 3 + axis] += n[axis];
  }
  for (let i = 0; i < tones.length; i += 1) {
    const size = Math.hypot(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]);
    if (!(size > 0)) throw new Error('a point of the fish\'s body has no face of a size: two rings lie in one another.');
    for (let axis = 0; axis < 3; axis += 1) normals[i * 3 + axis] /= size;
  }

  // A blade in the fish's upright plane, seen from both sides: its corners as [along the fish's z, up].
  const blade = (corners: readonly (readonly [number, number])[], faces: readonly (readonly [number, number, number])[]): void => {
    for (const side of [1, -1]) {
      const own = corners.map(([z, y]) => point(0, y, z, s.finTone, [side, 0, 0]));
      for (const [a, b, c] of faces) {
        // Which way the face looks as its corners are given, along x: each side's face is turned to look its own way.
        const looks = (corners[b][1] - corners[a][1]) * (corners[c][0] - corners[a][0]) - (corners[b][0] - corners[a][0]) * (corners[c][1] - corners[a][1]);
        if (looks === 0) throw new Error('a blade of the fish has a face of no size.');
        const asGiven = Math.sign(looks) === side;
        indices.push(own[a], asGiven ? own[b] : own[c], asGiven ? own[c] : own[b]);
      }
    }
  };
  // The tail: from the root's top and bottom to the two tips, with the notch between the tips.
  const rootHigh = s.rings[s.rings.length - 1].halfHigh;
  const zRoot = zAt(s.rootAt01);
  const zTips = zAt(1);
  const zNotch = zRoot + (zTips - zRoot) * s.tail.notchAt01;
  blade([[zRoot, rootHigh], [zRoot, -rootHigh], [zTips, s.tail.halfHigh], [zTips, -s.tail.halfHigh], [zNotch, 0]], [[0, 2, 4], [0, 4, 1], [1, 4, 3]]);
  // The fin on the back: its foot as far inside the back as its peak stands over it, so that no gap shows under it.
  const topAt = (at01: number): number => {
    const all = [{ at01: 0, halfHigh: 0 }, ...s.rings];
    const i = Math.max(1, all.findIndex((ring) => ring.at01 >= at01));
    const k = (at01 - all[i - 1].at01) / (all[i].at01 - all[i - 1].at01);
    return all[i - 1].halfHigh + (all[i].halfHigh - all[i - 1].halfHigh) * Math.min(1, Math.max(0, k));
  };
  const foot = (at01: number): readonly [number, number] => [zAt(onBody(at01)), Math.max(0, topAt(at01) - s.back.high01)];
  blade([foot(s.back.from01), [zAt(onBody(s.back.peakAt01)), topAt(s.back.peakAt01) + s.back.high01], foot(s.back.to01)], [[0, 2, 1]]);

  return { positions, normals, tones, indices, bodyCorners };
}

// The file: binary glTF, version 2 (kit/06-ASSETS.md, Built assets). One mesh a length, each under a node of its
// own name at the file's root, with no turn, no place and no scale: the file holds each fish at its true size
// (src/core/draw.ts, BuiltModel: a pose turns and places and never scales). One material for all, by the name of
// ./fish.json: the look dresses it, and the file gives it no colour of its own.
const GLB = { magic: 0x46546c67, version: 2, json: 0x4e4f534a, bin: 0x004e4942, float: 5126, short: 5123, points: 34962, corners: 34963, triangles: 4 } as const;

/** The file of the fish, one node for each of the lengths handed, shortest first: the same lengths give the same bytes. */
export function fishFile(lengthsM: readonly number[], numbers: ShapeNumbers = shapeNumbers()): Uint8Array {
  if (lengthsM.length === 0) throw new Error('a file of no fish is no file.');
  const parts: Uint8Array[] = [];
  const bufferViews: { buffer: 0; byteOffset: number; byteLength: number; target: number }[] = [];
  const accessors: Record<string, unknown>[] = [];
  let at = 0;
  const lay = (bytes: Uint8Array, target: number): number => {
    const padded = new Uint8Array(Math.ceil(bytes.byteLength / 4) * 4);
    padded.set(bytes);
    parts.push(padded);
    bufferViews.push({ buffer: 0, byteOffset: at, byteLength: bytes.byteLength, target });
    at += padded.byteLength;
    return bufferViews.length - 1;
  };
  const floats = (values: readonly number[], type: 'VEC3' | 'SCALAR', span: boolean): number => {
    const width = type === 'VEC3' ? 3 : 1;
    const array = new Float32Array(values);
    const accessor: Record<string, unknown> = { bufferView: lay(new Uint8Array(array.buffer), GLB.points), componentType: GLB.float, count: values.length / width, type };
    if (span) {
      const axis = (pick: (...of: number[]) => number): number[] => Array.from({ length: width }, (_, c) => pick(...Array.from(array).filter((_, i) => i % width === c)));
      accessor.min = axis(Math.min);
      accessor.max = axis(Math.max);
    }
    accessors.push(accessor);
    return accessors.length - 1;
  };
  const meshes = lengthsM.map((lengthM, size) => {
    const mesh = fishMesh(lengthM, numbers);
    if (mesh.tones.length > 65535) throw new Error('a fish of more points than a short whole number counts.');
    const attributes = { POSITION: floats(mesh.positions, 'VEC3', true), NORMAL: floats(mesh.normals, 'VEC3', false), [numbers.tone]: floats(mesh.tones, 'SCALAR', false) };
    const corners = new Uint16Array(mesh.indices);
    accessors.push({ bufferView: lay(new Uint8Array(corners.buffer), GLB.corners), componentType: GLB.short, count: corners.length, type: 'SCALAR' });
    return { name: nodeOf(size, numbers), primitives: [{ attributes, indices: accessors.length - 1, material: 0, mode: GLB.triangles }] };
  });
  const json = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: meshes.map((_, i) => i) }],
    nodes: meshes.map((mesh, i) => ({ name: mesh.name, mesh: i })),
    meshes,
    materials: [{ name: numbers.material }],
    accessors,
    bufferViews,
    buffers: [{ byteLength: at }],
  };
  const text = new TextEncoder().encode(JSON.stringify(json));
  const textPadded = new Uint8Array(Math.ceil(text.byteLength / 4) * 4).fill(0x20);
  textPadded.set(text);
  const out = new Uint8Array(12 + 8 + textPadded.byteLength + 8 + at);
  const view = new DataView(out.buffer);
  view.setUint32(0, GLB.magic, true);
  view.setUint32(4, GLB.version, true);
  view.setUint32(8, out.byteLength, true);
  view.setUint32(12, textPadded.byteLength, true);
  view.setUint32(16, GLB.json, true);
  out.set(textPadded, 20);
  view.setUint32(20 + textPadded.byteLength, at, true);
  view.setUint32(24 + textPadded.byteLength, GLB.bin, true);
  let offset = 28 + textPadded.byteLength;
  for (const part of parts) { out.set(part, offset); offset += part.byteLength; }
  return out;
}
