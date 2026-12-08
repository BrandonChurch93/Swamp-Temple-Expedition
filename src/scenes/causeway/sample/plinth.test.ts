// The plinths of the causeway's heads (the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 3: then the
// plinths and the edges of the steps). The layout has under each upright head a box it stands on. Each file
// holds courses of cut stone inside that box, the stone alone (sculpt_head.py --plinth and plinth.py on the
// bake branch); the scene sets it at the box's foot. Held here: the table against the layout and the config,
// each file against its record and the box, its height sheets, and where the set plinth's points stand in the
// world; and, since take 48, that each is darker than its row and damp on its upright faces. Each guard is shown
// to fail on a broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, sources } from '../../../../tests/scenes/checks.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import { modelFaults, plinthDampFaults, plinthDarkFaults, plinthFaults, plinthRingFaults, plinthsDue, pointCountFaults, readGlb, sheetFaults, standingFaults, toneFaults, walkedGround, writeGlb, type Glb, type HeadData, type ModelLimits, type PlinthDark, type PlinthRecord, type PlinthRingTone } from './checks.ts';
import { builtHeads, filesFaults, fullTier, headTable, plinth, plinthRecord, plinthSolids, sampleHeadKeys, sampleHeadSolid, tierNames } from './head.ts';

const BAKE = join(ROOT, 'pipeline', 'blender', UNIT, 'sample');
const keys = sampleHeadKeys(sources);
const TIERS = tierNames(sources);
const FULL = fullTier(sources);
const data = JSON.parse(readFileSync(join(BAKE, 'head.json'), 'utf8')) as HeadData & { materials: { stone: string; roots: string; plant: string }; heightSheet: { ending: string }; attributes: { tone: string } };
const numberOf = <T = number>(name: string): T => data.numbers[name].v as T;
const heightOf = (name: string): number => (data.measured[name] as { v: number }).v;
const area = areaOf(sources, UNIT);
const plinths = (headTable.plinths ?? {}) as unknown as Record<string, { tiers: Record<string, PlinthRecord> }>;
const names = Object.keys(plinths);
const faultsOfTable = (table = plinths): string[] => plinthFaults(table, area.solids, keys, TIERS, FULL);
const fresh = (): typeof plinths => JSON.parse(JSON.stringify(plinths)) as typeof plinths;
const has = (faults: string[], pattern: RegExp): boolean => faults.some((f) => pattern.test(f));
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const last = (file: string): string => file.slice(file.lastIndexOf('/') + 1);
const bytesOf = (file: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, file)));
/** Each file a plinth draws, once, with the plinth's name. */
const made = names.flatMap((name) => [...new Map(TIERS.map((t) => [plinths[name].tiers[t].file, plinths[name].tiers[t]])).values()].map((record) => ({ name, record })));
const limits = (stoneAlone: boolean): ModelLimits => ({
  hostedFileMaxMb: (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb,
  fitToleranceM: numberOf('fitToleranceM'),
  fillToleranceM: numberOf('fillToleranceM'),
  rootsReachM: numberOf<number[]>('rootsReachM'),
  walked: walkedGround(area, (sources.config.walk as { bodyWidthM: number }).bodyWidthM),
  materials: { stone: data.materials.stone, roots: data.materials.roots, plant: data.materials.plant },
  plantFootM: numberOf<[number, number]>('fernFootReachM'),
  plantLeanMost: numberOf('fernLeanMost'),
  noseBetween: [heightOf('noseBaseZ'), heightOf('browEdgeZ')],
  noAreaM: numberOf('meshNoAreaM'),
  stoneAlone,
  noFace: true,
  // a block with joints and rings cut into it: its skin is held to face away from the nearest face of its own box
  // (the walls of a cut face every way from the middle; Dec 4, 2026, the take with the carved ring)
  slab: true,
});

describe('the plinths of the causeway: the table', () => {
  it('names every thing of the layout that an upright head stands on, and no other, each with a record a tier that gives the box\'s own measures', () => {
    expect(names.length).toBeGreaterThan(0);
    expect(faultsOfTable()).toEqual([]);
    expect(plinthSolids(sources).map((s) => s.name).sort()).toEqual(plinthsDue(area.solids, keys.solid).map((s) => s.name).sort());
    expect(plinthsDue(area.solids, keys.solid).length).toBe(area.solids.filter((s) => s.kind === sampleHeadSolid(sources).kind && (s.turn_y_deg ?? 0) === 0).length);
  });

  it('is told from a table with a plinth left out, a thing that bears no head, a tier missing, a record of another plinth, a plinth of another height, too many triangles, and two plinths that are copies', () => {
    const first = names[0];
    const lightest = TIERS.find((t) => plinths[first].tiers[t].tier === t)!;
    let c = fresh();
    delete c[first];
    expect(has(faultsOfTable(c), /has no built form in the table/)).toBe(true);
    c = fresh();
    c[sampleHeadSolid(sources).name] = c[first];
    expect(has(faultsOfTable(c), /bears no head/)).toBe(true);
    c = fresh();
    delete (c[first].tiers as Record<string, unknown>)[lightest];
    expect(has(faultsOfTable(c), /has no record for the tier/)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], layoutSolid: sampleHeadSolid(sources).name };
    expect(has(faultsOfTable(c), /was made for/)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], plinth: { ...c[first].tiers[lightest].plinth!, tall: c[first].tiers[lightest].plinth!.tall + 0.1 } };
    expect(has(faultsOfTable(c), /m, its box/)).toBe(true);
    c = fresh();
    delete (c[first].tiers[lightest] as { plinth?: unknown }).plinth;
    expect(has(faultsOfTable(c), /does not say that it is a plinth/)).toBe(true);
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

describe('the plinths of the causeway: the carved ring', () => {
  it("has the ring on every plinth as the data has it (take 32; the layout's note on the near left plinth: carved with ripple rings): eight rings or more round one middle (take 49 alone had the turns of one wound line), that leave stone between them and stay on the front, and the record of every tier says how they were cut, how far a ring strays and whether the carving is one wound line; told from a record that is silent, from one cut by other numbers, from rings too wide for their count, from a ring larger than the front, and from data that is no ring", () => {
    const [ring, groove, kept] = [numberOf<number[]>('plinthRing'), numberOf<number[]>('plinthRingGrooveM'), numberOf<number[]>('plinthRingKept')];
    const [stray, wound] = [numberOf<number>('plinthRingStray'), numberOf<number>('plinthRingSpiral')];
    expect(plinthRingFaults(fresh(), ring, groove, kept, stray, wound)).toEqual([]);
    // the take's own numbers (take 50, by the lead's ruling of 1:25 PM MT, Dec 8, 2026, passed on in note n3124): rings round one middle, eight or more, as the layout's note names them (ripple rings) and as take 32 had them; take 49 alone wound them into one line of five turns or more, by my reading of S04 then, which the ruling does not share (both named in REPORT.md). A faint reading is mended by the groove, not by the motif.
    expect(wound).toBe(0);
    expect(ring[2]).toBeGreaterThanOrEqual(8);
    const first = names[0];
    const lightest = TIERS.find((t) => plinths[first].tiers[t].tier === t)!;
    const withRing = (change: (r: { at: number[]; grooveM: number[]; kept: number[]; stray?: number; wound?: number }) => void): ReturnType<typeof fresh> => {
      const c = fresh();
      const p = c[first].tiers[lightest].plinth!;
      const r = JSON.parse(JSON.stringify(p.ring)) as { at: number[]; grooveM: number[]; kept: number[]; stray?: number; wound?: number };
      change(r);
      c[first].tiers[lightest] = { ...c[first].tiers[lightest], plinth: { ...p, ring: r } };
      return c;
    };
    let c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], plinth: { ...c[first].tiers[lightest].plinth!, ring: undefined } };
    expect(has(plinthRingFaults(c, ring, groove, kept, stray, wound), /does not say how its ring was cut/)).toBe(true);
    expect(has(plinthRingFaults(withRing((r) => { r.at[2] -= 1; }), ring, groove, kept, stray, wound), /its ring is cut by/)).toBe(true);
    expect(has(plinthRingFaults(withRing((r) => { r.grooveM[1] += 0.001; }), ring, groove, kept, stray, wound), /wide and deep, the data has/)).toBe(true);
    expect(has(plinthRingFaults(withRing((r) => { r.kept[0] += 1; }), ring, groove, kept, stray, wound), /the ring's face was kept by/)).toBe(true);
    const least = Math.min(...names.map((n) => Math.min(plinths[n].tiers[lightest].plinth!.wide, plinths[n].tiers[lightest].plinth!.tall)));
    expect(has(plinthRingFaults(fresh(), ring, [(ring[1] * least) / ring[2], groove[1]], kept, stray, wound), /leave no stone between them/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), [ring[0], 1 - ring[0] + 0.01, ring[2]], groove, kept, stray, wound), /does not stay on a front/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), [ring[0], ring[1], 0], groove, kept, stray, wound), /is not a height between 0 and 1/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), ring, [groove[0], 0], kept, stray, wound), /is not a width and a depth over 0/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), ring, groove, [0.5, kept[1]], stray, wound), /is not a factor of 1 or more/)).toBe(true);
    // take 49: the stray and the winding, each told from a record that says another, from one that says none, and from data that is none
    expect(has(plinthRingFaults(withRing((r) => { r.stray = stray + 0.01; }), ring, groove, kept, stray, wound), /stray by .* of their radius, the data has/)).toBe(true);
    expect(has(plinthRingFaults(withRing((r) => { delete r.stray; }), ring, groove, kept, stray, wound), /stray by undefined of their radius/)).toBe(true);
    expect(has(plinthRingFaults(withRing((r) => { r.wound = wound === 0 ? 1 : 0; }), ring, groove, kept, stray, wound), /its carving is wound by/)).toBe(true);
    expect(has(plinthRingFaults(withRing((r) => { delete r.wound; }), ring, groove, kept, stray, wound), /its carving is wound by undefined/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), ring, groove, kept, 1 / (2 * ring[2] + 1), wound), /two of its .* rings could cross/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), ring, groove, kept, -0.01, wound), /two of its .* rings could cross/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), ring, groove, kept, stray, 2), /is not 1 or -1 \(one wound line\) or 0 \(rings\)/)).toBe(true);
  });
});

