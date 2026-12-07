// The fallen head of the unit before the causeway on the route (the lead's note n2940, Dec 5, 2026, 6:01 AM MT,
// point 6: its stand-in built from the causeway's fallen-head form). The layout has it in that unit's area as a
// thing of the sample head's kind, turned. Its files are a variant of the sample head by the same scripts, with
// the numbers of the data's `fallenBefore` in the place of the ones a side; they lie in the causeway's folder,
// whose bake makes them, and the table names them under `fallenBefore`. Held here: the table against the layout,
// the config and that unit's register of parts; each file against its record, its stone's name and its height
// sheet; and where the laid head's points stand in the world. Since the lead's note n3010 (Dec 5, 2026, point 3)
// the head is lifted and rests on a mound of silt and broken stone laid on the bed under it: held here too, the
// stone on the mound and the mound on the bed. Each guard is shown to fail on a broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, sources } from '../../../../tests/scenes/checks.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import { carveOwnFaults, lyingFaults, modelFaults, mossOf, moundFaults, readGlb, type MoundLimits, pointCountFaults, posedAgainst, posedReach, sheetFaults, walkedGround, type FallenRecord, type HeadData, type LyingLimits, type ModelLimits } from './checks.ts';
import { bedTopUnder, builtBefore, builtHeads, fallenBeforeHead, fallenBeforeMound, fallenBeforeMoundRecord, fallenBeforeRecord, fallenBeforeSolids, fallenPose, filesFaults, headTable, sampleHeadSolid, tierNames, unitBefore } from './head.ts';

const BEFORE = unitBefore(sources);
const TIERS = tierNames(sources);
const data = JSON.parse(readFileSync(join(ROOT, 'pipeline', 'blender', UNIT, 'sample', 'head.json'), 'utf8')) as HeadData & { materials: { stone: string; fallenStone: string; roots: string; plant: string; moundSilt: string }; heightSheet: { ending: string } };
const STONE = data.materials.fallenStone;
const numberOf = <T = number>(name: string): T => data.numbers[name].v as T;
const heightOf = (name: string): number => (data.measured[name] as { v: number }).v;
const OWN = numberOf<Record<string, unknown>>('fallenBefore');
const MOUND = numberOf<{ highM: number; outOfBoxM: number; flatShare: number; sunkM: number; edgeVary: number; stones: number; ending: string }>('fallenBeforeMound');
const area = areaOf(sources, BEFORE);
const table = (headTable.fallenBefore ?? {}) as unknown as Record<string, { tiers: Record<string, FallenRecord> }>;
const names = Object.keys(table);
const build = (sources.config.units as unknown as Record<string, { build: { noFloor?: string[]; kinds: { floors: string[]; waters: string[] } } }>)[BEFORE].build;
const hosted = (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb;
const body = (sources.config.walk as { bodyWidthM: number }).bodyWidthM;
const WAY = area.path.reduce((sum, point) => sum + point.p[0], 0) / area.path.length;
const has = (faults: string[], pattern: RegExp): boolean => faults.some((f) => pattern.test(f));
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const last = (file: string): string => file.slice(file.lastIndexOf('/') + 1);
const bytesOf = (file: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, file)));
const read = (file: string): { bytes: Uint8Array; sha256: string } | null => {
  if (!existsSync(join(ROOT, file))) return null;
  const b = bytesOf(file);
  return { bytes: b, sha256: sha(b) };
};
/** The head's own box, upright as its file holds it, as its record has it. */
const upright = (name: string) => {
  const l = table[name].tiers[TIERS[0]].lying!;
  return { ...solidOf(area, name), size: [l.wide, l.tall, l.deep] as [number, number, number], turn_y_deg: 0 };
};
const limits = (): ModelLimits => ({
  hostedFileMaxMb: hosted,
  fitToleranceM: numberOf('fitToleranceM'),
  fillToleranceM: numberOf('fillToleranceM'),
  rootsReachM: numberOf<number[]>('rootsReachM'),
  walked: walkedGround(area, body),
  materials: { stone: STONE, roots: data.materials.roots, plant: data.materials.plant },
  plantFootM: numberOf<[number, number]>('fernFootReachM'),
  plantLeanMost: numberOf('fernLeanMost'),
  noseBetween: [heightOf('noseBaseZ'), heightOf('browEdgeZ')],
  noAreaM: numberOf('meshNoAreaM'),
  stoneAlone: true,
  noPlant: true,
});

