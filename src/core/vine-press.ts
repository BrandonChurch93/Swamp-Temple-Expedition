import type * as THREE from 'three';
import { carryBox, validPress, type BuiltModel } from './draw.ts';

type Sphere = NonNullable<BuiltModel['carryPress']>[number];
const active = (s: Sphere) => validPress(s) && s.strength !== 0;

/** Canonical order also breaks ties between equal displacements with different slopes. */
export function carrySpheres(models: readonly BuiltModel[]): Sphere[] {
  const spheres: Sphere[] = [];
  for (const { carryPress } of models) {
    if (Array.isArray(carryPress)) for (const s of carryPress) if (active(s)) spheres.push(s);
  }
  return spheres.sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1] || a.at[2] - b.at[2] ||
    a.radiusM - b.radiusM || (a.strength ?? 1) - (b.strength ?? 1) ||
    Number(a.depthOnly === true) - Number(b.depthOnly === true));
}

const smooth = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const slope = (t: number) => t <= 0 || t >= 1 ? 0 : 6 * t * (1 - t);

function fieldOf(thing: BuiltModel, spheres: readonly Sphere[]) {
  const box = carryBox(thing);
  if (!box) return null;
  const { at: [cx, cy, cz], size: [w, h, d] } = box;
  const left = cx - w / 2, right = cx + w / 2, bottom = cy - h / 2, top = cy + h / 2;
  const loZ = cz - d / 2, hiZ = cz + d / 2;
  const side = thing.yieldsToCarry === 'left';
  // Spread a sideways movement over the right three quarters. A quarter-width limit
  // keeps the greatest displacement slope at or below one half, even on full contact.
  const sx = side ? 3 * w / 4 : 1.5 * d, sy = 2 * d;
  const contacts: { x: number; y: number; rx: number; ry: number; depth: number; strength: number }[] = [];
  for (const sphere of spheres) {
    if (!active(sphere) || (side && sphere.depthOnly)) continue;
    const { at: [x, y, z], radiusM: r, strength = 1 } = sphere;
    const rx = r + d / 3, ry = r + 2 * d / 3;
    if (x <= left - rx - sx || x >= right + rx + sx || y <= bottom - ry - sy || y >= top + ry + sy) continue;
    // A stem moves as one between its pins. Fade only as the sphere clears an end.
    const weight = side ? strength : strength * smooth(1 - Math.max(0, bottom - y, y - top) / r);
    if (!weight) continue;
    const distance = hiZ + r + d / 32 - z;
    if (distance <= 0) continue;
    const pressure = side
      ? Math.min(w / 4, 1.5 * d, Math.max(0, right - x + r + d / 32))
        * smooth((x - left + r + d / 2) / d) * smooth(distance / (0.8 * d))
      : Math.min(1.5 * d, distance);
    const depth = pressure * smooth((z - (loZ - d)) / d);
    if (depth > 0) contacts.push({ x, y: side ? y : 0, rx, ry, depth, strength: weight });
  }
  return contacts.length ? { left, right, bottom, top, loZ, hiZ, d, sx, sy, side, contacts } : null;
}

type Field = NonNullable<ReturnType<typeof fieldOf>>;
const directions = ['normal', 'tangent'] as const;

// For z' = z - f the last row of the Jacobian is (-fx, -fy, 1-fz).
// For x' = x - f the first row is (1-fx, -fy, 0) and z stays fixed.
// Carry the tangent by that matrix and the normal by its inverse transpose, up to scale.
// In either case the determinant is at least 1/2, so handedness is unchanged. Never merge the two sides of a seam.
function turnFrame(g: THREE.BufferGeometry, i: number, fx: number, fy: number, fz: number, side: boolean): void {
  const k = 1 - (side ? fx : fz);
  for (const name of directions) {
    const a = g.getAttribute(name);
    if (!a) continue;
    let x = a.getX(i), y = a.getY(i), z = a.getZ(i);
    if (side) {
      if (name === 'normal') {
        y = k * y + fy * x;
        z = k * z;
      } else x = k * x - fy * y;
    } else if (name === 'normal') {
      x = k * x + fx * z;
      y = k * y + fy * z;
    } else z = k * z - fx * x - fy * y;
    const length = Math.hypot(x, y, z);
    if (length > 0) a.setXYZ(i, x / length, y / length, z / length);
  }
}

/** Clone on the first moved corner only. A reused clone starts from the file, including authored directions. */
function bend(rest: THREE.BufferGeometry, prior: THREE.BufferGeometry | undefined, field: Field) {
  const { left, right, bottom, top, loZ, hiZ, d, sx, sy, side, contacts } = field;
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
      // Scale after the depth offset so recessed corners fade at the same rate.
      const push = (side ? s.depth : s.depth - (hiZ - z) / 2) * s.strength;
      if (push <= best) continue;
      const tx = side ? (right - x) / sx : (Math.abs(x - s.x) - s.rx) / sx;
      const ty = side ? (Math.abs(y - s.y) - s.ry) / sy : 0;
      const wx = 1 - smooth(tx), wy = 1 - smooth(ty);
      const amount = push * wx * wy;
      if (amount <= best) continue;
      best = amount;
      dx = push * wy * slope(tx) * (side ? 1 : -Math.sign(x - s.x)) / sx;
      dy = side ? -push * wx * slope(ty) * Math.sign(y - s.y) / sy : 0;
      dz = side ? 0 : wx * wy / 2 * s.strength;
    }
    if (!best) continue;
    // Keep the header fixed where the door strands attach at the lintel.
    const u = 2 * (y - bottom) / d, v = (top - y) / d - (side ? 1 : 0);
    const pin = smooth(u) * smooth(v);
    if (!pin) continue;
    if (!out) {
      out = prior ?? rest.clone();
      for (const name of ['position', ...directions]) {
        const a = out.getAttribute(name);
        if (!a) continue;
        if (prior) a.array.set(rest.getAttribute(name).array);
        a.needsUpdate = true;
      }
    }
    const pinY = (2 * slope(u) * smooth(v) - smooth(u) * slope(v)) / d;
    const moved = out.getAttribute('position');
    if (side) moved.setX(i, x - best * pin);
    else moved.setZ(i, z - best * pin);
    turnFrame(out, i, dx * pin, dy * pin + best * pinY, dz * pin, side);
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
