// What the sample head's tests look for (head.test.ts): each function reads one thing and gives the list
// of what is wrong with it, empty when nothing is. Pure: it reads bytes and tables handed to it, no file.
import type { BuiltModel } from '../../../core/draw.ts';
import type { LayoutSolid } from '../../../walk/sources.ts';

export interface Glb { json: GltfJson; bin: Uint8Array }
interface Accessor { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string; normalized?: boolean; min?: number[]; max?: number[] }
interface Primitive { attributes: Record<string, number>; indices?: number; material?: number }
export interface GltfJson {
  asset: { version: string };
  extensionsUsed?: string[];
  extensionsRequired?: string[];
  materials?: { name?: string; normalTexture?: { index: number } }[];
  meshes?: { name?: string; primitives: Primitive[] }[];
  accessors?: Accessor[];
  bufferViews?: { buffer: number; byteOffset?: number; byteLength: number; byteStride?: number }[];
  images?: { mimeType?: string; uri?: string }[];
  skins?: unknown[];
}

const MAGIC = 0x46546c67;
const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;

/** A `.glb` taken apart: its table and its block of numbers. */
export function readGlb(bytes: Uint8Array): Glb {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== MAGIC) throw new Error('not a .glb: the first four bytes are not "glTF".');
  let at = 12;
  let json: GltfJson | undefined;
  let bin: Uint8Array = new Uint8Array(0);
  while (at < view.getUint32(8, true)) {
    const length = view.getUint32(at, true);
    const kind = view.getUint32(at + 4, true);
    const body = bytes.subarray(at + 8, at + 8 + length);
    if (kind === JSON_CHUNK) json = JSON.parse(new TextDecoder().decode(body)) as GltfJson;
    if (kind === BIN_CHUNK) bin = body;
    at += 8 + length;
  }
  if (!json) throw new Error('not a .glb: it has no table.');
  return { json, bin };
}

/** A `.glb` put together again, for a broken copy in a test. */
export function writeGlb(glb: Glb): Uint8Array {
  const pad = (b: Uint8Array, fill: number): Uint8Array => {
    const out = new Uint8Array(Math.ceil(b.length / 4) * 4).fill(fill);
    out.set(b);
    return out;
  };
  const json = pad(new TextEncoder().encode(JSON.stringify(glb.json)), 0x20);
  const bin = pad(glb.bin, 0);
  const out = new Uint8Array(12 + 8 + json.length + 8 + bin.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, MAGIC, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, out.length, true);
  view.setUint32(12, json.length, true);
  view.setUint32(16, JSON_CHUNK, true);
  out.set(json, 20);
  view.setUint32(20 + json.length, bin.length, true);
  view.setUint32(24 + json.length, BIN_CHUNK, true);
  out.set(bin, 28 + json.length);
  return out;
}

const WIDTH: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const FLOAT = 5126;
const USHORT = 5123;
const UBYTE = 5121;

/** The numbers of one accessor, row by row (floats, or whole numbers made parts of one where the file says so). */
export function rowsOf(glb: Glb, index: number): number[][] {
  const a = glb.json.accessors?.[index];
  const bv = a && glb.json.bufferViews?.[a.bufferView];
  if (!a || !bv) throw new Error(`the .glb has no accessor ${index}.`);
  const width = WIDTH[a.type];
  const size = a.componentType === FLOAT ? 4 : a.componentType === USHORT ? 2 : a.componentType === UBYTE ? 1 : 0;
  if (!width || !size) throw new Error(`accessor ${index} is of a kind this check does not read.`);
  const view = new DataView(glb.bin.buffer, glb.bin.byteOffset, glb.bin.byteLength);
  const start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const stride = bv.byteStride ?? width * size;
  const rows: number[][] = [];
  for (let i = 0; i < a.count; i += 1) {
    const row: number[] = [];
    for (let k = 0; k < width; k += 1) {
      const p = start + i * stride + k * size;
      row.push(size === 4 ? view.getFloat32(p, true) : size === 2 ? view.getUint16(p, true) / 65535 : view.getUint8(p) / 255);
    }
    rows.push(row);
  }
  return rows;
}

export interface ModelRecord {
  file: string; bytes: number; sha256: string; layoutSolid: string;
  meshes: { material: string; triangles: number; points: number }[];
}
export interface ModelLimits {
  /** `repo.hostedFileMaxMb` of the config. */
  hostedFileMaxMb: number;
  /** How far the stone may stand out of the layout's box, in metres (head.json, `fitToleranceM`). */
  fitToleranceM: number;
  /** How far the stone may end short of a face of the layout's box, in metres (head.json, `fillToleranceM`). */
  fillToleranceM: number;
  /** How far the roots may (head.json, `rootsOutM`). */
  rootsOutM: number;
  /** The material names of the data file: the stone first, then the roots. */
  materials: { stone: string; roots: string };
  /** The heights of the nose on the stone, as parts of its height: its underside and the brow's edge. */
  noseBetween: [number, number];
}