describe('the fallen head of the unit before the causeway: the table', () => {
  it('names every turned thing of the sample head\'s kind in that unit\'s area, and no other, each a part of that unit\'s register, with a record a tier that says how large the head is; told from another share and from a name the layout does not have there', () => {
    const kind = sampleHeadSolid(sources).kind;
    const turned = area.solids.filter((s) => s.kind === kind && (s.turn_y_deg ?? 0) !== 0).map((s) => s.name);
    expect(turned.length).toBeGreaterThan(0);
    expect(names).toEqual(turned);
    expect(fallenBeforeSolids(sources).map((s) => s.name)).toEqual(turned);
    const register = JSON.parse(readFileSync(join(ROOT, 'src', 'scenes', BEFORE, 'parts.json'), 'utf8')) as { unit: string; parts: { id: string }[] };
    expect(register.unit).toBe(BEFORE);
    const standing = sampleHeadSolid(sources).size!;
    const share = OWN.fallenSizeShare as number;
    for (const name of names) {
      expect(register.parts.map((p) => p.id), name).toContain(partOf(BEFORE, name));
      for (const t of TIERS) {
        const r = fallenBeforeRecord(sources, name, t);
        expect(r.layoutSolid, `${name} ${t}`).toBe(name);
        const sizeFaults = (by: number): number => [[r.lying!.wide, standing[0]], [r.lying!.tall, standing[1]], [r.lying!.deep, standing[2]]].filter(([is, of]) => Math.abs(is - of * by) > 1e-3).length;
        expect(sizeFaults(share), `${name} ${t}`).toBe(0);
        expect(sizeFaults(share + 0.05), `${name} ${t}`).toBeGreaterThan(0);
        // as long as the layout's box, to a tenth of it: the head is the thing the layout has there
        expect(Math.abs(r.lying!.tall - solidOf(area, name).size![0]), `${name} ${t}`).toBeLessThan(solidOf(area, name).size![0] / 10);
      }
    }
    expect(() => fallenBeforeHead(sources, 'no such head')).toThrow();
    expect(() => fallenBeforeRecord(sources, names[0], 'no such tier')).toThrow(/is not a tier/);
    // no thing of the causeway's own area is among them, and none of them is among the causeway's
    const own = areaOf(sources, UNIT).solids.map((s) => s.name);
    for (const name of names) expect(own, name).not.toContain(name);
    for (const thing of builtHeads(sources)) expect(thing.unit).toBe(UNIT);
    for (const thing of builtBefore(sources)) expect(thing.unit).toBe(BEFORE);
  });
});

