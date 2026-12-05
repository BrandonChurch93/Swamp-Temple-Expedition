// A built model read as data (kit/06-ASSETS.md, Built assets: binary glTF): the checks a test runs on the file
// a bake script wrote, without a drawer. Nothing is drawn and nothing is opened as a picture.
import { createHash } from 'node:crypto';

/** A bone of the spine as the record keeps it: its name in the file, its length and its turn at rest in the frame of the bone it hangs on. */
export interface SpineRow { name: string; lengthM: number; q: readonly number[] }

/** The record a folder keeps of a built body that is one skin over a skeleton: its file, the bytes the script wrote, what the file holds by name, and the script. */
export interface ModelRecord {
  file: string;
  sha256: string;
  bytes: number;
  /** The name of the one node that holds the mesh and its skin, and of the node the skeleton hangs under. */
  skin: string;
  skeleton: string;
  /** Every bone of the skeleton by its name in the file. */
  bones: readonly string[];
  /** The materials of the mesh, by the kit's names. */
  material: readonly string[];
  /** The first joint of the spine at rest, in the body's frame, and the spine from the nose to the tip of the tail: where the body has one. */
  nose?: readonly number[];
  spine?: readonly SpineRow[];
  /** The lowest and the highest of the mesh's points at rest on each axis, in the body's frame. */
  restSpanM: { low: readonly number[]; high: readonly number[] };
  script: { branch: string; commit: string; path: string };
  command: readonly string[];
}

/** What a model is held against: its unit, the solid of world/layout.json it stands for, and the size no shipped file passes. */
export interface ModelBar { unit: string; size: readonly [number, number, number]; maxMb: number; mainBranch: string }

interface Accessor { bufferView: number; byteOffset?: number; count: number; type: string; componentType: number; normalized?: boolean; min?: number[]; max?: number[] }
interface GltfNode { name?: string; mesh?: number; skin?: number; children?: number[]; translation?: number[]; rotation?: number[]; scale?: number[] }
export interface Gltf {
  nodes?: GltfNode[];
  meshes?: { primitives: { attributes: Record<string, number>; material?: number }[] }[];
  materials?: { name?: string }[];
  skins?: { joints: number[] }[];
  accessors?: Accessor[];
  bufferViews?: { byteOffset?: number; byteLength: number; byteStride?: number }[];
}

/** The four letters and the numbers of the binary glTF format itself (the Khronos glTF 2.0 text, Binary glTF layout): the format's, not the build's. */
const GLB = { magic: 0x46546c67, version: 2, head: 12, chunkHead: 8, json: 0x4e4f534a, bin: 0x004e4942, float: 5126 } as const;
/** The smallest length the checks tell apart, in metres, and the least a turn or a scale may differ: the tests' own. */
const NEAR_M = 1e-3;
const NEAR_TURN = 1e-4;
const MB = 1024 * 1024;
/** A name the page's drawer keeps as it is written: letters, digits, `_` and `-` (three.js strips dots and colons on load). */
const NAME = /^[A-Za-z0-9_-]+$/;

/** The two parts of a binary glTF file: its text and its numbers. */
export function unpack(bytes: Uint8Array): { json: Gltf; bin: Uint8Array } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.byteLength < GLB.head || view.getUint32(0, true) !== GLB.magic || view.getUint32(4, true) !== GLB.version) throw new Error('not a binary glTF file of version 2.');
  let at = GLB.head;
  let json: Gltf | null = null;
  let bin: Uint8Array = new Uint8Array(0);
  while (at + GLB.chunkHead <= bytes.byteLength) {
    const length = view.getUint32(at, true);
    const kind = view.getUint32(at + 4, true);
    const chunk = bytes.subarray(at + GLB.chunkHead, at + GLB.chunkHead + length);
    if (kind === GLB.json) json = JSON.parse(new TextDecoder().decode(chunk)) as Gltf;
    else if (kind === GLB.bin) bin = chunk;
    at += GLB.chunkHead + length;
  }
  if (!json) throw new Error('the file holds no text part.');
  return { json, bin };
}

