// Reads a binary glTF 2 file for the tests of built models: its header, its JSON, and the points and triangles of its meshes.
import { readFileSync } from 'node:fs';

export interface Glb {
  magic: string; version: number;
  json: {
    extensionsUsed?: string[]; extensionsRequired?: string[];
    materials?: { name: string }[]; nodes?: { name?: string; mesh?: number; children?: number[]; translation?: number[]; rotation?: number[]; scale?: number[] }[];
    scene?: number; scenes?: { nodes: number[] }[];
    meshes: { primitives: { attributes: Record<string, number>; indices?: number; material?: number }[] }[];
    accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string; min?: number[]; max?: number[] }[];
    bufferViews: { byteOffset?: number; byteLength: number; byteStride?: number }[];
  };
  bin: Buffer;
}

export function readGlb(path: string): Glb {
  const data = readFileSync(path);
  const magic = data.toString('latin1', 0, 4); const version = data.readUInt32LE(4);
  const jsonLength = data.readUInt32LE(12);
  const json = JSON.parse(data.toString('utf8', 20, 20 + jsonLength)) as Glb['json'];
  const binStart = 20 + jsonLength; const binLength = data.readUInt32LE(binStart);
  return { magic, version, json, bin: data.subarray(binStart + 8, binStart + 8 + binLength) };
}

/** A point turned by a turn (x, y, z, w). */
function turned(q: number[], v: number[]): number[] {
  const [x, y, z, w] = q;
  const t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])];
  return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]];
}

/**
 * The lowest and highest corner of everything in the file as it stands there: every point of every shape, placed
 * and turned as each node above it says. `only` names one node: then that node and what hangs under it alone.
 */
export function boundsOf(glb: Glb, only?: string): { min: number[]; max: number[] } {
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  const nodes = glb.json.nodes ?? [];
  const walk = (index: number, place: (v: number[]) => number[], counted: boolean): void => {
    const node = nodes[index];
    const here = (v: number[]): number[] => {
      const t = node.translation ?? [0, 0, 0];
      return place(turned(node.rotation ?? [0, 0, 0, 1], v).map((c, i) => c + t[i]));
    };
    const counts = counted || node.name === only;
    if (counts && node.mesh !== undefined) for (const prim of glb.json.meshes[node.mesh].primitives) {
      const acc = glb.json.accessors[prim.attributes.POSITION]; const view = glb.json.bufferViews[acc.bufferView];
      const stride = view.byteStride ?? 12; const p0 = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      for (let n = 0; n < acc.count; n += 1) {
        const p = here([0, 4, 8].map((o) => glb.bin.readFloatLE(p0 + n * stride + o)));
        for (let i = 0; i < 3; i += 1) { min[i] = Math.min(min[i], p[i]); max[i] = Math.max(max[i], p[i]); }
      }
    }
    for (const child of node.children ?? []) walk(child, here, counts);
  };
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  const roots = glb.json.scenes?.[glb.json.scene ?? 0]?.nodes ?? nodes.map((_, i) => i).filter((i) => !children.has(i));
  for (const root of roots) walk(root, (v) => v, only === undefined);
  return { min, max };
}

/**
 * Every point of one node and of what hangs under it, as it stands in the file, placed and turned as each node
 * above it says. `wears` leaves out the shapes whose surface it does not name.
 */
export function pointsOf(glb: Glb, only: string, wears: (material: string) => boolean = () => true): number[][] {
  const out: number[][] = [];
  const nodes = glb.json.nodes ?? [];
  const walk = (index: number, place: (v: number[]) => number[], counted: boolean): void => {
    const node = nodes[index];
    const here = (v: number[]): number[] => {
      const t = node.translation ?? [0, 0, 0];
      return place(turned(node.rotation ?? [0, 0, 0, 1], v).map((c, i) => c + t[i]));
    };
    const counts = counted || node.name === only;
    if (counts && node.mesh !== undefined) for (const prim of glb.json.meshes[node.mesh].primitives) {
      if (!wears((glb.json.materials ?? [])[prim.material ?? -1]?.name ?? '')) continue;
      const acc = glb.json.accessors[prim.attributes.POSITION]; const view = glb.json.bufferViews[acc.bufferView];
      const stride = view.byteStride ?? 12; const p0 = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      for (let n = 0; n < acc.count; n += 1) out.push(here([0, 4, 8].map((o) => glb.bin.readFloatLE(p0 + n * stride + o))));
    }
    for (const child of node.children ?? []) walk(child, here, counts);
  };
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  const roots = glb.json.scenes?.[glb.json.scene ?? 0]?.nodes ?? nodes.map((_, i) => i).filter((i) => !children.has(i));
  for (const root of roots) walk(root, (v) => v, false);
  return out;
}

/** Every triangle of the file as nine numbers. */
export function trianglesOf(glb: Glb): Float32Array {
  const out: number[] = [];
  for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
    const pa = glb.json.accessors[prim.attributes.POSITION]; const pv = glb.json.bufferViews[pa.bufferView];
    const stride = pv.byteStride ?? 12; const p0 = (pv.byteOffset ?? 0) + (pa.byteOffset ?? 0);
    const point = (i: number): number[] => [0, 4, 8].map((o) => glb.bin.readFloatLE(p0 + i * stride + o));
    if (prim.indices === undefined) { for (let i = 0; i < pa.count; i += 1) out.push(...point(i)); continue; }
    const ia = glb.json.accessors[prim.indices]; const iv = glb.json.bufferViews[ia.bufferView]; const i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
    for (let i = 0; i < ia.count; i += 1) {
      const index = ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + i * 4) : ia.componentType === 5123 ? glb.bin.readUInt16LE(i0 + i * 2) : glb.bin.readUInt8(i0 + i);
      out.push(...point(index));
    }
  }
  return new Float32Array(out);
}

/** Whether a ray from a point along a direction meets any of the triangles. */
export function rayMeets(tris: Float32Array, from: number[], dir: number[]): boolean {
  for (let t = 0; t < tris.length; t += 9) {
    const e1 = [tris[t + 3] - tris[t], tris[t + 4] - tris[t + 1], tris[t + 5] - tris[t + 2]];
    const e2 = [tris[t + 6] - tris[t], tris[t + 7] - tris[t + 1], tris[t + 8] - tris[t + 2]];
    const h = [dir[1] * e2[2] - dir[2] * e2[1], dir[2] * e2[0] - dir[0] * e2[2], dir[0] * e2[1] - dir[1] * e2[0]];
    const a = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
    if (Math.abs(a) < 1e-12) continue;
    const s = [from[0] - tris[t], from[1] - tris[t + 1], from[2] - tris[t + 2]];
    const u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / a;
    if (u < 0 || u > 1) continue;
    const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
    const v = (dir[0] * q[0] + dir[1] * q[1] + dir[2] * q[2]) / a;
    if (v < 0 || u + v > 1) continue;
    if ((e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / a > 1e-6) return true;
  }
  return false;
}
