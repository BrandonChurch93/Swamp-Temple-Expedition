// The stone floors and walls of the causeway (the lead's notes n2550 and n2570, Dec 4, 2026: the steps, the
// paved way and the wings out of their grey boxes). The layout has each as a box. Each file holds slabs and
// courses of cut stone inside that box, the stone alone (sculpt_head.py --stone and stone.py on the bake
// branch); the scene sets it at the box's foot, and the walker's floor stays the layout's. Held here: the table
// against the layout and the config, each thing that is due against its row of the parts register (built where
// the table has it, a stand-in where it has not), each file against its record and the box, its height
// sheets, and where the set stone's points stand in the world. Each guard is shown to fail on a broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, sources } from '../../../../tests/scenes/checks.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import { FLOAT, USHORT, modelFaults, pointCountFaults, readGlb, writeGlb, sheetFaults, standingFaults, stoneFaceFaults, stoneFaces, stoneFaults, stoneOwnFaults, stoneRowFaults, stoneRowKey, stoneToneFaults, stonesDue, walkedGround, type HeadData, type ModelLimits, type PlinthRecord } from './checks.ts';
import { builtHeads, filesFaults, fullTier, headTable, sampleHeadKeys, sampleHeadSolid, stone, stoneKeys, stoneRecord, stoneSolids, tierNames } from './head.ts';