/** A binary glTF file from its two parts: for the broken copies of a test. */
export function pack(json: Gltf, bin: Uint8Array): Uint8Array {
  const padded = (data: Uint8Array, fill: number): Uint8Array => {
    const out = new Uint8Array(Math.ceil(data.byteLength / 4) * 4).fill(fill);
    out.set(data);
    return out;
  };
  const text = padded(new TextEncoder().encode(JSON.stringify(json)), ' '.charCodeAt(0));
  const numbers = padded(bin, 0);
  const out = new Uint8Array(GLB.head + GLB.chunkHead + text.byteLength + GLB.chunkHead + numbers.byteLength);
  const view = new DataView(out.buffer);
  view.setUint32(0, GLB.magic, true);
  view.setUint32(4, GLB.version, true);
  view.setUint32(8, out.byteLength, true);
  view.setUint32(GLB.head, text.byteLength, true);
  view.setUint32(GLB.head + 4, GLB.json, true);
  out.set(text, GLB.head + GLB.chunkHead);
  const second = GLB.head + GLB.chunkHead + text.byteLength;
  view.setUint32(second, numbers.byteLength, true);
  view.setUint32(second + 4, GLB.bin, true);
  out.set(numbers, second + GLB.chunkHead);
  return out;
}

/** The numbers of an accessor of floats, as rows. */
export function rowsOf(json: Gltf, bin: Uint8Array, index: number): number[][] {
  const acc = json.accessors?.[index];
  const bv = acc ? json.bufferViews?.[acc.bufferView] : undefined;
  if (!acc || !bv || acc.componentType !== GLB.float) return [];
  const width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[acc.type] ?? 0;
  const stride = bv.byteStride ?? width * 4;
  const view = new DataView(bin.buffer, bin.byteOffset + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0));
  return Array.from({ length: acc.count }, (_, i) => Array.from({ length: width }, (_, c) => view.getFloat32(i * stride + c * 4, true)));
}

type V3 = [number, number, number];
type Q4 = [number, number, number, number];
const times = (a: Q4, b: Q4): Q4 => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const turn = (q: Q4, v: V3): V3 => {
  const [x, y, z, w] = q;
  const cx = y * v[2] - z * v[1];
  const cy = z * v[0] - x * v[2];
  const cz = x * v[1] - y * v[0];
  return [v[0] + 2 * (w * cx + y * cz - z * cy), v[1] + 2 * (w * cy + z * cx - x * cz), v[2] + 2 * (w * cz + x * cy - y * cx)];
};

/** A bone as a unit sets it: its turn, and where given its place, in the frame of the node it hangs on. */
export interface SetBone { q: readonly number[]; p?: readonly number[] }

/**
 * Where every named node of the file stands and how it is turned, in the file's own frame, read as a binary glTF
 * holds nodes: each in the frame of the node it hangs on. A node that `set` names takes its turn, and where given
 * its place, from there; every other node stands at the file's rest. No scale is read: a body's bones have none.
 */
export function standing(json: Gltf, set: Readonly<Record<string, SetBone>> = {}): Map<string, { p: V3; q: Q4 }> {
  const nodes = json.nodes ?? [];
  const child = new Set(nodes.flatMap((node) => node.children ?? []));
  const out = new Map<string, { p: V3; q: Q4 }>();
  const walk = (index: number, at: { p: V3; q: Q4 }): void => {
    const node = nodes[index];
    const own = node.name === undefined ? undefined : set[node.name];
    const q = (own?.q ?? node.rotation ?? [0, 0, 0, 1]) as Q4;
    const p = (own?.p ?? node.translation ?? [0, 0, 0]) as V3;
    const moved = turn(at.q, p);
    const here = { p: [at.p[0] + moved[0], at.p[1] + moved[1], at.p[2] + moved[2]] as V3, q: times(at.q, q) };
    if (node.name !== undefined) out.set(node.name, here);
    for (const k of node.children ?? []) walk(k, here);
  };
  nodes.forEach((_, index) => { if (!child.has(index)) walk(index, { p: [0, 0, 0], q: [0, 0, 0, 1] }); });
  return out;
}

