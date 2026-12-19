// Secondary room sheets keep their own geometry. They neither select a pool nor own a mirror.
// The standard material keeps the room and carried lights; only its fragment normal moves.
import * as THREE from 'three';
import { builtWaterOf, type BuiltWater, type PlanPoint, type WaterSheet } from '../core/draw.ts';
import { trianglesOf, type WorldPicture } from '../core/standins.ts';
import type { LookNumbers } from './look.ts';
import { roomSheetsOf, wetRoomOf, type WetRoom } from './pool.ts';
import { TEXELS_KEY, waterMark } from './texels.ts';
import { cornersOf, sheetOf } from './water-drawn.ts';

import { standInTriangles } from './outside.ts';

type Owner = Parameters<typeof wetRoomOf>[2] & { outside: boolean };
export type Resolution = {
  part: string; piece: string | null;
  by: 'primary' | 'secondary' | 'covered' | 'fallback' | 'outside' | 'diagnostic' | 'unresolved';
  why: string; triangles: number;
  /** Own moving geometry in a call to render, never a claim about GPU completion. */
  submitted: boolean;
  /** A drawable matte range in the main submission; not a visibility or pixel claim. */
  matteSubmitted: boolean;
};

const side = (a: PlanPoint, b: PlanPoint, p: PlanPoint) =>
  (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);

// Reject crossings, repeated points and folding back along an edge. A nonzero signed
// area alone would accept a crossed outline. Check the drawer's precision as well.
function simple(ring: readonly PlanPoint[]): boolean {
  const n = ring.length;
  if (n < 3) return false;
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], p = ring[(i + n - 1) % n];
    if (a[0] === b[0] && a[1] === b[1]) return false;
    if (!side(p, a, b) && (p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1]) > 0) return false;
    for (let j = i + 2; j < n; j++) {
      if ((j + 1) % n === i) continue;
      const c = ring[j], d = ring[(j + 1) % n];
      if ([0, 1].some(k => Math.max(a[k], b[k]) < Math.min(c[k], d[k]) || Math.max(c[k], d[k]) < Math.min(a[k], b[k]))) continue;
      if (side(a, b, c) * side(a, b, d) <= 0 && side(c, d, a) * side(c, d, b) <= 0) return false;
    }
  }
  return true;
}

/** The exact flat, not just a part name or a centre. Nothing mutable is consulted. */
export function flatOf(s: BuiltWater, sides: number, horizontal = true): Float32Array | null {
  if (!sheetOf(s) || s.is !== 'water' || s.standIn !== false || !s.part.trim() ||
      (s.piece !== undefined && (typeof s.piece !== 'string' || !s.piece.trim()))) return null;
  const { depthM, outline } = s.shape;
  if (!Array.from(outline).every(p => p && Number.isFinite(p[0]) && Number.isFinite(p[1]))) return null;
  const [x, y, z, w] = s.pose.q;
  if (!Array.from(s.pose.p).every(Number.isFinite) || !Array.from(s.pose.q).every(Number.isFinite) ||
      (horizontal && (x !== 0 || z !== 0) && (y !== 0 || w !== 0)) || Math.abs(Math.hypot(...s.pose.q) - 1) > 1e-6 ||
      !(depthM === null || (Number.isFinite(depthM) && depthM > 0))) return null;
  const ring = outline.map(([u, v]): PlanPoint => [Math.fround(u), Math.fround(v)]);
  if (!simple(outline) || !simple(ring) || !cornersOf(s).every(p => p.every(v => Number.isFinite(Math.fround(v))))) return null;
  const flat = trianglesOf(s.shape, sides);
  if (!flat.length || !flat.every(Number.isFinite)) return null;
  let area = 0;
  for (let i = 0; i < flat.length; i += 9) {
    const twice = side([flat[i], flat[i + 2]], [flat[i + 3], flat[i + 5]], [flat[i + 6], flat[i + 8]]);
    if (!twice) return null;
    area += Math.abs(twice);
  }
  if (horizontal) {
    const world = standInTriangles({ things: [s] } as unknown as WorldPicture, sides).water;
    if (world.length !== flat.length || !world.every(Number.isFinite) || plan(world).some(t => !areaOfTriangle(t))) return null;
  }
  const wanted = Math.abs(ring.reduce((sum, p, i) => sum + side(ring[0], p, ring[(i + 1) % ring.length]), 0));
  return wanted > 0 && Math.abs(area - wanted) <= Number.EPSILON * ring.length * Math.max(area, wanted) ? flat : null;
}