const BAKE = join(ROOT, 'pipeline', 'blender', UNIT, 'sample');
const keys = sampleHeadKeys(sources);
const kinds = stoneKeys(sources);
const TIERS = tierNames(sources);
const FULL = fullTier(sources);
const data = JSON.parse(readFileSync(join(BAKE, 'head.json'), 'utf8')) as HeadData & { materials: Record<string, string> & { stone: string; roots: string; plant: string }; heightSheet: { ending: string } };
const numberOf = <T = number>(name: string): T => data.numbers[name].v as T;
const heightOf = (name: string): number => (data.measured[name] as { v: number }).v;
const area = areaOf(sources, UNIT);
const stones = (headTable.stones ?? {}) as unknown as Record<string, { tiers: Record<string, PlinthRecord> }>;
const names = Object.keys(stones);
const due = stonesDue(area.solids, keys.solid, kinds.kinds, kinds.noFloor);
/** The stone a thing wears: the row the data file names for its kind; a wall that lies against the steps wears theirs (stoneRowEach, stoneAgainstM). */
const rowOf = (name: string, each = numberOf<string[]>('stoneRowEach'), againstM = numberOf('stoneAgainstM')): string => data.materials[stoneRowKey(solidOf(area, name), due, kinds.floors, kinds.kinds, each, againstM)];
const stoneOf = (name: string): string => rowOf(name);
const NOT_YET = /has no built form in the table/;
const faultsOfTable = (table = stones): string[] => stoneFaults(table, area.solids, keys, TIERS, FULL, kinds.kinds, kinds.noFloor);
const fresh = (): typeof stones => JSON.parse(JSON.stringify(stones)) as typeof stones;
const has = (faults: string[], pattern: RegExp): boolean => faults.some((f) => pattern.test(f));
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const last = (file: string): string => file.slice(file.lastIndexOf('/') + 1);
const bytesOf = (file: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, file)));
const register = JSON.parse(readFileSync(join(ROOT, 'src', 'scenes', UNIT, 'parts.json'), 'utf8')) as { parts: { id: string; name: string; state: string }[] };
/** Each file a stone floor or wall draws, once, with the thing's name. */
const made = names.flatMap((name) => [...new Map(TIERS.map((t) => [stones[name].tiers[t].file, stones[name].tiers[t]])).values()].map((record) => ({ name, record })));
const limits = (stoneAlone: boolean, stoneName: string): ModelLimits => ({
  hostedFileMaxMb: (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb,
  fitToleranceM: numberOf('fitToleranceM'),
  fillToleranceM: numberOf('fillToleranceM'),
  rootsReachM: numberOf<number[]>('rootsReachM'),
  walked: walkedGround(area, (sources.config.walk as { bodyWidthM: number }).bodyWidthM),
  materials: { stone: stoneName, roots: data.materials.roots, plant: data.materials.plant },
  plantFootM: numberOf<[number, number]>('fernFootReachM'),
  plantLeanMost: numberOf('fernLeanMost'),
  noseBetween: [heightOf('noseBaseZ'), heightOf('browEdgeZ')],
  noAreaM: numberOf('meshNoAreaM'),
  stoneAlone,
  noFace: true,
  slab: true,
});

describe('the stone floors and walls of the causeway: the table', () => {
  it('names only floors and walls of the layout that the config counts, each with a record a tier that gives the box\'s own measures; a thing that is due reads built in the register where the table has it and a stand-in where it has not', () => {
    expect(names.length).toBeGreaterThan(0);
    expect(due.length).toBeGreaterThanOrEqual(names.length);
    expect(faultsOfTable().filter((f) => !NOT_YET.test(f))).toEqual([]);
    expect(stoneSolids(sources).map((s) => s.name)).toEqual(names);
    for (const s of due) {
      const row = register.parts.find((r) => r.name === s.name);
      expect(row?.id, s.name).toBe(partOf(UNIT, s.name));
      expect(row?.state, s.name).toBe(names.includes(s.name) ? 'built' : 'stand-in');
    }
    expect(due.some((s) => s.name === sampleHeadSolid(sources).name)).toBe(false);
    for (const name of kinds.noFloor) expect(due.some((s) => s.name === name), name).toBe(false);
  });

  it('is told from a table with a thing left out, a thing that is no stone floor or wall, a tier missing, a record of another thing, a box of another height, a record that does not say what it is, too many triangles, and two things that are copies', () => {
    const first = names[0];
    const lightest = TIERS.find((t) => t !== FULL && stones[first].tiers[t].tier === t)!; // a tier that has a file of its own and a count of triangles to keep (the heaviest tier has none)
    let c = fresh();
    delete c[first];
    expect(faultsOfTable(c).filter((f) => NOT_YET.test(f)).length).toBe(faultsOfTable().filter((f) => NOT_YET.test(f)).length + 1);
    c = fresh();
    c[sampleHeadSolid(sources).name] = c[first];
    expect(has(faultsOfTable(c), /is no stone floor or wall of the layout/)).toBe(true);
    for (const name of kinds.noFloor) {
      c = fresh();
      c[name] = c[first];
      expect(has(faultsOfTable(c), /is no stone floor or wall of the layout/), name).toBe(true);
    }
    c = fresh();
    delete (c[first].tiers as Record<string, unknown>)[lightest];
    expect(has(faultsOfTable(c), /has no record for the tier/)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], layoutSolid: sampleHeadSolid(sources).name };
    expect(has(faultsOfTable(c), /was made for/)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], stone: { ...c[first].tiers[lightest].stone!, tall: c[first].tiers[lightest].stone!.tall + 0.1 } };
    expect(has(faultsOfTable(c), /m, its box/)).toBe(true);
    c = fresh();
    delete (c[first].tiers[lightest] as { stone?: unknown }).stone;
    expect(has(faultsOfTable(c), /does not say that it is a stone floor or wall/)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], meshes: c[first].tiers[lightest].meshes.map((m) => ({ ...m, triangles: keys.triangles[lightest] + 1 })) };
    expect(has(faultsOfTable(c), /triangles, over the config's/)).toBe(true);
    if (names.length > 1) {
      c = fresh();
      c[first].tiers[lightest] = { ...c[names[1]].tiers[lightest], layoutSolid: first };
      const copies = faultsOfTable(c);
      for (const what of [/the same file/, /the same sha256/]) expect(has(copies, what), String(what)).toBe(true);
    }
  });
});

