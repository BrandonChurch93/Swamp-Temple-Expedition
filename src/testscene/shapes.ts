// The unit shapes of the heavy test scene's pieces. Plain test pieces: nothing here ships.
import * as THREE from 'three';
import { Stream } from '../core/random.ts';
import type { PieceKind } from './pieces.ts';

/** A tube along a centre line. `radius(t, angle)` may make it lumpy; the frame is fixed by a side vector, never guessed. */
function tube(line: (t: number) => [number, number, number], radius: (t: number, angle: number) => number, segments: number, radial: number, side: [number, number, number], uvScale: [number, number]): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const sideV = new THREE.Vector3(...side);
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    p.set(...line(t));
    q.set(...line(Math.min(1, t + 1e-3)));
    tan.copy(q).sub(p);
    if (tan.lengthSq() < 1e-12) {
      q.set(...line(Math.max(0, t - 1e-3)));
      tan.copy(p).sub(q);
    }
    tan.normalize();
    a.copy(sideV).addScaledVector(tan, -sideV.dot(tan)).normalize();
    b.crossVectors(tan, a).normalize();
    for (let j = 0; j <= radial; j += 1) {
      const ang = (j / radial) * Math.PI * 2;
      const r = radius(t, ang);
      positions.push(p.x + (a.x * Math.cos(ang) + b.x * Math.sin(ang)) * r, p.y + (a.y * Math.cos(ang) + b.y * Math.sin(ang)) * r, p.z + (a.z * Math.cos(ang) + b.z * Math.sin(ang)) * r);
      uvs.push((j / radial) * uvScale[0], t * uvScale[1]);
    }
  }
  const row = radial + 1;
  for (let i = 0; i < segments; i += 1) {
    for (let j = 0; j < radial; j += 1) {
      const k = i * row + j;
      indices.push(k, k + 1, k + row, k + 1, k + row + 1, k + row);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  // The seam: the first and last vertex of each ring share a place; give them one normal.
  const n = g.getAttribute('normal') as THREE.BufferAttribute;
  for (let i = 0; i <= segments; i += 1) {
    const first = i * row;
    const last = first + radial;
    const x = n.getX(first) + n.getX(last);
    const y = n.getY(first) + n.getY(last);
    const z = n.getZ(first) + n.getZ(last);
    const l = Math.hypot(x, y, z) || 1;
    n.setXYZ(first, x / l, y / l, z / l);
    n.setXYZ(last, x / l, y / l, z / l);
  }
  return g;
}

function leafClump(stream: Stream): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const c = new THREE.Vector3();
  const u = new THREE.Vector3();
  const v = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  for (let i = 0; i < 500; i += 1) {
    // A place inside the flattened ball.
    do c.set(stream.range(-1, 1), stream.range(-1, 1), stream.range(-1, 1)); while (c.lengthSq() > 1);
    c.y *= 0.55;
    u.set(stream.range(-1, 1), stream.range(-0.35, 0.35), stream.range(-1, 1)).normalize();
    v.set(stream.range(-1, 1), stream.range(-0.35, 0.35), stream.range(-1, 1));
    v.addScaledVector(u, -v.dot(u)).normalize();
    const w = stream.range(0.07, 0.16);
    const h = stream.range(0.07, 0.16);
    nrm.crossVectors(u, v).normalize();
    if (nrm.y < 0) nrm.negate();
    const base = positions.length / 3;
    for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      positions.push(c.x + u.x * w * su + v.x * h * sv, c.y + u.y * w * su + v.y * h * sv, c.z + u.z * w * su + v.z * h * sv);
      normals.push(nrm.x, nrm.y, nrm.z);
      uvs.push(su * 0.5 + 0.5, sv * 0.5 + 0.5);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  return g;
}

/** The unit shape of a kind, as SHAPES in pieces.ts words it. */
export function shapeOf(kind: PieceKind, leafStream: Stream): THREE.BufferGeometry {
  switch (kind) {
    case 'trunk':
      return tube((t) => [0, -1.2 + t * 23.2, 0], (t, a) => {
        const h = Math.max(0, -1.2 + t * 23.2);
        return (0.55 + 0.85 * Math.exp(-h / 1.7)) * (1 + 0.16 * Math.exp(-h / 2.2) * Math.sin(5 * a + 0.3 * h));
      }, 44, 64, [1, 0, 0], [6, 14]);
    case 'root':
      return tube((t) => [t, 1 - 1.55 * Math.pow(t, 1.5) + 0.25 * Math.sin(Math.PI * t), 0.05 * Math.sin(4 * t)], (t) => 0.075 - 0.05 * t, 32, 12, [0, 0, 1], [1, 5]);
    case 'plank':
    case 'beam':
      return new THREE.BoxGeometry(1, 1, 1, 2, 1, 6);
    case 'post': {
      const g = new THREE.BoxGeometry(1, 1, 1, 1, 6, 1);
      g.translate(0, -0.5, 0);
      return g;
    }
    case 'vine':
      return tube((t) => [0.02 * Math.sin(7 * t) * 25, -t, 0.02 * Math.sin(5 * t + 1) * 25], () => 0.5, 64, 8, [1, 0, 0], [1, 24]);
    case 'drape':
      return tube((t) => [t - 0.5, -0.3 * (1 - (2 * t - 1) * (2 * t - 1)) - 0.02 * Math.sin(9 * t), 0], () => 0.009, 64, 8, [0, 0, 1], [1, 24]);
    case 'moss':
      return tube((t) => [0, -t, 0], (t) => 0.5 - 0.42 * t, 12, 4, [1, 0, 0], [1, 3]);
    case 'leaves':
      return leafClump(leafStream);
    case 'log':
      return tube((t) => [t - 0.5, 0, 0], () => 0.5, 12, 16, [0, 1, 0], [2, 6]);
    case 'branch':
      return tube((t) => [t - 0.5, 0, 0.06 * Math.sin(Math.PI * t)], (t) => 0.5 - 0.3 * t, 24, 10, [0, 1, 0], [1, 8]);
    case 'fungus': {
      const g = new THREE.CylinderGeometry(1, 0.8, 0.25, 16, 1, false, 0, Math.PI);
      return g;
    }
  }
}
