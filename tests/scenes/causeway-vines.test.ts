// The causeway's thick vines that close the way, a first built take that stands whole (the lead's notes n2630,
// Dec 4, 2026, 8:10 PM MT, point 1, and n2660, Dec 4, 2026, 9:00 PM MT, point 3: the row is the near scenes'
// builder's; the unit's drawing, src/scenes/causeway/draw.ts, stays the builder's of the sample head, who lays the
// lines that draw this file). Held here: the table the config names (`units.causeway.build.vinesModels`), its one
// row and the file as the row has it, and that the vines stand where world/layout.json has them and close the way
// from side to side and from the floor to their top.
// The cut piece, at rest (the deputy's notes n3517 and n3520 of Dec 9, 2026, on the lead's word of 2:05 PM MT; kit/02-SUBJECT.md, line 97: "Cut through with
// machete swings; cut pieces fall and float", and line 63: "in the picture vines hang at both sides and do not close it"): a second row, `piece` cut, whose
// file leaves the walker's way open, hangs at both sides of it, and has what was cut lying on the floor. Nothing in it moves: no fall is held here.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { areaOf, buildOf, partOf, solidOf, thingOf, type UnitBuild } from '../../src/scenes/area.ts';
import { builtModels, modelsFolder, PIECES, type FallRow, type ModelRow, type ModelTable, type NodeRow } from '../../src/scenes/boardwalk/models.ts';
import { poseOfNode } from '../../src/scenes/boardwalk/moves.ts';
import { UNIT as BOARDWALK } from '../../src/scenes/boardwalk/system.ts';
import { UNIT } from '../../src/scenes/causeway/system.ts';
import { CUT } from '../../src/scenes/cut.ts';
import { fallTicks, ROOT, sources, world } from './checks.ts';
import { pointsOf, readGlb, trianglesOf } from './glb.ts';
import type { BuiltModel, Pose } from '../../src/core/draw.ts';
import { Moved, MOVED_MOST, type Ball, type Stood } from '../../src/core/moved.ts';
import { adriftAt, afloatPose, middleAt } from '../../src/scenes/afloat-pose.ts';
import { afloatOf, drawing, vinesAt, type AfloatBuild, type AfloatLength } from '../../src/scenes/causeway/draw.ts';
import type { CausewaySlot } from '../../src/scenes/causeway/system.ts';
import type { World } from '../../src/walk/contract.ts';
import { movingOf } from '../../src/walk/state.ts';
import { drawn, lastStateOf, stateIn, wayStates } from './checks.ts';

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; views: Record<string, unknown>; walk: { eyeHeightM: number; bodyWidthM: number } }>('config', 'showcase.json');
const tablePath = buildOf<UnitBuild & { vinesModels: string }>(sources, UNIT).vinesModels;
const table = json<ModelTable>(tablePath);
const vines = thingOf(sources, UNIT, CUT);
const part = partOf(UNIT, vines.name);

/** What the file of a row is, read from the file itself. */
interface Read { there: boolean; bytes: number; triangles: number; materials: string[]; extensions: string[] }
function readOf(row: ModelRow): Read {
  const path = resolve(ROOT, modelsFolder(tablePath), row.file);
  if (!existsSync(path)) return { there: false, bytes: 0, triangles: 0, materials: [], extensions: [] };
  const glb = readGlb(path);
  return { there: true, bytes: statSync(path).size, triangles: trianglesOf(glb).length / 9, materials: (glb.json.materials ?? []).map((m) => m.name).sort(), extensions: glb.json.extensionsRequired ?? [] };
}

/** What is wrong with the table's rows against the part they are for and against what their files are. */
function rowFaults(rows: readonly ModelRow[], of: string, read: (row: ModelRow) => Read, maxBytes: number): string[] {
  const out: string[] = [];
  const whole = rows.filter((row) => row.piece === undefined).length; const cut = rows.filter((row) => row.piece === PIECES.cut).length;
  if (whole !== 1) out.push(`${whole} rows of the vines standing whole, not one`);
  if (cut !== 1) out.push(`${cut} rows of the vines cut, not one`);
  for (const row of rows) {
    const is = read(row);
    if (row.part !== of) out.push(`${row.file}: the row is for ${row.part}`);
    if (row.piece !== undefined && row.piece !== PIECES.cut) out.push(`${row.file}: the row names the piece ${row.piece}, which the vines do not have`);
    if (!is.there) { out.push(`${row.file}: not in the folder`); continue; }
    if (is.bytes !== row.bytes) out.push(`${row.file}: ${is.bytes} bytes, the row says ${row.bytes}`);
    if (is.triangles !== row.triangles) out.push(`${row.file}: ${is.triangles} triangles, the row says ${row.triangles}`);
    if (is.bytes > maxBytes) out.push(`${row.file}: heavier than a hosted file may be`);
    if (JSON.stringify(is.materials) !== JSON.stringify([...row.materials].sort())) out.push(`${row.file}: wears ${is.materials.join(', ')}, the row says ${row.materials.join(', ')}`);
    if (is.extensions.length > 0) out.push(`${row.file}: needs ${is.extensions.join(', ')}`);
  }
  return out;
}

/**
 * How far the points of a file reach in a solid's own frame: across it, up and through its depth, lowest and highest.
 * `upTo`: only the points that lie no higher than this over the solid's middle (the lead's note n2690, Dec 4, 2026,
 * 9:38 PM MT, points 1 and 2: the stems rise over the top of the layout's solid to what they hang from, drawn only;
 * no solid is there, so only what stands at or under the solid's top is held to the solid).
 */
function reachOf(points: Float32Array, solid: { centre: readonly number[]; turn_y_deg?: number }, upTo = Infinity): { min: number[]; max: number[] } {
  const a = ((solid.turn_y_deg ?? 0) * Math.PI) / 180; const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < points.length; i += 3) {
    const dx = points[i] - solid.centre[0]; const dz = points[i + 2] - solid.centre[2];
    const p = [dx * Math.cos(a) - dz * Math.sin(a), points[i + 1] - solid.centre[1], dx * Math.sin(a) + dz * Math.cos(a)];
    if (p[1] > upTo) continue;
    for (let k = 0; k < 3; k += 1) { min[k] = Math.min(min[k], p[k]); max[k] = Math.max(max[k], p[k]); }
  }
  return { min, max };
}

/**
 * What is wrong with where the vines stand: a point farther outside the layout's solid than a share of its depth
 * (the bark's lumps and a wound strand stand out of a stem whose middle line is held inside), or vines that do not
 * close the way: that leave more than that share of the solid's width or height open at a side, at the top or at the foot.
 */
function standFaults(reach: { min: number[]; max: number[] }, size: readonly number[], outShare: number, openShare: number): string[] {
  const out: string[] = []; const names = ['across', 'up', 'in depth'];
  for (let k = 0; k < 3; k += 1) {
    const half = size[k] / 2; const slack = size[2] * outShare;
    if (reach.min[k] < -half - slack || reach.max[k] > half + slack) out.push(`stands outside the layout's solid ${names[k]}: from ${reach.min[k].toFixed(3)} to ${reach.max[k].toFixed(3)} about its middle, the solid ${half} each way`);
    if (k < 2 && (reach.min[k] > -half + size[k] * openShare || reach.max[k] < half - size[k] * openShare)) out.push(`leaves the way open ${names[k]}: from ${reach.min[k].toFixed(3)} to ${reach.max[k].toFixed(3)} about its middle, the solid ${half} each way`);
  }
  return out;
}

/**
 * What is wrong with the cut vines, read from the points of their file in the solid's own frame: a point in the walker's way (nearer than half his width to
 * the way's middle line, higher than what lies on the floor and no higher than his eyes); a side of the way at which nothing hangs any more over what lies
 * on the floor (kit/02-SUBJECT.md, line 63: the vines hang at both sides); nothing lying on the floor (line 97: the cut pieces fall); or a point farther
 * under the floor than a share of the solid's depth (a lump of a lying length's skin).
 */
function cutFaults(points: Float32Array, solid: { centre: readonly number[]; turn_y_deg?: number }, size: readonly number[], halfWidth: number, eye: number, lieShare: number, outShare: number): string[] {
  const a = ((solid.turn_y_deg ?? 0) * Math.PI) / 180; const floor = -size[1] / 2; const lie = floor + size[1] * lieShare;
  let inWay = 0; let left = 0; let right = 0; let lying = 0; let lowest = Infinity;
  for (let i = 0; i < points.length; i += 3) {
    const dx = points[i] - solid.centre[0]; const dz = points[i + 2] - solid.centre[2];
    const across = dx * Math.cos(a) - dz * Math.sin(a); const up = points[i + 1] - solid.centre[1];
    lowest = Math.min(lowest, up);
    if (up <= lie) { lying += 1; continue; }
    if (up > size[1] / 2) continue;
    if (Math.abs(across) < halfWidth && up <= floor + eye) inWay += 1;
    if (across <= -halfWidth) left += 1;
    if (across >= halfWidth) right += 1;
  }
  const out: string[] = [];
  if (inWay > 0) out.push(`${inWay} points stand in the walker's way`);
  if (left === 0 || right === 0) out.push(`nothing hangs at ${left === 0 ? 'the one' : 'the other'} side of the way`);
  if (lying === 0) out.push('nothing lies on the floor');
  if (lowest < floor - size[2] * outShare) out.push(`reaches ${(floor - lowest).toFixed(3)} under the floor`);
  return out;
}

/** What is wrong with what the vines hang from: a file whose highest point lies less than a share of the solid's height over its top begins in the air. */
function hangFaults(whole: { max: number[] }, size: readonly number[], riseShare: number): string[] {
  const over = whole.max[1] - size[1] / 2;
  return over < size[1] * riseShare ? [`begins in the air: its highest point lies ${over.toFixed(3)} over the top of the layout's solid`] : [];
}

/** A working view of the near scenes' builder, as its row has it (`units.boardwalk.build.workingViews`; the lead's note n2750, Dec 4, 2026, 11:01 PM MT, ruling 2). */
interface WorkingView { unit: string; beside: string; state: { preset: string; tick: number }; place: { p: number[]; lookAt: number[] } }

