// What the sample head's tests look for (head.test.ts): each function reads one thing and gives the list
// of what is wrong with it, empty when nothing is. Pure: it reads bytes and tables handed to it, no file.
import type { BuiltModel } from '../../../core/draw.ts';
import type { LayoutArea, LayoutSolid } from '../../../walk/sources.ts';

export interface Glb { json: GltfJson; bin: Uint8Array }
interface Accessor { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string; normalized?: boolean; min?: number[]; max?: number[] }
interface Primitive { attributes: Record<string, number>; indices?: number; material?: number }
export interface GltfJson {
  asset: { version: string };
  extensionsUsed?: string[];
  extensionsRequired?: string[];
  materials?: { name?: string; normalTexture?: { index: number }; doubleSided?: boolean }[];
  meshes?: { name?: string; primitives: Primitive[] }[];
  accessors?: Accessor[];
  bufferViews?: { buffer: number; byteOffset?: number; byteLength: number; byteStride?: number }[];
  images?: { mimeType?: string; uri?: string; bufferView?: number }[];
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
export const FLOAT = 5126;
export const USHORT = 5123;
const UBYTE = 5121;
const UINT = 5125;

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

/**
 * The width and height, in pixels, of each map that lies inside the file, read from the map's own first
 * bytes (WebP of each of its three kinds, or PNG); null where a map is of another kind or lies outside.
 */
export function mapSidesOf(glb: Glb): ([number, number] | null)[] {
  return (glb.json.images ?? []).map((image) => {
    const bv = image.bufferView === undefined ? undefined : glb.json.bufferViews?.[image.bufferView];
    if (!bv) return null;
    const at = glb.bin.byteOffset + (bv.byteOffset ?? 0);
    if (bv.byteLength < 30 || (bv.byteOffset ?? 0) + 30 > glb.bin.byteLength) return null;
    const view = new DataView(glb.bin.buffer, at, 30);
    const word = (from: number): string => String.fromCharCode(view.getUint8(from), view.getUint8(from + 1), view.getUint8(from + 2), view.getUint8(from + 3));
    if (word(0) === 'RIFF' && word(8) === 'WEBP') {
      const kind = word(12);
      if (kind === 'VP8 ') return [view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff];
      if (kind === 'VP8L') {
        const bits = view.getUint32(21, true);
        return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
      }
      if (kind === 'VP8X') {
        const three = (from: number): number => view.getUint8(from) + view.getUint8(from + 1) * 256 + view.getUint8(from + 2) * 65536;
        return [three(24) + 1, three(27) + 1];
      }
      return null;
    }
    if (view.getUint32(0) === 0x89504e47 && word(12) === 'IHDR') return [view.getUint32(16), view.getUint32(20)];
    return null;
  });
}

/** The corners of the triangles of a mesh: the whole numbers of its index accessor, as they stand. */
export function cornersOf(glb: Glb, index: number): number[] {
  const a = glb.json.accessors?.[index];
  const bv = a && glb.json.bufferViews?.[a.bufferView];
  if (!a || !bv) throw new Error(`the .glb has no accessor ${index}.`);
  const size = a.componentType === UINT ? 4 : a.componentType === USHORT ? 2 : a.componentType === UBYTE ? 1 : 0;
  if (!size) throw new Error(`accessor ${index} is of a kind this check does not read.`);
  const view = new DataView(glb.bin.buffer, glb.bin.byteOffset, glb.bin.byteLength);
  const start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const corners: number[] = [];
  for (let i = 0; i < a.count; i += 1) {
    const p = start + i * size;
    corners.push(size === 4 ? view.getUint32(p, true) : size === 2 ? view.getUint16(p, true) : view.getUint8(p));
  }
  return corners;
}

export interface ModelRecord {
  file: string; bytes: number; sha256: string; layoutSolid: string;
  meshes: { material: string; triangles: number; points: number }[];
  /** Where each clump of ferns roots on the skin, in the sculpt's own axes (x right, y back, z up), metres. */
  plantFeet?: number[][];
  /** The side of the maps inside the file, in pixels, as the bake recorded it. */
  mapSize?: number;
}
export interface ModelLimits {
  /** `repo.hostedFileMaxMb` of the config. */
  hostedFileMaxMb: number;
  /** How far the stone may stand out of the layout's box, in metres (head.json, `fitToleranceM`). */
  fitToleranceM: number;
  /** How far the stone may end short of a face of the layout's box, in metres (head.json, `fillToleranceM`). */
  fillToleranceM: number;
  /** How far the trunk and the roots may reach past the layout's box: sideways, below its foot and over its top, in metres (head.json, `rootsReachM`). */
  rootsReachM: number[];
  /** The ground the walker walks in the head's area, as plans in the world (`walkedGround`): no root may stand over it. */
  walked: PlanBox[];
  /** The material names of the data file: the stone, the roots, the ferns. */
  materials: { stone: string; roots: string; plant: string };
  /** How far a clump of ferns may begin from its foot, and how far its foot may lie from the nearest point of the skin, in metres (head.json, `fernFootReachM`). */
  plantFootM: [number, number];
  /** The share of their area by which the leaves' faces and backs may fail to cancel (head.json, `fernLeanMost`). */
  plantLeanMost: number;
  /** The heights of the nose on the stone, as parts of its height: its underside and the brow's edge. */
  noseBetween: [number, number];
  /** A triangle whose area is under the square of this length, in metres, has no area (head.json, `meshNoAreaM`). */
  noAreaM: number;
  /**
   * A head that bears a flat disc wider and taller than its box (head.json, `variantDiscCarve`; the lead's note
   * n3043, ask 2): from `fromM` over its foot upward the stone may pass the layout's box sideways by `sideM`
   * (across, and front to back) and above by `overM` more than `fitToleranceM`; under that height the plain
   * tolerance holds, and the nose is looked for there. The layout's box and its solid stay as they are.
   */
  discOver?: { fromM: number; sideM: [number, number]; overM: number };
  /** True for a fallen head without roots, for an upright head the data leaves bare, for a plinth and for a stone floor or wall: the file holds the stone alone, no roots and no ferns. */
  stoneAlone?: boolean;
  /** True for a fallen head in a net of roots: its file holds the stone and the roots, and no ferns. */
  noPlant?: boolean;
  /** True for a plinth: a block with no face, so no nose is looked for, and its skin faces away from its own middle. */
  noFace?: boolean;
  /** True for a stone floor or wall: a slab far longer than tall, so its skin is held to face away from the face of its own box that lies nearest, not from its middle. */
  slab?: boolean;
}

/** A plan in the world: from and to along x and along z, in metres. */
export interface PlanBox { name: string; x: [number, number]; z: [number, number] }

/**
 * The ground the walker walks in an area, from the layout alone: every solid a stretch of the area's path
 * runs over at the height of its top, as a plan widened by half the walker's body (walk.bodyWidthM).
 */
export function walkedGround(area: LayoutArea, bodyWidthM: number): PlanBox[] {
  const boxes: PlanBox[] = [];
  const near = 1e-6;
  for (const solid of area.solids) {
    const size = solid.size;
    if (!size || solid.moves) continue;
    const x: [number, number] = [solid.centre[0] - size[0] / 2, solid.centre[0] + size[0] / 2];
    const z: [number, number] = [solid.centre[2] - size[2] / 2, solid.centre[2] + size[2] / 2];
    const top = solid.centre[1] + size[1] / 2;
    let walked = false;
    for (let i = 0; i + 1 < area.path.length && !walked; i += 1) {
      const a = area.path[i].p;
      const b = area.path[i + 1].p;
      if (top < Math.min(a[1], b[1]) - near || top > Math.max(a[1], b[1]) + near) continue;
      // the stretch from a to b against the plan: the part of it that lies inside, if any
      let t0 = 0;
      let t1 = 1;
      for (const [from, to, lo, hi] of [[a[0], b[0], x[0], x[1]], [a[2], b[2], z[0], z[1]]]) {
        const d = to - from;
        if (Math.abs(d) < near) { if (from < lo || from > hi) t1 = -1; continue; }
        const u0 = (lo - from) / d;
        const u1 = (hi - from) / d;
        t0 = Math.max(t0, Math.min(u0, u1));
        t1 = Math.min(t1, Math.max(u0, u1));
      }
      walked = t0 <= t1;
    }
    if (walked) boxes.push({ name: solid.name, x: [x[0] - bodyWidthM / 2, x[1] + bodyWidthM / 2], z: [z[0] - bodyWidthM / 2, z[1] + bodyWidthM / 2] });
  }
  return boxes;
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
  // a view that reaches past the end of the file's data: nothing behind it can be read, so the check stops here and says so
  const past = (json.bufferViews ?? []).filter((v) => (v.byteOffset ?? 0) + v.byteLength > glb.bin.byteLength).length;
  if (past > 0) return [...faults, `${past} of the file's views reach past the end of its data: the file is cut short.`];
  for (const image of json.images ?? []) {
    if (image.uri !== undefined) faults.push('a map lies outside the file by a uri.');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(image.mimeType ?? '')) faults.push(`a map is of the kind ${image.mimeType}.`);
  }
  if (record.mapSize !== undefined) {
    for (const side of mapSidesOf(glb)) {
      if (side === null) faults.push('a map inside the file gives no size that this check reads.');
      else if (side[0] !== record.mapSize || side[1] !== record.mapSize) faults.push(`a map inside the file is ${side[0]} by ${side[1]} px, its record says ${record.mapSize} px a side.`);
    }
  }
  const size = solid.size ?? [0, 0, 0];
  const seen: string[] = [];
  const placed = new Map<string, number[][]>();
  for (const mesh of json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      const material = json.materials?.[prim.material ?? -1];
      const name = material?.name ?? '';
      seen.push(name);
      if (!NAME.test(name)) faults.push(`the material name "${name}" is not lower case with hyphens.`);
      const stone = name === limits.materials.stone;
      const plant = name === limits.materials.plant;
      const row = record.meshes.find((m) => m.material === name);
      if (!row) { faults.push(`the record has no mesh of the material "${name}".`); continue; }
      // the stone and the roots each carry a normal map baked to their own unwrap (the stone's marks, the roots' bark); the ferns carry none.
      // No mesh carries TANGENT since run head.v89: the page draws a normal sheet from the unwrap and the normal alone (the recipe has the pair of frames that proves it), and its bytes went to the stone
      const need = ['POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0'];
      const missing = need.filter((k) => prim.attributes[k] === undefined);
      if (missing.length > 0) { faults.push(`the mesh of "${name}" has no ${missing.join(', ')}.`); continue; }
      if (prim.attributes.TANGENT !== undefined) faults.push(`the mesh of "${name}" carries TANGENT: the page reads none, and the file holds none.`);
      if (!plant && material?.normalTexture === undefined) faults.push(`the mesh of "${name}" has no normal map bound in the file.`);
      const triangles = (json.accessors?.[prim.indices ?? -1]?.count ?? 0) / 3;
      if (triangles !== row.triangles) faults.push(`the mesh of "${name}" has ${triangles} triangles, its record ${row.triangles}.`);
      const pos = rowsOf(glb, prim.attributes.POSITION);
      const nor = rowsOf(glb, prim.attributes.NORMAL);
      const col = rowsOf(glb, prim.attributes.COLOR_0);
      // no triangle of no area: the thinning of a mesh can leave them (run head.v53 shipped 180 in the roots)
      const corners = cornersOf(glb, prim.indices ?? -1);
      placed.set(name, pos);
      let flat = 0;
      const lean = [0, 0, 0];
      let skin = 0;
      for (let i = 0; i + 2 < corners.length; i += 3) {
        const [a, b, c] = [pos[corners[i]], pos[corners[i + 1]], pos[corners[i + 2]]];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const area = 0.5 * Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
        if (!(area >= limits.noAreaM * limits.noAreaM)) flat += 1;
        lean[0] += (u[1] * v[2] - u[2] * v[1]) / 2;
        lean[1] += (u[2] * v[0] - u[0] * v[2]) / 2;
        lean[2] += (u[0] * v[1] - u[1] * v[0]) / 2;
        skin += area;
      }
      if (plant) {
        // a leaf is drawn from one side, so each has a back of its own: the file says one-sided, and the leaves' faces and backs cancel
        if (material?.doubleSided === true) faults.push(`the material "${name}" is two-sided in the file: a leaf and its back would be drawn twice from each side.`);
        if (Math.hypot(lean[0], lean[1], lean[2]) > limits.plantLeanMost * skin) faults.push(`not every leaf of "${name}" has a back: the faces lean ${(Math.hypot(lean[0], lean[1], lean[2]) / skin).toFixed(3)} of their area one way.`);
      }
      if (flat > 0) faults.push(`${flat} triangles of the mesh of "${name}" have no area.`);
      // the box: glTF's y is up, the foot at 0, the middle of the foot at the origin
      // the stone keeps to the box. The trunk and the roots may pass it (ruled Dec 3): they keep to their reach
      // and stay off the ground the walker walks
      const [side, below, over] = limits.rootsReachM;
      const out = limits.fitToleranceM;
      const lo = stone ? [-size[0] / 2 - out, -out, -size[2] / 2 - out] : [-size[0] / 2 - side, -below, -size[2] / 2 - side];
      const hi = stone ? [size[0] / 2 + out, size[1] + out, size[2] / 2 + out] : [size[0] / 2 + side, size[1] + over, size[2] / 2 + side];
      // a disc that stands over the box: its points, from its underside up, keep to a wider and taller box of
      // their own; every measure of the stone below is then taken under the disc
      const disc = stone ? limits.discOver : undefined;
      const under = disc ? pos.filter((p) => p[1] < disc.fromM) : pos;
      if (disc) {
        const wide = [size[0] / 2 + out + disc.sideM[0], size[1] + out + disc.overM, size[2] / 2 + out + disc.sideM[1]];
        const past = pos.filter((p) => p[1] >= disc.fromM && (Math.abs(p[0]) > wide[0] || p[1] > wide[1] || Math.abs(p[2]) > wide[2])).length;
        if (past > 0) faults.push(`${past} points of the disc of "${name}" stand out of the reach the data gives the disc over the layout's box.`);
        if (under.length === 0) faults.push(`the stone of "${name}" has no point under its disc.`);
        hi[1] = disc.fromM + out; // the stone under the disc ends at the disc's underside
      }
      const min = [0, 1, 2].map((k) => under.reduce((m, p) => Math.min(m, p[k]), Infinity));
      const max = [0, 1, 2].map((k) => under.reduce((m, p) => Math.max(m, p[k]), -Infinity));
      if (!stone) {
        const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180;
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        for (const box of limits.walked) {
          const on = pos.filter((p) => {
            const wx = solid.centre[0] + c * p[0] + s * p[2];
            const wz = solid.centre[2] - s * p[0] + c * p[2];
            return wx > box.x[0] && wx < box.x[1] && wz > box.z[0] && wz < box.z[1];
          }).length;
          if (on > 0) faults.push(`${on} points of the mesh of "${name}" stand over the walker's path ("${box.name}").`);
        }
      }
      for (const k of [0, 1, 2]) {
        if (min[k] < lo[k] || max[k] > hi[k]) faults.push(`the mesh of "${name}" stands out of ${stone ? "the layout's box" : 'the reach of the roots and the ferns'} along ${'xyz'[k]}: ${min[k].toFixed(3)} to ${max[k].toFixed(3)} m.`);
        if (stone && (min[k] > lo[k] + out + limits.fillToleranceM || max[k] < hi[k] - out - limits.fillToleranceM)) faults.push(`the stone does not fill the layout's box along ${'xyz'[k]}: ${min[k].toFixed(3)} to ${max[k].toFixed(3)} m.`);
      }
      if (stone) {
        // its skin faces outward: a normal points away from the upright line through the middle
        let outward = 0;
        for (let i = 0; i < pos.length; i += 1) {
          if (limits.slab) {
            // a slab: the face of the box nearest the point says which way is out (a top's small slopes lean every way over a long floor)
            let best = Infinity; let dot = 0;
            for (const k of [0, 1, 2]) {
              if (pos[i][k] - lo[k] < best) { best = pos[i][k] - lo[k]; dot = -nor[i][k]; }
              if (hi[k] - pos[i][k] < best) { best = hi[k] - pos[i][k]; dot = nor[i][k]; }
            }
            if (dot > 0) outward += 1;
          } else if (pos[i][0] * nor[i][0] + pos[i][2] * nor[i][2] + (limits.noFace ? (pos[i][1] - size[1] / 2) * nor[i][1] : 0) > 0) outward += 1;
        }
        if (outward < 0.8 * pos.length) faults.push(`only ${outward} of ${pos.length} normals of the stone point outward.`);
        // glTF's +z is its front: the point furthest to +z is the nose, in the middle, between its underside and the brow
        const tip = (under.length > 0 ? under : pos).reduce((a, b) => (b[2] > a[2] ? b : a));
        const [n0, n1] = limits.noseBetween;
        if (!limits.noFace && (Math.abs(tip[0]) > size[0] / 4 || tip[1] < n0 * size[1] || tip[1] > n1 * size[1])) faults.push('the point of the stone furthest to +z is not the nose: +z is not the face.');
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
  for (const want of [limits.materials.stone, ...(limits.stoneAlone ? [] : limits.noPlant ? [limits.materials.roots] : [limits.materials.roots, limits.materials.plant])]) if (!seen.includes(want)) faults.push(`the file has no mesh of the material "${want}".`);
  if (limits.stoneAlone) for (const name of seen) if (name !== limits.materials.stone) faults.push(`the file has a mesh of the material "${name}": it holds the stone alone.`);
  if (limits.noPlant && !limits.stoneAlone && seen.includes(limits.materials.plant)) faults.push(`the file of a fallen head in roots has a mesh of the material "${limits.materials.plant}": it holds the stone and the roots, no fern.`);
  // a fern grows out of the head: each clump begins at its foot, and its foot lies on the stone or on a root
  const leaves = placed.get(limits.materials.plant);
  if (leaves) {
    const feet = record.plantFeet ?? [];
    if (feet.length === 0) faults.push('the record names no foot of a fern.');
    const [reach, onSkin] = limits.plantFootM;
    const near = (points: number[][], p: number[]): number => points.reduce((m, q) => Math.min(m, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])), Infinity);
    const body = [...(placed.get(limits.materials.stone) ?? []), ...(placed.get(limits.materials.roots) ?? [])];
    feet.forEach((foot, i) => {
      const p = [foot[0], foot[2], -foot[1]]; // the sculpt's z is the file's y, its y the file's -z
      const begins = near(leaves, p);
      if (!(begins <= reach)) faults.push(`fern ${i} begins ${begins.toFixed(3)} m from its foot.`);
      const lies = near(body, p);
      if (!(lies <= onSkin)) faults.push(`the foot of fern ${i} lies ${lies.toFixed(3)} m from the skin: it grows from the air.`);
    });
  }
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

/** One record of the table of the made models: the file made for one tier. */
export interface TierRecord extends ModelRecord { tier: string; mapSize: number }

/**
 * What is wrong with the table of the made models against the config: a record for every tier under the
 * tier's own name, each for the layout's thing the config names, no two for one file; the heaviest tier's
 * file the one the config names; a lighter tier's model no heavier than the config's count for it and
 * lighter than the heaviest; and the side of each tier's maps the config's.
 */
export function tierFaults(
  table: { tiers: Record<string, TierRecord | undefined> },
  keys: { solid: string; file: string; triangles: Record<string, number>; mapSide: Record<string, number> },
  tiers: readonly string[],
  full: string,
  /** The split of a lighter tier is its own: of the config's triangles for the tier, less its ferns, its roots hold at least `leastShare` (head.json, `lighterRootShare`). */
  split?: { roots: string; plant: string; leastShare: number },
): string[] {
  const faults: string[] = [];
  const count = (r: TierRecord): number => r.meshes.reduce((sum, m) => sum + m.triangles, 0);
  const of = (r: TierRecord, material: string): number => r.meshes.filter((m) => m.material === material).reduce((sum, m) => sum + m.triangles, 0);
  const files = new Set<string>();
  for (const tier of tiers) {
    const r = table.tiers[tier];
    if (!r) { faults.push(`the table has no record for the tier "${tier}".`); continue; }
    if (r.tier !== tier) faults.push(`the record under "${tier}" says it is of the tier "${r.tier}".`);
    if (r.layoutSolid !== keys.solid) faults.push(`the record of "${tier}" is not for the thing of the layout the config names.`);
    if (files.has(r.file)) faults.push(`two tiers name the file ${r.file}.`);
    files.add(r.file);
    if (r.mapSize !== keys.mapSide[tier]) faults.push(`the maps of "${tier}" are ${r.mapSize} px a side, the config has ${keys.mapSide[tier]}.`);
    if (tier === full) {
      if (r.file !== keys.file) faults.push(`the file of "${tier}" is not the one the config names.`);
      continue;
    }
    const most = keys.triangles[tier];
    if (!(count(r) <= most)) faults.push(`the model of "${tier}" has ${count(r)} triangles, over the config's ${most}.`);
    const heaviest = table.tiers[full];
    if (heaviest && !(count(r) < count(heaviest))) faults.push(`the model of "${tier}" is no lighter than that of "${full}".`);
    if (split) {
      const least = Math.round((most - of(r, split.plant)) * split.leastShare);
      if (!(of(r, split.roots) >= least)) faults.push(`the roots of "${tier}" have ${of(r, split.roots)} triangles, under their share of the tier (${least}).`);
    }
  }
  for (const tier of Object.keys(table.tiers)) if (!tiers.includes(tier)) faults.push(`the table has a record for "${tier}", which is no tier of the config.`);
  return faults;
}

/**
 * What is wrong with the row that tells the page which way the wood runs (`row`, as the data file names it)
 * on the mesh of `material`: it is there, three floats a point, each of length 1 within `unitTolerance`,
 * and it lies in the skin: over the whole mesh the mean of |row · normal| is at most `offSkinMost`.
 */
export function grainFaults(bytes: Uint8Array, material: string, row: string, unitTolerance: number, offSkinMost: number): string[] {
  const glb = readGlb(bytes);
  const faults: string[] = [];
  let found = false;
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material) continue;
      found = true;
      const index = prim.attributes[row];
      const a = index === undefined ? undefined : glb.json.accessors?.[index];
      if (!a) { faults.push(`the mesh of "${material}" has no ${row}.`); continue; }
      if (a.type !== 'VEC3' || a.componentType !== FLOAT) { faults.push(`${row} of "${material}" is not three floats a point.`); continue; }
      const rows = rowsOf(glb, index as number);
      const normals = rowsOf(glb, prim.attributes.NORMAL);
      if (rows.length !== normals.length) { faults.push(`${row} of "${material}" has ${rows.length} rows for ${normals.length} points.`); continue; }
      let notUnit = 0;
      let off = 0;
      rows.forEach((r, i) => {
        if (!(Math.abs(Math.hypot(r[0], r[1], r[2]) - 1) <= unitTolerance)) notUnit += 1;
        off += Math.abs(r[0] * normals[i][0] + r[1] * normals[i][1] + r[2] * normals[i][2]);
      });
      if (notUnit > 0) faults.push(`${notUnit} of ${rows.length} rows of ${row} of "${material}" are not of length 1.`);
      const mean = rows.length ? off / rows.length : 1;
      if (!(mean <= offSkinMost)) faults.push(`${row} of "${material}" stands ${mean.toFixed(3)} out of the skin in the mean, over ${offSkinMost}.`);
    }
  }
  if (!found) faults.push(`the file has no mesh of the material "${material}".`);
  return faults;
}

