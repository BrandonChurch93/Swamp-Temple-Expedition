// The made shapes of the flooded room: each thing that a made file is handed in for is drawn once as that file,
// where the state has its thing, both sets lie beside their tables byte for byte, the table is the one the config
// names, and each row of parts.json that hands a file in reads built by script. Each check fails on a broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { flaggedOf } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { thingsOf } from '../logrun/blockout.ts';
import { joinsOf } from '../logrun/blockout.ts';
import { drawing } from './draw.ts';
import { bake, builtOf, greyOf, handedIn, handedInBy, madeFaults, withMade } from './made.ts';
import { readsStandIn } from './made.ts';
import { vi } from 'vitest';
import { mechanism, sinkersOf, system, UNIT, type FloodedSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const showcase = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as {
  repo: { hostedFileMaxMb: number }; tiers: Record<string, unknown>; look: { file: string }; world: { layout: { path: string } };
  tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; codeMade: string; folders: { scenes: string } } };
  units: Record<string, { build: { models: string; files?: Record<string, string>; proudM: number; leavesM?: Record<string, number>; leavesOverEyeM: number } }>;
};
const build = showcase.units[UNIT].build;
const surfaces = Object.keys((JSON.parse(readFileSync(resolve(ROOT, showcase.look.file), 'utf8')) as { surfaces: { byName: Record<string, unknown> } }).surfaces.byName);
const layout = JSON.parse(readFileSync(resolve(ROOT, showcase.world.layout.path), 'utf8')) as {
  eye_height_m: number; areas: { unit?: string; floor_y: number; water_level_y: number; ledge: { clear_past_right_wall_heads_m: number }; walk_keep_out: { max: number[] }[] }[];
};
const area = layout.areas.find((a) => a.unit === UNIT)!;
const tablePath = showcase.units[UNIT].build.models;
const folder = tablePath.slice(0, tablePath.lastIndexOf('/'));
const built = Object.keys(showcase.tools.parts.madeBy).find((state) => showcase.tools.parts.madeBy[state].includes(showcase.tools.parts.scriptMade))!;
const drawFile = `${showcase.tools.parts.folders.scenes}/${UNIT}/draw.ts`;
const waits = Object.keys(showcase.tools.parts.madeBy)[0];
const file = JSON.parse(readFileSync(resolve(__dirname, 'parts.json'), 'utf8')) as { unit: string; parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch?: string; commit?: string; path?: string } } }[] };
/** The parts the page draws as built sheets of water at rest (src/core/draw.ts, `builtWaterOf`): the room's water. */
const waterParts = drawing.draw(undefined, 0, world).filter((t) => t.is === 'water').map((t) => t.part);
const models = (list: DrawList): BuiltModel[] => list.flatMap((t) => (t.is === 'model' ? [t] : []));
const sunkSlot: FloodedSlot = { ...mechanism.rest(world), sunk: true, share: 1 };
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
type Row = (typeof file.parts)[number];
/**
 * The rows a case takes its waiting row from (the lead's ruling of Dec 11, 2026, 6:42 AM MT, in the deputy's note n4126).
 * While a live row of the room waits and names a made file, they are the register file's own rows, as they stand. Only
 * where none waits are they a copy in memory: the first row that reads built with a made file is turned back to waiting
 * (its word and its making the first state, no script named). The file on disk is never written.
 */
function heldRows(rows: Row[]): { rows: Row[]; live: boolean } {
  if (rows.some((row) => row.state === waits && handedIn.some((r) => r.part === row.id))) return { rows, live: true };
  const turned = rows.findIndex((row) => row.state === built && handedIn.some((r) => r.part === row.id));
  return { live: false, rows: rows.map((row, i) => (i === turned ? { ...row, state: waits, madeOf: { by: waits, files: [...row.madeOf.files] } } : row)) };
}
/**
 * The room's drawing and its check as they read those rows: for the file's own rows the modules as loaded; for a copy,
 * the same modules loaded anew with the copy in the place of `./parts.json`, so that a row of the copy is drawn and
 * checked by the functions that draw and check a live row.
 */
