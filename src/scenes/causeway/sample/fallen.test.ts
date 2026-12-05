// The fallen heads of the causeway (the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2: every head of the
// causeway gets a first built form from the sample head). The layout has them as things of the sample head's
// kind, turned, their boxes longer than tall. Each file holds the stone of a variant of the sample head, alone
// and upright (sculpt_head.py --lying on the bake branch); the scene lays it on its side inside its box. Held
// here: the table against the layout and the config, each file against its record and the head's own measures,
// its height sheets, and where the laid head's points stand in the world. Each guard is shown to fail on a
// broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, sources } from '../../../../tests/scenes/checks.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import { fallenFaults, lyingFaults, modelFaults, pointCountFaults, sheetFaults, walkedGround, type FallenRecord, type HeadData, type ModelLimits } from './checks.ts';
import { builtHeads, fallenHead, fallenHeadRecord, fallenHeadSolids, filesFaults, fullTier, headTable, sampleHeadKeys, sampleHeadSolid, tierNames, turnedBy } from './head.ts';

const BAKE = join(ROOT, 'pipeline', 'blender', UNIT, 'sample');
const keys = sampleHeadKeys(sources);
const TIERS = tierNames(sources);
const FULL = fullTier(sources);
const data = JSON.parse(readFileSync(join(BAKE, 'head.json'), 'utf8')) as HeadData & { materials: { stone: string; roots: string; plant: string }; heightSheet: { ending: string } };
const numberOf = <T = number>(name: string): T => data.numbers[name].v as T;
const heightOf = (name: string): number => (data.measured[name] as { v: number }).v;
const area = areaOf(sources, UNIT);
const fallen = (headTable.fallen ?? {}) as unknown as Record<string, { tiers: Record<string, FallenRecord> }>;
const names = Object.keys(fallen);
const faultsOfTable = (table = fallen): string[] => fallenFaults(table, area.solids, keys, TIERS, FULL);
const fresh = (): typeof fallen => JSON.parse(JSON.stringify(fallen)) as typeof fallen;
const has = (faults: string[], pattern: RegExp): boolean => faults.some((f) => pattern.test(f));
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const last = (file: string): string => file.slice(file.lastIndexOf('/') + 1);
const bytesOf = (file: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, file)));
/** Each file a fallen head draws, once, with the head's name. */
const made = names.flatMap((name) => [...new Map(TIERS.map((t) => [fallen[name].tiers[t].file, fallen[name].tiers[t]])).values()].map((record) => ({ name, record })));
/** The head's own box, upright as its file holds it: the long side of the layout's box is its height. */
const upright = (name: string) => {
  const solid = solidOf(area, name);
  const [long, tall, deep] = solid.size!;
  return { ...solid, size: [tall, long, deep] as [number, number, number], turn_y_deg: 0 };
};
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
});

describe('the fallen heads of the causeway: the table', () => {
  it('names every turned thing of the layout that is of the sample head\'s kind, and no other, each with a record a tier that says how the head lies', () => {
    expect(names.length).toBeGreaterThan(0);
    expect(faultsOfTable()).toEqual([]);
    const sample = sampleHeadSolid(sources);
    expect(fallenHeadSolids(sources).map((s) => s.name).sort()).toEqual(area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) !== 0).map((s) => s.name).sort());
  });

  it('is told from a table with a head left out, a thing that is no fallen head, a tier missing, a record of another head, a head of another height, too many triangles, and two heads that are copies', () => {
    const first = names[0];
    const lightest = TIERS.find((t) => fallen[first].tiers[t].tier === t)!;
    let c = fresh();
    delete c[first];
    expect(has(faultsOfTable(c), /has no built form in the table/)).toBe(true);
    c = fresh();
    c[sampleHeadSolid(sources).name] = c[first];
    expect(has(faultsOfTable(c), /is no turned thing/)).toBe(true);
    c = fresh();
    delete (c[first].tiers as Record<string, unknown>)[lightest];
    expect(has(faultsOfTable(c), /has no record for the tier/)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], layoutSolid: sampleHeadSolid(sources).name };
    expect(has(faultsOfTable(c), /was made for/)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], lying: { ...c[first].tiers[lightest].lying!, tall: c[first].tiers[lightest].lying!.tall + 0.1 } };
    expect(has(faultsOfTable(c), /is not the long side of its box/)).toBe(true);
    c = fresh();
    delete (c[first].tiers[lightest] as { lying?: unknown }).lying;
    expect(has(faultsOfTable(c), /does not say that the head lies/)).toBe(true);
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