/**
 * The maker's tone (take 37): one number a point under the name the data file gives (`row`, its `attributes.tone`),
 * which the look lays onto the colour of the mesh's own row before lichen, moss and wet. The roots of `S04` are
 * dark wood and its fallen heads dark and weathered, where the rows alone drew pale roots and pale dry blocks.
 * What is wrong with it on the mesh of `material` in one file. `want` is what the data has for that mesh: null,
 * or both numbers 1, where it names no tone, and then the mesh carries no such row; else the least and the most,
 * and then the mesh carries the row, one float a point, a number for every point, none outside the two within
 * `tolerance`, the darkest at the least and the palest at the most. A file with no mesh of the material is a
 * fault where `must` is set. Where `reach` is not set the two numbers are bounds alone: no point outside them, and
 * the darkest and the palest need not stand at them (take 38: bark of uneven tone, whose darkest and palest point
 * each bake finds by its own chance; `toneUnevenFaults` holds that it is uneven).
 */
export function toneFaults(bytes: Uint8Array, material: string, row: string, want: readonly number[] | null, tolerance: number, must = true, reach = true): string[] {
  if (want !== null && !(want.length === 2 && want.every((v) => Number.isFinite(v) && v > 0) && want[0] <= want[1])) {
    return [`the data's tone for "${material}", ${JSON.stringify(want)}, is not two numbers over 0, the lesser first.`];
  }
  const none = want === null || (want[0] === 1 && want[1] === 1);
  const glb = readGlb(bytes);
  const faults: string[] = [];
  let found = false;
  let [least, most, outside, points] = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 0, 0];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material) continue;
      found = true;
      const index = prim.attributes[row];
      if (none) {
        if (index !== undefined) faults.push(`the mesh of "${material}" carries ${row}, and the data names no tone for it.`);
        continue;
      }
      const a = index === undefined ? undefined : glb.json.accessors?.[index];
      if (!a) { faults.push(`the mesh of "${material}" has no ${row}: the page draws it in its row's own colour alone.`); continue; }
      if (a.type !== 'SCALAR' || a.componentType !== FLOAT) { faults.push(`${row} of "${material}" is not one float a point.`); continue; }
      const rows = rowsOf(glb, index as number);
      const count = glb.json.accessors?.[prim.attributes.POSITION]?.count ?? 0;
      if (rows.length !== count) { faults.push(`${row} of "${material}" has ${rows.length} numbers for ${count} points.`); continue; }
      for (const r of rows) {
        const v = r[0];
        if (!(v >= want![0] - tolerance && v <= want![1] + tolerance)) outside += 1;
        if (v < least) least = v;
        if (v > most) most = v;
        points += 1;
      }
    }
  }
  if (!found && must) faults.push(`the file has no mesh of the material "${material}".`);
  if (!none && points > 0) {
    if (outside > 0) faults.push(`${outside} of ${points} points of "${material}" bear a tone outside the data's ${want![0]} to ${want![1]}.`);
    else if (reach && (least > want![0] + tolerance || most < want![1] - tolerance)) faults.push(`the tones of "${material}" run from ${least.toFixed(4)} to ${most.toFixed(4)}: the data has them from ${want![0]} to ${want![1]}.`);
  }
  return faults;
}

/**
 * Bark of uneven tone (take 38; the roots of `S04` are dark brown and differ from root to root and along a root,
 * where one tone at every point read as painted tubes): what is wrong with the maker's tone on the mesh of
 * `material` in one file where the data asks for an uneven one. Some point stands darker than `base`, the tone
 * of the whole bark, and some point paler, and the darkest and the palest lie `spread` apart at least. A mesh
 * without the row is `toneFaults`' to tell; a file with no mesh of the material is a fault where `must` is set.
 */
export function toneUnevenFaults(bytes: Uint8Array, material: string, row: string, base: number, spread: number, must = true): string[] {
  const glb = readGlb(bytes);
  let found = false;
  let [least, most, points] = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 0];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material) continue;
      found = true;
      const index = prim.attributes[row];
      if (index === undefined) continue;
      for (const r of rowsOf(glb, index)) {
        if (r[0] < least) least = r[0];
        if (r[0] > most) most = r[0];
        points += 1;
      }
    }
  }
  if (!found) return must ? [`the file has no mesh of the material "${material}".`] : [];
  if (points === 0) return [];
  const faults: string[] = [];
  if (!(least < base && most > base)) faults.push(`the tones of "${material}" run from ${least.toFixed(4)} to ${most.toFixed(4)}: none darker, or none paler, than the whole bark's ${base}.`);
  if (!(most - least >= spread)) faults.push(`the tones of "${material}" run from ${least.toFixed(4)} to ${most.toFixed(4)}: bark of one tone, where the data asks for ${spread} between its darkest and its palest point at least.`);
  return faults;
}

/**
 * The bark's tone as its record says it (take 47): the bake writes into a head's record the least, the mean and the
 * greatest tone it laid on the bark of that file (`tone.rootsRun`), as it does for the stone. What is wrong between
 * one file and what its record says: `said` is three numbers that rise, and the mesh of `material` bears the row with
 * that least and that greatest within `tolerance` and that mean within `meanTolerance`. The mean is taken over the
 * places of the mesh, each once: a file holds a point of the bake several times where its sheet is cut, each with
 * the same place and the same tone. A head's bark of its own tone, feet darker than the rest, a bake laid under
 * another head's name: each moves the mean, which bounds alone cannot tell where the palest tone the data allows
 * is the row's own colour (take 46).
 */
export function toneSaidFaults(bytes: Uint8Array, material: string, row: string, said: unknown, tolerance: number, meanTolerance: number): string[] {
  if (!Array.isArray(said) || said.length !== 3 || !said.every((v) => typeof v === 'number' && Number.isFinite(v)) || !(said[0] <= said[1] && said[1] <= said[2])) {
    return [`the record names no least, mean and greatest tone of "${material}" that rise: ${JSON.stringify(said ?? null)}.`];
  }
  const glb = readGlb(bytes);
  const places = new Map<string, number>();
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material) continue;
      const index = prim.attributes[row];
      if (index === undefined) continue;
      const tones = rowsOf(glb, index);
      const at = rowsOf(glb, prim.attributes.POSITION);
      if (tones.length !== at.length) return [`${row} of "${material}" has ${tones.length} numbers for ${at.length} points.`];
      for (let i = 0; i < at.length; i += 1) places.set(`${at[i][0]} ${at[i][1]} ${at[i][2]}`, tones[i][0]);
    }
  }
  if (places.size === 0) return [`the file has no point of "${material}" that bears ${row}, and its record names the bark's tones.`];
  let [least, most, sum] = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 0];
  for (const v of places.values()) {
    if (v < least) least = v;
    if (v > most) most = v;
    sum += v;
  }
  const got = [least, sum / places.size, most];
  const names = ['least', 'mean', 'greatest'];
  return got.flatMap((v, i) => (Math.abs(v - (said[i] as number)) > (i === 1 ? meanTolerance : tolerance) ? [`the ${names[i]} tone of "${material}" is ${v.toFixed(4)} over ${places.size} places: the record says ${said[i]}.`] : []));
}

/** What a record says of the flakes of pale lichen its bake laid (take 45; the data's `lichenFlakes`). */
export type FlakesSaid = { found?: number[]; laid?: number[]; triangles?: number };

/**
 * The pale spots of a head as flakes (take 45): thin crusts of the stone's own mesh on the kept skin, each a fan of
 * triangles round a middle that bears the flake's whole tone and no moss and no wet. `S04`'s heads bear white lichen
 * in crisp flakes; a paler tone at the skin's own points drew angular shards on a coarse tier. What is wrong with
 * them in one file, beside what its record says: the record names how many the fine mesh bears (`found`: the large
 * ones, the small ones about them) and how many of each this tier laid (`laid`), none more than found and a large
 * one at least; and the mesh of `material` holds a point for the middle of each laid flake: one whose tone under
 * the name `row` is at least `least` (the tone of the darkest flake by the data) within `tolerance`, bare of moss
 * and dry. With `sliver`: none of the flakes' triangles, which the bake lays last on the mesh and the record
 * counts, is a sliver, three points nearly in one line: its least height (twice its area over its longest edge) is
 * `leastM` (the data's `lichenFlakeSliverM`) less `slackM` (what the file's shorter numbers may take) at least. The
 * first bake of take 45 left ten such in one file, one of them without area.
 */
export function flakeFaults(bytes: Uint8Array, material: string, row: string, said: FlakesSaid | undefined, least: number, tolerance: number, sliver?: { leastM: number; slackM: number }): string[] {
  const whole = (v: unknown): v is number[] => Array.isArray(v) && v.length === 2 && v.every((n) => Number.isInteger(n) && n >= 0);
  if (!said || !whole(said.found) || !whole(said.laid)) return ['the record names no flakes found and laid, the large ones and the small ones.'];
  const faults: string[] = [];
  if (said.laid.some((n, k) => n > said.found![k])) faults.push(`the record names ${JSON.stringify(said.laid)} flakes laid of ${JSON.stringify(said.found)} found.`);
  if (!(said.laid[0] > 0)) faults.push('the record names no large flake laid.');
  if (!(Number.isInteger(said.triangles) && (said.triangles as number) >= said.laid[0] + said.laid[1])) faults.push(`the record names ${said.triangles} triangles for its flakes: under one a flake.`);
  const glb = readGlb(bytes);
  let [middles, found] = [0, false];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material) continue;
      found = true;
      if (prim.attributes[row] === undefined || prim.attributes.COLOR_0 === undefined) { faults.push(`the mesh of "${material}" has no ${row} or no COLOR_0: no flake can be told on it.`); continue; }
      const tones = rowsOf(glb, prim.attributes[row]);
      const colours = rowsOf(glb, prim.attributes.COLOR_0);
      for (let k = 0; k < tones.length; k += 1) if (tones[k][0] >= least - tolerance && colours[k][0] <= tolerance && colours[k][1] <= tolerance) middles += 1;
      if (sliver && Number.isInteger(said.triangles)) {
        const pos = rowsOf(glb, prim.attributes.POSITION);
        const corners = cornersOf(glb, prim.indices ?? -1);
        let thin = 0;
        for (let i = Math.max(corners.length - 3 * (said.triangles as number), 0); i + 2 < corners.length; i += 3) {
          const [p, q, r] = [pos[corners[i]], pos[corners[i + 1]], pos[corners[i + 2]]];
          const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
          const v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
          const twice = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
          const longest = Math.max(Math.hypot(u[0], u[1], u[2]), Math.hypot(v[0], v[1], v[2]), Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]));
          if (!(twice >= (sliver.leastM - sliver.slackM) * longest)) thin += 1;
        }
        if (thin > 0) faults.push(`${thin} of the flakes' triangles on the mesh of "${material}" are slivers: under ${sliver.leastM} m high.`);
      }
    }
  }
  if (!found) faults.push(`the file has no mesh of the material "${material}".`);
  else if (middles < said.laid[0] + said.laid[1]) faults.push(`the mesh of "${material}" has ${middles} points of a flake's whole tone, bare of moss and dry: its record names ${said.laid[0] + said.laid[1]} flakes laid.`);
  return faults;
}

/**
 * The count of points a model file holds for the mesh of `material`, held under `under`: with fewer a triangle names its three points in two
 * bytes each, and the file says so (the data file's `stonePointsUnder`; the bake stops at that count).
 */
export function pointCountFaults(bytes: Uint8Array, material: string, under: number): string[] {
  const glb = readGlb(bytes);
  const faults: string[] = [];
  let points = 0;
  let found = false;
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material) continue;
      found = true;
      points += glb.json.accessors?.[prim.attributes.POSITION]?.count ?? 0;
      const list = prim.indices === undefined ? undefined : glb.json.accessors?.[prim.indices];
      if (!list) faults.push(`the mesh of "${material}" has no list of its triangles' points.`);
      else if (list.componentType !== USHORT) faults.push(`the mesh of "${material}" names its triangles' points in other than two bytes each.`);
    }
  }
  if (!found) faults.push(`no mesh of "${material}" in the file.`);
  if (points >= under) faults.push(`the mesh of "${material}" holds ${points} points in the file, not under ${under}.`);
  return faults;
}

export interface HeadData {
  numbers: Record<string, { v?: unknown; note?: string }>;
  sheet: Record<string, unknown>;
  measured: Record<string, { v?: number } | unknown>;
  /** The file of the heaviest tier's model, as the config names it (`units.<unit>.build.sampleHead.file`). */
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

/** What the bake recorded of thinning the triangles of the stone that no eye of the walker sees (the heaviest tier alone). */
export interface UnseenRecord {
  /** The sha256 of the table of the walk's ground that the bake read. */
  floorsSha256: string;
  eyePlaces: number; trianglesBefore: number; unseen: number;
  /** The unseen triangles that share a point with a seen one (the ring, kept as it is), and those inside it that hold a point that may move. */
  ringKept: number; thinnedFrom: number; gone: number;
  nearestEyePlaceM: number;
  /** Triangles in sight that the thinning moved, triangles of the ring that it moved, and triangles it brought into sight: the bake stops unless all are 0. */
  seenTrianglesMoved: number; ringTrianglesMoved: number; cameIntoSight: number;
}

/**
 * The walk's own ground as the bake reads it, as one line of text: the floors and the solids the walk makes of
 * the layout, the height of the walker's eyes and the width of his body. The copy that lies beside the data
 * file is this text; the bake names the copy it read by its sha256. Of a floor the text holds what tells where
 * his eyes can be: its id, its shape, whether he can fall onto it and the units in whose states it is no floor.
 * What the floor is made of (its ground kind, for the sound of his steps) moves no eye and is left out, so that
 * no bake runs again for it (the lead's note n2460, Dec 4, 2026).
 */
export function groundText(
  ground: { floors: readonly { id: string; shape: unknown; fall?: boolean; notIn?: readonly string[] }[]; solids: unknown },
  walk: { eyeHeightM: number; bodyWidthM: number },
): string {
  const floors = ground.floors.map((f) => ({ id: f.id, shape: f.shape, fall: f.fall, notIn: f.notIn }));
  return JSON.stringify({ eyeHeightM: walk.eyeHeightM, floors, solids: ground.solids, bodyWidthM: walk.bodyWidthM });
}

/**
 * What is wrong with the thinning of what no eye sees, as the table of the made models records it: the
 * heaviest tier alone was thinned so; the bake read the table of the walk's ground that lies beside the data
 * file (`committed`, with its sha256 `committedSha256`), and that table is what the walk makes of the layout
 * today (`today`); no triangle in sight moved, none of the ring round them moved and none came into sight;
 * what went lay inside the ring; and the stone of the file has the triangles that were left, with those of the
 * flakes of lichen where the record names any (take 45: the bake lays them on the kept skin after the thinning,
 * so that no flake is thinned away or cut by it).
 */
export function unseenFaults(
  table: { tiers: Record<string, (TierRecord & { unseen?: UnseenRecord; flakes?: FlakesSaid }) | undefined> },
  full: string, stone: string, committed: string, committedSha256: string, today: string,
): string[] {
  const faults: string[] = [];
  if (committed.trim() !== today) faults.push("the table of the walk's ground beside the data file is not what the walk makes of the layout today: the bake has to run again.");
  for (const [tier, r] of Object.entries(table.tiers)) {
    if (tier !== full && r?.unseen !== undefined) faults.push(`the tier "${tier}" was thinned by what no eye sees: the heaviest tier alone is.`);
  }
  const u = table.tiers[full]?.unseen;
  if (!u) { faults.push(`the record of "${full}" does not say what was thinned out of sight.`); return faults; }
  if (u.floorsSha256 !== committedSha256) faults.push("the bake read another table of the walk's ground than the one that lies beside the data file.");
  if (u.seenTrianglesMoved !== 0) faults.push(`the thinning moved ${u.seenTrianglesMoved} triangles that an eye sees.`);
  if (u.ringTrianglesMoved !== 0) faults.push(`the thinning moved ${u.ringTrianglesMoved} triangles of the ring round what is seen.`);
  if (u.cameIntoSight !== 0) faults.push(`the thinning brought ${u.cameIntoSight} new triangles into sight.`);
  if (!(u.eyePlaces > 0)) faults.push('the bake had no eye place.');
  if (!(u.gone > 0 && u.gone <= u.thinnedFrom && u.ringKept > 0 && u.thinnedFrom + u.ringKept <= u.unseen && u.unseen < u.trianglesBefore)) faults.push(`the counts do not hold: ${u.gone} went of ${u.thinnedFrom} thinned inside a ring of ${u.ringKept}, ${u.unseen} unseen of ${u.trianglesBefore}.`);
  if (!(u.nearestEyePlaceM > 0)) faults.push('the nearest eye place to a thinned triangle is not said.');
  const left = table.tiers[full]?.meshes.find((m) => m.material === stone)?.triangles;
  const flakes = table.tiers[full]?.flakes?.triangles;
  if (flakes !== undefined && !(Number.isInteger(flakes) && flakes >= 0)) faults.push(`the record names ${flakes} triangles for its flakes: no whole count.`);
  const laid = Number.isInteger(flakes) ? (flakes as number) : 0;
  if (left !== u.trianglesBefore - u.gone + laid) faults.push(`the stone has ${left} triangles, the thinning left ${u.trianglesBefore - u.gone}${laid > 0 ? ` and the flakes laid after it are ${laid}` : ''}.`);
  return faults;
}

/** What the bake recorded of the height sheet that lies beside a tier's file (`heightSheet` of the tier's record). */
export interface SheetRecord { file: string; material: string; sizePx: number; bytes: number; sha256: string; depthM: number; pitShadeUnder: number }

/**
 * What is wrong with the height sheets of the stone that lie beside the files. Every tier's record names one,
 * beside its model's file and under the model file's name with `ending` in place of the model's own ending, of
 * the stone's material, as many pixels a side as the tier's maps. The file is the one recorded (length and
 * sha256), no larger than the site may ship, and a PNG of one grey channel of 8 bits of that side. The table
 * names it under `mapsByFile`, by the model file's last name and the stone's material name, with its side and
 * its bytes, and names no sheet under `maps`: a sheet named there is drawn on the files of every tier, and
 * each tier has an unwrap of its own.
 */
export function sheetFaults(
  table: { maps?: unknown; mapsByFile?: unknown; tiers: Record<string, (TierRecord & { heightSheet?: SheetRecord }) | undefined> },
  tiers: readonly string[],
  stone: string,
  ending: string,
  hostedFileMaxMb: number,
  /** The bytes of a file of the repo by its path from the root, with their sha256, or null where none lies there. */
  read: (file: string) => { bytes: Uint8Array; sha256: string } | null,
  /** The files of the table's other heads, by their last names: their rows of `mapsByFile` are no fault here, each head's sheets being held on their own. */
  ofOtherHeads: readonly string[] = [],
): string[] {
  const faults: string[] = [];
  const last = (file: string): string => file.slice(file.lastIndexOf('/') + 1);
  const folder = (file: string): string => file.slice(0, file.lastIndexOf('/') + 1);
  const rows = (typeof table.mapsByFile === 'object' && table.mapsByFile !== null ? table.mapsByFile : {}) as Record<string, Record<string, { height?: unknown; sizePx?: unknown; bytes?: { height?: unknown }; reads?: unknown } | undefined> | undefined>;
  if (typeof table.maps !== 'object' || table.maps === null || Object.keys(table.maps).length > 0) faults.push('the table names a sheet under `maps`: it would be drawn on the files of every tier, and each has an unwrap of its own.');
  const named = new Set<string>();
  for (const tier of tiers) {
    const r = table.tiers[tier];
    if (!r) continue;
    const sheet = r.heightSheet;
    if (!sheet) { faults.push(`the record of "${tier}" names no height sheet.`); continue; }
    named.add(last(r.file));
    const stem = r.file.slice(0, r.file.lastIndexOf('.'));
    if (sheet.file !== stem + ending) faults.push(`the height sheet of "${tier}" is ${sheet.file}, not its model's name with ${ending}.`);
    if (folder(sheet.file) !== folder(r.file)) faults.push(`the height sheet of "${tier}" does not lie beside its model.`);
    if (sheet.material !== stone) faults.push(`the height sheet of "${tier}" is of "${sheet.material}", not of the stone.`);
    if (sheet.sizePx !== r.mapSize) faults.push(`the height sheet of "${tier}" is recorded ${sheet.sizePx} px a side, the tier's maps are ${r.mapSize}.`);
    if (!(sheet.depthM > 0)) faults.push(`the height sheet of "${tier}" records no depth for its 0.`);
    const got = read(sheet.file);
    if (!got) faults.push(`the height sheet of "${tier}" does not lie at ${sheet.file}.`);
    else {
      const b = got.bytes;
      if (b.length !== sheet.bytes) faults.push(`the height sheet of "${tier}" has ${b.length} bytes, its record ${sheet.bytes}.`);
      if (got.sha256 !== sheet.sha256) faults.push(`the height sheet of "${tier}" is not the file of its record (sha256).`);
      if (b.length > hostedFileMaxMb * 1024 * 1024) faults.push(`the height sheet of "${tier}" is over the size the site ships.`);
      const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
      const png = b.length > 26 && view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a && view.getUint32(12) === 0x49484452;
      if (!png) faults.push(`the height sheet of "${tier}" is no PNG.`);
      else {
        if (view.getUint32(16) !== sheet.sizePx || view.getUint32(20) !== sheet.sizePx) faults.push(`the height sheet of "${tier}" is ${view.getUint32(16)} by ${view.getUint32(20)} px, its record says ${sheet.sizePx} a side.`);
        if (view.getUint8(24) !== 8 || view.getUint8(25) !== 0) faults.push(`the height sheet of "${tier}" is not one grey channel of 8 bits.`);
      }
    }
    const row = rows[last(r.file)]?.[stone];
    if (!row) { faults.push(`the table names no height sheet for the stone of ${last(r.file)} under \`mapsByFile\`.`); continue; }
    if (row.height !== last(sheet.file)) faults.push(`the table names ${JSON.stringify(row.height)} as the height sheet of ${last(r.file)}, its record ${last(sheet.file)}.`);
    if (row.sizePx !== sheet.sizePx || row.bytes?.height !== sheet.bytes) faults.push(`the table's row for the height sheet of ${last(r.file)} has another side or other bytes than its record.`);
    if (typeof row.reads !== 'string' || row.reads.length === 0) faults.push(`the table's row for the height sheet of ${last(r.file)} does not say how it reads.`);
    for (const material of Object.keys(rows[last(r.file)] ?? {})) if (material !== stone) faults.push(`the table names sheets for "${material}" of ${last(r.file)}: the stone alone has one.`);
  }
  for (const file of Object.keys(rows)) if (!named.has(file) && !ofOtherHeads.includes(file)) faults.push(`the table names sheets for ${file}, which is no file of a tier.`);
  return faults;
}

/** A record of another head of the unit, with what variants.py drew for it as the bake wrote it down. */
export interface OtherRecord extends TierRecord {
  variant?: { head: string; seedAdd: number; lean: [number, number]; bandBreakAt: number; chipCount: number; flatDisc?: number; fringeRods?: number; bandBreakM?: number; bandBites?: number; carve?: string[]; bare?: boolean; roots?: { takenOut: number[]; turned: number }; rootsNotHeldOff?: { takenOut: number[]; turned: number } };
}

/**
 * What is wrong with the upright other heads that the data leaves bare (head.json, `variantBareEach`: a head that
 * the unit's picture has as plain stone bears no root and no fern). Nothing where every tier's record of a head
 * that is `bare` says so, says that each of the `rootCounts` roots of the data's two lists was taken out, and names
 * the one mesh of the `stone`; and the record of every other head does not say it and names more than the stone.
 */
export function bareFaults(table: Record<string, { tiers: Record<string, OtherRecord> }>, bare: (head: string) => boolean, stone: string, rootCounts: { roots: number; rootsNotHeldOff: number }): string[] {
  const faults: string[] = [];
  for (const [head, row] of Object.entries(table)) {
    for (const [tier, record] of Object.entries(row.tiers)) {
      const said = record.variant?.bare === true;
      const others = record.meshes.filter((m) => m.material !== stone).map((m) => m.material);
      if (bare(head)) {
        if (!said) faults.push(`"${head}" at ${tier}: the data leaves this head bare, its record does not say so.`);
        if (others.length > 0) faults.push(`"${head}" at ${tier}: the data leaves this head bare, its record names a mesh of "${others.join('", "')}".`);
        for (const list of ['roots', 'rootsNotHeldOff'] as const) {
          const out = record.variant?.[list]?.takenOut.length;
          if (out !== rootCounts[list]) faults.push(`"${head}" at ${tier}: a bare head has every root taken out, its record has ${String(out)} of the ${rootCounts[list]} of "${list}".`);
        }
      } else {
        if (said) faults.push(`"${head}" at ${tier}: the record says the head is bare, the data gives this head its roots.`);
        if (others.length === 0) faults.push(`"${head}" at ${tier}: the record names the stone alone, the data gives this head its roots.`);
      }
    }
  }
  return faults;
}

/**
 * What is wrong with the numbers a head is said to have in the place of the sample head's (head.json,
 * `variantDiscCarve`; the lead's note n3043 of Dec 5, 2026, ask 2). Nothing where every tier's record of a head that
 * `bears` the disc or the fringe names exactly the data's `names`, and the record of every other head names none.
 */
export function discCarveFaults(table: Record<string, { tiers: Record<string, OtherRecord> }>, names: readonly string[], bears: (head: string) => boolean): string[] {
  const faults: string[] = [];
  const want = [...names].sort().join(', ');
  for (const [head, row] of Object.entries(table)) {
    for (const [tier, record] of Object.entries(row.tiers)) {
      const said = record.variant?.carve;
      if (bears(head)) {
        if (said === undefined || [...said].sort().join(', ') !== want) faults.push(`"${head}" at ${tier}: the record names ${said === undefined ? 'no numbers' : `"${said.join(', ')}"`} of its own, the data "${want}".`);
      } else if (said !== undefined) faults.push(`"${head}" at ${tier}: the record names numbers of its own, the data gives this head none.`);
    }
  }
  return faults;
}

/**
 * The points of a file's stone that stand out of the layout's box of its solid by more than `outM`, in the world's
 * metres: where a disc or a rod passes the box (the box stays the layout's; the lead's note n3043, ask 2).
 */
export function stoneOutOfBox(bytes: Uint8Array, stone: string, solid: LayoutSolid, outM: number): number[][] {
  const glb = readGlb(bytes);
  const size = solid.size ?? [0, 0, 0];
  const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const foot = solid.centre[1] - size[1] / 2;
  const found: number[][] = [];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== stone) continue;
      for (const p of rowsOf(glb, prim.attributes.POSITION)) {
        if (Math.abs(p[0]) <= size[0] / 2 + outM && Math.abs(p[2]) <= size[2] / 2 + outM && p[1] <= size[1] + outM) continue;
        found.push([solid.centre[0] + c * p[0] + s * p[2], foot + p[1], solid.centre[2] - s * p[0] + c * p[2]]);
      }
    }
  }
  return found;
}

