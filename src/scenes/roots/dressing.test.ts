// The dressing of the hall of roots, as the page draws it: each part as the file the bake made of it, where the
// bake built it, against the wall, the pier or the opening it names, clear of the walker's way, stopping
// nobody and carrying no state. And the hall's made files: each is the file the bake's table names, the table is
// the one the config names. The hall has two sets from one run of its script (the lead's note of Dec 3, 2026,
// 8:44 PM MT, point 3): the full set, which no live budget thins, and a smaller one for each tier that
// `units.<unit>.build.files` names, with the same things in the same places, inside that tier's budget. Each check
// fails on a broken copy of what it guards.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type DrawList } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { areaOf, boundsOf, partId, slotAt, statesOf, thingsOf } from '../logrun/blockout.ts';
import { KIND } from '../logrun/words.ts';
import { ringsOf } from '../flooded/system.ts';
import { pointsOf, readGlb } from '../../../tests/scenes/glb.ts';
import { bake, clearOf, dressing, dressingFaults, handedIn, handedInBy, madeFaults, muralPaint, ON_FLOOR_M, orderFaults, type Dressed, type Made } from './dressing.ts';
import { drawing } from './draw.ts';
import { mechanism, system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const body = sources.config.walk.bodyWidthM;
const atRest = (): DrawList => drawing.draw(undefined, 0, world);
const config = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { repo: { hostedFileMaxMb: number }; tiers: Record<string, unknown>; budgets: Record<string, { triangles?: number }>; units: Record<string, { build: { models: string; files: Record<string, string> } }> };
/** The path of the bake's table, from the root of the repo: the config's. The files the table names lie beside it. */
const tablePath = config.units[UNIT].build.models;
const folder = resolve(ROOT, tablePath, '..');
/** The tables of the smaller sets, by the tier's name: the config's. Each lies beside the files it names. */
const smallerPaths = config.units[UNIT].build.files;
type Table = typeof bake;
const readTable = (path: string): Table => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as Table;
/** What `dressing.ts` imports as its table, as a path from the root of the repo. */
const importedTable = (code: string): string[] => [...code.matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
/** A part of the dressing set elsewhere: its box moved by so many metres. */
const movedBy = (d: Dressed, by: readonly number[]): Dressed => ({ ...d, min: d.min.map((v, k) => v + by[k]), max: d.max.map((v, k) => v + by[k]) });
const withOne = (other: Dressed): Dressed[] => bake.dressing.map((d) => (d.part === other.part ? other : d));
/** The cover one material of a made file carries: the fourth value of the colour at its corners (`COLOR_0`), its least and its most, 0 to 1. */
type Cover = { file: string; material: string; least: number; most: number };
/** The covers of a made file, read from its own bytes: a line for each material of it. A file whose corners carry no colour of four values is no file of the hall. */
function coversOf(beside: string, file: string): Cover[] {
  const bytes = readFileSync(resolve(beside, file));
  const jsonLength = bytes.readUInt32LE(12);
  const gltf = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString('utf8')) as { meshes: { primitives: { attributes: Record<string, number>; material: number }[] }[]; materials: { name: string }[]; accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string; normalized?: boolean }[]; bufferViews: { byteOffset?: number; byteStride?: number }[] };
  const bin = 20 + jsonLength + 8;
  const UNSIGNED_SHORT = 5123;
  const FLOAT = 5126;
  const lines = new Map<string, Cover>();
  for (const mesh of gltf.meshes) for (const primitive of mesh.primitives) {
    const accessor = gltf.accessors[primitive.attributes.COLOR_0];
    if (accessor === undefined || accessor.type !== 'VEC4' || (accessor.componentType !== UNSIGNED_SHORT && accessor.componentType !== FLOAT)) throw new Error(`${file}: its corners carry no colour of four values`);
    const view = gltf.bufferViews[accessor.bufferView];
    const each = accessor.componentType === FLOAT ? 4 : 2;
    const stride = view.byteStride ?? 4 * each;
    const from = bin + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0) + 3 * each;
    const material = gltf.materials[primitive.material].name;
    const line = lines.get(material) ?? { file, material, least: 1, most: 0 };
    for (let i = 0; i < accessor.count; i++) {
      const value = accessor.componentType === FLOAT ? bytes.readFloatLE(from + i * stride) : bytes.readUInt16LE(from + i * stride) / 65535;
      line.least = Math.min(line.least, value);
      line.most = Math.max(line.most, value);
    }
    lines.set(material, line);
  }
  return [...lines.values()];
}
/**
 * What is wrong with the covers of a set: one material alone carries a cover (the gauze of the webs: the lead's
 * note n2310 of Dec 4, 2026, 3:18 AM MT, point 5), every file that wears it carries one that is not one value at
 * every point and that falls to nothing somewhere (the torn edge), and every other material is whole at every point.
 */
function coverFaults(rows: Table['parts'], covers: readonly Cover[]): string[] {
  const out: string[] = [];
  const thin = [...new Set(covers.filter((c) => c.least < 1).map((c) => c.material))];
  if (thin.length !== 1) out.push(`${thin.length} materials carry a cover that is not whole (${thin.join(', ')}): one is asked for, the webs' gauze`);
  for (const row of rows.filter((r) => r.materials.includes(thin[0]))) {
    const line = covers.find((c) => c.file === row.file && c.material === thin[0]);
    if (!line) out.push(`${row.file}: no cover is read for ${thin[0]}`);
    else if (line.least > 0 || line.most < 1) out.push(`${row.file}: its cover runs from ${line.least} to ${line.most}, not from nothing at the torn edge to whole along a strand`);
  }
  return out;
}

