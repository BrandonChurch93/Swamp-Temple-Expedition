// The joined floors of the flooded room as plain blocks of the wall's stone (the lead's rulings a and b of Dec 11,
// 2026, 12:33 AM MT, in the deputy's note n4005). Where the layout lists no floor under the room's way the blockout
// joins the floors on both sides with a box; each such box is drawn as one made file, the box itself. What is held
// here: the block is a joined floor of this room as the blockout itself finds it, it fills its box and stands in it,
// it wears a surface the look holds, no grey box is drawn beside it, its row reads stand-in and it carries the flag,
// and what carries the walker is the box as before. Each check fails on a broken copy.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { flaggedOf, standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { joinsOf, joinStandIn, thingsOf, type Join } from '../logrun/blockout.ts';
import { drawing } from './draw.ts';
import { blockFaults, builtOf, greyOf, handedIn, handedInBy, joinedBake, joinedIn, madeFaults, placeFaults, readsStandIn, withMade } from './made.ts';
import { mechanism, system, UNIT, type FloodedSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const showcase = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as {
  repo: { hostedFileMaxMb: number }; look: { file: string };
  tools: { parts: { madeBy: Record<string, string[]>; folders: { scenes: string } } };
  units: Record<string, { build?: { models?: string; files?: Record<string, string>; proudM?: number } }>;
};
const build = showcase.units[UNIT].build as { models: string; files?: Record<string, string>; proudM: number };
const surfaces = Object.keys((JSON.parse(readFileSync(resolve(ROOT, showcase.look.file), 'utf8')) as { surfaces: { byName: Record<string, unknown> } }).surfaces.byName);
const folderOf = (path: string): string => path.slice(0, path.lastIndexOf('/'));
const tableName = 'joined.json';
/** The joined floors' tables: one beside the bake's table of each set. */
const tables = [build.models, ...Object.values(build.files ?? {})].map((path) => `${folderOf(path)}/${tableName}`);
const waits = Object.keys(showcase.tools.parts.madeBy)[0];
const file = JSON.parse(readFileSync(resolve(__dirname, 'parts.json'), 'utf8')) as { unit: string; parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: unknown } }[] };
const joins = joinsOf(sources, UNIT);
const boxOf = (join: Join): { centre: readonly number[]; size: readonly number[] } => join.shape as unknown as { centre: readonly number[]; size: readonly number[] };
const models = (list: DrawList): BuiltModel[] => list.flatMap((t) => (t.is === 'model' ? [t] : []));
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const noThing = (part: string): string => `${part}: it is no thing of the layout`;

/** A joined floor of another room, as the blockout finds it. */
const elsewhere = (): Join => {
  for (const unit of Object.keys(showcase.units)) {
    if (unit === UNIT) continue;
    let found: Join[] = [];
    try { found = joinsOf(sources, unit); } catch { found = []; }
    if (found.length > 0) return found[0];
  }
  throw new Error('No other room has a joined floor.');
};

/** What a binary glTF 2 says of itself: its surface names, the box of its points, its triangles and whether a node is posed. */
function readGlb(path: string): { materials: string[]; min: number[]; max: number[]; posed: boolean; triangles: number } {
  const bytes = readFileSync(resolve(ROOT, path));
  if (bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(16) !== 0x4e4f534a) throw new Error(`${path}: no binary glTF 2`);
  const doc = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8')) as {
    materials?: { name: string }[]; accessors: { min?: number[]; max?: number[]; count: number }[];
    meshes: { primitives: { attributes: { POSITION: number }; indices?: number }[] }[]; nodes?: Record<string, unknown>[];
  };
  const prims = doc.meshes.flatMap((m) => m.primitives);
  const boxes = prims.map((p) => doc.accessors[p.attributes.POSITION]);
  const of = (pick: (...v: number[]) => number, key: 'min' | 'max'): number[] => [0, 1, 2].map((a) => pick(...boxes.map((b) => b[key]![a])));
  const triangles = prims.reduce((sum, p) => sum + (p.indices === undefined ? doc.accessors[p.attributes.POSITION].count : doc.accessors[p.indices].count) / 3, 0);
  const posed = (doc.nodes ?? []).some((n) => ['translation', 'rotation', 'scale', 'matrix'].some((k) => k in n));
  return { materials: (doc.materials ?? []).map((m) => m.name), min: of(Math.min, 'min'), max: of(Math.max, 'max'), posed, triangles };
}