/**
 * How wide the stone of a head's file stands at a share of its box's height, as a share of the box's width: the
 * span across (the file's x) of the stone's points within `bandM` of that height. Null where the stone has no
 * point there.
 */
export function wideAt(bytes: Uint8Array, stone: string, solid: LayoutSolid, at: number, bandM: number): number | null {
  const glb = readGlb(bytes);
  const size = solid.size ?? [0, 0, 0];
  let low = Infinity;
  let high = -Infinity;
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== stone) continue;
      for (const point of rowsOf(glb, prim.attributes.POSITION)) {
        if (Math.abs(point[1] - at * size[1]) > bandM) continue;
        low = Math.min(low, point[0]);
        high = Math.max(high, point[0]);
      }
    }
  }
  return high < low ? null : (high - low) / size[0];
}

/**
 * How the nose of a head's stone stands, on the file's own points (take 33): how far its tip stands before the
 * cheeks beside it and how wide it is half way out (half its width), both in metres. The nose is looked for
 * between `between`, two shares of the stone's height (its underside and the brow's edge); `seen` is the data's
 * `noseSeen`, of which the third number is the share of the stone's width either side of the middle within which
 * the tip is looked for, and the fourth and fifth the shares of the width, from the middle, between which the
 * cheek is taken. Null where the stone has no point in one of those places.
 */
export function noseOf(bytes: Uint8Array, stone: string, between: readonly number[], seen: readonly number[]): { outM: number; halfWideM: number } | null {
  const glb = readGlb(bytes);
  const points: number[][] = [];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== stone) continue;
      for (const p of rowsOf(glb, prim.attributes.POSITION)) points.push(p);
    }
  }
  if (points.length === 0) return null;
  const lo = [0, 1].map((k) => points.reduce((a, p) => Math.min(a, p[k]), Infinity));
  const hi = [0, 1].map((k) => points.reduce((a, p) => Math.max(a, p[k]), -Infinity));
  const [wide, tall, middle] = [hi[0] - lo[0], hi[1] - lo[1], (lo[0] + hi[0]) / 2];
  const band = points.filter((p) => p[1] - lo[1] > between[0] * tall && p[1] - lo[1] < between[1] * tall);
  const off = (p: number[]): number => Math.abs(p[0] - middle);
  const front = (of: number[][]): number => of.reduce((a, p) => Math.max(a, p[2]), -Infinity);
  const tip = front(band.filter((p) => off(p) < seen[2] * wide));
  const cheek = front(band.filter((p) => off(p) > seen[3] * wide && off(p) < seen[4] * wide));
  if (!Number.isFinite(tip) || !Number.isFinite(cheek)) return null;
  const halfWay = band.filter((p) => off(p) < seen[4] * wide && p[2] > (tip + cheek) / 2);
  return { outM: tip - cheek, halfWideM: halfWay.reduce((a, p) => Math.max(a, off(p)), 0) };
}

/**
 * What is wrong with the nose of the sample head (take 33; the sheet `T-G` and `S04` have a nose that stands far
 * out with steep sides, where the head's was a low broad wedge). Nothing where the nose of the file `name` stands
 * at least `seen[0]` metres before the cheeks beside it and is at most `seen[1]` metres wide half way out (half
 * its width). `seen` is the data's `noseSeen`.
 */
export function noseFaults(name: string, nose: { outM: number; halfWideM: number } | null, seen: readonly number[]): string[] {
  if (seen.length < 5 || !seen.every((v) => Number.isFinite(v) && v > 0) || seen[3] >= seen[4]) return [`the data's noseSeen ${JSON.stringify(seen)} is not five numbers over 0, the fourth under the fifth.`];
  if (nose === null) return [`the stone of ${name} has no nose to measure: no point of it where the tip or the cheek is looked for.`];
  const faults: string[] = [];
  if (nose.outM < seen[0]) faults.push(`the nose of ${name} stands only ${nose.outM.toFixed(3)} m before the cheeks beside it, where the data asks for ${seen[0]} m at least.`);
  if (nose.halfWideM > seen[1]) faults.push(`the nose of ${name} is ${nose.halfWideM.toFixed(3)} m wide half way out (half its width), where the data allows ${seen[1]} m at most.`);
  return faults;
}

/**
 * What is wrong with a head's headdress (the lead's note n2610 of Dec 4, 2026, point 5: the near right head's
 * flat disc). Nothing where a head whose record says it bears a flat disc stands at least `seen[1]` of its box's
 * width across at `seen[0]` of its height (the disc's rim), and a head without stands narrower there (its crown
 * closes to a dome). `seen[2]` is how far above and below that height the stone's points are taken, in metres.
 */
export function discFaults(bytes: Uint8Array, stone: string, solid: LayoutSolid, disc: boolean, seen: readonly number[]): string[] {
  let wide: number | null;
  try { wide = wideAt(bytes, stone, solid, seen[0], seen[2]); } catch (e) { return [(e as Error).message]; }
  if (wide === null) return ['the stone has no point at the height where a flat disc is looked for.'];
  if (disc && wide < seen[1]) return [`the head is said to bear a flat disc, and its stone is ${wide.toFixed(3)} of its box across near its top: no disc stands there.`];
  if (!disc && wide >= seen[1]) return [`the head is said to bear no flat disc, and its stone is ${wide.toFixed(3)} of its box across near its top.`];
  return [];
}

/**
 * A fallen head that lies in roots keeps the data's share of them, each thicker by the data's number
 * (head.json, `fallenRootKeepThick`; take 19): every tier's record of such a head says both as variants.py handed
 * them to its bake, and has roots taken out; the record of a head without roots says neither. Nothing where it holds.
 */
export function fallenRootFaults(table: Record<string, { tiers: Record<string, FallenRecord> }>, inRoots: (name: string) => boolean, keepThick: readonly number[]): string[] {
  const faults: string[] = [];
  for (const [name, entry] of Object.entries(table)) {
    for (const [tier, record] of Object.entries(entry.tiers)) {
      const v = record?.variant;
      if (!inRoots(name)) {
        if (v?.rootKeep !== undefined || v?.rootThick !== undefined) faults.push(`${name}, ${tier}: a head without roots says how many roots it keeps`);
        continue;
      }
      if (v?.rootKeep !== keepThick[0]) faults.push(`${name}, ${tier}: keeps ${String(v?.rootKeep)} of its roots, the data has ${keepThick[0]}`);
      if (v?.rootThick !== keepThick[1]) faults.push(`${name}, ${tier}: its roots are thicker by ${String(v?.rootThick)}, the data has ${keepThick[1]}`);
      if (!(v?.roots && v.roots.takenOut.length > 0)) faults.push(`${name}, ${tier}: no root is taken out of its net`);
    }
  }
  return faults;
}

/**
 * The roots of a fallen head that lies in roots, as the data has them since take 26: damp as its stone is
 * (`fallenRootWet`, the record's `roots.wet`: the green of the roots' point colour), shaded from as far off
 * the stone as the data names for it (`fallenRootHollowReachM`, the record's `roots.hollowReachM`), with the
 * roots of its own that the data lays at the end of each list (`fallenRootsOwn`, the record's
 * `variant.rootsOwn`: how many a list), and with none of those over an eye, the nose or the mouth: a line
 * the record has over one of `heights` is no root of its own, which is one laid after the roots the data's
 * list holds for every head (`lengths`: how many each list holds; a line is named by its list's place, its
 * root's place in the list, and its forks). A head without roots says none of it. Nothing where it holds.
 */
export function fallenRootDampFaults(table: Record<string, { tiers: Record<string, FallenRecord> }>, inRoots: (name: string) => boolean, wet: number, reachM: number, own: Record<string, unknown[]>, heights: readonly string[], lengths: Record<string, number>): string[] {
  const faults: string[] = [];
  if (!(wet >= 0 && wet <= 1)) faults.push(`the data's share of wet on a fallen head's roots, ${String(wet)}, is not from 0 to 1`);
  if (!(reachM > 0)) faults.push(`the data's reach of the shade under a fallen head's root, ${String(reachM)} m, is not over 0`);
  for (const [name, entry] of Object.entries(table)) {
    for (const [tier, record] of Object.entries(entry.tiers)) {
      const said = record?.roots;
      const ownSaid = record?.variant?.rootsOwn;
      if (!inRoots(name)) {
        if (said?.wet !== undefined || ownSaid !== undefined) faults.push(`${name}, ${tier}: a head without roots says how damp its roots are or names roots of its own`);
        continue;
      }
      if (said?.wet !== wet) faults.push(`${name}, ${tier}: its roots are damp by ${String(said?.wet)}, the data has ${String(wet)}`);
      if (said?.hollowReachM !== reachM) faults.push(`${name}, ${tier}: its roots count as open from ${String(said?.hollowReachM)} m off the stone, the data has ${String(reachM)} m`);
      for (const [key, rows] of Object.entries(own)) {
        if (ownSaid?.[key] !== rows.length) faults.push(`${name}, ${tier}: ${String(ownSaid?.[key])} roots of its own in the list "${key}", the data has ${rows.length}`);
      }
      for (const key of Object.keys(ownSaid ?? {})) {
        if (!(key in own)) faults.push(`${name}, ${tier}: roots of its own in the list "${key}", which the data does not name`);
      }
      for (const height of heights) {
        const found = said?.over?.[height];
        if (found === undefined) {
          faults.push(`${name}, ${tier}: the record does not say which roots lie over the height "${height}"`);
          continue;
        }
        for (const one of found) {
          const place = Number(one.line.split('/')[1]);
          if (!(place < lengths[one.list])) faults.push(`${name}, ${tier}: the root ${one.line} of the list "${one.list}", one of the head's own, lies over the height "${height}", ${String(one.at)} m from the middle; the face is left free`);
        }
      }
    }
  }
  return faults;
}

/**
 * How wet the points of one material of a `.glb` are: the green of their point colour, as the mean over the
 * points, the least, the most, and how many points there are. Nothing of a material the file does not hold
 * (0 points).
 */
export function wetOf(bytes: Uint8Array, material: string): { mean: number; least: number; most: number; points: number } {
  const glb = readGlb(bytes);
  let sum = 0;
  let least = 1;
  let most = 0;
  let points = 0;
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material) continue;
      if (prim.attributes.COLOR_0 === undefined) throw new Error(`the material "${material}" of the .glb has no COLOR_0.`);
      for (const colour of rowsOf(glb, prim.attributes.COLOR_0)) {
        sum += colour[1];
        least = Math.min(least, colour[1]);
        most = Math.max(most, colour[1]);
        points += 1;
      }
    }
  }
  return { mean: points > 0 ? sum / points : 0, least: points > 0 ? least : 0, most, points };
}

/** What a bake says of the roots it laid: how many lines, how each was eased, and which roots were laid thicker. */
/** One line of roots that a bake found lying over an eye, the nose or the mouth: its name, the data's list it comes from, where it crosses that height (metres from the head's middle). */
export interface RootOver { line: string; list: string; at: number }
export interface RootsSaid { lines: number; ease: number[]; thickFrom: number[]; openLead?: number; bridgeM?: number; hollowReachM?: number; flare?: number[]; flat?: number[]; ridges?: number[]; lump?: number; bark?: number[]; wet?: number; over?: Record<string, RootOver[]>; foot?: RootFootSaid }
/** The eye as a bake carved it (take 35): the hollow's depth under the brow's edge, the almonds of the lids and of the ball, the cut line round the lids and the deep inner corner, each as the data had it for that head. */
export interface EyeSaid { socketDepthM: number; lidOuterM: number[]; lidInnerM: number[]; lidLine: number[]; cornerPit: number[] }

/**
 * How the feet of an upright head's roots were laid, as its bake says it (take 48): the data's `rootFoot` (`at`) and
 * `rootGroundTaperM` as the bake had them, how many lines ran on over the platform before they went into it, and the
 * longest such run in metres, as the bake measured them along each line.
 */
export interface RootFootSaid { at: number[]; groundTaperM: number; onPlatform: number; runMostM: number; upright?: number | null; diveKeep?: number | null }

/**
 * Where the roots' feet end, as the records say it (take 48; the deputy's picture note of 6:18 AM MT, Dec 8, 2026, on
 * take 46 beside `S04`: the feet ran over the plinth's edge and down onto the sunlit paving and ended like long toes;
 * they are to be shorter, thinner and darker and to end in the joints, not on the open paving). What is wrong.
 * Nothing where: the data's `rootFoot` begins with a run of 0 m or more and a share of the root's thickness over 0
 * and up to 1, `rootGroundTaperM` and `rootStepM` are over 0; and every record that says how its roots were laid says
 * its feet: laid by the data's `rootFoot` and thinned over the data's `rootGroundTaperM`, a whole count of lines that
 * ran on over the platform, no more than the record's lines, and a longest run that ends where the data ends it,
 * one step of a line at most beyond. A record without roots says nothing and is left alone (a head that bears none).
 */
export function rootEndFaults(records: Record<string, { roots?: RootsSaid }>, at: readonly number[], groundTaperM: number, stepM: number): string[] {
  const faults: string[] = [];
  if (!(at.length >= 2 && at.every((v) => Number.isFinite(v)) && at[0] >= 0 && at[1] > 0 && at[1] <= 1)) faults.push(`the data's foot of a root, [${at.join(', ')}], does not begin with a run of 0 m or more and a share of the root's thickness over 0 and up to 1`);
  if (!(groundTaperM > 0)) faults.push(`the data thins a root to its end over ${String(groundTaperM)} m: no length over 0`);
  if (!(stepM > 0)) faults.push(`the data's step of a root's line, ${String(stepM)} m, is not over 0`);
  if (faults.length > 0) return faults;
  for (const [name, r] of Object.entries(records)) {
    if (!r.roots) continue;
    const said = r.roots.foot;
    if (said === undefined) { faults.push(`"${name}": the record does not say how its roots' feet were laid`); continue; }
    if (!(Array.isArray(said.at) && said.at.length === at.length && said.at.every((v, i) => v === at[i]))) faults.push(`"${name}": its roots' feet were laid by [${String(said.at)}], the data has [${at.join(', ')}]`);
    if (said.groundTaperM !== groundTaperM) faults.push(`"${name}": its roots thin to their ends over ${String(said.groundTaperM)} m, the data has ${String(groundTaperM)} m`);
    if (!(Number.isInteger(said.onPlatform) && said.onPlatform >= 0 && said.onPlatform <= r.roots.lines)) faults.push(`"${name}": ${String(said.onPlatform)} of its ${String(r.roots.lines)} lines of roots ran on over the platform: no whole count from 0 to its lines`);
    if (!(Number.isFinite(said.runMostM) && said.runMostM >= 0 && said.runMostM <= at[0] + stepM)) faults.push(`"${name}": a root's foot ran on ${String(said.runMostM)} m over the platform before it went in: the data ends it after ${String(at[0])} m, one step of ${String(stepM)} m at most beyond`);
    else if ((said.onPlatform === 0) !== (said.runMostM === 0)) faults.push(`"${name}": ${String(said.onPlatform)} lines ran on over the platform and the longest run is ${String(said.runMostM)} m: the two do not go together`);
  }
  return faults;
}

/**
 * How a root goes down a plinth's upright side, as the records say it (take 49; scratch trials T2 and T3 of Dec 8,
 * 2026, by the bake's own lines: the sample head's old main root crossed the near left plinth's front 0.33 m
 * sideways on 0.64 m of fall and read from the camera of `S04` as a thin stick leaning on the plinth; straight
 * down it reads as a cord that clings, as the picture's do). What is wrong. Nothing where: the data's
 * `rootFootUpright` (the share of the foot's swing aside that a root of the sample head keeps on an upright side)
 * and the share kept for the other heads are from 0 to 1; every record of the sample head that says its roots'
 * feet says the data's share; and every such record of an other head says the share kept for it, where a record
 * that names none was baked before the number stood and kept the whole swing (1). A record without roots says
 * nothing and is left alone.
 */
export function rootUprightFaults(sample: Record<string, { roots?: RootsSaid }>, others: Record<string, { roots?: RootsSaid }>, upright: number, keptUpright: number): string[] {
  const faults: string[] = [];
  if (!(Number.isFinite(upright) && upright >= 0 && upright <= 1)) faults.push(`the data keeps ${String(upright)} of a foot's swing on a plinth's upright side: no share from 0 to 1`);
  if (!(Number.isFinite(keptUpright) && keptUpright >= 0 && keptUpright <= 1)) faults.push(`the data keeps ${String(keptUpright)} of a foot's swing on a plinth's upright side for the other heads: no share from 0 to 1`);
  if (faults.length > 0) return faults;
  for (const [records, want, whose] of [[sample, upright, 'the sample head'], [others, keptUpright, 'an other head']] as const) {
    for (const [name, r] of Object.entries(records)) {
      if (!r.roots?.foot) continue;
      const said = r.roots.foot.upright ?? 1;
      if (said !== want) faults.push(`"${name}": its roots kept ${String(said)} of the foot's swing on the plinth's upright sides, the data has ${String(want)} for ${whose}`);
    }
  }
  return faults;
}

/**
 * How a root's end goes into the stone, as the records say it (take 50; scratch trials V1 and V2 of Dec 8, 2026,
 * by the bake's own lines: a thick root of the sample head went under the near left plinth's top 0.042 m thick and
 * ended 0.041 m thick, a blunt stub in the sun on the plinth's edge from the camera of `S04`; thinned over its
 * dive it ends as a point). What is wrong. Nothing where: the data's `rootDiveKeep` (the share of its thickness
 * a root of the sample head keeps at the end of its dive) and the share kept for the other heads are over 0 and
 * at most 1; every record of the sample head that says its roots' feet says the data's share; and every such
 * record of an other head says the share kept for it, where a record that names none was baked before the
 * number stood and kept the whole thickness (1). A record without roots says nothing and is left alone.
 */
export function rootDiveKeepFaults(sample: Record<string, { roots?: RootsSaid }>, others: Record<string, { roots?: RootsSaid }>, keep: number, keptKeep: number): string[] {
  const faults: string[] = [];
  if (!(Number.isFinite(keep) && keep > 0 && keep <= 1)) faults.push(`the data keeps ${String(keep)} of a root's thickness at the end of its dive: no share over 0 and up to 1`);
  if (!(Number.isFinite(keptKeep) && keptKeep > 0 && keptKeep <= 1)) faults.push(`the data keeps ${String(keptKeep)} of a root's thickness at the end of its dive for the other heads: no share over 0 and up to 1`);
  if (faults.length > 0) return faults;
  for (const [records, want, whose] of [[sample, keep, 'the sample head'], [others, keptKeep, 'an other head']] as const) {
    for (const [name, r] of Object.entries(records)) {
      if (!r.roots?.foot) continue;
      const said = r.roots.foot.diveKeep ?? 1;
      if (said !== want) faults.push(`"${name}": its roots kept ${String(said)} of their thickness at the end of the dive, the data has ${String(want)} for ${whose}`);
    }
  }
  return faults;
}

/**
 * No foot on the open paving (take 48), held on the file itself. An upright head's file has its foot at 0 and the
 * middle of its foot at the origin; under it stands its plinth, `half` wide and deep from its middle, and under the
 * plinth the platform. What is wrong: the mesh of `material` (the roots) is missing; no point of it stands under the
 * head's foot where `must` is set (no root comes down the plinth); or a point under the head's foot stands further
 * out of the plinth's box sideways than `reachM`, the room the data gives a root that lies on the plinth's side and
 * ends at its foot.
 */
