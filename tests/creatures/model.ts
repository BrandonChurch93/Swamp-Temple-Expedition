// A built model read as data (kit/06-ASSETS.md, Built assets: binary glTF): the checks a test runs on the file
// a bake script wrote, without a drawer. Nothing is drawn and nothing is opened as a picture.
import { createHash } from 'node:crypto';

/** The record a folder keeps of a built model: its file, the bytes the script wrote and the script. */
export interface ModelRecord {
  file: string;
  sha256: string;
  bytes: number;
  piece: string;
  /** The start of the name of a node that is a part of a leg: the legs stand out beyond the solid's width. */
  limb: string;
  /** Every node of the file: its name, the node it rides (null: a piece of the spine) and its pivot in the body's frame. */
  nodes: { name: string; rides: string | null; pivot: number[] }[];
  material: string;
  script: { branch: string; commit: string; path: string };
  command: string[];
}

/** What a model is held against: its unit, how many pieces it has, the solid it lies in and the size no shipped file passes. */
export interface ModelBar { unit: string; count: number; size: readonly [number, number, number]; maxMb: number; mainBranch: string }

interface Accessor { bufferView: number; byteOffset?: number; count: number; type: string; componentType: number; min?: number[]; max?: number[] }
interface Gltf {
  nodes?: { name?: string; mesh?: number; skin?: number; children?: number[]; translation?: number[]; rotation?: number[]; scale?: number[] }[];
  meshes?: { primitives: { attributes: Record<string, number>; material?: number }[] }[];
  materials?: { name?: string }[];
  skins?: unknown[];
  accessors?: Accessor[];
  bufferViews?: { byteOffset?: number; byteLength: number; byteStride?: number }[];
}

/** The four letters and the numbers of the binary glTF format itself (the Khronos glTF 2.0 text, Binary glTF layout): the format's, not the build's. */
const GLB = { magic: 0x46546c67, version: 2, head: 12, chunkHead: 8, json: 0x4e4f534a, bin: 0x004e4942, float: 5126 } as const;
/** The smallest length the checks tell apart, in metres, and the least a turn may differ from none: the tests' own. */
const NEAR_M = 1e-3;
const NEAR_TURN = 1e-6;
const MB = 1024 * 1024;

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
function rowsOf(json: Gltf, bin: Uint8Array, index: number): number[][] {
  const acc = json.accessors?.[index];
  const bv = acc ? json.bufferViews?.[acc.bufferView] : undefined;
  if (!acc || !bv || acc.componentType !== GLB.float) return [];
  const width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[acc.type] ?? 0;
  const stride = bv.byteStride ?? width * 4;
  const view = new DataView(bin.buffer, bin.byteOffset + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0));
  return Array.from({ length: acc.count }, (_, i) => Array.from({ length: width }, (_, c) => view.getFloat32(i * stride + c * 4, true)));
}