// areaAt chooses the smallest origin box (first on ties). Never expand an owner
// to a larger overlay. As with flameAreaAt, a volume enclosing another entire
// area is not a room. Unlike flameAreaAt, there is no nearest-room fallback.
export function boundedSheet(s: BuiltWater, owner: Owner | null, areas: readonly Owner[]): boolean {
  if (!owner || owner.outside || !areas.includes(owner)) return false;
  const y = s.pose.p[1];
  const inside = (a: Owner, p: readonly number[]) => p.every((v, i) => v >= a.bounds.min[i] && v <= a.bounds.max[i]);
  const local = areas.filter(a => !a.outside && a.bounds.min[1] <= y && y <= a.bounds.max[1] &&
    !areas.some(b => a !== b && inside(a, b.bounds.min) && inside(a, b.bounds.max)));
  if (!local.includes(owner)) return false;
  const points = cornersOf(s);
  if (points.every(p => inside(owner, p))) return true;
  // Prove a closed cover of the whole horizontal bounding rectangle. This is
  // conservative for a concave face. A gap cannot be bridged by unrelated corners.
  const xs = points.map(p => p[0]), zs = points.map(p => p[2]);
  const left = Math.min(...xs), right = Math.max(...xs), front = Math.min(...zs), back = Math.max(...zs);
  const boxes = local.filter(a => {
    const { min, max } = a.bounds;
    return (a === owner || s.pose.p[0] <= min[0] || s.pose.p[0] >= max[0] ||
      s.pose.p[2] <= min[2] || s.pose.p[2] >= max[2]) && max[0] > left && min[0] < right && max[2] > front && min[2] < back;
  });
  if (!boxes.includes(owner)) return false;
  const cuts = [...new Set([left, right, ...boxes.flatMap(a => [a.bounds.min[0], a.bounds.max[0]])
    .filter(x => x > left && x < right)])].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    let reached = front;
    const spans = boxes.map(a => a.bounds).filter(b => b.min[0] <= cuts[i - 1] && b.max[0] >= cuts[i])
      .sort((a, b) => a.min[2] - b.min[2]);
    for (const b of spans) {
      if (b.min[2] > reached) break;
      reached = Math.max(reached, b.max[2]);
    }
    if (reached < back) return false;
  }
  return true;
}

const begin = '#include <begin_vertex>';
const mapped = '#include <normal_fragment_maps>';
const slopes = /* glsl */ `
  vec2 pSheet = vSheetXZ;
  float turnSheet = uSheetLong.w * uSheetLong.y * uSheetLong.z;
  vec2 swellSheet = uSheetLong.x * cos(uSheetLong.y * pSheet + vec2(turnSheet, -turnSheet));
  vec2 phaseSheet = uSheetFine.y * pSheet + uSheetFine.w * sin(uSheetLong.y * pSheet.yx + vec2(turnSheet, -turnSheet));
  float beatSheet = uSheetLong.w * uSheetFine.z;
  float fineSheet = dot(fwidth(pSheet), vec2(1.0)) * uSheetFine.y;
  vec2 firstSheet = cos(phaseSheet + sin(phaseSheet.yx + vec2(beatSheet, -beatSheet)))
    * (1.0 - smoothstep(uSheetFade.x, uSheetFade.y, fineSheet));
  mat2 rotateSheet = mat2(uSheetNext.y, uSheetNext.z, -uSheetNext.z, uSheetNext.y);
  vec2 secondSheet = uSheetNext.x * rotateSheet * phaseSheet;
  secondSheet = cos(secondSheet + sin(secondSheet.yx + vec2(-beatSheet, beatSheet)))
    * (1.0 - smoothstep(uSheetFade.x, uSheetFade.y, fineSheet * uSheetNext.x));
  vec2 slopeSheet = swellSheet + uSheetFine.x * mix(firstSheet, secondSheet * rotateSheet, uSheetNext.w);
  normal = normalize(normal - (gl_FrontFacing ? 1.0 : -1.0) * mat3(viewMatrix) * vec3(slopeSheet.x, 0.0, slopeSheet.y));
`;