/** The lowest and the highest of the mesh's points on each axis, as the file's numbers have them at rest. */
export function spanOf(json: Gltf, bin: Uint8Array): { low: number[]; high: number[] } {
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  for (const mesh of json.meshes ?? []) for (const prim of mesh.primitives) {
    if (prim.attributes.POSITION === undefined) continue;
    for (const p of rowsOf(json, bin, prim.attributes.POSITION)) for (let i = 0; i < 3; i++) { low[i] = Math.min(low[i], p[i]); high[i] = Math.max(high[i], p[i]); }
  }
  return { low, high };
}

/**
 * Every point of the mesh as the skeleton bends it, in the file's own frame: each point follows the bones it is hung
 * on, by its weights, from where each bone rests to where `set` puts it (`standing`). What a drawer of skins does,
 * done here in numbers: nothing is drawn.
 */
export function bent(json: Gltf, bin: Uint8Array, set: Readonly<Record<string, SetBone>>): V3[] {
  const nodes = json.nodes ?? [];
  const names = (json.skins?.[0]?.joints ?? []).map((index) => nodes[index]?.name ?? '');
  const rest = standing(json);
  const now = standing(json, set);
  const back = (q: Q4): Q4 => [-q[0], -q[1], -q[2], q[3]];
  const out: V3[] = [];
  for (const mesh of json.meshes ?? []) for (const prim of mesh.primitives) {
    const points = prim.attributes.POSITION === undefined ? [] : rowsOf(json, bin, prim.attributes.POSITION);
    const weights = prim.attributes.WEIGHTS_0 === undefined ? [] : sharesOf(json, bin, prim.attributes.WEIGHTS_0);
    const acc = json.accessors?.[prim.attributes.JOINTS_0 ?? -1];
    const bv = acc ? json.bufferViews?.[acc.bufferView] : undefined;
    const wide = acc ? ({ 5121: 1, 5123: 2 } as Record<number, number>)[acc.componentType] : undefined;
    if (!acc || !bv || !wide || weights.length !== points.length || acc.count !== points.length) throw new Error('the mesh is not hung on bones as a skin is.');
    const view = new DataView(bin.buffer, bin.byteOffset + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0));
    const stride = bv.byteStride ?? wide * 4;
    points.forEach((point, i) => {
      const sum: V3 = [0, 0, 0];
      for (let c = 0; c < 4; c++) {
        const w = weights[i][c];
        if (!(w > 0)) continue;
        const name = names[wide === 1 ? view.getUint8(i * stride + c) : view.getUint16(i * stride + c * 2, true)];
        const from = rest.get(name);
        const to = now.get(name);
        if (!from || !to) throw new Error(`a point is hung on a bone the file does not name: ${name}.`);
        const own = turn(back(from.q), [point[0] - from.p[0], point[1] - from.p[1], point[2] - from.p[2]]);
        const moved = turn(to.q, own);
        for (let k = 0; k < 3; k++) sum[k] += w * (to.p[k] + moved[k]);
      }
      out.push(sum);
    });
  }
  return out;
}

/** By how many metres the body at rest passes its solid on each axis, to the low side and to the high: nothing where it lies inside. */
export function passesM(span: { low: readonly number[]; high: readonly number[] }, size: readonly number[]): { low: number[]; high: number[] } {
  return { low: size.map((s, i) => Math.max(0, -s / 2 - span.low[i])), high: size.map((s, i) => Math.max(0, span.high[i] - s / 2)) };
}

/**
 * What is wrong with a built body that is one skin over a skeleton, held against its record and its bar: an empty
 * list where nothing is. The file is the bytes its record names; it lies in its unit's folder and under the size
 * of a shipped file; it holds one skeleton, whose bones are the record's by name, each name one the page's drawer
 * keeps; one node holds the one mesh and its skin; the mesh is of the record's materials, with normals, with UVs
 * that count in tiles of its sheets and do not lie on one line, and with every point hung on bones by weights that sum to one; the spine of the record is a
 * chain in the file, from the nose to the tip of the tail, on the middle line of the solid of world/layout.json,
 * inside its height and exactly its length; and the mesh at rest is as long as the solid and spans what the record
 * says. Where the body passes the solid to a side and in height is the record's to name (`passesM`): the body
 * follows its sheet, the solid is what the walk and the danger read (the lead's ruling of Dec 3, 2026).
 */