describe('the fallen head of the unit before the causeway: its files', () => {
  it('has each file as its record has it, in the agreed form, the stone alone under the count of points, wearing the look\'s row for a fallen head, its height sheet beside it; told from a cut file, from a lower box, from the standing heads\' stone and from a table without the sheet\'s row', () => {
    type SheetTable = Parameters<typeof sheetFaults>[0];
    const all = Object.keys(headTable.mapsByFile ?? {});
    for (const name of names) {
      const mine = TIERS.map((t) => last(table[name].tiers[t].file));
      for (const record of new Map(TIERS.map((t) => [table[name].tiers[t].file, table[name].tiers[t]])).values()) {
        const bytes = bytesOf(record.file);
        const box = upright(name);
        expect(modelFaults(bytes, sha(bytes), record, box, limits()), record.file).toEqual([]);
        expect(pointCountFaults(bytes, STONE, numberOf('stonePointsUnder')), record.file).toEqual([]);
        expect(record.meshes.map((m) => m.material), record.file).toEqual([STONE]);
        expect(has(modelFaults(bytes.slice(0, bytes.length - 4), sha(bytes), record, box, limits()), /bytes, its record/), record.file).toBe(true);
        const lower = { ...box, size: [box.size[0], box.size[1] - 0.3, box.size[2]] as [number, number, number] };
        expect(modelFaults(bytes, sha(bytes), record, lower, limits()).length, record.file).toBeGreaterThan(0);
        const standing: ModelLimits = { ...limits(), materials: { ...limits().materials, stone: data.materials.stone } };
        expect(modelFaults(bytes, sha(bytes), record, box, standing).length, record.file).toBeGreaterThan(0);
        // the face carries some moss and is not grown over: the point colours are there for the look's row to read
        const moss = mossOf(bytes, STONE, numberOf('fallenCoverFaceDeg'));
        expect(moss.face, record.file).toBeGreaterThan(0);
        expect(moss.face, record.file).toBeLessThan(0.5);
      }
      const sheets = (): SheetTable => JSON.parse(JSON.stringify({ maps: headTable.maps, mapsByFile: headTable.mapsByFile, tiers: table[name].tiers })) as SheetTable;
      const faults = (t: SheetTable, stone = STONE, reader = read): string[] => sheetFaults(t, TIERS, stone, data.heightSheet.ending, hosted, reader, all.filter((f) => !mine.includes(f)));
      expect(faults(sheets()), name).toEqual([]);
      const c = sheets();
      delete (c.mapsByFile as Record<string, unknown>)[mine[0]];
      expect(has(faults(c), /names no height sheet for the stone/), name).toBe(true);
      expect(has(faults(sheets(), data.materials.stone), /names no height sheet for the stone/), name).toBe(true);
      expect(has(faults(sheets(), STONE, () => null), /does not lie at/), name).toBe(true);
    }
  });

  it('gives each head the numbers of its own that the data\'s fallenBefore names for its side in the place of this unit\'s (fallenCarveEach), and no other: the record of every tier names exactly them (carveOwn), each a number the data has by that name; told from a record that names none, from one that names one more, and from data that gives the head none', () => {
    // a head of the unit before lies on a mound of its own height: what this unit's fallen heads take of their own may lift it off (take 6 of this head), so the data names its own
    const each = (OWN.fallenCarveEach ?? numberOf('fallenCarveEach')) as Record<string, unknown>[];
    const ownOf = (name: string): string[] => Object.keys(each[solidOf(area, name).centre[0] < WAY ? 0 : 1]);
    const faultsOf = (of = table): string[] => carveOwnFaults(of, ownOf);
    expect(faultsOf()).toEqual([]);
    const bearing = names.filter((name) => ownOf(name).length > 0);
    expect(bearing.length).toBeGreaterThan(0);
    // variants.py lays each over the number of the same name: a name the data does not have would be laid nowhere
    for (const name of bearing) for (const key of ownOf(name)) expect(data.numbers[key], `${name}: ${key}`).toBeDefined();
    let c = structuredClone(table);
    delete c[bearing[0]].tiers[TIERS[0]].variant!.carveOwn;
    expect(has(faultsOf(c), /names no numbers of the head's own/)).toBe(true);
    c = structuredClone(table);
    c[bearing[0]].tiers[TIERS[0]].variant!.carveOwn = [...ownOf(bearing[0]), `${ownOf(bearing[0])[0]} and one more`];
    expect(has(faultsOf(c), /of the head's own, the data "/)).toBe(true);
    expect(has(carveOwnFaults(table, () => []), /gives this head none/)).toBe(true);
  });
});

describe('the fallen head of the unit before the causeway: its place', () => {
  it('lays each over its own box in that unit\'s area by the data\'s fallenBefore, resting on its mound over the bed, half out of the water, clear of the walker\'s path, in no other thing\'s box and no further out of its own than half the walker\'s body, under that unit\'s part id with the file of every tier; told from a head moved, a head left upright, a head lifted off the bed, a head on the walker\'s way and a head slid out of its box', () => {
    const kinds = build.kinds;
    const noFloor = build.noFloor ?? [];
    const top = (s: { centre: readonly number[]; size?: readonly number[] }): number => s.centre[1] + (s.size?.[1] ?? 0) / 2;
    const water = Math.min(...area.solids.filter((s) => kinds.waters.includes(s.kind)).map(top));
    const bedUnder = (c: readonly number[]): number => Math.max(...area.solids.filter((s) => kinds.floors.includes(s.kind) && top(s) < water && s.size !== undefined && Math.abs(c[0] - s.centre[0]) <= s.size[0] / 2 && Math.abs(c[2] - s.centre[2]) <= s.size[2] / 2).map(top));
    const path = area.path.map((point) => point.p);
    for (const name of names) {
      const solid = solidOf(area, name);
      const whole = fallenBeforeHead(sources, name);
      const pose = fallenPose(solid.centre[0] < WAY ? -1 : 1, OWN);
      // the head rests on its mound (the lead's note n3010, point 3): the bed it is held to is the mound's top, by the data's own height of the mound
      const moundTop = bedUnder(solid.centre) + MOUND.highM;
      expect(bedTopUnder(sources, BEFORE, solid.centre), name).toBe(bedUnder(solid.centre));
      const lim: LyingLimits = { ...pose, tallM: fallenBeforeRecord(sources, name).lying!.tall, bedTop: moundTop, water, restM: numberOf('fallenRestM'), underM: water - moundTop, path, clearM: numberOf('fallenClearM') };
      expect(filesFaults(whole, sources), name).toEqual([]);
      expect(whole.part, name).toBe(partOf(BEFORE, name));
      expect(whole.unit, name).toBe(BEFORE);
      expect(has(filesFaults({ ...whole, files: { ...whole.files, [TIERS[0]]: 'no such file' } }, sources), /not the file the table has/), name).toBe(true);
      const rest = area.solids.filter((s) => s.name !== name && !kinds.waters.includes(s.kind) && !noFloor.includes(s.name) && top(s) > bedUnder(solid.centre));
      for (const t of TIERS) {
        const record = fallenBeforeRecord(sources, name, t);
        const thing = fallenBeforeHead(sources, name, t);
        const bytes = bytesOf(record.file);
        const faults = (of = thing, at = solid, limits = lim): string[] => lyingFaults(of, bytes, at, BEFORE, record.file, STONE, limits);
        expect(faults(), `${name} ${t}`).toEqual([]);
        const p = thing.pose.p;
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [p[0] + 0.3, p[1], p[2]] } }), /does not stand over the middle of the layout's box/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { p, q: [0, 0, 0, 1] } }), /does not lie as the data has it/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [p[0], p[1] + 0.5, p[2]] } }), /does not rest on the bed/), `${name} ${t}`).toBe(true);
        // as take 2 had it, on the bed itself, the head would lie under its mound's top
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [p[0], p[1] - MOUND.highM, p[2]] } }), /does not rest on the bed/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [WAY, p[1], path[path.length - 1][2]] } }), /of the line of the walker's path/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, unit: UNIT }), /is not a part of the unit/), `${name} ${t}`).toBe(true);
        // the walker wades about this head: its box is what stops him, so the stone stands out of the box's plan by less than half his body, and meets no other thing's box
        const against = posedAgainst(thing, bytes, [STONE], solid, rest);
        expect(against.meets, `${name} ${t}`).toEqual([]);
        expect(Math.max(against.outM[0], against.outM[2]), `${name} ${t}`).toBeLessThan(body / 2);
        const slid = posedAgainst({ ...thing, pose: { ...thing.pose, p: [p[0] + body, p[1], p[2]] } }, bytes, [STONE], solid, rest);
        expect(Math.max(slid.outM[0], slid.outM[2]), `${name} ${t}`).toBeGreaterThan(body / 2);
        expect(posedReach(thing, bytes, [STONE], path).fromPathM, `${name} ${t}`).toBeGreaterThan(body / 2);
      }
    }
  });
});