export class SecondaryFault extends Error {}

function moving(look: LookNumbers, long: THREE.Vector4): THREE.MeshStandardMaterial {
  const w = look.water;
  const [length, turns, share] = w.roomRippleSecond;
  const tau = 2 * Math.PI;
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: look.standIn.roughness01, metalness: 0 });
  m.color.setRGB(...w.roomSiltColour, THREE.LinearSRGBColorSpace);
  m.name = 'secondary room water';
  m.userData[TEXELS_KEY] = waterMark([
    { lengthM: w.rippleLengthM[1], strength: w.rippleSlope, from: 'water.rippleLengthM[1], water.rippleSlope' },
    { lengthM: w.underRippleEveryM, strength: w.roomRippleSlope * (1 - share), from: 'water.underRippleEveryM, water.roomRippleSlope times (1 - water.roomRippleSecond[2])' },
    { lengthM: w.underRippleEveryM * length, strength: w.roomRippleSlope * share, from: 'water.underRippleEveryM times water.roomRippleSecond[0], water.roomRippleSlope times water.roomRippleSecond[2]' },
  ], 'src/world/secondary.ts, slopes: swellSheet, firstSheet and secondSheet, both faces');
  m.customProgramCacheKey = () => 'room-secondary-normal-v1';
  m.onBeforeCompile = shader => {
    if (!shader.vertexShader.includes(begin) || !shader.fragmentShader.includes(mapped)) throw new SecondaryFault('Missing secondary water shader stage');
    shader.uniforms.uSheetLong = { value: long };
    shader.uniforms.uSheetFine = { value: new THREE.Vector4(w.roomRippleSlope, tau / w.underRippleEveryM,
      tau * w.underRippleTurnsPerS, tau * w.underRippleWanderTurns) };
    shader.uniforms.uSheetNext = { value: new THREE.Vector4(1 / length, Math.cos(tau * turns), Math.sin(tau * turns), share) };
    shader.uniforms.uSheetFade = { value: new THREE.Vector2(...w.rippleFade) };
    shader.vertexShader = 'varying vec2 vSheetXZ;\n' + shader.vertexShader.replace(begin,
      begin + '\nvSheetXZ = (modelMatrix * vec4(transformed, 1.0)).xz;');
    shader.fragmentShader = 'varying vec2 vSheetXZ; uniform vec4 uSheetLong, uSheetFine, uSheetNext; uniform vec2 uSheetFade;\n' +
      shader.fragmentShader.replace(mapped, mapped + '\n' + slopes);
  };
  return m;
}

function matches(mesh: THREE.Mesh, s: BuiltWater, flat: Float32Array): boolean {
  const g = mesh.geometry;
  if (!g?.isBufferGeometry || mesh.type !== 'Mesh' || !mesh.matrixAutoUpdate || !mesh.matrixWorldAutoUpdate ||
      Array.isArray(mesh.material) || !mesh.material?.visible || g.groups.length || Object.keys(g.morphAttributes).length) return false;
  const p = g.getAttribute('position'), normal = g.getAttribute('normal');
  if (!normal || normal.normalized || normal.itemSize !== 3 || normal.count !== flat.length / 3) return false;
  for (let i = 0; i < normal.count; i++) {
    const k = 3 * (i - i % 3);
    const up = -Math.sign(side([flat[k], flat[k + 2]], [flat[k + 3], flat[k + 5]], [flat[k + 6], flat[k + 8]]));
    if (normal.getX(i) !== 0 || normal.getY(i) !== up || normal.getZ(i) !== 0) return false;
  }
  return mesh.visible && mesh.userData.standIn === false && mesh.children.length === 0 &&
    mesh.position.equals(new THREE.Vector3(...s.pose.p)) && mesh.quaternion.equals(new THREE.Quaternion(...s.pose.q)) &&
    mesh.scale.equals(new THREE.Vector3(1, 1, 1)) && !g.index && g.drawRange.start === 0 && g.drawRange.count >= flat.length / 3 &&
    p?.itemSize === 3 && !p.normalized && p.array instanceof Float32Array && p.count === flat.length / 3 &&
    flat.every((v, i) => v === p.array[i]);
}