export function modelFaults(bytes: Uint8Array, record: ModelRecord, bar: ModelBar): string[] {
  const faults: string[] = [];
  const sha = createHash('sha256').update(bytes).digest('hex');
  if (sha !== record.sha256) faults.push(`the bytes: the file's sha256 is ${sha}, its record names ${record.sha256}.`);
  if (bytes.byteLength !== record.bytes) faults.push(`the bytes: the file is ${bytes.byteLength} bytes long, its record names ${record.bytes}.`);
  if (!record.file.endsWith(`/${bar.unit}/${bar.unit}.glb`)) faults.push(`the place: ${record.file} is not the .glb of its unit in a folder of its unit's name.`);
  if (bytes.byteLength > bar.maxMb * MB) faults.push(`the size: ${bytes.byteLength} bytes is over ${bar.maxMb} MB.`);
  if (!/^[0-9a-f]{7,40}$/.test(record.script.commit) || record.script.branch === bar.mainBranch || !record.script.path) faults.push('the recipe: the record names no commit of a script on a branch of its own.');
  if (record.command.length === 0) faults.push('the recipe: the record holds no command.');
  let json: Gltf;
  let bin: Uint8Array;
  try { ({ json, bin } = unpack(bytes)); } catch (e) { return [...faults, `the file: ${(e as Error).message}`]; }
  const nodes = json.nodes ?? [];
  const [, tall, long] = bar.size;

  // The skeleton: one, and its bones are the record's by name.
  const skins = json.skins ?? [];
  if (skins.length !== 1) faults.push(`the skeleton: the file holds ${skins.length}; the body is one skin over one.`);
  const joints = (skins[0]?.joints ?? []).map((index) => nodes[index]?.name ?? '');
  for (const name of joints) if (!NAME.test(name)) faults.push(`the skeleton: the bone "${name}" has a name the page's drawer does not keep: letters, digits, _ and - only.`);
  if (new Set(joints).size !== joints.length) faults.push('the skeleton: two bones have one name.');
  const lost = record.bones.filter((name) => !joints.includes(name));
  const more = joints.filter((name) => !record.bones.includes(name));
  if (lost.length > 0 || more.length > 0) faults.push(`the skeleton: its bones are not the record's: the file lacks [${lost.join(', ')}] and holds [${more.join(', ')}] besides.`);
  if (nodes.filter((node) => node.name === record.skeleton).length !== 1) faults.push(`the skeleton: no one node is named ${record.skeleton}.`);
  for (const index of skins[0]?.joints ?? []) {
    const node = nodes[index];
    if ((node?.scale ?? [1, 1, 1]).some((s) => Math.abs(s - 1) > NEAR_TURN)) faults.push(`the skeleton: the bone "${node?.name}" is scaled in the file.`);
  }

  // The mesh: one node holds it and its skin.
  const holders = nodes.filter((node) => node.mesh !== undefined);
  if (holders.length !== 1 || (json.meshes ?? []).length !== 1) faults.push(`the skin: ${holders.length} nodes hold ${(json.meshes ?? []).length} meshes; the body is one.`);
  for (const holder of holders) {
    if (holder.name !== record.skin) faults.push(`the skin: the node of the mesh is named ${holder.name}, not ${record.skin}.`);
    if (holder.skin === undefined) faults.push('the skin: the mesh hangs on no skeleton: it would not bend.');
  }
  const seen = new Set<string>();
  for (const mesh of json.meshes ?? []) for (const prim of mesh.primitives) {
    const material = prim.material === undefined ? undefined : json.materials?.[prim.material]?.name;
    if (material === undefined || !record.material.includes(material)) faults.push(`the skin: a material is named ${material}, not one of [${record.material.join(', ')}].`);
    else seen.add(material);
    if (prim.attributes.NORMAL === undefined) faults.push('the skin: no normals.');
    const points = prim.attributes.POSITION === undefined ? [] : rowsOf(json, bin, prim.attributes.POSITION);
    if (points.length === 0) faults.push('the skin: no points.');
    const uvs = prim.attributes.TEXCOORD_0 === undefined ? [] : rowsOf(json, bin, prim.attributes.TEXCOORD_0);
    if (uvs.length !== points.length || uvs.length === 0) faults.push('the skin: no UVs for its points: a surface cannot be put on.');
    else {
      // The UVs count in tiles of the sheets the look lays by the material's name (src/world/maps.ts): they run past the square, and each is a number.
      if (uvs.some((uv) => uv.length !== 2 || uv.some((v) => !Number.isFinite(v)))) faults.push('the skin: a UV is no pair of numbers.');
      const us = uvs.map((uv) => uv[0]);
      const vs = uvs.map((uv) => uv[1]);
      // By a fold, not by a spread of the list: a body with fur in its skin has more points than a call takes arguments.
      const wide = (all: number[]): number => all.reduce((a, b) => Math.max(a, b), -Infinity) - all.reduce((a, b) => Math.min(a, b), Infinity);
      if (!(wide(us) > NEAR_M) || !(wide(vs) > NEAR_M)) faults.push('the skin: its UVs lie on one point or one line.');
    }
    const hung = json.accessors?.[prim.attributes.JOINTS_0 ?? -1];
    const weights = prim.attributes.WEIGHTS_0 === undefined ? [] : sharesOf(json, bin, prim.attributes.WEIGHTS_0);
    if (!hung || hung.count !== points.length || weights.length !== points.length) faults.push('the skin: its points are not each hung on bones with weights.');
    else {
      const off = weights.filter((row) => Math.abs(row.reduce((sum, w) => sum + w, 0) - 1) > NEAR_M).length;
      if (off > 0) faults.push(`the skin: the weights of ${off} points do not sum to one.`);
    }
  }
  for (const material of record.material) if (!seen.has(material)) faults.push(`the skin: no part of the mesh is of the material ${material}.`);

  // A body with a spine (the alligator's): the checks of the chain. A body whose record names none (the spider's) has none to hold.
  const { spine, nose } = record;
  if (spine !== undefined && nose !== undefined) {
    // The spine: a chain in the file, from the nose to the tip of the tail, on the middle line of the solid.
    const at = standing(json);
    const ends: V3[] = [];
    let reached = 0;
    spine.forEach((bone, k) => {
      const here = at.get(bone.name);
      const index = nodes.findIndex((node) => node.name === bone.name);
      if (!here || index < 0) { faults.push(`the spine: the file holds no bone named ${bone.name}.`); return; }
      const want: readonly number[] = ends[ends.length - 1] ?? nose;
      const off = Math.hypot(here.p[0] - want[0], here.p[1] - want[1], here.p[2] - want[2]);
      if (off > NEAR_M) faults.push(`the spine: the bone "${bone.name}" begins ${(off * 1000).toFixed(1)} mm from ${k === 0 ? 'the nose of its record' : 'the end of the bone before it'}.`);
      if (k > 0 && !(nodes.find((node) => node.name === spine[k - 1].name)?.children ?? []).includes(index)) faults.push(`the spine: the bone "${bone.name}" does not hang on the bone before it.`);
      const own = nodes[index].rotation ?? [0, 0, 0, 1];
      if (own.some((v, i) => Math.abs(v - bone.q[i]) > NEAR_TURN)) faults.push(`the spine: the bone "${bone.name}" rests turned ${own.map((v) => v.toFixed(4)).join(', ')} in the file, its record says ${bone.q.join(', ')}.`);
      if (Math.abs(here.p[0]) > NEAR_M || Math.abs(here.p[1]) > tall / 2 + NEAR_M || Math.abs(here.p[2]) > long / 2 + NEAR_M) faults.push(`the spine: the bone "${bone.name}" begins at ${here.p.map((v) => v.toFixed(3)).join(', ')}, off the middle line of the solid or outside it.`);
      const along = turn(here.q, [0, bone.lengthM, 0]);
      ends.push([here.p[0] + along[0], here.p[1] + along[1], here.p[2] + along[2]]);
      reached += bone.lengthM;
    });
    const tip: V3 | undefined = ends[ends.length - 1];
    if (tip && (Math.abs(tip[0]) > NEAR_M || Math.abs(tip[1]) > tall / 2 + NEAR_M || Math.abs(tip[2] - long / 2) > NEAR_M)) faults.push(`the spine: it ends at ${tip.map((v) => v.toFixed(3)).join(', ')}, not at the tip of the tail of the solid.`);
    if (Math.abs(nose[0]) > NEAR_M || Math.abs(nose[2] + long / 2) > NEAR_M) faults.push(`the spine: its record puts the nose at ${nose.join(', ')}, not at the front end of the solid.`);
    if (Math.abs(reached - long) > NEAR_M) faults.push(`the spine: its bones are ${reached.toFixed(3)} m long together, the solid ${long} m.`);
  }

  // The mesh at rest: as long as the solid, and what the record says of its span.
  const span = spanOf(json, bin);
  if (span.high[0] !== -Infinity) {
    if (spine !== undefined && (Math.abs(span.low[2] + long / 2) > NEAR_M || Math.abs(span.high[2] - long / 2) > NEAR_M)) faults.push(`the length: the body runs from ${span.low[2].toFixed(3)} to ${span.high[2].toFixed(3)} m, the solid from ${(-long / 2).toFixed(3)} to ${(long / 2).toFixed(3)}.`);
    for (let i = 0; i < 3; i++) if (Math.abs(span.low[i] - record.restSpanM.low[i]) > NEAR_M || Math.abs(span.high[i] - record.restSpanM.high[i]) > NEAR_M) faults.push(`the span: on axis ${i} the body at rest runs from ${span.low[i].toFixed(3)} to ${span.high[i].toFixed(3)} m, its record says ${record.restSpanM.low[i]} to ${record.restSpanM.high[i]}.`);
  }
  return faults;
}