export function rootFootReachFaults(bytes: Uint8Array, material: string, half: readonly [number, number], reachM: number, must = true): string[] {
  if (!(half[0] > 0 && half[1] > 0)) return [`the plinth's half width and depth, [${half.join(', ')}] m, are not over 0.`];
  if (!(reachM > 0)) return [`the data's room for a root's foot beside the plinth, ${String(reachM)} m, is not over 0.`];
  const glb = readGlb(bytes);
  let [found, under, most] = [false, 0, Number.NEGATIVE_INFINITY];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material) continue;
      found = true;
      for (const p of rowsOf(glb, prim.attributes.POSITION)) {
        if (!(p[1] < 0)) continue;
        under += 1;
        most = Math.max(most, Math.abs(p[0]) - half[0], Math.abs(p[2]) - half[1]);
      }
    }
  }
  if (!found) return [`the file has no mesh of the material "${material}".`];
  if (under === 0) return must ? [`no point of "${material}" stands under the head's foot: no root comes down the plinth.`] : [];
  return most > reachM ? [`a root stands ${most.toFixed(3)} m out of the plinth's box under the head's foot: the data gives a foot ${String(reachM)} m there, and what lies further out lies on the open paving.`] : [];
}

/**
 * The roots as the data has them (head.json; take 22): a record that says how its roots were laid says the
 * easing (`rootEase`: how often a line is eased, how often its thickness, how far a sunk point is lifted back
 * onto the skin) and the thickening (`rootThickFrom`: from which radius at the trunk, by how much) its head
 * has in the data, and at least one line. With `must`, every record has to say it (the sample head, baked
 * anew for the take); without, a record baked before the take may be silent (an other head, which keeps the
 * easing it was baked with). A thickening under 1 or a lift under 0 is a fault of the data. Since take 23 a record
 * also says over what share of the head's height above a place the roots leave open a root was already turned
 * aside (`rootOpenLead`, the record's `openLead`): with `must` it has to say the data's; without, a record baked
 * before the take may be silent on it, and one that speaks says what its head has. A share under 0 or of 1 or
 * more is a fault of the data. Nothing where it holds.
 */
export function rootEaseFaults(records: Record<string, { roots?: RootsSaid }>, ease: readonly number[], thickFrom: readonly number[], must: boolean, openLead: number): string[] {
  const faults: string[] = [];
  const same = (a: readonly number[] | undefined, b: readonly number[]): boolean => a !== undefined && a.length === b.length && a.every((v, i) => v === b[i]);
  if (ease.length !== 3 || ease[0] < 0 || ease[1] < 0 || ease[2] < 0) faults.push(`the data's easing ${JSON.stringify(ease)} is not three numbers of 0 or more`);
  if (thickFrom.length !== 2 || thickFrom[1] < 1) faults.push(`the data's thickening ${JSON.stringify(thickFrom)} would lay a thick root thinner`);
  if (!(openLead >= 0 && openLead < 1)) faults.push(`the data's turn above an open place, ${String(openLead)}, is no share of the head's height`);
  for (const [name, record] of Object.entries(records)) {
    const said = record.roots;
    if (said === undefined) {
      if (must) faults.push(`${name}: the record does not say how its roots were laid`);
      continue;
    }
    if (!(said.lines >= 1)) faults.push(`${name}: the record says ${String(said.lines)} lines of roots`);
    if (!same(said.ease, ease)) faults.push(`${name}: its roots were eased by ${JSON.stringify(said.ease)}, the data has ${JSON.stringify(ease)}`);
    if (!same(said.thickFrom, thickFrom)) faults.push(`${name}: its thick roots were laid by ${JSON.stringify(said.thickFrom)}, the data has ${JSON.stringify(thickFrom)}`);
    if (said.openLead === undefined ? must : said.openLead !== openLead) faults.push(`${name}: its roots were turned aside over ${String(said.openLead)} of the head's height above an open place, the data has ${String(openLead)}`);
  }
  return faults;
}

/**
 * The face left free (the lead's word on run v75: eyes, nose and mouth left free; take 24). A record of the
 * sample head says which lines of its roots lie over an eye, the nose and the mouth, measured by the bake on
 * the lines where each crosses that height (`over`, by the data's name of the height). Every height of
 * `heights` has to be said, and every line said there comes from a list of `free` (the roots the data lays
 * across the face on purpose): a root of another list, or a fork of one, over one of the three is a fault.
 * Nothing where it holds.
 */
export function rootsOverFaults(records: Record<string, { roots?: RootsSaid }>, heights: readonly string[], free: readonly string[]): string[] {
  const faults: string[] = [];
  for (const [name, record] of Object.entries(records)) {
    const over = record.roots?.over;
    if (over === undefined) {
      faults.push(`${name}: the record does not say which roots lie over the face`);
      continue;
    }
    for (const height of heights) {
      const found = over[height];
      if (found === undefined) {
        faults.push(`${name}: the record does not say which roots lie over the height "${height}"`);
        continue;
      }
      for (const one of found) {
        if (!free.includes(one.list)) faults.push(`${name}: the root ${one.line} of the list "${one.list}" lies over the height "${height}", ${String(one.at)} m from the middle; the face is left free`);
      }
    }
  }
  return faults;
}

/**
 * The feet of the roots, as the data has them (head.json; take 32): a record that says how a root swells
 * toward the head's foot (`rootFlare`, the record's `flare`: under which share of the head's height, by which
 * share of its thickness) and how it is flattened on what it lies on (`rootFlat`, the record's `flat`: its
 * share of the thickness away from the stone, and along it) says the numbers its head has in the data. With
 * `must`, every record has to say both (the sample head, baked anew for the take); without, a record baked
 * before the take may be silent on them (an other head, which keeps what it was baked with). A swelling that
 * is not two numbers, the first over 0 and at most 1, the second 0 or more, or a flattening that is not two
 * numbers over 0, is a fault of the data. Nothing where it holds.
 */
export function rootFootFaults(records: Record<string, { roots?: RootsSaid }>, flare: readonly number[], flat: readonly number[], must: boolean): string[] {
  const faults: string[] = [];
  if (!(flare.length === 2 && flare[0] > 0 && flare[0] <= 1 && flare[1] >= 0)) faults.push(`the data's swelling of a root toward the foot, [${flare.join(', ')}], is not a share of the height over 0 and at most 1 with a share of the thickness of 0 or more`);
  if (!(flat.length === 2 && flat[0] > 0 && flat[1] > 0)) faults.push(`the data's flattening of a root, [${flat.join(', ')}], is not two shares over 0`);
  const same = (a: readonly number[] | undefined, b: readonly number[]): boolean => a !== undefined && a.length === b.length && a.every((v, i) => v === b[i]);
  for (const [name, record] of Object.entries(records)) {
    const said = record.roots;
    if (said === undefined) {
      if (must) faults.push(`${name}: the record does not say how its roots were laid`);
      continue;
    }
    if (said.flare === undefined ? must : !same(said.flare, flare)) faults.push(`${name}: its roots swell toward the foot by [${String(said.flare)}], the data has [${flare.join(', ')}]`);
    if (said.flat === undefined ? must : !same(said.flat, flat)) faults.push(`${name}: its roots are flattened by [${String(said.flat)}], the data has [${flat.join(', ')}]`);
  }
  return faults;
}

/**
 * The skin of the roots, as the data has it (head.json; take 35: S04 has the near left head's roots as ropes
 * of wood, a few thick strands twisted round each other, where they hung as smooth pale tape): a record that
 * says the long ridges of a root (`rootRidges`, the record's `ridges`: how far apart round it in metres, their
 * height as a share of its radius, the fewest round a root, their turns a metre), how much a root swells and
 * thins along it (`rootLump`, the record's `lump`, a share of its radius) and the bark baked into the roots'
 * normal map (`bark`) says the numbers the data has. With `must`, every record has to say all three (a head
 * that bears roots, baked anew for the take); without, a record that says nothing of its roots is passed (a
 * head that bears none). Ridges that are not four numbers, the first two over 0, a swell that is not a share
 * from 0 to under 1, or a bark that is not five numbers over 0, is a fault of the data. Nothing where it holds.
 */
export function rootSkinFaults(records: Record<string, { roots?: RootsSaid }>, ridges: readonly number[], lump: number, bark: readonly number[], must: boolean): string[] {
  const faults: string[] = [];
  if (!(ridges.length === 4 && ridges[0] > 0 && ridges[1] > 0 && ridges[2] >= 1 && ridges[3] >= 0)) faults.push(`the data's ridges of a root, [${ridges.join(', ')}], are not four numbers: a width and a height over 0, a count of 1 or more, turns of 0 or more`);
  if (!(Number.isFinite(lump) && lump >= 0 && lump < 1)) faults.push(`the data's swell of a root along its length, ${String(lump)}, is not a share of its radius from 0 to under 1`);
  if (!(bark.length === 5 && bark.every((v) => Number.isFinite(v) && v > 0))) faults.push(`the data's bark, [${bark.join(', ')}], is not five numbers over 0`);
  const same = (a: readonly number[] | undefined, b: readonly number[]): boolean => a !== undefined && a.length === b.length && a.every((v, i) => v === b[i]);
  for (const [name, record] of Object.entries(records)) {
    const said = record.roots;
    if (said === undefined) {
      if (must) faults.push(`${name}: the record does not say how its roots were laid`);
      continue;
    }
    if (!same(said.ridges, ridges)) faults.push(`${name}: its roots are ridged by [${String(said.ridges)}], the data has [${ridges.join(', ')}]`);
    if (said.lump !== lump) faults.push(`${name}: its roots swell and thin along their length by ${String(said.lump)}, the data has ${String(lump)}`);
    if (!same(said.bark, bark)) faults.push(`${name}: the bark of its roots is [${String(said.bark)}], the data has [${bark.join(', ')}]`);
  }
  return faults;
}

/**
 * The eye of a head, as the data has it (head.json; take 35: the sheet `T-G` and `S04` have a large open
 * almond, a full ball between heavy lids, deep under the brow, where the near left head's eye read as a
 * shallow slit between two thin lines): every record says the eye as its bake carved it, and says the numbers
 * `eye` that the data has for that head. An eye whose ball is not smaller than its lids both ways, or whose
 * hollow has no depth, is a fault of the data: the ball would fill the lids or stand before them. Nothing
 * where it holds.
 */
export function eyeFaults(records: Record<string, { eye?: EyeSaid }>, eye: EyeSaid): string[] {
  const faults: string[] = [];
  const pair = (v: readonly number[] | undefined): boolean => v !== undefined && v.length === 2 && v.every((x) => Number.isFinite(x) && x >= 0);
  // the cut line: how deep and how wide, and since take 36 a third number where the data gives one, the share of the line kept under the eye's middle (0 to 1)
  const line = (v: readonly number[] | undefined): boolean => v !== undefined && (pair(v.slice(0, 2)) && (v.length === 2 || (v.length === 3 && v[2] >= 0 && v[2] <= 1)));
  if (!(pair(eye.lidOuterM) && pair(eye.lidInnerM) && line(eye.lidLine)) || !(eye.cornerPit?.length === 4)) return [`the data's eye ${JSON.stringify(eye)} is not two numbers each for the lids, the ball and the cut line (the line may bear a third, a share of 0 to 1), and four for the inner corner.`];
  if (!(eye.socketDepthM > 0)) faults.push(`the data's depth of the eye's hollow, ${String(eye.socketDepthM)}, is not over 0`);
  if (!(eye.lidInnerM[0] < eye.lidOuterM[0] && eye.lidInnerM[1] < eye.lidOuterM[1])) faults.push(`the data's ball, [${eye.lidInnerM.join(', ')}], is not smaller than its lids, [${eye.lidOuterM.join(', ')}], both ways`);
  const same = (a: readonly number[] | undefined, b: readonly number[]): boolean => a !== undefined && a.length === b.length && a.every((v, i) => v === b[i]);
  for (const [name, record] of Object.entries(records)) {
    const said = record.eye;
    if (said === undefined) { faults.push(`${name}: the record does not say how its eye was carved`); continue; }
    if (said.socketDepthM !== eye.socketDepthM) faults.push(`${name}: its eye's hollow is ${String(said.socketDepthM)} m deep, the data has ${String(eye.socketDepthM)}`);
    if (!same(said.lidOuterM, eye.lidOuterM)) faults.push(`${name}: its lids are [${String(said.lidOuterM)}], the data has [${eye.lidOuterM.join(', ')}]`);
    if (!same(said.lidInnerM, eye.lidInnerM)) faults.push(`${name}: its ball is [${String(said.lidInnerM)}], the data has [${eye.lidInnerM.join(', ')}]`);
    if (!same(said.lidLine, eye.lidLine)) faults.push(`${name}: the cut line round its lids is [${String(said.lidLine)}], the data has [${eye.lidLine.join(', ')}]`);
    if (!same(said.cornerPit, eye.cornerPit)) faults.push(`${name}: its eye's inner corner is [${String(said.cornerPit)}], the data has [${eye.cornerPit.join(', ')}]`);
  }
  return faults;
}

/**
 * How the roots meet the stone, as the data has it (head.json; takes 24 and 25): a record that says how wide a
 * hollow of the stone the ground under its roots closes (`rootBridgeM`, the record's `bridgeM`, metres) and
 * from how far off the stone's skin a root's own skin counts as open (`rootHollowReachM`, the record's
 * `hollowReachM`, metres: the blue of the roots' point colour, which the look's recipe shades by) says the
 * numbers its head has in the data. With `must`, every record has to say both (the sample head, baked anew
 * for take 25); without, a record baked before the take may be silent on them (an other head, which keeps what
 * it was baked with). A width or a reach that is not over 0 is a fault of the data. Nothing where it holds.
 */
export function rootReachFaults(records: Record<string, { roots?: RootsSaid }>, bridgeM: number, hollowReachM: number, must: boolean): string[] {
  const faults: string[] = [];
  if (!(bridgeM > 0)) faults.push(`the data's width of a bridged hollow, ${String(bridgeM)} m, is not over 0`);
  if (!(hollowReachM > 0)) faults.push(`the data's reach of the shade under a root, ${String(hollowReachM)} m, is not over 0`);
  for (const [name, record] of Object.entries(records)) {
    const said = record.roots;
    if (said === undefined) {
      if (must) faults.push(`${name}: the record does not say how its roots were laid`);
      continue;
    }
    if (said.bridgeM === undefined ? must : said.bridgeM !== bridgeM) faults.push(`${name}: its roots bridge hollows of ${String(said.bridgeM)} m, the data has ${String(bridgeM)} m`);
    if (said.hollowReachM === undefined ? must : said.hollowReachM !== hollowReachM) faults.push(`${name}: its roots count as open from ${String(said.hollowReachM)} m off the stone, the data has ${String(hollowReachM)} m`);
  }
  return faults;
}

/**
 * The roots of each upright other head, as the data has them a head (head.json, take 27; the lists that end in
 * `Each` hold one number for each such head in the order the layout has them): by what the thickness drawn for
 * each of its roots is multiplied (`variantRootThickEach`, the record's `variant.rootThick`) and from how far off
 * the stone's skin a root's own skin counts as open (`variantRootHollowReachEach`, the record's
 * `roots.hollowReachM`, metres: the blue of the roots' point colour, which the look's recipe shades by). A
 * record that says either says its head's own number; and a head whose reach is not the other heads' common one
 * (`reachOfOthers`: it was baked anew for it) and that keeps roots has to say its reach at every tier. A head the
 * data has no number for is a fault. Where `sideThickOf` is given (take 41, `variantRootSideThickEach`, the
 * record's `variant.rootSideThick`: by what the roots of a head's sides and back alone are multiplied once more):
 * a record that says it says its head's own number, and a head that keeps roots and whose number is not 1 (it was
 * baked anew for it) has to say it at every tier. Nothing where it holds.
 */
export function otherRootsFaults(table: Record<string, { tiers: Record<string, { variant?: { rootKeep?: number; rootThick?: number; rootSideThick?: number; bare?: boolean }; roots?: RootsSaid }> }>, thickOf: (head: string) => number | undefined, reachOf: (head: string) => number | undefined, reachOfOthers: number, sideThickOf?: (head: string) => number | undefined): string[] {
  const faults: string[] = [];
  for (const [head, row] of Object.entries(table)) {
    const [thick, reach] = [thickOf(head), reachOf(head)];
    const side = sideThickOf?.(head);
    if (thick === undefined || !(thick > 0)) faults.push(`"${head}": the data has no thickness over 0 for this head's roots (${String(thick)})`);
    if (reach === undefined || !(reach > 0)) faults.push(`"${head}": the data has no reach over 0 for the shade under this head's roots (${String(reach)})`);
    if (sideThickOf !== undefined && (side === undefined || !(side > 0))) faults.push(`"${head}": the data has no thickness over 0 for the roots of this head's sides and back (${String(side)})`);
    for (const [tier, record] of Object.entries(row.tiers)) {
      const v = record.variant;
      if (v?.rootThick !== undefined && v.rootThick !== thick) faults.push(`"${head}" at ${tier}: its roots are thicker by ${String(v.rootThick)}, the data has ${String(thick)}`);
      const rooted = v?.bare !== true && (v?.rootKeep ?? 0) > 0;
      const said = record.roots?.hollowReachM;
      if (said === undefined ? rooted && reach !== reachOfOthers : said !== reach) faults.push(`"${head}" at ${tier}: its roots count as open from ${String(said)} m off the stone, the data has ${String(reach)} m for this head`);
      if (sideThickOf !== undefined) {
        const saidSide = v?.rootSideThick;
        if (saidSide === undefined ? rooted && side !== 1 : saidSide !== side) faults.push(`"${head}" at ${tier}: the roots of its sides and back are thicker by ${String(saidSide)}, the data has ${String(side)} for this head`);
      }
    }
  }
  return faults;
}

/** One record of a fallen head: the stone alone, upright in its file, with the head's own measures as the bake wrote them. */
export interface FallenRecord extends TierRecord {
  lying?: { tall: number; wide: number; deep: number };
  variant?: { head: string; seedAdd: number; fringeRods?: number; bandBreakM?: number; bandBites?: number; carveOwn?: string[]; rootKeep?: number; rootThick?: number; roots?: { takenOut: number[]; turned: number }; rootsOwn?: Record<string, number> };
  roots?: RootsSaid;
}

/**
 * The points of a file's meshes of `material` that lie under the file's own floor (its y 0: the foot of a head, the
 * break of one that lies) by more than `underM`, and the lowest of them. A fallen head lies broken off its plinth:
 * nothing lies under its foot, so a root that runs on past the foot stands off the break in the air once the
 * head is laid over (head.json, `fallenRootEndM`, take 18).
 */
export function underFloor(bytes: Uint8Array, material: string, underM: number): { points: number; under: number; lowest: number } {
  const glb = readGlb(bytes);
  let points = 0;
  let under = 0;
  let lowest = Infinity;
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material) continue;
      for (const row of rowsOf(glb, prim.attributes.POSITION)) {
        points += 1;
        if (row[1] < -underM) under += 1;
        if (row[1] < lowest) lowest = row[1];
      }
    }
  }
  return { points, under, lowest };
}

/**
 * What is wrong with the numbers a fallen head is said to have of its own over the common `fallenCarve` (head.json,
 * `fallenCarveEach`, take 17: a fallen head is the same carving as its standing twin, lying). `ownOf` gives the
 * data's names for a head by its name. Nothing where every tier's record of a head with such numbers names
 * exactly them (`carveOwn`, as variants.py wrote them into the head's data), and no record of a head without any
 * names one.
 */
export function carveOwnFaults(fallen: Record<string, { tiers: Record<string, FallenRecord | undefined> }>, ownOf: (name: string) => readonly string[]): string[] {
  const faults: string[] = [];
  for (const [name, head] of Object.entries(fallen)) {
    const want = [...ownOf(name)].sort().join(', ');
    for (const [tier, record] of Object.entries(head.tiers)) {
      const v = record?.variant;
      if (!v) continue;
      const said = v.carveOwn === undefined ? undefined : [...v.carveOwn].sort().join(', ');
      if (want.length > 0) {
        if (said !== want) faults.push(`"${name}" at ${tier}: the record names ${said === undefined ? 'no numbers' : `"${said}"`} of the head's own, the data "${want}".`);
      } else if (said !== undefined) {
        faults.push(`"${name}" at ${tier}: the record names numbers of the head's own, the data gives this head none.`);
      }
    }
  }
  return faults;
}

/**
 * How far the stone of a head's file stands back from the back corners of its own block, seen from above
 * (take 29: the fallen head left of the walker's way is a rounded head, as the unit's approved picture has it,
 * where a standing head is a block with corners). Of the stone's points between `slab[0]` and `slab[1]` of the
 * stone's height (a slab under the ears, where nothing but the block stands): the least way, in plan, from a
 * back corner of that slab's own box (as wide as its widest point either side of the middle, as far back as
 * its hindmost) to a point of the stone, in metres. A square block comes close to its corners, a round one
 * stays off them. Null where the stone has no point in the slab.
 */
export function backCornerGap(bytes: Uint8Array, stone: string, slab: readonly number[]): number | null {
  const glb = readGlb(bytes);
  const points: number[][] = [];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== stone) continue;
      for (const point of rowsOf(glb, prim.attributes.POSITION)) points.push(point);
    }
  }
  const high = points.reduce((most, point) => Math.max(most, point[1]), -Infinity);
  const inSlab = points.filter((point) => point[1] >= slab[0] * high && point[1] <= slab[1] * high);
  if (inSlab.length === 0) return null;
  const half = inSlab.reduce((most, point) => Math.max(most, Math.abs(point[0])), 0);
  const back = inSlab.reduce((least, point) => Math.min(least, point[2]), Infinity);
  return inSlab.reduce((least, point) => Math.min(least, Math.hypot(half - Math.abs(point[0]), point[2] - back)), Infinity);
}

/**
 * What is wrong with the bands cut round a head's crown (head.json, `crownCuts`, take 40; the fallen heads of
 * `S04` bear cut bands across band and crown, the deputy's note n3050). `cuts` are the data's for this head:
 * for each, where in the head's height it lies (a share of the stone's highest point), how wide and how deep
 * in metres. The check reads the stone's widest point in the middle quarter of each cut and in the stone
 * beside it, half a cut's width below and above: inside, the stone stands narrower than beside by half the
 * cut's depth at least. Cuts must lie apart so that the stone beside one is uncut. Nothing where each cut
 * shows in the file.
 */
