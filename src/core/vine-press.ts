import type * as THREE from 'three';
import { carryBox, validPress, type BuiltModel } from './draw.ts';

type Sphere = NonNullable<BuiltModel['carryPress']>[number];

/** Canonical order also breaks ties between equal displacements with different slopes. */
export function carrySpheres(models: readonly BuiltModel[]): Sphere[] {
  const spheres: Sphere[] = [];
  for (const { carryPress } of models) {
    if (Array.isArray(carryPress)) for (const s of carryPress) if (validPress(s)) spheres.push(s);
  }
  return spheres.sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1] || a.at[2] - b.at[2] || a.radiusM - b.radiusM);
}

const smooth = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const slope = (t: number) => t <= 0 || t >= 1 ? 0 : 6 * t * (1 - t);

function fieldOf(thing: BuiltModel, spheres: readonly Sphere[]) {
  const box = carryBox(thing);
  if (!box) return null;
  const { at: [cx, cy, cz], size: [w, h, d] } = box;
  const left = cx - w / 2, right = cx + w / 2, bottom = cy - h / 2, top = cy + h / 2;
  const loZ = cz - d / 2, hiZ = cz + d / 2;
  const sx = 1.5 * d, sy = 2 * d;
  const contacts: { x: number; y: number; rx: number; ry: number; depth: number }[] = [];
  for (const sphere of spheres) {
    if (!validPress(sphere)) continue;
    const { at: [x, y, z], radiusM: r } = sphere;
    const rx = r + d / 3, ry = r + 2 * d / 3;
    if (x <= left - rx - sx || x >= right + rx + sx || y <= bottom - ry - sy || y >= top + ry + sy) continue;
    const depth = Math.min(1.5 * d, Math.max(0, hiZ + r + d / 32 - z)) * smooth((z - (loZ - d)) / d);
    if (depth > 0) contacts.push({ x, y, rx, ry, depth });
  }
  return contacts.length ? { left, right, bottom, top, loZ, hiZ, d, sx, sy, contacts } : null;
}

type Field = NonNullable<ReturnType<typeof fieldOf>>;
const directions = ['normal', 'tangent'] as const;

// For z' = z - f the last row of the Jacobian is (-fx, -fy, 1-fz).
// Carry the tangent by that matrix and the normal by its inverse transpose, up to scale.
// 1-fz >= 1/2, so handedness is unchanged. Never merge the two sides of a seam.
function turnFrame(g: THREE.BufferGeometry, i: number, fx: number, fy: number, fz: number): void {
  const k = 1 - fz;
  for (const name of directions) {
    const a = g.getAttribute(name);
    if (!a) continue;
    let x = a.getX(i), y = a.getY(i), z = a.getZ(i);
    if (name === 'normal') {
      x = k * x + fx * z;
      y = k * y + fy * z;
    } else z = k * z - fx * x - fy * y;
    const length = Math.hypot(x, y, z);
    if (length > 0) a.setXYZ(i, x / length, y / length, z / length);
  }
}