/** What the script of the sheets wrote down of one sheet, and of the sheets of one material. */
export interface SheetFile { file: string; bytes: number; sha256: string }
export interface SheetRow { from: string; fromSha256: string; colour: SheetFile; height: SheetFile; normal: SheetFile }
/** The kinds of sheet the look reads of a material (src/world/maps.ts). */
export const SHEET_KINDS = ['colour', 'normal', 'height'] as const;

/** The eight bytes every PNG begins with, and where its width and height stand, each four bytes, the high byte first. */
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const PNG_WIDE_AT = 16;
const PNG_HIGH_AT = 20;
const bigEndian = (bytes: Uint8Array, at: number): number => ((bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3]) >>> 0;

/**
 * What is wrong with the sheets a built body wears: an empty list where nothing is. For each material of the body
 * the folder's table names a colour, a normal and a height sheet under `maps`, each a plain name; each lies in the
 * folder, is the bytes the script's record names, is a PNG, square, its side a power of two (it repeats), and under
 * the size of a shipped file; and the picture the record says they were made out of is the bytes it names: the
 * generated picture stays untouched (rule 6 of the build as the lead's note of Dec 3, 2026, 10:04 AM MT words it).
 * `read` gives a file's bytes by its path from the root of the repo, or null where there is none.
 */