export function crownCutFaults(bytes: Uint8Array, stone: string, cuts: readonly (readonly number[])[]): string[] {
  if (!cuts.every((c) => c.length === 3 && c.every((v) => Number.isFinite(v) && v > 0) && c[0] < 1)) return [`the data's crown cuts, ${JSON.stringify(cuts)}, are not three numbers over 0 each, the first a share of the height.`];
  if (cuts.length === 0) return [];
  const glb = readGlb(bytes);
  const points: number[][] = [];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== stone) continue;
      for (const point of rowsOf(glb, prim.attributes.POSITION)) points.push(point);
    }
  }
  if (points.length === 0) return [`the file has no mesh of the material "${stone}".`];
  const high = points.reduce((most, point) => Math.max(most, point[1]), -Infinity);
  const faults: string[] = [];
  const sorted = [...cuts].sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < sorted.length; i += 1) {
    const [a, b] = [sorted[i - 1], sorted[i]];
    if ((b[0] - a[0]) * high < a[1] + b[1]) faults.push(`the crown cuts at ${a[0]} and ${b[0]} of the height lie ${((b[0] - a[0]) * high).toFixed(3)} m apart, under their widths together: no uncut stone stands between them.`);
  }
  if (faults.length > 0) return faults;
  const widest = (from: number, to: number): number | null => {
    let most: number | null = null;
    for (const point of points) if (point[1] >= from && point[1] <= to && (most === null || Math.abs(point[0]) > most)) most = Math.abs(point[0]);
    return most;
  };
  for (const [at, wide, deep] of cuts) {
    const y = at * high;
    const inside = widest(y - wide / 8, y + wide / 8);
    const beside = [widest(y - wide, y - wide / 2), widest(y + wide / 2, y + wide)].filter((v): v is number => v !== null);
    if (inside === null || beside.length === 0) { faults.push(`the stone has no point in or beside the crown cut at ${at} of its height.`); continue; }
    const drop = beside.reduce((sum, v) => sum + v, 0) / beside.length - inside;
    if (drop < deep / 2) faults.push(`at ${at} of its height the stone stands ${drop.toFixed(3)} m narrower than beside it, the data cuts ${deep} m there: no band is cut round the crown.`);
  }
  return faults;
}

/**
 * What is wrong with how round a fallen head's block is (head.json, `fallenRoundEach`; take 29). `gap` is the
 * head's `backCornerGap`, `least` what the data asks of it in metres (0: nothing is asked of this head).
 * Nothing where the stone stays off the back corners of its block by `least` at least.
 */
export function roundFaults(gap: number | null, least: number): string[] {
  if (!(least > 0)) return [];
  if (gap === null) return ['the stone has no point in the slab where the block\'s back corners are looked for.'];
  if (gap < least) return [`the stone comes within ${gap.toFixed(3)} m of the back corners of its block, the data asks ${least} m at least: the block is square where a rounded head is asked.`];
  return [];
}

/**
 * What is wrong with the band of the heads that bear a fringe (the data's `fallenFringeBand` for the fallen heads,
 * take 15, and `variantFringeBand` for the upright other heads: the
 * band's break and the bites out of its lower edge are cut after the fringe is laid and bit it off whole, so
 * such a head keeps a share of the break and bites of its own). `rodsOf` gives the data's count of rods for a
 * head by its name; `breakM` is the break's size on every other head; `keep` the data's share and its count of
 * bites. Nothing where every tier's record of a head with a fringe says the data's rods, a break of the share
 * at most and the data's bites, and no record of a head without a fringe says a fringe's band.
 */
export function fringeBandFaults(
  fallen: Record<string, { tiers: Record<string, FallenRecord | undefined> }>,
  rodsOf: (name: string) => number,
  breakM: number,
  keep: { breakShare: number; bites: number },
): string[] {
  const faults: string[] = [];
  const most = breakM * keep.breakShare;
  for (const [name, head] of Object.entries(fallen)) {
    const rods = rodsOf(name);
    for (const [tier, record] of Object.entries(head.tiers)) {
      const v = record?.variant;
      if (!v) continue;
      if (rods > 0) {
        if (v.fringeRods !== rods) faults.push(`"${name}" at ${tier}: the record says ${v.fringeRods ?? 'no'} rods of a fringe, the data ${rods}.`);
        if (v.bandBreakM === undefined || v.bandBreakM > most + 1e-3) faults.push(`"${name}" at ${tier}: the band's break is ${v.bandBreakM ?? 'not said'} m, over ${most.toFixed(3)} m: it bites the fringe off.`);
        if (v.bandBites !== keep.bites) faults.push(`"${name}" at ${tier}: ${v.bandBites ?? 'no count of'} bites out of the band's edge, the data has ${keep.bites} for a head with a fringe.`);
      } else if (v.fringeRods || v.bandBites !== undefined) {
        faults.push(`"${name}" at ${tier}: the record says a fringe's band, the data gives this head no fringe.`);
      }
    }
  }
  return faults;
}

/** Where the data's list `fringe` says how far the row of rods reaches (a share of half the head's width) and how thick a rod is (its radius, metres): bake branch, form.py. */
const FRINGE_REACH = 1;
const FRINGE_RADIUS = 4;
/** Where the same list says how far a rod's middle lies inside the skin (metres; under 0: before it) and, where it has one, how far under the band's lower edge the rod's line is taken from the skin (metres; over 0: the rod hangs from under the band). */
const FRINGE_INSIDE = 5;
const FRINGE_UNDER_BAND = 15;

/**
 * What is wrong with the way the rods of an upright head's fringe hang (take 31: the sheet `T-H` and the unit's
 * approved picture have a plain band between the disc and the rods, and the rods hang from under it): `fringe` is
 * the data's list for that head, `bandOutM` how far its band stands out of the face under it. Nothing where the
 * list says the rods hang from under the band's lower edge and the band stands further out of the face than a rod
 * does (its radius less how far its middle lies inside the skin), so that the band's edge reads over the rods' tops.
 */
export function fringeUnderBandFaults(name: string, fringe: readonly number[], bandOutM: number): string[] {
  const faults: string[] = [];
  if (!((fringe[FRINGE_UNDER_BAND] ?? 0) > 0)) faults.push(`"${name}": the rods' tops lie on the band's face: no plain band stands over them.`);
  const proud = fringe[FRINGE_RADIUS] - fringe[FRINGE_INSIDE];
  if (!(bandOutM > proud)) faults.push(`"${name}": the band stands ${bandOutM.toFixed(3)} m out of the face and a rod ${proud.toFixed(3)} m: the band does not stand before the rods.`);
  return faults;
}

/**
 * What is wrong with the row of rods of a head that bears a fringe (take 28: the right fallen head has more and
 * thinner rods than its standing twin, as the unit's approved picture has them): `fringe` is the data's list for
 * that head, `rods` its count of rods, `wideM` the head's own width. The rods stand evenly across the list's
 * reach of the width. Nothing where a rod is no thicker than the step from one rod to the next (they do not run
 * into one another) and the gap between two is no wider than a rod (the row reads as a row, not as single bars).
 */
export function fringeRowFaults(name: string, fringe: number[], rods: number, wideM: number): string[] {
  const faults: string[] = [];
  if (rods < 2) return faults;
  const step = (fringe[FRINGE_REACH] * wideM) / (rods - 1);
  const thick = 2 * fringe[FRINGE_RADIUS];
  if (thick > step) faults.push(`"${name}": ${rods} rods ${thick.toFixed(3)} m thick stand ${step.toFixed(3)} m apart: they run into one another.`);
  if (step - thick > thick) faults.push(`"${name}": ${rods} rods ${thick.toFixed(3)} m thick stand ${step.toFixed(3)} m apart: the gap between two is wider than a rod.`);
  return faults;
}

/**
 * What is wrong with the fallen heads of the table of the made models (`fallen`, by the head's name in the
 * layout; the lead's note n2500 of Dec 4, 2026, point 2) against the layout and the config. Nothing where:
 * every thing of the area that is of the sample head's kind and that the layout turns has an entry, and no
 * other name has one; each entry holds a record for every tier, made for that thing, of the tier it stands
 * under or of a lighter one, no heavier than the config's count for the record's own tier and with that tier's
 * side of maps; each record says the head lies, and its width, height and depth are those of a standing head
 * by the data's share for its side of the walker's way (`own`: the data's `fallenSizeShare` and the middle of
 * the walker's way, with the sample head's box of the layout; the lead's note n2620 of Dec 4, 2026, point 1:
 * the same carving as a standing one, lying, a dressed shape larger than its box); and no file and no sha256
 * stands under two heads.
 */
export function fallenFaults(
  fallen: Record<string, { tiers: Record<string, FallenRecord | undefined> }>,
  solids: readonly LayoutSolid[],
  keys: { solid: string; triangles: Record<string, number>; mapSide: Record<string, number> },
  tiers: readonly string[],
  full: string,
  own: { share: readonly number[]; way: number },
): string[] {
  const faults: string[] = [];
  const sample = solids.find((s) => s.name === keys.solid);
  if (!sample) return [`the layout has no thing "${keys.solid}".`];
  const standing = sample.size ?? [0, 0, 0];
  const due = solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) !== 0);
  for (const s of due) if (!Object.hasOwn(fallen, s.name)) faults.push(`"${s.name}" lies in the layout as a fallen head and has no built form in the table.`);
  const weight = (tier: string): number => (tier === full ? Infinity : keys.triangles[tier]);
  const heavyFirst = [...tiers].sort((a, b) => weight(b) - weight(a));
  const seen = { file: new Map<string, string>(), sha: new Map<string, string>() };
  const once = (map: Map<string, string>, key: string, name: string, what: string): void => {
    const before = map.get(key);
    if (before !== undefined && before !== name) faults.push(`"${name}" and "${before}" have the same ${what}: one is a copy of the other.`);
    map.set(key, name);
  };
  for (const [name, entry] of Object.entries(fallen)) {
    const solid = due.find((s) => s.name === name);
    if (!solid) { faults.push(`"${name}" has a built form among the fallen heads and is no turned thing of the sample head's kind in the layout.`); continue; }
    const share = own.share[solid.centre[0] < own.way ? 0 : 1];
    const size = standing.map((v) => Math.round(v * share * 1e4) / 1e4);
    let lightest = -1;
    for (const tier of heavyFirst) {
      const r = entry.tiers[tier];
      if (!r) { faults.push(`"${name}" has no record for the tier "${tier}".`); continue; }
      const own = heavyFirst.indexOf(r.tier);
      if (own < 0) { faults.push(`the record of "${name}" under "${tier}" says it is of "${r.tier}", which is no tier of the config.`); continue; }
      if (own < heavyFirst.indexOf(tier)) faults.push(`the record of "${name}" under "${tier}" is of the heavier tier "${r.tier}".`);
      if (own < lightest) faults.push(`"${name}" draws a heavier file at "${tier}" than at a heavier tier.`);
      lightest = Math.max(lightest, own);
      if (r.layoutSolid !== name) faults.push(`the record of "${name}" under "${tier}" was made for "${r.layoutSolid}".`);
      const count = r.meshes.reduce((sum, m) => sum + m.triangles, 0);
      if (r.tier !== full && !(count <= keys.triangles[r.tier])) faults.push(`the model of "${name}" under "${tier}" has ${count} triangles, over the config's ${keys.triangles[r.tier]} for "${r.tier}".`);
      if (r.mapSize !== keys.mapSide[r.tier]) faults.push(`the maps of "${name}" under "${tier}" are ${r.mapSize} px a side, the config has ${keys.mapSide[r.tier]} for "${r.tier}".`);
      once(seen.file, r.file, name, 'file');
      once(seen.sha, r.sha256, name, 'sha256');
      const l = r.lying;
      if (!l) { faults.push(`the record of "${name}" under "${tier}" does not say that the head lies.`); continue; }
      if (Math.abs(l.tall - size[1]) > 1e-9) faults.push(`the head of "${name}" under "${tier}" is ${l.tall} m tall, which is not a standing head's height by the data's share, ${size[1]} m.`);
      if (Math.abs(l.wide - size[0]) > 1e-9 || Math.abs(l.deep - size[2]) > 1e-9) faults.push(`the head of "${name}" under "${tier}" is ${l.wide} by ${l.deep} m across, a standing head's by the data's share ${size[0]} by ${size[2]} m.`);
      if (r.variant && r.variant.head !== name) faults.push(`the draws of the record of "${name}" under "${tier}" are those of "${r.variant.head}".`);
    }
    for (const tier of Object.keys(entry.tiers)) if (!tiers.includes(tier)) faults.push(`"${name}" has a record under "${tier}", which is no tier of the config.`);
  }
  return faults;
}

/** A direction as a turn leaves it (the turn a unit quaternion [x, y, z, w]). */
function turnedAs(q: readonly number[], v: readonly number[]): number[] {
  const [x, y, z, w] = q;
  const t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])];
  return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]];
}

/** What a fallen head's pose is held to: the data's tilt and rise, the bed it rests on, the water, and the walker's way. */
export interface LyingLimits {
  /** The head's own height, upright as its file holds it, in metres (its record's `lying.tall`). */
  tallM: number;
  /** How far the crown is lifted from flat, in degrees, and how far the head's middle stands over its box's middle, in metres. */
  tiltDeg: number;
  riseM: number;
  /** How far the head's middle stands from its box's middle along the world's x and z, in metres (signed). */
  outXM: number;
  outZM: number;
  /** How far the dressed head is turned about the upright beyond the layout's own turn of its thing, in degrees. */
  turnDeg: number;
  /** How far the head is first turned about its own long line, in degrees, signed as a turn about the file's upright (take 7: the face looks up). */
  rollDeg: number;
  /** The top of the bed under the water and the water's top, in metres, from the layout. */
  bedTop: number;
  water: number;
  /** How far the stone's lowest point may lie under the bed's top, or miss the depth `underM`, in metres. */
  restM: number;
  /** How far under the water's top the stone's lowest point lies, in metres: the head stands on the silt over the bed, which the water hides. */
  underM: number;
  /** The points of the walker's path, and the least distance, seen from above, any point of the stone keeps from that line, in metres. */
  path: readonly (readonly number[])[];
  clearM: number;
}

/** The least distance, seen from above, from a point to the line of the walker's path, in metres. */
export function fromPath(point: readonly number[], path: readonly (readonly number[])[]): number {
  let least = Infinity;
  for (let i = 0; i + 1 < path.length; i += 1) {
    const [ax, , az] = path[i];
    const [bx, , bz] = path[i + 1];
    const len = (bx - ax) ** 2 + (bz - az) ** 2;
    const t = len === 0 ? 0 : Math.min(1, Math.max(0, ((point[0] - ax) * (bx - ax) + (point[2] - az) * (bz - az)) / len));
    least = Math.min(least, Math.hypot(point[0] - ax - t * (bx - ax), point[2] - az - t * (bz - az)));
  }
  return least;
}

/** Where the skins of a posed model (its stone, or its stone and its roots: the material names given) stand in the world: their lowest and highest point and their least distance from the walker's path, seen from above. */
export function posedReach(thing: BuiltModel, bytes: Uint8Array, skins: readonly string[], path: readonly (readonly number[])[]): { low: number; high: number; fromPathM: number; meshes: number } {
  const glb = readGlb(bytes);
  let low = Infinity;
  let high = -Infinity;
  let off = Infinity;
  let meshes = 0;
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (!skins.includes(glb.json.materials?.[prim.material ?? -1]?.name ?? '')) continue;
      meshes += 1;
      for (const point of rowsOf(glb, prim.attributes.POSITION)) {
        const w = turnedAs(thing.pose.q, point);
        const at = [w[0] + thing.pose.p[0], w[1] + thing.pose.p[1], w[2] + thing.pose.p[2]];
        low = Math.min(low, at[1]);
        high = Math.max(high, at[1]);
        off = Math.min(off, fromPath(at, path));
      }
    }
  }
  return { low, high, fromPathM: off, meshes };
}

/** What a mound under a fallen head is held to: the bed, the water, its own numbers and the walker's way. */
export interface MoundLimits {
  /** The top of the bed under the head's box, and the water's top, in metres. */
  bedTop: number;
  water: number;
  /** How high the mound's flat top stands over the bed, and how far its rim may lie under the bed's top, in metres (the data's `fallenBeforeMound`). */
  highM: number;
  sunkM: number;
  /** How far the mound's plan may reach about the plan of the head's box, in metres, and half the walker's body. */
  outOfBoxM: number;
  halfBodyM: number;
  /** The share of the way out over which the top is flat, and by what share the rim draws in at most. */
  flatShare: number;
  edgeVary: number;
  /** How far the lowest point of the head's stone may miss the mound's top, in metres (the data's `fallenRestM`). */
  restM: number;
  /** The material names: the silt, then the broken stone. */
  materials: readonly [string, string];
}

/**
 * What is wrong with the mound of silt and broken stone a fallen head rests on (the lead's note n3010 of Dec 5,
 * 2026, point 3), as a thing to draw, against the head's box of the layout and the head as it is laid (`head`,
 * with the bytes of its file and its stone's name). Nothing where: it is a built model of the unit, a piece of
 * the head's own part, never scaled and turned about the upright alone; its file holds the silt and the broken
 * stone and no other skin; the mound rests on the bed (its rim at the bed's top or under it by the data's
 * margin at most, no point of it higher over the bed than the data's height, its top at that height), lies
 * whole under the water, reaches out of the box's plan no further than the data has it and less than half the
 * walker's body, with no broken stone over the silt's top; and the head's stone rests on the mound: its lowest
 * point stands at the mound's top, to the data's rest, over the mound's flat top.
 */
export function moundFaults(thing: BuiltModel, bytes: Uint8Array, solid: LayoutSolid, unit: string, file: string, head: { thing: BuiltModel; bytes: Uint8Array; stone: string }, limits: MoundLimits): string[] {
  const faults: string[] = [];
  const near = 1e-4;
  if (thing.is !== 'model' || thing.standIn !== false) faults.push('the mound is not a built model.');
  if (thing.unit !== unit || thing.part !== head.thing.part || thing.piece === undefined) faults.push(`the mound is not a piece of the head's own part of the unit ${unit}.`);
  if (thing.file !== file) faults.push('the mound does not name the file of its record.');
  const q = thing.pose.q;
  if (Math.abs(Math.hypot(q[0], q[1], q[2], q[3]) - 1) > 1e-9) faults.push('the mound\'s pose is no plain turn: it would scale the model.');
  if (Math.abs(turnedAs(q, [0, 1, 0])[1] - 1) > 1e-9) faults.push('the mound does not lie flat: its pose turns it off the upright.');
  let glb: Glb;
  try { glb = readGlb(bytes); } catch (e) { return [...faults, (e as Error).message]; }
  const skins = (glb.json.meshes ?? []).flatMap((mesh) => mesh.primitives.map((prim) => glb.json.materials?.[prim.material ?? -1]?.name ?? ''));
  if (skins.join('|') !== limits.materials.join('|')) faults.push(`the mound's file holds the skins ${skins.join(', ')}: it should hold the silt and the broken stone, ${limits.materials.join(', ')}.`);
  const placed = (of: BuiltModel, from: Uint8Array, names: readonly string[]): number[][] => {
    const g = readGlb(from);
    const out: number[][] = [];
    for (const mesh of g.json.meshes ?? []) {
      for (const prim of mesh.primitives) {
        if (!names.includes(g.json.materials?.[prim.material ?? -1]?.name ?? '')) continue;
        for (const point of rowsOf(g, prim.attributes.POSITION)) {
          const w = turnedAs(of.pose.q, point);
          out.push([w[0] + of.pose.p[0], w[1] + of.pose.p[1], w[2] + of.pose.p[2]]);
        }
      }
    }
    return out;
  };
  const silt = placed(thing, bytes, [limits.materials[0]]);
  const broken = placed(thing, bytes, [limits.materials[1]]);
  if (silt.length === 0 || broken.length === 0) return [...faults, 'the mound has no silt or no broken stone.'];
  const ys = silt.map((p) => p[1]);
  const low = Math.min(...ys);
  const high = Math.max(...ys);
  if (low > limits.bedTop + near || low < limits.bedTop - limits.sunkM - near) faults.push(`the mound does not rest on the bed: its rim stands at ${low.toFixed(3)} m, the bed's top at ${limits.bedTop.toFixed(3)} m.`);
  if (Math.abs(high - limits.bedTop - limits.highM) > near) faults.push(`the mound's top does not stand the data's ${limits.highM} m over the bed: it stands at ${high.toFixed(3)} m, the bed's top at ${limits.bedTop.toFixed(3)} m.`);
  if (high >= limits.water) faults.push(`the mound does not lie under the water: its top stands at ${high.toFixed(3)} m, the water at ${limits.water.toFixed(3)} m.`);
  const brokenHigh = Math.max(...broken.map((p) => p[1]));
  if (brokenHigh > high) faults.push(`a broken stone stands over the mound's top, where the head lies: ${brokenHigh.toFixed(3)} m over ${high.toFixed(3)} m.`);
  if (Math.min(...broken.map((p) => p[1])) < limits.bedTop - limits.sunkM - near) faults.push('a broken stone reaches under the bed.');
  // in the box's own plan: how far the mound stands out of it
  const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180;
  const inPlan = (at: readonly number[]): [number, number] => {
    const dx = at[0] - solid.centre[0];
    const dz = at[2] - solid.centre[2];
    return [dx * Math.cos(turn) - dz * Math.sin(turn), dx * Math.sin(turn) + dz * Math.cos(turn)];
  };
  const size = solid.size ?? [0, 0, 0];
  const out = Math.max(...[...silt, ...broken].map((p) => { const [a, b] = inPlan(p); return Math.max(Math.abs(a) - size[0] / 2, Math.abs(b) - size[2] / 2); }));
  if (out > limits.outOfBoxM + near || out >= limits.halfBodyM) faults.push(`the mound stands ${out.toFixed(3)} m out of the plan of the head's box: the data has ${limits.outOfBoxM} m, and half the walker's body is ${limits.halfBodyM} m.`);
  // the head on the mound
  const stone = placed(head.thing, head.bytes, [head.stone]);
  if (stone.length === 0) return [...faults, `the head's file has no mesh of the material "${head.stone}".`];
  const lowest = stone.reduce((least, p) => (p[1] < least[1] ? p : least));
  if (Math.abs(lowest[1] - high) > limits.restM) faults.push(`the head's stone does not rest on the mound: its lowest point stands at ${lowest[1].toFixed(3)} m, the mound's top at ${high.toFixed(3)} m.`);
  const [a, b] = inPlan(lowest);
  const flat = limits.flatShare * (1 - limits.edgeVary);
  if ((a / ((size[0] / 2 + limits.outOfBoxM) * flat)) ** 2 + (b / ((size[2] / 2 + limits.outOfBoxM) * flat)) ** 2 > 1) faults.push(`the head's lowest point does not lie over the mound's flat top: it lies ${a.toFixed(3)} m along the box and ${b.toFixed(3)} m across it from the middle.`);
  return faults;
}

/**
 * Which boxes of the layout the skins of a posed model meet (its stone, or its stone and its roots: the material
 * names given), and how far they stand out of its own (the lead's
 * note n2620 of Dec 4, 2026, point 1: a fallen head is a dressed shape larger than its box, which may stand out
 * of it wherever it meets no path, step, plinth or other thing's box). `meets`: the names of the given things
 * whose box, turned as the layout turns it, holds a point of those skins. `outM`: the furthest any point of
 * them lies outside the model's own box along the box's own width, height and depth, in metres.
 */