/** Clone on the first moved corner only. A reused clone starts from the file, including authored directions. */
function bend(rest: THREE.BufferGeometry, prior: THREE.BufferGeometry | undefined, field: Field) {
  const { left, right, bottom, top, loZ, hiZ, d, sx, sy, contacts } = field;
  const p = rest.getAttribute('position');
  if (!p || !(p.array instanceof Float32Array) || p.itemSize !== 3) return null;
  const bounds = rest.boundingBox;
  if (bounds && (bounds.max.x < left || bounds.min.x > right || bounds.max.y <= bottom ||
      bounds.min.y >= top || bounds.max.z < loZ || bounds.min.z > hiZ)) return null;
  let out: THREE.BufferGeometry | null = null;
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (x < left || x > right || y <= bottom || y >= top || z < loZ || z > hiZ) continue;
    let best = 0, dx = 0, dy = 0, dz = 0;
    for (const s of contacts) {
      const push = s.depth - (hiZ - z) / 2;
      if (push <= best) continue;
      const tx = (Math.abs(x - s.x) - s.rx) / sx, ty = (Math.abs(y - s.y) - s.ry) / sy;
      const wx = 1 - smooth(tx), wy = 1 - smooth(ty);
      const amount = push * wx * wy;
      if (amount <= best) continue;
      best = amount;
      dx = -push * wy * slope(tx) * Math.sign(x - s.x) / sx;
      dy = -push * wx * slope(ty) * Math.sign(y - s.y) / sy;
      dz = wx * wy / 2;
    }
    if (!best) continue;
    if (!out) {
      out = prior ?? rest.clone();
      for (const name of ['position', ...directions]) {
        const a = out.getAttribute(name);
        if (!a) continue;
        if (prior) a.array.set(rest.getAttribute(name).array);
        a.needsUpdate = true;
      }
    }
    const u = 2 * (y - bottom) / d, v = (top - y) / d;
    const pin = smooth(u) * smooth(v);
    const pinY = (2 * slope(u) * smooth(v) - smooth(u) * slope(v)) / d;
    out.getAttribute('position').setZ(i, z - best * pin);
    turnFrame(out, i, dx * pin, dy * pin + best * pinY, dz * pin);
  }
  out?.computeBoundingBox();
  out?.computeBoundingSphere();
  return out;
}

// The authored coordinates must already be in metres of the world. Check the whole path
// through the placed file, not the host scene above it. Do not bend only half of a seam.
function inPlace(mesh: THREE.Mesh, root?: THREE.Object3D): boolean {
  if ((mesh as THREE.SkinnedMesh).isSkinnedMesh || (mesh as THREE.InstancedMesh).isInstancedMesh ||
      mesh.morphTargetInfluences?.length) return false;
  for (let node: THREE.Object3D | null = mesh; node; node = node.parent) {
    if (node.matrixAutoUpdate) {
      const { position: p, quaternion: q, scale: s } = node;
      if (p.x !== 0 || p.y !== 0 || p.z !== 0 || q.x !== 0 || q.y !== 0 || q.z !== 0 ||
          Math.abs(q.w) !== 1 || s.x !== 1 || s.y !== 1 || s.z !== 1) return false;
    } else if (node.matrix.elements.some((v, i) => v !== (i % 5 === 0 ? 1 : 0))) return false;
    if (node === root) return true;
  }
  return root === undefined;
}

/** One owner per placement; the original geometry remains shared and untouched. */
export class VinePress {
  private readonly rest = new Map<THREE.Mesh, THREE.BufferGeometry>();
  private readonly copies = new Map<THREE.Mesh, THREE.BufferGeometry>();
  private key = '';
  private signature = '';

  constructor(meshes: Iterable<THREE.Mesh>, root?: THREE.Object3D) {
    const all = [...meshes];
    if (all.some(m => !inPlace(m, root))) return;
    for (const mesh of all) this.rest.set(mesh, mesh.geometry);
  }

  apply(thing: BuiltModel, spheres: readonly Sphere[]): string {
    const field = spheres.length && this.rest.size ? fieldOf(thing, spheres) : null;
    const key = field ? JSON.stringify(field) : '';
    if (key === this.key) return this.signature;
    this.key = key;
    this.signature = '';
    for (const [mesh, rest] of this.rest) {
      const prior = this.copies.get(mesh);
      const next = field && bend(rest, prior, field);
      if (next) {
        this.signature = key;
        this.copies.set(mesh, next);
        mesh.geometry = next;
      } else if (prior) {
        mesh.geometry = rest;
        this.copies.delete(mesh);
        prior.dispose();
      }
    }
    return this.signature;
  }

  dispose(): void {
    for (const [mesh, copy] of this.copies) {
      mesh.geometry = this.rest.get(mesh)!;
      copy.dispose();
    }
    this.copies.clear();
    this.rest.clear();
    this.signature = this.key = '';
  }
}