describe('the joined floors of the flooded room as plain blocks', () => {
  it('draws each floor the blockout joins in this room once, as its block and as no grey box, where the blockout has it', () => {
    const list = drawing.draw(undefined, 0, world);
    expect(joins.length).toBeGreaterThan(0);
    expect(joinedBake.unit).toBe(UNIT);
    expect(joinedIn.map((r) => r.part).sort()).toEqual(joins.map((j) => j.part).sort());
    expect(joinedBake.parts.map((r) => r.part).sort()).toEqual(joins.map((j) => j.part).sort());
    expect(madeFaults(sources, list)).toEqual([]);
    for (const join of joins) {
      const mine = list.filter((t) => 'part' in t && t.part === join.part);
      expect(mine.length, join.part).toBe(1);
      const row = joinedIn.find((r) => r.part === join.part)!;
      const want: BuiltModel = {
        is: 'model', part: join.part, unit: UNIT, standIn: true, file: `${folderOf(build.models)}/${row.file}`,
        files: Object.fromEntries(Object.entries(build.files ?? {}).map(([tier, path]) => [tier, `${folderOf(path)}/${row.file}`])), pose: { p: [0, 0, 0], q: [0, 0, 0, 1] },
      };
      expect(mine[0], join.part).toEqual(want);
    }
    expect(standInsOf(list).filter((s) => joins.some((j) => j.part === s.part))).toEqual([]);
    // No joined floor is a thing of the layout, and no thing's file is taken from the joined floors' table.
    for (const join of joins) expect(thingsOf(sources, UNIT).some((t) => t.part === join.part), join.part).toBe(false);
    expect(handedIn.filter((r) => joins.some((j) => j.part === r.part))).toEqual([]);
  });

  it('faults an id of no thing and no joined floor in the same words, and a joined floor of another room likewise', () => {
    const list = drawing.draw(undefined, 0, world);
    const one = joinedIn[0];
    const block = builtOf(sources, one.part)!;
    const other = elsewhere();
    // An id that reads as a joined floor's and is none the blockout finds: the words of an id open nothing.
    const reads = `${joins[0].part.replace(/\d+$/, '')}${joins.length + 1}`;
    expect(reads).not.toBe(joins[0].part);
    for (const part of [`${UNIT}.no-such-thing`, other.part, reads]) {
      expect(joins.some((j) => j.part === part), part).toBe(false);
      expect(placeFaults(sources, part), part).toEqual([noThing(part)]);
      // The same through the check of the drawing: the block handed in and drawn under that id.
      const made = [{ ...one, part }];
      expect(madeFaults(sources, [...list.filter((t) => t !== block && !(t.is === 'model' && t.part === one.part)), { ...block, part }], [...handedIn, ...made]), part).toContain(noThing(part));
      expect(blockFaults(sources, part, { min: [0, 0, 0], max: [0, 0, 0] }), part).toEqual([`${part}: it is no joined floor of the room`]);
    }
    // A thing of the layout and a joined floor of this room are both at home.
    expect(placeFaults(sources, handedIn[0].part)).toEqual([]);
    for (const join of joins) expect(placeFaults(sources, join.part), join.part).toEqual([]);
    // The other room's joined floor is one there, and none here.
    expect(other.part.startsWith(`${UNIT}.`)).toBe(false);
  });

  it('holds each block of both sets to the box of its joined floor: not out of it beyond the config, filling it, with no pose, wearing only a surface the look holds', () => {
    expect(tables.length).toBe(2);
    let most = 0;
    for (const path of tables) {
      const set = JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as typeof joinedBake;
      expect(set.parts.map((r) => r.part), path).toEqual(joinedBake.parts.map((r) => r.part));
      for (const row of set.parts) {
        const glb = readGlb(`${folderOf(path)}/${row.file}`);
        const join = joins.find((j) => j.part === row.part)!;
        const { centre, size } = boxOf(join);
        expect(blockFaults(sources, row.part, glb), row.file).toEqual([]);
        expect(glb.posed, row.file).toBe(false);
        expect(glb.materials, row.file).toEqual(row.materials);
        expect(glb.materials.length, row.file).toBeGreaterThan(0);
        for (const m of glb.materials) expect(surfaces, `${row.file} wears ${m}`).toContain(m);
        expect(glb.triangles, row.file).toBe(row.triangles);
        for (const a of [0, 1, 2]) most = Math.max(most, Math.abs(glb.min[a] - (centre[a] - size[a] / 2)), Math.abs(glb.max[a] - (centre[a] + size[a] / 2)));
      }
    }
    // The block is the box itself, to the last digit a file of this kind keeps.
    expect(most).toBeLessThan(1e-4);
    // The broken copies, on each side of each axis: a block that stands out of its box by more than the config's
    // number, one that leaves that much of it unfilled, and one within the number, which passes.
    const join = joins[0];
    const { centre, size } = boxOf(join);
    const lo = [0, 1, 2].map((a) => centre[a] - size[a] / 2);
    const hi = [0, 1, 2].map((a) => centre[a] + size[a] / 2);
    const moved = (which: 'min' | 'max', a: number, byM: number): { min: number[]; max: number[] } => ({ min: lo.map((v, k) => (which === 'min' && k === a ? v + byM : v)), max: hi.map((v, k) => (which === 'max' && k === a ? v + byM : v)) });
    expect(blockFaults(sources, join.part, { min: lo, max: hi })).toEqual([]);
    const overM = build.proudM + 0.01;
    const withinM = build.proudM - 0.01;
    expect(withinM).toBeGreaterThan(0);
    for (const a of [0, 1, 2]) {
      expect(blockFaults(sources, join.part, moved('min', a, -overM)), `out, low side, axis ${a}`).toEqual([`${join.part}: it stands ${overM.toFixed(3)} m out of its joined floor's box`]);
      expect(blockFaults(sources, join.part, moved('max', a, overM)), `out, high side, axis ${a}`).toEqual([`${join.part}: it stands ${overM.toFixed(3)} m out of its joined floor's box`]);
      expect(blockFaults(sources, join.part, moved('min', a, overM)), `unfilled, low side, axis ${a}`).toEqual([`${join.part}: it leaves ${overM.toFixed(3)} m of its joined floor's box unfilled`]);
      expect(blockFaults(sources, join.part, moved('max', a, -overM)), `unfilled, high side, axis ${a}`).toEqual([`${join.part}: it leaves ${overM.toFixed(3)} m of its joined floor's box unfilled`]);
      expect(blockFaults(sources, join.part, moved('min', a, -withinM))).toEqual([]);
      expect(blockFaults(sources, join.part, moved('max', a, -withinM))).toEqual([]);
    }
    // A block that lies in the box of another joined floor of the room is out of its own.
    if (joins.length > 1) {
      const next = boxOf(joins[1]);
      const there = { min: [0, 1, 2].map((a) => next.centre[a] - next.size[a] / 2), max: [0, 1, 2].map((a) => next.centre[a] + next.size[a] / 2) };
      expect(blockFaults(sources, join.part, there)).not.toEqual([]);
    }
  });

  it('has each block of both sets beside its table, byte for byte, and the table\'s boxes are the blockout\'s; a changed byte or length is caught', () => {
    const faults = (grow = 0, flip = false): string[] => tables.flatMap((path) => {
      const set = JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as typeof joinedBake;
      const out: string[] = [];
      for (const row of set.parts) {
        const bytes = new Uint8Array(readFileSync(resolve(ROOT, path, '..', row.file)));
        if (flip) bytes[bytes.length - 1] ^= 1;
        if (bytes.length !== row.bytes + grow) out.push(`${path}: ${row.file} is ${bytes.length} bytes, the table has ${row.bytes + grow}`);
        if (sha(bytes) !== row.sha256) out.push(`${path}: ${row.file} is not the file the table names`);
        if (bytes.length >= showcase.repo.hostedFileMaxMb * 1024 * 1024) out.push(`${path}: ${row.file} is too large to host`);
      }
      return out;
    });
    expect(faults()).toEqual([]);
    expect(faults(1)).not.toEqual([]);
    expect(faults(0, true)).not.toEqual([]);
    expect(JSON.parse(readFileSync(resolve(ROOT, tables[0]), 'utf8')).parts).toEqual(joinedBake.parts);
    // The boxes the bake laid are the boxes the blockout finds now: a change of the layout or of the config's
    // numbers for a joined floor turns this red until the blocks are laid again.
    for (const path of tables) {
      const laid = (JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as { stone: { joined: { name: string; centre: number[]; size: number[] }[] } }).stone.joined;
      expect(laid.map((j) => j.name), path).toEqual(joins.map((j) => j.name));
      for (const [i, join] of joins.entries()) for (const a of [0, 1, 2]) {
        expect(laid[i].centre[a], `${path}: ${join.name}, centre ${a}`).toBeCloseTo(boxOf(join).centre[a], 9);
        expect(laid[i].size[a], `${path}: ${join.name}, size ${a}`).toBeCloseTo(boxOf(join).size[a], 9);
      }
    }
  });

  it('fails on a broken copy: a grey box drawn beside the block, the block left out, drawn twice, turned, from another file, without its flag', () => {
    const list = drawing.draw(undefined, 0, world);
    for (const join of joins) {
      const block = models(list).find((m) => m.part === join.part)!;
      expect(madeFaults(sources, [...list, joinStandIn(UNIT, join)]), join.part).toEqual([`${join.part}: drawn 2 times`]);
      expect(madeFaults(sources, list.filter((t) => t !== block)), join.part).toEqual([`${join.part}: drawn 0 times`]);
      expect(madeFaults(sources, [...list, block]), join.part).toEqual([`${join.part}: drawn 2 times`]);
      // The grey box in the place of the block: the floor as it was before, which is no made file.
      expect(madeFaults(sources, list.map((t) => (t === block ? joinStandIn(UNIT, join) : t))), join.part).toEqual([`${join.part}: it is not drawn as its made file`]);
      expect(madeFaults(sources, list.map((t) => (t === block ? { ...block, pose: { ...block.pose, q: [0, 1, 0, 0] as [number, number, number, number] } } : t))), join.part).toEqual([`${join.part}: it is drawn turned`]);
      expect(madeFaults(sources, list.map((t) => (t === block ? { ...block, file: `${folderOf(build.models)}/another.glb` } : t))), join.part).toEqual([`${join.part}: it is not drawn from the file the table names`]);
      expect(madeFaults(sources, list.map((t) => (t === block ? { ...block, standIn: false } : t))), join.part).toEqual([`${join.part}: it is not drawn as its made file`]);
    }
    // A block that no row hands in is a made shape that is not handed in.
    const one = models(list).find((m) => m.part === joins[0].part)!;
    expect(madeFaults(sources, list, handedIn)).toEqual(joins.map((j) => `${j.part}: a made shape that is not handed in`));
    expect(madeFaults(sources, [...list, { ...one, part: `${one.part}-never-made` }])).toEqual([`${one.part}-never-made: a made shape that is not handed in`]);
  });

  it('gives the checks the blockout\'s own grey box back for each block, moved as the state moves it, and draws the block again from that box', () => {
    const rest = mechanism.rest(world);
    const downM = 3;
    const lists = [drawing.draw(undefined, 0, world), drawing.draw({ ...rest, sunk: true, share: 1 }, 0, world), drawing.draw({ ...rest, sink: { ...(rest.sink ?? {}), downM } as NonNullable<FloodedSlot['sink']> }, 0, world)];
    for (const [i, list] of lists.entries()) {
      const grey = standInsOf(greyOf(sources, list));
      for (const join of joins) {
        const block = models(list).find((m) => m.part === join.part)!;
        const box = joinStandIn(UNIT, join);
        const back = grey.filter((s) => s.part === join.part);
        expect(back.length, join.part).toBe(1);
        expect(back[0].shape, join.part).toEqual(box.shape);
        expect(back[0].standIn).toBe(true);
        expect(back[0].pose.q).toEqual(box.pose.q);
        for (const a of [0, 1, 2]) expect(back[0].pose.p[a], `${join.part}, axis ${a}`).toBeCloseTo(box.pose.p[a] + block.pose.p[a], 9);
        expect(block.pose.p[1], join.part).toBeCloseTo(i === 2 ? -downM : 0, 9);
      }
      expect(models(greyOf(sources, list))).toEqual([]);
      const again = withMade(sources, greyOf(sources, list));
      expect(again.length).toBe(list.length);
      for (const [k, t] of again.entries()) {
        const was = list[k];
        if (t.is !== 'model' || was.is !== 'model') { expect(t).toEqual(was); continue; }
        expect({ ...t, pose: undefined }).toEqual({ ...was, pose: undefined });
        for (const a of [0, 1, 2]) expect(t.pose.p[a], `${t.part}, axis ${a}`).toBeCloseTo(was.pose.p[a], 9);
      }
    }
    // The grey reading at rest is the blockout's own box, to the digit.
    for (const join of joins) expect(standInsOf(greyOf(sources, lists[0])).find((s) => s.part === join.part)).toEqual(joinStandIn(UNIT, join));
  });

  it('keeps each block\'s row a stand-in that names the block, its table and the drawing, and the block carries the flag; a row without its file hands nothing in', () => {
    const drawFile = `${showcase.tools.parts.folders.scenes}/${UNIT}/draw.ts`;
    const list = drawing.draw(undefined, 0, world);
    for (const made of joinedIn) {
      const row = file.parts.find((r) => r.id === made.part)!;
      expect(row.state, made.part).toBe(waits);
      expect(row.madeOf.by, made.part).toBe(waits);
      expect(row.madeOf.script, made.part).toBeUndefined();
      for (const f of [drawFile, tables[0], `${folderOf(tables[0])}/${made.file}`]) expect(row.madeOf.files, made.part).toContain(f);
      expect(readsStandIn(made.part), made.part).toBe(true);
      expect(flaggedOf(list).filter((t) => t.is === 'model' && t.part === made.part).length, made.part).toBe(1);
      // The broken copies: the row as the layout's list has it, with the drawing alone, hands no block in; a row
      // turned to another word loses the flag.
      const bare = { parts: file.parts.map((r) => (r.id === made.part ? { ...r, madeOf: { ...r.madeOf, files: [drawFile] } } : r)) };
      expect(handedInBy(bare, joinedBake.parts).some((r) => r.part === made.part), made.part).toBe(false);
      expect(readsStandIn(made.part, { parts: file.parts.map((r) => (r.id === made.part ? { ...r, state: `not ${waits}` } : r)) }), made.part).toBe(false);
    }
    expect(handedInBy(file, joinedBake.parts)).toEqual(joinedIn);
  });

  it('leaves what carries the walker as it was: each joined floor is a floor of the walk\'s ground, the blockout\'s box, and no block is a solid', () => {
    const ground = world.ground as { floors: { id: string; shape: unknown }[]; solids: { id: string }[] };
    for (const join of joins) {
      const floors = ground.floors.filter((f) => f.id === join.id);
      expect(floors.length, join.id).toBe(1);
      expect(floors[0].shape, join.id).toEqual(join.shape);
      expect(ground.solids.some((s) => s.id === join.id || s.id === join.name), join.id).toBe(false);
    }
  });
});