export function posedAgainst(thing: BuiltModel, bytes: Uint8Array, skins: readonly string[], own: LayoutSolid, others: readonly LayoutSolid[]): { meets: string[]; outM: [number, number, number] } {
  const glb = readGlb(bytes);
  const inBox = (at: readonly number[], s: LayoutSolid): [number, number, number] => {
    const a = (-(s.turn_y_deg ?? 0) * Math.PI) / 180;
    const d = [at[0] - s.centre[0], at[1] - s.centre[1], at[2] - s.centre[2]];
    const size = s.size ?? [0, 0, 0];
    return [Math.abs(Math.cos(a) * d[0] + Math.sin(a) * d[2]) - size[0] / 2, Math.abs(d[1]) - size[1] / 2, Math.abs(-Math.sin(a) * d[0] + Math.cos(a) * d[2]) - size[2] / 2];  // the point in the box's own axes: turned back about y
  };
  const meets = new Set<string>();
  const outM: [number, number, number] = [0, 0, 0];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (!skins.includes(glb.json.materials?.[prim.material ?? -1]?.name ?? '')) continue;
      for (const point of rowsOf(glb, prim.attributes.POSITION)) {
        const w = turnedAs(thing.pose.q, point);
        const at = [w[0] + thing.pose.p[0], w[1] + thing.pose.p[1], w[2] + thing.pose.p[2]];
        const out = inBox(at, own);
        for (let i = 0; i < 3; i += 1) outM[i] = Math.max(outM[i], out[i]);
        for (const s of others) {
          if (s.size === undefined || meets.has(s.name)) continue;
          const o = inBox(at, s);
          if (o[0] < 0 && o[1] < 0 && o[2] < 0) meets.add(s.name);
        }
      }
    }
  }
  return { meets: [...meets], outM };
}

/**
 * How near the skins of a posed model (the material names given) come to the boxes of other things, each box
 * turned as the layout turns it: the least distance from any point of those skins to any of the boxes, in
 * metres (0 where a point lies inside one), the name of that box, the point and the box's nearest point to it.
 * The measure of `measure_fallen.py` and `cover_fallen.py` (the gap), on the thing as the scene poses it.
 */
export function posedApart(thing: BuiltModel, bytes: Uint8Array, skins: readonly string[], others: readonly LayoutSolid[]): { leastM: number; nearest: string; from: [number, number, number]; to: [number, number, number] } {
  const glb = readGlb(bytes);
  let best = { leastM: Infinity, nearest: '', from: [0, 0, 0] as [number, number, number], to: [0, 0, 0] as [number, number, number] };
  const boxes = others.filter((s) => s.size !== undefined).map((s) => {
    const a = (-(s.turn_y_deg ?? 0) * Math.PI) / 180;
    return { s, cos: Math.cos(a), sin: Math.sin(a), half: [s.size![0] / 2, s.size![1] / 2, s.size![2] / 2] };
  });
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (!skins.includes(glb.json.materials?.[prim.material ?? -1]?.name ?? '')) continue;
      for (const point of rowsOf(glb, prim.attributes.POSITION)) {
        const w = turnedAs(thing.pose.q, point);
        const at: [number, number, number] = [w[0] + thing.pose.p[0], w[1] + thing.pose.p[1], w[2] + thing.pose.p[2]];
        for (const b of boxes) {
          const d = [at[0] - b.s.centre[0], at[1] - b.s.centre[1], at[2] - b.s.centre[2]];
          const own = [b.cos * d[0] + b.sin * d[2], d[1], -b.sin * d[0] + b.cos * d[2]];  // the point in the box's own axes: turned back about y
          const held = own.map((v, i) => Math.min(b.half[i], Math.max(-b.half[i], v)));  // the box's nearest point to it, in the box's own axes
          const off = Math.hypot(own[0] - held[0], own[1] - held[1], own[2] - held[2]);
          if (off < best.leastM) {
            best = { leastM: off, nearest: b.s.name, from: at, to: [b.s.centre[0] + b.cos * held[0] - b.sin * held[2], b.s.centre[1] + held[1], b.s.centre[2] + b.sin * held[0] + b.cos * held[2]] };
          }
        }
      }
    }
  }
  return best;
}

/** The bounds a fallen head's place and turn keep, from the data file: see `apartFaults`. */
export interface ApartLimits {
  /** The least distance the skins keep from the box of every other thing, in metres (`fallenApartM`). */
  apartM: number;
  /** The furthest the middle of the head's height may stand from the middle of its box, seen from above, in metres (`fallenReachM`). */
  reachM: number;
  /** How far the head's middle stands from its box's middle along x and z, in metres (the pose's `outXM`, `outZM`). */
  outXM: number;
  outZM: number;
  /** The data's turn about the upright beyond the layout's, the furthest the scan tries it to either side and the scan's step, in degrees (`fallenTurnDeg`, `fallenTurnMostDeg`, `fallenTurnStepDeg`). */
  turnDeg: number;
  turnMostDeg: number;
  turnStepDeg: number;
}

/**
 * What is wrong with where a fallen head lies and how it is turned, against the bounds of the data file (the
 * lead's note n2870 of Dec 5, 2026, point 5: a test for the turn's bounds follows the look; take 7 turned the
 * left head to within 0.010 m of a plinth's box and only the script, run by hand, showed it). Nothing where its
 * skins keep `apartM` from the box of every other thing; the middle of its height stands no further than
 * `reachM` from the middle of its own box, seen from above; and its turn beyond the layout's is one the scan
 * tries: no further than `turnMostDeg` to either side, a whole count of `turnStepDeg`.
 */
export function apartFaults(apart: { leastM: number; nearest: string }, limits: ApartLimits): string[] {
  const faults: string[] = [];
  if (!(apart.leastM >= limits.apartM)) faults.push(`the head comes within ${apart.leastM.toFixed(3)} m of the box of "${apart.nearest}": the data keeps it ${limits.apartM} m off every other thing's box.`);
  const off = Math.hypot(limits.outXM, limits.outZM);
  if (off > limits.reachM + 1e-9) faults.push(`the middle of the head stands ${off.toFixed(3)} m from the middle of its box, seen from above: the data's reach is ${limits.reachM} m.`);
  if (Math.abs(limits.turnDeg) > limits.turnMostDeg) faults.push(`the head is turned ${limits.turnDeg} degrees beyond the layout's turn: the scan tries ${limits.turnMostDeg} to either side at most.`);
  const steps = limits.turnDeg / limits.turnStepDeg;
  if (Math.abs(steps - Math.round(steps)) > 1e-9) faults.push(`the head's turn of ${limits.turnDeg} degrees is no whole count of the scan's step of ${limits.turnStepDeg}: the scan did not set it.`);
  return faults;
}

/**
 * The greatest moss any point of a model's stone carries, read from its point colour (red is moss), 0 to 1. A file
 * with no mesh of the material, or whose stone has no point colour, throws.
 */
export function mossMostOf(bytes: Uint8Array, stone: string): number {
  const glb = readGlb(bytes);
  let most = -1;
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== stone) continue;
      if (prim.attributes.COLOR_0 === undefined) throw new Error(`the stone of the .glb has no COLOR_0.`);
      for (const colour of rowsOf(glb, prim.attributes.COLOR_0)) if (colour[0] > most) most = colour[0];
    }
  }
  if (most < 0) throw new Error(`the .glb has no mesh of the material "${stone}".`);
  return most;
}

/**
 * The moss the other upright heads keep (take 42, the data's `variantMossShareEach`, the record's
 * `variant.mossShare`: the share of all its moss a head's stone keeps; the far heads of `S04` are grey stone,
 * nearly bare of green, where ours bore green caps and green at the lips). What is wrong with the heads' records
 * and files against the data: a head the data has no share over 0 and up to 1 for is a fault; a record that says a
 * share says its head's own; a head whose share is not 1 (it was baked anew for it) says it at every tier, and no
 * point of its stone in that tier's file carries more moss than the share, within `tolerance` (`mostOf` reads the
 * file: `mossMostOf`). A head whose share is 1 says nothing of it. Nothing where it holds.
 */
export function otherMossFaults(table: Record<string, { tiers: Record<string, { file: string; variant?: { mossShare?: number } }> }>, shareOf: (head: string) => number | undefined, mostOf: (file: string) => number, tolerance: number): string[] {
  const faults: string[] = [];
  for (const [head, row] of Object.entries(table)) {
    const share = shareOf(head);
    if (share === undefined || !(share > 0 && share <= 1)) {
      faults.push(`"${head}": the data has no share over 0 and up to 1 of this head's moss (${String(share)})`);
      continue;
    }
    for (const [tier, record] of Object.entries(row.tiers)) {
      const said = record.variant?.mossShare;
      if (said === undefined ? share !== 1 : said !== share) faults.push(`"${head}" at ${tier}: it keeps a share of ${String(said)} of its moss, the data has ${String(share)} for this head`);
      if (share === 1) continue;
      const most = mostOf(record.file);
      if (!(most <= share + tolerance)) faults.push(`"${head}" at ${tier}: a point of its stone carries moss of ${most.toFixed(4)}, over the share of ${String(share)} the data leaves this head`);
    }
  }
  return faults;
}

/**
 * How much moss a head's stone carries, read from its point colour (red is moss): on its face and on the whole
 * stone, each a mean by area, 0 to 1. The face here is the builder's measure that the lead's note n2930 names:
 * the triangles of the stone whose own flat side looks within `faceDeg` degrees of the head's front, the file's
 * +z, at any height. A triangle's moss is the mean of its three corners'.
 */
export function mossOf(bytes: Uint8Array, stone: string, faceDeg: number): { face: number; whole: number; faceTriangles: number } {
  const glb = readGlb(bytes);
  const least = Math.cos((faceDeg * Math.PI) / 180);
  let faceArea = 0;
  let faceMoss = 0;
  let wholeArea = 0;
  let wholeMoss = 0;
  let faceTriangles = 0;
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== stone) continue;
      if (prim.attributes.COLOR_0 === undefined) throw new Error(`the stone of the .glb has no COLOR_0.`);
      const points = rowsOf(glb, prim.attributes.POSITION);
      const colours = rowsOf(glb, prim.attributes.COLOR_0);
      const corners = prim.indices === undefined ? points.map((_, i) => i) : cornersOf(glb, prim.indices);
      for (let i = 0; i + 2 < corners.length; i += 3) {
        const [a, b, c] = [points[corners[i]], points[corners[i + 1]], points[corners[i + 2]]];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const twice = Math.hypot(n[0], n[1], n[2]);
        const moss = (colours[corners[i]][0] + colours[corners[i + 1]][0] + colours[corners[i + 2]][0]) / 3;
        wholeArea += twice;
        wholeMoss += twice * moss;
        if (n[2] / Math.max(twice, 1e-12) > least) {
          faceArea += twice;
          faceMoss += twice * moss;
          faceTriangles += 1;
        }
      }
    }
  }
  return { face: faceArea > 0 ? faceMoss / faceArea : NaN, whole: wholeArea > 0 ? wholeMoss / wholeArea : NaN, faceTriangles };
}

/** The means, by area, of a stone floor's or wall's point colour on two kinds of its triangles: `top`, and `upright`. */
export interface StoneFaces { top: { moss: number; wet: number; open: number; area: number }; upright: { moss: number; wet: number; open: number; area: number } }

/**
 * A stone floor's or wall's point colour (red is moss, green is wet, blue is how open a point lies), as means by
 * area over the triangles whose own flat side looks within `leanDeg` degrees of straight up (the file's +y: its
 * top, a tread) and over those that stand within `leanDeg` degrees of upright (a riser, a wall's face). A
 * triangle's value is the mean of its three corners'. NaN where the stone has no such triangle.
 */
export function stoneFaces(bytes: Uint8Array, stone: string, leanDeg: number): StoneFaces {
  const glb = readGlb(bytes);
  const [up, flat] = [Math.cos((leanDeg * Math.PI) / 180), Math.sin((leanDeg * Math.PI) / 180)];
  const sums = { top: [0, 0, 0, 0], upright: [0, 0, 0, 0] };
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== stone) continue;
      if (prim.attributes.COLOR_0 === undefined) throw new Error(`the stone of the .glb has no COLOR_0.`);
      const points = rowsOf(glb, prim.attributes.POSITION);
      const colours = rowsOf(glb, prim.attributes.COLOR_0);
      const corners = prim.indices === undefined ? points.map((_, i) => i) : cornersOf(glb, prim.indices);
      for (let i = 0; i + 2 < corners.length; i += 3) {
        const [a, b, c] = [points[corners[i]], points[corners[i + 1]], points[corners[i + 2]]];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const twice = Math.hypot(n[0], n[1], n[2]);
        if (!(twice > 0)) continue;
        const lean = n[1] / twice;
        const into = lean > up ? sums.top : Math.abs(lean) < flat ? sums.upright : null;
        if (!into) continue;
        into[3] += twice;
        for (const k of [0, 1, 2]) into[k] += (twice * (colours[corners[i]][k] + colours[corners[i + 1]][k] + colours[corners[i + 2]][k])) / 3;
      }
    }
  }
  const of = (t: number[]): StoneFaces['top'] => ({ moss: t[3] > 0 ? t[0] / t[3] : NaN, wet: t[3] > 0 ? t[1] / t[3] : NaN, open: t[3] > 0 ? t[2] / t[3] : NaN, area: t[3] / 2 });
  return { top: of(sums.top), upright: of(sums.upright) };
}

/**
 * What is wrong with a stone floor's or wall's point colour beside `S04` (the lead's notes n3040, point 3, and
 * n3045, point 1, Dec 5, 2026: the steps were the worst of this part, their treads green and their risers as
 * light as their treads). Nothing where its upright faces lie less open than `uprightOpenMost` (a riser or a
 * wall's face sees half the sky: the bake darkens the blue there by the data file's `stoneUprightShade`), and,
 * where the walker treads on it, the moss of its top stays at `treadMossMost` or under (feet and water keep a
 * tread bare; the moss keeps to joints and edges).
 */
export function stoneFaceFaults(faces: StoneFaces, walked: boolean, uprightOpenMost: number, treadMossMost: number): string[] {
  const faults: string[] = [];
  if (!(faces.upright.area > 0) || !Number.isFinite(faces.upright.open)) faults.push('the stone has no upright triangle: the shade of its upright faces cannot be measured.');
  else if (!(faces.upright.open < uprightOpenMost)) faults.push(`the upright faces lie open ${faces.upright.open.toFixed(3)} by area: a face that sees half the sky stays under ${uprightOpenMost.toFixed(3)}.`);
  if (walked) {
    if (!(faces.top.area > 0) || !Number.isFinite(faces.top.moss)) faults.push('the stone has no triangle that looks up: the moss of its top cannot be measured.');
    else if (faces.top.moss > treadMossMost) faults.push(`the top carries moss ${faces.top.moss.toFixed(3)} by area: where the walker treads it stays at ${treadMossMost} or under.`);
  }
  return faults;
}

/** The face's window of a standing head, in the file's own frame (metres; x across the face, y up from the foot, +z the front). */
export interface FaceWindow { halfM: number; fromM: number; toM: number; insetM: number }

/**
 * How much moss a standing head's stone carries inside its face's window and on the rest of the stone, read from
 * its point colour (red is moss), each a mean by area, 0 to 1 (take 36: the data's `faceMoss` keeps the face of
 * a standing head clear, as the faces of S04 and of the sheet T-G are). A triangle lies inside when its middle
 * stands before the head's middle by more than `insetM`, no further than `halfM` less `insetM` from the middle
 * of the face, and between `fromM` and `toM` up the head, each drawn in by `insetM`: the bake fades the window's
 * edge over that width, and the measure keeps to what lies whole inside it.
 */
export function windowMossOf(bytes: Uint8Array, stone: string, window: FaceWindow): { inside: number; outside: number; insideTriangles: number } {
  const glb = readGlb(bytes);
  let [insideArea, insideMoss, outsideArea, outsideMoss, insideTriangles] = [0, 0, 0, 0, 0];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== stone) continue;
      if (prim.attributes.COLOR_0 === undefined) throw new Error(`the stone of the .glb has no COLOR_0.`);
      const points = rowsOf(glb, prim.attributes.POSITION);
      const colours = rowsOf(glb, prim.attributes.COLOR_0);
      const corners = prim.indices === undefined ? points.map((_, i) => i) : cornersOf(glb, prim.indices);
      for (let i = 0; i + 2 < corners.length; i += 3) {
        const [a, b, c] = [points[corners[i]], points[corners[i + 1]], points[corners[i + 2]]];
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const twice = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
        const moss = (colours[corners[i]][0] + colours[corners[i + 1]][0] + colours[corners[i + 2]][0]) / 3;
        const mid = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
        if (mid[2] > window.insetM && Math.abs(mid[0]) < window.halfM - window.insetM && mid[1] > window.fromM + window.insetM && mid[1] < window.toM - window.insetM) {
          insideArea += twice;
          insideMoss += twice * moss;
          insideTriangles += 1;
        } else {
          outsideArea += twice;
          outsideMoss += twice * moss;
        }
      }
    }
  }
  return { inside: insideArea > 0 ? insideMoss / insideArea : NaN, outside: outsideArea > 0 ? outsideMoss / outsideArea : NaN, insideTriangles };
}

/**
 * What is wrong with the moss on a standing head's face (take 36; `S04` and the sheet `T-G` have bare carved
 * faces, their moss on the crown, the band and the sides; in take 35's frames the far heads bore green patches
 * at the root of the nose, under the nose and on the lips). Nothing where the moss inside the face's window,
 * by area, is no more than the data's kept share (`faceMoss`, its first number) of the moss on the rest of the
 * stone, and the rest bears moss at all: a head with no moss anywhere has a clear face and is no head of S04.
 */
export function clearFaceFaults(moss: { inside: number; outside: number; insideTriangles: number }, keep: number): string[] {
  if (!(moss.insideTriangles > 0) || !Number.isFinite(moss.inside)) return ['the head has no triangle inside its face\'s window: the moss on its face cannot be measured.'];
  if (!(keep >= 0 && keep < 1)) return [`the data's share of the moss kept on the face, ${String(keep)}, is not a share under 1.`];
  const faults: string[] = [];
  if (!(moss.outside > 0)) faults.push('the stone bears no moss outside the face\'s window: the moss is gone from the whole head, not from its face.');
  if (moss.inside > keep * moss.outside) faults.push(`the face bears moss ${moss.inside.toFixed(4)} by area, the rest of the stone ${moss.outside.toFixed(4)}: the data keeps the face of a standing head to ${keep} of the rest at most.`);
  return faults;
}

/**
 * What is wrong with the moss on a fallen head's face (the lead's note n2930 of Dec 5, 2026, point 3: the faces
 * stay pale; the moss on each face stands about where take 8 had it). Nothing where the face's moss lies inside
 * the band the data file names (`fallenFaceMoss`: the least and the most).
 */
export function paleFaults(moss: { face: number; faceTriangles: number }, band: readonly number[]): string[] {
  const faults: string[] = [];
  if (!(moss.faceTriangles > 0) || !Number.isFinite(moss.face)) return ['the head has no triangle that reads as its face: its moss cannot be measured.'];
  if (moss.face > band[1]) faults.push(`the face carries moss ${moss.face.toFixed(3)} by area: the data keeps the faces pale, ${band[1]} at most.`);
  if (moss.face < band[0]) faults.push(`the face carries moss ${moss.face.toFixed(3)} by area: the data keeps ${band[0]} at least, about where take 8 had it.`);
  return faults;
}

/**
 * What is wrong with a fallen head as a thing to draw against the layout's thing (the lead's note n2570 of Dec 4,
 * 2026, ASK 2: it may rise and tilt out of its box as a dressed shape while the walker's path stays clear):
 * nothing where it is a built model of the unit with the record's file; its pose turns and never scales; the
 * head lies over by the data's tilt (the file's own upright line is lifted from flat by that much and no more)
 * and is turned about the upright as the layout turns its thing and on by the data's turn;
 * the middle of its height stands over the middle of the layout's box, raised by the data's rise; the stone's
 * lowest point lies no lower than the bed's top and no higher than `underM` under the water (each within
 * `restM`: it stands on the bed or on the silt over it, never over the water), and the stone stands half out: its top over the water, its
 * middle no deeper under it than a quarter of its own height; and no point of the stone comes nearer the
 * line of the walker's path, seen from above, than `clearM`.
 */
export function lyingFaults(thing: BuiltModel, bytes: Uint8Array, solid: LayoutSolid, unit: string, file: string, stone: string, limits: LyingLimits): string[] {
  const faults: string[] = [];
  const near = 1e-6;
  if (thing.is !== 'model' || thing.standIn !== false) faults.push('the thing is not a built model.');
  if (thing.unit !== unit || !thing.part.startsWith(`${unit}.`)) faults.push(`the thing is not a part of the unit ${unit}.`);
  if (thing.file !== file) faults.push('the thing does not name the file of the record.');
  const q = thing.pose.q;
  if (Math.abs(Math.hypot(q[0], q[1], q[2], q[3]) - 1) > 1e-9) faults.push('the pose is no plain turn: it would scale the model.');
  const lift = (Math.asin(Math.min(1, Math.max(-1, turnedAs(q, [0, 1, 0])[1]))) * 180) / Math.PI;
  if (Math.abs(lift - limits.tiltDeg) > near) faults.push(`the head does not lie as the data has it: its own upright line is lifted ${lift.toFixed(3)} degrees from flat, the data's tilt is ${limits.tiltDeg}.`);
  // the face's own line (the file's +z), seen from above: where the layout turns the thing, and on by the data's turn
  // (take 7: the head is first turned about its own long line by the data's roll; the line of the file that the roll leaves looking neither up nor down is read here, and it must look so)
  const roll = (limits.rollDeg * Math.PI) / 180;
  const face = turnedAs(q, [-Math.sin(roll), 0, Math.cos(roll)]);
  const up = (Math.asin(Math.min(1, Math.max(-1, turnedAs(q, [0, 0, 1])[1]))) * 180) / Math.PI;
  if (Math.abs(face[1]) > 1e-6) faults.push(`the head's face is not turned up as the data has it: it looks ${up.toFixed(3)} degrees up, and the data's turn about its own long line is ${limits.rollDeg}.`);
  const faces = (Math.atan2(face[0], face[2]) * 180) / Math.PI;
  const asked = (solid.turn_y_deg ?? 0) + limits.turnDeg;
  if (Math.abs(((faces - asked + 540) % 360) - 180) > 1e-4) faults.push(`the head is not turned as the data has it: its face's line stands ${faces.toFixed(3)} degrees about the upright, the layout's turn and the data's make ${asked}.`);
  const half = turnedAs(q, [0, limits.tallM / 2, 0]);
  const mid = [thing.pose.p[0] + half[0], thing.pose.p[1] + half[1], thing.pose.p[2] + half[2]];
  if (Math.abs(mid[0] - solid.centre[0] - limits.outXM) > near || Math.abs(mid[2] - solid.centre[2] - limits.outZM) > near || Math.abs(mid[1] - solid.centre[1] - limits.riseM) > near) {
    faults.push(`the middle of the head's height does not stand over the middle of the layout's box, raised by the data's ${limits.riseM} m and ${limits.outXM} m along x and ${limits.outZM} m along z off it: it stands at ${mid.map((v) => v.toFixed(3)).join(', ')}.`);
  }
  let reach: ReturnType<typeof posedReach>;
  try { reach = posedReach(thing, bytes, [stone], limits.path); } catch (e) { return [...faults, (e as Error).message]; }
  if (reach.meshes === 0) return [...faults, `the file has no mesh of the material "${stone}".`];
  if (reach.low < limits.bedTop - limits.restM || reach.low > limits.water - limits.underM + limits.restM) faults.push(`the stone does not rest on the bed or on the silt over it: its lowest point stands at ${reach.low.toFixed(3)} m, the bed's top at ${limits.bedTop.toFixed(3)} m, the water at ${limits.water.toFixed(3)} m, and the data keeps it ${limits.underM} m under the water.`);
  if (reach.high <= limits.water || (reach.low + reach.high) / 2 < limits.water - (reach.high - reach.low) / 4) faults.push(`the stone does not stand half out of the water: it reaches from ${reach.low.toFixed(3)} to ${reach.high.toFixed(3)} m, the water lies at ${limits.water.toFixed(3)} m.`);
  if (reach.fromPathM < limits.clearM) faults.push(`the stone comes within ${reach.fromPathM.toFixed(3)} m of the line of the walker's path: the data keeps it ${limits.clearM} m off.`);
  return faults;
}