describe('the dressing of the hall of roots', () => {
  it('is drawn as the made file of each part where the bake built it, against the solid it names or in the opening it names, and clear of the walker\'s way', () => {
    expect(bake.dressing.length).toBeGreaterThan(0);
    expect(dressingFaults(sources, atRest(), body)).toEqual([]);
    expect(madeFaults(sources, atRest())).toEqual([]);
    // No part that the bake made a file of is drawn grey any more.
    expect(standInsOf(atRest()).filter((t) => handedIn.some((row) => row.part === t.part))).toEqual([]);
    expect(bake.unit).toBe(UNIT);
    for (const d of dressing) expect(d.part).toBe(partId(UNIT, d.name));
    // No part of the dressing is a thing of the layout: nothing of world/layout.json is drawn twice or moved by it.
    expect(thingsOf(sources, UNIT).filter((t) => dressing.some((d) => d.part === t.part || d.name === t.name))).toEqual([]);
  });
  it('fails on a broken copy: a part left out, one drawn twice, one drawn elsewhere than built, one from another file, one drawn grey, one off its wall, one in the wall, one in the walker\'s way, one outside the hall that does not meet what it names, one against a solid the layout has not', () => {
    const list = atRest();
    const first = bake.dressing[0];
    const mine = list.find((t) => t.is === 'model' && t.part === first.part)!;
    if (mine.is !== 'model') throw new Error('the first part of the dressing is not drawn as a made file');
    const others = list.filter((t) => t !== mine);
    const grey = standInsOf(list)[0];
    const faultsOf = (table: Dressed[]): string[] => dressingFaults(sources, list, body, table);
    expect(dressingFaults(sources, others, body)).not.toEqual([]);
    expect(dressingFaults(sources, [...list, mine], body)).not.toEqual([]);
    expect(dressingFaults(sources, [...others, { ...mine, pose: { ...mine.pose, p: [mine.pose.p[0] + body, mine.pose.p[1], mine.pose.p[2]] as [number, number, number] } }], body)).not.toEqual([]);
    expect(dressingFaults(sources, [...others, { ...mine, file: `${mine.file}.old` }], body)).not.toEqual([]);
    expect(dressingFaults(sources, [...others, { ...grey, part: mine.part }], body)).not.toEqual([]);
    // The made shapes by themselves: one left out, one twice, one that the table does not name.
    expect(madeFaults(sources, others)).not.toEqual([]);
    expect(madeFaults(sources, [...list, mine])).not.toEqual([]);
    expect(madeFaults(sources, [...list, { ...mine, part: `${mine.part}-twice` }])).not.toEqual([]);
    const deep = first.max[0] - first.min[0];
    const inward = first.min[0] + first.max[0] < 0 ? 1 : -1;
    // Off its wall by more than it is deep; and into the wall.
    expect(faultsOf(withOne(movedBy(first, [inward * (deep + body), 0, 0])))).not.toEqual([]);
    expect(faultsOf(withOne(movedBy(first, [-inward * body, 0, 0])))).not.toEqual([]);
    // Into the walker's way: set across the hall's middle line.
    expect(faultsOf(withOne({ ...first, min: [Math.min(first.min[0], -body), first.min[1], first.min[2]], max: [Math.max(first.max[0], body), first.max[1], first.max[2]] }))).not.toEqual([]);
    // Over the hall's roof, clear of the solid it names.
    expect(faultsOf(withOne(movedBy(first, [0, 2 * (first.max[1] - first.min[1]), 0])))).not.toEqual([]);
    expect(faultsOf(withOne({ ...first, at: `${first.at}, twice` }))).not.toEqual([]);
    // A part that names an open place of the layout (what hangs from a hole of the roof, inside the hall's bounds):
    // it meets that place and is asked for no wall's face; set clear of the place it names, it is caught.
    const area = areaOf(sources, UNIT);
    const bounds = boundsOf(area);
    const hung = bake.dressing.filter((d) => area.solids.some((s) => s.name === d.at && s.kind === KIND.void) && [0, 1, 2].every((k) => d.min[k] >= bounds.min[k] && d.max[k] <= bounds.max[k]));
    expect(hung.length).toBeGreaterThan(0);
    for (const d of hung) {
      const others = bake.dressing.filter((o) => o !== d);
      expect(faultsOf([...others, d]), d.part).toEqual([]);
      expect(faultsOf([...others, movedBy(d, [0, 0, 2 * (d.max[2] - d.min[2])])]).some((fault) => fault.startsWith(`${d.part}: `) && fault.includes('does not meet')), d.part).toBe(true);
    }
    expect(faultsOf([...bake.dressing, first])).not.toEqual([]);
    // A part that stands past the hall's bounds (the far end's, a roof hole's) meets what it names: moved off it by its own length along the hall and a body more, it is caught.
    const past = bake.dressing.filter((d) => [0, 1, 2].some((k) => d.min[k] < bounds.min[k] || d.max[k] > bounds.max[k]));
    expect(past.length).toBeGreaterThan(0);
    for (const d of past) expect(faultsOf(withOne(movedBy(d, [0, 0, (d.max[2] - d.min[2]) + 2 * body + (bounds.max[2] - bounds.min[2])]))), d.part).not.toEqual([]);
    // And the measure itself: a leg that runs through a box is 0 m from it, one that passes beside it is as far off as it passes.
    expect(clearOf(first, [first.min[0] - body, 0, first.min[2]], [first.max[0] + body, 0, first.max[2]])).toBeCloseTo(0, 9);
    expect(clearOf(first, [first.max[0] + body, 0, first.min[2] - body], [first.max[0] + body, 0, first.max[2] + body])).toBeCloseTo(body, 6);
  });
  it('lets a part of the dressing wait for a surface the look does not hold yet, and no other part: the table names the surface, its made file wears it, the file is handed in only where the look holds it, and a part that stands in groups stands on its floor, clear of the walker\'s way', () => {
    // The lead's note of Dec 4, 2026, 5:01 AM MT, points 1 and 2: the pale mushrooms name the surface `pale-fungus`,
    // which is the look's to write; until it stands, the part is drawn the way the table draws such a surface: not at all.
    const lookFile = (config as unknown as { look: { file: string } }).look.file;
    const surfaces = (JSON.parse(readFileSync(resolve(ROOT, lookFile), 'utf8')) as { surfaces: { byName: Record<string, unknown> } }).surfaces.byName;
    const waitingFaults = (list: readonly Dressed[], held: Record<string, unknown>, handed: readonly Made[] = handedIn): string[] => list.flatMap((d) => {
      const made = [...bake.parts, ...(bake.held ?? [])].find((m) => m.part === d.part);
      const isHanded = handed.some((m) => m.part === d.part);
      const isHeld = (bake.held ?? []).some((m) => m.part === d.part);
      if (d.waitsFor === undefined) return [...(isHanded ? [] : [`${d.part}: it waits for no surface and is not handed in`]), ...(isHeld ? [`${d.part}: it is held and waits for no surface`] : [])];
      const out: string[] = [];
      if (!made || !made.materials.includes(d.waitsFor)) out.push(`${d.part}: its made file does not wear \"${d.waitsFor}\"`);
      if (isHeld && bake.parts.some((m) => m.part === d.part)) out.push(`${d.part}: it is held and has a file in the set`);
      if (!Object.hasOwn(held, d.waitsFor) && isHanded) out.push(`${d.part}: it is handed in, and the look holds no \"${d.waitsFor}\"`);
      return out;
    });
    expect(waitingFaults(bake.dressing, surfaces)).toEqual([]);
    const faultsOf = (list: Dressed[]): string[] => dressingFaults(sources, atRest(), body, list);
    expect(faultsOf(bake.dressing)).toEqual([]);
    const waiting = bake.dressing.filter((d) => d.waitsFor !== undefined && !handedIn.some((m) => m.part === d.part));
    for (const d of waiting) {
      // Nothing of a waiting part is drawn, as a made file or as a stand-in: dressing has no stand-in.
      expect(atRest().filter((t) => 'part' in t && t.part === d.part), d.part).toEqual([]);
      // The broken copies: the mark taken off; the file
      // handed in while the look has no such surface; the mark naming a surface the file does not wear; and the part drawn.
      // The look given the surface while the file is not handed in yet is no fault: the look's row and the hall's file
      // come to main on two heads, and neither may be red beside the other (tools_builder, Dec 4, 2026, 7:42 AM MT:
      // batch 23 was red by a line that held it so). The part waits, undrawn, until its file is handed in.
      expect(waitingFaults(bake.dressing, { ...surfaces, [d.waitsFor!]: {} })).toEqual([]);
      expect(waitingFaults(withOne({ ...d, waitsFor: undefined }), surfaces)).not.toEqual([]);
      const lacking = Object.fromEntries(Object.entries(surfaces).filter(([name]) => name !== d.waitsFor));
      expect(waitingFaults(bake.dressing, lacking, [...handedIn, { ...handedIn[0], part: d.part }])).not.toEqual([]);
      expect(waitingFaults(withOne({ ...d, waitsFor: `${d.waitsFor}-of-no-file` }), surfaces)).not.toEqual([]);
      expect(faultsOf(withOne({ ...d, waitsFor: undefined })).some((fault) => fault === `${d.part}: no made file is handed in for it`), d.part).toBe(true);
      const grey = standInsOf(atRest())[0];
      expect(dressingFaults(sources, [...atRest(), { ...grey, part: d.part }], body).some((fault) => fault.startsWith(`${d.part}: `) && fault.includes('is drawn')), d.part).toBe(true);
    }
    // A part that stands in groups: each group on the floor it names, inside the hall, the way clear of it.
    const grouped = bake.dressing.filter((d) => d.groups !== undefined);
    for (const d of grouped) {
      const g = d.groups![0];
      const withGroup = (other: { min: number[]; max: number[] }): Dressed[] => withOne({ ...d, groups: [other, ...d.groups!.slice(1)] });
      const named = (faults: string[], word: string): boolean => faults.some((fault) => fault.startsWith(`${d.part}: `) && fault.includes(word));
      expect(d.groups!.length, d.part).toBeGreaterThan(0);
      // Lifted off the floor; sunk into it; set on the hall's middle line, where the walker goes; set past the hall's wall; a floor that is none; no group at all.
      expect(named(faultsOf(withGroup({ min: [g.min[0], g.min[1] + 2 * ON_FLOOR_M, g.min[2]], max: [g.max[0], g.max[1] + 2 * ON_FLOOR_M, g.max[2]] })), 'off the top'), d.part).toBe(true);
      expect(named(faultsOf(withGroup({ min: [g.min[0], g.min[1] - 2 * ON_FLOOR_M, g.min[2]], max: g.max })), 'off the top'), d.part).toBe(true);
      const acrossM = g.max[0] - g.min[0];
      expect(named(faultsOf(withGroup({ min: [-acrossM / 2, g.min[1], g.min[2]], max: [acrossM / 2, g.max[1], g.max[2]] })), 'the walker\'s way passes its group'), d.part).toBe(true);
      const hall = boundsOf(areaOf(sources, UNIT));
      expect(named(faultsOf(withGroup({ min: [hall.max[0], g.min[1], g.min[2]], max: [hall.max[0] + acrossM, g.max[1], g.max[2]] })), 'outside the hall'), d.part).toBe(true);
      expect(named(faultsOf(withOne({ ...d, at: bake.dressing[0].at })), 'no floor'), d.part).toBe(true);
      expect(named(faultsOf(withOne({ ...d, groups: [] })), 'has none'), d.part).toBe(true);
    }
  });
  it('shows on the murals the order of the rings as the walk pulls them: each ring of the walk once, in its turn, its sign counting that turn; another order, a ring left out, a sign that miscounts and a paint no file wears are caught', () => {
    // The lead's note of Dec 4, 2026, 5:47 AM MT, point 4: the order the paint shows is the walk's own, read by code.
    const walks = ringsOf(sources, world.table).map((r) => r.part.name);
    const paint = muralPaint()!;
    expect(walks.length).toBeGreaterThan(1);
    expect(orderFaults(walks)).toEqual([]);
    expect(new Set(paint.order).size).toBe(paint.order.length);
    // The broken copies: the walk pulls the rings another way round; the paint shows two of them the other way round;
    // one ring is not painted; a sign counts a dot too many; the bake painted none; no file wears the paint.
    const swapped = [paint.order[1], paint.order[0], ...paint.order.slice(2)];
    expect(orderFaults([...walks].reverse()).some((fault) => fault.includes('the bake is to be run again'))).toBe(true);
    expect(orderFaults(walks, { ...paint, order: swapped }).some((fault) => fault.includes('the bake is to be run again'))).toBe(true);
    expect(orderFaults(walks, { ...paint, order: paint.order.slice(1), signs: paint.signs.slice(1) })).not.toEqual([]);
    expect(orderFaults(walks, { ...paint, signs: paint.signs.map((s, i) => (i === 0 ? { ...s, dots: s.dots + 1 } : s)) }).some((fault) => fault.includes('dots'))).toBe(true);
    expect(orderFaults(walks, muralPaint({ stone: { murals: { paint: 'not made' } } }) ?? null)).toEqual(['the murals: the bake painted no order of the rings']);
    expect(orderFaults(walks, paint, bake.parts.map((m) => ({ ...m, materials: m.materials.filter((name) => name !== paint.surface) }))).some((fault) => fault.includes('wears'))).toBe(true);
  });

  it('is no solid, no floor and nothing a hand reaches: nothing of the walk is named for it, at rest or at any state, and it is drawn the same at every state', () => {
    const named = (id: string): boolean => dressing.some((d) => id === d.part || id === d.name);
    expect(world.ground.solids.filter((s: { id: string }) => named(s.id))).toEqual([]);
    expect(world.ground.floors.filter((f: { id: string }) => named(f.id))).toEqual([]);
    for (const state of statesOf(world.table, sources, UNIT)) {
      const slot = slotAt(mechanism, world, sources.config.seed, state.id);
      expect(system.moving!(slot, 0, world).shapes.filter((m) => named(m.id)), state.id).toEqual([]);
      expect(dressingFaults(sources, drawing.draw(slot, 0, world), body), state.id).toEqual([]);
    }
    // The broken copy of the first check: a list of solids that names a part of the dressing is caught by the same filter.
    expect([...world.ground.solids, { id: dressing[0].part }].filter((s: { id: string }) => named(s.id))).not.toEqual([]);
  });
  it('hands in no made file that the look does not dress: every material of a handed-in file is a surface of the look, and a made file with a material that is none keeps its stand-in', () => {
    // The page leaves out a file whose material the look has no surface for, so such a file is not handed in and
    // its row stays a stand-in's (the lead's note of Dec 3, 2026, 6:45 PM MT, point 2: no row before the page draws its part).
    const lookFile = (config as unknown as { look: { file: string } }).look.file;
    const surfaces = (JSON.parse(readFileSync(resolve(ROOT, lookFile), 'utf8')) as { surfaces: { byName: Record<string, unknown> } }).surfaces.byName;
    const undressed = (made: readonly Made[]): string[] => made.filter((m) => m.materials.some((name) => !Object.hasOwn(surfaces, name))).map((m) => m.part);
    expect(handedIn.length).toBeGreaterThan(0);
    expect(undressed(handedIn)).toEqual([]);
    expect(undressed([...handedIn, { ...handedIn[0], materials: [`${handedIn[0].materials[0]}-of-no-look`] }])).not.toEqual([]);
    // A made file that is not handed in is drawn as no model: its thing, where the layout has one, stands grey.
    const held = bake.parts.filter((m) => !handedIn.includes(m));
    const drawn = atRest();
    for (const m of held) {
      expect(drawn.filter((t) => t.is === 'model' && t.part === m.part), m.part).toEqual([]);
      expect(standInsOf(drawn).some((t) => t.part === m.part) || dressing.some((d) => d.part === m.part), m.part).toBe(true);
    }
    // What hands a file in is the part's own row naming it: a list that names every file hands in the whole table,
    // one that names none hands in nothing, and a row of another part hands in nothing for this one.
    const naming = (ids: (m: Made) => string): { parts: { id: string; madeOf: { files: string[] } }[] } => ({ parts: bake.parts.map((m) => ({ id: ids(m), madeOf: { files: [`${tablePath.slice(0, tablePath.lastIndexOf('/'))}/${m.file}`] } })) });
    expect(handedInBy(naming((m) => m.part))).toEqual(bake.parts);
    expect(undressed(handedInBy(naming((m) => m.part)))).toEqual(undressed(bake.parts));
    expect(handedInBy({ parts: bake.parts.map((m) => ({ id: m.part, madeOf: { files: [tablePath] } })) })).toEqual([]);
    expect(handedInBy(naming((m) => `${m.part}-another`))).toEqual([]);
  });
  /** What is wrong between a table's rows and the files beside it: a size, the bytes, a file too large for the repo. */
  const fileFaults = (rows: typeof bake.parts, beside: string): string[] => rows.flatMap((row) => {
      const file = resolve(beside, row.file);
      const out: string[] = [];
      if (statSync(file).size !== row.bytes) out.push(`${row.file}: ${statSync(file).size} bytes on disk, ${row.bytes} in the table`);
      if (sha(readFileSync(file)) !== row.sha256) out.push(`${row.file}: not the bytes the table names`);
      if (statSync(file).size >= config.repo.hostedFileMaxMb * 1024 * 1024) out.push(`${row.file}: over the largest file the repo hosts`);
      return out;
    });
  const triangles = (rows: typeof bake.parts): number => rows.reduce((sum, row) => sum + row.triangles, 0);
  it('has every made file of the full set beside its table as the table names it, byte for byte, and no file beside it that neither the table nor a smaller set names', () => {
    const faults = (rows: typeof bake.parts): string[] => fileFaults(rows, folder);
    expect(faults(bake.parts)).toEqual([]);
    expect(faults(bake.parts.map((row, i) => (i === 0 ? { ...row, bytes: row.bytes + 1 } : row)))).not.toEqual([]);
    expect(faults(bake.parts.map((row, i) => (i === 0 ? { ...row, sha256: sha(new Uint8Array([i])) } : row)))).not.toEqual([]);
    const tableName = relative(folder, resolve(ROOT, tablePath));
    // The folder of a smaller set lies in the full set's folder, and is no stray there.
    const smallerFolders = Object.values(smallerPaths).map((path) => relative(folder, dirname(resolve(ROOT, path))).split(sep)[0]);
    const strays = (names: string[]): string[] => names.filter((name) => name !== tableName && !smallerFolders.includes(name) && !bake.parts.some((row) => row.file === name));
    expect(strays(readdirSync(folder))).toEqual([]);
    expect(strays([...readdirSync(folder), `${bake.parts[0].file}.old`])).not.toEqual([]);
    // Every file hangs on a part: a thing of the layout that the unit draws, or a part of the dressing.
    const known = new Set([...thingsOf(sources, UNIT).map((t) => t.part), ...dressing.map((d) => d.part)]);
    const orphans = (rows: typeof bake.parts): string[] => rows.filter((row) => !known.has(row.part)).map((row) => row.part);
    expect(orphans(bake.parts)).toEqual([]);
    expect(orphans([...bake.parts, { ...bake.parts[0], part: `${bake.parts[0].part}-twice` }])).not.toEqual([]);
    // A part of the dressing has one file in the set, or, held out of it for a surface the look lacks, none in the set and one row under `held`.
    const heldParts = (bake.held ?? []).map((row) => row.part);
    for (const d of dressing) expect([bake.parts.filter((row) => row.part === d.part).length, heldParts.filter((part) => part === d.part).length], d.part).toEqual(heldParts.includes(d.part) ? [0, 1] : [1, 0]);
    // No held file lies in the set's folder, and a held row is a part of the dressing that says what it waits for.
    for (const row of bake.held ?? []) {
      expect(readdirSync(folder).includes(row.file), row.file).toBe(false);
      expect(bake.dressing.find((d) => d.part === row.part)?.waitsFor, row.part).toBe(row.waitsFor[0]);
    }
    // The table's own sum is the sum of its rows. The full set is held to no live budget (the lead's note of Dec 3,
    // 2026, 8:03 PM MT: the film tier's shapes are not thinned to meet the rough tier's).
    expect(triangles(bake.parts)).toBe(bake.triangles);
    expect(triangles([...bake.parts, bake.parts[0]])).not.toBe(bake.triangles);
  });
  /** What is wrong with a smaller set beside the full one: a tier the config has not, a budget passed, a thing left out or added, another file, material or place, a row heavier than the full set's. */
  const smallerFaults = (tier: string, small: Table, full: Table = bake): string[] => {
    const out: string[] = [];
    if (!(tier in config.tiers)) out.push(`${tier}: no tier of the config`);
    const budget = config.budgets[tier]?.triangles;
    if (budget === undefined) out.push(`${tier}: the config holds no budget of triangles for it`);
    else if (triangles(small.parts) > budget) out.push(`${tier}: ${triangles(small.parts)} triangles, over the tier's ${budget}`);
    if (triangles(small.parts) !== small.triangles) out.push(`${tier}: the table's sum is not the sum of its rows`);
    if (small.unit !== full.unit) out.push(`${tier}: the table of another unit`);
    for (const row of full.parts) {
      const mine = small.parts.filter((r) => r.part === row.part);
      if (mine.length !== 1) { out.push(`${tier}: ${row.part} stands ${mine.length} times in the smaller set`); continue; }
      if (mine[0].file !== row.file) out.push(`${tier}: ${row.part} lies in another file`);
      if (mine[0].materials.join() !== row.materials.join()) out.push(`${tier}: ${row.part} wears other materials`);
      if (mine[0].triangles > row.triangles) out.push(`${tier}: ${row.part} is heavier than in the full set`);
    }
    for (const row of small.parts) if (!full.parts.some((r) => r.part === row.part)) out.push(`${tier}: ${row.part} is no part of the full set`);
    for (const d of full.dressing) {
      const mine = small.dressing.filter((r) => r.part === d.part);
      if (mine.length !== 1) { out.push(`${tier}: the dressing ${d.part} stands ${mine.length} times in the smaller set`); continue; }
      if (mine[0].at !== d.at || mine[0].name !== d.name) out.push(`${tier}: ${d.part} lies against another solid`);
      // The same place: no face of its box stands a body's width or more from the full set's.
      if ([...d.min, ...d.max].some((v, k) => Math.abs(v - [...mine[0].min, ...mine[0].max][k]) >= body)) out.push(`${tier}: ${d.part} lies elsewhere than in the full set`);
    }
    return out;
  };
  it('has for each tier that the config names a smaller set of the same things in the same places, its files beside its table byte for byte, inside that tier\'s budget', () => {
    const tiers = Object.entries(smallerPaths);
    expect(tiers.length).toBeGreaterThan(0);
    for (const [tier, path] of tiers) {
      const small = readTable(path);
      const beside = dirname(resolve(ROOT, path));
      expect(smallerFaults(tier, small), tier).toEqual([]);
      expect(fileFaults(small.parts, beside), tier).toEqual([]);
      const tableName = relative(beside, resolve(ROOT, path));
      expect(readdirSync(beside).filter((name) => name !== tableName && !small.parts.some((row) => row.file === name)), tier).toEqual([]);
      // It is a smaller set and no copy of the full one.
      expect(triangles(small.parts), tier).toBeLessThan(triangles(bake.parts));
    }
  });
  it('carries a cover on the gauze of the webs and on nothing else, in every set: nothing at the torn edge, whole along a strand; one value everywhere, or a second material thinned, is caught', () => {
    const sets: [string, Table, string][] = [['full', bake, folder], ...Object.entries(smallerPaths).map(([tier, path]): [string, Table, string] => [tier, readTable(path), dirname(resolve(ROOT, path))])];
    for (const [name, table, beside] of sets) {
      const covers = table.parts.flatMap((row) => coversOf(beside, row.file));
      expect(coverFaults(table.parts, covers), name).toEqual([]);
      const gauze = covers.find((c) => c.least < 1)!;
      // The broken copies: the gauze of one file as clear everywhere (one value at every point), and a stone thinned.
      expect(coverFaults(table.parts, covers.map((c) => (c === gauze ? { ...c, least: c.most } : c))), name).not.toEqual([]);
      expect(coverFaults(table.parts, covers.map((c) => (c === gauze ? { ...c, least: 0.5, most: 0.5 } : c))), name).not.toEqual([]);
      const whole = covers.find((c) => c.material !== gauze.material)!;
      expect(coverFaults(table.parts, covers.map((c) => (c === whole ? { ...c, least: 0.5 } : c))), name).not.toEqual([]);
    }
  });
  it('fails on a broken copy of a smaller set: a tier the config has not, the budget passed, a thing left out, one added, another file, another material, a heavier row, a part of the dressing left out or set elsewhere, and bytes that are not the table\'s', () => {
    const [tier, path] = Object.entries(smallerPaths)[0];
    const small = readTable(path);
    const beside = dirname(resolve(ROOT, path));
    const withRow = (row: Table['parts'][number]): Table => ({ ...small, parts: small.parts.map((r, i) => (i === 0 ? row : r)) });
    const first = small.parts[0];
    expect(smallerFaults(`${tier}-twice`, small)).not.toEqual([]);
    expect(smallerFaults(tier, { ...small, parts: [...small.parts, { ...first, part: `${first.part}-twice`, triangles: config.budgets[tier].triangles! }] })).not.toEqual([]);
    expect(smallerFaults(tier, { ...small, parts: small.parts.slice(1), triangles: small.triangles - first.triangles })).not.toEqual([]);
    expect(smallerFaults(tier, { ...small, parts: [...small.parts, { ...first, part: `${first.part}-twice`, triangles: 0 }] })).not.toEqual([]);
    expect(smallerFaults(tier, withRow({ ...first, file: `${first.file}.old` }))).not.toEqual([]);
    expect(smallerFaults(tier, withRow({ ...first, materials: [...first.materials, first.materials[0]] }))).not.toEqual([]);
    const fullFirst = bake.parts.find((r) => r.part === first.part)!;
    expect(smallerFaults(tier, { ...withRow({ ...first, triangles: fullFirst.triangles + first.triangles }), triangles: small.triangles + fullFirst.triangles })).not.toEqual([]);
    expect(smallerFaults(tier, { ...small, dressing: small.dressing.slice(1) })).not.toEqual([]);
    expect(smallerFaults(tier, { ...small, dressing: small.dressing.map((d, i) => (i === 0 ? movedBy(d, [body, 0, 0]) : d)) })).not.toEqual([]);
    expect(smallerFaults(tier, { ...small, triangles: small.triangles + first.triangles })).not.toEqual([]);
    expect(fileFaults(withRow({ ...first, bytes: first.bytes + first.bytes }).parts, beside)).not.toEqual([]);
    expect(fileFaults(withRow({ ...first, sha256: fullFirst.sha256 }).parts, beside)).not.toEqual([]);
    // The full set's own files are no smaller set: read from the full set's folder, the smaller table's rows do not hold.
    expect(fileFaults(small.parts, folder)).not.toEqual([]);
  });
  it('reads the table the config names (`units.<unit>.build.models`), and a table read from another place is caught', () => {
    const code = readFileSync(resolve(__dirname, 'dressing.ts'), 'utf8');
    expect(importedTable(code)).toEqual([tablePath]);
    expect(JSON.parse(readFileSync(resolve(ROOT, tablePath), 'utf8'))).toEqual(JSON.parse(JSON.stringify(bake)));
    // The broken copy: the table of a folder beside the code.
    expect(importedTable(code.replace(/^import table from '[^']+';$/m, "import table from './dressing/models.json';"))).not.toEqual([tablePath]);
  });
});

// The order of the rings reads from the stone (the deputy's note n4299 of Dec 11, 2026, 9:39 PM MT: "a walker who
// stops at roots.murals reads the order of the four rings from the stone alone, at phone size, without the
// words"; "a counting mark no smaller than 14 px at 640 wide, each sign no smaller than 90 px, cut as relief").
// Held here by code from the made file of the full set and the bake's table, with no picture: from the eye of the
// view `roots.murals` (the config's place, at walk.eyeHeightM over the layout's floor, formats.captureFovDegrees
// wide) in a frame 640 wide, the cut of each ring sign is at least 90 px across and up and whole in the frame, and
// in each sign as many counting marks are cut as its turn, each at least 14 px across and up. A cut is the stone's
// own points that lie at half the cut's depth or deeper behind the carved face (the table's `paint.stone`).
describe('the order of the rings reads from the stone of the murals at phone size', () => {
  const PHONE_WIDE = 640;
  const SIGN_PX = 90;
  const MARK_PX = 14;
  /** Two points of a cut nearer than this, in metres, are one mark. */
  const ONE_MARK_M = 0.015;
  type V3 = [number, number, number];
  type OrderStone = { middle: number[]; right: number[]; signM: number; cutM: number };
  type OrderSign = { ring: string; turn: number; rightM: number; upM: number };
  type OrderPaint = { signs: OrderSign[]; stone?: OrderStone };
  const whole = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { views: Record<string, { place: { p: number[]; lookAt: number[] } }>; walk: { eyeHeightM: number }; formats: { captureFovDegrees: number; sceneStill: { width: number; height: number } } };
  const floorY = (JSON.parse(readFileSync(resolve(ROOT, 'world/layout.json'), 'utf8')) as { areas: { unit?: string; floor_y: number }[] }).areas.find((a) => a.unit === UNIT)!.floor_y;
  const place = whole.views[`${UNIT}.murals`].place;
  const EYE: V3 = [place.p[0], floorY + whole.walk.eyeHeightM, place.p[1]];
  const paint = (JSON.parse(readFileSync(resolve(ROOT, tablePath), 'utf8')) as { stone: { murals: { paint: OrderPaint } } }).stone.murals.paint;
  const MURALS_FILE = 'murals-on-the-right-wall.glb';
  const STONE = 'wet-wall-block-stone';
  const stonePoints = (): number[][] => {
    const glb = readGlb(resolve(folder, MURALS_FILE));
    return (glb.json.nodes ?? []).flatMap((node) => (node.name ? pointsOf(glb, node.name, (m) => m === STONE) : []));
  };
  const dot = (a: readonly number[], b: readonly number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: readonly number[], b: readonly number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a: readonly number[]): V3 => { const n = Math.hypot(a[0], a[1], a[2]); return [a[0] / n, a[1] / n, a[2] / n]; };
  const UP: V3 = [0, 1, 0];
  /** What does not read, in words: none where the order reads. */
  const orderReadFaults = (points: readonly number[][], of: OrderPaint, eye: V3 = EYE): string[] => {
    const stone = of.stone;
    if (!stone) return ['the bake\'s table does not say where the stone of the order stands (stone.murals.paint.stone)'];
    const fw = unit(place.lookAt.map((v, i) => v - EYE[i]));
    const rt = unit(cross(fw, UP));
    const upward = cross(rt, fw);
    const focal = PHONE_WIDE / 2 / Math.tan((whole.formats.captureFovDegrees * Math.PI) / 360);
    const high = (PHONE_WIDE * whole.formats.sceneStill.height) / whole.formats.sceneStill.width;
    const into = cross(UP, stone.right);
    /** A place of the carved face (metres to the right and up from its middle), in px of the frame. */
    const px = (a: number, b: number): [number, number] => {
      const d = stone.middle.map((v, i) => v + a * stone.right[i] + b * UP[i] - eye[i]);
      const z = dot(d, fw);
      return [PHONE_WIDE / 2 + (focal * dot(d, rt)) / z, high / 2 - (focal * dot(d, upward)) / z];
    };
    const far = (p: [number, number], q: [number, number]): number => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const cut: [number, number][] = [];
    for (const p of points) {
      const d = p.map((v, i) => v - stone.middle[i]);
      const deep = dot(d, into);
      if (deep >= stone.cutM / 2 && deep <= stone.cutM * 1.25) cut.push([dot(d, stone.right), dot(d, UP)]);
    }
    const faults: string[] = [];
    const span = (list: readonly [number, number][], k: 0 | 1): [number, number] => [Math.min(...list.map((q) => q[k])), Math.max(...list.map((q) => q[k]))];
    for (const sign of of.signs) {
      const [ca, cb] = [sign.rightM, sign.upM];
      const round = stone.signM / 2;
      const mine = cut.filter(([a, b]) => Math.hypot(a - ca, b - cb) <= round + 0.012);
      if (mine.length === 0) { faults.push(`turn ${sign.turn}: no sign is cut in the stone`); continue; }
      const [a0, a1] = span(mine, 0);
      const [b0, b1] = span(mine, 1);
      const [wide, tall] = [far(px(a0, cb), px(a1, cb)), far(px(ca, b0), px(ca, b1))];
      if (Math.min(wide, tall) < SIGN_PX) faults.push(`turn ${sign.turn}: the sign is ${wide.toFixed(0)} by ${tall.toFixed(0)} px at ${PHONE_WIDE} wide, under ${SIGN_PX}`);
      if ([px(a0, b0), px(a1, b0), px(a0, b1), px(a1, b1)].some(([x, y]) => x < 0 || x > PHONE_WIDE || y < 0 || y > high)) faults.push(`turn ${sign.turn}: the sign is not whole in the frame`);
      // The counting marks: the cuts well inside the sign's round, gathered into marks.
      const inside = mine.filter(([a, b]) => Math.hypot(a - ca, b - cb) <= 0.6 * round);
      const mark = inside.map(() => -1);
      let marks = 0;
      for (let i = 0; i < inside.length; i += 1) {
        if (mark[i] >= 0) continue;
        mark[i] = marks;
        const todo = [i];
        while (todo.length) {
          const j = todo.pop()!;
          for (let k = 0; k < inside.length; k += 1) if (mark[k] < 0 && Math.hypot(inside[k][0] - inside[j][0], inside[k][1] - inside[j][1]) < ONE_MARK_M) { mark[k] = marks; todo.push(k); }
        }
        marks += 1;
      }
      const cups = Array.from({ length: marks }, (_, m) => inside.filter((_q, i) => mark[i] === m)).filter((list) => list.length >= 5);
      if (cups.length !== sign.turn) faults.push(`turn ${sign.turn}: ${cups.length} counting marks are cut in its sign`);
      const small = cups.map((list) => { const [m0, m1] = span(list, 0); const [n0, n1] = span(list, 1); return Math.min(far(px(m0, cb), px(m1, cb)), far(px(ca, n0), px(ca, n1))); }).filter((size) => size < MARK_PX);
      if (small.length) faults.push(`turn ${sign.turn}: a counting mark is ${Math.min(...small).toFixed(0)} px at ${PHONE_WIDE} wide, under ${MARK_PX}`);
    }
    return faults;
  };
  it('each ring sign is cut at least 90 px wide and whole in the frame, with as many counting marks as its turn, each at least 14 px', () => {
    expect(paint.signs.map((s) => s.turn)).toEqual([1, 2, 3, 4]);
    expect(orderReadFaults(stonePoints(), paint)).toEqual([]);
  });
  it('fails on a broken copy: a table that does not place the stone, the eye 3 m further back, a counting mark filled up', () => {
    const points = stonePoints();
    expect(orderReadFaults(points, { signs: paint.signs })).toEqual(['the bake\'s table does not say where the stone of the order stands (stone.murals.paint.stone)']);
    const stone = paint.stone!;
    const fw = unit(place.lookAt.map((v, i) => v - EYE[i]));
    const back = orderReadFaults(points, paint, [EYE[0] - 3 * fw[0], EYE[1] - 3 * fw[1], EYE[2] - 3 * fw[2]]);
    for (const turn of [1, 2, 3, 4]) expect(back.join('\n')).toContain(`turn ${turn}: the sign is`);
    // A counting mark filled up: every cut point of the stone within 0.07 m of the first cut inside the third sign is brought to the face.
    const into = cross(UP, stone.right);
    const third = paint.signs[2];
    const on = (p: readonly number[]): [number, number, number] => { const d = p.map((v, i) => v - stone.middle[i]); return [dot(d, stone.right), dot(d, UP), dot(d, into)]; };
    const first = points.map(on).find(([a, b, deep]) => deep >= stone.cutM / 2 && deep <= stone.cutM * 1.25 && Math.hypot(a - third.rightM, b - third.upM) <= 0.3 * stone.signM)!;
    const filled = points.map((p) => { const [a, b, deep] = on(p); return Math.hypot(a - first[0], b - first[1]) < 0.07 ? p.map((v, i) => v - deep * into[i]) : p; });
    expect(orderReadFaults(filled, paint).join('\n')).toMatch(/turn 3: [012] counting marks are cut in its sign/);
  });

  // No sign behind a solid of the hall, seen from the stop (the deputy's note n4324 of Dec 11, 2026, saved 10:39 PM MT).
  // Take 59's stone of the order ran 0.30 m into the layout's pier beside it, and the pier hid two signs from the
  // stop: the reading above counts the cut alone and passed. Held here by code from world/layout.json and the
  // bake's table, with no picture: from the eye of the view `roots.murals`, the straight line to the middle of each
  // sign and to 24 places on its edge (the table's `paint.stone`: signM across, on the carved face) meets no solid
  // of the hall that stands still: the layout's boxes of kind wall, pillar, floor, ceiling, step, platform, statue,
  // plinth and rock that do not move (a box that is turned is taken by the square that holds it turned any way). Not
  // read: the murals' own box (a prop: the stones stand in it), a void, and the roots, which move and hang thin in a
  // box many times their size; whether a root hangs before a sign is seen in a still, not here.
  const STILL_KINDS: readonly string[] = [KIND.wall, KIND.pillar, KIND.floor, KIND.ceiling, KIND.step, KIND.platform, KIND.statue, KIND.plinth, KIND.rock];
  const SIGN_EDGE_PLACES = 24;
  /** The signs that lie behind a solid of the hall from the eye, in words: none where all four are seen whole. */
  const hiddenFaults = (of: OrderPaint, eye: V3 = EYE): string[] => {
    const stone = of.stone;
    if (!stone) return ['the bake\'s table does not say where the stone of the order stands (stone.murals.paint.stone)'];
    const boxes = areaOf(sources, UNIT).solids.filter((s) => !s.moves && STILL_KINDS.includes(s.kind) && s.size).map((s) => {
      const size = s.size!;
      const flat = s.turn_y_deg ? Math.hypot(size[0], size[2]) : 0;
      const half = [(flat || size[0]) / 2, size[1] / 2, (flat || size[2]) / 2];
      return { name: s.name, min: s.centre.map((v, k) => v - half[k]), max: s.centre.map((v, k) => v + half[k]) };
    });
    /** Whether the straight line from the eye to a place passes through a box, or the place lies in it. */
    const meets = (to: readonly number[], box: { min: number[]; max: number[] }): boolean => {
      let [t0, t1] = [0, 1];
      for (let k = 0; k < 3; k += 1) {
        const d = to[k] - eye[k];
        if (Math.abs(d) < 1e-9) { if (eye[k] < box.min[k] || eye[k] > box.max[k]) return false; continue; }
        const [a, b] = [(box.min[k] - eye[k]) / d, (box.max[k] - eye[k]) / d];
        t0 = Math.max(t0, Math.min(a, b));
        t1 = Math.min(t1, Math.max(a, b));
      }
      return t0 <= t1;
    };
    const faults: string[] = [];
    for (const sign of of.signs) {
      const places: [number, number][] = [[sign.rightM, sign.upM]];
      for (let k = 0; k < SIGN_EDGE_PLACES; k += 1) places.push([sign.rightM + (stone.signM / 2) * Math.cos((2 * Math.PI * k) / SIGN_EDGE_PLACES), sign.upM + (stone.signM / 2) * Math.sin((2 * Math.PI * k) / SIGN_EDGE_PLACES)]);
      for (const box of boxes) {
        const behind = places.filter(([a, b]) => meets(stone.middle.map((v, i) => v + a * stone.right[i] + b * UP[i]), box)).length;
        if (behind) faults.push(`turn ${sign.turn}: ${behind} of ${places.length} places of the sign lie behind ${box.name}`);
      }
    }
    return faults;
  };
  it('no ring sign lies behind a solid of the hall that stands still, seen from the stop', () => {
    expect(paint.signs.length).toBe(4);
    expect(hiddenFaults(paint)).toEqual([]);
  });
  it('fails on a broken copy: the stone of the order 0.3 m nearer the pier, the eye beyond the pier, a table that does not place the stone', () => {
    const stone = paint.stone!;
    const nearer = hiddenFaults({ signs: paint.signs, stone: { ...stone, middle: stone.middle.map((v, i) => v + 0.3 * stone.right[i]) } });
    expect(nearer.length).toBeGreaterThan(0);
    for (const fault of nearer) expect(fault).toMatch(/^turn [1-4]: \d+ of 25 places of the sign lie behind Square pier, right 1$/);
    // The eye 2 m further along the hall, beyond the pier that stands beside the stone: the pier is between it and the signs.
    const beyond = hiddenFaults(paint, [EYE[0] + 1.2, EYE[1], EYE[2] + 2 * stone.right[2]]);
    expect(beyond.join('\n')).toContain('lie behind Square pier, right 1');
    expect(hiddenFaults({ signs: paint.signs })).toEqual(['the bake\'s table does not say where the stone of the order stands (stone.murals.paint.stone)']);
  });
});

// The counting dots are whole (the deputy's note n4374 of Dec 12, 2026: two reviewers at phone size name the pale
// dots "broken into wedges like pie charts; the lowest dot is almost gone; counts can be misread"; "Each whole and
// round, the lowest as plain as the top"; "A case holds the least share"). Held here by code from the made file of
// the full set and the bake's table, with no picture. A dot is laid as pale pieces of the murals' paint that share
// its middle; its disc is the paint's own radius about that middle (the farthest reach of a pale piece from any
// dot's middle). Of each dot's disc at least 0.95 is pale as laid (a whole disc of 12 sides or more lays 0.955 or
// more; one of 20 sides with one piece gone 0.934), and of 200 places spread over it at least 0.95 are seen pale
// from the eye of the view `roots.murals`: the place is on a pale piece and the stone's own cut does not stand
// before it. Each ring sign has as many such dots as its turn.
describe('the counting dots of the order are whole and round, the lowest as the top', () => {
  const PALE_LEAST = 0.95;
  const PLACES = 200;
  /** A point shared by at least this many pale pieces is a dot's middle: a stroke of the water's line shares a point among three at most. */
  const MIDDLE_SHARES = 5;
  /** How near the place a ray may be stopped and still count as reaching it, in metres. */
  const AT_THE_PLACE_M = 0.002;
  type V3 = [number, number, number];
  type DotStone = { middle: number[]; right: number[]; signM: number; cutM: number };
  type DotPaint = { surface: string; signs: { ring: string; turn: number; rightM: number; upM: number }[]; stone?: DotStone };
  /** A piece of paint or of stone: three points, each as metres to the right, up and into the stone from the middle of the carved face. */
  type Piece = [V3, V3, V3];
  const whole = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { views: Record<string, { place: { p: number[] } }>; walk: { eyeHeightM: number } };
  const floorY = (JSON.parse(readFileSync(resolve(ROOT, 'world/layout.json'), 'utf8')) as { areas: { unit?: string; floor_y: number }[] }).areas.find((a) => a.unit === UNIT)!.floor_y;
  const at = whole.views[`${UNIT}.murals`].place.p;
  const EYE: V3 = [at[0], floorY + whole.walk.eyeHeightM, at[1]];
  const paint = (JSON.parse(readFileSync(resolve(ROOT, tablePath), 'utf8')) as { stone: { murals: { paint: DotPaint } } }).stone.murals.paint;
  const UP: V3 = [0, 1, 0];
  const dot = (a: readonly number[], b: readonly number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: readonly number[], b: readonly number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** The pieces of one surface of the murals' file in the stone's own frame; with `pale`, only those whose three points carry the second tint. */
  const piecesOf = (stone: DotStone, material: string, pale: boolean): Piece[] => {
    const glb = readGlb(resolve(folder, 'murals-on-the-right-wall.glb'));
    const into = cross(UP, stone.right);
    const out: Piece[] = [];
    for (const node of glb.json.nodes ?? []) {
      if (node.mesh === undefined) continue;
      expect(node.rotation, 'the file turns no node').toBeUndefined();
      const moved = node.translation ?? [0, 0, 0];
      for (const prim of glb.json.meshes[node.mesh].primitives) {
        if ((glb.json.materials ?? [])[prim.material ?? -1]?.name !== material) continue;
        const floats = (index: number, parts: number): number[][] => {
          const acc = glb.json.accessors[index]; const view = glb.json.bufferViews[acc.bufferView];
          expect(acc.componentType, 'a float a number').toBe(5126);
          const stride = view.byteStride ?? 4 * parts; const p0 = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
          return Array.from({ length: acc.count }, (_n, n) => Array.from({ length: parts }, (_o, o) => glb.bin.readFloatLE(p0 + n * stride + 4 * o)));
        };
        const points = floats(prim.attributes.POSITION, 3).map((p): V3 => { const d = p.map((v, i) => v + moved[i] - stone.middle[i]); return [dot(d, stone.right), dot(d, UP), dot(d, into)]; });
        const tint = prim.attributes._TINT === undefined ? null : floats(prim.attributes._TINT, 1).map((t) => t[0]);
        const ia = glb.json.accessors[prim.indices!]; const iv = glb.json.bufferViews[ia.bufferView]; const i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
        const index = (i: number): number => (ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + i * 4) : ia.componentType === 5123 ? glb.bin.readUInt16LE(i0 + i * 2) : glb.bin.readUInt8(i0 + i));
        for (let i = 0; i + 2 < ia.count; i += 3) {
          const [a, b, c] = [index(i), index(i + 1), index(i + 2)];
          if (pale && !(tint && tint[a] >= 0.5 && tint[b] >= 0.5 && tint[c] >= 0.5)) continue;
          out.push([points[a], points[b], points[c]]);
        }
      }
    }
    return out;
  };
  type Dot = { turn: number; rightM: number; upM: number; pieces: number; laid01: number; seen01: number };
  /** Each dot of the order with the share of its disc that is pale, as laid and as seen from the eye; and what is wrong, in words. */
  const dotsOf = (pale: readonly Piece[], cutStone: readonly Piece[], of: DotPaint, eye: V3 = EYE): { dots: Dot[]; faults: string[] } => {
    const stone = of.stone;
    if (!stone) return { dots: [], faults: ['the bake\'s table does not say where the stone of the order stands (stone.murals.paint.stone)'] };
    const into = cross(UP, stone.right);
    const key = (p: V3): string => `${Math.round(p[0] * 1e5)},${Math.round(p[1] * 1e5)}`;
    const shares = new Map<string, { p: V3; pieces: Piece[] }>();
    for (const piece of pale) for (const p of piece) { const k = key(p); const had = shares.get(k) ?? { p, pieces: [] }; had.pieces.push(piece); shares.set(k, had); }
    const middles = [...shares.values()].filter((s) => s.pieces.length >= MIDDLE_SHARES);
    const reach = Math.max(0, ...middles.flatMap((m) => m.pieces.flatMap((piece) => piece.map((p) => Math.hypot(p[0] - m.p[0], p[1] - m.p[1])))));
    const eyeIn = ((): V3 => { const d = eye.map((v, i) => v - stone.middle[i]); return [dot(d, stone.right), dot(d, UP), dot(d, into)]; })();
    const side = (p: readonly number[], q: readonly number[], x: number, y: number): number => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]);
    const within = (piece: Piece, x: number, y: number): boolean => { const [d1, d2, d3] = [side(piece[0], piece[1], x, y), side(piece[1], piece[2], x, y), side(piece[2], piece[0], x, y)]; return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
    /** Whether a piece of the stone stands on the way from the eye to a place, before it. */
    const hidden = (to: V3, near: readonly Piece[]): boolean => {
      const d = to.map((v, i) => v - eyeIn[i]); const length = Math.hypot(d[0], d[1], d[2]); const dir = d.map((v) => v / length);
      for (const [p0, p1, p2] of near) {
        const e1 = p1.map((v, i) => v - p0[i]); const e2 = p2.map((v, i) => v - p0[i]); const h = cross(dir, e2); const det = dot(e1, h);
        if (Math.abs(det) < 1e-12) continue;
        const s = eyeIn.map((v, i) => v - p0[i]); const u = dot(s, h) / det; const q = cross(s, e1); const v = dot(dir, q) / det; const t = dot(e2, q) / det;
        if (u >= 0 && v >= 0 && u + v <= 1 && t > 1e-6 && t < length - AT_THE_PLACE_M) return true;
      }
      return false;
    };
    const dots: Dot[] = [];
    const faults: string[] = [];
    for (const sign of of.signs) {
      const mine = middles.filter((m) => Math.hypot(m.p[0] - sign.rightM, m.p[1] - sign.upM) <= 0.6 * (stone.signM / 2));
      if (mine.length !== sign.turn) faults.push(`turn ${sign.turn}: ${mine.length} dots are laid in its sign`);
      for (const m of mine) {
        const laid = m.pieces.reduce((sum, [a, b, c]) => sum + Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2, 0) / (Math.PI * reach * reach);
        const deep = m.pieces.reduce((sum, piece) => sum + (piece[0][2] + piece[1][2] + piece[2][2]) / 3, 0) / m.pieces.length;
        const near = cutStone.filter((piece) => Math.abs((piece[0][0] + piece[1][0] + piece[2][0]) / 3 - m.p[0]) < 0.08 && Math.abs((piece[0][1] + piece[1][1] + piece[2][1]) / 3 - m.p[1]) < 0.12);
        let seen = 0;
        for (let i = 0; i < PLACES; i += 1) {
          const [r, turn] = [reach * Math.sqrt((i + 0.5) / PLACES), i * 2.399963229728653];
          const [x, y] = [m.p[0] + r * Math.cos(turn), m.p[1] + r * Math.sin(turn)];
          if (m.pieces.some((piece) => within(piece, x, y)) && !hidden([x, y, deep], near)) seen += 1;
        }
        const one: Dot = { turn: sign.turn, rightM: m.p[0], upM: m.p[1], pieces: m.pieces.length, laid01: laid, seen01: seen / PLACES };
        dots.push(one);
        if (one.laid01 < PALE_LEAST) faults.push(`turn ${sign.turn}: of the dot ${one.rightM.toFixed(3)} m right and ${one.upM.toFixed(3)} m up, ${one.laid01.toFixed(3)} of the disc is pale as laid, under ${PALE_LEAST}`);
        if (one.seen01 < PALE_LEAST) faults.push(`turn ${sign.turn}: of the dot ${one.rightM.toFixed(3)} m right and ${one.upM.toFixed(3)} m up, ${one.seen01.toFixed(3)} of the disc is seen pale from the stop, under ${PALE_LEAST}`);
      }
    }
    return { dots, faults };
  };
  const stone = paint.stone;
  const pale = stone ? piecesOf(stone, paint.surface, true) : [];
  const cutStone = stone ? piecesOf(stone, 'wet-wall-block-stone', false) : [];
  it('ten dots, one to four a sign; of each dot\'s disc at least 0.95 is pale as laid and as seen from the stop', () => {
    const { dots, faults } = dotsOf(pale, cutStone, paint);
    expect(faults).toEqual([]);
    expect(dots.map((d) => d.turn)).toEqual([1, 2, 2, 3, 3, 3, 4, 4, 4, 4]);
    expect(Math.min(...dots.map((d) => d.laid01)), 'the least share laid').toBeGreaterThanOrEqual(PALE_LEAST);
    expect(Math.min(...dots.map((d) => d.seen01)), 'the least share seen').toBeGreaterThanOrEqual(PALE_LEAST);
    // The lowest dot as the top: the dot of turn 1 lies lowest, and its shares are no less than the least of the others by more than 0.02.
    const lowest = dots.reduce((low, d) => (d.upM < low.upM ? d : low));
    expect(lowest.turn).toBe(1);
    expect(lowest.laid01).toBeGreaterThanOrEqual(Math.max(...dots.map((d) => d.laid01)) - 0.02);
    expect(lowest.seen01).toBeGreaterThanOrEqual(Math.max(...dots.map((d) => d.seen01)) - 0.02);
  });
  it('fails on a broken copy: every fourth piece of the lowest dot gone, the eye far along the hall, a table that does not place the stone', () => {
    const low = Math.min(...pale.flat().map((p) => p[1]));
    const lowest = pale.filter((piece) => piece.every((p) => p[1] < low + 0.08));
    const flaked = pale.filter((piece) => !lowest.includes(piece) || lowest.indexOf(piece) % 4 !== 0);
    expect(lowest.length).toBeGreaterThanOrEqual(MIDDLE_SHARES);
    expect(dotsOf(flaked, cutStone, paint).faults.join('\n')).toMatch(/^turn 1: of the dot .* of the disc is pale as laid, under 0\.95$/m);
    // From 4 m further along the hall the cups are seen aslant, and each cup's own side stands before a part of its dot.
    const aslant = dotsOf(pale, cutStone, paint, [EYE[0], EYE[1], EYE[2] + 4 * stone!.right[2]]);
    expect(aslant.faults.filter((f) => f.includes('seen pale from the stop')).length).toBe(10);
    expect(dotsOf(pale, cutStone, { surface: paint.surface, signs: paint.signs }).faults).toEqual(['the bake\'s table does not say where the stone of the order stands (stone.murals.paint.stone)']);
  });
});

// The murals as a small map of the room (the deputy's note n4825 of Dec 13, 2026, 5:25 PM, the lead's rulings:
// "the wavy bar across the whole slab, plainly water (two or three wavy lines; nothing else on the wall drawn
// so)"; "one dot under the water line, two on it at the right, three over it right, four over it left"; "one start
// sign at the one-dot medallion, no letters or numbers"; "the big target cut to count plainly four rings, no
// countable knob"; "the left slab not hidden in the murals view"). Held here by code from the made file of the
// full set and the bake's table, with no picture: the water's lines as white pieces laid across the stone of the
// order, the start sign's feet as cuts with red in them at the sign of the first turn, the cuts of the ring relief
// counted along lines out of its middle, and the corners of the three carved stones in the frame of the view
// `roots.murals`. Whether an eye reads them is seen in a still, not here.
describe('the murals are a small map of the room (note n4825)', () => {
  type V3 = [number, number, number];
  type Placed = { middle: number[]; right: number[]; acrossM: number; highM: number };
  type MapPaint = {
    surface: string;
    signs: { turn: number; rightM: number; upM: number }[];
    stone?: Placed & { signM: number; cutM: number };
    stones?: (Placed & { figure: string })[];
    water?: { linesUpM: number[]; acrossM: number; waveM: number };
    start?: { atTurn: number; feet: { heel: number[]; ball: number[]; toes: number }[] };
    target?: { rings: number; fromM: number; pitchM: number; cutM: number };
  };
  type Piece = { at: V3[]; pale: boolean };
  const PHONE_WIDE = 640;
  /** The water's lines reach this near to each edge of the stone, in metres. */
  const EDGE_M = 0.06;
  /** No place is counted nearer than this to the rim of a sign that lies on the water. */
  const KEEP_M = 0.035;
  /** The lines out of the middle of the ring relief, how near a point lies to one to be on it, and how far apart two points of one cut may lie. */
  const LINES_OUT = 16;
  const ON_LINE_M = 0.006;
  const ONE_CUT_M = 0.012;
  /** The middle of the ring relief is a plain field: the first cut lies at least this many widest bands from it. */
  const FIELD_BANDS = 1.25;
  /** A corner of a carved stone is read this far in from its two edges, which are worn and knocked off. */
  const CORNER_IN_M = 0.03;
  const NO_STONE = 'the bake\'s table does not say where the stone of the order stands (stone.murals.paint.stone)';
  const whole = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { views: Record<string, { place: { p: number[]; lookAt: number[] } }>; walk: { eyeHeightM: number }; formats: { captureFovDegrees: number; sceneStill: { width: number; height: number } } };
  const floorY = (JSON.parse(readFileSync(resolve(ROOT, 'world/layout.json'), 'utf8')) as { areas: { unit?: string; floor_y: number }[] }).areas.find((a) => a.unit === UNIT)!.floor_y;
  const place = whole.views[`${UNIT}.murals`].place;
  const EYE: V3 = [place.p[0], floorY + whole.walk.eyeHeightM, place.p[1]];
  const paint = (JSON.parse(readFileSync(resolve(ROOT, tablePath), 'utf8')) as { stone: { murals: { paint: MapPaint } } }).stone.murals.paint;
  const STONE = 'wet-wall-block-stone';
  const UP: V3 = [0, 1, 0];
  const dot = (a: readonly number[], b: readonly number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: readonly number[], b: readonly number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a: readonly number[]): V3 => { const n = Math.hypot(a[0], a[1], a[2]); return [a[0] / n, a[1] / n, a[2] / n]; };
  /** A point of the hall in a stone's own frame: metres to the right, up, and behind its carved face. */
  const frameOf = (st: Placed): ((p: readonly number[]) => V3) => {
    const into = cross(UP, st.right);
    return (p) => { const d = p.map((v, i) => v - st.middle[i]); return [dot(d, st.right), dot(d, UP), dot(d, into)]; };
  };
  const glb = readGlb(resolve(folder, 'murals-on-the-right-wall.glb'));
  const stonePoints: number[][] = (glb.json.nodes ?? []).flatMap((node) => (node.name ? pointsOf(glb, node.name, (m) => m === STONE) : []));
  /** The pieces of the murals' paint as they stand in the file: three points each, and whether all three carry the second tint (white). */
  const paintPieces = ((): Piece[] => {
    const out: Piece[] = [];
    for (const node of glb.json.nodes ?? []) {
      if (node.mesh === undefined) continue;
      const moved = node.translation ?? [0, 0, 0];
      for (const prim of glb.json.meshes[node.mesh].primitives) {
        if ((glb.json.materials ?? [])[prim.material ?? -1]?.name !== paint.surface) continue;
        const floats = (index: number, parts: number): number[][] => {
          const acc = glb.json.accessors[index]; const view = glb.json.bufferViews[acc.bufferView];
          const stride = view.byteStride ?? 4 * parts; const p0 = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
          return Array.from({ length: acc.count }, (_n, n) => Array.from({ length: parts }, (_o, o) => glb.bin.readFloatLE(p0 + n * stride + 4 * o)));
        };
        const points = floats(prim.attributes.POSITION, 3).map((p): V3 => [p[0] + moved[0], p[1] + moved[1], p[2] + moved[2]]);
        const tint = prim.attributes._TINT === undefined ? null : floats(prim.attributes._TINT, 1).map((t) => t[0]);
        const ia = glb.json.accessors[prim.indices!]; const iv = glb.json.bufferViews[ia.bufferView]; const i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
        const index = (i: number): number => (ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + i * 4) : ia.componentType === 5123 ? glb.bin.readUInt16LE(i0 + i * 2) : glb.bin.readUInt8(i0 + i));
        for (let i = 0; i + 2 < ia.count; i += 3) {
          const [a, b, c] = [index(i), index(i + 1), index(i + 2)];
          out.push({ at: [points[a], points[b], points[c]], pale: tint !== null && tint[a] >= 0.5 && tint[b] >= 0.5 && tint[c] >= 0.5 });
        }
      }
    }
    return out;
  })();

  /** What is wrong with the water and with where the signs stand by it, in words: none where the stone is the room's map. */
  const waterFaults = (of: MapPaint, pieces: readonly Piece[]): string[] => {
    const stone = of.stone;
    const water = of.water;
    if (!stone) return [NO_STONE];
    if (!water) return ['the bake\'s table names no lines of the water (stone.murals.paint.water)'];
    const faults: string[] = [];
    const lines = water.linesUpM;
    if (lines.length < 2 || lines.length > 3) faults.push(`the water is ${lines.length} lines, not two or three`);
    const [low, top] = [Math.min(...lines), Math.max(...lines)];
    const round = stone.signM / 2;
    const sign = (turn: number): { rightM: number; upM: number } | undefined => of.signs.find((s) => s.turn === turn);
    const [one, two, three, four] = [sign(1), sign(2), sign(3), sign(4)];
    if (!one || one.upM + round >= low) faults.push('the sign with one dot does not stand under the water\'s lines');
    if (!two || Math.abs(two.upM - (low + top) / 2) >= round || two.rightM <= 0) faults.push('the sign with two dots does not lie on the water\'s lines at the right');
    if (!three || three.upM - round <= top || three.rightM <= 0) faults.push('the sign with three dots does not stand over the water\'s lines at the right');
    if (!four || four.upM - round <= top || four.rightM >= 0) faults.push('the sign with four dots does not stand over the water\'s lines at the left');
    // The lines as laid: the white pieces of the paint on this stone between the lowest and the highest line, outside every sign.
    const on = frameOf(stone);
    const band = water.waveM / 2 + 0.03;
    const white = pieces.filter((piece) => piece.pale).map((piece) => piece.at.map(on)).filter((at) => at.every(([a, b]) => Math.abs(a) <= stone.acrossM / 2 && b >= low - band && b <= top + band && of.signs.every((s) => Math.hypot(a - s.rightM, b - s.upM) > round)));
    /** The white runs one over the other at a place across the stone: from, to, in metres up. */
    const runsAt = (a: number): [number, number][] => {
      const spans: [number, number][] = [];
      for (const at of white) {
        const hits: number[] = [];
        for (let k = 0; k < 3; k += 1) {
          const [p, q] = [at[k], at[(k + 1) % 3]];
          if (p[0] !== q[0] && (p[0] - a) * (q[0] - a) <= 0) hits.push(p[1] + ((a - p[0]) / (q[0] - p[0])) * (q[1] - p[1]));
        }
        if (hits.length >= 2) spans.push([Math.min(...hits), Math.max(...hits)]);
      }
      spans.sort((x, y) => x[0] - y[0]);
      const runs: [number, number][] = [];
      for (const s of spans) {
        const last = runs[runs.length - 1];
        if (last && s[0] <= last[1] + 0.002) last[1] = Math.max(last[1], s[1]); else runs.push([s[0], s[1]]);
      }
      return runs;
    };
    // Places across the whole stone, 0.01 m apart, from EDGE_M inside one edge to EDGE_M inside the other; none at a sign that lies on the water.
    const onWater = of.signs.filter((s) => s.upM + round > low - band && s.upM - round < top + band);
    const places: number[] = [];
    for (let k = 0; -stone.acrossM / 2 + EDGE_M + 0.01 * k <= stone.acrossM / 2 - EDGE_M + 1e-9; k += 1) {
      const a = -stone.acrossM / 2 + EDGE_M + 0.01 * k;
      if (onWater.every((s) => Math.abs(a - s.rightM) > round + KEEP_M)) places.push(a);
    }
    const laid = places.map(runsAt);
    const short = places.filter((_a, i) => laid[i].length !== lines.length);
    if (short.length) faults.push(`the water's ${lines.length} lines are not all laid at ${short.length} of ${places.length} places across the stone (the first ${short[0].toFixed(2)} m right of its middle, where ${runsAt(short[0]).length} lie)`);
    lines.forEach((_line, i) => {
      const mids = laid.filter((runs) => runs.length === lines.length).map((runs) => (runs[i][0] + runs[i][1]) / 2);
      if (mids.length === 0 || Math.max(...mids) - Math.min(...mids) < 0.5 * water.waveM) faults.push(`line ${i + 1} of the water does not rise and fall by half of ${water.waveM} m`);
    });
    return faults;
  };

  /** What is wrong with the start sign, in words: none where a pair of feet is cut, red, at the sign of the first turn and nowhere else. */
  const startFaults = (of: MapPaint, pieces: readonly Piece[], points: readonly number[][]): string[] => {
    const stone = of.stone;
    const start = of.start;
    if (!stone) return [NO_STONE];
    if (!start) return ['the bake\'s table names no start sign (stone.murals.paint.start)'];
    const first = of.signs.find((s) => s.turn === 1);
    if (start.atTurn !== 1 || !first) return ['the start sign does not stand at the sign of the first turn'];
    const faults: string[] = [];
    if (start.feet.length !== 2) faults.push(`the start sign is ${start.feet.length} feet, not a pair`);
    const on = frameOf(stone);
    const round = stone.signM / 2;
    const cut = points.map(on).filter(([, , deep]) => deep >= stone.cutM / 2 && deep <= stone.cutM * 1.25);
    const red = pieces.filter((piece) => !piece.pale).map((piece) => piece.at.map(on));
    const white = pieces.filter((piece) => piece.pale).map((piece) => piece.at.map(on));
    const far = (a: number, b: number, s: { rightM: number; upM: number }): number => Math.hypot(a - s.rightM, b - s.upM);
    start.feet.forEach((foot, i) => {
      for (const [name, [a, b, r]] of [['heel', foot.heel], ['ball', foot.ball]] as const) {
        const inSign = of.signs.find((s) => far(a, b, s) < round + r);
        if (inSign) faults.push(`foot ${i + 1}: its ${name} lies in the sign of turn ${inSign.turn}`);
        const nearest = [...of.signs].sort((x, y) => far(a, b, x) - far(a, b, y))[0];
        if (nearest.turn !== 1) faults.push(`foot ${i + 1}: its ${name} stands nearer the sign of turn ${nearest.turn} than the sign of the first`);
        if (cut.filter(([x, y]) => Math.hypot(x - a, y - b) <= r).length < 3) faults.push(`foot ${i + 1}: its ${name} is not cut in the stone`);
        if (!red.some((at) => at.some(([x, y]) => Math.hypot(x - a, y - b) <= r))) faults.push(`foot ${i + 1}: no red lies in its ${name}`);
        if (white.some((at) => at.some(([x, y]) => Math.hypot(x - a, y - b) <= 2 * r))) faults.push(`foot ${i + 1}: white lies at its ${name}; white is the count's and the water's`);
      }
      if (far(foot.ball[0], foot.ball[1], first) >= far(foot.heel[0], foot.heel[1], first)) faults.push(`foot ${i + 1}: its toes do not look to the sign of the first turn`);
      if (foot.toes < 1) faults.push(`foot ${i + 1}: it has no toes`);
    });
    return faults;
  };

  /** What is wrong with the ring relief, in words: none where every line out of its middle crosses as many cuts as the room has rings, and the middle is a plain field. */
  const targetFaults = (of: MapPaint, points: readonly number[][]): string[] => {
    const target = of.target;
    const st = of.stones?.find((s) => s.figure === 'rings');
    if (!target || !st) return ['the bake\'s table does not say where the ring relief stands or how it is cut (stone.murals.paint.stones, .target)'];
    const faults: string[] = [];
    if (target.rings !== of.signs.length) faults.push(`the ring relief has ${target.rings} rings, and the room ${of.signs.length}`);
    const on = frameOf(st);
    const reach = Math.min(st.acrossM, st.highM) / 2 - 0.02;
    const mine = points.map(on).filter(([a, b, deep]) => Math.hypot(a, b) <= reach && deep > -0.01 && deep <= target.cutM * 1.25);
    const counts: number[] = [];
    let [inner, band] = [Infinity, 0];
    for (let k = 0; k < LINES_OUT; k += 1) {
      const [ca, sa] = [Math.cos((2 * Math.PI * k) / LINES_OUT), Math.sin((2 * Math.PI * k) / LINES_OUT)];
      const along = mine.map(([a, b, deep]): V3 => [a * ca + b * sa, Math.abs(b * ca - a * sa), deep]).filter(([r, off]) => r >= 0 && off <= ON_LINE_M).sort((x, y) => x[0] - y[0]);
      const runs: [number, number][] = [];
      for (const [r, , deep] of along) {
        if (deep < target.cutM / 2) continue;
        const last = runs[runs.length - 1];
        if (last && r - last[1] <= ONE_CUT_M) last[1] = r; else runs.push([r, r]);
      }
      counts.push(runs.length);
      if (runs.length) inner = Math.min(inner, runs[0][0]);
      for (let i = 1; i < runs.length; i += 1) band = Math.max(band, runs[i][0] - runs[i - 1][1]);
    }
    if (counts.some((n) => n !== target.rings)) faults.push(`the ring relief counts ${counts.join(', ')} cuts along ${LINES_OUT} lines out of its middle, not ${target.rings} on each`);
    if (!(inner >= FIELD_BANDS * band)) faults.push(`the first ring is cut ${inner.toFixed(3)} m from the middle and the widest band between two rings is ${band.toFixed(3)} m: the middle is a boss that counts as one more`);
    return faults;
  };

  /** The carved stones that the view does not see whole, in words: none where each stands in the frame and behind no solid of the hall that stands still. */
  const frameFaults = (of: MapPaint, eye: V3 = EYE): string[] => {
    if (!of.stones) return ['the bake\'s table does not say where the carved stones stand (stone.murals.paint.stones)'];
    const faults: string[] = [];
    if (of.stones.length !== 3) faults.push(`${of.stones.length} carved stones stand on the wall, not three`);
    const fw = unit(place.lookAt.map((v, i) => v - EYE[i]));
    const rt = unit(cross(fw, UP));
    const upward = cross(rt, fw);
    const focal = PHONE_WIDE / 2 / Math.tan((whole.formats.captureFovDegrees * Math.PI) / 360);
    const high = (PHONE_WIDE * whole.formats.sceneStill.height) / whole.formats.sceneStill.width;
    const kinds: readonly string[] = [KIND.wall, KIND.pillar, KIND.floor, KIND.ceiling, KIND.step, KIND.platform, KIND.statue, KIND.plinth, KIND.rock];
    const boxes = areaOf(sources, UNIT).solids.filter((s) => !s.moves && kinds.includes(s.kind) && s.size).map((s) => {
      const size = s.size!;
      const flat = s.turn_y_deg ? Math.hypot(size[0], size[2]) : 0;
      const half = [(flat || size[0]) / 2, size[1] / 2, (flat || size[2]) / 2];
      return { name: s.name, min: s.centre.map((v, k) => v - half[k]), max: s.centre.map((v, k) => v + half[k]) };
    });
    const meets = (to: readonly number[], box: { min: number[]; max: number[] }): boolean => {
      let [t0, t1] = [0, 1];
      for (let k = 0; k < 3; k += 1) {
        const d = to[k] - eye[k];
        if (Math.abs(d) < 1e-9) { if (eye[k] < box.min[k] || eye[k] > box.max[k]) return false; continue; }
        const [a, b] = [(box.min[k] - eye[k]) / d, (box.max[k] - eye[k]) / d];
        t0 = Math.max(t0, Math.min(a, b));
        t1 = Math.min(t1, Math.max(a, b));
      }
      return t0 <= t1;
    };
    for (const st of of.stones) {
      const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => st.middle.map((v, i) => v + x * (st.acrossM / 2 - CORNER_IN_M) * st.right[i] + y * (st.highM / 2 - CORNER_IN_M) * UP[i]));
      const outside = corners.filter((corner) => {
        const d = corner.map((v, i) => v - eye[i]);
        const z = dot(d, fw);
        const [x, y] = [PHONE_WIDE / 2 + (focal * dot(d, rt)) / z, high / 2 - (focal * dot(d, upward)) / z];
        return z <= 0 || x < 0 || x > PHONE_WIDE || y < 0 || y > high;
      }).length;
      if (outside) faults.push(`the stone "${st.figure}": ${outside} of its 4 corners stand outside the frame of the view`);
      for (const box of boxes) {
        const behind = corners.filter((corner) => meets(corner, box)).length;
        if (behind) faults.push(`the stone "${st.figure}": ${behind} of its 4 corners lie behind ${box.name}`);
      }
    }
    return faults;
  };

  it('the water is two or three wavy white lines laid across the whole stone of the order; one dot stands under them, two lie on them at the right, three stand over them at the right and four at the left', () => {
    expect(waterFaults(paint, paintPieces)).toEqual([]);
  });
  it('one start sign: a pair of feet cut into the stone with red in them, at the sign of the first turn and in no sign, their toes toward it, no white at them', () => {
    expect(startFaults(paint, paintPieces, stonePoints)).toEqual([]);
  });
  it('the ring relief counts as many cuts as the room has rings on every line out of its middle, and its middle is a plain field wider than a band between two rings', () => {
    expect(paint.signs.length).toBe(4);
    expect(targetFaults(paint, stonePoints)).toEqual([]);
  });
  it('the three carved stones stand whole in the frame of the view roots.murals, behind no solid of the hall that stands still', () => {
    expect(frameFaults(paint)).toEqual([]);
  });
  it('fails on broken copies: one line of the water taken away, the feet at another sign, the ball of a foot and a ring of the relief filled up, the stones 0.6 m further from the pier, a table without the new words', () => {
    const stone = paint.stone!;
    const water = paint.water!;
    const on = frameOf(stone);
    // The middle line of the water taken away: every white piece between the lines next to it.
    const middle = [...water.linesUpM].sort((x, y) => x - y)[Math.floor(water.linesUpM.length / 2)];
    const gone = paintPieces.filter((piece) => !(piece.pale && piece.at.every((p) => { const [a, b] = on(p); return Math.abs(a) <= stone.acrossM / 2 && Math.abs(b - middle) <= water.waveM / 2 + 0.012 && paint.signs.every((s) => Math.hypot(a - s.rightM, b - s.upM) > stone.signM / 2); })));
    expect(waterFaults(paint, gone).join('\n')).toMatch(/the water's \d lines are not all laid at \d+ of \d+ places across the stone/);
    expect(waterFaults({ ...paint, water: { ...water, linesUpM: [water.linesUpM[0]] } }, paintPieces).join('\n')).toContain('the water is 1 lines, not two or three');
    // The feet at the sign of the second turn: the table's start sign moved by the way from the first sign to the second.
    const [first, second] = [paint.signs.find((s) => s.turn === 1)!, paint.signs.find((s) => s.turn === 2)!];
    const shift = (p: number[]): number[] => [p[0] + second.rightM - first.rightM, p[1] + second.upM - first.upM, p[2]];
    const moved = startFaults({ ...paint, start: { atTurn: 1, feet: paint.start!.feet.map((f) => ({ ...f, heel: shift(f.heel), ball: shift(f.ball) })) } }, paintPieces, stonePoints).join('\n');
    expect(moved).toMatch(/foot 1: its ball stands nearer the sign of turn 2 than the sign of the first/);
    // The ball of the first foot filled up: every point of the stone's cut there is brought to the face.
    const [ball, behind] = [paint.start!.feet[0].ball, cross(UP, stone.right)];
    const smooth = stonePoints.map((p) => { const [a, b, deep] = on(p); return Math.hypot(a - ball[0], b - ball[1]) <= ball[2] + 0.01 && deep > 0 ? p.map((v, i) => v - deep * behind[i]) : p; });
    expect(startFaults(paint, paintPieces, smooth)).toContain('foot 1: its ball is not cut in the stone');
    // The innermost ring of the relief filled up: every point of the stone nearer its middle than the second ring is brought to the face.
    const target = paint.target!;
    const relief = paint.stones!.find((s) => s.figure === 'rings')!;
    const [inRelief, into] = [frameOf(relief), cross(UP, relief.right)];
    const filled = stonePoints.map((p) => { const [a, b, deep] = inRelief(p); return Math.hypot(a, b) < target.fromM + target.pitchM && deep > 0 && deep <= target.cutM * 1.25 ? p.map((v, i) => v - deep * into[i]) : p; });
    expect(targetFaults(paint, filled).join('\n')).toMatch(/the ring relief counts 3(, 3)* cuts along 16 lines out of its middle, not 4 on each/);
    // The stones 0.6 m further from the pier along the wall: the left ones leave the frame.
    const further = frameFaults({ ...paint, stones: paint.stones!.map((s) => ({ ...s, middle: s.middle.map((v, i) => v - 0.6 * s.right[i]) })) }).join('\n');
    expect(further).toMatch(/the stone "rings": \d of its 4 corners stand outside the frame of the view/);
    expect(further).toMatch(/the stone "disc over crescent": \d of its 4 corners stand outside the frame of the view/);
    // A table without the new words.
    const bare: MapPaint = { surface: paint.surface, signs: paint.signs, stone };
    expect(waterFaults(bare, paintPieces)).toEqual(['the bake\'s table names no lines of the water (stone.murals.paint.water)']);
    expect(startFaults(bare, paintPieces, stonePoints)).toEqual(['the bake\'s table names no start sign (stone.murals.paint.start)']);
    expect(targetFaults(bare, stonePoints)).toEqual(['the bake\'s table does not say where the ring relief stands or how it is cut (stone.murals.paint.stones, .target)']);
    expect(frameFaults(bare)).toEqual(['the bake\'s table does not say where the carved stones stand (stone.murals.paint.stones)']);
  });
});