/**
 * What is wrong with the working view under the vines: it is of another unit, sits beside a picture (it is no judged view), is drawn in a state in which
 * the vines may be cut (any but the unit's own preset at its first tick), stands beside the way or nearer to the vines or farther from them than shares
 * of their height, or does not look at a point of their plane over the top of the layout's solid, where what they hang from is.
 */
function viewFaults(view: WorkingView, unit: string, solid: { centre: readonly number[]; turn_y_deg?: number }, size: readonly number[], near: number, far: number, upShare: number): string[] {
  const out: string[] = []; const a = ((solid.turn_y_deg ?? 0) * Math.PI) / 180;
  const inSolid = (x: number, y: number, z: number): number[] => { const dx = x - solid.centre[0]; const dz = z - solid.centre[2]; return [dx * Math.cos(a) - dz * Math.sin(a), y - solid.centre[1], dx * Math.sin(a) + dz * Math.cos(a)]; };
  if (view.unit !== unit) out.push(`is of the unit ${view.unit}`);
  if (view.beside !== 'none') out.push(`sits beside ${view.beside}: a working view sits beside no picture`);
  if (view.state.preset !== unit || view.state.tick !== 0) out.push(`is drawn at tick ${view.state.tick} of the preset ${view.state.preset}, not as the walker first comes to the unit`);
  const at = inSolid(view.place.p[0], solid.centre[1], view.place.p[1]); const to = inSolid(view.place.lookAt[0], view.place.lookAt[1], view.place.lookAt[2]);
  if (Math.abs(at[0]) > size[0] / 2) out.push(`stands ${Math.abs(at[0]).toFixed(2)} m from the way's middle line, beside the way the vines close`);
  const off = Math.abs(at[2]) - size[2] / 2;
  if (off < size[1] * near || off > size[1] * far) out.push(`stands ${off.toFixed(2)} m from the vines`);
  if (Math.abs(to[0]) > size[0] / 2 || Math.abs(to[2]) > size[2] / 2) out.push('looks at a point beside the vines');
  const over = to[1] - size[1] / 2;
  if (over <= 0 || over > size[1] * upShare) out.push(`looks at a point ${over.toFixed(2)} m over the top of the layout's solid`);
  return out;
}

// Shares of the test, no measure of the world: how far out of the solid's depth a lump of bark may stand, how much of the way may stay open at an edge,
// and how far over the solid's top, as a share of its height, the stems rise at least to what they hang from.
const OUT_SHARE = 0.25; const OPEN_SHARE = 0.1; const RISE_SHARE = 0.25;
// The cut piece: up to which share of the solid's height over the floor a thing counts as lying there.
const LIE_SHARE = 0.1;
const wholeRow = (): ModelRow => table.parts.find((row) => row.piece === undefined) as ModelRow;
const cutRow = (): ModelRow => table.parts.find((row) => row.piece === PIECES.cut) as ModelRow;
/** A point turned by a turn (x, y, z, w), and the turn back. */
function turnedBy(q: readonly number[], v: readonly number[]): number[] {
  const [x, y, z, w] = q; const [a, b, c] = v; const tx = 2 * (y * c - z * b); const ty = 2 * (z * a - x * c); const tz = 2 * (x * b - y * a);
  return [a + w * tx + (y * tz - z * ty), b + w * ty + (z * tx - x * tz), c + w * tz + (x * ty - y * tx)];
}
const turnBack = (q: readonly number[]): number[] => [-q[0], -q[1], -q[2], q[3]];

/**
 * The points of a row's file as they stand. A file with no node: as the file has them. A file of nodes: every node of the row where `poseOf` has it, or,
 * with none given, at the rest the file itself holds (placed and turned as its nodes say).
 */
function placedPoints(row: ModelRow, poseOf?: (node: NodeRow) => { p: readonly number[]; q: readonly number[] }): Float32Array {
  const glb = readGlb(resolve(ROOT, modelsFolder(tablePath), row.file));
  if (row.nodes === undefined || row.nodes.length === 0) return trianglesOf(glb);
  const out: number[] = [];
  for (const node of row.nodes) {
    const pose = poseOf?.(node);
    for (const at of pointsOf(glb, node.node)) {
      if (pose === undefined) { out.push(...at); continue; }
      // Out of the file's rest into the node's own frame, then to where the pose has it.
      const own = turnedBy(turnBack(node.at.q), at.map((v, i) => v - node.at.p[i]));
      out.push(...turnedBy(pose.q, own).map((v, i) => v + pose.p[i]));
    }
  }
  return new Float32Array(out);
}
/** The lowest point of some points over the floor under the layout's solid. */
const lowestOver = (points: Float32Array, floor: number): number => { let low = Infinity; for (let i = 1; i < points.length; i += 3) low = Math.min(low, points[i]); return low - floor; };

// The lengths on the water (the deputy's notes n3584 and n3588 of Dec 9, 2026; kit/02-SUBJECT.md, line 229: "Cut pieces fall, and float where there is water"):
// the lengths the stroke of the cut sent over a kerb in the bake's take 168, each by the name of its node, with the kerb of the layout it lies beyond. Every
// other length is held to the floor between the solid's edges as before. They drift there by the tick (src/scenes/afloat-pose.ts): held at the end of this file, at every tick.
const ON_WATER: Readonly<Record<string, string>> = { 'length-12': 'Kerb, left', 'length-14': 'Kerb, left' };
/** A row without the lengths on the water: what still hangs and what ends on the floor. */
const onFloorOf = (row: ModelRow): ModelRow => ({ ...row, nodes: row.nodes?.filter((node) => ON_WATER[node.node] === undefined) });
/** A row with one of its nodes alone. */
const aloneOf = (row: ModelRow, name: string): ModelRow => ({ ...row, nodes: (row.nodes ?? []).filter((node) => node.node === name) });
const area = areaOf(sources, UNIT);
/** The level of the water beside the way, as the layout has it for the area. */
const waterY = (area as unknown as { water_level_y: number }).water_level_y;
/** A solid of the layout in the vines' own frame: from where to where it reaches across the way and along it, and its top. */
interface Box { name: string; kind: string; across: number[]; along: number[]; top: number }
function boxIn(solid: { name: string; kind: string; centre: readonly number[]; size?: readonly number[] }): Box {
  const a = ((vines.turn_y_deg ?? 0) * Math.PI) / 180; const dx = solid.centre[0] - vines.centre[0]; const dz = solid.centre[2] - vines.centre[2]; const size = solid.size ?? [0, 0, 0];
  const x = dx * Math.cos(a) - dz * Math.sin(a); const z = dx * Math.sin(a) + dz * Math.cos(a);
  return { name: solid.name, kind: solid.kind, across: [x - size[0] / 2, x + size[0] / 2], along: [z - size[2] / 2, z + size[2] / 2], top: solid.centre[1] + size[1] / 2 };
}
/** The kerb a length lies beyond: its box, the side of the way it stands at, and its outer face across. */
function kerbOf(name: string): { box: Box; side: number; outer: number } {
  const box = boxIn(solidOf(area, name)); const side = Math.sign(box.across[0] + box.across[1]);
  return { box, side, outer: side > 0 ? box.across[1] : box.across[0] };
}
/**
 * What is wrong with a length on the water, read from its points at rest: a point of it not beyond the outer face of its kerb; its lowest point not under
 * the level of the water, or its highest not over it (it floats, part of it under the surface); or it lies where the layout has no water, or where a solid
 * of the layout stands higher than its lowest point.
 */
function waterFaults(points: Float32Array, kerbName: string): string[] {
  const out: string[] = []; const kerb = kerbOf(kerbName); const reach = reachOf(points, vines);
  const low = reach.min[1] + vines.centre[1]; const high = reach.max[1] + vines.centre[1];
  if (kerb.side > 0 ? reach.min[0] < kerb.outer : reach.max[0] > kerb.outer) out.push(`does not lie whole beyond the outer face of ${kerbName}: from ${reach.min[0].toFixed(3)} to ${reach.max[0].toFixed(3)} across, the face at ${kerb.outer}`);
  if (low >= waterY) out.push(`lies over the water: its lowest point ${(low - waterY).toFixed(3)} over the water's level`);
  if (high <= waterY) out.push(`is sunk: its highest point ${(waterY - high).toFixed(3)} under the water's level`);
  const boxes = area.solids.map(boxIn); const inside = (b: Box): boolean => reach.min[0] >= b.across[0] && reach.max[0] <= b.across[1] && reach.min[2] >= b.along[0] && reach.max[2] <= b.along[1];
  const meets = (b: Box): boolean => reach.max[0] > b.across[0] && reach.min[0] < b.across[1] && reach.max[2] > b.along[0] && reach.min[2] < b.along[1];
  if (!boxes.some((b) => b.kind === 'water' && inside(b))) out.push('lies where the layout has no water');
  for (const b of boxes) if (b.kind !== 'water' && meets(b) && b.top > low) out.push(`lies where ${b.name} stands`);
  return out;
}
/** What is wrong with the drop of a length on the water: its lowest point is not taken to beyond the outer face of its kerb, higher than the kerb's top, at the place along the way where it hung. */
function dropFaults(m: FallRow, kerbName: string): string[] {
  const out: string[] = []; const kerb = kerbOf(kerbName); const to = reachOf(new Float32Array(m.drop), vines).min; const from = reachOf(new Float32Array(m.from), vines).min;
  if (kerb.side * to[0] < kerb.side * kerb.outer) out.push(`drops ${to[0].toFixed(3)} across, not beyond the outer face of ${kerbName} at ${kerb.outer}`);
  if (m.drop[1] <= kerb.box.top) out.push(`drops to ${m.drop[1].toFixed(3)}, not over the top of ${kerbName} at ${kerb.box.top}`);
  if (Math.abs(to[2] - from[2]) > 1e-6) out.push('drops to another place along the way than where it hung');
  return out;
}
/** What is wrong with a length on the water on its way: points of it under the floor between the kerbs, or under the kerb's top over the kerb, by more than `slack`: it goes over its kerb, not through it. */
function throughFaults(points: Float32Array, kerbName: string, floor: number, slack: number): string[] {
  const kerb = kerbOf(kerbName); const inner = kerb.side > 0 ? kerb.box.across[0] : kerb.box.across[1]; const a = ((vines.turn_y_deg ?? 0) * Math.PI) / 180; let through = 0;
  for (let i = 0; i < points.length; i += 3) {
    const across = kerb.side * ((points[i] - vines.centre[0]) * Math.cos(a) - (points[i + 2] - vines.centre[2]) * Math.sin(a));
    if (across >= kerb.side * kerb.outer) continue;
    if (points[i + 1] < (across >= kerb.side * inner ? kerb.box.top : floor) - slack) through += 1;
  }
  return through > 0 ? [`${through} points pass through the deck or through ${kerbName}`] : [];
}
/** Points moved by a way. */
const movedBy = (points: Float32Array, by: readonly number[]): Float32Array => points.map((v, i) => v + by[i % 3]);