describe('the plinths of the causeway: dark and damp', () => {
  it("has every plinth darker than its row and damp on its upright faces as the data has it (take 48; the plinth under the near left head of S04 is dark wet stone, darkest at the water, where a plinth in its row's own colour stood as pale as the head on it): the record of every tier says the data's plinthTone and plinthWet and the tones its bake wrote, and every file bears them; since take 50 the carved rings bear tones of their own, the stone between them pale and a groove's floor dark (the rings made to read by the groove, by the lead's ruling of 1:25 PM MT, Dec 8, 2026), said by every record and borne by every file, each point's tone the data's at its height, darkest at the foot, no upright face drier than the data's wet at its height; told from a record that is silent, from one darkened or wetted by other numbers or under another name, from tones the data does not bound, from a file without the row, of one tone, with dry sides, of another material, and from data that is no tone", () => {
    const [tone, wet, test] = [numberOf<number[]>('plinthTone'), numberOf<number[]>('plinthWet'), numberOf<number[]>('plinthDarkTest')];
    const row = data.attributes.tone;
    const tol = numberOf('toneRowTolerance');
    const [uprightMost, toneTol, wetTol] = test;
    const stone = data.materials.stone;
    const ringTone = numberOf<number[]>('plinthRingTone');
    const ringOf = (wide: number, t: readonly number[] = ringTone): PlinthRingTone => ({ at: numberOf<number[]>('plinthRing'), grooveM: numberOf<number[]>('plinthRingGrooveM'), stray: numberOf<number>('plinthRingStray'), tone: t, wide });
    expect(plinthDarkFaults(fresh(), tone, wet, row, tol, ringTone)).toEqual([]);
    // the take's own numbers of the rings: the stone between them paler than the plinth anywhere, a groove's floor darker
    expect(ringTone[0]).toBeGreaterThan(tone[1]);
    expect(ringTone[1]).toBeLessThan(tone[0]);
    // the take's own numbers: darker than the row's own colour, darkest at the foot; damp, most at the foot
    expect(tone[0]).toBeLessThan(tone[1]);
    expect(tone[1]).toBeLessThan(1);
    expect(wet[0]).toBeGreaterThan(wet[1]);
    expect(wet[1]).toBeGreaterThan(0);
    const damp = (b: Uint8Array, tall: number, t = tone, w = wet, ring: PlinthRingTone | null = null): string[] => plinthDampFaults(b, stone, row, t, w, tall, uprightMost, toneTol, wetTol, ring);
    expect(made.length).toBeGreaterThanOrEqual(names.length);
    for (const { record } of made) {
      const b = bytesOf(record.file);
      const said = record.plinth!.dark!.stone!;
      const tall = record.plinth!.tall;
      // the file bears the least and the greatest tone its record says, and each point the data's at its height
      expect(toneFaults(b, stone, row, [said[0], said[2]], tol), record.file).toEqual([]);
      const wide = record.plinth!.wide;
      expect(damp(b, tall, tone, wet, ringOf(wide)), record.file).toEqual([]);
      // told from a test that knows of no tones of the rings (the pale stone between them is then off the tone at its height), and from data that has the rings paler or darker than the file bears them
      expect(has(damp(b, tall), /bear a tone that is not the data's at their height/), record.file).toBe(true);
      expect(has(damp(b, tall, tone, wet, ringOf(wide, [ringTone[0] + 2 * toneTol, ringTone[1], ringTone[2], ringTone[3]])), /bears the tone of the stone between the rings/), record.file).toBe(true);
      expect(has(damp(b, tall, tone, wet, ringOf(wide, [ringTone[0], ringTone[1] - 2 * toneTol, ringTone[2], ringTone[3]])), /bears the tone of a groove's floor/), record.file).toBe(true);
      // told from data that has the plinth palest at its foot, and from data that has it wet through
      expect(has(damp(b, tall, [tone[1], tone[0]], wet, ringOf(wide)), /bear a tone that is not the data's at their height/), record.file).toBe(true);
      expect(has(damp(b, tall, tone, [1, 1], ringOf(wide)), /are drier than the data's wet at their height/), record.file).toBe(true);
    }
    // broken copies of the table
    const first = names[0];
    const lightest = TIERS.find((t) => plinths[first].tiers[t].tier === t)!;
    const withDark = (change: (d: PlinthDark) => void): ReturnType<typeof fresh> => {
      const c = fresh();
      const p = c[first].tiers[lightest].plinth!;
      const d = JSON.parse(JSON.stringify(p.dark)) as PlinthDark;
      change(d);
      c[first].tiers[lightest] = { ...c[first].tiers[lightest], plinth: { ...p, dark: d } };
      return c;
    };
    const faults = (c: ReturnType<typeof fresh>): string[] => plinthDarkFaults(c, tone, wet, row, tol, ringTone);
    const c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], plinth: { ...c[first].tiers[lightest].plinth!, dark: undefined } };
    expect(has(faults(c), /does not say how its stone was darkened/)).toBe(true);
    expect(has(faults(withDark((d) => { d.tone = [tone[0], 1]; })), /its stone was darkened by/)).toBe(true);
    expect(has(faults(withDark((d) => { d.wet = [0, 0]; })), /its upright faces were wetted by/)).toBe(true);
    expect(has(faults(withDark((d) => { d.attribute = 'COLOR_0'; })), /its tone stands under/)).toBe(true);
    expect(has(faults(withDark((d) => { d.ring = null; })), /its carved rings were toned by/)).toBe(true);
    expect(has(faults(withDark((d) => { d.ring = [ringTone[1], ringTone[0], ringTone[2], ringTone[3]]; })), /its carved rings were toned by/)).toBe(true);
    expect(has(plinthDarkFaults(fresh(), tone, wet, row, tol, [ringTone[1], ringTone[0], ringTone[2], ringTone[3]]), /are not a tone of the stone between the rings over a tone of a groove's floor/)).toBe(true);
    expect(has(plinthDarkFaults(fresh(), tone, wet, row, tol), /the data has them from/)).toBe(true);
    expect(has(faults(withDark((d) => { d.stone = null; })), /names no least, mean and greatest tone of its stone that rise/)).toBe(true);
    expect(has(faults(withDark((d) => { d.stone = [d.stone![2], d.stone![1], d.stone![0]]; })), /names no least, mean and greatest tone of its stone that rise/)).toBe(true);
    expect(has(faults(withDark((d) => { d.stone = [d.stone![0], d.stone![1], 1]; })), /the data has them from/)).toBe(true);
    expect(has(plinthDarkFaults(fresh(), [0, tone[1]], wet, row, tol), /is not two numbers over 0 and up to 1/)).toBe(true);
    expect(has(plinthDarkFaults(fresh(), tone, [wet[0], 1.5], row, tol), /is not two shares from 0 to 1/)).toBe(true);
    // broken copies of one file: the row taken off, every point of one tone, the sides dried, the stone under another name
    const record = plinths[first].tiers[lightest];
    const whole = bytesOf(record.file);
    const tall = record.plinth!.tall;
    const broken = (change: (g: Glb) => void): Uint8Array => {
      const g = readGlb(whole);
      const copy: Glb = { json: JSON.parse(JSON.stringify(g.json)) as Glb['json'], bin: new Uint8Array(g.bin) };
      change(copy);
      return writeGlb(copy);
    };
    const primOf = (g: Glb) => g.json.meshes!.flatMap((m) => m.primitives).find((q) => g.json.materials?.[q.material ?? -1]?.name === stone)!;
    // one number of every point of an accessor, written in place: a float, or a part of 65,535 kept in two bytes (the point colour of the made file)
    const setEach = (g: Glb, index: number, part: number, value: number): void => {
      const a = g.json.accessors![index];
      const bv = g.json.bufferViews![a.bufferView];
      const size = a.componentType === 5126 ? 4 : 2;
      const width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type as 'SCALAR' | 'VEC2' | 'VEC3' | 'VEC4'];
      const view = new DataView(g.bin.buffer, g.bin.byteOffset, g.bin.byteLength);
      const start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
      const stride = bv.byteStride ?? width * size;
      for (let i = 0; i < a.count; i += 1) {
        if (size === 4) view.setFloat32(start + i * stride + part * size, value, true);
        else view.setUint16(start + i * stride + part * size, Math.round(value * 65535), true);
      }
    };
    expect(has(damp(broken((g) => { delete primOf(g).attributes[row]; }), tall), new RegExp(`has no ${row}`))).toBe(true);
    expect(has(toneFaults(broken((g) => { delete primOf(g).attributes[row]; }), stone, row, tone, tol), new RegExp(`has no ${row}`))).toBe(true);
    expect(has(damp(broken((g) => setEach(g, primOf(g).attributes[row], 0, tone[1])), tall), /bear a tone that is not the data's at their height/)).toBe(true);
    expect(has(damp(broken((g) => setEach(g, primOf(g).attributes[row], 0, tone[1])), tall, tone, wet, ringOf(record.plinth!.wide)), /bears the tone of the stone between the rings/)).toBe(true);
    expect(has(toneFaults(broken((g) => setEach(g, primOf(g).attributes[row], 0, tone[1])), stone, row, tone, tol), /run from/)).toBe(true);
    expect(has(damp(broken((g) => setEach(g, primOf(g).attributes.COLOR_0, 1, 0)), tall), /are drier than the data's wet at their height/)).toBe(true);
    expect(has(damp(broken((g) => setEach(g, primOf(g).attributes.NORMAL, 1, 1)), tall), /no point of .* stands on an upright face/)).toBe(true);
    expect(has(damp(broken((g) => { g.json.materials!.find((m) => m.name === stone)!.name = 'some-other-stone'; }), tall), /has no mesh of the material/)).toBe(true);
    expect(has(damp(whole, 0), /is not over 0/)).toBe(true);
    expect(has(plinthDampFaults(whole, stone, row, tone, wet, tall, 0, toneTol, wetTol), /are not a share between 0 and 1 and two numbers over 0/)).toBe(true);
  });
});

describe('the plinths of the causeway: their files', () => {
  it('has each file as its record has it, in the agreed form, the stone alone, inside the layout\'s box, its stone under the count of points; told from a copy of another length, from a lower box and from a thing that should have roots', () => {
    expect(made.length).toBeGreaterThanOrEqual(names.length);
    for (const { name, record } of made) {
      const bytes = bytesOf(record.file);
      const box = { ...solidOf(area, name), turn_y_deg: 0 };
      expect(modelFaults(bytes, sha(bytes), record, box, limits(true)), record.file).toEqual([]);
      expect(pointCountFaults(bytes, data.materials.stone, numberOf('stonePointsUnder')), record.file).toEqual([]);
      expect(has(modelFaults(bytes.slice(0, bytes.length - 4), sha(bytes), record, box, limits(true)), /bytes, its record/), record.file).toBe(true);
      const lower = { ...box, size: [box.size![0], box.size![1] - 0.3, box.size![2]] as [number, number, number] };
      expect(modelFaults(bytes, sha(bytes), record, lower, limits(true)).length, record.file).toBeGreaterThan(0);
      expect(has(modelFaults(bytes, sha(bytes), record, box, limits(false)), /has no mesh of the material/), record.file).toBe(true);
    }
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
      const mine = TIERS.map((t) => last(plinths[name].tiers[t].file));
      const table = (): SheetTable => JSON.parse(JSON.stringify({ maps: headTable.maps, mapsByFile: headTable.mapsByFile, tiers: plinths[name].tiers })) as SheetTable;
      const faults = (t: SheetTable, reader = read): string[] => sheetFaults(t, TIERS, data.materials.stone, data.heightSheet.ending, (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb, reader, all.filter((f) => !mine.includes(f)));
      expect(faults(table()), name).toEqual([]);
      const c = table();
      delete (c.mapsByFile as Record<string, unknown>)[mine[0]];
      expect(has(faults(c), /names no height sheet for the stone/), name).toBe(true);
      expect(has(faults(table(), () => null), /does not lie at/), name).toBe(true);
    }
  });
});

describe('the plinths of the causeway: their places', () => {
  it('sets each upright inside its own box of the layout, under the unit\'s part id, with the file of every tier; told from a plinth moved, a plinth laid over and a plinth in another plinth\'s box', () => {
    const out = numberOf('plinthOutM');
    const fill = numberOf('fillToleranceM');
    for (const name of names) {
      const solid = solidOf(area, name);
      const whole = plinth(sources, name);
      expect(filesFaults(whole, sources), name).toEqual([]);
      expect(whole.part, name).toBe(partOf(UNIT, name));
      expect(has(filesFaults({ ...whole, files: { ...whole.files, [TIERS[0]]: 'no such file' } }, sources), /not the file the table has/), name).toBe(true);
      for (const t of TIERS) {
        const record = plinthRecord(sources, name, t);
        const thing = plinth(sources, name, t);
        const bytes = bytesOf(record.file);
        const faults = (of = thing, at = solid): string[] => standingFaults(of, bytes, at, UNIT, record.file, data.materials.stone, out, fill);
        expect(faults(), `${name} ${t}`).toEqual([]);
        const p = thing.pose.p;
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [p[0] + 0.3, p[1], p[2]] } }), /stands out of the layout's box/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { p, q: [0, 0, Math.SQRT1_2, Math.SQRT1_2] } }), /does not stand upright/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { p, q: [thing.pose.q[0] * 2, thing.pose.q[1] * 2, thing.pose.q[2] * 2, thing.pose.q[3] * 2] } }), /would scale/), `${name} ${t}`).toBe(true);
        for (const other of names.filter((n) => n !== name)) expect(faults(thing, solidOf(area, other)).length, `${name} in the box of ${other}`).toBeGreaterThan(0);
      }
    }
    expect(() => plinth(sources, 'no such plinth')).toThrow();
    expect(() => plinthRecord(sources, names[0], 'no such tier')).toThrow(/is not a tier/);
  });

  it('hands in every plinth once, no two things at one place', () => {
    const things = builtHeads(sources);
    for (const name of names) expect(things.filter((h) => h.part === partOf(UNIT, name)).length, name).toBe(1);
    expect(new Set(things.map((h) => h.part)).size).toBe(things.length);
    expect(new Set(things.map((h) => h.pose.p.join(' '))).size).toBe(things.length);
  });
});