export function sheetFaults(folder: string, table: unknown, record: Record<string, SheetRow>, materials: readonly string[], maxMb: number, read: (path: string) => Uint8Array | null): string[] {
  const faults: string[] = [];
  const maps = (table as { maps?: Record<string, Record<string, unknown>> } | null)?.maps ?? {};
  for (const material of materials) {
    const entry = maps[material];
    const row = record[material];
    if (!entry) { faults.push(`${material}: the folder's table names no sheets for it.`); continue; }
    if (!row) { faults.push(`${material}: the record of the sheets does not name it.`); continue; }
    for (const kind of SHEET_KINDS) {
      const name = entry[kind];
      if (typeof name !== 'string' || name.includes('/') || name.includes('\\')) { faults.push(`${material}: the table names no plain file for its ${kind} sheet.`); continue; }
      if (name !== row[kind].file) faults.push(`${material}: the table names ${name} as its ${kind} sheet, the record ${row[kind].file}.`);
      const bytes = read(`${folder}/${name}`);
      if (!bytes) { faults.push(`${material}: its ${kind} sheet ${name} is not in the folder.`); continue; }
      const sha = createHash('sha256').update(bytes).digest('hex');
      if (bytes.length !== row[kind].bytes || sha !== row[kind].sha256) faults.push(`${material}: its ${kind} sheet is not the bytes the script wrote (sha256 ${sha}, the record names ${row[kind].sha256}).`);
      if (bytes.length > maxMb * MB) faults.push(`${material}: its ${kind} sheet is ${bytes.length} bytes, over the size of a shipped file.`);
      if (!PNG.every((b, i) => bytes[i] === b)) { faults.push(`${material}: its ${kind} sheet is no PNG.`); continue; }
      const wide = bigEndian(bytes, PNG_WIDE_AT);
      const high = bigEndian(bytes, PNG_HIGH_AT);
      if (wide !== high || wide === 0 || (wide & (wide - 1)) !== 0) faults.push(`${material}: its ${kind} sheet is ${wide} by ${high}: no square with a side that is a power of two.`);
    }
    const from = read(row.from);
    if (!from) faults.push(`${material}: the picture its sheets were made out of, ${row.from}, is not in the repo.`);
    else if (createHash('sha256').update(from).digest('hex') !== row.fromSha256) faults.push(`${material}: the picture its sheets were made out of is not the bytes the record names: it was changed.`);
  }
  return faults;
}

