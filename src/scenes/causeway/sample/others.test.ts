// The other heads of the causeway (the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2: every head gets a
// first built form from the sample head, "each with a break, lean and root run of its own, so that no two read
// as copies"). Each is a variant of the sample head, baked by the same script from a data file that
// pipeline/blender/causeway/sample/variants.py wrote, and stands where world/layout.json has its thing. Held
// here: the table against the layout and the config, each file against its record and its own box of the
// layout, each head's place, its height sheets, and what the drawing hands in. Each guard is shown to fail on a
// broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, sources } from '../../../../tests/scenes/checks.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import { bareFaults, discCarveFaults, discFaults, fringeBandFaults, fringeRowFaults, fringeUnderBandFaults, modelFaults, mossMostOf, otherMossFaults, otherRootsFaults, othersFaults, placeFaults, pointCountFaults, sheetFaults, stoneOutOfBox, walkedGround, type HeadData, type ModelLimits, type OtherRecord } from './checks.ts';
import { builtHeads, filesFaults, fullTier, headTable, otherHead, otherHeadRecord, otherHeadSolids, sampleHead, sampleHeadKeys, sampleHeadSolid, tierNames } from './head.ts';

const BAKE = join(ROOT, 'pipeline', 'blender', UNIT, 'sample');
const keys = sampleHeadKeys(sources);
const TIERS = tierNames(sources);
const FULL = fullTier(sources);
const data = JSON.parse(readFileSync(join(BAKE, 'head.json'), 'utf8')) as HeadData & { materials: { stone: string; roots: string; plant: string }; heightSheet: { ending: string } };
const numberOf = <T = number>(name: string): T => data.numbers[name].v as T;
const heightOf = (name: string): number => (data.measured[name] as { v: number }).v;
const area = areaOf(sources, UNIT);
const others = (headTable.others ?? {}) as unknown as Record<string, { tiers: Record<string, OtherRecord> }>;
const names = Object.keys(others);
const ranges = { lean: numberOf<[number, number]>('variantLeanDeg'), chips: numberOf<[number, number]>('variantChips'), bandBreakAt: numberOf<[number, number]>('variantBandBreakAt'), seedMost: numberOf('variantSeedMost') };
const faultsOfTable = (table = others): string[] => othersFaults(table, area.solids, keys, TIERS, FULL, ranges);
const fresh = (): typeof others => JSON.parse(JSON.stringify(others)) as typeof others;
const has = (faults: string[], pattern: RegExp): boolean => faults.some((f) => pattern.test(f));
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const last = (file: string): string => file.slice(file.lastIndexOf('/') + 1);
/** Each file an other head draws, once, with the head's name. */
const made = names.flatMap((name) => [...new Map(TIERS.map((t) => [others[name].tiers[t].file, others[name].tiers[t]])).values()].map((record) => ({ name, record })));
/** The thing of the layout a head stands on: its top meets the head's foot and the head's middle lies over it. */
const standsOn = (head: { name: string; centre: number[]; size?: number[] }): { name: string; centre: number[]; size?: number[] } => {
  const foot = head.centre[1] - head.size![1] / 2;
  const off = (s: { centre: number[] }): number => Math.hypot(s.centre[0] - head.centre[0], s.centre[2] - head.centre[2]);
  // of the things whose top meets its foot (a sheet of water may lie at that height too), the one whose middle is nearest
  const found = area.solids.filter((s) => s.name !== head.name && s.size !== undefined && Math.abs(s.centre[1] + s.size[1] / 2 - foot) < numberOf<number>('fitToleranceM')
    && Math.abs(s.centre[0] - head.centre[0]) < s.size[0] / 2 && Math.abs(s.centre[2] - head.centre[2]) < s.size[2] / 2).sort((a, b) => off(a) - off(b));
  if (found.length === 0) throw new Error(`"${head.name}" stands on nothing of the layout.`);
  return found[0];
};
/** The numbers the head that bears the disc and the fringe has in the place of the sample head's (head.json, variantDiscCarve). */
const discCarve = numberOf<Record<string, unknown>>('variantDiscCarve');
/**
 * How far the disc of a head whose record names numbers of its own may pass the layout's box, from the data alone:
 * from the band's lower edge up (the rods hang from there), sideways by what the disc is wider than the box (front
 * to back with its middle's shift), above by what its top stands over the box. Nothing for any other head.
 */