const NOT_READ = ['KHR_draco_mesh_compression', 'EXT_meshopt_compression', 'KHR_texture_basisu'];
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** What is wrong with the model's file against its record, the layout's box and what was agreed of its form. */
export function modelFaults(bytes: Uint8Array, sha256: string, record: ModelRecord, solid: LayoutSolid, limits: ModelLimits): string[] {
  const faults: string[] = [];
  if (bytes.length !== record.bytes) faults.push(`the file has ${bytes.length} bytes, its record ${record.bytes}.`);
  if (sha256 !== record.sha256) faults.push('the sha256 of the file is not the one of its record.');
  if (bytes.length > limits.hostedFileMaxMb * 1024 * 1024) faults.push(`the file is over repo.hostedFileMaxMb (${limits.hostedFileMaxMb} MB).`);
  let glb: Glb;
  try { glb = readGlb(bytes); } catch (e) { return [...faults, (e as Error).message]; }
  const { json } = glb;
  for (const ext of [...(json.extensionsUsed ?? []), ...(json.extensionsRequired ?? [])]) {
    if (NOT_READ.includes(ext)) faults.push(`the file uses ${ext}, which the page does not read.`);
  }
  if ((json.skins ?? []).length > 0) faults.push('the file has a skeleton, which the page does not read.');
  for (const image of json.images ?? []) {
    if (image.uri !== undefined) faults.push('a map lies outside the file by a uri.');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(image.mimeType ?? '')) faults.push(`a map is of the kind ${image.mimeType}.`);
  }
  const size = solid.size ?? [0, 0, 0];
  const seen: string[] = [];
  for (const mesh of json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      const material = json.materials?.[prim.material ?? -1];
      const name = material?.name ?? '';
      seen.push(name);
      if (!NAME.test(name)) faults.push(`the material name "${name}" is not lower case with hyphens.`);
      const stone = name === limits.materials.stone;
      const row = record.meshes.find((m) => m.material === name);
      if (!row) { faults.push(`the record has no mesh of the material "${name}".`); continue; }
      const need = stone ? ['POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', 'TANGENT'] : ['POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0'];
      const missing = need.filter((k) => prim.attributes[k] === undefined);
      if (missing.length > 0) { faults.push(`the mesh of "${name}" has no ${missing.join(', ')}.`); continue; }
      if (stone && material?.normalTexture === undefined) faults.push('the stone has no normal map bound in the file.');
      const triangles = (json.accessors?.[prim.indices ?? -1]?.count ?? 0) / 3;
      if (triangles !== row.triangles) faults.push(`the mesh of "${name}" has ${triangles} triangles, its record ${row.triangles}.`);
      const pos = rowsOf(glb, prim.attributes.POSITION);
      const nor = rowsOf(glb, prim.attributes.NORMAL);
      const col = rowsOf(glb, prim.attributes.COLOR_0);
      // the box: glTF's y is up, the foot at 0, the middle of the foot at the origin
      const out = stone ? limits.fitToleranceM : limits.rootsOutM;
      const lo = [-size[0] / 2, 0, -size[2] / 2];
      const hi = [size[0] / 2, size[1], size[2] / 2];
      const min = [0, 1, 2].map((k) => pos.reduce((m, p) => Math.min(m, p[k]), Infinity));
      const max = [0, 1, 2].map((k) => pos.reduce((m, p) => Math.max(m, p[k]), -Infinity));
      for (const k of [0, 1, 2]) {
        if (min[k] < lo[k] - out || max[k] > hi[k] + out) faults.push(`the mesh of "${name}" stands out of the layout's box along ${'xyz'[k]}: ${min[k].toFixed(3)} to ${max[k].toFixed(3)} m.`);
        if (stone && (min[k] > lo[k] + limits.fillToleranceM || max[k] < hi[k] - limits.fillToleranceM)) faults.push(`the stone does not fill the layout's box along ${'xyz'[k]}: ${min[k].toFixed(3)} to ${max[k].toFixed(3)} m.`);
      }
      if (stone) {
        // its skin faces outward: a normal points away from the upright line through the middle
        let outward = 0;
        for (let i = 0; i < pos.length; i += 1) if (pos[i][0] * nor[i][0] + pos[i][2] * nor[i][2] > 0) outward += 1;
        if (outward < 0.8 * pos.length) faults.push(`only ${outward} of ${pos.length} normals of the stone point outward.`);
        // glTF's +z is its front: the point furthest to +z is the nose, in the middle, between its underside and the brow
        const tip = pos.reduce((a, b) => (b[2] > a[2] ? b : a));
        const [n0, n1] = limits.noseBetween;
        if (Math.abs(tip[0]) > size[0] / 4 || tip[1] < n0 * size[1] || tip[1] > n1 * size[1]) faults.push('the point of the stone furthest to +z is not the nose: +z is not the face.');
      }
      // moss in red, wet in green, both parts of one, and not one flat number; alpha one
      for (const [k, what] of [[0, 'red (moss)'], [1, 'green (wet)']] as const) {
        const values = col.map((c) => c[k]);
        if (values.some((v) => !(v >= 0 && v <= 1))) faults.push(`the vertex colour's ${what} of "${name}" leaves 0 to 1.`);
        const spread = values.reduce((m, v) => Math.max(m, v), -Infinity) - values.reduce((m, v) => Math.min(m, v), Infinity);
        if (stone && spread < 0.05) faults.push(`the vertex colour's ${what} of the stone is one flat number.`);
      }
      if (col.some((c) => c.length === 4 && c[3] < 0.999)) faults.push(`the vertex colour's alpha of "${name}" is not one.`);
    }
  }
  for (const want of [limits.materials.stone, limits.materials.roots]) if (!seen.includes(want)) faults.push(`the file has no mesh of the material "${want}".`);
  return faults;
}