describe('the fallen head of the unit before the causeway: the mound it rests on', () => {
  it('has a mound of silt and broken stone for each head and no other, its one file as its record has it, a piece of the head\'s own part set flat on the bed under the head\'s box, as high as the data has it, whole under the water, in the box\'s plan to less than half the walker\'s body, in no other thing\'s box, the head\'s stone resting on its flat top at every tier; told from a cut file, a mound lifted off the bed, a mound sunk, a mound slid out of the box, a mound tipped, a head lifted off it, a head beside its flat top, and a lower mound', () => {
    const kinds = build.kinds;
    const noFloor = build.noFloor ?? [];
    const top = (s: { centre: readonly number[]; size?: readonly number[] }): number => s.centre[1] + (s.size?.[1] ?? 0) / 2;
    const water = Math.min(...area.solids.filter((s) => kinds.waters.includes(s.kind)).map(top));
    const mounds = (headTable.fallenBeforeMounds ?? {}) as Record<string, unknown>;
    expect(Object.keys(mounds)).toEqual(names);
    expect(() => fallenBeforeMoundRecord('no such head')).toThrow(/no record of the mound/);
    const drawn = builtBefore(sources);
    expect(drawn.length).toBe(2 * names.length);
    expect(new Set(drawn.map((thing) => `${thing.part}|${thing.piece ?? ''}`)).size).toBe(drawn.length);
    for (const name of names) {
      const solid = solidOf(area, name);
      const record = fallenBeforeMoundRecord(name);
      const mound = fallenBeforeMound(sources, name);
      const bytes = bytesOf(record.file);
      const bed = bedTopUnder(sources, BEFORE, solid.centre);
      expect(record.layoutSolid, name).toBe(name);
      expect(record.file.endsWith(`.${MOUND.ending}`), name).toBe(true);
      expect(bytes.length, name).toBe(record.bytes);
      expect(sha(bytes), name).toBe(record.sha256);
      expect(sha(bytes.slice(0, bytes.length - 4)), name).not.toBe(record.sha256);
      expect(bytes.length / (1024 * 1024), name).toBeLessThan(hosted);
      expect(record.mound.highM, name).toBe(MOUND.highM);
      expect(record.mound.stones, name).toBe(MOUND.stones);
      const glb = readGlb(bytes);
      expect((glb.json.meshes ?? []).map((mesh, i) => ({ material: glb.json.materials?.[mesh.primitives[0].material ?? -1]?.name, points: glb.json.accessors?.[mesh.primitives[0].attributes.POSITION]?.count, triangles: (glb.json.accessors?.[mesh.primitives[0].indices ?? -1]?.count ?? 0) / 3, i })).map(({ i: _i, ...rest }) => rest), name).toEqual(record.meshes);
      expect(mound.part, name).toBe(partOf(BEFORE, name));
      expect(mound.pose.p, name).toEqual([solid.centre[0], bed, solid.centre[2]]);
      const lim: MoundLimits = { bedTop: bed, water, highM: MOUND.highM, sunkM: MOUND.sunkM, outOfBoxM: MOUND.outOfBoxM, halfBodyM: body / 2, flatShare: MOUND.flatShare, edgeVary: MOUND.edgeVary, restM: numberOf('fallenRestM'), materials: [data.materials.moundSilt, STONE] };
      const rest = area.solids.filter((s) => s.name !== name && !kinds.waters.includes(s.kind) && !noFloor.includes(s.name) && top(s) > bed);
      expect(posedAgainst(mound, bytes, lim.materials, solid, rest).meets, name).toEqual([]);
      expect(posedReach(mound, bytes, lim.materials, area.path.map((point) => point.p)).fromPathM, name).toBeGreaterThan(numberOf('fallenClearM'));
      for (const t of TIERS) {
        const head = { thing: fallenBeforeHead(sources, name, t), bytes: bytesOf(fallenBeforeRecord(sources, name, t).file), stone: STONE };
        const faults = (of = mound, limits = lim, on = head): string[] => moundFaults(of, bytes, solid, BEFORE, record.file, on, limits);
        expect(faults(), `${name} ${t}`).toEqual([]);
        const p = mound.pose.p;
        const moved = (by: readonly number[]) => ({ ...mound, pose: { ...mound.pose, p: [p[0] + by[0], p[1] + by[1], p[2] + by[2]] as [number, number, number] } });
        expect(has(faults(moved([0, 0.3, 0])), /does not rest on the bed/), `${name} ${t}`).toBe(true);
        expect(has(faults(moved([0, -0.3, 0])), /does not rest on the bed/), `${name} ${t}`).toBe(true);
        expect(has(faults(moved([body, 0, 0])), /out of the plan of the head's box/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...mound, pose: { p, q: [Math.sin(0.1), 0, 0, Math.cos(0.1)] } }), /does not lie flat/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...mound, piece: undefined }), /not a piece of the head's own part/), `${name} ${t}`).toBe(true);
        const hp = head.thing.pose.p;
        expect(has(faults(mound, lim, { ...head, thing: { ...head.thing, pose: { ...head.thing.pose, p: [hp[0], hp[1] + 0.2, hp[2]] } } }), /does not rest on the mound/), `${name} ${t}`).toBe(true);
        expect(has(faults(mound, lim, { ...head, thing: { ...head.thing, pose: { ...head.thing.pose, p: [hp[0] + 0.5, hp[1], hp[2] + 0.5] } } }), /does not lie over the mound's flat top/), `${name} ${t}`).toBe(true);
        expect(has(faults(mound, { ...lim, highM: MOUND.highM - 0.1 }), /does not stand the data's/), `${name} ${t}`).toBe(true);
        expect(has(faults(mound, { ...lim, materials: [STONE, STONE] }), /should hold the silt and the broken stone/), `${name} ${t}`).toBe(true);
      }
    }
  });
});