/**
 * What is wrong with a built body in parts, held against its record and its bar: an empty list where nothing is.
 * The file is the bytes its record names; it lies in its unit's folder and under the size of a shipped file; it holds
 * one node for each piece of the spine, by name, each on its pivot on the spine, and every other node its record
 * names (the lower jaw, the parts of the legs), each on the pivot the record keeps and riding a piece of the spine;
 * the nodes are a flat list without a skeleton; each node is one mesh of the one material, with normals and with
 * UVs inside the square; and the whole lies inside its solid and spans its length, but for the legs, which stand
 * out beyond its width.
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
  if ((json.skins ?? []).length > 0) faults.push('a skeleton: the body is parts on pivots and holds none.');
  const nodes = json.nodes ?? [];
  const [wide, tall, long] = bar.size;
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  const spine = Array.from({ length: bar.count }, (_, k) => `${record.piece}${k}`);
  const rows = [
    ...spine.map((name, k) => ({ label: `piece ${k}`, name, want: [0, 0, -long / 2 + ((k + 1 / 2) * long) / bar.count], limb: false })),
    ...record.nodes.filter((row) => !spine.includes(row.name)).map((row) => ({ label: `node ${row.name}`, name: row.name, want: row.pivot, limb: row.name.startsWith(record.limb) })),
  ];
  // The record's own table: the pieces of the spine ride nothing and stand on the spine; every other node rides one of them.
  spine.forEach((name, k) => {
    const row = record.nodes.find((r) => r.name === name);
    if (row && (row.rides !== null || row.pivot.some((v, i) => Math.abs(v - rows[k].want[i]) > NEAR_M))) faults.push(`the record: piece ${k} rides ${row.rides} at ${row.pivot.join(', ')}; a piece of the spine rides nothing and stands on the spine.`);
    if (!row) faults.push(`the record: it names no node ${name}.`);
  });
  for (const row of record.nodes) if (!spine.includes(row.name) && !spine.includes(row.rides ?? '')) faults.push(`the record: the node ${row.name} rides ${row.rides}, which is no piece of the spine.`);
  for (const { label, name, want, limb } of rows) {
    const k = label;
    const found = nodes.filter((node) => node.name === name);
    if (found.length !== 1) { faults.push(`${label}: ${found.length} nodes are named ${name}.`); continue; }
    const node = found[0];
    if ((node.children ?? []).length > 0) faults.push(`${label}: the node has children; the pieces are a flat list.`);
    const turn = node.rotation ?? [0, 0, 0, 1];
    if (Math.abs(Math.abs(turn[3]) - 1) > NEAR_TURN || (node.scale ?? [1, 1, 1]).some((s) => Math.abs(s - 1) > NEAR_TURN)) faults.push(`${k}: the node is turned or scaled in the file.`);
    const pivot = node.translation ?? [0, 0, 0];
    if (pivot.some((v, i) => Math.abs(v - want[i]) > NEAR_M)) faults.push(`${k}: its pivot is at ${pivot.map((v) => v.toFixed(3)).join(', ')}, its place by the spine and the record is ${want.map((v) => v.toFixed(3)).join(', ')}.`);
    const mesh = node.mesh === undefined ? undefined : json.meshes?.[node.mesh];
    if (!mesh) { faults.push(`${k}: the node holds no mesh.`); continue; }
    if (mesh.primitives.length !== 1) faults.push(`${k}: its mesh has ${mesh.primitives.length} materials; a material name a mesh.`);
    for (const prim of mesh.primitives) {
      const material = prim.material === undefined ? undefined : json.materials?.[prim.material]?.name;
      if (material !== record.material) faults.push(`${k}: its material is named ${material}, not ${record.material}.`);
      if (prim.attributes.NORMAL === undefined) faults.push(`${k}: no normals.`);
      const points = prim.attributes.POSITION === undefined ? [] : rowsOf(json, bin, prim.attributes.POSITION);
      if (points.length === 0) faults.push(`${k}: no points.`);
      for (const p of points) for (let i = limb ? 1 : 0; i < 3; i++) { low[i] = Math.min(low[i], p[i] + pivot[i]); high[i] = Math.max(high[i], p[i] + pivot[i]); }
      const uvs = prim.attributes.TEXCOORD_0 === undefined ? [] : rowsOf(json, bin, prim.attributes.TEXCOORD_0);
      if (uvs.length !== points.length || uvs.length === 0) { faults.push(`${k}: no UVs for its points: a skin cannot be put on.`); continue; }
      if (uvs.some((uv) => uv.some((v) => !(v >= -NEAR_M && v <= 1 + NEAR_M)))) faults.push(`${k}: a UV lies outside the square.`);
      const us = uvs.map((uv) => uv[0]);
      const vs = uvs.map((uv) => uv[1]);
      if (!(Math.max(...us) - Math.min(...us) > NEAR_M) || !(Math.max(...vs) - Math.min(...vs) > NEAR_M)) faults.push(`${k}: its UVs lie on one point or one line.`);
    }
  }
  const named = nodes.filter((node) => node.mesh !== undefined).length;
  if (named !== rows.length) faults.push(`the nodes: ${named} nodes of the file hold a mesh, the body has ${bar.count} pieces of the spine and its record ${rows.length - bar.count} more.`);
  if (high[0] !== -Infinity) {
    const half = [wide / 2, tall / 2, long / 2];
    for (let i = 0; i < 3; i++) if (low[i] < -half[i] - NEAR_M || high[i] > half[i] + NEAR_M) faults.push(`the solid: the body runs from ${low[i].toFixed(3)} to ${high[i].toFixed(3)} m on axis ${i}, the solid of world/layout.json from ${(-half[i]).toFixed(3)} to ${half[i].toFixed(3)}.`);
    if (Math.abs(high[2] - low[2] - long) > NEAR_M) faults.push(`the length: the body is ${(high[2] - low[2]).toFixed(3)} m long, the solid ${long} m.`);
  }
  return faults;
}