async function roomOver(held: { rows: Row[]; live: boolean }): Promise<{ drawing: typeof drawing; madeFaults: typeof madeFaults }> {
  if (held.live) return { drawing, madeFaults };
  vi.resetModules();
  vi.doMock('./parts.json', () => ({ default: { ...file, parts: held.rows } }));
  const drawn = await import('./draw.ts');
  const made = await import('./made.ts');
  vi.doUnmock('./parts.json');
  vi.resetModules();
  return { drawing: drawn.drawing, madeFaults: made.madeFaults };
}

/** What a binary glTF 2 says of itself: its surface names, the box of its points and the points, in the file's own frame. */
function readGlb(path: string): { materials: string[]; min: number[]; max: number[]; posed: boolean; points: number[][] } {
  const bytes = readFileSync(resolve(ROOT, path));
  if (bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(16) !== 0x4e4f534a) throw new Error(`${path}: no binary glTF 2`);
  const jsonLength = bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString('utf8')) as {
    materials?: { name: string }[]; accessors: { min?: number[]; max?: number[]; bufferView: number; byteOffset?: number; count: number }[];
    bufferViews: { byteOffset?: number; byteStride?: number }[];
    meshes: { primitives: { attributes: { POSITION: number } }[] }[]; nodes?: Record<string, unknown>[];
  };
  const bin = 20 + jsonLength + 8;
  const boxes = doc.meshes.flatMap((m) => m.primitives.map((p) => doc.accessors[p.attributes.POSITION]));
  const of = (pick: (...v: number[]) => number, key: 'min' | 'max'): number[] => [0, 1, 2].map((a) => pick(...boxes.map((b) => b[key]![a])));
  const points = boxes.flatMap((b) => {
    const view = doc.bufferViews[b.bufferView];
    const from = bin + (view.byteOffset ?? 0) + (b.byteOffset ?? 0);
    return Array.from({ length: b.count }, (_, i) => [0, 1, 2].map((a) => bytes.readFloatLE(from + i * (view.byteStride ?? 12) + a * 4)));
  });
  const posed = (doc.nodes ?? []).some((n) => ['translation', 'rotation', 'scale', 'matrix'].some((k) => k in n));
  return { materials: (doc.materials ?? []).map((m) => m.name), min: of(Math.min, 'min'), max: of(Math.max, 'max'), posed, points };
}

/** How far a made file stands out of a box of the layout, in metres: 0 where it lies inside it. */
const outOf = (glb: { min: number[]; max: number[] }, solid: { centre: readonly number[]; size?: readonly number[] }): number => {
  const size = solid.size ?? [0, 0, 0];
  return Math.max(0, ...[0, 1, 2].flatMap((a) => [solid.centre[a] - size[a] / 2 - glb.min[a], glb.max[a] - (solid.centre[a] + size[a] / 2)]));
};