// The murals' carved rule cut into the stone's net: a TRIAL (the deputy's notes n4881, n4924 and n4966 of Dec 13,
// 2026; the lead's rulings CCC1, LLL1 and SSS2: "The 2 px bound stands for anything that lands"; the file "at or
// under 7,000,000 bytes"). In take 63 the carved rule runs through the squares of the stone's net and shows as a
// stair in the still of `roots.murals`; in the trial the full set's stone is cut along the rule itself, so its net
// holds more points than the uncut one. Held here from the made file of the full set, with no picture: the file
// within the lead's bound, each of its pieces within what a 16-bit index holds, and the stone's net finer than the
// uncut net of take 63. How near the net lies to the rule in the still (0 places of 196,294 over 2 px, the worst
// 1.67 px) is measured by code before the bake and stands in the record (agent/scenes-far-report,
// records/n4881-outline), not here; whether an eye reads the rule as one line is seen in a still.
describe('the murals\' carved rule is cut into the stone\'s net (a trial, notes n4881 and n4924)', () => {
  const FILE = 'murals-on-the-right-wall.glb';
  const STONE = 'wet-wall-block-stone';
  /** The lead's bound on the file of the full set, in bytes. */
  const BYTES_AT_MOST = 7_000_000;
  /** What a 16-bit index holds: a piece has fewer points than this. */
  const INDEX_HOLDS = 65_536;
  /** The points of the stone in take 63, whose net the rule is not cut into. */
  const UNCUT_POINTS = 39_833;
  type Counted = { surface: string; points: number };
  const piecesOf = (path: string): Counted[] => {
    const glb = readGlb(path);
    return (glb.json.nodes ?? []).flatMap((node) => (node.mesh === undefined ? [] : glb.json.meshes[node.mesh].primitives.map((prim): Counted => (
      { surface: (glb.json.materials ?? [])[prim.material ?? -1]?.name ?? '', points: glb.json.accessors[prim.attributes.POSITION].count }))));
  };
  const cutFaults = (bytes: number, pieces: Counted[]): string[] => {
    const faults: string[] = [];
    if (bytes > BYTES_AT_MOST) faults.push(`the file holds ${bytes} bytes, over the bound of ${BYTES_AT_MOST}`);
    for (const piece of pieces) if (piece.points >= INDEX_HOLDS) faults.push(`the piece of ${piece.surface} has ${piece.points} points, more than a 16-bit index holds`);
    const stone = pieces.filter((piece) => piece.surface === STONE).reduce((sum, piece) => sum + piece.points, 0);
    if (stone <= UNCUT_POINTS) faults.push(`the stone has ${stone} points, no more than the uncut net of take 63 (${UNCUT_POINTS}): the rule is not cut into it`);
    return faults;
  };

  it('the file of the full set stays within the lead\'s bound and a 16-bit index, and its stone is cut finer than the uncut net', () => {
    const path = resolve(folder, FILE);
    expect(cutFaults(readFileSync(path).length, piecesOf(path))).toEqual([]);
    // The reading's own teeth: the uncut stone of take 63, a file over the bound, and a piece too large for the index.
    expect(cutFaults(5_090_072, [{ surface: STONE, points: UNCUT_POINTS }, { surface: 'mural-paint', points: 33_966 }])).toEqual([`the stone has ${UNCUT_POINTS} points, no more than the uncut net of take 63 (${UNCUT_POINTS}): the rule is not cut into it`]);
    expect(cutFaults(BYTES_AT_MOST + 1, [{ surface: STONE, points: INDEX_HOLDS }])).toEqual([
      `the file holds ${BYTES_AT_MOST + 1} bytes, over the bound of ${BYTES_AT_MOST}`,
      `the piece of ${STONE} has ${INDEX_HOLDS} points, more than a 16-bit index holds`,
    ]);
  });
});