/** The hide as the file's record names it: the attribute that holds the tone of each point and the one that holds the look's masks, by their names in the file, and what each material's points hold of them. */
export interface HideRecord { tone: string; masks: string; by: readonly { material: string; toneFrom: number; toneTo: number; wetMost: number; mossShare: number }[] }

/** The whole numbers a file may hold a share in, with the most of each (the Khronos glTF 2.0 text, Accessor data types): the format's, not the build's. */
export const WHOLE_BYTE = { type: 5121, bytes: 1, most: 255 } as const;
export const WHOLE_SHORT = { type: 5123, bytes: 2, most: 65535 } as const;
const WHOLE: Record<number, { bytes: number; most: number; read: (view: DataView, at: number) => number }> = {
  [WHOLE_BYTE.type]: { ...WHOLE_BYTE, read: (view, at) => view.getUint8(at) },
  [WHOLE_SHORT.type]: { ...WHOLE_SHORT, read: (view, at) => view.getUint16(at, true) },
};
/** The coarsest step a mask may be held in, a byte's: how far a mask may stand from the number it means. The tests' own. */
const NEAR_MASK = 1 / 255;

/** The numbers of an accessor as rows: floats as they are, whole numbers the file marks as shares as shares of their most. Anything else gives none. */
export function sharesOf(json: Gltf, bin: Uint8Array, index: number): number[][] {
  const acc = json.accessors?.[index];
  const bv = acc ? json.bufferViews?.[acc.bufferView] : undefined;
  if (!acc || !bv) return [];
  if (acc.componentType === GLB.float) return rowsOf(json, bin, index);
  const whole = WHOLE[acc.componentType];
  if (!whole || !acc.normalized) return [];
  const width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[acc.type] ?? 0;
  const stride = bv.byteStride ?? width * whole.bytes;
  const view = new DataView(bin.buffer, bin.byteOffset + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0));
  return Array.from({ length: acc.count }, (_, i) => Array.from({ length: width }, (_, c) => whole.read(view, i * stride + c * whole.bytes) / whole.most));
}

/**
 * What is wrong with the hide a file holds, against its record (the lead's ruling of Dec 3, 2026, 4:52 PM MT: "the hide's tone
 * goes into the file as one number a point, an attribute of its own beside COLOR_0 ... the look multiplies it onto the sheet.
 * The wet goes into the wet mask of COLOR_0"). Every point of every material carries the tone, one float that is no share of a
 * whole number (so that it may pass 1), over nought; and the look's masks, never a colour: moss in flecks alone (the lead's
 * notes of Dec 3, 2026, 9:48 and 11:00 PM MT: red over nought on no more than the share of the points that the record names, and
 * nought on the rest: the hide wears flecks of it, never a coat), open to the sky (blue one), the wet in the green, and where a
 * fourth number stands it is one (the page multiplies it into how much shows through). Each material's tones, its most of the wet
 * and its share of mossy points are its record's.
 */