describe('the stone floors and walls of the causeway: their files', () => {
  it('has each file as its record has it, in the agreed form, the stone alone, inside the layout\'s box, its stone under the count of points; the stone of the row the data file names for it; told from a copy of another length, from a box of half the size, from a thing that should have roots, from a thing that should wear the stone of the heads and from a copy with its skin turned inside out', () => {
    expect(made.length).toBeGreaterThanOrEqual(names.length);
    for (const { name, record } of made) {
      const bytes = bytesOf(record.file);
      const box = { ...solidOf(area, name), turn_y_deg: 0 };
      expect(modelFaults(bytes, sha(bytes), record, box, limits(true, stoneOf(name))), record.file).toEqual([]);
      expect(pointCountFaults(bytes, stoneOf(name), numberOf('stonePointsUnder')), record.file).toEqual([]);
      expect(has(modelFaults(bytes.slice(0, bytes.length - 4), sha(bytes), record, box, limits(true, stoneOf(name))), /bytes, its record/), record.file).toBe(true);
      const smaller = { ...box, size: [box.size![0] / 2, box.size![1] / 2, box.size![2] / 2] as [number, number, number] };
      expect(modelFaults(bytes, sha(bytes), record, smaller, limits(true, stoneOf(name))).length, record.file).toBeGreaterThan(0);
      expect(has(modelFaults(bytes, sha(bytes), record, box, limits(false, stoneOf(name))), /has no mesh of the material/), record.file).toBe(true);
      expect(has(modelFaults(bytes, sha(bytes), record, box, limits(true, data.materials.stone)), /has no mesh of the material|holds the stone alone/), record.file).toBe(true);
    }
    // a copy with its skin turned inside out: every float of the normals with the other sign
    const { name, record } = made[0];
    const bytes = bytesOf(record.file);
    const glb = readGlb(bytes);
    const copy = { json: glb.json, bin: new Uint8Array(glb.bin) };
    const accessor = copy.json.accessors![copy.json.meshes![0].primitives[0].attributes.NORMAL];
    const view = copy.json.bufferViews![accessor.bufferView];
    const floats = new DataView(copy.bin.buffer, copy.bin.byteOffset + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0), accessor.count * 12);
    for (let at = 0; at < accessor.count * 12; at += 4) floats.setFloat32(at, -floats.getFloat32(at, true), true);
    const turned = writeGlb(copy);
    expect(has(modelFaults(turned, sha(turned), { ...record, bytes: turned.length }, { ...solidOf(area, name), turn_y_deg: 0 }, limits(true, stoneOf(name))), /normals of the stone point outward/)).toBe(true);
  });

  it('has beside each file the height sheet of its stone, named by the table under the file\'s own name; told from a table without the row and from a sheet that is not there', () => {
    type SheetTable = Parameters<typeof sheetFaults>[0];
    const read = (file: string): { bytes: Uint8Array; sha256: string } | null => {
      if (!existsSync(join(ROOT, file))) return null;
      const b = bytesOf(file);
      return { bytes: b, sha256: sha(b) };
    };
    const all = Object.keys(headTable.mapsByFile ?? {});
    for (const name of names) {
      const mine = TIERS.map((t) => last(stones[name].tiers[t].file));
      const table = (): SheetTable => JSON.parse(JSON.stringify({ maps: headTable.maps, mapsByFile: headTable.mapsByFile, tiers: stones[name].tiers })) as SheetTable;
      const faults = (t: SheetTable, reader = read): string[] => sheetFaults(t, TIERS, stoneOf(name), data.heightSheet.ending, (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb, reader, all.filter((f) => !mine.includes(f)));
      expect(faults(table()), name).toEqual([]);
      const c = table();
      delete (c.mapsByFile as Record<string, unknown>)[mine[0]];
      expect(has(faults(c), /names no height sheet for the stone/), name).toBe(true);
      expect(has(faults(table(), () => null), /does not lie at/), name).toBe(true);
    }
  });
});

