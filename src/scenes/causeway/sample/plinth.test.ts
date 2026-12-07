// The plinths of the causeway's heads (the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 3: then the
// plinths and the edges of the steps). The layout has under each upright head a box it stands on. Each file
// holds courses of cut stone inside that box, the stone alone (sculpt_head.py --plinth and plinth.py on the
// bake branch); the scene sets it at the box's foot. Held here: the table against the layout and the config,
// each file against its record and the box, its height sheets, and where the set plinth's points stand in the
// world. Each guard is shown to fail on a broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, sources } from '../../../../tests/scenes/checks.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import { modelFaults, plinthFaults, plinthRingFaults, plinthsDue, pointCountFaults, sheetFaults, standingFaults, walkedGround, type HeadData, type ModelLimits, type PlinthRecord } from './checks.ts';
import { builtHeads, filesFaults, fullTier, headTable, plinth, plinthRecord, plinthSolids, sampleHeadKeys, sampleHeadSolid, tierNames } from './head.ts';

const BAKE = join(ROOT, 'pipeline', 'blender', UNIT, 'sample');
const keys = sampleHeadKeys(sources);
const TIERS = tierNames(sources);
const FULL = fullTier(sources);
const data = JSON.parse(readFileSync(join(BAKE, 'head.json'), 'utf8')) as HeadData & { materials: { stone: string; roots: string; plant: string }; heightSheet: { ending: string } };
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
  it("has the ring on every plinth as the data has it (take 32; the layout's note on the near left plinth: carved with ripple rings): eight rings or more that leave stone between them and stay on the front, and the record of every tier says how they were cut; told from a record that is silent, from one cut by other numbers, from rings too wide for their count, from a ring larger than the front, and from data that is no ring", () => {
    const [ring, groove, kept] = [numberOf<number[]>('plinthRing'), numberOf<number[]>('plinthRingGrooveM'), numberOf<number[]>('plinthRingKept')];
    expect(plinthRingFaults(fresh(), ring, groove, kept)).toEqual([]);
    // the take's own number: S04 has eight or nine fine even rings under the near left head, where four broad ones stood
    expect(ring[2]).toBeGreaterThanOrEqual(8);
    const first = names[0];
    const lightest = TIERS.find((t) => plinths[first].tiers[t].tier === t)!;
    const withRing = (change: (r: { at: number[]; grooveM: number[]; kept: number[] }) => void): ReturnType<typeof fresh> => {
      const c = fresh();
      const p = c[first].tiers[lightest].plinth!;
      const r = JSON.parse(JSON.stringify(p.ring)) as { at: number[]; grooveM: number[]; kept: number[] };
      change(r);
      c[first].tiers[lightest] = { ...c[first].tiers[lightest], plinth: { ...p, ring: r } };
      return c;
    };
    let c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], plinth: { ...c[first].tiers[lightest].plinth!, ring: undefined } };
    expect(has(plinthRingFaults(c, ring, groove, kept), /does not say how its ring was cut/)).toBe(true);
    expect(has(plinthRingFaults(withRing((r) => { r.at[2] -= 1; }), ring, groove, kept), /its ring is cut by/)).toBe(true);
    expect(has(plinthRingFaults(withRing((r) => { r.grooveM[1] += 0.001; }), ring, groove, kept), /wide and deep, the data has/)).toBe(true);
    expect(has(plinthRingFaults(withRing((r) => { r.kept[0] += 1; }), ring, groove, kept), /the ring's face was kept by/)).toBe(true);
    const least = Math.min(...names.map((n) => Math.min(plinths[n].tiers[lightest].plinth!.wide, plinths[n].tiers[lightest].plinth!.tall)));
    expect(has(plinthRingFaults(fresh(), ring, [(ring[1] * least) / ring[2], groove[1]], kept), /leave no stone between them/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), [ring[0], 1 - ring[0] + 0.01, ring[2]], groove, kept), /does not stay on a front/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), [ring[0], ring[1], 0], groove, kept), /is not a height between 0 and 1/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), ring, [groove[0], 0], kept), /is not a width and a depth over 0/)).toBe(true);
    expect(has(plinthRingFaults(fresh(), ring, groove, [0.5, kept[1]]), /is not a factor of 1 or more/)).toBe(true);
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
