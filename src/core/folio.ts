// A moving part of the single open journal (02-SUBJECT, Journal; SP9). The two delivered
// files share page coordinates and ink tone, NOT tessellation or the height of the curls.
import * as THREE from 'three';
import type { BuiltModel } from './draw.ts';

type Turn = NonNullable<BuiltModel['folio']>;
type Point = [number, number]; // across, down the page, in mm

export function sameFolio(a?: Turn, b?: Turn): boolean {
  return a === b || !!(a && b && a.yawDeg === b.yawDeg && a.bowRad === b.bowRad &&
    a.leafGapM === b.leafGapM && a.inkLiftM === b.inkLiftM && a.doorScale === b.doorScale &&
    a.centre.every((v, i) => v === b.centre[i]) && a.inkColour.every((v, i) => v === b.inkColour[i]));
}

// Intersect one ink triangle with a leaf strip. The strips bend independently, so a
// long stroke must not take a shortcut through the paper as it turns.
function cut(points: Point[], x: number, side: number): Point[] {
  const out: Point[] = [];
  let a = points[points.length - 1];
  for (const b of points) {
    if ((a[0] - x) * (b[0] - x) < 0) out.push([x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])]);
    if ((b[0] - x) * side >= 0) out.push(b);
    a = b;
  }
  return out;
}

// SP9. The file gives two sets of three strokes, side by side. Keep the angular
// samples of each stroke but bind them round ONE centre. Fit their radii to the
// real round-stone-door.glb at 1:25: door and relief, surround, lip and seat.
// Join both edges of each stroke at the same samples so the pieces don't overlap.
function gateDrawing(scale: number) {
  const bands = new Map<number, Set<number>>();
  function take(p: THREE.Vector3) {
    const door = p.x < 103.35;
    const dx = (p.x - (door ? 67.275 : 139.425)) * 0.975, dz = p.z - 54;
    const r = Math.hypot(dx, dz);
    const radius = door ? (r > 25 ? 1300 : r > 12 ? 1015 : 830) : (r > 25 ? 425 : r > 12 ? 285 : 205);
    if (!bands.has(radius)) bands.set(radius, new Set());
    // Weld coincident edges (Float32 positions in the world, far from the origin).
    bands.get(radius)!.add(Math.round(Math.atan2(dz, dx) * 100) / 100);
  }
  function write(stroke: (triangle: Point[]) => void) {
    if (bands.size !== 6) throw new Error('The journal lacks the strokes of the door and socket.');
    for (const [radius, angles] of bands) {
      const seat = radius === 205;
      const half = radius > 425 ? 27 : 10; // half the pen width in full-size mm
      const pairs: { angle: number; inside: Point; outside: Point }[] = [];
      const add = (angle: number, inside: Point, outside: Point) => pairs.push({ angle, inside, outside });
      for (const angle of angles) {
        const c = Math.cos(angle), s = Math.sin(angle);
        // Leave room in the 410 mm seat for the four square keyways.
        if (seat && Math.min(Math.abs(c), Math.abs(s)) < 0.21) continue;
        add(angle, [(radius - half) * c, (radius - half) * s], [(radius + half) * c, (radius + half) * s]);
      }
      if (seat) for (let quarter = -2; quarter < 2; quarter++) {
        const angle = quarter * Math.PI / 2, c = Math.cos(angle), s = Math.sin(angle);
        const at = (x: number, z: number): Point => [x * c - z * s, x * s + z * c];
        // ±30 mm wide about the axis; the gate's cut runs to radius 235 mm.
        for (const side of [-1, 1]) {
          add(angle + side * 0.18, at(Math.sqrt(195 ** 2 - 20 ** 2), side * 20), at(Math.sqrt(215 ** 2 - 40 ** 2), side * 40));
          add(angle + side * 0.13, at(225, side * 20), at(245, side * 40));
        }
      }
      pairs.sort((a, b) => a.angle - b.angle);
      const onPage = ([x, z]: Point): Point => [103.35 + x * scale, 54 + z * scale];
      let prev = pairs[pairs.length - 1];
      for (const next of pairs) {
        stroke([onPage(prev.inside), onPage(next.inside), onPage(prev.outside)]);
        stroke([onPage(prev.outside), onPage(next.inside), onPage(next.outside)]);
        prev = next;
      }
    }
  }
  return { take, write };
}