/** What is wrong with the thing to draw against the layout's thing. */
export function placeFaults(thing: BuiltModel, solid: LayoutSolid, unit: string, file: string): string[] {
  const faults: string[] = [];
  const size = solid.size ?? [0, 0, 0];
  const foot = [solid.centre[0], solid.centre[1] - size[1] / 2, solid.centre[2]];
  if (thing.is !== 'model' || thing.standIn !== false) faults.push('the thing is not a built model.');
  if (thing.unit !== unit || !thing.part.startsWith(`${unit}.`)) faults.push(`the thing is not a part of the unit ${unit}.`);
  if (thing.file !== file) faults.push('the thing does not name the file of the record.');
  if (foot.some((v, k) => Math.abs(thing.pose.p[k] - v) > 1e-9)) faults.push(`the model's foot stands at ${thing.pose.p.join(', ')}, the layout's at ${foot.join(', ')}.`);
  const half = ((solid.turn_y_deg ?? 0) * Math.PI) / 360;
  const q = [0, Math.sin(half), 0, Math.cos(half)];
  if (q.some((v, k) => Math.abs(thing.pose.q[k] - v) > 1e-9)) faults.push('the model is not turned as the layout turns its thing.');
  return faults;
}

export interface HeadData {
  numbers: Record<string, { v?: unknown; note?: string }>;
  sheet: Record<string, unknown>;
  measured: Record<string, { v?: number } | unknown>;
  modelFile: string;
}

/** What is wrong with the data file of the head's numbers. */
export function dataFaults(data: HeadData, unit: string, heightsInOrder: readonly string[]): string[] {
  const faults: string[] = [];
  for (const [name, n] of Object.entries(data.numbers)) {
    if (n.v === undefined) faults.push(`the number ${name} has no value.`);
    if (!/^Starting number/.test(n.note ?? '')) faults.push(`the number ${name} has no note that it is the build's starting number.`);
  }
  const heights = heightsInOrder.map((name) => (data.measured[name] as { v?: number } | undefined)?.v);
  heights.forEach((v, i) => {
    if (typeof v !== 'number' || !(v > 0 && v < 1)) faults.push(`the measured height ${heightsInOrder[i]} is not a part of the head's height.`);
    else if (i > 0 && typeof heights[i - 1] === 'number' && v >= (heights[i - 1] as number)) faults.push(`the measured height ${heightsInOrder[i]} does not lie under ${heightsInOrder[i - 1]}.`);
  });
  if (!data.modelFile.startsWith(`public/models/${unit}/`) || !data.modelFile.endsWith('.glb')) faults.push(`the model's file is not a .glb under public/models/${unit}/.`);
  return faults;
}

/** The files, of those handed in by name and text, that import Blender's own module: none may lie on this branch. */
export function blenderFaults(files: readonly { name: string; text: string }[]): string[] {
  return files.filter((f) => /^\s*(import|from)\s+bpy\b/m.test(f.text)).map((f) => `${f.name} imports bpy: such a file lives only on the bake branch.`);
}
