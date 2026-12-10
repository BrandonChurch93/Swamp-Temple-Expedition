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
// other length is held to the floor between the solid's edges as before. They lie still: the drift on the water is owed.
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