// Convex subtraction in world XZ. Exactly shared edges have zero area. Each step emits
// the outside slice once and only passes the remaining inside polygon to the next edge.
type Triangle = [PlanPoint, PlanPoint, PlanPoint];
function minus(t: Triangle, mask: Triangle): Triangle[] {
  const sign = Math.sign(side(...mask));
  if (!sign) return [t];
  let ring: PlanPoint[] = t;
  const outside: Triangle[] = [];
  for (let i = 0; i < 3; i++) {
    const a = mask[i], b = mask[(i + 1) % 3];
    const inside: PlanPoint[] = [], rest: PlanPoint[] = [];
    const d = ring.map(p => sign * side(a, b, p));
    if (d.every(x => x <= 0)) return [t];
    for (let j = 0; j < ring.length; j++) {
      const k = (j + 1) % ring.length, p = ring[j], q = ring[k];
      if (d[j] >= 0) inside.push(p);
      if (d[j] <= 0) rest.push(p);
      if (d[j] * d[k] < 0) {
        const fraction = d[j] / (d[j] - d[k]);
        const hit: PlanPoint = [p[0] + (q[0] - p[0]) * fraction, p[1] + (q[1] - p[1]) * fraction];
        inside.push(hit);
        rest.push(hit);
      }
    }
    for (let j = 2; j < rest.length; j++) outside.push([rest[0], rest[j - 1], rest[j]]);
    ring = inside;
  }
  return outside;
}

function plan(flat: Float32Array): Triangle[] {
  const result: Triangle[] = [];
  const point = (i: number): PlanPoint => [flat[i], flat[i + 2]];
  for (let i = 0; i < flat.length; i += 9) result.push([point(i), point(i + 3), point(i + 6)]);
  return result;
}

function areaOfTriangle(t: Triangle): number { return Math.abs(side(...t)); }
function snapPoint([x, z]: PlanPoint): PlanPoint { return [Math.fround(x), Math.fround(z)]; }

function unique(world: Float32Array, prior: Map<number, Triangle[]>): number[] {
  const y = world[1];
  const masks = prior.get(y) ?? [];
  if (!masks.length) {
    prior.set(y, plan(world));
    return Array.from(world);
  }
  const input = plan(world);
  const result: number[] = [];
  for (const t of input) {
    let pieces = [t];
    for (const mask of masks) {
      if (!pieces.length) break;
      pieces = pieces.flatMap(piece => minus(piece, mask));
    }
    for (const piece of pieces) {
      const snapped: Triangle = [snapPoint(piece[0]), snapPoint(piece[1]), snapPoint(piece[2])];
      if (areaOfTriangle(snapped)) for (const [x, z] of snapped) result.push(x, y, z);
    }
  }
  prior.set(y, masks.concat(input));
  return result;
}

type Row = {
  s: WaterSheet; mesh: THREE.Mesh | null; valid: boolean; world: Float32Array;
  why: string; top: boolean; draw: Resolution;
};
type Selected = { triangles: Float32Array; parts: string[]; hide: Set<THREE.Object3D> };
export interface Assembly {
  admitted: WorldPicture; pool: WetRoom | null; primary: Selected; spare: THREE.Mesh | null;
  replace: Set<THREE.Mesh>; matte: Set<THREE.Mesh>; plain: Set<Resolution>; rows: Resolution[];
}
const identity = (s: { part: string; piece?: string }) => JSON.stringify([s.part, s.piece ?? null]);
const isSheet = (s: WorldPicture['things'][number]): s is WaterSheet =>
  s.is === 'water' || (s.is === 'standin' && s.shape.kind === 'water');

export function duplicate(picture: WorldPicture, s: WaterSheet): boolean {
  return picture.things.filter(t => (t.is === 'standin' || t.is === 'water') && identity(t) === identity(s)).length !== 1;
}

function direct(group: THREE.Object3D, camera: THREE.Camera, s: WaterSheet): THREE.Mesh | null {
  const have = group.children.filter(o => {
    const data = o.userData;
    return data.particles !== true && data.part === s.part && data.piece === (s.piece ?? null);
  });
  if (typeof s.unit !== 'string' || !s.unit.trim() || !group.visible || have.length !== 1) return null;
  const mesh = have[0] as THREE.Mesh;
  const d = mesh.userData;
  if (mesh.isMesh !== true || mesh.parent !== group || !mesh.visible || mesh.children.length ||
      !mesh.layers.test(camera.layers) || d.unit !== s.unit || d.standIn !== s.standIn ||
      (s.is === 'water' ? d.water !== true : d.water === true)) return null;
  return mesh;
}