const discOverOf = (record: OtherRecord): ModelLimits['discOver'] => {
  const disc = record.variant?.carve?.includes('flatDisc') ? (discCarve.flatDisc as number[]) : undefined;
  if (disc === undefined || disc.length < 10) return undefined;
  const size = solidOf(area, record.layoutSolid).size!;
  return {
    fromM: heightOf('bandBottomZ') * size[1],
    sideM: [((disc[2] - 1) * size[0]) / 2, ((disc[3] - 1 + Math.abs(disc[4])) * size[2]) / 2],
    overM: (disc[9] - 1) * size[1],
  };
};
/** The limits of a model's file for a head that leans: its top may stand out of the layout's box by its lean over its height. */
const limitsOf = (record: OtherRecord): ModelLimits => {
  const tall = solidOf(area, record.layoutSolid).size![1];
  const out = Math.tan((record.variant!.lean[0] * Math.PI) / 180) * tall;
  // The roots run down over what the head stands on and dive under its foot: a head on a taller thing may reach
  // further below its own foot by what that thing is taller than the sample head's (both read from the layout).
  const [side, below, over] = numberOf<number[]>('rootsReachM');
  const deeper = standsOn(solidOf(area, record.layoutSolid)).size![1] - standsOn(sampleHeadSolid(sources)).size![1];
  return {
    hostedFileMaxMb: (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb,
    fitToleranceM: numberOf('fitToleranceM') + out,
    fillToleranceM: numberOf('fillToleranceM') + out,
    rootsReachM: [side, below + Math.max(0, deeper), over],
    walked: walkedGround(area, (sources.config.walk as { bodyWidthM: number }).bodyWidthM),
    materials: { stone: data.materials.stone, roots: data.materials.roots, plant: data.materials.plant },
    plantFootM: numberOf<[number, number]>('fernFootReachM'),
    plantLeanMost: numberOf('fernLeanMost'),
    noseBetween: [heightOf('noseBaseZ'), heightOf('browEdgeZ')],
    noAreaM: numberOf('meshNoAreaM'),
    discOver: discOverOf(record),
    stoneAlone: record.variant?.bare === true, // a head the data leaves bare: its file holds the stone alone
  };
};

describe('the other heads of the causeway: the table', () => {
  it('names every unturned thing of the layout that is of the sample head\'s kind, and no other, each with a record a tier and draws of its own', () => {
    expect(names.length).toBeGreaterThan(0);
    expect(faultsOfTable()).toEqual([]);
    const sample = sampleHeadSolid(sources);
    expect(otherHeadSolids(sources).map((s) => s.name).sort()).toEqual(area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name).sort());
  });

  it('is told from a table with a head left out, a thing that is no such head, a tier missing, a heavier file at a lighter tier, a record of another head, and two heads that are copies', () => {
    const [first, second] = names;
    let c = fresh();
    delete c[first];
    expect(has(faultsOfTable(c), /has no built form in the table/)).toBe(true);
    c = fresh();
    c[keys.solid] = c[first];
    expect(has(faultsOfTable(c), /or is the sample head/)).toBe(true);
    c = fresh();
    c[area.solids.find((s) => s.kind !== sampleHeadSolid(sources).kind)!.name] = c[first];
    expect(has(faultsOfTable(c), /is no unturned thing of the sample head's kind/)).toBe(true);
    c = fresh();
    delete (c[first].tiers as Record<string, unknown>)[TIERS[0]];
    expect(has(faultsOfTable(c), /has no record for the tier/)).toBe(true);
    c = fresh();
    const lightest = TIERS.find((t) => keys.triangles[t] === Math.min(...Object.values(keys.triangles)))!;
    c[first].tiers[lightest] = c[first].tiers[FULL].tier === lightest ? { ...c[first].tiers[FULL], tier: FULL } : c[first].tiers[FULL];
    expect(has(faultsOfTable(c), /is of the heavier tier/)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], layoutSolid: second };
    expect(has(faultsOfTable(c), /was made for/)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], meshes: c[first].tiers[lightest].meshes.map((m) => ({ ...m, triangles: m.triangles * 3 })) };
    expect(has(faultsOfTable(c), /triangles, over the config's/)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[second].tiers[lightest], layoutSolid: first, variant: { ...c[second].tiers[lightest].variant!, head: first } };
    const copies = faultsOfTable(c);
    for (const what of [/the same file/, /the same sha256/, /the same added seed/, /the same lean/]) expect(has(copies, what), String(what)).toBe(true);
    c = fresh();
    c[first].tiers[lightest] = { ...c[first].tiers[lightest], variant: { ...c[first].tiers[lightest].variant!, lean: [ranges.lean[1] + 1, 0], chipCount: ranges.chips[1] + 1, head: second } };
    const out = faultsOfTable(c);
    for (const what of [/leans .* outside/, /spalls, outside/, /are those of/]) expect(has(out, what), String(what)).toBe(true);
    c = fresh();
    delete (c[first].tiers[lightest] as { variant?: unknown }).variant;
    expect(has(faultsOfTable(c), /does not say what was drawn/)).toBe(true);
  });
});

describe('the other heads of the causeway: their files', () => {
  it('has each file as its record has it, in the agreed form, inside its own box of the layout by no more than its lean, its roots off the walked ground, its stone under the count of points; told from a copy of another length and from the box of another head', () => {
    expect(made.length).toBeGreaterThanOrEqual(names.length);
    for (const { name, record } of made) {
      const bytes = new Uint8Array(readFileSync(join(ROOT, record.file)));
      const solid = solidOf(area, name);
      expect(modelFaults(bytes, sha(bytes), record, solid, limitsOf(record)), record.file).toEqual([]);
      expect(pointCountFaults(bytes, data.materials.stone, numberOf('stonePointsUnder')), record.file).toEqual([]);
      expect(has(modelFaults(bytes.slice(0, bytes.length - 4), sha(bytes), record, solid, limitsOf(record)), /bytes, its record/), record.file).toBe(true);
      // a box 0.3 m lower: the model stands out of it, lean or no lean
      const lower = { ...solid, size: [solid.size![0], solid.size![1] - 0.3, solid.size![2]] as [number, number, number] };
      expect(modelFaults(bytes, sha(bytes), record, lower, limitsOf(record)).length, record.file).toBeGreaterThan(0);
    }
  });

  it('has beside each file the height sheet of its stone, named by the table under the file\'s own name; told from a table without the row and from a sheet that is not there', () => {
    type SheetTable = Parameters<typeof sheetFaults>[0];
    const read = (file: string): { bytes: Uint8Array; sha256: string } | null => {
      if (!existsSync(join(ROOT, file))) return null;
      const b = new Uint8Array(readFileSync(join(ROOT, file)));
      return { bytes: b, sha256: sha(b) };
    };
    const all = [...Object.values(headTable.tiers).map((r) => last(r.file)), ...made.map((m) => last(m.record.file)), ...[...Object.values(headTable.plinths ?? {}), ...Object.values(headTable.fallen ?? {}), ...Object.values(headTable.fallenBefore ?? {}), ...Object.values(headTable.stones ?? {})].flatMap((o) => Object.values(o.tiers).map((r) => last(r.file)))];
    for (const name of names) {
      const mine = TIERS.map((t) => last(others[name].tiers[t].file));
      const table = (): SheetTable => JSON.parse(JSON.stringify({ maps: headTable.maps, mapsByFile: headTable.mapsByFile, tiers: others[name].tiers })) as SheetTable;
      const faults = (t: SheetTable, reader = read): string[] => sheetFaults(t, TIERS, data.materials.stone, data.heightSheet.ending, (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb, reader, all.filter((f) => !mine.includes(f)));
      expect(faults(table()), name).toEqual([]);
      const c = table();
      delete (c.mapsByFile as Record<string, unknown>)[mine[0]];
      expect(has(faults(c), /names no height sheet for the stone/), name).toBe(true);
      expect(has(faults(table(), () => null), /does not lie at/), name).toBe(true);
    }
  });
});

describe('the other heads of the causeway: the head left bare', () => {
  it('leaves bare the head the data leaves bare: its record says so, has every root of the data taken out and names the stone alone, and its file holds no other mesh; told from a record that does not say it, from one with a root left, from a rooted head that says it, from a bare head with a rooted head\'s meshes, and from the files of a bare and a rooted head handed in for each other', () => {
    // the lists that end in Each hold one number for each upright other head, in the order the layout has them
    const sample = sampleHeadSolid(sources);
    const order = area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    const each = numberOf<number[]>('variantBareEach');
    expect(each.length).toBe(order.length);
    const bareOf = (name: string): boolean => each[order.indexOf(name)] > 0;
    // the lists as every other head was drawn from them: the data's lists with what `variantRootLists` keeps laid back (the sample head's own lists have moved on since take 23)
    const keptOf: Record<string, number> = 'variantRootCount' in data.numbers ? numberOf<Record<string, number>>('variantRootCount') : {};
    const asDrawn = (list: string, whole = false): unknown[] => {
      const rows = [...numberOf<unknown[]>(list)];
      for (const [at, row] of Object.entries(numberOf<Record<string, Record<string, unknown>>>('variantRootLists')[list] ?? {})) rows[Number(at)] = row;
      // and cut to the count every other head draws from: what the sample head has gained at a list's end since is not theirs (`variantRootCount`, take 38)
      return whole ? rows : rows.slice(0, keptOf[list] ?? rows.length);
    };
    const countsOf = (whole = false): Record<'roots' | 'rootsNotHeldOff', number> => ({ roots: asDrawn('roots', whole).filter((row) => row !== null).length, rootsNotHeldOff: asDrawn('rootsNotHeldOff', whole).filter((row) => row !== null).length });
    const counts = countsOf();
    const faultsOf = (table = others, by = counts): string[] => bareFaults(table, bareOf, data.materials.stone, by);
    const bare = names.filter(bareOf);
    const rooted = names.filter((name) => !bareOf(name));
    expect(bare.length).toBeGreaterThan(0);
    expect(rooted.length).toBeGreaterThan(0);
    expect(counts.roots).toBeGreaterThan(0);
    expect(faultsOf()).toEqual([]);
    // a broken copy of the count: held against the sample head's whole lists, where those have gained entries that no other head draws, a bare head's record falls short
    if (Object.entries(keptOf).some(([list, kept]) => numberOf<unknown[]>(list).length > kept)) expect(has(faultsOf(others, countsOf(true)), /has every root taken out/)).toBe(true);
    let c = fresh();
    delete c[bare[0]].tiers[TIERS[0]].variant!.bare;
    expect(has(faultsOf(c), /its record does not say so/)).toBe(true);
    c = fresh();
    c[bare[0]].tiers[TIERS[0]].variant!.roots!.takenOut.pop();
    expect(has(faultsOf(c), /has every root taken out/)).toBe(true);
    c = fresh();
    c[rooted[0]].tiers[TIERS[0]].variant!.bare = true;
    expect(has(faultsOf(c), /the record says the head is bare/)).toBe(true);
    c = fresh();
    c[bare[0]].tiers[TIERS[0]].meshes = c[rooted[0]].tiers[TIERS[0]].meshes;
    expect(has(faultsOf(c), /its record names a mesh of/)).toBe(true);
    c = fresh();
    c[rooted[0]].tiers[TIERS[0]].meshes = c[bare[0]].tiers[TIERS[0]].meshes;
    expect(has(faultsOf(c), /the record names the stone alone/)).toBe(true);
    // the files themselves: a rooted head's file under a bare head's limits, and a bare head's under a rooted head's
    const fileOf = (name: string): { name: string; record: OtherRecord; bytes: Uint8Array } => {
      const m = made.find((x) => x.name === name)!;
      return { ...m, bytes: new Uint8Array(readFileSync(join(ROOT, m.record.file))) };
    };
    const b = fileOf(bare[0]);
    const r = fileOf(rooted[0]);
    expect(has(modelFaults(r.bytes, sha(r.bytes), r.record, solidOf(area, r.name), { ...limitsOf(r.record), stoneAlone: true }), /it holds the stone alone/)).toBe(true);
    expect(has(modelFaults(b.bytes, sha(b.bytes), b.record, solidOf(area, b.name), { ...limitsOf(b.record), stoneAlone: false }), /has no mesh of the material/)).toBe(true);
  });
});

describe('the other heads of the causeway: roots of each head\'s own thickness and shade', () => {
  it('lays the far left head\'s roots thinner and shades them from as far off the stone as the sample head\'s (take 27), every other upright head as it was baked: each record that says how thick its roots are or from how far off the stone they count as open says its own head\'s number of the data, and a rooted head with a reach of its own says it at every tier; told from a record with another thickness, from one that says the other heads\' reach, from one silent on its roots, from another head that says the far reach, and from data without a number for a head', () => {
    // the lists that end in Each hold one number for each upright other head, in the order the layout has them
    const sample = sampleHeadSolid(sources);
    const order = area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    const [thickEach, reachEach, reachOfOthers] = [numberOf<number[]>('variantRootThickEach'), numberOf<number[]>('variantRootHollowReachEach'), numberOf('variantRootHollowReachM')];
    expect(thickEach.length).toBe(order.length);
    expect(reachEach.length).toBe(order.length);
    expect([...names].sort()).toEqual([...order].sort());
    type Said = Parameters<typeof otherRootsFaults>[0];
    const table = (): Said => JSON.parse(JSON.stringify(others)) as Said;
    const faultsOf = (t: Said = table(), thick = thickEach, reach = reachEach): string[] => otherRootsFaults(t, (head) => thick[order.indexOf(head)], (head) => reach[order.indexOf(head)], reachOfOthers);
    expect(faultsOf()).toEqual([]);
    // the take's own numbers: one head at least is shaded from further off than the others' common reach, as far off as the sample head, and its roots are laid thinner than they were drawn
    const own = order.filter((name, at) => reachEach[at] !== reachOfOthers);
    const kept = order.filter((name, at) => reachEach[at] === reachOfOthers);
    expect(own.length).toBeGreaterThan(0);
    expect(kept.length).toBeGreaterThan(0);
    for (const name of own) {
      expect(reachEach[order.indexOf(name)]).toBe(numberOf('rootHollowReachM'));
      expect(thickEach[order.indexOf(name)]).toBeLessThan(1);
      for (const tier of TIERS) expect(table()[name].tiers[tier].roots?.hollowReachM).toBe(reachEach[order.indexOf(name)]);
    }
    let c = table();
    c[own[0]].tiers[TIERS[0]].variant!.rootThick = 1;
    expect(has(faultsOf(c), /its roots are thicker by 1,/)).toBe(true);
    c = table();
    c[own[0]].tiers[FULL].roots!.hollowReachM = reachOfOthers;
    expect(has(faultsOf(c), /count as open from/)).toBe(true);
    c = table();
    delete c[own[0]].tiers[TIERS[0]].roots;
    expect(has(faultsOf(c), /count as open from undefined m off the stone/)).toBe(true);
    c = table();
    c[kept[0]].tiers[TIERS[0]].roots = { lines: 1, ease: [], thickFrom: [], hollowReachM: reachEach[order.indexOf(own[0])] };
    expect(has(faultsOf(c), /count as open from/)).toBe(true);
    expect(has(faultsOf(table(), thickEach.slice(0, -1)), /the data has no thickness over 0/)).toBe(true);
    expect(has(faultsOf(table(), thickEach, reachEach.slice(0, -1)), /the data has no reach over 0/)).toBe(true);
  });

  it('lays the roots of the far left head\'s sides and back thicker, the roots of its face as they were (take 41), every other upright head as it was baked: a head whose number of the data is not 1 and that keeps roots says that number at every tier, and a head whose number is 1 says nothing of it; told from a record with another number, from one silent on it, from a head that says a number though the data has 1 for it, and from data short by a head', () => {
    const sample = sampleHeadSolid(sources);
    const order = area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    const [thickEach, reachEach, sideEach, reachOfOthers] = [numberOf<number[]>('variantRootThickEach'), numberOf<number[]>('variantRootHollowReachEach'), numberOf<number[]>('variantRootSideThickEach'), numberOf('variantRootHollowReachM')];
    expect(sideEach.length).toBe(order.length);
    type Said = Parameters<typeof otherRootsFaults>[0];
    const table = (): Said => JSON.parse(JSON.stringify(others)) as Said;
    const faultsOf = (t: Said = table(), side = sideEach): string[] => otherRootsFaults(t, (head) => thickEach[order.indexOf(head)], (head) => reachEach[order.indexOf(head)], reachOfOthers, (head) => side[order.indexOf(head)]);
    expect(faultsOf()).toEqual([]);
    // the take's own numbers: one head at least bears thicker roots at its sides and back and says so at every tier; one at least is as it was baked and silent
    const own = order.filter((name, at) => sideEach[at] !== 1);
    const kept = order.filter((name, at) => sideEach[at] === 1);
    expect(own.length).toBeGreaterThan(0);
    expect(kept.length).toBeGreaterThan(0);
    for (const name of own) {
      expect(sideEach[order.indexOf(name)]).toBeGreaterThan(1);
      for (const tier of TIERS) expect(table()[name].tiers[tier].variant?.rootSideThick).toBe(sideEach[order.indexOf(name)]);
    }
    for (const name of kept) for (const tier of TIERS) expect(table()[name].tiers[tier].variant?.rootSideThick).toBeUndefined();
    let c = table();
    c[own[0]].tiers[TIERS[0]].variant!.rootSideThick = 1;
    expect(has(faultsOf(c), /the roots of its sides and back are thicker by 1,/)).toBe(true);
    c = table();
    delete c[own[0]].tiers[FULL].variant!.rootSideThick;
    expect(has(faultsOf(c), /the roots of its sides and back are thicker by undefined,/)).toBe(true);
    c = table();
    c[kept[0]].tiers[TIERS[0]].variant!.rootSideThick = sideEach[order.indexOf(own[0])];
    expect(has(faultsOf(c), /the roots of its sides and back are thicker by/)).toBe(true);
    expect(has(faultsOf(table(), sideEach.slice(0, -1)), /the data has no thickness over 0 for the roots of this head's sides and back/)).toBe(true);
  });

  it('leaves the far heads a share of their moss alone, the near right head all of it (take 42; the far heads of the picture are grey stone nearly bare of green): a head whose share of the data is not 1 says that share at every tier and no point of its stone carries more moss than it, and a head whose share is 1 says nothing of it; told from a record with another share, from one silent on it, from a head that says a share though the data has 1 for it, from a file whose stone carries more moss than its share, and from data short by a head', () => {
    const sample = sampleHeadSolid(sources);
    const order = area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    const shareEach = numberOf<number[]>('variantMossShareEach');
    const tol = numberOf('toneRowTolerance'); // the data's own tolerance of a number read from a point's row
    expect(shareEach.length).toBe(order.length);
    type Said = Parameters<typeof otherMossFaults>[0];
    const table = (): Said => JSON.parse(JSON.stringify(others)) as Said;
    const mostOf = (file: string): number => mossMostOf(new Uint8Array(readFileSync(join(ROOT, file))), data.materials.stone);
    const faultsOf = (t: Said = table(), share = shareEach): string[] => otherMossFaults(t, (head) => share[order.indexOf(head)], mostOf, tol);
    expect(faultsOf()).toEqual([]);
    // the take's own numbers: one head at least keeps a share alone and says so at every tier; one at least keeps all its moss and is silent
    const own = order.filter((name, at) => shareEach[at] !== 1);
    const kept = order.filter((name, at) => shareEach[at] === 1);
    expect(own.length).toBeGreaterThan(0);
    expect(kept.length).toBeGreaterThan(0);
    for (const name of own) {
      expect(shareEach[order.indexOf(name)]).toBeGreaterThan(0);
      expect(shareEach[order.indexOf(name)]).toBeLessThan(1);
      for (const tier of TIERS) {
        expect(table()[name].tiers[tier].variant?.mossShare).toBe(shareEach[order.indexOf(name)]);
        expect(mostOf(table()[name].tiers[tier].file)).toBeLessThanOrEqual(shareEach[order.indexOf(name)] + tol);
      }
    }
    for (const name of kept) {
      for (const tier of TIERS) expect(table()[name].tiers[tier].variant?.mossShare).toBeUndefined();
      // a head that keeps all its moss carries more than the least share somewhere: the measure tells the two apart
      expect(mostOf(table()[name].tiers[FULL].file)).toBeGreaterThan(Math.max(...own.map((n) => shareEach[order.indexOf(n)])) + tol);
    }
    let c = table();
    c[own[0]].tiers[TIERS[0]].variant!.mossShare = 1;
    expect(has(faultsOf(c), /it keeps a share of 1 of its moss,/)).toBe(true);
    c = table();
    delete c[own[0]].tiers[FULL].variant!.mossShare;
    expect(has(faultsOf(c), /it keeps a share of undefined of its moss,/)).toBe(true);
    c = table();
    c[kept[0]].tiers[TIERS[0]].variant!.mossShare = shareEach[order.indexOf(own[0])];
    expect(has(faultsOf(c), /it keeps a share of/)).toBe(true);
    c = table();
    c[own[0]].tiers[FULL].file = c[kept[0]].tiers[FULL].file; // the file of a head that keeps all its moss in its place
    expect(has(faultsOf(c), /a point of its stone carries moss of/)).toBe(true);
    expect(has(faultsOf(table(), shareEach.slice(0, -1)), /the data has no share over 0 and up to 1/)).toBe(true);
    expect(has(faultsOf(table(), shareEach.map(() => 0)), /the data has no share over 0 and up to 1/)).toBe(true);
  });
});

describe('the other heads of the causeway: the flat disc', () => {
  const bearsDisc = (record: OtherRecord): boolean => (record.variant?.flatDisc ?? 0) > 0;
  const bytesOf = (record: OtherRecord): Uint8Array => new Uint8Array(readFileSync(join(ROOT, record.file)));
  const seen = numberOf<number[]>('discSeen');

  it('has a flat disc on the head whose record says so and a crown that closes on every other; told from the file of a head without under the record of the head with, and the other way about', () => {
    const withDisc = made.filter((m) => bearsDisc(m.record));
    const without = made.filter((m) => !bearsDisc(m.record));
    expect(new Set(withDisc.map((m) => m.name)).size).toBe(numberOf<number[]>('variantFlatDiscEach').filter((on) => on > 0).length);
    expect(withDisc.length).toBeGreaterThan(0);
    expect(without.length).toBeGreaterThan(0);
    for (const { name, record } of made) expect(discFaults(bytesOf(record), data.materials.stone, solidOf(area, name), bearsDisc(record), seen), record.file).toEqual([]);
    // broken copies: a head without a disc handed in as the head with one, and the head with one as a head without
    expect(has(discFaults(bytesOf(without[0].record), data.materials.stone, solidOf(area, without[0].name), true, seen), /no disc stands there/)).toBe(true);
    expect(has(discFaults(bytesOf(withDisc[0].record), data.materials.stone, solidOf(area, withDisc[0].name), false, seen), /said to bear no flat disc/)).toBe(true);
    expect(has(discFaults(bytesOf(withDisc[0].record), data.materials.stone, solidOf(area, withDisc[0].name), true, [seen[0], seen[1], 0]), /no point at the height/)).toBe(true);
  });

  it('gives the head that bears the disc numbers of its own, lets its disc and rods pass the layout\'s box by the data\'s reach alone and keeps them out of the walker\'s reach; told from a record without the names, from a plain head with them, from a narrower reach, from no reach and from the same stone moved within his arm', () => {
    const sample = sampleHeadSolid(sources);
    const order = area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    const bears = (name: string): boolean => numberOf<number[]>('variantFlatDiscEach')[order.indexOf(name)] > 0 || numberOf<number[]>('variantFringeEach')[order.indexOf(name)] > 0;
    const bearing = names.filter(bears);
    const plain = names.filter((name) => !bears(name));
    expect(bearing.length).toBeGreaterThan(0);
    expect(plain.length).toBeGreaterThan(0);
    expect(discCarveFaults(others, Object.keys(discCarve), bears)).toEqual([]);
    let c = fresh();
    delete c[bearing[0]].tiers[TIERS[0]].variant!.carve;
    expect(has(discCarveFaults(c, Object.keys(discCarve), bears), /names no numbers of its own/)).toBe(true);
    c = fresh();
    c[plain[0]].tiers[TIERS[0]].variant!.carve = Object.keys(discCarve);
    expect(has(discCarveFaults(c, Object.keys(discCarve), bears), /gives this head none/)).toBe(true);
    // the walker's eyes over every ground he walks, and his arm: no stone that passes the box comes within it
    const eye = (sources.config.walk as { eyeHeightM: number }).eyeHeightM;
    const arm = (sources.config.engine as unknown as { desktopHandFarM: number }).desktopHandFarM;
    const grounds = walkedGround(area, (sources.config.walk as { bodyWidthM: number }).bodyWidthM).map((box) => {
      const solid = solidOf(area, box.name);
      return { x: box.x, z: box.z, top: solid.centre[1] + solid.size![1] / 2 };
    });
    expect(grounds.length).toBeGreaterThan(0);
    /** The way from the nearest eye over a walked ground to the nearest of the points: its length and its three parts. */
    const nearest = (points: number[][]): { d: number; way: number[] } => {
      let best = { d: Infinity, way: [0, 0, 0] };
      for (const p of points) {
        for (const g of grounds) {
          const way = [p[0] - Math.min(Math.max(p[0], g.x[0]), g.x[1]), p[1] - (g.top + eye), p[2] - Math.min(Math.max(p[2], g.z[0]), g.z[1])];
          const d = Math.hypot(way[0], way[1], way[2]);
          if (d < best.d) best = { d, way };
        }
      }
      return best;
    };
    for (const { name, record } of made.filter((m) => bears(m.name))) {
      const limits = limitsOf(record);
      const disc = limits.discOver!;
      expect(disc, record.file).toBeDefined();
      const solid = solidOf(area, name);
      const out = stoneOutOfBox(bytesOf(record), data.materials.stone, solid, limits.fitToleranceM);
      expect(out.length, record.file).toBeGreaterThan(0); // the disc does stand over the box: this test guards something
      const { d, way } = nearest(out);
      expect(d, record.file).toBeGreaterThan(arm);
      // broken copies: the same stone moved toward the walker until half an arm is left, and a reach half as wide
      // and half as high (the same file then stands out of it), and no reach at all
      const share = 1 - arm / 2 / d;
      expect(nearest(out.map((p) => [p[0] - way[0] * share, p[1] - way[1] * share, p[2] - way[2] * share])).d, record.file).toBeLessThan(arm);
      const narrow = { ...limits, discOver: { ...disc, sideM: [disc.sideM[0] / 2, disc.sideM[1] / 2] as [number, number], overM: disc.overM / 2 } };
      expect(has(modelFaults(bytesOf(record), sha(bytesOf(record)), record, solid, narrow), /stand out of the reach the data gives the disc/), record.file).toBe(true);
      expect(has(modelFaults(bytesOf(record), sha(bytesOf(record)), record, solid, { ...limits, discOver: undefined }), /stands out of the layout's box/), record.file).toBe(true);
    }
  });

  it('keeps the fringe of an upright head that bears one: its record says the data\'s rods, a band\'s break of the data\'s share at most and the data\'s few bites; told from a record with the whole break, from one without its count of bites and from a head without a fringe that says one', () => {
    // the lists that end in Each hold one number for each upright other head, in the order the layout has them
    const sample = sampleHeadSolid(sources);
    const order = area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    const each = (list: string, name: string): number => numberOf<number[]>(list)[order.indexOf(name)];
    const rodsOf = (name: string): number => each('variantFringeEach', name);
    const band = numberOf<{ breakShare: number; bandChips: number[] }>('variantFringeBand');
    const bearing = names.filter((name) => rodsOf(name) > 0);
    const plain = names.filter((name) => rodsOf(name) === 0);
    expect(bearing.length).toBe(1); // one size of the break is handed in below: the bearing head's own
    expect(plain.length).toBeGreaterThan(0);
    const breakM = numberOf<number[]>('bandBreak')[2] * each('variantBandBreakSizeEach', bearing[0]);
    const keep = { breakShare: band.breakShare, bites: band.bandChips[0] };
    type Banded = Parameters<typeof fringeBandFaults>[0];
    const faultsOf = (table = others): string[] => fringeBandFaults(table as unknown as Banded, rodsOf, breakM, keep);
    expect(faultsOf()).toEqual([]);
    expect(band.breakShare).toBeLessThan(1);
    expect(band.bandChips[0]).toBeLessThan(numberOf<number[]>('bandChips')[0]);
    let c = fresh();
    c[bearing[0]].tiers[TIERS[0]].variant!.bandBreakM = breakM;
    expect(has(faultsOf(c), /bites the fringe off/)).toBe(true);
    c = fresh();
    delete c[bearing[0]].tiers[TIERS[0]].variant!.bandBites;
    expect(has(faultsOf(c), /bites out of the band's edge/)).toBe(true);
    c = fresh();
    c[plain[0]].tiers[TIERS[0]].variant!.fringeRods = rodsOf(bearing[0]);
    expect(has(faultsOf(c), /gives this head no fringe/)).toBe(true);
  });

  it('hangs the rods of the upright head\'s fringe side by side from under a plain band that stands before them; told from the same list without its last number, from a band as proud as the sample head\'s, from twice as many rods and from a third as many', () => {
    const sample = sampleHeadSolid(sources);
    const order = area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    const rodsOf = (name: string): number => numberOf<number[]>('variantFringeEach')[order.indexOf(name)];
    const bearing = names.filter((name) => rodsOf(name) > 0);
    expect(bearing.length).toBeGreaterThan(0);
    const fringe = discCarve.fringe as number[];
    const bandOut = (discCarve.bandOutM as number | undefined) ?? numberOf<number>('bandOutM');
    for (const name of bearing) {
      const wide = solidOf(area, name).size![0];
      expect(fringeUnderBandFaults(name, fringe, bandOut), name).toEqual([]);
      expect(fringeRowFaults(name, fringe, rodsOf(name), wide), name).toEqual([]);
      // broken copies: the list as it stood before the rods hung from under the band, the sample head's band, and rows of twice and of a third as many rods
      expect(has(fringeUnderBandFaults(name, fringe.slice(0, fringe.length - 1), bandOut), /no plain band stands over them/), name).toBe(true);
      expect(has(fringeUnderBandFaults(name, fringe, numberOf<number>('bandOutM')), /does not stand before the rods/), name).toBe(true);
      expect(has(fringeRowFaults(name, fringe, rodsOf(name) + rodsOf(name), wide), /run into one another/), name).toBe(true);
      expect(has(fringeRowFaults(name, fringe, Math.ceil(rodsOf(name) / 3), wide), /wider than a rod/), name).toBe(true);
    }
  });
});

describe('the other heads of the causeway: their places', () => {
  it('stands each as a built model on the foot of its own thing of the layout, under the unit\'s part id, with the file of every tier; told from a head moved or on another head\'s thing', () => {
    for (const name of names) {
      const solid = solidOf(area, name);
      const thing = otherHead(sources, name);
      const file = otherHeadRecord(sources, name).file;
      expect(placeFaults(thing, solid, UNIT, file), name).toEqual([]);
      expect(filesFaults(thing, sources), name).toEqual([]);
      expect(thing.part, name).toBe(partOf(UNIT, name));
      const p = thing.pose.p;
      expect(has(placeFaults({ ...thing, pose: { ...thing.pose, p: [p[0] + 0.01, p[1], p[2]] } }, solid, UNIT, file), /foot stands at/), name).toBe(true);
      expect(has(placeFaults(thing, sampleHeadSolid(sources), UNIT, file), /./), name).toBe(true);
      expect(has(filesFaults({ ...thing, files: { ...thing.files, [TIERS[0]]: sampleHead(sources).file } }, sources), /not the file the table has/), name).toBe(true);
      for (const t of TIERS) expect(otherHead(sources, name, t).file, `${name} ${t}`).toBe(others[name].tiers[t].file);
    }
    expect(() => otherHead(sources, 'no such head')).toThrow();
    expect(() => otherHeadRecord(sources, names[0], 'no such tier')).toThrow(/is not a tier/);
  });

  it('hands in the sample head and every other head, each once, no two at one place and no two with one file', () => {
    const heads = builtHeads(sources);
    // after the upright heads come the plinths under them, then the beds under the water, then the fallen heads, then the stone floors and walls, each in the table's order
    const lying = [...Object.keys(headTable.plinths ?? {}), ...Object.keys(headTable.beds ?? {}), ...Object.keys(headTable.fallen ?? {}), ...Object.keys(headTable.stones ?? {})];
    expect(heads.map((h) => h.part)).toEqual([sampleHead(sources).part, ...names.map((name) => partOf(UNIT, name)), ...lying.map((name) => partOf(UNIT, name))]);
    expect(new Set(heads.map((h) => h.pose.p.join(' '))).size).toBe(heads.length);
    expect(new Set(heads.flatMap((h) => Object.values(h.files ?? {}))).size).toBe(new Set([...Object.values(headTable.tiers).map((r) => r.file), ...made.map((m) => m.record.file), ...[...Object.values(headTable.plinths ?? {}), ...Object.values(headTable.fallen ?? {}), ...Object.values(headTable.stones ?? {})].flatMap((o) => Object.values(o.tiers).map((r) => r.file)), ...Object.values(headTable.beds ?? {}).map((r) => r.file)]).size);
  });
});