// The stop palm, then the smaller carved figure on its foot. Dimensions of the two
// silhouettes in mm, not type, a texture or a mark in the camera's coordinates.
function signs() {
  const palm = new THREE.Shape();
  palm.moveTo(-17, -55);
  palm.lineTo(-18, -44);
  palm.bezierCurveTo(-25, -35, -29, -21, -43, -7);
  palm.bezierCurveTo(-48, 0, -42, 7, -34, 2);
  palm.lineTo(-23, -8);
  for (const [x, tip, lean] of [[-23, 46, -6], [-10, 56, -1], [3, 51, 3], [16, 36, 7]]) {
    palm.lineTo(x + lean, tip - 5);
    palm.bezierCurveTo(x + lean, tip + 2, x + lean + 10, tip + 2, x + lean + 10, tip - 5);
    palm.lineTo(x + 11, 5);
  }
  palm.bezierCurveTo(29, -24, 20, -32, 17, -43);
  palm.lineTo(17, -55);
  palm.closePath();
  const idol = new THREE.Shape([
    [-22,-34], [-22,-28], [-16,-25], [-21,-16], [-21,-5], [-10,0],
    [-16,6], [-16,18], [-20,22], [-20,29], [-7,29], [-5,34], [5,34],
    [7,29], [20,29], [20,22], [16,18], [16,6], [10,0], [21,-5],
    [21,-16], [16,-25], [22,-28], [22,-34],
  ].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const side of [-1, 1]) {
    const eye = new THREE.Path();
    eye.absellipse(7 * side, 12, 4, 2, 0, Math.PI * 2, true, 0);
    idol.holes.push(eye);
    const arm = new THREE.Path();
    arm.moveTo(14 * side, -6);
    arm.lineTo(12 * side, -13);
    arm.lineTo(3 * side, -15);
    arm.lineTo(3 * side, -10);
    arm.closePath();
    idol.holes.push(arm);
  }
  return { palm, idol };
}