function drawableMatte(mesh: THREE.Mesh): boolean {
  const g = mesh.geometry;
  if (!g?.isBufferGeometry || g.index || !mesh.visible) return false;
  const p = g.getAttribute('position'), n = g.getAttribute('normal');
  if (!p || !n || p.itemSize !== 3 || n.itemSize !== 3 || n.count !== p.count) return false;
  const { start, count } = g.drawRange;
  const end = Math.min(p.count, start + count);
  if (!Number.isInteger(start) || start < 0 || !(end >= start + 3)) return false;
  for (let i = start; i + 2 < end; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(p, i);
    const b = new THREE.Vector3().fromBufferAttribute(p, i + 1);
    const c = new THREE.Vector3().fromBufferAttribute(p, i + 2);
    const area2 = b.sub(a).cross(c.sub(a)).lengthSq();
    if (Number.isFinite(area2) && area2 > 0) return true;
  }
  return false;
}

export class SecondarySheets {
  readonly supported: boolean;
  private readonly ripple: THREE.Vector4;
  private mesh: THREE.Mesh | null = null;
  constructor(private readonly look: LookNumbers, private readonly sides: number, private readonly areas: readonly Owner[],
              private readonly travels: (s: BuiltWater) => boolean = () => false) {
    const w = look.water;
    this.ripple = new THREE.Vector4(w.rippleSlope, 2 * Math.PI / w.rippleLengthM[1], w.rippleSpeedMps[0], 0);
    this.supported = w.rippleLengthM[1] > 0 && w.roomRippleSecond[0] > 0 && w.underRippleEveryM > 0 &&
      ((w.rippleSlope > 0 && w.rippleSpeedMps[0] !== 0) || (w.roomRippleSlope > 0 && w.underRippleTurnsPerS !== 0)) &&
      THREE.ShaderLib.standard?.vertexShader?.includes(begin) === true && THREE.ShaderLib.standard?.fragmentShader?.includes(mapped) === true;
  }

  holds(s: BuiltWater, owner: Owner | null): boolean {
    return boundedSheet(s, owner, this.areas) || this.travels(s);
  }

  private surface(data: number[], time: number): THREE.Mesh | null {
    if (!data.length) return null;
    this.ripple.w = time;
    this.mesh ??= new THREE.Mesh(new THREE.BufferGeometry(), moving(this.look, this.ripple));
    this.mesh.name = 'secondary room sheets';
    this.mesh.frustumCulled = false;
    const position = this.mesh.geometry.getAttribute('position');
    if (!position || position.array.length !== data.length || !data.every((v, i) => v === position.array[i])) {
      const next = new THREE.BufferGeometry();
      next.setAttribute('position', new THREE.Float32BufferAttribute(data, 3));
      next.computeVertexNormals();
      const old = this.mesh.geometry;
      this.mesh.geometry = next;
      old.dispose();
    }
    return this.mesh;
  }