export function hideFaults(bytes: Uint8Array, hide: HideRecord): string[] {
  const faults: string[] = [];
  const { json, bin } = unpack(bytes);
  const seen = new Set<string>();
  for (const mesh of json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      const name = json.materials?.[prim.material ?? -1]?.name ?? '';
      seen.add(name);
      const said = hide.by.find((row) => row.material === name);
      if (!said) faults.push(`the record: it says nothing of the hide of ${name}.`);
      const points = json.accessors?.[prim.attributes.POSITION ?? -1]?.count ?? 0;
      const toneAt = prim.attributes[hide.tone];
      const tone = json.accessors?.[toneAt ?? -1];
      if (!tone) faults.push(`the tone: the points of ${name} carry no ${hide.tone}.`);
      else if (tone.type !== 'SCALAR' || tone.componentType !== GLB.float || tone.normalized || tone.count !== points) faults.push(`the tone: ${hide.tone} of ${name} is not one float for each of its ${points} points.`);
      else {
        const values = rowsOf(json, bin, toneAt).map((row) => row[0]);
        if (!values.every((v) => Number.isFinite(v) && v > 0)) faults.push(`the tone: ${hide.tone} of ${name} holds a number that is not over nought.`);
        const [least, most] = [values.reduce((a, b) => Math.min(a, b), Infinity), values.reduce((a, b) => Math.max(a, b), -Infinity)];
        if (said && (Math.abs(least - said.toneFrom) > NEAR_M || Math.abs(most - said.toneTo) > NEAR_M)) faults.push(`the tone: ${hide.tone} of ${name} runs from ${least.toFixed(4)} to ${most.toFixed(4)}, its record says ${said.toneFrom} to ${said.toneTo}.`);
      }
      const masksAt = prim.attributes[hide.masks];
      const masks = json.accessors?.[masksAt ?? -1];
      if (!masks) { faults.push(`the masks: the points of ${name} carry no ${hide.masks}.`); continue; }
      const rows = sharesOf(json, bin, masksAt);
      if (masks.count !== points || rows.length !== points || !rows.every((row) => row.length >= 3)) { faults.push(`the masks: ${hide.masks} of ${name} is not three or four shares for each of its ${points} points.`); continue; }
      if (rows.some((row) => row[0] < -NEAR_MASK || row[0] > 1 + NEAR_MASK)) faults.push(`the masks: the moss of ${name} leaves nought to one.`);
      const mossy = rows.filter((row) => row[0] > NEAR_MASK).length;
      if (said && mossy > said.mossShare * points) faults.push(`the masks: ${hide.masks} of ${name} holds moss (its red is over nought) on ${mossy} of its ${points} points, more than the share its record says (${said.mossShare}): a creature's hide wears flecks of it, no coat.`);
      if (rows.some((row) => Math.abs(row[2] - 1) > NEAR_MASK)) faults.push(`the masks: ${hide.masks} of ${name} is not open everywhere (its blue is not one).`);
      if (rows.some((row) => row.length > 3 && Math.abs(row[3] - 1) > NEAR_MASK)) faults.push(`the masks: ${hide.masks} of ${name} holds a fourth number that is not one: the page would let the hide show through.`);
      if (rows.some((row) => row[1] < -NEAR_MASK || row[1] > 1 + NEAR_MASK)) faults.push(`the masks: the wet of ${name} leaves nought to one.`);
      const wettest = rows.reduce((a, row) => Math.max(a, row[1]), -Infinity);
      if (said && Math.abs(wettest - said.wetMost) > NEAR_MASK) faults.push(`the masks: the wet of ${name} reaches ${wettest.toFixed(4)}, its record says ${said.wetMost}.`);
    }
  }
  for (const row of hide.by) if (!seen.has(row.material)) faults.push(`the record: it names the hide of ${row.material}, which the file lacks.`);
  return faults;
}