describe('the fallen heads of the causeway: their files', () => {
  it('has each file as its record has it, in the agreed form, the stone alone, inside the head\'s own measures, its stone under the count of points; told from a copy of another length, from a lower box and from a head that should have roots', () => {
    expect(made.length).toBeGreaterThanOrEqual(names.length);
    for (const { name, record } of made) {
      const bytes = bytesOf(record.file);
      const box = upright(name);
      expect(modelFaults(bytes, sha(bytes), record, box, limits(true)), record.file).toEqual([]);
      expect(pointCountFaults(bytes, data.materials.stone, numberOf('stonePointsUnder')), record.file).toEqual([]);
      expect(has(modelFaults(bytes.slice(0, bytes.length - 4), sha(bytes), record, box, limits(true)), /bytes, its record/), record.file).toBe(true);
      const lower = { ...box, size: [box.size[0], box.size[1] - 0.3, box.size[2]] as [number, number, number] };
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
      const mine = TIERS.map((t) => last(fallen[name].tiers[t].file));
      const table = (): SheetTable => JSON.parse(JSON.stringify({ maps: headTable.maps, mapsByFile: headTable.mapsByFile, tiers: fallen[name].tiers })) as SheetTable;
      const faults = (t: SheetTable, reader = read): string[] => sheetFaults(t, TIERS, data.materials.stone, data.heightSheet.ending, (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb, reader, all.filter((f) => !mine.includes(f)));
      expect(faults(table()), name).toEqual([]);
      const c = table();
      delete (c.mapsByFile as Record<string, unknown>)[mine[0]];
      expect(has(faults(c), /names no height sheet for the stone/), name).toBe(true);
      expect(has(faults(table(), () => null), /does not lie at/), name).toBe(true);
    }
  });
});

describe('the fallen heads of the causeway: their places', () => {
  it('lays each on its side inside its own box of the layout, its crown away from the walker\'s way, under the unit\'s part id, with the file of every tier; told from a head moved, a head left upright and a head in another head\'s box', () => {
    const out = numberOf('fitToleranceM');
    const fill = numberOf('fillToleranceM');
    const way = area.path.reduce((sum, point) => sum + point.p[0], 0) / area.path.length;
    for (const name of names) {
      const solid = solidOf(area, name);
      const whole = fallenHead(sources, name);
      expect(filesFaults(whole, sources), name).toEqual([]);
      expect(whole.part, name).toBe(partOf(UNIT, name));
      expect(has(filesFaults({ ...whole, files: { ...whole.files, [TIERS[0]]: 'no such file' } }, sources), /not the file the table has/), name).toBe(true);
      for (const t of TIERS) {
        const record = fallenHeadRecord(sources, name, t);
        const thing = fallenHead(sources, name, t);
        const bytes = bytesOf(record.file);
        const faults = (of = thing, at = solid): string[] => lyingFaults(of, bytes, at, UNIT, record.file, data.materials.stone, out, fill);
        expect(faults(), `${name} ${t}`).toEqual([]);
        const p = thing.pose.p;
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [p[0] + 0.3, p[1], p[2]] } }), /stands out of the layout's box/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { p, q: [0, 0, 0, 1] } }), /does not lie/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { p, q: [thing.pose.q[0] * 2, thing.pose.q[1] * 2, thing.pose.q[2] * 2, thing.pose.q[3] * 2] } }), /would scale/), `${name} ${t}`).toBe(true);
        for (const other of names.filter((n) => n !== name)) expect(faults(thing, solidOf(area, other)).length, `${name} in the box of ${other}`).toBeGreaterThan(0);
        // the crown (the top of the file's own upright line) lies further from the middle of the walker's way than the foot, and the face looks flat
        const crown = turnedBy(thing.pose.q, [0, solid.size![0], 0]);
        expect(Math.abs(p[0] + crown[0] - way), `${name} ${t}`).toBeGreaterThan(Math.abs(p[0] - way));
        expect(Math.abs(turnedBy(thing.pose.q, [0, 0, 1])[1]), `${name} ${t}`).toBeLessThan(1e-9);
      }
    }
    expect(() => fallenHead(sources, 'no such head')).toThrow();
    expect(() => fallenHeadRecord(sources, names[0], 'no such tier')).toThrow(/is not a tier/);
  });

  it('hands in every fallen head once, after the upright heads, no two at one place', () => {
    const heads = builtHeads(sources);
    // the stone floors and walls of the table come last, after the fallen heads (./stone.test.ts)
    const after = Object.keys(headTable.stones ?? {}).length;
    expect(heads.slice(heads.length - after - names.length, heads.length - after).map((h) => h.part)).toEqual(names.map((name) => partOf(UNIT, name)));
    expect(new Set(heads.map((h) => h.part)).size).toBe(heads.length);
    expect(new Set(heads.map((h) => h.pose.p.join(' '))).size).toBe(heads.length);
  });
});