  assemble(picture: WorldPicture, group: THREE.Object3D, camera: THREE.Camera, room: Owner, time: number,
           owner: (s: BuiltWater) => Owner | null, issue: (s: BuiltWater) => string | null): Assembly {
    const sides = this.sides, near = this.look.water.mirrorKeepUnderM;
    const sheets = picture.things.filter(isSheet);
    // A bare scene can carry an outline instead of a drawer. If any mesh
    // or part already exists, a missing key might be stale or mislabeled.
    // Never synthesize that sheet over live geometry, even at a second height.
    let bare = group.visible && sheets.length > 0 && sheets.every(s => s.is === 'standin');
    if (bare) group.traverse(o => {
      if ((o as THREE.Mesh).isMesh === true || o.userData.part !== undefined) bare = false;
    });
    const rows: Row[] = sheets.map(s => {
      const flat = s.is === 'water' ? flatOf(s, sides) : null;
      const valid = s.is === 'standin' || !!flat;
      const single = { ...picture, things: [s] };
      const world = valid ? standInTriangles(single, sides).water : new Float32Array();
      const ambiguous = duplicate(picture, s);
      const mesh = ambiguous ? null : direct(group, camera, s);
      const fromOutline = bare && s.is === 'standin' && s.standIn === true && !ambiguous &&
        typeof s.unit === 'string' && !!s.unit.trim() && flatOf(builtWaterOf(s), sides) !== null;
      const reason = s.is === 'water' ? issue(s) : null;
      const why = !valid ? 'invalid horizontal water geometry' : reason ? reason : ambiguous ? 'ambiguous sheet key' :
        !mesh ? (fromOutline ? '' : 'no unique visible direct drawer') : s.is === 'water' &&
        (!matches(mesh, s, flat!) || !world.length || !world.every(Number.isFinite) || plan(world).some(t => !areaOfTriangle(t)))
        ? 'drawer geometry or pose does not match the sheet' : '';
      return { s, mesh, valid, world, why, top: false,
        draw: { part: s.part, piece: s.piece ?? null, by: 'fallback', why, triangles: 0, submitted: false, matteSubmitted: false } };
    });
    // Retain every veto from the complete picture. Bad geometry is never triangulated,
    // and an absent drawer cannot promote a lower level to a new mirror.
    const bad = new Set(rows.filter(r => !r.valid).map(r => r.s));
    const safe = bad.size ? { ...picture, things: picture.things.filter(t => !isSheet(t) || !bad.has(t)) } : picture;
    const eligible = new Set<WorldPicture['things'][number]>(rows.filter(r => !r.why).map(r => r.s));
    const pool = wetRoomOf(safe, sides, room, near, eligible);
    const veto = new Set(rows.filter(r => r.why).map(r => r.s.part));
    const parts = pool ? roomSheetsOf(safe, sides, pool, near).parts.filter(part => !veto.has(part)) : [];
    const primary: Selected = { parts, triangles: new Float32Array(), hide: new Set() };
    const replace = new Set<THREE.Mesh>(), matte = new Set<THREE.Mesh>();
    const high: number[] = [], low: number[] = [];
    const prior = new Map<number, Triangle[]>();
    for (const r of rows) {
      if (r.mesh && r.s.shape?.kind === 'water') matte.add(r.mesh);
      r.top = !!pool && parts.length > 0 && !r.why &&
        roomSheetsOf({ ...safe, things: [r.s] }, sides, pool, near).triangles.length > 0;
    }
    // Primary first; within a path the picture's stable order owns common area.
    for (const r of [...rows.filter(x => x.top), ...rows.filter(x => !x.top)]) {
      const { s, mesh, draw, world } = r;
      if (r.why || (!mesh && (!r.top || s.is !== 'standin'))) continue;
      if (!r.top) {
        if (s.is === 'standin') { draw.why = 'plain stand-in'; continue; }
        if (!this.holds(s, owner(s)) || !this.supported || !Number.isFinite(time)) {
          draw.why = 'no bounded secondary surface at this sample';
          continue;
        }
      }
      const data = unique(world, prior);
      const target = r.top ? high : low;
      for (const value of data) target.push(value);
      draw.triangles = data.length / 9;
      draw.by = !data.length ? 'covered' : r.top ? 'primary' : 'secondary';
      draw.why = !data.length ? 'covered by earlier geometry at this height; consult the sample phase' :
        r.top ? 'room mirror or underwater lid' : 'lit moving sheet at its own level';
      if (mesh) {
        if (r.top) primary.hide.add(mesh);
        else replace.add(mesh);
        matte.delete(mesh);
      }
    }
    primary.triangles = new Float32Array(high);
    // Foam/risen logic only sees admitted primary water. Neither a rejected
    // spanning sheet nor the lower secondary geometry can dress the top.
    const admitted = { ...picture, things: rows.filter(r => r.top).map(r => r.s) };
    return { admitted, pool: high.length ? pool : null, primary, spare: this.surface(low, time), replace, matte,
      plain: new Set(rows.filter(r => r.mesh && matte.has(r.mesh) && drawableMatte(r.mesh)).map(r => r.draw)),
      rows: rows.filter(r => r.s.is === 'water').map(r => r.draw) };
  }
}