// The working view: how near to the vines and how far from them its walker stands, and how far over the solid's top he looks at most, as shares of the solid's height.
const VIEW_NEAR = 0.4; const VIEW_FAR = 1.0; const VIEW_UP = 0.6;

describe('the causeway\'s thick vines, standing whole', () => {
  it('have their row and the cut piece\'s row in the table the config names, and each file is what its row says', () => {
    const maxBytes = config.repo.hostedFileMaxMb * 1024 * 1024;
    expect(table.unit).toBe(UNIT);
    expect(rowFaults(table.parts, part, readOf, maxBytes)).toEqual([]);
    const models = builtModels(table, tablePath);
    expect(models.map((m) => m.part)).toEqual([part, part]);
    expect(models.map((m) => m.piece === PIECES.cut)).toEqual(table.parts.map((r) => r.piece === PIECES.cut));
    const row = wholeRow(); const cut = cutRow();
    expect(models.find((m) => m.piece !== PIECES.cut)?.file.endsWith(`/${row.file}`)).toBe(true);
    expect(models.find((m) => m.piece === PIECES.cut)?.file.endsWith(`/${cut.file}`)).toBe(true);
    expect(cut.file).not.toBe(row.file);
    // Each broken copy is found: no row, the whole row alone, the cut row alone, either twice, and each row in turn wrong in one thing.
    expect(rowFaults([], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([row], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([cut], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([row, row, cut], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([row, cut, cut], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([{ ...row, piece: 'whole' }, cut], part, readOf, maxBytes)).not.toEqual([]);
    for (const [one, other] of [[row, cut], [cut, row]]) {
      expect(rowFaults([{ ...one, part: `${part}-of-another` }, other], part, readOf, maxBytes)).not.toEqual([]);
      expect(rowFaults([{ ...one, file: `no-${one.file}` }, other], part, readOf, maxBytes)).not.toEqual([]);
      expect(rowFaults([{ ...one, bytes: one.bytes + 1 }, other], part, readOf, maxBytes)).not.toEqual([]);
      expect(rowFaults([{ ...one, triangles: one.triangles - 1 }, other], part, readOf, maxBytes)).not.toEqual([]);
      expect(rowFaults([{ ...one, materials: [...one.materials, 'another'] }, other], part, readOf, maxBytes)).not.toEqual([]);
    }
    expect(rowFaults([row, cut], part, readOf, Math.min(row.bytes, cut.bytes) - 1)).not.toEqual([]);
    expect(rowFaults([row, cut], part, (r) => ({ ...readOf(r), extensions: ['KHR_texture_basisu'] }), maxBytes)).not.toEqual([]);
  });

  it('stand in the layout\'s solid up to its top, close the way from side to side and from the floor to that top, and rise over it to what they hang from', () => {
    const size = vines.size as number[];
    const points = trianglesOf(readGlb(resolve(ROOT, modelsFolder(tablePath), wholeRow().file)));
    const reach = reachOf(points, vines, size[1] / 2);
    expect(standFaults(reach, size, OUT_SHARE, OPEN_SHARE)).toEqual([]);
    // Over the solid's top they rise to what they hang from; a file that ends at the solid's top begins in the air.
    expect(hangFaults(reachOf(points, vines), size, RISE_SHARE)).toEqual([]);
    expect(hangFaults(reach, size, RISE_SHARE)).not.toEqual([]);
    // Each broken copy is found: moved a metre along the way, across it, lifted; half as wide; half as high.
    const moved = (k: number, by: number): { min: number[]; max: number[] } => ({ min: reach.min.map((v, i) => (i === k ? v + by : v)), max: reach.max.map((v, i) => (i === k ? v + by : v)) });
    const scaled = (k: number, by: number): { min: number[]; max: number[] } => ({ min: reach.min.map((v, i) => (i === k ? v * by : v)), max: reach.max.map((v, i) => (i === k ? v * by : v)) });
    for (const k of [0, 1, 2]) expect(standFaults(moved(k, 1), size, OUT_SHARE, OPEN_SHARE)).not.toEqual([]);
    for (const k of [0, 1]) expect(standFaults(scaled(k, 0.5), size, OUT_SHARE, OPEN_SHARE)).not.toEqual([]);
    expect(standFaults(reachOf(points, { ...vines, centre: [vines.centre[0], vines.centre[1], vines.centre[2] + size[2]] }, size[1] / 2), size, OUT_SHARE, OPEN_SHARE)).not.toEqual([]);
  });

  it('are seen from a working view of the walker\'s eyes under them, which stands on the way before them, looks up over their solid\'s top, and is no judged view', () => {
    const size = vines.size as number[];
    const views = buildOf<UnitBuild & { workingViews: Record<string, WorkingView | string> }>(sources, BOARDWALK).workingViews;
    const names = Object.keys(views).filter((name) => name !== 'note');
    expect(names).toEqual([`${UNIT}.vines.up`]);
    // No working view is a row of `views`: nothing is kept, scored or compared from it.
    for (const name of names) expect(config.views[name]).toBeUndefined();
    const view = views[names[0]] as WorkingView;
    const faults = (v: WorkingView): string[] => viewFaults(v, UNIT, vines, size, VIEW_NEAR, VIEW_FAR, VIEW_UP);
    expect(faults(view)).toEqual([]);
    // Each broken copy is found: another unit, beside a picture, a later tick, beside the way, too near, too far, a look under the top, far over it, beside the vines.
    const placed = (p: number[], lookAt: number[]): WorkingView => ({ ...view, place: { p, lookAt } });
    const [x, z] = view.place.p; const at = view.place.lookAt; const away = Math.sign(z - vines.centre[2]);
    expect(faults({ ...view, unit: BOARDWALK })).not.toEqual([]);
    expect(faults({ ...view, beside: 'S04' })).not.toEqual([]);
    expect(faults({ ...view, state: { ...view.state, tick: 1 } })).not.toEqual([]);
    expect(faults(placed([x + size[0], z], at))).not.toEqual([]);
    expect(faults(placed([x, vines.centre[2] + away * size[2]], at))).not.toEqual([]);
    expect(faults(placed([x, z + away * size[1] * 2], at))).not.toEqual([]);
    expect(faults(placed([x, z], [at[0], vines.centre[1], at[2]]))).not.toEqual([]);
    expect(faults(placed([x, z], [at[0], at[1] + size[1], at[2]]))).not.toEqual([]);
    expect(faults(placed([x, z], [at[0] + size[0], at[1], at[2]]))).not.toEqual([]);
  });
});

describe('the causeway\'s thick vines, cut', () => {
  it('leave the walker\'s way open, hang at both sides of it from what the whole vines hang from, and have what was cut lying on the floor', () => {
    const size = vines.size as number[]; const half = config.walk.bodyWidthM / 2; const eye = config.walk.eyeHeightM;
    // The cut file is a file of nodes: its points are read at the rest the file itself holds.
    const points = placedPoints(onFloorOf(cutRow())); const whole = placedPoints(wholeRow());
    const faults = (of: Float32Array, solid: typeof vines = vines): string[] => cutFaults(of, solid, size, half, eye, LIE_SHARE, OUT_SHARE);
    expect(faults(points)).toEqual([]);
    // As wide as the whole vines stand, still inside the layout's solid in depth where they hang, and risen over its top to the same height.
    const hang = reachOf(points, vines); const was = reachOf(whole, vines);
    expect(hangFaults(hang, size, RISE_SHARE)).toEqual([]);
    expect(hang.max[1]).toBeCloseTo(was.max[1], 3);
    // What lies on the floor lies between the edges of the solid across the way: nothing but the lengths on the water (ON_WATER, held below) is thrown past them.
    const lying = reachOf(points, vines, -size[1] / 2 + size[1] * LIE_SHARE);
    expect(lying.min[0]).toBeGreaterThanOrEqual(-size[0] / 2);
    expect(lying.max[0]).toBeLessThanOrEqual(size[0] / 2);
    // The lengths on the water are held to where they lie, each by its name: whole beyond the outer face of its kerb, where the layout has water and nothing
    // of the layout stands, its lowest point under the level of the water and its highest over it.
    for (const [name, kerbName] of Object.entries(ON_WATER)) {
      expect((cutRow().nodes ?? []).map((node) => node.node), name).toContain(name);
      const length = placedPoints(aloneOf(cutRow(), name)); const reach = reachOf(length, vines); const kerb = kerbOf(kerbName);
      expect(waterFaults(length, kerbName), name).toEqual([]);
      // Each broken copy is found: the length back on the way's middle line, lifted off the water by a share of the solid's height, sunk as deep, and laid
      // where the nearest platform of its side stands.
      const turned = (vines.turn_y_deg ?? 0) === 0;
      expect(turned, 'the broken copies move a length along the layout\'s own x and z').toBe(true);
      expect(waterFaults(movedBy(length, [-(reach.min[0] + reach.max[0]) / 2, 0, 0]), kerbName), name).not.toEqual([]);
      expect(waterFaults(movedBy(length, [0, size[1] * LIE_SHARE, 0]), kerbName), name).toContain(waterFaults(movedBy(length, [0, size[1] * LIE_SHARE, 0]), kerbName).find((f) => f.startsWith('lies over the water')) ?? 'no fault of the water\'s level');
      expect(waterFaults(movedBy(length, [0, -size[1] * LIE_SHARE, 0]), kerbName), name).toContain(waterFaults(movedBy(length, [0, -size[1] * LIE_SHARE, 0]), kerbName).find((f) => f.startsWith('is sunk')) ?? 'no fault of the water\'s level');
      const wing = area.solids.map(boxIn).find((b) => b.kind === 'platform' && Math.sign(b.across[0] + b.across[1]) === kerb.side)!;
      const onWing = movedBy(length, [(wing.across[0] + wing.across[1]) / 2 - (reach.min[0] + reach.max[0]) / 2, 0, (wing.along[0] + wing.along[1]) / 2 - (reach.min[2] + reach.max[2]) / 2]);
      expect(waterFaults(onWing, kerbName), name).toContain(`lies where ${wing.name} stands`);
    }
    // Each broken copy is found: the whole vines (they close the way); the cut ones lifted off the floor by a share of the solid's height, sunk under it,
    // and moved across the way by half the solid's width (nothing hangs at one side, and what hung at the other stands in the way).
    expect(faults(whole)).toContain(faults(whole).find((f) => f.endsWith('in the walker\'s way')) ?? 'no fault of the way');
    const moved = (k: number, by: number): typeof vines => ({ ...vines, centre: vines.centre.map((v, i) => (i === k ? v - by : v)) });
    expect(faults(points, moved(1, size[1] * 2 * LIE_SHARE))).not.toEqual([]);
    expect(faults(points, moved(1, -size[2]))).not.toEqual([]);
    expect(faults(points, moved(0, size[0] / 2))).not.toEqual([]);
  });

  it('fall by the table (kit/02-SUBJECT.md, line 97: the cut pieces fall): every cut length is a node of the cut file that hangs, at the tick of the cut, where it hung in the whole vines, drops on its lowest point, never under the floor, and comes to rest where the file has it; what still hangs does not move', () => {
    const row = cutRow(); const nodes = row.nodes ?? []; const size = vines.size as number[]; const floor = vines.centre[1] - size[1] / 2; const slack = size[2] * OUT_SHARE;
    const glb = readGlb(resolve(ROOT, modelsFolder(tablePath), row.file));
    // The file's own nodes are the table's, each at the rest its row says.
    const held = (glb.json.nodes ?? []).filter((n) => (n.children ?? []).length > 0);
    expect(held.map((n) => n.name).sort()).toEqual(nodes.map((n) => n.node).sort());
    for (const node of nodes) {
      const of = held.find((n) => n.name === node.node)!; const q = of.rotation ?? [0, 0, 0, 1];
      (of.translation ?? [0, 0, 0]).forEach((v, i) => expect(v, node.node).toBeCloseTo(node.at.p[i], 3));
      expect(Math.abs(q.reduce((sum, v, i) => sum + v * node.at.q[i], 0)), node.node).toBeCloseTo(1, 4);
    }
    // One node does not move: what still hangs. Every other is a length that falls.
    const falls = nodes.filter((n) => n.moves !== undefined);
    expect(nodes.length - falls.length).toBe(1);
    expect(falls.length).toBeGreaterThan(0);
    for (const node of falls) {
      expect(node.moves!.kind, node.node).toBe('fall');
      const m = node.moves as FallRow;
      expect(m.startShare, node.node).toBeGreaterThanOrEqual(0); expect(m.startShare, node.node).toBeLessThan(1);
      expect(m.dropShare, node.node).toBeGreaterThan(0); expect(m.dropShare, node.node).toBeLessThan(1);
      // It drops on its lowest point, straight down, onto the floor or to where it stood on it; a length on the water drops to over its kerb instead.
      expect(m.from[1], node.node).toBeGreaterThanOrEqual(m.drop[1]); expect(m.drop[1], node.node).toBeGreaterThanOrEqual(floor);
      if (ON_WATER[node.node] === undefined) expect([m.drop[0], m.drop[2]], node.node).toEqual([m.from[0], m.from[2]]);
      else {
        expect(dropFaults(m, ON_WATER[node.node]), node.node).toEqual([]);
        // Each broken copy is found: a drop straight down, and a drop to the kerb's own top.
        expect(dropFaults({ ...m, drop: [m.from[0], m.drop[1], m.from[2]] }, ON_WATER[node.node]), node.node).not.toEqual([]);
        expect(dropFaults({ ...m, drop: [m.drop[0], kerbOf(ON_WATER[node.node]).box.top, m.drop[2]] }, ON_WATER[node.node]), node.node).not.toEqual([]);
      }
      expect(poseOfNode(node, 1), node.node).toEqual({ p: node.at.p, q: node.at.q });
    }
    // The fall begins with the tick after the cut: one length at least waits less than one tick of the fall's time.
    expect(Math.min(...falls.map((n) => n.moves!.startShare))).toBeLessThan(1 / fallTicks(world, UNIT));
    // At the tick of the cut every length hangs where it hung: up to the top of the layout's solid (over it the limb reaches far to its tree) the cut file's
    // points stand inside the reach of the whole vines, and close the way again.
    const at = (share: number): Float32Array => placedPoints(row, (node) => poseOfNode(node, share));
    const whole = placedPoints(wholeRow()); const was = reachOf(whole, vines, size[1] / 2); const hung = at(0); const now = reachOf(hung, vines, size[1] / 2);
    for (const k of [0, 1, 2]) { expect(now.min[k]).toBeGreaterThanOrEqual(was.min[k] - slack); expect(now.max[k]).toBeLessThanOrEqual(was.max[k] + slack); }
    const way = (points: Float32Array): string[] => cutFaults(points, vines, size, config.walk.bodyWidthM / 2, config.walk.eyeHeightM, LIE_SHARE, OUT_SHARE).filter((f) => f.endsWith('in the walker\'s way'));
    expect(way(hung)).not.toEqual([]);
    // At the end of the fall's time they stand as the file has them, and the way is open.
    const rest = placedPoints(row); const ended = at(1);
    expect(ended.length).toBe(rest.length);
    let far = 0; for (let i = 0; i < rest.length; i += 1) far = Math.max(far, Math.abs(rest[i] - ended[i]));
    expect(far).toBeLessThan(1e-3);
    expect(way(ended)).toEqual([]);
    // On the way down nothing that ends on the floor goes under it by more than a lump of skin or is thrown past the edges of the solid across the way; a length
    // on the water goes over its kerb, never through the deck or through the kerb.
    for (const share of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85]) {
      const points = placedPoints(onFloorOf(row), (node) => poseOfNode(node, share)); const reach = reachOf(points, vines, -size[1] / 2 + size[1] * LIE_SHARE);
      expect(lowestOver(points, floor), `share ${share}`).toBeGreaterThanOrEqual(-slack);
      expect(reach.min[0], `share ${share}`).toBeGreaterThanOrEqual(-size[0] / 2); expect(reach.max[0], `share ${share}`).toBeLessThanOrEqual(size[0] / 2);
      for (const [name, kerbName] of Object.entries(ON_WATER)) expect(throughFaults(placedPoints(aloneOf(row, name), (node) => poseOfNode(node, share)), kerbName, floor, slack), `${name}, share ${share}`).toEqual([]);
    }
    // A broken copy is found: a length on the water, half way through its drop to over its kerb, lowered by the solid's height.
    for (const [name, kerbName] of Object.entries(ON_WATER)) {
      const m = nodes.find((n) => n.node === name)!.moves as FallRow; const half = m.startShare + (1 - m.startShare) * m.dropShare / 2;
      const low = placedPoints(aloneOf(row, name), (node) => { const pose = poseOfNode(node, half); return { p: [pose.p[0], pose.p[1] - size[1], pose.p[2]], q: pose.q }; });
      expect(throughFaults(low, kerbName, floor, slack), name).not.toEqual([]);
    }
    // Each broken copy is found: the lengths hung a solid's width aside (they did not hang there), and the lengths hung under the floor.
    const aside = placedPoints(row, (node) => { const pose = poseOfNode(node, 0); return node.moves === undefined ? pose : { p: [pose.p[0] + size[0], pose.p[1], pose.p[2]], q: pose.q }; });
    expect(reachOf(aside, vines, size[1] / 2).max[0]).toBeGreaterThan(was.max[0] + slack);
    const sunk = placedPoints(row, (node) => { const pose = poseOfNode(node, 0.5); return node.moves === undefined ? pose : { p: [pose.p[0], pose.p[1] - size[1] * LIE_SHARE, pose.p[2]], q: pose.q }; });
    expect(lowestOver(sunk, floor)).toBeLessThan(-slack);
  });
});

// The lengths on the water, adrift (kit/FAULTS.md, causeway-2; the lead's rulings VD-1 and VD-3 of Dec 14, 2026): once at rest the lengths of ON_WATER
// drift, turn and bob a little, by the tick and the seed (src/scenes/afloat-pose.ts; src/scenes/causeway/draw.ts, vinesAt). Held below, from the points of
// the file and the numbers of world/layout.json, with no picture: at every tick of the take a length strays no farther from where it came to rest than its
// own bound, floats at the water's level, passes through no thing of the layout, no built file of the unit and no other length, and never comes under or
// onto the walker's way; nothing of the walk is changed by it; and on its way down it leaves the table's way only after it has gone over its kerb, with no jump.

/** A box along the axes of the world: its low corner and its high corner, in metres. `inSpace`: it is held as a box in space only (roomFaults). */
interface Room { name: string; lo: number[]; hi: number[]; inSpace?: boolean }
/** The box round some points. */
function roomOfPoints(name: string, points: ArrayLike<number>): Room {
  const lo = [Infinity, Infinity, Infinity]; const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < points.length; i += 1) { const k = i % 3; if (points[i] < lo[k]) lo[k] = points[i]; if (points[i] > hi[k]) hi[k] = points[i]; }
  return { name, lo, hi };
}
/** A thing of the layout as a box along the axes of the world: a turned box and an upright cylinder by the box round them, never smaller than the thing. */
function roomOfSolid(name: string, solid: { centre: readonly number[]; size?: readonly number[]; turn_y_deg?: number; shape?: string }): Room {
  const size = solid.size ?? [0, 0, 0]; const a = ((solid.turn_y_deg ?? 0) * Math.PI) / 180; const c = Math.abs(Math.cos(a)); const n = Math.abs(Math.sin(a));
  const round = solid.shape === 'cylinder';
  const half = [round ? size[0] / 2 : (size[0] * c + size[2] * n) / 2, size[1] / 2, round ? size[0] / 2 : (size[0] * n + size[2] * c) / 2];
  return { name, lo: solid.centre.map((v, k) => v - half[k]), hi: solid.centre.map((v, k) => v + half[k]) };
}
/** How far two boxes lie apart on the ground, seen from above: 0 where one lies over the other. */
const planGap = (a: Room, b: Room): number => Math.hypot(Math.max(0, a.lo[0] - b.hi[0], b.lo[0] - a.hi[0]), Math.max(0, a.lo[2] - b.hi[2], b.lo[2] - a.hi[2]));
/** Whether two boxes lie over each other, seen from above, or touch there: no room between them on the ground. */
const noPlanGap = (a: Room, b: Room): boolean => a.lo[0] <= b.hi[0] && b.lo[0] <= a.hi[0] && a.lo[2] <= b.hi[2] && b.lo[2] <= a.hi[2];
/** Whether two boxes meet. */
const meet = (a: Room, b: Room): boolean => a.hi[0] > b.lo[0] && a.lo[0] < b.hi[0] && a.hi[1] > b.lo[1] && a.lo[1] < b.hi[1] && a.hi[2] > b.lo[2] && a.lo[2] < b.hi[2];
/** How far a box lies, seen from above, from a stretch of a way between two of its points: 0 where the stretch goes under or over the box. */
function planGapOfWay(box: Room, from: readonly number[], to: readonly number[]): number {
  const x0 = box.lo[0]; const x1 = box.hi[0]; const z0 = box.lo[2]; const z1 = box.hi[2]; const ax = from[0]; const az = from[2]; const dx = to[0] - ax; const dz = to[2] - az;
  // The stretch through the box: where it comes in and goes out along each axis.
  let first = 0; let last = 1;
  if (dx === 0) { if (ax < x0 || ax > x1) last = -1; } else { const a = (x0 - ax) / dx; const b = (x1 - ax) / dx; first = Math.max(first, Math.min(a, b)); last = Math.min(last, Math.max(a, b)); }
  if (dz === 0) { if (az < z0 || az > z1) last = -1; } else { const a = (z0 - az) / dz; const b = (z1 - az) / dz; first = Math.max(first, Math.min(a, b)); last = Math.min(last, Math.max(a, b)); }
  if (first <= last) return 0;
  // Apart: the nearest of the stretch's two ends to the box and of the box's four corners to the stretch.
  const toBox = (x: number, z: number): number => { const a = x < x0 ? x0 - x : x > x1 ? x - x1 : 0; const b = z < z0 ? z0 - z : z > z1 ? z - z1 : 0; return Math.sqrt(a * a + b * b); };
  const long = dx * dx + dz * dz;
  const toWay = (x: number, z: number): number => { const t = long === 0 ? 0 : Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / long)); const a = x - ax - t * dx; const b = z - az - t * dz; return Math.sqrt(a * a + b * b); };
  return Math.min(toBox(ax, az), toBox(to[0], to[2]), toWay(x0, z0), toWay(x0, z1), toWay(x1, z0), toWay(x1, z1));
}

/** The drift as the config has it, and the ticks of the kept take (tools/kept-take.json): the film's take, at every tick of which the bounds are held. */
const afloat: AfloatBuild = afloatOf(sources);
const TAKE_TICKS = json<{ ticks: number }>('tools', 'kept-take.json').ticks;
/** The vines' part of the slot once the cut pieces have come to rest: the last state the route stands in. */
const restSlot = (): CausewaySlot['vines'] => (stateIn(UNIT, lastStateOf(UNIT)).slots[UNIT] as CausewaySlot).vines;
/** The slowest of the look's ripples, in metres a second (config/look.json, water.rippleSpeedMps): a length on still water goes slower than that. */
const SLOWEST_RIPPLE_MPS = Math.min(...json<{ water: { rippleSpeedMps: number[] } }>('config', 'look.json').water.rippleSpeedMps);

/** A length afloat, read once: its row of the table, its points in its node's own frame and at the file's rest, and its numbers of the config. */
interface Adrift { name: string; kerb: string; index: number; node: NodeRow; own: Float64Array; rest: Float32Array; of: AfloatLength }
function adriftLengths(): Adrift[] {
  const row = cutRow(); const nodes = row.nodes ?? [];
  return Object.keys(afloat.lengths).map((name) => {
    const index = nodes.findIndex((node) => node.node === name); const node = nodes[index];
    const rest = placedPoints(aloneOf(row, name)); const own = new Float64Array(rest.length);
    for (let i = 0; i < rest.length; i += 3) own.set(turnedBy(turnBack(node.at.q), [rest[i] - node.at.p[0], rest[i + 1] - node.at.p[1], rest[i + 2] - node.at.p[2]]), i);
    return { name, kerb: ON_WATER[name], index, node, own, rest, of: afloat.lengths[name] };
  });
}
/** The points of a length where a pose has it, written into `out`. */
function placeInto(out: Float32Array, own: Float64Array, pose: Pose): void {
  const [x, y, z, w] = pose.q; const [px, py, pz] = pose.p;
  for (let i = 0; i < own.length; i += 3) {
    const a = own[i]; const b = own[i + 1]; const c = own[i + 2]; const tx = 2 * (y * c - z * b); const ty = 2 * (z * a - x * c); const tz = 2 * (x * b - y * a);
    out[i] = a + w * tx + (y * tz - z * ty) + px; out[i + 1] = b + w * ty + (z * tx - x * tz) + py; out[i + 2] = c + w * tz + (x * ty - y * tx) + pz;
  }
}
/** How far the farthest point of some points stands from where it stands in others. */
function farthest(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let most = 0;
  for (let i = 0; i < a.length; i += 3) { const d = (a[i] - b[i]) ** 2 + (a[i + 1] - b[i + 1]) ** 2 + (a[i + 2] - b[i + 2]) ** 2; if (d > most) most = d; }
  return Math.sqrt(most);
}

/**
 * The cut file as the unit draws it at every tick of the take once the pieces are at rest (vinesAt, with the slot at rest), read once for the cases
 * below: of each length afloat the seven numbers of its pose at each tick, as they are drawn; and what was wrong with the rest of the list at a tick
 * (not the nodes of the cut file in their order, or a node that is not afloat off the table's rest by any number).
 */
interface TakeDrawn { poses: Float64Array[]; wrong: string[] }
let takeKept: TakeDrawn | undefined;
function takeDrawn(): TakeDrawn {
  if (takeKept !== undefined) return takeKept;
  const slot = restSlot(); const nodes = cutRow().nodes ?? []; const names = Object.keys(afloat.lengths); const index = names.map((name) => nodes.findIndex((node) => node.node === name));
  const poses = names.map(() => new Float64Array(TAKE_TICKS * 7)); const wrong: string[] = [];
  const rest = nodes.map((node) => poseOfNode(node, 1));
  for (let tick = 0; tick < TAKE_TICKS; tick += 1) {
    const things = vinesAt(slot, world, tick);
    if (things.length !== nodes.length) { if (wrong.length < 12) wrong.push(`tick ${tick}: ${things.length} things, not the cut file's ${nodes.length} nodes`); continue; }
    for (let i = 0; i < things.length; i += 1) {
      const thing = things[i]; const at = index.indexOf(i);
      if (thing.node !== nodes[i].node || thing.part !== part) { if (wrong.length < 12) wrong.push(`tick ${tick}: the thing in the place of ${nodes[i].node} is ${thing.node} of ${thing.part}`); continue; }
      if (at >= 0) { poses[at].set(thing.pose.p, tick * 7); poses[at].set(thing.pose.q, tick * 7 + 3); continue; }
      const p = thing.pose.p; const q = thing.pose.q; const r = rest[i];
      if (p[0] !== r.p[0] || p[1] !== r.p[1] || p[2] !== r.p[2] || q[0] !== r.q[0] || q[1] !== r.q[1] || q[2] !== r.q[2] || q[3] !== r.q[3]) { if (wrong.length < 12) wrong.push(`tick ${tick}: ${thing.node}, which is not afloat, does not stand at the table's rest`); }
    }
  }
  takeKept = { poses, wrong };
  return takeKept;
}
/** A pose out of the take's numbers. */
const poseAt = (poses: Float64Array, tick: number): Pose => ({ p: [poses[tick * 7], poses[tick * 7 + 1], poses[tick * 7 + 2]], q: [poses[tick * 7 + 3], poses[tick * 7 + 4], poses[tick * 7 + 5], poses[tick * 7 + 6]] });

/** Every thing of world/layout.json that is no sheet of water, of every area, as a box. */
const layoutRooms = (): Room[] => sources.layout.areas.flatMap((a) => a.solids.filter((solid) => solid.kind !== 'water').map((solid) => roomOfSolid(`${solid.name} (area ${a.id} of the layout)`, solid)));
/** Every built file the unit draws once the vines are cut, the cut file aside, as the box round its points where its pose has it. Read once. */
let builtKept: Room[] | undefined;
function builtRooms(): Room[] {
  if (builtKept !== undefined) return builtKept;
  const models = drawn(UNIT, stateIn(UNIT, lastStateOf(UNIT))).filter((thing): thing is BuiltModel => thing.is === 'model' && thing.part !== part);
  builtKept = models.map((model) => {
    if (model.node !== undefined) throw new Error(`${model.file} is drawn by its node ${model.node}: this measure reads whole files`);
    const points = trianglesOf(readGlb(resolve(ROOT, model.file))); const placed = new Float32Array(points.length);
    placeInto(placed, Float64Array.from(points), model.pose);
    return roomOfPoints(`${model.file} (built)`, placed);
  });
  return builtKept;
}
/**
 * Every node of the cut file that is not named afloat, at the rest the file holds, as the box round its points. Each is held as a box in space: what still
 * hangs reaches from the way's sides high over the water to its tree, and is no floor and no solid, so a length may lie under its box's plan, never in its box.
 */
const otherLengthRooms = (): Room[] => (cutRow().nodes ?? []).filter((node) => !Object.hasOwn(afloat.lengths, node.node)).map((node) => ({ ...roomOfPoints(`${node.node} (of the cut file)`, placedPoints(aloneOf(cutRow(), node.node))), inSpace: true }));
/** Every stretch of the walker's way of every area of the layout. */
const wayStretches = (): { area: string; from: number[]; to: number[] }[] =>
  sources.layout.areas.flatMap((a) => { const path = ((a as unknown as { path?: { p: number[] }[] }).path ?? []).map((point) => point.p); return path.slice(1).map((to, i) => ({ area: String(a.id), from: path[i], to })); });

/**
 * What is wrong with a length afloat where it lies, read from its points: it meets a thing. A thing of the layout or a built file whose top stands at
 * the water's level or over it is held seen from above (the length lies neither in it, nor under it, nor on it: so it is never under or on a floor of
 * the walker's, and never under a thing that stands over the water); a thing that lies wholly under the water's level (the bed), and a box marked
 * `inSpace` (another node of the cut file), is held as a box in space. And it lies nearer to the line of the walker's way, seen from above, than half his width.
 */
function roomFaults(box: Room, rooms: readonly Room[], ways: readonly { area: string; from: number[]; to: number[] }[], halfWidth: number): string[] {
  const out: string[] = [];
  for (const room of rooms) if (room.inSpace !== true && room.hi[1] >= waterY ? noPlanGap(box, room) : meet(box, room)) out.push(`meets ${room.name}`);
  for (const way of ways) if (planGapOfWay(box, way.from, way.to) <= halfWidth) out.push(`lies on the walker's way of area ${way.area}`);
  return out;
}

/** A copy of the world with a copy of the config that `change` has changed. */
function worldWith(change: (afloat: AfloatBuild, config: typeof sources.config) => void): World {
  const copy = structuredClone(sources.config) as typeof sources.config;
  change(afloatOf({ ...sources, config: copy }), copy);
  return { ...world, sources: { ...sources, config: copy } };
}

describe('the causeway\'s cut lengths on the water, adrift', () => {
  it('are named in the config exactly as the nodes of the cut file that lie on the water at rest, each with the middle and the reach of its own points, a bound of half its own tightest room at most, and a drift, a turn and a bob that stay inside that bound', () => {
    const row = cutRow(); const nodes = row.nodes ?? [];
    // The names: the nodes that lie on the water at rest by the measure this file holds them to (waterFaults, beyond a kerb of the layout), and no other.
    const kerbs = area.solids.filter((solid) => /^Kerb\b/.test(solid.name)).map((solid) => solid.name);
    expect(kerbs.length).toBeGreaterThan(0);
    for (const kerb of Object.values(ON_WATER)) expect(kerbs).toContain(kerb);
    const onWater = nodes.filter((node) => kerbs.some((kerb) => waterFaults(placedPoints(aloneOf(row, node.node)), kerb).length === 0)).map((node) => node.node);
    expect(Object.keys(afloat.lengths).sort()).toEqual([...onWater].sort());
    expect(Object.keys(afloat.lengths).sort()).toEqual(Object.keys(ON_WATER).sort());
    expect(onWater.length).toBeGreaterThan(0);
    // A broken copy is found: a config that names a length that lies on the floor, and one that leaves a length on the water out.
    const onFloor = nodes.find((node) => node.moves !== undefined && !onWater.includes(node.node))!.node;
    expect([...Object.keys(afloat.lengths), onFloor].sort()).not.toEqual([...onWater].sort());
    expect(Object.keys(afloat.lengths).slice(1).sort()).not.toEqual([...onWater].sort());
    // The times and the bob they share: each over nought.
    for (const key of ['driftSeconds', 'turnSeconds', 'bobSeconds', 'bobM'] as const) expect(afloat[key], key).toBeGreaterThan(0);
    const rooms = [...layoutRooms(), ...builtRooms()].filter((room) => room.hi[1] >= waterY);
    const lengths = adriftLengths();
    for (const length of lengths) {
      const { name, of } = length; const box = roomOfPoints(name, length.rest);
      // The middle and the reach are the file's: the middle of the box of its points at rest, and how far its farthest point lies from that middle.
      const middle = box.lo.map((v, k) => (v + box.hi[k]) / 2);
      of.middle.forEach((v, k) => expect(Math.abs(v - middle[k]), `${name}, middle ${k}`).toBeLessThanOrEqual(0.001));
      let reach = 0; for (let i = 0; i < length.rest.length; i += 3) reach = Math.max(reach, Math.hypot(length.rest[i] - of.middle[0], length.rest[i + 1] - of.middle[1], length.rest[i + 2] - of.middle[2]));
      expect(of.reachM, name).toBeGreaterThanOrEqual(reach); expect(of.reachM - reach, name).toBeLessThanOrEqual(0.001);
      // The bound: over nought, and half of this length's own tightest room at rest at most (the lead's ruling VD-3, point 3a): seen from above, to the
      // nearest thing of the layout or built file of the unit that stands at the water's level or over it, or other length afloat.
      const others = lengths.filter((other) => other !== length).map((other) => roomOfPoints(other.name, other.rest));
      const room = Math.min(...[...rooms, ...others].map((other) => planGap(box, other)));
      expect(room, name).toBeGreaterThan(0);
      expect(of.strayM, name).toBeGreaterThan(0); expect(of.strayM, name).toBeLessThanOrEqual(room / 2);
      // The sizes stay inside the bound by their own sum: the way of the middle (round its circle, and up or down by the bob) and the chord the turn gives the farthest point.
      const most = Math.hypot(of.driftM, afloat.bobM) + 2 * of.reachM * Math.sin(((of.turnDeg * Math.PI) / 180) / 2);
      expect(most, name).toBeLessThanOrEqual(of.strayM);
      expect(of.driftM, name).toBeGreaterThan(0); expect(of.turnDeg, name).toBeGreaterThan(0);
      // The bob keeps it afloat: its lowest point stays under the water's level and its highest over it.
      expect(box.lo[1] + afloat.bobM, name).toBeLessThan(waterY); expect(box.hi[1] - afloat.bobM, name).toBeGreaterThan(waterY);
      // Two lengths afloat never meet: seen from above they lie farther apart at rest than their two bounds together.
      for (const other of lengths) if (other !== length) expect(planGap(box, roomOfPoints(other.name, other.rest)), `${name} and ${other.name}`).toBeGreaterThan(of.strayM + other.of.strayM);
    }
  });

  it('lie, at every tick of the take, within their own bound of where they came to rest, at the water\'s level, clear of every thing of the layout, of every built file of the unit and of every other length, and off the walker\'s way; they go slower than the slowest ripple, and every other node stands at the table\'s rest', () => {
    const slot = restSlot(); const lengths = adriftLengths(); const nodes = cutRow().nodes ?? []; const halfWidth = config.walk.bodyWidthM / 2;
    expect(slot.cut).toBe(true); expect(slot.fallenTicks).toBeGreaterThanOrEqual(fallTicks(world, UNIT));
    expect(TAKE_TICKS).toBeGreaterThan(fallTicks(world, UNIT));
    const rooms = [...layoutRooms(), ...builtRooms(), ...otherLengthRooms()]; const ways = wayStretches();
    expect(rooms.length).toBeGreaterThan(nodes.length); expect(ways.length).toBeGreaterThan(0);
    const take = takeDrawn();
    // Every tick's list is the nodes of the cut file in their order, and every node that is not afloat stands at the table's rest, number for number.
    expect(take.wrong).toEqual([]);
    expect(lengths.map((length) => length.name)).toEqual(Object.keys(afloat.lengths));
    const now = lengths.map((length) => new Float32Array(length.rest.length)); const was = lengths.map((length) => new Float32Array(length.rest.length));
    const faults: string[] = []; const say = (tick: number, name: string, what: string): void => { if (faults.length < 12) faults.push(`tick ${tick}, ${name}: ${what}`); };
    const strayed = lengths.map(() => 0); const fastest = lengths.map(() => 0); const perTick = SLOWEST_RIPPLE_MPS * world.tickSeconds;
    for (let tick = 0; tick < TAKE_TICKS; tick += 1) {
      const boxes: Room[] = [];
      lengths.forEach((length, i) => {
        placeInto(now[i], length.own, poseAt(take.poses[i], tick));
        const far = farthest(now[i], length.rest); if (far > strayed[i]) strayed[i] = far;
        if (far > length.of.strayM) say(tick, length.name, `a point of it stands ${far.toFixed(4)} m from where it lay at rest, over its bound of ${length.of.strayM}`);
        for (const fault of waterFaults(now[i], length.kerb)) say(tick, length.name, fault);
        const box = roomOfPoints(length.name, now[i]); boxes.push(box);
        for (const fault of roomFaults(box, rooms, ways, halfWidth)) say(tick, length.name, fault);
        if (tick > 0) { const step = farthest(now[i], was[i]); if (step > fastest[i]) fastest[i] = step; if (step > perTick) say(tick, length.name, `a point of it goes ${step.toFixed(5)} m in one tick, faster than the slowest ripple`); }
        was[i].set(now[i]);
      });
      for (let i = 0; i < boxes.length; i += 1) for (let k = i + 1; k < boxes.length; k += 1) if (noPlanGap(boxes[i], boxes[k])) say(tick, boxes[i].name, `lies over or under ${boxes[k].name}`);
    }
    expect(faults).toEqual([]);
    // They do drift: each strays from its rest, by more than a tenth of its bound and never over it, and moves from tick to tick.
    lengths.forEach((length, i) => {
      expect(strayed[i], length.name).toBeGreaterThan(length.of.strayM / 10); expect(strayed[i], length.name).toBeLessThanOrEqual(length.of.strayM);
      expect(fastest[i], length.name).toBeGreaterThan(0);
    });
  }, 120000);

  it('are found by that measure where a copy is broken: a round ten times as wide, a length lifted off the water, sunk under it, laid on the platform, laid on the way, and a thing of the layout set where a length lies', () => {
    const slot = restSlot(); const lengths = adriftLengths(); const halfWidth = config.walk.bodyWidthM / 2;
    const rooms = [...layoutRooms(), ...builtRooms(), ...otherLengthRooms()]; const ways = wayStretches();
    const wide = worldWith((copy) => { for (const length of Object.values(copy.lengths)) length.driftM *= 10; });
    const size = vines.size as number[];
    for (const length of lengths) {
      const at = (of: World, tick: number): Float32Array => { const out = new Float32Array(length.rest.length); placeInto(out, length.own, vinesAt(slot, of, tick)[length.index].pose); return out; };
      const good = at(world, 600);
      expect(farthest(good, length.rest), length.name).toBeLessThanOrEqual(length.of.strayM);
      expect(waterFaults(good, length.kerb), length.name).toEqual([]);
      expect(roomFaults(roomOfPoints(length.name, good), rooms, ways, halfWidth), length.name).toEqual([]);
      // A round ten times as wide: over its bound at every tick asked.
      for (const tick of [0, 600, 9727, TAKE_TICKS - 1]) expect(farthest(at(wide, tick), length.rest), `${length.name}, tick ${tick}`).toBeGreaterThan(length.of.strayM);
      // Lifted off the water and sunk under it, by a share of the solid's height: the water's own measure says so.
      expect(waterFaults(movedBy(good, [0, size[1] * LIE_SHARE, 0]), length.kerb).some((f) => f.startsWith('lies over the water')), length.name).toBe(true);
      expect(waterFaults(movedBy(good, [0, -size[1] * LIE_SHARE, 0]), length.kerb).some((f) => f.startsWith('is sunk')), length.name).toBe(true);
      // Laid where the platform of its side stands, by the room it has to it and a bound more; and laid on the way's middle line.
      const box = roomOfPoints(length.name, good); const wing = roomOfSolid('the wing', area.solids.find((solid) => solid.kind === 'platform' && Math.sign(solid.centre[0]) === Math.sign(box.lo[0]))!);
      const toWing = [Math.max(0, wing.lo[0] - box.hi[0]) - Math.max(0, box.lo[0] - wing.hi[0]), 0, Math.max(0, wing.lo[2] - box.hi[2]) - Math.max(0, box.lo[2] - wing.hi[2])].map((v) => v + Math.sign(v) * length.of.strayM);
      expect(roomFaults(roomOfPoints(length.name, movedBy(good, toWing)), rooms, ways, halfWidth).some((f) => f.includes(area.solids.find((solid) => solid.kind === 'platform' && Math.sign(solid.centre[0]) === Math.sign(box.lo[0]))!.name)), length.name).toBe(true);
      const onWay = movedBy(good, [-(box.lo[0] + box.hi[0]) / 2, 0, 0]);
      expect(roomFaults(roomOfPoints(length.name, onWay), rooms, ways, halfWidth).some((f) => f.startsWith('lies on the walker\'s way')), length.name).toBe(true);
      // Under the way, an eye's height down: still found, seen from above.
      expect(roomFaults(roomOfPoints(length.name, movedBy(onWay, [0, -config.walk.eyeHeightM, 0])), rooms, ways, halfWidth), length.name).not.toEqual([]);
      // A thing set where the length lies, at the water's level, and one set under the water's level where the length reaches down to: each is met.
      expect(roomFaults(box, [{ name: 'a stone of the test', lo: [box.lo[0], waterY, box.lo[2]], hi: [box.hi[0], waterY + 1, box.hi[2]] }], [], halfWidth), length.name).toEqual(['meets a stone of the test']);
      expect(roomFaults(box, [{ name: 'a bed of the test', lo: [box.lo[0], box.lo[1] - 1, box.lo[2]], hi: [box.hi[0], (box.lo[1] + waterY) / 2, box.hi[2]] }], [], halfWidth), length.name).toEqual(['meets a bed of the test']);
      // A node of the cut file whose box holds the length is met; one whose box reaches over the length, as what still hangs does, is not.
      expect(roomFaults(box, [{ name: 'a node of the test', lo: [box.lo[0], box.lo[1], box.lo[2]], hi: [box.hi[0], waterY + 5, box.hi[2]], inSpace: true }], [], halfWidth), length.name).toEqual(['meets a node of the test']);
      expect(roomFaults(box, [{ name: 'a node of the test', lo: [box.lo[0], box.hi[1] + 1, box.lo[2]], hi: [box.hi[0], waterY + 5, box.hi[2]], inSpace: true }], [], halfWidth), length.name).toEqual([]);
      // The bed that lies under it, as the layout has it, is not met: there is water between.
      expect(roomFaults(box, [{ name: 'a bed of the test', lo: [box.lo[0], box.lo[1] - 1, box.lo[2]], hi: [box.hi[0], box.lo[1] - 0.5, box.hi[2]] }], [], halfWidth), length.name).toEqual([]);
    }
    // The measure of the way: a stretch that goes through a box, one that ends in it, one that passes a corner, one beside it.
    const box: Room = { name: 'a box of the test', lo: [0, 0, 0], hi: [2, 1, 1] };
    expect(planGapOfWay(box, [-1, 0, 0.5], [3, 0, 0.5])).toBe(0);
    expect(planGapOfWay(box, [1, 0, 0.5], [1, 0, 5])).toBe(0);
    expect(planGapOfWay(box, [-1, 0, 2], [3, 0, 2])).toBeCloseTo(1, 12);
    expect(planGapOfWay(box, [3, 0, 0], [2, 0, 2])).toBeCloseTo(Math.hypot(2, 1) / 5, 12);
    expect(planGapOfWay(box, [5, 0, 5], [5, 0, 5])).toBeCloseTo(Math.hypot(3, 4), 12);
    expect(planGap(box, { name: 'another', lo: [3, 5, 2], hi: [4, 6, 3] })).toBeCloseTo(Math.hypot(1, 1), 12);
    expect(meet(box, { name: 'another', lo: [1, 0.5, 0.5], hi: [4, 6, 3] })).toBe(true);
    expect(meet(box, { name: 'another', lo: [1, 2, 0.5], hi: [4, 6, 3] })).toBe(false);
    // A turned box and a cylinder of the layout are held by the box round them.
    const turned = roomOfSolid('turned', { centre: [0, 0, 0], size: [2, 1, 4], turn_y_deg: 90 });
    turned.lo.forEach((v, k) => expect(v).toBeCloseTo([-2, -0.5, -1][k], 9));
    expect(roomOfSolid('round', { centre: [1, 0, 1], size: [2, 3, 9], shape: 'cylinder' })).toEqual({ name: 'round', lo: [0, -1.5, 0], hi: [2, 1.5, 2] });
  });

  it('are the same at the same tick on every run and in any order of asking, are another drift with another seed inside the same bounds, and are what the unit draws', () => {
    const slot = restSlot(); const lengths = adriftLengths(); const state = stateIn(UNIT, lastStateOf(UNIT));
    for (const tick of [0, 1, 600, 9727, TAKE_TICKS - 1]) {
      const a = JSON.stringify(vinesAt(slot, world, tick));
      vinesAt(slot, world, tick + 1000); vinesAt(slot, world, 3);
      expect(JSON.stringify(vinesAt(slot, world, tick)), `tick ${tick}`).toBe(a);
      // What the unit's drawing hands the page at that tick is that list, for the vines' part.
      expect(JSON.stringify(drawing.draw(state.slots[UNIT] as CausewaySlot, tick, world).filter((thing) => (thing as { part?: string }).part === part)), `tick ${tick}`).toBe(a);
    }
    expect(JSON.stringify(vinesAt(slot, world, 0))).not.toBe(JSON.stringify(vinesAt(slot, world, 1)));
    // Another seed: another drift, and the same bounds at the ticks asked (the bounds are the sizes', whatever the seed starts).
    for (const seed of [1, 2, 3, 5, 8, 13, 21, 34]) {
      const other = worldWith((_afloat, copy) => { (copy as { seed: number }).seed = sources.config.seed + seed; });
      for (let tick = 0; tick < TAKE_TICKS; tick += 997) {
        const things = vinesAt(slot, other, tick);
        for (const length of lengths) {
          const points = new Float32Array(length.rest.length); placeInto(points, length.own, things[length.index].pose);
          expect(farthest(points, length.rest), `${length.name}, seed ${seed}, tick ${tick}`).toBeLessThanOrEqual(length.of.strayM);
          expect(waterFaults(points, length.kerb), `${length.name}, seed ${seed}, tick ${tick}`).toEqual([]);
        }
      }
      expect(JSON.stringify(vinesAt(slot, other, 600))).not.toBe(JSON.stringify(vinesAt(slot, world, 600)));
    }
    // The vines whole do not read the tick.
    const whole = { ...slot, cut: false, fallenTicks: 0 };
    expect(JSON.stringify(vinesAt(whole, world, 600))).toBe(JSON.stringify(vinesAt(whole, world, 0)));
  });

  it('change nothing of the walk: the same solids, and nothing a hand can reach, with the drift and with every size of it at nought', () => {
    // No solid is added and none is moved (the lead's ruling VD-1, rider 4): the walk's shapes of the unit are the same in a world whose drift is nought,
    // and no shape of them is of the vines' part once they are cut.
    const still = worldWith((copy) => { copy.bobM = 0; for (const length of Object.values(copy.lengths)) { length.driftM = 0; length.turnDeg = 0; } });
    const state = stateIn(UNIT, lastStateOf(UNIT));
    const shapes = (of: World, stateId: string): { id: string }[] => movingOf(of, stateIn(UNIT, stateId, of)).filter((m) => m.system === UNIT).flatMap((m) => m.moving.shapes) as { id: string }[];
    let before = 0;
    for (const stateId of wayStates()) {
      expect(JSON.stringify(shapes(world, stateId)), stateId).toBe(JSON.stringify(shapes(still, stateId)));
      before += shapes(world, stateId).filter((shape) => shape.id === part).length;
    }
    // The whole vines are a shape of the walk in the states before the cut, and no shape of the walk is of their part once they are cut.
    expect(before).toBeGreaterThan(0);
    expect(shapes(world, lastStateOf(UNIT)).filter((shape) => shape.id === part)).toEqual([]);
    // The slot is as it was: no key of the drift stands in the state, so no tick of a take moves by it.
    expect(JSON.stringify(state.slots[UNIT])).toBe(JSON.stringify(stateIn(UNIT, lastStateOf(UNIT), still).slots[UNIT]));
    expect(Object.keys((state.slots[UNIT] as CausewaySlot).vines).sort()).toEqual(Object.keys(restSlot()).sort());
    // With every size at nought the cut file stands at the table's rest, number for number, at every tick asked.
    const rest = JSON.stringify((cutRow().nodes ?? []).map((node) => poseOfNode(node, 1)));
    for (const tick of [0, 600, 9727, TAKE_TICKS - 1]) expect(JSON.stringify(vinesAt(restSlot(), still, tick).map((thing) => thing.pose)), `tick ${tick}`).toBe(rest);
  });

  it('are told to the gathering of frames (src/core/moved.ts) in every tick of the take, as things that moved by themselves, and no other node of the cut file is', () => {
    // The drawer of the models tells a thing by the numbers of its pose (src/core/models.ts, ModelsDrawer.tell): where they are not what they were when it
    // was laid last, a ball round where it stood and a ball round where it stands. Here the same numbers are told to a `Moved` of the tree, tick by tick.
    const slot = restSlot(); const lengths = adriftLengths(); const nodes = cutRow().nodes ?? []; const take = takeDrawn();
    // Every node that is not afloat stands at the table's rest at every tick (held by the take's pass): its numbers are the rest's.
    expect(take.wrong).toEqual([]);
    const moved = new Moved(); const stood: (Stood | null)[] = nodes.map(() => null);
    const rest = nodes.map((node) => { const pose = poseOfNode(node, 1); return [pose.p[0], pose.p[1], pose.p[2], pose.q[0], pose.q[1], pose.q[2], pose.q[3]]; });
    const afloatAt = nodes.map((_, i) => lengths.findIndex((length) => length.index === i));
    const faults: string[] = []; let atRest = 0;
    for (let tick = 0; tick < TAKE_TICKS; tick += 1) {
      for (let i = 0; i < nodes.length; i += 1) {
        const at = afloatAt[i] < 0 ? rest[i] : Array.from(take.poses[afloatAt[i]].subarray(tick * 7, tick * 7 + 7));
        if (afloatAt[i] >= 0 && at.every((n, k) => n === rest[i][k])) atRest += 1;
        // A ball of the test: it says which node it is of and at which tick it was asked for.
        stood[i] = moved.tell(stood[i], at, '', (): Ball => [i, tick, 0, 1]);
      }
      const told = moved.take() as Ball[];
      // At the first tick every node is laid for the first time: one ball each. From then on: of each length afloat the ball where it stood and the ball where it stands, and nothing else.
      const wanted = tick === 0 ? nodes.map((_, i) => [i, 0]) : lengths.flatMap((length) => [[length.index, tick - 1], [length.index, tick]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const got = told.map((ball) => [ball[0], ball[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      if ((got.length !== wanted.length || got.some((ball, k) => ball[0] !== wanted[k][0] || ball[1] !== wanted[k][1])) && faults.length < 8) faults.push(`tick ${tick}: told ${JSON.stringify(got)}, not ${JSON.stringify(wanted)}`);
    }
    expect(faults).toEqual([]);
    // No tick has a length afloat at its rest to the last number: it stands off its rest, and is told, at every tick.
    expect(atRest).toBe(0);
    // Two lengths give four balls a tick: far under what the gathering takes one by one.
    expect(lengths.length * 2).toBeLessThan(MOVED_MOST);
    // A broken copy is found: a length that lies still is not told after its first tick.
    const still = worldWith((copy) => { copy.bobM = 0; for (const length of Object.values(copy.lengths)) { length.driftM = 0; length.turnDeg = 0; } });
    const quiet = new Moved(); let last: Stood | null = null; let balls = 0;
    for (let tick = 0; tick < 10; tick += 1) { const pose = vinesAt(slot, still, tick)[lengths[0].index].pose; last = quiet.tell(last, [...pose.p, ...pose.q], '', (): Ball => [0, tick, 0, 1]); balls += quiet.take().length; }
    expect(balls).toBe(1);
  }, 120000);

  it('fall by the table as before: no drift while a length hangs and goes over its kerb, then more of it, smoothly, on its way down to the water, with no jump as it comes to rest, whatever the tick of the cut; every other node falls by the table to the last number', () => {
    const slot = restSlot(); const lengths = adriftLengths(); const nodes = cutRow().nodes ?? []; const total = fallTicks(world, UNIT);
    const size = vines.size as number[]; const floor = vines.centre[1] - size[1] / 2; const slack = size[2] * OUT_SHARE; const seconds = world.tickSeconds;
    // The ticks at which the cut is tried: the first, the last from which the fall ends within the take, and a spread between (691 is a prime of the test).
    const cuts = [0, TAKE_TICKS - total - 2]; for (let tick = 691; tick < TAKE_TICKS - total - 2; tick += 691) cuts.push(tick);
    const faults: string[] = []; const say = (what: string): void => { if (faults.length < 12) faults.push(what); };
    const sizesOf = (of: AfloatLength) => ({ driftM: of.driftM, driftSeconds: afloat.driftSeconds, turnDeg: of.turnDeg, turnSeconds: afloat.turnSeconds, bobM: afloat.bobM, bobSeconds: afloat.bobSeconds });
    let jumps = 0; let untouched = 0; let letIn = 0;
    for (const cut of cuts) {
      const off = lengths.map((length) => new Float32Array(length.rest.length)); const offWas = lengths.map((length) => new Float32Array(length.rest.length));
      const table = lengths.map((length) => new Float32Array(length.rest.length)); const tableWas = lengths.map((length) => new Float32Array(length.rest.length));
      const now = lengths.map((length) => new Float32Array(length.rest.length));
      const brokenWas = lengths.map((length) => new Float32Array(length.rest.length)); const middleWas: number[][] = lengths.map(() => [0, 0, 0]);
      // From the tick of the cut to two ticks after the fall's time is over: the slot counts the fallen ticks up to the fall's ticks.
      for (let fallen = 0; fallen <= total + 2; fallen += 1) {
        const tick = cut + fallen; const share = Math.min(1, fallen / total);
        const things = vinesAt({ ...slot, fallenTicks: Math.min(fallen, total) }, world, tick);
        const byTable = nodes.map((node) => poseOfNode(node, share));
        things.forEach((thing, i) => { if (!lengths.some((length) => length.index === i) && JSON.stringify(thing.pose) !== JSON.stringify(byTable[i])) say(`cut at ${cut}, ${fallen} ticks on: ${thing.node} is not where the table has it`); });
        lengths.forEach((length, i) => {
          const m = length.node.moves as FallRow; const own = Math.max(0, (share - m.startShare) / (1 - m.startShare)); const pose = things[length.index].pose; const wanted = byTable[length.index];
          placeInto(now[i], length.own, pose); placeInto(table[i], length.own, wanted);
          // Up to the end of its drop to over its kerb: where the table has it, to the last number.
          if (share < 1 && own <= m.dropShare) { untouched += 1; if (JSON.stringify(pose) !== JSON.stringify(wanted)) say(`cut at ${cut}, ${fallen} ticks on: ${length.name} has left the table's way before it is over its kerb`); }
          else if (JSON.stringify(pose) !== JSON.stringify(wanted)) letIn += 1;
          // It goes over its kerb, never through the deck or the kerb, as the table's way does; and it is never farther from the table's way than its bound.
          for (const fault of throughFaults(now[i], length.kerb, floor, slack)) say(`cut at ${cut}, ${fallen} ticks on: ${length.name}: ${fault}`);
          const far = farthest(now[i], table[i]);
          if (far > length.of.strayM) say(`cut at ${cut}, ${fallen} ticks on: ${length.name} is ${far.toFixed(4)} m off the table's way, over its bound`);
          // No jump: what the drift adds to a tick's step. The drift is let in by a smooth step over the ticks from the end of the drop to the rest, whose
          // steepest tick lets in 1.5 times an even share; the whole of the drift moves no point more than the bound; from tick to tick the drift itself
          // goes no faster than the slowest ripple; and the turn, about a middle the fall carries, gives a point no more than its chord of what the
          // table's own step moves the point and that middle.
          for (let k = 0; k < now[i].length; k += 1) off[i][k] = now[i][k] - table[i][k];
          const middle = share >= 1 ? length.of.middle : middleAt({ p: [...length.node.at.p], q: [...length.node.at.q] } as Pose, length.of.middle, wanted);
          if (fallen > 0) {
            const ticksIn = total * (1 - m.startShare) * (1 - m.dropShare);
            const chord = 2 * Math.sin(((length.of.turnDeg * Math.PI) / 180) / 2);
            const carried = farthest(table[i], tableWas[i]) + Math.hypot(middle[0] - middleWas[i][0], middle[1] - middleWas[i][1], middle[2] - middleWas[i][2]);
            const most = (1.5 / ticksIn) * length.of.strayM + SLOWEST_RIPPLE_MPS * seconds + chord * carried;
            const step = farthest(off[i], offWas[i]);
            if (step > most) say(`cut at ${cut}, ${fallen} ticks on: the drift moves ${length.name} ${step.toFixed(5)} m in one tick, over ${most.toFixed(5)}`);
            // The broken copy: the whole of the drift from the first tick after the drop, let in by no step. Its step at that tick is over the same measure.
            const whole = share >= 1 ? pose : own <= m.dropShare ? wanted : afloatPose(wanted, middle, adriftAt(sizesOf(length.of), world.sources.config.seed, length.name, tick, seconds), 1);
            const broken = new Float32Array(now[i].length); placeInto(broken, length.own, whole);
            for (let k = 0; k < broken.length; k += 1) broken[k] -= table[i][k];
            if (farthest(broken, brokenWas[i]) > most) jumps += 1;
            brokenWas[i].set(broken);
          }
          offWas[i].set(off[i]); tableWas[i].set(table[i]); middleWas[i] = [...middle];
        });
      }
    }
    expect(faults).toEqual([]);
    expect(cuts.length).toBeGreaterThan(50);
    // The ticks before the kerb and the ticks on the way down are both there, for every cut and every length.
    expect(untouched).toBeGreaterThanOrEqual(cuts.length * lengths.length); expect(letIn).toBeGreaterThanOrEqual(cuts.length * lengths.length);
    // The broken copy jumps, once for every length at every cut: the measure finds a drift that is not let in.
    expect(jumps).toBeGreaterThanOrEqual(cuts.length * lengths.length);
  });
});
