// The causeway's thick vines that close the way, a first built take that stands whole (the lead's notes n2630,
// Dec 4, 2026, 8:10 PM MT, point 1, and n2660, Dec 4, 2026, 9:00 PM MT, point 3: the row is the near scenes'
// builder's; the unit's drawing, src/scenes/causeway/draw.ts, stays the builder's of the sample head, who lays the
// lines that draw this file). Held here: the table the config names (`units.causeway.build.vinesModels`), its one
// row and the file as the row has it, and that the vines stand where world/layout.json has them and close the way
// from side to side and from the floor to their top. There is no cut file yet.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildOf, partOf, thingOf, type UnitBuild } from '../../src/scenes/area.ts';
import { builtModels, modelsFolder, type ModelRow, type ModelTable } from '../../src/scenes/boardwalk/models.ts';
import { UNIT as BOARDWALK } from '../../src/scenes/boardwalk/system.ts';
import { UNIT } from '../../src/scenes/causeway/system.ts';
import { CUT } from '../../src/scenes/cut.ts';
import { ROOT, sources } from './checks.ts';
import { readGlb, trianglesOf } from './glb.ts';

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; views: Record<string, unknown> }>('config', 'showcase.json');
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
  if (rows.length !== 1) out.push(`${rows.length} rows, not the one of the vines`);
  for (const row of rows) {
    const is = read(row);
    if (row.part !== of) out.push(`${row.file}: the row is for ${row.part}`);
    if (row.piece !== undefined) out.push(`${row.file}: the row names a piece, and there is no cut file yet`);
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
// The working view: how near to the vines and how far from them its walker stands, and how far over the solid's top he looks at most, as shares of the solid's height.
const VIEW_NEAR = 0.4; const VIEW_FAR = 1.0; const VIEW_UP = 0.6;

describe('the causeway\'s thick vines, standing whole', () => {
  it('have one row in the table the config names, and the file is what the row says', () => {
    const maxBytes = config.repo.hostedFileMaxMb * 1024 * 1024;
    expect(table.unit).toBe(UNIT);
    expect(rowFaults(table.parts, part, readOf, maxBytes)).toEqual([]);
    const models = builtModels(table, tablePath);
    expect(models.map((m) => m.part)).toEqual([part]);
    expect(models[0].file.endsWith(`/${table.parts[0].file}`)).toBe(true);
    // Each broken copy is found.
    const row = table.parts[0];
    expect(rowFaults([], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([row, row], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([{ ...row, part: `${part}-of-another` }], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([{ ...row, piece: 'whole' }], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([{ ...row, file: `no-${row.file}` }], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([{ ...row, bytes: row.bytes + 1 }], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([{ ...row, triangles: row.triangles - 1 }], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([{ ...row, materials: [...row.materials, 'another'] }], part, readOf, maxBytes)).not.toEqual([]);
    expect(rowFaults([row], part, readOf, row.bytes - 1)).not.toEqual([]);
    expect(rowFaults([row], part, (r) => ({ ...readOf(r), extensions: ['KHR_texture_basisu'] }), maxBytes)).not.toEqual([]);
  });

  it('stand in the layout\'s solid up to its top, close the way from side to side and from the floor to that top, and rise over it to what they hang from', () => {
    const size = vines.size as number[];
    const points = trianglesOf(readGlb(resolve(ROOT, modelsFolder(tablePath), table.parts[0].file)));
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