describe('the stone floors and walls of the causeway: their point colour', () => {
  it('has the upright faces of each less open than a face that sees half the sky may be, and the top of each thing the walker treads on bare of moss but for its joints and edges; told from a copy whose blue is full and from a wall\'s top read as a tread', () => {
    const [leanDeg, treadMossMost] = numberOf<[number, number]>('stoneFacesHeld');
    // the least a face within leanDeg of upright is darkened by: the bake darkens by the shade times one less the upward part of the face's own line
    const uprightOpenMost = 1 - numberOf('stoneUprightShade') * (1 - Math.sin((leanDeg * Math.PI) / 180));
    const walked = (name: string): boolean => kinds.floors.includes(solidOf(area, name).kind);
    const faults = (bytes: Uint8Array, name: string, trodden = walked(name)): string[] => stoneFaceFaults(stoneFaces(bytes, stoneOf(name), leanDeg), trodden, uprightOpenMost, treadMossMost);
    // the things whose files are still of the first form (the data file names them and says why) fail it, and are named here until they are baked anew
    const firstForm = numberOf<string[]>('stoneFirstForm');
    for (const name of firstForm) expect(names, name).toContain(name);
    for (const { name, record } of made) {
      if (firstForm.includes(name)) expect(faults(bytesOf(record.file), name).length, `${record.file}, still of the first form`).toBeGreaterThan(0);
      else expect(faults(bytesOf(record.file), name), record.file).toEqual([]);
    }
    // a copy whose blue is full on every point: its upright faces lie as open as its top
    const { name, record } = made.find((m) => !firstForm.includes(m.name))!;
    const glb = readGlb(bytesOf(record.file));
    const copy = { json: glb.json, bin: new Uint8Array(glb.bin) };
    const accessor = copy.json.accessors![copy.json.meshes![0].primitives[0].attributes.COLOR_0];
    const view = copy.json.bufferViews![accessor.bufferView];
    const [size, full] = accessor.componentType === FLOAT ? [4, 1] : accessor.componentType === USHORT ? [2, 0xffff] : [1, 0xff];
    const width = accessor.type === 'VEC4' ? 4 : 3;
    const stride = view.byteStride ?? width * size;
    const bin = new DataView(copy.bin.buffer, copy.bin.byteOffset + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0));
    for (let i = 0; i < accessor.count; i += 1) {
      const at = i * stride + 2 * size;
      if (size === 4) bin.setFloat32(at, full, true);
      else if (size === 2) bin.setUint16(at, full, true);
      else bin.setUint8(at, full);
    }
    expect(has(faults(writeGlb(copy), name), /upright faces lie open/)).toBe(true);
    // a wall's or a kerb's top keeps its moss: the mossiest of them, read as a tread, is told
    const mossOf = (m: (typeof made)[number]): number => stoneFaces(bytesOf(m.record.file), stoneOf(m.name), leanDeg).top.moss;
    const wall = made.filter((m) => !walked(m.name) && !firstForm.includes(m.name)).sort((a, b) => mossOf(b) - mossOf(a))[0]; // the wall whose top carries the most moss
    expect(wall, 'a wall among the stone things').toBeDefined();
    expect(faults(bytesOf(wall!.record.file), wall!.name), wall!.name).toEqual([]);
    expect(has(faults(bytesOf(wall!.record.file), wall!.name, true), /where the walker treads/), wall!.name).toBe(true);
  });
});