export function bindFolio(root: THREE.Object3D, f: Turn) {
  const paper = root.getObjectsByProperty('isMesh', true).find((o) => String(o.userData.name ?? o.name).endsWith('journal-paper')) as THREE.Mesh | undefined;
  if (!paper || Array.isArray(paper.material)) throw new Error('The journal lacks its paper.');
  const material: THREE.Material = paper.material;
  const original: THREE.BufferGeometry = paper.geometry;
  const index = original.index, pos = original.getAttribute('position'), tone = original.getAttribute('_tone');
  if (!index || !pos || !tone) throw new Error('The journal lacks its indexed paper and ink.');
  const page = new THREE.Group();
  page.name = 'folio';
  page.position.fromArray(f.centre);
  page.rotation.y = THREE.MathUtils.degToRad(f.yawDeg);
  const unlay = page.quaternion.clone().invert();
  const local = (i: number) => new THREE.Vector3().fromBufferAttribute(pos, i).sub(page.position).applyQuaternion(unlay).multiplyScalar(1000);
  // Measured sections in mm above the layout centre. The film file has four
  // loose leaves a side; the light file carries the drawing on the stack.
  let top = -Infinity;
  for (let i = 0; i < pos.count; i++) top = Math.max(top, (pos.getY(i) - f.centre[1]) * 1000);
  const film = top > 50;
  const x = [0, 4, 16, 25, 35, 45, 55, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 186];
  const y = film ? [-20, -9, 18, 30, 41, 47, 52, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 52, 50, 48, 46]
    : [-20, -10, 11, 21, 30, 33, 36, 38, 38, 38, 38, 38, 38, 38, 38, 38, 38, 35, 32, 29, 27];
  const z = [-145, -111, 111, 145];
  const width = x[x.length - 1];
  const keep: number[] = [];
  const marks: { strip: number; u: number; z: number }[] = [];
  const gate = gateDrawing(f.doorScale);
  function stroke(points: Point[]) {
    for (let j = 0; j < x.length - 1; j++) {
      const clipped = cut(cut(points, x[j], 1), x[j + 1], -1);
      for (let k = 2; k < clipped.length; k++) {
        for (const [s, down] of [clipped[0], clipped[k - 1], clipped[k]]) {
          marks.push({ strip: j, u: (s - x[j]) / (x[j + 1] - x[j]), z: down });
        }
      }
    }
  }
  // The maker's .187 tone also occurs at a few edges. Take only full triangles
  // of that tone above the right stack, not those edges or the left drawing.
  for (let i = 0; i < index.count; i += 3) {
    const ids = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    const tri = ids.every((id) => tone.getX(id) === Math.fround(0.187)) ? ids.map(local) : [];
    if (!tri.length || tri.some((p) => p.x < 30 || p.y < 20)) {
      keep.push(...ids);
      continue;
    }
    if (tri[0].z > 0) tri.forEach(gate.take);
    else stroke(tri.map((p) => [p.x, p.z]));
  }
  gate.write(stroke);
  if (!marks.length) throw new Error('The journal lacks its right-hand drawing.');
  const stack = original.clone();
  stack.setIndex(keep);
  paper.geometry = stack;
  root.add(page);
  const ink = new THREE.MeshStandardMaterial({ color: new THREE.Color(...f.inkColour), roughness: 1, side: THREE.FrontSide });
  const owned = [stack];
  function add(name: string, geometry: THREE.BufferGeometry, material: THREE.Material) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = paper!.castShadow;
    mesh.receiveShadow = paper!.receiveShadow;
    page.add(mesh);
    owned.push(geometry);
    return geometry;
  }
  function sheet(name: string) {
    const g = add(name, new THREE.BufferGeometry(), material);
    const faces: number[] = [], shades: number[] = [], masks: number[] = [], uv: number[] = [];
    for (let i = 0; i < x.length; i++) for (let j = 0; j < z.length; j++) {
      const a = i * z.length + j;
      if (i && j) faces.push(a - z.length - 1, a - z.length, a - 1, a - 1, a - z.length, a);
      shades.push(i === 0 || i === x.length - 1 || j === 0 || j === z.length - 1 ? 0.46 : 0.85);
      masks.push(0, 0, 1, 1);
      uv.push(x[i] / width, (z[j] - z[0]) / (z[z.length - 1] - z[0]));
    }
    g.setIndex(faces);
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(shades.length * 3), 3));
    g.setAttribute('_tone', new THREE.Float32BufferAttribute(shades, 1));
    g.setAttribute('color', new THREE.Float32BufferAttribute(masks, 4));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    return g;
  }
  const last = sheet('last-page'), leaf = sheet('turning-leaf');
  const art = add('drawing', new THREE.BufferGeometry(), ink);
  art.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(marks.length * 3), 3));
  const { palm, idol } = signs();
  for (const [name, shape, down] of [['stop-palm', palm, -50], ['idol', idol, 61]] as const) {
    const g = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2).scale(0.001, 0.001, 0.001);
    add(name, g.translate(0.108, y[7] / 1000 + f.inkLiftM, down / 1000), ink);
  }
  function refresh(g: THREE.BufferGeometry) {
    g.getAttribute('position').needsUpdate = true;
    g.computeVertexNormals();
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }
  const angleAt = (s: number, t: number) => Math.PI * t + f.bowRad * Math.sin(Math.PI * t) * (1 - 2 * s / width);
  function lay(g: THREE.BufferGeometry, t: number) {
    const p = g.getAttribute('position');
    for (let i = 0; i < x.length; i++) {
      const angle = angleAt(x[i], t);
      const lift = x[i] * Math.sin(angle) + (g === leaf && i > 0 ? f.leafGapM * 1000 : 0);
      for (let j = 0; j < z.length; j++) {
        const curl = film && Math.abs(z[j]) > 111 ? Math.max(0, x[i] - 150) * 0.75 : 0;
        p.setXYZ(i * z.length + j, x[i] * Math.cos(angle) / 1000, (y[i] + lift + curl) / 1000, z[j] / 1000);
      }
    }
    refresh(g);
    g.computeTangents();
  }
  lay(last, 0);
  let previous = -1;
  return {
    turn(t: number) {
      if (t === previous) return;
      lay(leaf, t);
      const p = leaf.getAttribute('position'), a = art.getAttribute('position');
      marks.forEach(({ strip, u, z: down }, i) => {
        const left = strip * z.length + 1, right = left + z.length;
        const dx = p.getX(right) - p.getX(left), dy = p.getY(right) - p.getY(left);
        // The same small relief as the warning. Both strips agree at a shared edge.
        const angle = angleAt(x[strip] + u * (x[strip + 1] - x[strip]), t);
        a.setXYZ(i, p.getX(left) + u * dx - f.inkLiftM * Math.sin(angle), p.getY(left) + u * dy + f.inkLiftM * Math.cos(angle), down / 1000);
      });
      refresh(art);
      previous = t;
    },
    dispose() {
      for (const g of owned) g.dispose();
      ink.dispose();
    },
  };
}
