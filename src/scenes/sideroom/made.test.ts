// The made shapes of the side room: each thing that a made file is handed in for is drawn once as that file, where
// the state has its thing; both sets lie beside their tables byte for byte; the table is the one the config names;
// every file wears only surfaces the look holds and lies in its own thing's box of the layout; and each row of
// parts.json that hands a file in names it, the table and the drawing. Each check fails on a broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { flaggedOf } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { thingsOf } from '../logrun/blockout.ts';
import { drawing } from './draw.ts';
import { bake, builtOf, greyOf, handedIn, handedInBy, madeBuildOf, madeFaults, withMade } from './made.ts';
import { readsStandIn } from './made.ts';
import { vi } from 'vitest';
import { system, UNIT } from './system.ts';
import type { HandsSlot } from '../../hands/shapes.ts';
import { quatOfYaw, quatTimes, turnedBy } from '../../walk/geometry.ts';
import { standIn } from '../logrun/blockout.ts';
import { journalInHand } from './draw.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const showcase = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as {
  repo: { hostedFileMaxMb: number }; tiers: Record<string, unknown>; look: { file: string };
  tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; codeMade: string; folders: { scenes: string } } };
};
const build = madeBuildOf(sources);
const tablePath = build.models;
const folder = tablePath.slice(0, tablePath.lastIndexOf('/'));
const states = Object.keys(showcase.tools.parts.madeBy);
const built = states.find((state) => showcase.tools.parts.madeBy[state].includes(showcase.tools.parts.scriptMade))!;
const waits = states[0];
const drawFile = `${showcase.tools.parts.folders.scenes}/${UNIT}/draw.ts`;
const surfaces = Object.keys((JSON.parse(readFileSync(resolve(ROOT, showcase.look.file), 'utf8')) as { surfaces: { byName: Record<string, unknown> } }).surfaces.byName);
type Row = { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch?: string; commit?: string; path?: string } } };
const file = JSON.parse(readFileSync(resolve(__dirname, 'parts.json'), 'utf8')) as { unit: string; parts: Row[] };
/** The parts the page draws as built sheets of water at rest (src/core/draw.ts, `builtWaterOf`): the room's water. */
const waterParts = drawing.draw(undefined, 0, world).filter((t) => t.is === 'water').map((t) => t.part);
const models = (list: DrawList): BuiltModel[] => list.flatMap((t) => (t.is === 'model' ? [t] : []));
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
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

/** What a binary glTF 2 says of itself: its surface names and the box of its points, in the file's own frame. */
function readGlb(path: string): { materials: string[]; min: number[]; max: number[]; posed: boolean } {
  const bytes = readFileSync(resolve(ROOT, path));
  if (bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(16) !== 0x4e4f534a) throw new Error(`${path}: no binary glTF 2`);
  const doc = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8')) as {
    materials?: { name: string }[]; accessors: { min?: number[]; max?: number[] }[];
    meshes: { primitives: { attributes: { POSITION: number } }[] }[]; nodes?: Record<string, unknown>[];
  };
  const boxes = doc.meshes.flatMap((m) => m.primitives.map((p) => doc.accessors[p.attributes.POSITION]));
  const of = (pick: (...v: number[]) => number, key: 'min' | 'max'): number[] => [0, 1, 2].map((a) => pick(...boxes.map((b) => b[key]![a])));
  const posed = (doc.nodes ?? []).some((n) => ['translation', 'rotation', 'scale', 'matrix'].some((k) => k in n));
  return { materials: (doc.materials ?? []).map((m) => m.name), min: of(Math.min, 'min'), max: of(Math.max, 'max'), posed };
}

/** How far a made file stands out of a box of the layout, in metres: 0 where it lies inside it. */
const outOf = (glb: { min: number[]; max: number[] }, solid: { centre: readonly number[]; size?: readonly number[] }): number => {
  const size = solid.size ?? [0, 0, 0];
  return Math.max(0, ...[0, 1, 2].flatMap((a) => [solid.centre[a] - size[a] / 2 - glb.min[a], glb.max[a] - (solid.centre[a] + size[a] / 2)]));
};