/**
 * What is wrong with the other heads of the table of the made models (`others`, by the head's name in the
 * layout; the lead's note n2500 of Dec 4, 2026, point 2) against the layout and the config. Nothing where:
 * every thing of the area that is of the sample head's kind, stands unturned and is not the sample head has an
 * entry, and no other name has one; each entry holds a record for every tier, made for that thing, of the
 * tier it stands under or of a lighter one (a far head may be a lighter file), no heavier than the config's
 * count for the record's own tier and with that tier's side of maps; the heaviest record of an entry is no
 * lighter at a lighter tier; and no two heads are copies: no file, no sha256, no added seed and no lean stands
 * under two heads, each head's draws are its own by name, and each lean and count lies where the data file's
 * ranges have it (`ranges`: its `variantLeanDeg`, `variantChips`, `variantBandBreakAt`, `variantSeedMost`).
 */
export function othersFaults(
  others: Record<string, { tiers: Record<string, OtherRecord | undefined> }>,
  solids: readonly LayoutSolid[],
  keys: { solid: string; triangles: Record<string, number>; mapSide: Record<string, number> },
  tiers: readonly string[],
  full: string,
  ranges: { lean: [number, number]; chips: [number, number]; bandBreakAt: [number, number]; seedMost: number },
): string[] {
  const faults: string[] = [];
  const sample = solids.find((s) => s.name === keys.solid);
  if (!sample) return [`the layout has no thing "${keys.solid}".`];
  const due = solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
  for (const name of due) if (!Object.hasOwn(others, name)) faults.push(`"${name}" stands in the layout as the sample head does and has no built form in the table.`);
  // The tiers from the heaviest to the lightest: the one without a count first, then by the config's counts.
  const weight = (tier: string): number => (tier === full ? Infinity : keys.triangles[tier]);
  const heavyFirst = [...tiers].sort((a, b) => weight(b) - weight(a));
  const count = (r: OtherRecord): number => r.meshes.reduce((sum, m) => sum + m.triangles, 0);
  const seen = { file: new Map<string, string>(), sha: new Map<string, string>(), seed: new Map<number, string>(), lean: new Map<string, string>() };
  const once = <K>(map: Map<K, string>, key: K, name: string, what: string): void => {
    const before = map.get(key);
    if (before !== undefined && before !== name) faults.push(`"${name}" and "${before}" have the same ${what}: one is a copy of the other.`);
    map.set(key, name);
  };
  const within = (v: number, [lo, hi]: [number, number]): boolean => v >= lo && v <= hi;
  for (const [name, entry] of Object.entries(others)) {
    if (!due.includes(name)) { faults.push(`"${name}" has a built form in the table and is no unturned thing of the sample head's kind in the layout, or is the sample head.`); continue; }
    let lightest = -1;
    for (const tier of heavyFirst) {
      const r = entry.tiers[tier];
      if (!r) { faults.push(`"${name}" has no record for the tier "${tier}".`); continue; }
      const own = heavyFirst.indexOf(r.tier);
      if (own < 0) { faults.push(`the record of "${name}" under "${tier}" says it is of "${r.tier}", which is no tier of the config.`); continue; }
      if (own < heavyFirst.indexOf(tier)) faults.push(`the record of "${name}" under "${tier}" is of the heavier tier "${r.tier}".`);
      if (own < lightest) faults.push(`"${name}" draws a heavier file at "${tier}" than at a heavier tier.`);
      lightest = Math.max(lightest, own);
      if (r.layoutSolid !== name) faults.push(`the record of "${name}" under "${tier}" was made for "${r.layoutSolid}".`);
      if (r.tier !== full && !(count(r) <= keys.triangles[r.tier])) faults.push(`the model of "${name}" under "${tier}" has ${count(r)} triangles, over the config's ${keys.triangles[r.tier]} for "${r.tier}".`);
      if (r.mapSize !== keys.mapSide[r.tier]) faults.push(`the maps of "${name}" under "${tier}" are ${r.mapSize} px a side, the config has ${keys.mapSide[r.tier]} for "${r.tier}".`);
      once(seen.file, r.file, name, 'file');
      once(seen.sha, r.sha256, name, 'sha256');
      const v = r.variant;
      if (!v) { faults.push(`the record of "${name}" under "${tier}" does not say what was drawn for it.`); continue; }
      if (v.head !== name) faults.push(`the draws of the record of "${name}" under "${tier}" are those of "${v.head}".`);
      if (!(Number.isInteger(v.seedAdd) && v.seedAdd >= 1 && v.seedAdd <= ranges.seedMost)) faults.push(`"${name}" adds ${v.seedAdd} to the seed, outside 1 to ${ranges.seedMost}.`);
      if (!within(v.lean[0], ranges.lean)) faults.push(`"${name}" leans ${v.lean[0]} degrees, outside ${ranges.lean[0]} to ${ranges.lean[1]}.`);
      if (!within(v.chipCount, ranges.chips)) faults.push(`"${name}" has ${v.chipCount} spalls, outside ${ranges.chips[0]} to ${ranges.chips[1]}.`);
      if (!within(v.bandBreakAt, ranges.bandBreakAt)) faults.push(`the band of "${name}" breaks at ${v.bandBreakAt}, outside ${ranges.bandBreakAt[0]} to ${ranges.bandBreakAt[1]}.`);
      once(seen.seed, v.seedAdd, name, 'added seed');
      once(seen.lean, v.lean.join(' toward '), name, 'lean');
    }
    for (const tier of Object.keys(entry.tiers)) if (!tiers.includes(tier)) faults.push(`"${name}" has a record under "${tier}", which is no tier of the config.`);
  }
  return faults;
}
/** One record of a plinth: the stone alone, its foot at the origin, with the box's own measures as the bake wrote them. */
/** The ring carved on a plinth's front as a bake cut it: the data's `plinthRing`, `plinthRingGrooveM` and `plinthRingKept`. */
export interface PlinthRing { at: number[]; grooveM: number[]; kept: number[]; stray?: number; wound?: number }
/** A plinth's stone as its bake darkened it (take 48): under which name the file bears the maker's tone, the data's `plinthTone` and `plinthWet` as the bake had them, and the least, the mean and the greatest tone it wrote. */
export interface PlinthDark { attribute?: string; tone?: number[] | null; wet?: number[] | null; stone?: number[] | null; ring?: number[] | null }
/** The carved rings' own tones on a plinth's front, for the test of a file (take 50): the data's `plinthRing`, `plinthRingGrooveM`, `plinthRingStray` and `plinthRingTone`, and the plinth's width. */
export interface PlinthRingTone { at: readonly number[]; grooveM: readonly number[]; stray: number; tone: readonly number[]; wide: number }
export interface PlinthRecord extends TierRecord {
  plinth?: { wide: number; tall: number; deep: number; ring?: PlinthRing; dark?: PlinthDark };
  stone?: { wide: number; tall: number; deep: number };
  variant?: { head: string; seedAdd: number };
}

/** The things of the layout that an upright thing of the sample head's kind stands on: the same middle in plan, the top at that head's foot. */
export function plinthsDue(solids: readonly LayoutSolid[], sampleName: string): LayoutSolid[] {
  const sample = solids.find((s) => s.name === sampleName);
  if (!sample) return [];
  const heads = solids.filter((s) => s.kind === sample.kind && (s.turn_y_deg ?? 0) === 0 && s.size !== undefined);
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9;
  return solids.filter((s) => s.size !== undefined && s.kind !== sample.kind && heads.some((h) => near(s.centre[0], h.centre[0]) && near(s.centre[2], h.centre[2]) && near(s.centre[1] + s.size![1] / 2, h.centre[1] - h.size![1] / 2)));
}

/**
 * The ring carved on each plinth's front (head.json; take 32; the layout's note on the near left plinth:
 * carved with ripple rings): what is wrong with it. Nothing where: the data's `plinthRing` is a height of
 * its middle between 0 and 1 of the plinth's height, a radius over 0 as a part of the lesser of the plinth's
 * width and height, and a whole count of rings of 1 or more; `plinthRingGrooveM` is a width and a depth over
 * 0; `plinthRingKept` is a factor of 1 or more and a multiple over 0; on every plinth of the table the ring
 * stays on the front (its middle's height less its radius is 0 or more, plus its radius the plinth's height
 * at most) and the rings leave stone between them (the radius divided by the count is more than a ring's
 * width); and the record of every tier says the three as the data has them. Since take 49 (which wound the carving
 * into one line by my reading of `S04` then; take 50 has rings round one middle again, by the lead's ruling of
 * 1:25 PM MT, Dec 8, 2026: the layout's note names the motif "ripple rings") also: the data's `plinthRingStray` is a part
 * of a ring's radius from 0 on, so small that two neighbouring rings cannot cross (under 1 in twice the count
 * and 1); `plinthRingSpiral` is 1 or -1 (one wound line, and which way it winds) or 0 (rings); and the record of
 * every tier says both as the data has them.
 */
export function plinthRingFaults(plinths: Record<string, { tiers: Record<string, PlinthRecord | undefined> }>, ring: readonly number[], grooveM: readonly number[], kept: readonly number[], stray: number, wound: number): string[] {
  const faults: string[] = [];
  const [shareZ, shareR, count] = ring;
  if (!(ring.length === 3 && shareZ > 0 && shareZ < 1 && shareR > 0 && Number.isInteger(count) && count >= 1)) faults.push(`the data's ring of a plinth, [${ring.join(', ')}], is not a height between 0 and 1, a radius over 0 and a whole count of 1 or more`);
  if (!(grooveM.length === 2 && grooveM[0] > 0 && grooveM[1] > 0)) faults.push(`the data's cut of a ring, [${grooveM.join(', ')}] m, is not a width and a depth over 0`);
  if (!(kept.length === 2 && kept[0] >= 1 && kept[1] > 0)) faults.push(`the data's keeping of the ring's face, [${kept.join(', ')}], is not a factor of 1 or more and a multiple over 0`);
  if (!(Number.isFinite(stray) && stray >= 0 && stray < 1 / (2 * count + 1))) faults.push(`the data lets a ring's radius stray by ${String(stray)} of it: not a part from 0 on under 1 in ${String(2 * count + 1)}, so two of its ${String(count)} rings could cross`);
  if (!(wound === 1 || wound === -1 || wound === 0)) faults.push(`the data's winding of a plinth's carving, ${String(wound)}, is not 1 or -1 (one wound line) or 0 (rings)`);
  if (faults.length > 0) return faults;
  const same = (a: readonly number[] | undefined, b: readonly number[]): boolean => a !== undefined && a.length === b.length && a.every((v, i) => v === b[i]);
  for (const [name, entry] of Object.entries(plinths)) {
    for (const [tier, r] of Object.entries(entry.tiers)) {
      if (!r?.plinth) continue;
      const radius = shareR * Math.min(r.plinth.wide, r.plinth.tall);
      if (shareZ * r.plinth.tall - radius < 0 || shareZ * r.plinth.tall + radius > r.plinth.tall) faults.push(`"${name}", ${tier}: its ring of ${String(radius)} m about ${String(shareZ * r.plinth.tall)} m does not stay on a front ${String(r.plinth.tall)} m tall`);
      if (!(radius / count > grooveM[0])) faults.push(`"${name}", ${tier}: ${String(count)} rings ${String(grooveM[0])} m wide leave no stone between them inside ${String(radius)} m`);
      const said = r.plinth.ring;
      if (said === undefined) { faults.push(`"${name}", ${tier}: the record does not say how its ring was cut`); continue; }
      if (!same(said.at, ring)) faults.push(`"${name}", ${tier}: its ring is cut by [${String(said.at)}], the data has [${ring.join(', ')}]`);
      if (!same(said.grooveM, grooveM)) faults.push(`"${name}", ${tier}: its rings are cut [${String(said.grooveM)}] m wide and deep, the data has [${grooveM.join(', ')}] m`);
      if (!same(said.kept, kept)) faults.push(`"${name}", ${tier}: the ring's face was kept by [${String(said.kept)}], the data has [${kept.join(', ')}]`);
      if (said.stray !== stray) faults.push(`"${name}", ${tier}: its rings stray by ${String(said.stray)} of their radius, the data has ${String(stray)}`);
      if (said.wound !== wound) faults.push(`"${name}", ${tier}: its carving is wound by ${String(said.wound)}, the data has ${String(wound)}`);
    }
  }
  return faults;
}

/**
 * A plinth darker than its row and damp on its upright faces, as the records say it (take 48; the plinth under the
 * near left head of `S04` is dark wet stone, darkest at the water, where a plinth in its row's own colour stood as
 * pale as the head on it). What is wrong. Nothing where: the data's `plinthTone` is two numbers over 0 and up to 1
 * (the maker's tone at the plinth's foot and at its top) and `plinthWet` two shares from 0 to 1 (the wet added on an
 * upright face at the foot and at the top); and the record of every tier of every plinth says its dark: the file's
 * row of the tone under the data's name for it, the two lists as the data has them, and a least, a mean and a
 * greatest tone that rise and lie between the lesser and the greater of the data's two within `tolerance`.
 * Since take 50 (the rings made to read by the groove: the stone between the rings pale, a groove's floor dark, as the
 * near left plinth of `S04` has pale worn ridges between dark troughs), where `ringTone` is given: it is the tone of
 * the stone between the rings and the tone of a groove's floor, each over 0 and up to 1, the first the greater, and
 * two shares of a groove's depth that rise, from 0 to 1; the record says it as the data has it; and the least and the
 * greatest tone of the stone may reach as far as the ring's two as well.
 */
export function plinthDarkFaults(plinths: Record<string, { tiers: Record<string, PlinthRecord | undefined> }>, tone: readonly number[], wet: readonly number[], row: string, tolerance: number, ringTone: readonly number[] | null = null): string[] {
  const faults: string[] = [];
  if (!(tone.length === 2 && tone.every((v) => Number.isFinite(v) && v > 0 && v <= 1))) faults.push(`the data's tone of a plinth, [${tone.join(', ')}], is not two numbers over 0 and up to 1`);
  if (ringTone !== null && !(ringTone.length === 4 && ringTone.every((v) => Number.isFinite(v)) && ringTone[1] > 0 && ringTone[0] > ringTone[1] && ringTone[0] <= 1 && ringTone[2] >= 0 && ringTone[3] > ringTone[2] && ringTone[3] <= 1)) faults.push(`the data's tones of a plinth's carved rings, [${ringTone.join(', ')}], are not a tone of the stone between the rings over a tone of a groove's floor, both over 0 and up to 1, and two shares of the groove's depth that rise`);
  if (!(wet.length === 2 && wet.every((v) => Number.isFinite(v) && v >= 0 && v <= 1))) faults.push(`the data's wet of a plinth's upright faces, [${wet.join(', ')}], is not two shares from 0 to 1`);
  if (faults.length > 0) return faults;
  const same = (a: readonly number[] | null | undefined, b: readonly number[]): boolean => Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i]);
  const [least, most] = [Math.min(...tone, ...(ringTone ?? []).slice(0, 2)), Math.max(...tone, ...(ringTone ?? []).slice(0, 2))];
  for (const [name, entry] of Object.entries(plinths)) {
    for (const [tier, r] of Object.entries(entry.tiers)) {
      if (!r?.plinth) continue;
      const said = r.plinth.dark;
      if (said === undefined) { faults.push(`"${name}", ${tier}: the record does not say how its stone was darkened`); continue; }
      if (said.attribute !== row) faults.push(`"${name}", ${tier}: its tone stands under "${String(said.attribute)}", the data names the row "${row}"`);
      if (!same(said.tone, tone)) faults.push(`"${name}", ${tier}: its stone was darkened by [${String(said.tone)}], the data has [${tone.join(', ')}]`);
      if (!same(said.wet, wet)) faults.push(`"${name}", ${tier}: its upright faces were wetted by [${String(said.wet)}], the data has [${wet.join(', ')}]`);
      if (ringTone !== null && !same(said.ring, ringTone)) faults.push(`"${name}", ${tier}: its carved rings were toned by [${String(said.ring)}], the data has [${ringTone.join(', ')}]`);
      const s = said.stone;
      if (!(Array.isArray(s) && s.length === 3 && s.every((v) => Number.isFinite(v)) && s[0] <= s[1] && s[1] <= s[2])) faults.push(`"${name}", ${tier}: the record names no least, mean and greatest tone of its stone that rise: ${JSON.stringify(s ?? null)}`);
      else if (s[0] < least - tolerance || s[2] > most + tolerance) faults.push(`"${name}", ${tier}: its stone's tones run from ${String(s[0])} to ${String(s[2])}, the data has them from ${String(least)} to ${String(most)}`);
    }
  }
  return faults;
}

/**
 * A plinth darker than its row and damp on its upright faces, held on the file itself (take 48). A plinth's file has
 * its foot at 0 and stands `tall` high. What is wrong on the mesh of `material`: it is missing, or bears no row of
 * the tone under `row`, no point colour, or no point on an upright face; a point's tone stands further than
 * `toneTolerance` from the data's at its height (`tone`: at the foot and at the top, straight between); or a point
 * on an upright face (its normal's upward part no more than `uprightMost`) is drier than the data's wet at its height
 * (`wet`: at the foot and at the top, straight between; the green of the point colour) by more than `wetTolerance`.
 * A face may be wetter: the top's own wet and the stone's hollows add to it. Since take 50, where `ring` is given
 * (the carved rings' own tones): a point of the front that lies within the outermost ring (its radius with the
 * rings' stray and a groove's width added) may bear, in place of the tone at its height, any tone from a groove's
 * floor to the stone between the rings; and it is wrong if no such point bears the pale tone of the stone between
 * the rings, or none the dark tone of a groove's floor: the rings would then read by their shadow alone, faint.
 */
export function plinthDampFaults(bytes: Uint8Array, material: string, row: string, tone: readonly number[], wet: readonly number[], tall: number, uprightMost: number, toneTolerance: number, wetTolerance: number, ring: PlinthRingTone | null = null): string[] {
  if (!(tall > 0)) return [`the plinth's height, ${String(tall)} m, is not over 0.`];
  if (!(uprightMost > 0 && uprightMost < 1 && toneTolerance > 0 && wetTolerance > 0)) return [`the data's measures for the test of a plinth's dark, ${String(uprightMost)}, ${String(toneTolerance)} and ${String(wetTolerance)}, are not a share between 0 and 1 and two numbers over 0.`];
  const glb = readGlb(bytes);
  const faults: string[] = [];
  let found = false;
  let [points, offTone, upright, dry, pale, dark] = [0, 0, 0, 0, 0, 0];
  const [ringY, ringR] = ring === null ? [0, 0] : [ring.at[0] * tall, ring.at[1] * Math.min(ring.wide, tall) * (1 + ring.stray) + ring.grooveM[0]];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material) continue;
      found = true;
      const [t, colour, normal] = [prim.attributes[row], prim.attributes.COLOR_0, prim.attributes.NORMAL];
      if (t === undefined) { faults.push(`the mesh of "${material}" has no ${row}: the page draws the plinth in its row's own colour alone.`); continue; }
      if (colour === undefined || normal === undefined) { faults.push(`the mesh of "${material}" has no point colour or no normals: its wet cannot be read.`); continue; }
      const [at, tones, colours, normals] = [rowsOf(glb, prim.attributes.POSITION), rowsOf(glb, t), rowsOf(glb, colour), rowsOf(glb, normal)];
      if (tones.length !== at.length || colours.length !== at.length || normals.length !== at.length) { faults.push(`the rows of "${material}" do not hold a number for every one of its ${at.length} points.`); continue; }
      for (let i = 0; i < at.length; i += 1) {
        const h = Math.min(Math.max(at[i][1] / tall, 0), 1);
        points += 1;
        const carved = ring !== null && at[i][2] > 0 && Math.hypot(at[i][0], at[i][1] - ringY) < ringR && tones[i][0] >= ring.tone[1] - toneTolerance && tones[i][0] <= ring.tone[0] + toneTolerance;
        if (carved && ring !== null) {
          if (tones[i][0] >= ring.tone[0] - toneTolerance) pale += 1;
          if (tones[i][0] <= ring.tone[1] + toneTolerance) dark += 1;
        } else if (Math.abs(tones[i][0] - (tone[0] + (tone[1] - tone[0]) * h)) > toneTolerance) offTone += 1;
        if (Math.abs(normals[i][1]) > uprightMost) continue;
        upright += 1;
        if (colours[i][1] < wet[0] + (wet[1] - wet[0]) * h - wetTolerance) dry += 1;
      }
    }
  }
  if (!found) return [`the file has no mesh of the material "${material}".`];
  if (faults.length > 0) return faults;
  if (offTone > 0) faults.push(`${offTone} of ${points} points of "${material}" bear a tone that is not the data's at their height (${String(tone[0])} at the foot, ${String(tone[1])} at the top).`);
  if (ring !== null && pale === 0) faults.push(`no point of "${material}" within the carved rings bears the tone of the stone between the rings (${String(ring.tone[0])}): the rings read by their shadow alone.`);
  if (ring !== null && dark === 0) faults.push(`no point of "${material}" within the carved rings bears the tone of a groove's floor (${String(ring.tone[1])}): the rings read by their shadow alone.`);
  if (upright === 0) faults.push(`no point of "${material}" stands on an upright face: the plinth's wet cannot be read.`);
  if (dry > 0) faults.push(`${dry} of ${upright} points on the upright faces of "${material}" are drier than the data's wet at their height (${String(wet[0])} at the foot, ${String(wet[1])} at the top).`);
  return faults;
}

/**
 * What is wrong with the plinths of the table of the made models (`plinths`, by the plinth's name in the
 * layout; the lead's note n2500 of Dec 4, 2026, point 3) against the layout and the config. Nothing where:
 * every thing of the area that an upright head stands on has an entry, and no other name has one; each entry
 * holds a record for every tier, made for that thing, of the tier it stands under or of a lighter one, no
 * heavier than the config's count for the record's own tier and with that tier's side of maps; each record
 * says it is a plinth, as wide, tall and deep as the layout's box; and no file and no sha256 stands under two.
 */