describe('the made shapes of the flooded room', () => {
  it('draws each thing that a made file is handed in for once, as that file and as no stand-in, where the bake built it', () => {
    const list = drawing.draw(undefined, 0, world);
    expect(handedIn.length).toBeGreaterThan(0);
    expect(bake.unit).toBe(UNIT);
    expect(madeFaults(sources, list)).toEqual([]);
    expect(standInsOf(list).filter((t) => handedIn.some((row) => row.part === t.part))).toEqual([]);
    for (const m of models(list)) expect(m.pose.p, m.part).toEqual([0, 0, 0]);
    // Every thing of the layout is still drawn once: as its made file or as its stand-in.
    for (const thing of thingsOf(sources, UNIT)) expect(list.filter((t) => 'part' in t && t.part === thing.part).length, thing.part).toBe(1);
  });
  it('fails on a broken copy: a made shape left out, drawn twice, drawn grey beside its file, turned, from another file, and one not handed in', () => {
    const list = drawing.draw(undefined, 0, world);
    const one = models(list)[0];
    expect(madeFaults(sources, list.filter((t) => t !== one))).not.toEqual([]);
    expect(madeFaults(sources, [...list, one])).not.toEqual([]);
    expect(madeFaults(sources, greyOf(sources, list))).not.toEqual([]);
    expect(madeFaults(sources, list.map((t) => (t === one ? { ...one, pose: { ...one.pose, q: [0, 1, 0, 0] as [number, number, number, number] } } : t)))).not.toEqual([]);
    expect(madeFaults(sources, list.map((t) => (t === one ? { ...one, file: `${folder}/another.glb` } : t)))).not.toEqual([]);
    expect(madeFaults(sources, [...list, { ...one, part: `${one.part}-never-made` }])).not.toEqual([]);
  });
  it('moves a made shape as the state moves its thing: the far door down by the layout\'s travel once it is sunk, every one down with the temple', () => {
    const door = sinkersOf(sources, world.table).find((t) => handedIn.some((row) => row.part === t.part));
    expect(door).toBeDefined();
    const sunk = models(drawing.draw(sunkSlot, 0, world)).find((m) => m.part === door!.part)!;
    expect(sunk.pose.p).toEqual(door!.solid.travel);
    const rest = mechanism.rest(world);
    const downM = 3;
    const down = models(drawing.draw({ ...rest, sink: { ...(rest.sink ?? {}), downM } as NonNullable<FloodedSlot['sink']> }, 0, world));
    expect(down.length).toBe(handedIn.length);
    for (const m of down) expect(m.pose.p[1], m.part).toBeCloseTo(-downM, 9);
    // The grey reading of the checks gives each stand-in back where the state has it.
    const grey = standInsOf(greyOf(sources, drawing.draw(sunkSlot, 0, world))).find((s) => s.part === door!.part)!;
    expect(grey.pose.p).toEqual(door!.solid.centre.map((v, i) => v + door!.solid.travel![i]));
    // The broken copy: a door that stands while the state has it sunk.
    expect(builtOf(sources, door!.part)!.pose.p).not.toEqual(sunk.pose.p);
    expect(withMade(sources, greyOf(sources, drawing.draw(sunkSlot, 0, world)))).toEqual(drawing.draw(sunkSlot, 0, world));
  });
  it('has each made file of both sets beside its table, byte for byte, and a table with another length or a changed byte is caught', () => {
    const tables = [tablePath, ...Object.values(showcase.units[UNIT].build.files ?? {})];
    expect(tables.length).toBe(2);
    for (const tier of Object.keys(showcase.units[UNIT].build.files ?? {})) expect(Object.keys(showcase.tiers)).toContain(tier);
    const faults = (grow = 0, flip = false): string[] => tables.flatMap((path) => {
      const set = JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as typeof bake;
      const out: string[] = set.parts.map((p) => p.part).join() === bake.parts.map((p) => p.part).join() ? [] : [`${path}: not the parts of the full set`];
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
  });
  it('reads the table the config names (`units.<unit>.build.models`), and a table read from another place is caught', () => {
    const code = readFileSync(resolve(__dirname, 'made.ts'), 'utf8');
    const importedTable = (text: string): string[] => [...text.matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));
    expect(importedTable(code)).toEqual([tablePath]);
    expect(JSON.parse(readFileSync(resolve(ROOT, tablePath), 'utf8')).parts).toEqual(bake.parts);
    expect(importedTable(code.replace(/^import table from '[^']+';$/m, "import table from './models.json';"))).not.toEqual([tablePath]);
  });
  it('holds every file of both sets in its own thing\'s box of the layout, with no pose, wearing only surfaces the look holds', () => {
    const things = thingsOf(sources, UNIT);
    // A joined floor is no thing of the layout: where the layout lists no floor under the room's way, the blockout joins the floors on both sides with a box
    // (`joinsOf`, src/scenes/logrun/blockout.ts). A made file of one is held to that box as a thing's file is held to its thing's, by the same lines below
    // (the lead's word of Dec 11, 2026, 6:42 AM MT, in the deputy's note n4126: "A floor is held to its own box or area of the layout, never left out of a check").
    const joinBoxOf = (part: string): { centre: readonly number[]; size?: readonly number[] } | undefined => {
      const join = joinsOf(sources, UNIT).find((j) => j.part === part);
      return join && join.shape.kind === 'box' ? join.shape : undefined;
    };
    const faults = (proudM: number, known: readonly string[], boxOf = (part: string) => things.find((t) => t.part === part)?.solid ?? joinBoxOf(part), leavesM: Record<string, number> = build.leavesM ?? {}): { faults: string[]; most: number } => {
      const out: string[] = [];
      let most = 0;
      // A thing the config names (`leavesM`) is held to its own allowance, and every other thing to `proudM`.
      for (const part of Object.keys(leavesM)) if (!things.some((t) => t.part === part)) out.push(`leavesM names ${part}, which is no thing of the layout`);
      for (const path of [tablePath, ...Object.values(build.files ?? {})]) {
        const dir = path.slice(0, path.lastIndexOf('/'));
        for (const row of (JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as typeof bake).parts) {
          const glb = readGlb(`${dir}/${row.file}`);
          const solid = boxOf(row.part);
          if (!solid) { out.push(`${dir}/${row.file}: no thing of the layout`); continue; }
          if (glb.posed) out.push(`${dir}/${row.file}: a node of it is posed`);
          for (const m of [...glb.materials, ...row.materials]) if (!known.includes(m)) out.push(`${dir}/${row.file}: it wears ${m}, which the look does not hold`);
          const proud = outOf(glb, solid);
          const mayM = leavesM[row.part] ?? proudM;
          if (!(row.part in leavesM)) most = Math.max(most, proud);
          if (proud > mayM) out.push(`${dir}/${row.file}: it stands ${proud.toFixed(3)} m out of its thing's box`);
        }
      }
      return { faults: out, most };
    };
    const held = faults(build.proudM, surfaces);
    expect(held.faults).toEqual([]);
    expect(held.most).toBeLessThan(build.proudM);
    // The broken copies: a look that lacks the stone's surface; each file held to the box of the thing after it.
    expect(faults(build.proudM, surfaces.filter((s) => s !== bake.parts[0].materials[0])).faults).not.toEqual([]);
    expect(faults(build.proudM, surfaces, (part) => things[(things.findIndex((t) => t.part === part) + 1) % things.length].solid).faults).not.toEqual([]);
    // The broken copies of the allowance: one that names no thing of the layout; one of nothing for a thing whose file
    // stands out of its box, which `proudM` would let pass.
    expect(faults(build.proudM, surfaces, undefined, { ...build.leavesM, [`${UNIT}.no-such-thing`]: 1 }).faults).toEqual([`leavesM names ${UNIT}.no-such-thing, which is no thing of the layout`]);
    const proudest = bake.parts.filter((row) => !(row.part in (build.leavesM ?? {}))).map((row) => ({ part: row.part, proud: outOf(readGlb(`${folder}/${row.file}`), (things.find((t) => t.part === row.part)?.solid ?? joinBoxOf(row.part))!) })).sort((p, q) => q.proud - p.proud)[0];
    expect(proudest.proud).toBeGreaterThan(0);
    expect(faults(build.proudM, surfaces, undefined, { ...build.leavesM, [proudest.part]: 0 }).faults.some((f) => f.includes('out of its thing\'s box'))).toBe(true);
    expect(Object.keys(build.leavesM ?? {}).length).toBeGreaterThan(0);
    for (const [part, m] of Object.entries(build.leavesM ?? {})) expect(m, part).toBeGreaterThan(build.proudM);
    // The broken copy of the named thing itself: with no allowance, its file is caught by `proudM`.
    for (const part of Object.keys(build.leavesM ?? {})) expect(faults(build.proudM, surfaces, undefined, {}).faults.some((f) => f.includes(part.slice(UNIT.length + 1))), part).toBe(true);
  });
  it('lets a thing leave its box only over the walker: below `leavesOverEyeM` over his eye the ledge keeps its clear width, measured from the layout', () => {
    // The lead's note n2930, point 3: no farther than leaves the walker's way its full width. The width is the layout's:
    // from the keep-out line of the pool to the face of a wall head (`ledge.clear_past_right_wall_heads_m`).
    const things = thingsOf(sources, UNIT);
    const keepOutX = Math.max(...area.walk_keep_out.map((k) => k.max[0]));
    const faults = (overEyeM: number, clearM: number, towardTheRoomM = 0, waterY = area.water_level_y): { faults: string[]; lowestOutM: number; lowestM: number } => {
      const out: string[] = [];
      let lowestOutM = Infinity;
      let lowestM = Infinity;
      const walkerY = area.floor_y + layout.eye_height_m + overEyeM;
      for (const path of [tablePath, ...Object.values(build.files ?? {})]) {
        const dir = path.slice(0, path.lastIndexOf('/'));
        for (const row of (JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as typeof bake).parts) {
          if (!(row.part in (build.leavesM ?? {}))) continue;
          const solid = things.find((t) => t.part === row.part)!.solid;
          const glb = readGlb(`${dir}/${row.file}`);
          let narrow = 0;
          for (const p of glb.points) {
            lowestM = Math.min(lowestM, p[1] - area.floor_y);
            // A point under the room's water that is no nearer the walker's way than its box's own face is the foot of
            // a head that stands in the water (ask 10, a trial on the lead's own mail of 11:02 PM MT, Dec 7: below its box,
            // under the water alone): it is no point that left its box toward the room, and the line below still holds
            // it to the ledge's clear width.
            const sunk = p[1] < waterY && p[0] >= solid.centre[0] - (solid.size?.[0] ?? 0) / 2 - 1e-4;
            if (!sunk && outOf({ min: p, max: p }, solid) > 1e-4) lowestOutM = Math.min(lowestOutM, p[1] - area.floor_y);
            if (p[1] < walkerY) narrow = Math.max(narrow, clearM - (p[0] - towardTheRoomM - keepOutX));
          }
          if (narrow > 1e-4) out.push(`${dir}/${row.file}: below ${overEyeM} m over the walker's eye it leaves the ledge ${narrow.toFixed(3)} m less than its clear width`);
        }
      }
      return { faults: out, lowestOutM, lowestM };
    };
    const clearM = area.ledge.clear_past_right_wall_heads_m;
    const held = faults(build.leavesOverEyeM, clearM);
    expect(held.faults).toEqual([]);
    expect(held.lowestOutM).toBeGreaterThanOrEqual(layout.eye_height_m + build.leavesOverEyeM);
    // The broken copy of the water's line: with the room's water taken to stand at its floor, the far head's foot is a
    // point that left its box at a height a walker has, and it is caught.
    expect(faults(build.leavesOverEyeM, clearM, 0, area.floor_y).lowestOutM).toBeLessThan(layout.eye_height_m + build.leavesOverEyeM);
    // The broken copies: the height lifted over the head's top, where the file stands out; the file built as far
    // toward the room at every height as it may stand out of its box. Where every such file lies wholly over the
    // height at which it may leave its box (the near head since take 40: its neck is cut off flat over it), the second
    // copy is measured from just over the files' lowest point, so that it is still a copy that narrows the ledge.
    expect(faults(build.leavesOverEyeM + 1, clearM).faults).not.toEqual([]);
    const fromM = Math.max(build.leavesOverEyeM, held.lowestM - layout.eye_height_m + 0.01);
    expect(faults(fromM, clearM, Math.max(...Object.values(build.leavesM ?? {}))).faults).not.toEqual([]);
  });
  it('keeps a row for each made file handed in that names the file, the table and the drawing, and whose word and making agree; a broken row is caught', () => {
    const builtFaults = (rows: typeof file.parts): string[] => rows.flatMap((row) => {
      const made = handedInBy({ parts: rows }).find((r) => r.part === row.id);
      // A water the room draws as a built sheet reads built, by code, and names no script (ruling W3; the lead's water rule, the helper's note n4030).
      if (!made && waterParts.includes(row.id)) return row.state === built && row.madeOf.by === showcase.tools.parts.codeMade && !row.madeOf.script ? [] : [`${row.id}: it is drawn as a built sheet of water and its row does not read ${built}, by code`];
      if (!made) return row.state === built ? [`${row.id}: it reads built and no made file is handed in for it`] : [];
      const out: string[] = [];
      if (!row.madeOf.files.includes(tablePath) || !row.madeOf.files.includes(drawFile)) out.push(`${row.id}: its row does not name the bake's table and the drawing`);
      if (!row.madeOf.files.every((f) => existsSync(resolve(ROOT, f)))) out.push(`${row.id}: a file of its row is not there`);
      const script = row.madeOf.script;
      // A row's word is the lead's (note n2650 of Dec 4, 2026, 8:52 PM MT). While it waits it reads the first state, made
      // as a stand-in, and names no script; once it reads built it is made by script and names the script's branch, commit and path.
      if (row.state === waits) { if (row.madeOf.by !== waits || script !== undefined) out.push(`${row.id}: it reads ${waits} and is not made as one, or names a script`); }
      else if (row.state !== built || row.madeOf.by !== showcase.tools.parts.scriptMade || !script?.branch || !script?.commit || !script?.path) out.push(`${row.id}: it does not read ${built} by a script it names`);
      return out;
    });
    expect(file.unit).toBe(UNIT);
    expect(builtFaults(file.parts)).toEqual([]);
    expect(handedIn.length).toBe(bake.parts.length);
    const first = file.parts.findIndex((row) => handedIn.some((r) => r.part === row.id));
    const withFirst = (change: (row: (typeof file.parts)[number]) => (typeof file.parts)[number]): typeof file.parts => file.parts.map((row, i) => (i === first ? change(JSON.parse(JSON.stringify(row))) : row));
    expect(builtFaults(withFirst((row) => ({ ...row, state: 'stand-in' })))).not.toEqual([]);
    // A row that waits and names its made file: called built on no word, or given a script, it is caught.
    // A live one while the room has one, else the copy's (heldRows above). The copy is read by the same check as the file's rows, and is clean.
    const held = heldRows(file.parts).rows;
    expect(builtFaults(held)).toEqual([]);
    const waiting = held.findIndex((row) => row.state === waits && handedIn.some((r) => r.part === row.id));
    expect(waiting).toBeGreaterThan(-1);
    expect(builtFaults(held.map((row, i) => (i === waiting ? { ...row, state: built } : row)))).not.toEqual([]);
    expect(builtFaults(held.map((row, i) => (i === waiting ? { ...row, madeOf: { ...row.madeOf, script: { branch: 'b', commit: 'c', path: 'p' } } } : row)))).not.toEqual([]);
    expect(builtFaults(withFirst((row) => ({ ...row, madeOf: { ...row.madeOf, files: row.madeOf.files.filter((f) => f !== tablePath) } })))).not.toEqual([]);
    expect(builtFaults(withFirst((row) => ({ ...row, madeOf: { ...row.madeOf, script: {} } })))).not.toEqual([]);
    const grey = file.parts.findIndex((row) => !handedIn.some((r) => r.part === row.id) && !waterParts.includes(row.id));
    // A row that no made file is handed in for: a live one while the room has one (it had one until its third joined
    // floor was made), else a copy in memory of the first made row under an id that no file is handed in for, read as
    // the stand-in it would be. The copy is read by the same check as the file's rows, and is clean. The file on disk
    // is never written. Same sentence as before: such a row, called built, is caught.
    const spare = { ...file.parts[first], id: `${file.parts[first].id}, a copy that no made file is handed in for`, state: waits, madeOf: { by: waits, files: [drawFile] } };
    const greyRows: typeof file.parts = grey > -1 ? file.parts : [...file.parts, spare];
    const greyAt = grey > -1 ? grey : greyRows.length - 1;
    expect(builtFaults(greyRows)).toEqual([]);
    expect(handedIn.some((r) => r.part === greyRows[greyAt].id) || waterParts.includes(greyRows[greyAt].id)).toBe(false);
    expect(builtFaults(greyRows.map((row, i) => (i === greyAt ? { ...row, state: built } : row)))).not.toEqual([]);
    // The broken copy of the water's row: read as the stand-in it was, while the room draws it as a built sheet. And the room draws one such water.
    expect(waterParts.length).toBe(1);
    expect(builtFaults(file.parts.map((row) => (waterParts.includes(row.id) ? { ...row, state: waits, madeOf: { ...row.madeOf, by: waits } } : row)))).toEqual([`${waterParts[0]}: it is drawn as a built sheet of water and its row does not read ${built}, by code`]);
  });
  it('flags each made file whose row reads stand-in and no made file of a row that reads built, at rest and with the far door sunk; a row whose word is turned turns the flag', () => {
    const stateOf = (part: string): string | undefined => file.parts.find((row) => row.id === part)?.state;
    const waiting = file.parts.filter((row) => row.state === waits && handedIn.some((m) => m.part === row.id)).map((row) => row.id).sort();
    const lists = [drawing.draw(undefined, 0, world), drawing.draw(sunkSlot, 0, world)];
    for (const list of lists) {
      const made = models(list);
      expect(made.length).toBeGreaterThan(0);
      for (const m of made) expect(m.standIn, m.part).toBe(stateOf(m.part) === waits);
      expect(made.filter((m) => stateOf(m.part) === built && m.standIn !== false).map((m) => m.part)).toEqual([]);
      expect(flaggedOf(list).flatMap((t) => (t.is === 'model' ? [t.part] : [])).sort()).toEqual(waiting.filter((id) => made.some((m) => m.part === id)));
      // The flag makes no stand-in and takes none away: the grey shapes of the list are counted as before.
      expect(flaggedOf(list).filter((t) => t.is === 'standin')).toEqual(standInsOf(list));
    }
    // Every file of a row that reads stand-in is drawn at rest, so each carries the flag there.
    expect(flaggedOf(lists[0]).flatMap((t) => (t.is === 'model' ? [t.part] : [])).sort()).toEqual(waiting);
    for (const row of handedIn) expect(builtOf(sources, row.part)!.standIn, row.part).toBe(stateOf(row.part) === waits);
    // The word is read from the list handed in, and it is the config's first state. Broken copies: a row that reads
    // stand-in turned to built loses the flag, a built row turned round gains it, and a part with no row has none.
    for (const row of handedIn) {
      expect(readsStandIn(row.part, file), row.part).toBe(stateOf(row.part) === waits);
      expect(readsStandIn(row.part, { parts: file.parts.map((r) => (r.id === row.part ? { ...r, state: stateOf(row.part) === waits ? built : waits } : r)) }), row.part).toBe(stateOf(row.part) !== waits);
    }
    expect(readsStandIn(`${handedIn[0].part}-never-made`, file)).toBe(false);
  });
  it('calls a flag that does not match its row a fault, both ways: a made file that carries the flag while its row reads built, and one that carries none while its row reads stand-in', async () => {
    // The rows the case reads (heldRows above): the file's own while a live row waits; where none waits, the copy, drawn and checked over by the same modules.
    const held = heldRows(file.parts);
    const room = await roomOver(held);
    const list = room.drawing.draw(undefined, 0, world);
    const stateOf = (part: string): string | undefined => held.rows.find((row) => row.id === part)?.state;
    const flagged = models(list).find((m) => stateOf(m.part) === waits)!;
    const plain = models(list).find((m) => stateOf(m.part) === built)!;
    expect(flagged?.standIn).toBe(true);
    expect(plain?.standIn).toBe(false);
    const fault = (part: string): string[] => [`${part}: it is not drawn as its made file`];
    // As the page draws them each flag is its row's word, and the check finds nothing.
    expect(room.madeFaults(sources, list)).toEqual([]);
    // A file of a built row that carries the flag; a file of a row that reads stand-in that carries none.
    expect(room.madeFaults(sources, list.map((t) => (t === plain ? { ...plain, standIn: true } : t)))).toEqual(fault(plain.part));
    expect(room.madeFaults(sources, list.map((t) => (t === flagged ? { ...flagged, standIn: false } : t)))).toEqual(fault(flagged.part));
  });

  it('keeps only the six moving shapes as nested file-failure substitutes in world space', () => {
    const rest = mechanism.rest(world);
    const movers = thingsOf(sources, UNIT).filter((t) => t.solid.moves && t.solid.travel);
    const doors = new Set(sinkersOf(sources, world.table).map((t) => t.part));
    const rings = movers.filter((t) => !doors.has(t.part));
    expect(new Set(movers.map((t) => t.part)).size).toBe(6);
    expect(doors.size).toBe(2);
    expect(rings).toHaveLength(4);
    const shapes = standInsOf(greyOf(sources, drawing.draw(rest, 0, world)));

    function check(slot: FloodedSlot) {
      const list = drawing.draw(slot, 0, world);
      const made = models(list);
      expect(made.filter((m) => m.failedStandIn !== undefined)).toHaveLength(6);
      expect(standInsOf(list).filter((s) => made.some((m) => m.part === s.part))).toEqual([]);
      for (const { part, solid } of movers) {
        const found = made.filter((m) => m.part === part);
        expect(found, part).toHaveLength(1);
        const [model] = found;
        expect(model).toMatchObject({ unit: UNIT, standIn: false });
        expect(model.piece).toBeUndefined();
        const { failedStandIn, ...normal } = model;
        expect(normal).toEqual(builtOf(sources, part, model.pose.p));
        const at = failedStandIn!;
        expect(at, part).toMatchObject({ is: 'standin', standIn: true, unit: UNIT, part });
        expect(at.piece).toBeUndefined();
        const original = shapes.find((s) => s.part === part)!;
        expect(at.shape).toEqual(original.shape);
        expect(at.shape.kind).toBe(doors.has(part) ? 'box' : 'cylinder');
        expect(at.pose.q).toEqual(original.pose.q);
        const pulled = slot.pulls?.main === part || slot.pulls?.other === part;
        const share = doors.has(part) ? (slot.sunk ? slot.share : 0) : (pulled ? 1 : 0);
        for (const i of [0, 1, 2]) {
          const by = solid.travel![i] * share - (i === 1 ? (slot.sink?.downM ?? 0) : 0);
          expect(model.pose.p[i], part).toBeCloseTo(by, 9);
          expect(at.pose.p[i], part).toBeCloseTo(solid.centre[i] + by, 9);
        }
      }
    }

    check(rest);
    for (const { part } of rings) {
      for (const hand of ['main', 'other'] as const) {
        check({ ...rest, pulls: { [hand]: part } });
        check(rest);
      }
    }
    check({ ...sunkSlot, share: 0.5 });
    check(sunkSlot);
    check({ ...sunkSlot, sink: { fromM: 0, downM: 3 } });

    const ring = shapes.find((s) => s.part === rings[0].part)!;
    for (const wrong of [{ ...ring, piece: 'other' }, { ...ring, unit: 'other' }]) {
      expect(models(withMade(sources, [wrong]))[0].failedStandIn).toBeUndefined();
    }
  });
});