describe('the stone floors and walls of the causeway: their places', () => {
  it('sets each upright inside its own box of the layout, under the unit\'s part id, with the file of every tier; told from a thing moved, a thing laid over, a pose that would scale and a thing in the box of the next', () => {
    const out = numberOf('stoneOutM');
    const fill = numberOf('fillToleranceM');
    for (const [i, name] of names.entries()) {
      const solid = solidOf(area, name);
      const whole = stone(sources, name);
      expect(filesFaults(whole, sources), name).toEqual([]);
      expect(whole.part, name).toBe(partOf(UNIT, name));
      expect(has(filesFaults({ ...whole, files: { ...whole.files, [TIERS[0]]: 'no such file' } }, sources), /not the file the table has/), name).toBe(true);
      const drawn = new Set<string>();
      for (const t of TIERS) {
        const record = stoneRecord(sources, name, t);
        if (drawn.has(record.file)) { expect(stone(sources, name, t).file, `${name} ${t}`).toBe(record.file); continue; }
        drawn.add(record.file);
        const thing = stone(sources, name, t);
        const bytes = bytesOf(record.file);
        const faults = (of = thing, at = solid): string[] => standingFaults(of, bytes, at, UNIT, record.file, stoneOf(name), out, fill, 'stone floor or wall');
        expect(faults(), `${name} ${t}`).toEqual([]);
        const p = thing.pose.p;
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [p[0] + 0.3, p[1], p[2]] } }), /stone floor or wall's stone stands out of the layout's box/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { p, q: [0, 0, Math.SQRT1_2, Math.SQRT1_2] } }), /stone floor or wall does not stand upright/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { p, q: [thing.pose.q[0] * 2, thing.pose.q[1] * 2, thing.pose.q[2] * 2, thing.pose.q[3] * 2] } }), /would scale/), `${name} ${t}`).toBe(true);
        if (names.length > 1) {
          const next = names[(i + 1) % names.length];
          expect(faults(thing, solidOf(area, next)).length, `${name} in the box of ${next}`).toBeGreaterThan(0);
        }
      }
    }
    expect(() => stone(sources, 'no such stone')).toThrow();
    expect(() => stoneRecord(sources, names[0], 'no such tier')).toThrow(/is not a tier/);
  });

  it('gives a kind numbers of its own only by the config\'s kinds and only in the place of numbers the data file has; told from a list one entry short, a name that is no number, and a number where a list stands', () => {
    const own = numberOf<Record<string, unknown>[]>('stoneOwnEach');
    expect(own.some((entry) => Object.keys(entry).length > 0)).toBe(true);
    expect(stoneOwnFaults(data.numbers, kinds.kinds)).toEqual([]);
    const withOwn = (entries: unknown): typeof data.numbers => ({ ...data.numbers, stoneOwnEach: { ...data.numbers.stoneOwnEach, v: entries } });
    const at = own.findIndex((entry) => Object.keys(entry).length > 0);
    const listed = Object.keys(own[at]).find((key) => Array.isArray(own[at][key]))!;
    expect(has(stoneOwnFaults(withOwn(own.slice(1)), kinds.kinds), /entries; the config counts/)).toBe(true);
    expect(has(stoneOwnFaults(withOwn(own.map((entry, i) => (i === at ? { ...entry, 'no such number': 1 } : entry))), kinds.kinds), /the data file has no such number/)).toBe(true);
    expect(has(stoneOwnFaults(withOwn(own.map((entry, i) => (i === at ? { ...entry, [listed]: 1 } : entry))), kinds.kinds), /not of the common number's make/)).toBe(true);
  });

  it('bears on each thing the maker\'s tone a slab where the data file names one for its kind, and no such row where it names none; told from a file without the row, a file with one tone on every point, a tone under the darkest the data can give, a file that bears the row against data that names none, and a list that is not six numbers', () => {
    // take 43: the flags of the way of S04 stand one darker, one paler, with dark joints; the common number leaves the row's colour whole, a kind has its own
    const row = (data as unknown as { attributes: { tone: string } }).attributes.tone;
    const tol = numberOf('toneRowTolerance');
    const whole = numberOf<number[]>('stoneSlabTone');
    const own = numberOf<Record<string, unknown>[]>('stoneOwnEach');
    const toneOf = (name: string): number[] => (own[kinds.kinds.indexOf(solidOf(area, name).kind)].stoneSlabTone as number[] | undefined) ?? whole;
    const plain = (tone: number[]): boolean => tone[0] === 1 && tone[1] === 1 && tone[2] === 1 && tone[4] === 1 && tone[5] === 0;
    expect(plain(whole)).toBe(true);
    for (const { name, record } of made) expect(stoneToneFaults(bytesOf(record.file), stoneOf(name), row, toneOf(name), tol), record.file).toEqual([]);
    const toned = made.find((m) => !plain(toneOf(m.name)));
    const bare = made.find((m) => plain(toneOf(m.name)));
    expect(toned, 'a stone thing with a tone a slab').toBeDefined();
    expect(bare, 'a stone thing without').toBeDefined();
    const [b, material, tone] = [bytesOf(toned!.record.file), stoneOf(toned!.name), toneOf(toned!.name)];
    const faults = (bytes: Uint8Array, list: unknown = tone): string[] => stoneToneFaults(bytes, material, row, list, tol);
    const changed = (change: (rows: DataView, count: number) => void, drop = false): Uint8Array => {
      const glb = readGlb(b);
      const copy = { json: JSON.parse(JSON.stringify(glb.json)) as typeof glb.json, bin: new Uint8Array(glb.bin) };
      const prim = copy.json.meshes![0].primitives[0];
      const accessor = copy.json.accessors![prim.attributes[row]];
      const view = copy.json.bufferViews![accessor.bufferView];
      expect(view.byteStride ?? 4).toBe(4);
      change(new DataView(copy.bin.buffer, copy.bin.byteOffset + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0)), accessor.count);
      if (drop) delete prim.attributes[row];
      return writeGlb(copy);
    };
    expect(has(faults(changed(() => undefined, true)), new RegExp(`has no ${row}`))).toBe(true);
    expect(has(faults(changed((rows, count) => { for (let i = 0; i < count; i += 1) rows.setFloat32(i * 4, tone[1], true); })), /the slabs do not differ/)).toBe(true);
    expect(has(faults(changed((rows) => rows.setFloat32(0, Math.min(tone[0] * tone[2], tone[4]) * (1 - tone[5]) / 2, true))), /bear a tone outside the data's/)).toBe(true);
    expect(has(faults(b, whole), /the data names no tone for it/)).toBe(true);
    expect(has(stoneToneFaults(bytesOf(bare!.record.file), stoneOf(bare!.name), row, tone, tol), new RegExp(`has no ${row}`))).toBe(true);
    expect(has(faults(b, tone.slice(1)), /is not six numbers/)).toBe(true);
    expect(has(faults(b, [tone[1], tone[0], ...tone.slice(2)]), /does not run from a least/)).toBe(true);
  });

  it('wears on each thing the row the data file names for its kind, and on a wall that lies against a floor of another row the row of that floor; told from a list one entry short, an entry that names no row, a list that gives the floors one row, and a reach that takes no wall in', () => {
    const each = numberOf<string[]>('stoneRowEach');
    expect(stoneRowFaults(each, kinds.kinds, data.materials)).toEqual([]);
    expect(has(stoneRowFaults(each.slice(1), kinds.kinds, data.materials), /entries; the config counts/)).toBe(true);
    expect(has(stoneRowFaults(each.map((key, i) => (i === 0 ? 'no such row' : key)), kinds.kinds, data.materials), /names no row/)).toBe(true);
    const worn = (name: string): string[] => [...new Set(TIERS.map((t) => stones[name].tiers[t]).flatMap((r) => r.meshes.map((m) => m.material)))];
    for (const name of names) expect(worn(name), name).toEqual([rowOf(name)]);
    const walls = names.filter((name) => !kinds.floors.includes(solidOf(area, name).kind));
    const taken = walls.filter((name) => rowOf(name) !== rowOf(name, each, -1));
    expect(taken.length).toBeGreaterThan(0);
    expect(taken.length).toBeLessThan(walls.length);
    const oneRow = each.map((key, i) => (i < kinds.floors.length ? each[0] : key));
    expect(names.filter((name) => rowOf(name, oneRow) !== rowOf(name)).length).toBeGreaterThan(taken.length);
    for (const name of taken) expect(worn(name), name).not.toEqual([rowOf(name, each, -1)]);
  });

  it('hands in every stone floor and wall once, no two things at one place', () => {
    const things = builtHeads(sources);
    for (const name of names) expect(things.filter((h) => h.part === partOf(UNIT, name)).length, name).toBe(1);
    expect(new Set(things.map((h) => h.part)).size).toBe(things.length);
    expect(new Set(things.map((h) => h.pose.p.join(' '))).size).toBe(things.length);
  });
});