export function plinthFaults(
  plinths: Record<string, { tiers: Record<string, PlinthRecord | undefined> }>,
  solids: readonly LayoutSolid[],
  keys: { solid: string; triangles: Record<string, number>; mapSide: Record<string, number> },
  tiers: readonly string[],
  full: string,
  dueGiven?: readonly LayoutSolid[],
  as: BlockWords = PLINTH_WORDS,
): string[] {
  const faults: string[] = [];
  if (!solids.some((s) => s.name === keys.solid)) return [`the layout has no thing "${keys.solid}".`];
  const due = dueGiven ?? plinthsDue(solids, keys.solid);
  for (const s of due) if (!Object.hasOwn(plinths, s.name)) faults.push(`"${s.name}" ${as.due} and has no built form in the table.`);
  const weight = (tier: string): number => (tier === full ? Infinity : keys.triangles[tier]);
  const heavyFirst = [...tiers].sort((a, b) => weight(b) - weight(a));
  const seen = { file: new Map<string, string>(), sha: new Map<string, string>() };
  const once = (map: Map<string, string>, key: string, name: string, what: string): void => {
    const before = map.get(key);
    if (before !== undefined && before !== name) faults.push(`"${name}" and "${before}" have the same ${what}: one is a copy of the other.`);
    map.set(key, name);
  };
  for (const [name, entry] of Object.entries(plinths)) {
    const solid = due.find((s) => s.name === name);
    if (!solid) { faults.push(`"${name}" has a built form among the ${as.table} and ${as.notDue}.`); continue; }
    const size = solid.size ?? [0, 0, 0];
    let lightest = -1;
    for (const tier of heavyFirst) {
      const r = entry.tiers[tier];
      if (!r) { faults.push(`"${name}" has no record for the tier "${tier}".`); continue; }
      const own = heavyFirst.indexOf(r.tier);
      if (own < 0) { faults.push(`the record of "${name}" under "${tier}" says it is of "${r.tier}", which is no tier of the config.`); continue; }
      if (own < heavyFirst.indexOf(tier)) faults.push(`the record of "${name}" under "${tier}" is of the heavier tier "${r.tier}".`);
      if (own < lightest) faults.push(`"${name}" draws a heavier file at "${tier}" than at a heavier tier.`);
      lightest = Math.max(lightest, own);
      if (r.layoutSolid !== name) faults.push(`the record of "${name}" under "${tier}" was made for "${r.layoutSolid}".`);
      const count = r.meshes.reduce((sum, m) => sum + m.triangles, 0);
      if (r.tier !== full && !(count <= keys.triangles[r.tier])) faults.push(`the model of "${name}" under "${tier}" has ${count} triangles, over the config's ${keys.triangles[r.tier]} for "${r.tier}".`);
      if (r.mapSize !== keys.mapSide[r.tier]) faults.push(`the maps of "${name}" under "${tier}" are ${r.mapSize} px a side, the config has ${keys.mapSide[r.tier]} for "${r.tier}".`);
      once(seen.file, r.file, name, 'file');
      once(seen.sha, r.sha256, name, 'sha256');
      const b = as.box(r);
      if (!b) { faults.push(`the record of "${name}" under "${tier}" does not say that it is a ${as.one}.`); continue; }
      if (Math.abs(b.wide - size[0]) > 1e-9 || Math.abs(b.tall - size[1]) > 1e-9 || Math.abs(b.deep - size[2]) > 1e-9) faults.push(`the ${as.one} of "${name}" under "${tier}" is ${b.wide} by ${b.tall} by ${b.deep} m, its box ${size[0]} by ${size[1]} by ${size[2]} m.`);
      if (r.variant && r.variant.head !== name) faults.push(`the draws of the record of "${name}" under "${tier}" are those of "${r.variant.head}".`);
    }
    for (const tier of Object.keys(entry.tiers)) if (!tiers.includes(tier)) faults.push(`"${name}" has a record under "${tier}", which is no tier of the config.`);
  }
  return faults;
}

/**
 * What is wrong with a plinth as a thing to draw against the layout's thing: nothing where it is a built model
 * of the unit with the record's file; its pose turns and never scales and leaves the plinth upright; and every
 * point of the file's stone, posed, stands inside the layout's box, turned as the layout turns it, by no more
 * than `outM` (a plinth is cut inside its box: the head's roots lie on that box), and reaches each face of it
 * within `fillM`.
 */
export function standingFaults(thing: BuiltModel, bytes: Uint8Array, solid: LayoutSolid, unit: string, file: string, stone: string, outM: number, fillM: number, one = 'plinth'): string[] {
  const faults: string[] = [];
  const size = solid.size ?? [0, 0, 0];
  if (thing.is !== 'model' || thing.standIn !== false) faults.push('the thing is not a built model.');
  if (thing.unit !== unit || !thing.part.startsWith(`${unit}.`)) faults.push(`the thing is not a part of the unit ${unit}.`);
  if (thing.file !== file) faults.push('the thing does not name the file of the record.');
  const q = thing.pose.q;
  if (Math.abs(Math.hypot(q[0], q[1], q[2], q[3]) - 1) > 1e-9) faults.push('the pose is no plain turn: it would scale the model.');
  if (Math.abs(turnedAs(q, [0, 1, 0])[1] - 1) > 1e-9) faults.push(`the ${one} does not stand upright.`);
  let glb: Glb;
  try { glb = readGlb(bytes); } catch (e) { return [...faults, (e as Error).message]; }
  const half = (-(solid.turn_y_deg ?? 0) * Math.PI) / 360;
  const back = [0, Math.sin(half), 0, Math.cos(half)];
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  let meshes = 0;
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== stone) continue;
      meshes += 1;
      for (const point of rowsOf(glb, prim.attributes.POSITION)) {
        const w = turnedAs(q, point);
        const d = turnedAs(back, [w[0] + thing.pose.p[0] - solid.centre[0], w[1] + thing.pose.p[1] - solid.centre[1], w[2] + thing.pose.p[2] - solid.centre[2]]);
        for (const k of [0, 1, 2]) { min[k] = Math.min(min[k], d[k]); max[k] = Math.max(max[k], d[k]); }
      }
    }
  }
  if (meshes === 0) return [...faults, `the file has no mesh of the material "${stone}".`];
  for (const k of [0, 1, 2]) {
    if (min[k] < -size[k] / 2 - outM || max[k] > size[k] / 2 + outM) faults.push(`the ${one}'s stone stands out of the layout's box along its ${'xyz'[k]}: ${min[k].toFixed(3)} to ${max[k].toFixed(3)} m about its middle.`);
    if (min[k] > -size[k] / 2 + fillM || max[k] < size[k] / 2 - fillM) faults.push(`the ${one}'s stone does not fill the layout's box along its ${'xyz'[k]}: ${min[k].toFixed(3)} to ${max[k].toFixed(3)} m about its middle.`);
  }
  return faults;
}
/** The words a table of blocks of cut stone is checked in: the plinths, or the stone floors and walls. */
export interface BlockWords {
  table: string; one: string; due: string; notDue: string;
  box: (r: PlinthRecord) => { wide: number; tall: number; deep: number } | undefined;
}
const PLINTH_WORDS: BlockWords = { table: 'plinths', one: 'plinth', due: 'bears a head in the layout', notDue: 'bears no head in the layout', box: (r) => r.plinth };
const STONE_WORDS: BlockWords = { table: 'stone floors and walls', one: 'stone floor or wall', due: 'is a stone floor or wall of the layout', notDue: 'is no stone floor or wall of the layout', box: (r) => r.stone };

/**
 * The numbers a kind of stone floor or wall has of its own (head.json, `stoneOwnEach`): one entry for each kind
 * the config counts, in the config's order, and an entry names only numbers the data file has, each of the
 * common number's own make (a number for a number, a list for a list). Returns what is wrong; nothing where the
 * data file names no such numbers.
 */
export function stoneOwnFaults(numbers: Record<string, { v?: unknown }>, kinds: readonly string[]): string[] {
  const own = numbers.stoneOwnEach?.v;
  if (own === undefined) return [];
  if (!Array.isArray(own) || own.length !== kinds.length) return [`stoneOwnEach holds ${Array.isArray(own) ? own.length : 'no'} entries; the config counts ${kinds.length} kinds of floors and solids.`];
  const faults: string[] = [];
  own.forEach((entry: unknown, i: number) => {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) { faults.push(`stoneOwnEach: the entry of the kind "${kinds[i]}" is no set of numbers by their names.`); return; }
    for (const [key, value] of Object.entries(entry)) {
      const common = numbers[key]?.v;
      if (common === undefined || key === 'stoneOwnEach') faults.push(`stoneOwnEach names "${key}" for the kind "${kinds[i]}": the data file has no such number.`);
      else if (typeof value !== typeof common || Array.isArray(value) !== Array.isArray(common)) faults.push(`stoneOwnEach: "${key}" of the kind "${kinds[i]}" is not of the common number's make.`);
    }
  });
  return faults;
}

/**
 * The maker's tone on the stone of a floor or a wall (take 43; head.json, `stoneSlabTone`, the common number or
 * the kind's own of `stoneOwnEach`): the flags of the way of `S04` stand one darker, one paler, with dark joints,
 * where one tone on every point drew the way as one even pale sheet. What is wrong with it on the mesh of
 * `material` in one file. `slabTone` is the data's list for the thing's kind: a slab's least tone and its
 * greatest, the tone at a joint's middle as a share of the slab's, the reach of that in metres, the tone of the
 * courses under the top, and how far the slow noise moves the tone (a share). Where every tone stands at 1 and
 * the cloud at 0 the mesh carries no such row. Else it carries one, no point darker than the darkest the list can
 * give (the lesser of a joint's middle on the darkest slab and the courses under the top, clouded down) and none
 * paler than the palest (the greater of the palest slab and the courses under the top, clouded up), and its
 * darkest and palest point lie at least half the run between a slab's least and greatest tone apart: the slabs
 * differ.
 */
export function stoneToneFaults(bytes: Uint8Array, material: string, row: string, slabTone: unknown, tolerance: number): string[] {
  if (!Array.isArray(slabTone) || slabTone.length !== 6 || !slabTone.every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0)) return [`the data's tone of the slabs for "${material}", ${JSON.stringify(slabTone)}, is not six numbers, none under 0.`];
  const [slabLeast, slabMost, joint, reachM, under, cloud] = slabTone as number[];
  if (!(slabLeast <= slabMost) || !(slabLeast > 0) || !(under > 0) || !(joint > 0 && joint <= 1) || !(reachM > 0) || !(cloud < 1)) return [`the data's tone of the slabs for "${material}", ${JSON.stringify(slabTone)}, does not run from a least over 0 to a greatest, with a joint's share over 0 and at most 1, a reach over 0, a tone under the top over 0 and a cloud under 1.`];
  if (slabLeast === 1 && slabMost === 1 && joint === 1 && under === 1 && cloud === 0) return toneFaults(bytes, material, row, null, tolerance);
  const bounds = [Math.min(slabLeast * joint, under) * (1 - cloud), Math.max(slabMost, under) * (1 + cloud)];
  const faults = toneFaults(bytes, material, row, bounds, tolerance, true, false);
  if (faults.length > 0) return faults;
  const glb = readGlb(bytes);
  let [least, most] = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
  for (const mesh of glb.json.meshes ?? []) {
    for (const prim of mesh.primitives) {
      if (glb.json.materials?.[prim.material ?? -1]?.name !== material || prim.attributes[row] === undefined) continue;
      for (const r of rowsOf(glb, prim.attributes[row])) { least = Math.min(least, r[0]); most = Math.max(most, r[0]); }
    }
  }
  const apart = (slabMost - slabLeast) / 2;
  if (!(most - least >= apart)) faults.push(`the tones of "${material}" run from ${least.toFixed(4)} to ${most.toFixed(4)}: the data has its slabs' own tones ${slabLeast} to ${slabMost} apart, and half of that is not reached: the slabs do not differ.`);
  return faults;
}

/**
 * Which row of the look a stone floor or wall wears, as the bake's data file has it (head.json, `stoneRowEach`
 * and `stoneAgainstM`; variants.py, stone_row, reads the same): the key under the data file's `materials` that
 * the thing's kind has. A thing that is no floor takes the row of the first floor, in the layout's order, whose
 * box lies within `againstM` of its own (the largest of the three gaps along the axes, unturned), where that
 * floor's row is another than the first floor kind's: the flight's side walls wear the steps' row.
 */
export function stoneRowKey(thing: LayoutSolid, things: readonly LayoutSolid[], floors: readonly string[], kinds: readonly string[], each: readonly string[], againstM: number): string {
  const gap = (a: LayoutSolid, b: LayoutSolid): number => Math.max(...[0, 1, 2].map((i) => Math.abs(a.centre[i] - b.centre[i]) - ((a.size?.[i] ?? 0) + (b.size?.[i] ?? 0)) / 2));
  if (!floors.includes(thing.kind)) {
    for (const other of things) {
      const row = each[kinds.indexOf(other.kind)];
      if (floors.includes(other.kind) && row !== each[0] && gap(thing, other) <= againstM) return row;
    }
  }
  return each[kinds.indexOf(thing.kind)];
}

/**
 * What is wrong with the list of rows by kind (head.json, `stoneRowEach`): one entry for each kind the config
 * counts, in the config's order, each a key of the data file's `materials` that names a row.
 */
export function stoneRowFaults(each: unknown, kinds: readonly string[], materials: Record<string, unknown>): string[] {
  if (!Array.isArray(each) || each.length !== kinds.length) return [`stoneRowEach holds ${Array.isArray(each) ? each.length : 'no'} entries; the config counts ${kinds.length} kinds of floors and solids.`];
  return each.flatMap((key: unknown, i: number) => (typeof key === 'string' && typeof materials[key] === 'string' ? [] : [`stoneRowEach: the entry of the kind "${kinds[i]}" names no row of the data file's materials.`]));
}

/**
 * The stone floors and walls of an area (the lead's notes n2550 and n2570, Dec 4, 2026: the steps, the paved way
 * and the wings out of their grey boxes): its things of a kind the config counts among the unit's floors or
 * solids, that are not of the sample head's kind, bear no head, and are not named by the config as no floor.
 */
export function stonesDue(solids: readonly LayoutSolid[], sampleName: string, kinds: readonly string[], noFloor: readonly string[]): LayoutSolid[] {
  const sample = solids.find((s) => s.name === sampleName);
  if (!sample) return [];
  const bears = new Set(plinthsDue(solids, sampleName).map((s) => s.name));
  return solids.filter((s) => s.size !== undefined && kinds.includes(s.kind) && s.kind !== sample.kind && !bears.has(s.name) && !noFloor.includes(s.name));
}

/**
 * What is wrong with the stone floors and walls of the table of the made models (`stones`, by the thing's name
 * in the layout) against the layout and the config: as `plinthFaults` holds the plinths, with the stone floors
 * and walls as the things that are due. A thing that is due and has no entry is named too: the test beside the
 * scene's code holds each such thing to its row of the parts register, where it still reads a stand-in.
 */
export function stoneFaults(
  stones: Record<string, { tiers: Record<string, PlinthRecord | undefined> }>,
  solids: readonly LayoutSolid[],
  keys: { solid: string; triangles: Record<string, number>; mapSide: Record<string, number> },
  tiers: readonly string[],
  full: string,
  kinds: readonly string[],
  noFloor: readonly string[],
): string[] {
  return plinthFaults(stones, solids, keys, tiers, full, stonesDue(solids, keys.solid, kinds, noFloor), STONE_WORDS);
}

/** What the check of a bed under the unit's water holds it to (the data's `bed`, the layout and the config). */
export interface BedLimits {
  /** The top of the water over the bed, in metres. */
  water: number;
  /** By how much at most the silt falls under the top of the bed's box, in metres. */
  dipMostM: number;
  /** Within which distance of a thing that stands on the bed, or of a laid head, the silt lies at the box's top, in metres. */
  nearM: number;
  /** How far at least under the box's top the highest corner of a broken stone lies, in metres. */
  stoneUnderTopM: number;
  /** The material names: the silt, then the broken stone. */
  materials: readonly [string, string];
  /** The things of the layout that stand in the water on the bed. */
  stands: readonly LayoutSolid[];
  /** Where the scene lays a fallen head off its box: its name, its place in plan (x, z) and its reach about that place, in metres. */
  laid: readonly { name: string; at: readonly [number, number]; reachM: number }[];
}

/**
 * What is wrong with a bed under the unit's water (`bed.py`) as a thing to draw, against its own box of the
 * layout. Nothing where: it is a built model of the unit and the whole of its part (`part`), never scaled and
 * turned about the upright alone; its file holds the silt and the broken stone and no other skin; no point of
 * it stands out of the box, so that nothing of it rises over the height the layout gives the bed, on which
 * other things are built; the silt reaches the box's top and its four sides, covers the box's whole plan once
 * with no face that looks down, falls under the top by the data's hollow at most, and lies at the top beside
 * every thing that stands in the water on it and under every laid head; the broken stone stays under the box's
 * top by the data's margin; and the whole lies under the water.
 */
export function bedFaults(thing: BuiltModel, bytes: Uint8Array, solid: LayoutSolid, unit: string, part: string, file: string, limits: BedLimits): string[] {
  const faults: string[] = [];
  const near = 1e-4;
  const size = solid.size;
  if (!size) return [`"${solid.name}" of world/layout.json has no size.`];
  const top = solid.centre[1] + size[1] / 2;
  const foot = solid.centre[1] - size[1] / 2;
  if (thing.is !== 'model' || thing.standIn !== false) faults.push('the bed is not a built model.');
  if (thing.unit !== unit || thing.part !== part || thing.piece !== undefined) faults.push(`the bed is not the whole of its own part of the unit ${unit}.`);
  if (thing.file !== file) faults.push('the bed does not name the file of its record.');
  const q = thing.pose.q;
  if (Math.abs(Math.hypot(q[0], q[1], q[2], q[3]) - 1) > 1e-9) faults.push('the bed\'s pose is no plain turn: it would scale the model.');
  if (Math.abs(turnedAs(q, [0, 1, 0])[1] - 1) > 1e-9) faults.push('the bed does not lie flat: its pose turns it off the upright.');
  let glb: Glb;
  try { glb = readGlb(bytes); } catch (e) { return [...faults, (e as Error).message]; }
  const skins = (glb.json.meshes ?? []).flatMap((mesh) => mesh.primitives.map((prim) => glb.json.materials?.[prim.material ?? -1]?.name ?? ''));
  if (skins.join('|') !== limits.materials.join('|')) faults.push(`the bed's file holds the skins ${skins.join(', ')}: it should hold the silt and the broken stone, ${limits.materials.join(', ')}.`);
  // a place of the world in a thing's own plan, and how far it lies from that plan (nothing inside it)
  const inPlan = (s: LayoutSolid, x: number, z: number): [number, number] => {
    const a = ((s.turn_y_deg ?? 0) * Math.PI) / 180;
    const dx = x - s.centre[0];
    const dz = z - s.centre[2];
    return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)];
  };
  const away = (s: LayoutSolid, x: number, z: number): number => {
    const [lx, lz] = inPlan(s, x, z);
    return Math.hypot(Math.max(0, Math.abs(lx) - (s.size?.[0] ?? 0) / 2), Math.max(0, Math.abs(lz) - (s.size?.[2] ?? 0) / 2));
  };
  let silt = 0;
  let broken = 0;
  let out = 0;
  let high = -Infinity;
  let siltHigh = -Infinity;
  let brokenHigh = -Infinity;
  let down = 0;
  let covered = 0;
  let deep = 0;
  const reach = [Infinity, -Infinity, Infinity, -Infinity];
  const beside = new Set<string>();
  try {
    for (const mesh of glb.json.meshes ?? []) {
      for (const prim of mesh.primitives) {
        const skin = glb.json.materials?.[prim.material ?? -1]?.name ?? '';
        const points = rowsOf(glb, prim.attributes.POSITION).map((point) => {
          const w = turnedAs(q, point);
          return [w[0] + thing.pose.p[0], w[1] + thing.pose.p[1], w[2] + thing.pose.p[2]];
        });
        for (const p of points) {
          const [lx, lz] = inPlan(solid, p[0], p[2]);
          if (Math.abs(lx) > size[0] / 2 + near || Math.abs(lz) > size[2] / 2 + near || p[1] > top + near || p[1] < foot - near) out += 1;
          high = Math.max(high, p[1]);
          if (skin !== limits.materials[0]) continue;
          reach[0] = Math.min(reach[0], lx);
          reach[1] = Math.max(reach[1], lx);
          reach[2] = Math.min(reach[2], lz);
          reach[3] = Math.max(reach[3], lz);
          siltHigh = Math.max(siltHigh, p[1]);
        }
        if (skin === limits.materials[1]) {
          broken += points.length;
          for (const p of points) brokenHigh = Math.max(brokenHigh, p[1]);
        }
        if (skin !== limits.materials[0]) continue;
        silt += points.length;
        if (prim.indices === undefined) {
          faults.push('the silt has no list of its faces.');
          continue;
        }
        // the faces: the file holds their points' numbers as whole numbers of 16 bits, which `rowsOf` gives as parts of one
        const index = rowsOf(glb, prim.indices).map((row) => Math.round(row[0] * 65535));
        const sheet = new Set<number>();
        for (let i = 0; i + 2 < index.length; i += 3) {
          const a = points[index[i]];
          const b = points[index[i + 1]];
          const c = points[index[i + 2]];
          if (!a || !b || !c) throw new Error('a face of the silt names a point the file does not hold.');
          // how much of the plan the face covers, seen from above: under nought, it looks down
          const up = ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])) / 2;
          if (up < -1e-9) down += 1;
          if (up <= 1e-9) continue;
          covered += up;
          sheet.add(index[i]).add(index[i + 1]).add(index[i + 2]);
        }
        for (const i of sheet) {
          const p = points[i];
          if (p[1] < top - limits.dipMostM - near) deep += 1;
          if (p[1] >= top - near) continue;
          for (const s of limits.stands) if (away(s, p[0], p[2]) < limits.nearM - near) beside.add(s.name);
          for (const l of limits.laid) if (Math.hypot(p[0] - l.at[0], p[2] - l.at[1]) - l.reachM < limits.nearM - near) beside.add(l.name);
        }
      }
    }
  } catch (e) { return [...faults, (e as Error).message]; }
  if (silt === 0 || broken === 0) return [...faults, 'the bed has no silt or no broken stone.'];
  if (out > 0) faults.push(`${out} points of the bed stand out of its box of the layout.`);
  if (Math.abs(siltHigh - top) > near) faults.push(`the silt does not reach the top of its box: it stands at ${siltHigh.toFixed(3)} m, the box's top at ${top.toFixed(3)} m.`);
  if (Math.abs(reach[0] + size[0] / 2) > near || Math.abs(reach[1] - size[0] / 2) > near || Math.abs(reach[2] + size[2] / 2) > near || Math.abs(reach[3] - size[2] / 2) > near) faults.push('the silt does not reach the four sides of its box.');
  if (down > 0) faults.push(`${down} faces of the silt look down.`);
  if (Math.abs(covered - size[0] * size[2]) > 1e-3) faults.push(`the silt does not cover the plan of its box once: ${covered.toFixed(3)} of ${(size[0] * size[2]).toFixed(3)} square metres.`);
  if (deep > 0) faults.push(`${deep} points of the silt fall further under the box's top than the data's ${limits.dipMostM} m.`);
  for (const name of beside) faults.push(`the silt falls away beside "${name}", which stands or lies on the bed.`);
  if (brokenHigh > top - limits.stoneUnderTopM + near) faults.push(`a broken stone stands nearer the box's top than the data's ${limits.stoneUnderTopM} m: its highest corner at ${brokenHigh.toFixed(3)} m, the top at ${top.toFixed(3)} m.`);
  if (high >= limits.water) faults.push(`the bed does not lie under the water: its top stands at ${high.toFixed(3)} m, the water at ${limits.water.toFixed(3)} m.`);
  return faults;
}