describe('the made shapes of the side room', () => {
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
  it('keeps just the eleven room boxes on their whole files, including after a move', () => {
    const ids = [
      ...Array.from({ length: 6 }, (_, i) => 'side-passage-step-up-' + (i + 1)),
      'side-passage-floor-wet-end', 'side-passage-landing', 'cell-floor', 'raised-slab', 'journal-on-the-raised-slab',
    ].map((name) => UNIT + '.' + name).sort();
    const things = thingsOf(sources, UNIT);
    const check = (list: DrawList, by: number[]) => {
      const made = models(list);
      expect(made.filter((m) => m.failedStandIn !== undefined).map((m) => m.part).sort()).toEqual(ids);
      expect(standInsOf(list).filter((s) => ids.includes(s.part))).toEqual([]);
      for (const part of ids) {
        const found = made.filter((m) => m.part === part);
        expect(found, part).toHaveLength(1);
        const [model] = found;
        expect(model).toMatchObject({ unit: UNIT, standIn: false });
        expect(model.piece).toBeUndefined();
        const box = standIn(things.find((t) => t.part === part)!, by);
        expect(box.shape.kind).toBe('box');
        expect(model.failedStandIn, part).toStrictEqual(box);
        expect(model.failedStandIn?.piece).toBe(model.piece);
      }
    };
    const list = drawing.draw(undefined, 0, world);
    check(list, [0, 0, 0]);
    const by = [0.25, -1, 0.5];
    const moved = things.map((t) => standIn(t, by));
    const before = structuredClone(moved);
    const down = withMade(sources, moved);
    expect(moved).toEqual(before);
    check(down, by);
    check(list, [0, 0, 0]);
    const grey = moved.find((t) => t.part === ids[0])!;
    const other = { ...grey, unit: 'elsewhere' };
    const piece = { ...grey, piece: 'another' };
    const mismatched = models(withMade(sources, [other, piece]));
    expect(mismatched.map((m) => m.failedStandIn)).toEqual([undefined, undefined]);
    const dropped = models(down).find((m) => m.part === grey.part)!;
    const stationary = models(list).find((m) => m.part === grey.part)!;
    expect(dropped.failedStandIn).not.toEqual(stationary.failedStandIn);
  });

  it('moves the local journal box with either palm, without applying the baked mesh correction to it', () => {
    const part = UNIT + '.journal-on-the-raised-slab';
    const book = models(drawing.draw(undefined, 0, world)).find((m) => m.part === part)!;
    const box = standIn(thingsOf(sources, UNIT).find((t) => t.part === part)!);
    expect(book.failedStandIn).toStrictEqual(box);
    const original = structuredClone(book);
    const slot: HandsSlot = {
      hands: {
        main: { pose: { p: [1, 1, -2], q: quatOfYaw(40) }, closed: true, holds: null },
        other: { pose: { p: [-1, 1, -3], q: quatOfYaw(-55) }, closed: true, holds: null },
      },
      body: { feet: [0, 0, 0], yawDeg: 0, eyesUpM: 1.6 },
      things: {}, rides: {}, blade: null, light: null, messages: [], far: {},
    };
    const folio: NonNullable<BuiltModel['folio']> = {
      centre: box.pose.p, yawDeg: 25, turn01: 0.5, bowRad: 0.1, inkColour: [0, 0, 0],
      leafGapM: 0.002, inkLiftM: 0.001, doorScale: 1,
    };
    for (const hand of ['main', 'other'] as const) {
      const grip: NonNullable<HandsSlot['journal']> = {
        hand, startTick: 0, centre: box.pose.p, offset: [0.1, 0.04, -0.2], support: [0, 0, 0],
        back: quatOfYaw(-15), tilt: [Math.SQRT1_2, 0, 0, Math.SQRT1_2], unlay: quatOfYaw(-folio.yawDeg),
      };
      const held = { ...slot, journal: grip };
      const before = structuredClone({ held, folio, box });
      const local = journalInHand(box, held);
      const file = journalInHand(book, held, folio);
      if (local.is !== 'standin' || file.is !== 'model') throw new Error(part);
      const palm = slot.hands[hand].pose;
      const delta = quatTimes(palm.q, grip.back);
      const spread = quatTimes(delta, grip.tilt);
      const centre = turnedBy(grip.offset, delta).map((v, i) => v + palm.p[i]);
      expect(local).toEqual({ ...box, pose: { p: centre, q: spread } });
      expect(file.failedStandIn).toStrictEqual(local);
      expect(file.failedStandIn?.pose).not.toEqual(box.pose);
      expect(file.folio).toBe(folio);
      const bare = builtOf(sources, part)!;
      expect(journalInHand(bare, held)).toStrictEqual({ ...bare, pose: file.pose });
      expect(journalInHand(book, held)).toEqual({ ...book, pose: file.pose, failedStandIn: local });
      expect(file.pose.q).toEqual(quatTimes(spread, grip.unlay));
      turnedBy(grip.centre, file.pose.q).forEach((v, i) => expect(file.pose.p[i] + v).toBeCloseTo(centre[i], 9));
      expect(file.pose).not.toEqual(local.pose);
      expect({ held, folio, box }).toEqual(before);
      expect(book).toEqual(original);
      expect(journalInHand(book, slot)).toEqual(original);
    }
    expect(models(drawing.draw(undefined, 0, world)).filter((m) => m.part === part)).toEqual([original]);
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
  it('moves a made shape as the state moves its thing, and the grey reading gives the stand-in back where the state has it', () => {
    const downM = 3;
    const grey = greyOf(sources, drawing.draw(undefined, 0, world));
    const sunk = grey.map((t) => (t.is === 'standin' ? { ...t, pose: { ...t.pose, p: [t.pose.p[0], t.pose.p[1] - downM, t.pose.p[2]] as [number, number, number] } } : t));
    const down = models(withMade(sources, sunk));
    expect(down.length).toBe(handedIn.length);
    for (const m of down) expect(m.pose.p[1], m.part).toBeCloseTo(-downM, 9);
    expect(greyOf(sources, withMade(sources, sunk))).toEqual(sunk);
    // The broken copy: a made shape that stands where the bake built it while the state has its thing lower.
    expect(builtOf(sources, down[0].part)!.pose.p).not.toEqual(down[0].pose.p);
  });
  it('has each made file of both sets beside its table, byte for byte, and a table with another length or a changed byte is caught', () => {
    const tables = [tablePath, ...Object.values(build.files ?? {})];
    expect(tables.length).toBe(2);
    for (const tier of Object.keys(build.files ?? {})) expect(Object.keys(showcase.tiers)).toContain(tier);
    const faults = (grow = 0, flip = false): string[] => tables.flatMap((path) => {
      const set = JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as typeof bake;
      const out: string[] = set.parts.map((p) => p.part).join() === bake.parts.map((p) => p.part).join() ? [] : [`${path}: not the parts of the full set`];
      if (set.triangles > bake.triangles) out.push(`${path}: heavier than the full set`);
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
    const faults = (proudM: number, known: readonly string[], boxOf = (part: string) => things.find((t) => t.part === part)?.solid, leavesM: Record<string, number> = build.leavesM ?? {}): { faults: string[]; most: number } => {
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
    const proudest = bake.parts.filter((row) => !(row.part in (build.leavesM ?? {}))).map((row) => ({ part: row.part, proud: outOf(readGlb(`${folder}/${row.file}`), things.find((t) => t.part === row.part)!.solid) })).sort((p, q) => q.proud - p.proud)[0];
    expect(proudest.proud).toBeGreaterThan(0);
    expect(faults(build.proudM, surfaces, undefined, { ...build.leavesM, [proudest.part]: 0 }).faults.some((f) => f.includes('out of its thing\'s box'))).toBe(true);
    for (const [part, m] of Object.entries(build.leavesM ?? {})) expect(m, part).toBeGreaterThan(build.proudM);
    // The broken copy of the named thing itself: with no allowance, the skeleton's file is caught by `proudM`.
    for (const part of Object.keys(build.leavesM ?? {})) expect(faults(build.proudM, surfaces, undefined, {}).faults.some((f) => f.includes(part.slice(UNIT.length + 1))), part).toBe(true);
  });
  it('keeps a row for each made file handed in that names the file, the table and the drawing, and whose word and making agree; a broken row is caught', () => {
    const rowFaults = (rows: Row[]): string[] => rows.flatMap((row) => {
      const made = handedInBy({ parts: rows }).find((r) => r.part === row.id);
      // A water the room draws as a built sheet reads built, by code, and names no script (ruling W3; the lead's water rule, the helper's note n4030).
      if (!made && waterParts.includes(row.id)) return row.state === built && row.madeOf.by === showcase.tools.parts.codeMade && !row.madeOf.script ? [] : [`${row.id}: it is drawn as a built sheet of water and its row does not read ${built}, by code`];
      if (!made) return row.state === built ? [`${row.id}: it reads ${built} and no made file is handed in for it`] : [];
      const out: string[] = [];
      if (!row.madeOf.files.includes(tablePath) || !row.madeOf.files.includes(drawFile)) out.push(`${row.id}: its row does not name the bake's table and the drawing`);
      if (!row.madeOf.files.every((f) => existsSync(resolve(ROOT, f)))) out.push(`${row.id}: a file of its row is not there`);
      const script = row.madeOf.script;
      // A row's word is the lead's. While it waits it reads the first state, made as a stand-in, and names no script;
      // once it reads built it is made by script and names the script's branch, commit and path.
      if (row.state === waits) { if (row.madeOf.by !== waits || script !== undefined) out.push(`${row.id}: it reads ${waits} and is not made as one, or names a script`); }
      else if (row.state !== built || row.madeOf.by !== showcase.tools.parts.scriptMade || !script?.branch || !script?.commit || !script?.path) out.push(`${row.id}: it does not read ${built} by a script it names`);
      return out;
    });
    expect(file.unit).toBe(UNIT);
    expect(rowFaults(file.parts)).toEqual([]);
    expect(handedIn.length).toBe(bake.parts.length);
    // The waiting row of the three broken copies below: a live one while the room has one, else the copy's (heldRows above). The copy is read by the same check as the file's rows, and is clean.
    const held = heldRows(file.parts).rows;
    expect(rowFaults(held)).toEqual([]);
    const first = held.findIndex((row) => row.state === waits && handedIn.some((r) => r.part === row.id));
    expect(first).toBeGreaterThan(-1);
    const withFirst = (change: (row: Row) => Row): Row[] => held.map((row, i) => (i === first ? change(JSON.parse(JSON.stringify(row))) : row));
    expect(rowFaults(withFirst((row) => ({ ...row, state: built })))).not.toEqual([]);
    expect(rowFaults(withFirst((row) => ({ ...row, madeOf: { ...row.madeOf, files: row.madeOf.files.filter((f) => f !== tablePath) } })))).not.toEqual([]);
    expect(rowFaults(withFirst((row) => ({ ...row, madeOf: { ...row.madeOf, script: {} } })))).not.toEqual([]);
    expect(rowFaults(file.parts.map((row, i, all) => (i === all.findIndex((x) => x.state === built && handedIn.some((r) => r.part === x.id)) ? { ...row, madeOf: { ...row.madeOf, script: {} } } : row)))).not.toEqual([]);
    // Every row of the side room with no made file is its water, which reads built by the exception above: the copy is that
    // row under an id the room draws nothing for, and it is caught as a row with no made file that reads built was.
    expect(file.parts.filter((row) => !handedIn.some((r) => r.part === row.id)).map((row) => row.id)).toEqual(waterParts);
    const stranger: Row = { ...file.parts.find((row) => waterParts.includes(row.id))!, id: `${UNIT}.no-thing-of-the-layout` };
    expect(rowFaults([...file.parts, stranger])).toEqual([`${stranger.id}: it reads ${built} and no made file is handed in for it`]);
    // The broken copy of the water's row: read as the stand-in it was, while the room draws it as a built sheet. And the room draws one such water.
    expect(waterParts.length).toBe(1);
    expect(rowFaults(file.parts.map((row) => (waterParts.includes(row.id) ? { ...row, state: waits, madeOf: { ...row.madeOf, by: waits } } : row)))).toEqual([`${waterParts[0]}: it is drawn as a built sheet of water and its row does not read ${built}, by code`]);
  });
  it('flags each made file whose row reads stand-in and no made file of a row that reads built, as the page draws the room and as the grey reading gives it back; a row whose word is turned turns the flag', () => {
    const stateOf = (part: string): string | undefined => file.parts.find((row) => row.id === part)?.state;
    const waiting = file.parts.filter((row) => row.state === waits && handedIn.some((m) => m.part === row.id)).map((row) => row.id).sort();
    const lists = [drawing.draw(undefined, 0, world), withMade(sources, greyOf(sources, drawing.draw(undefined, 0, world)))];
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
});
