// The fallen heads of the causeway (the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2: every head of the
// causeway gets a first built form from the sample head). The layout has them as things of the sample head's
// kind, turned, their boxes longer than tall. Each file holds a variant of the sample head, upright, at a
// standing head's size (sculpt_head.py --lying on the bake branch): the stone alone, or the stone in its net of
// roots where the data's fallenRootsEach has it; the scene lays it on its side over its box, larger than it. Held
// here: the table against the layout and the config, each file against its record and the head's own measures,
// its height sheets, and where the laid head's points stand in the world. Each guard is shown to fail on a
// broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { turnAboutY } from '../../../core/draw.ts';
import { ROOT, sources } from '../../../../tests/scenes/checks.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import { apartFaults, backCornerGap, carveOwnFaults, crownCutFaults, fallenFaults, fallenRootDampFaults, fallenRootFaults, wetOf, FLOAT, USHORT, fringeBandFaults, fringeRowFaults, lyingFaults, modelFaults, mossOf, paleFaults, posedAgainst, posedApart, posedReach, pointCountFaults, readGlb, roundFaults, sheetFaults, underFloor, walkedGround, writeGlb, type ApartLimits, type FallenRecord, type HeadData, type LyingLimits, type ModelLimits } from './checks.ts';
import { builtHeads, fallenHead, fallenHeadRecord, fallenPose, fallenHeadSolids, filesFaults, fullTier, headTable, sampleHeadKeys, sampleHeadSolid, tierNames, turnedBy } from './head.ts';

const BAKE = join(ROOT, 'pipeline', 'blender', UNIT, 'sample');
const keys = sampleHeadKeys(sources);
const TIERS = tierNames(sources);
const FULL = fullTier(sources);
const data = JSON.parse(readFileSync(join(BAKE, 'head.json'), 'utf8')) as HeadData & { materials: { stone: string; fallenStone: string; roots: string; plant: string }; heightSheet: { ending: string } };
/** The stone a fallen head wears: the look's pale row, in the place of the standing heads' stone (the lead's note n2940, point 3). */
const STONE = data.materials.fallenStone;
const numberOf = <T = number>(name: string): T => data.numbers[name].v as T;
const heightOf = (name: string): number => (data.measured[name] as { v: number }).v;
const area = areaOf(sources, UNIT);
const fallen = (headTable.fallen ?? {}) as unknown as Record<string, { tiers: Record<string, FallenRecord> }>;
const names = Object.keys(fallen);
const WAY = area.path.reduce((sum, point) => sum + point.p[0], 0) / area.path.length;
const faultsOfTable = (table = fallen, share = numberOf<number[]>('fallenSizeShare')): string[] => fallenFaults(table, area.solids, keys, TIERS, FULL, { share, way: WAY });
const fresh = (): typeof fallen => JSON.parse(JSON.stringify(fallen)) as typeof fallen;
const has = (faults: string[], pattern: RegExp): boolean => faults.some((f) => pattern.test(f));
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const last = (file: string): string => file.slice(file.lastIndexOf('/') + 1);
const bytesOf = (file: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, file)));
/** Each file a fallen head draws, once, with the head's name. */
const made = names.flatMap((name) => [...new Map(TIERS.map((t) => [fallen[name].tiers[t].file, fallen[name].tiers[t]])).values()].map((record) => ({ name, record })));
/** The head's own box, upright as its file holds it: a standing head's size by the data's share, as its record has it (held to the data by the table's test). */
const upright = (name: string) => {
  const solid = solidOf(area, name);
  const l = fallen[name].tiers[TIERS[0]].lying!;
  return { ...solid, size: [l.wide, l.tall, l.deep] as [number, number, number], turn_y_deg: 0 };
};
/** Whether the data has this fallen head in a net of roots (`fallenRootsEach`: the head left of the walker's way, then the head right of it). */
const rooted = (name: string): boolean => numberOf<number[]>('fallenRootsEach')[solidOf(area, name).centre[0] < WAY ? 0 : 1] !== 0;
const limits = (stoneAlone: boolean, noPlant = false): ModelLimits => ({
  hostedFileMaxMb: (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb,
  fitToleranceM: numberOf('fitToleranceM'),
  fillToleranceM: numberOf('fillToleranceM'),
  rootsReachM: numberOf<number[]>('rootsReachM'),
  walked: walkedGround(area, (sources.config.walk as { bodyWidthM: number }).bodyWidthM),
  materials: { stone: STONE, roots: data.materials.roots, plant: data.materials.plant },
  plantFootM: numberOf<[number, number]>('fernFootReachM'),
  plantLeanMost: numberOf('fernLeanMost'),
  noseBetween: [heightOf('noseBaseZ'), heightOf('browEdgeZ')],
  noAreaM: numberOf('meshNoAreaM'),
  stoneAlone,
  noPlant,
});

describe('the fallen heads of the causeway: the table', () => {
  it('names every turned thing of the layout that is of the sample head\'s kind, and no other, each with a record a tier that says how the head lies', () => {
    expect(names.length).toBeGreaterThan(0);
    expect(faultsOfTable()).toEqual([]);
    const sample = sampleHeadSolid(sources);
    expect(fallenHeadSolids(sources).map((s) => s.name).sort()).toEqual(area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) !== 0).map((s) => s.name).sort());
  });

  it('gives a fallen head the numbers of its standing twin where the data has them: the record of every tier names exactly the data\'s (carveOwn), each a number the data has by that name; told from a record that names none, from one that names one more, and from data that gives a head none where its record names some', () => {
    const ownOf = (name: string): string[] => Object.keys(numberOf<Record<string, unknown>[]>('fallenCarveEach')[solidOf(area, name).centre[0] < WAY ? 0 : 1]);
    const faultsOf = (table = fallen): string[] => carveOwnFaults(table, ownOf);
    expect(faultsOf()).toEqual([]);
    const bearing = names.filter((name) => ownOf(name).length > 0);
    expect(bearing.length).toBeGreaterThan(0);
    // variants.py lays each over the number of the same name: a name the data does not have would be laid nowhere
    for (const name of bearing) for (const key of ownOf(name)) expect(data.numbers[key], `${name}: ${key}`).toBeDefined();
    let c = fresh();
    delete c[bearing[0]].tiers[TIERS[0]].variant!.carveOwn;
    expect(has(faultsOf(c), /names no numbers of the head's own/)).toBe(true);
    c = fresh();
    c[bearing[0]].tiers[TIERS[0]].variant!.carveOwn = [...ownOf(bearing[0]), `${ownOf(bearing[0])[0]} and one more`];
    expect(has(faultsOf(c), /of the head's own, the data "/)).toBe(true);
    // since take 29 both heads bear numbers of their own: the same records held to data that gives the first head none
    expect(has(carveOwnFaults(fallen, (name) => (name === bearing[0] ? [] : ownOf(name))), /gives this head none/)).toBe(true);
  });

  it('keeps the fringe of a fallen head that bears one: its record says the data\'s rods, a band\'s break of the data\'s share at most and the data\'s few bites; told from a record with the whole break, from one without its count of bites, from one with other rods, and from a head without a fringe that says one', () => {
    const rodsOf = (name: string): number => numberOf<number[]>('fallenFringeEach')[solidOf(area, name).centre[0] < WAY ? 0 : 1];
    const band = numberOf<{ breakShare: number; bandChips: number[] }>('fallenFringeBand');
    const breakM = numberOf<number[]>('bandBreak')[2];
    const keep = { breakShare: band.breakShare, bites: band.bandChips[0] };
    const faultsOf = (table = fallen): string[] => fringeBandFaults(table, rodsOf, breakM, keep);
    expect(faultsOf()).toEqual([]);
    const bearing = names.filter((name) => rodsOf(name) > 0);
    const plain = names.filter((name) => rodsOf(name) === 0);
    expect(bearing.length).toBeGreaterThan(0);
    expect(plain.length).toBeGreaterThan(0);
    expect(band.breakShare).toBeLessThan(1);
    expect(band.bandChips[0]).toBeLessThan(numberOf<number[]>('bandChips')[0]);
    let c = fresh();
    c[bearing[0]].tiers[TIERS[0]].variant!.bandBreakM = breakM;
    expect(has(faultsOf(c), /bites the fringe off/)).toBe(true);
    c = fresh();
    delete c[bearing[0]].tiers[TIERS[0]].variant!.bandBites;
    expect(has(faultsOf(c), /bites out of the band's edge/)).toBe(true);
    c = fresh();
    c[bearing[0]].tiers[TIERS[0]].variant!.fringeRods = rodsOf(bearing[0]) + 1;
    expect(has(faultsOf(c), /rods of a fringe/)).toBe(true);
    c = fresh();
    c[plain[0]].tiers[TIERS[0]].variant!.fringeRods = rodsOf(bearing[0]);
    expect(has(faultsOf(c), /gives this head no fringe/)).toBe(true);
  });

  it('lays the rods of a fallen head\'s fringe side by side: no rod thicker than the step to the next, no gap wider than a rod; told from twice as many of the same rods and from a row of a third as many', () => {
    const side = (name: string): number => (solidOf(area, name).centre[0] < WAY ? 0 : 1);
    const rodsOf = (name: string): number => numberOf<number[]>('fallenFringeEach')[side(name)];
    const fringeOf = (name: string): number[] => numberOf<{ fringe?: number[] }[]>('fallenCarveEach')[side(name)].fringe ?? numberOf<{ fringe?: number[] }>('fallenCarve').fringe ?? numberOf<number[]>('fringe');
    const wideOf = (name: string): number => fallen[name].tiers[FULL]!.lying!.wide;
    const bearing = names.filter((name) => rodsOf(name) > 0);
    expect(bearing.length).toBeGreaterThan(0);
    for (const name of bearing) expect(fringeRowFaults(name, fringeOf(name), rodsOf(name), wideOf(name)), name).toEqual([]);
    const name = bearing[0];
    expect(rodsOf(name)).toBeGreaterThanOrEqual(numberOf<number[]>('variantFringeEach').reduce((most, v) => Math.max(most, v), 0)); // as many rods as the standing twin or more (take 28: more; take 31: the twin has as many), on a smaller head
    expect(has(fringeRowFaults(name, fringeOf(name), rodsOf(name) + rodsOf(name), wideOf(name)), /run into one another/)).toBe(true); // until take 31 the broken copy was the standing twin's thick rods; the twin's are thin since
    expect(has(fringeRowFaults(name, fringeOf(name), Math.ceil(rodsOf(name) / 3), wideOf(name)), /wider than a rod/)).toBe(true);
  });

  it('gives a fallen head that lies in roots few thick ones, as the unit\'s approved picture has them: its record of every tier says the data\'s fallenRootKeepThick, and a head without roots says neither (take 19); told from a record with another share, from one with another thickness, from one that says neither, from one with no root taken out, and from a head without roots that says a share', () => {
    const keepThick = numberOf<number[]>('fallenRootKeepThick');
    expect(keepThick).toHaveLength(2);
    expect(keepThick[0]).toBeGreaterThan(0);
    expect(keepThick[0]).toBeLessThan(numberOf<number>('variantRootKeep')); // fewer than an upright head keeps
    expect(keepThick[1]).toBeGreaterThan(1); // and each thicker
    expect(fallenRootFaults(fallen, rooted, keepThick)).toEqual([]);
    const inRoots = names.filter(rooted);
    const bare = names.filter((name) => !rooted(name));
    expect(inRoots.length).toBeGreaterThan(0);
    expect(bare.length).toBeGreaterThan(0);
    const broken = (change: (table: typeof fallen) => void): string[] => {
      const copy = fresh();
      change(copy);
      return fallenRootFaults(copy, rooted, keepThick);
    };
    expect(has(broken((t) => { t[inRoots[0]].tiers[TIERS[0]].variant!.rootKeep = keepThick[0] * 2; }), /keeps .* of its roots/)).toBe(true);
    expect(has(broken((t) => { t[inRoots[0]].tiers[FULL].variant!.rootThick = 1; }), /thicker by 1,/)).toBe(true);
    expect(broken((t) => { const v = t[inRoots[0]].tiers[TIERS[0]].variant!; delete v.rootKeep; delete v.rootThick; })).toHaveLength(2);
    expect(has(broken((t) => { t[inRoots[0]].tiers[TIERS[0]].variant!.roots = { takenOut: [], turned: 0 }; }), /no root is taken out/)).toBe(true);
    expect(has(broken((t) => { t[bare[0]].tiers[TIERS[0]].variant!.rootKeep = keepThick[0]; }), /a head without roots/)).toBe(true);
  });

  it('has the roots of a fallen head that lies in roots damp as its stone is, shaded from as far off the stone as the data names, with the roots of its own the data lays and none of those over an eye, the nose or the mouth: its record of every tier says the data\'s fallenRootWet, fallenRootHollowReachM and fallenRootsOwn, and a head without roots says none (take 26); told from a record with another wet, from one with the other heads\' reach, from one silent on its own roots, from one with a root of its own over an eye, from one silent on a height, and from a head without roots that says a wet', () => {
    const wet = numberOf('fallenRootWet');
    const reach = numberOf('fallenRootHollowReachM');
    const own = numberOf<Record<string, unknown[]>>('fallenRootsOwn');
    const heights = ['eyeZ', 'noseBaseZ', 'mouthZ'];
    const lengths = Object.fromEntries(Object.keys(own).map((key) => [key, numberOf<unknown[]>(key).length]));
    expect(wet).toBeGreaterThan(0);
    expect(reach).toBeGreaterThan(numberOf('variantRootHollowReachM')); // from further off than the other heads' roots
    expect(Object.values(own).reduce((sum, rows) => sum + rows.length, 0)).toBeGreaterThan(0);
    expect(fallenRootDampFaults(fallen, rooted, wet, reach, own, heights, lengths)).toEqual([]);
    const inRoots = names.filter(rooted);
    const bare = names.filter((name) => !rooted(name));
    expect(inRoots.length).toBeGreaterThan(0);
    expect(bare.length).toBeGreaterThan(0);
    const broken = (change: (table: typeof fallen) => void): string[] => {
      const copy = fresh();
      change(copy);
      return fallenRootDampFaults(copy, rooted, wet, reach, own, heights, lengths);
    };
    const list = Object.keys(own)[0];
    expect(has(broken((t) => { t[inRoots[0]].tiers[TIERS[0]].roots!.wet = wet / 2; }), /its roots are damp by/)).toBe(true);
    expect(has(broken((t) => { t[inRoots[0]].tiers[FULL].roots!.hollowReachM = numberOf('variantRootHollowReachM'); }), /count as open from/)).toBe(true);
    expect(has(broken((t) => { delete t[inRoots[0]].tiers[TIERS[0]].variant!.rootsOwn; }), /roots of its own in the list/)).toBe(true);
    expect(has(broken((t) => { t[inRoots[0]].tiers[TIERS[0]].roots!.over![heights[0]].push({ line: `0/${lengths[list]}`, list, at: 0.5 }); }), /one of the head's own, lies over the height "eyeZ"/)).toBe(true);
    expect(has(broken((t) => { delete t[inRoots[0]].tiers[TIERS[0]].roots!.over![heights[2]]; }), /does not say which roots lie over the height "mouthZ"/)).toBe(true);
    expect(has(broken((t) => { t[bare[0]].tiers[TIERS[0]].roots = { lines: 1, ease: [], thickFrom: [], wet }; }), /a head without roots says how damp/)).toBe(true);
    expect(has(fallenRootDampFaults(fallen, rooted, 1.5, reach, own, heights, lengths), /is not from 0 to 1/)).toBe(true);
    expect(has(fallenRootDampFaults(fallen, rooted, wet, 0, own, heights, lengths), /is not over 0/)).toBe(true);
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
    expect(has(faultsOfTable(c), /is not a standing head's height by the data's share/)).toBe(true);
    // a head left at the size of its box of the layout, or at another share, is told too
    expect(has(faultsOfTable(fresh(), numberOf<number[]>('fallenSizeShare').map((v) => v * 0.7)), /is not a standing head's height by the data's share/)).toBe(true);
    for (const name of names) expect(fallen[name].tiers[lightest].lying!.tall, name).toBeGreaterThan(solidOf(area, name).size![0]);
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
  it('has each file as its record has it, in the agreed form, the stone alone or the stone in its roots as the data says, inside the head\'s own measures, its stone under the count of points; told from a copy of another length, from a lower box, from the other kind of fallen head and from a standing head', () => {
    expect(made.length).toBeGreaterThanOrEqual(names.length);
    for (const { name, record } of made) {
      const bytes = bytesOf(record.file);
      const box = upright(name);
      // the data says which fallen head lies in a net of roots (the lead's note n2620, point 2): that file holds the stone and the roots, the other the stone alone; neither a fern
      const own = (): ModelLimits => limits(!rooted(name), rooted(name));
      expect(modelFaults(bytes, sha(bytes), record, box, own()), record.file).toEqual([]);
      expect(pointCountFaults(bytes, STONE, numberOf('stonePointsUnder')), record.file).toEqual([]);
      expect(has(modelFaults(bytes.slice(0, bytes.length - 4), sha(bytes), record, box, own()), /bytes, its record/), record.file).toBe(true);
      const lower = { ...box, size: [box.size[0], box.size[1] - 0.3, box.size[2]] as [number, number, number] };
      expect(modelFaults(bytes, sha(bytes), record, lower, own()).length, record.file).toBeGreaterThan(0);
      // told from the other kind: a head in roots held as a stone alone, a stone alone held as a head in roots; and both from a standing head, which has ferns
      if (rooted(name)) expect(has(modelFaults(bytes, sha(bytes), record, box, limits(true)), /it holds the stone alone/), record.file).toBe(true);
      else expect(has(modelFaults(bytes, sha(bytes), record, box, limits(false, true)), /has no mesh of the material/), record.file).toBe(true);
      expect(has(modelFaults(bytes, sha(bytes), record, box, limits(false)), /has no mesh of the material/), record.file).toBe(true);
    }
  });

  it('has the block of a fallen head as round as the data asks: at every tier the stone stays off the back corners of its block, seen from above, by the data\'s fallenRoundEach at least, in the slab of heights the data names (takes 29 and 30); told from the standing heads\' own files, square at the back, held to the least of those numbers, and from a slab that holds no point', () => {
    const each = numberOf<number[]>('fallenRoundEach');
    const slab = numberOf<number[]>('fallenRoundSlab');
    const leastOf = (name: string): number => each[solidOf(area, name).centre[0] < WAY ? 0 : 1];
    const round = names.filter((name) => leastOf(name) > 0);
    expect(round.length).toBeGreaterThan(0);
    const least = Math.min(...round.map(leastOf));
    for (const { name, record } of made) {
      const gap = backCornerGap(bytesOf(record.file), STONE, slab);
      expect(roundFaults(gap, leastOf(name)), record.file).toEqual([]);
      // a head the data asks nothing of is told as square when it is held to the least number asked of a round one
      if (leastOf(name) > 0) continue;
      expect(has(roundFaults(gap, least), /square where a rounded head is asked/), record.file).toBe(true);
    }
    // the standing heads keep the block the fallen ones had: square at the back, and told so by the same check
    const standing = [...new Set(Object.values(headTable.others ?? {}).map((head) => head.tiers[TIERS[0]].file))];
    expect(standing.length).toBeGreaterThan(0);
    for (const file of standing) {
      expect(has(roundFaults(backCornerGap(bytesOf(file), data.materials.stone, slab), least), /square where a rounded head is asked/), file).toBe(true);
    }
    expect(has(roundFaults(backCornerGap(bytesOf(made[0].record.file), STONE, [2, 3]), least), /no point in the slab/)).toBe(true);
  });

  it('cuts bands round the crown of a fallen head where the data names them for its side (crownCuts in fallenCarveEach, take 40; S04\'s fallen heads bear cut bands across band and crown, the deputy\'s note n3050): in every file of such a head the stone stands narrower in each cut than beside it, by half the cut\'s depth at least; the sample head\'s own list is empty; told from the head that bears none held to the other\'s cuts, from cuts looked for between the data\'s, from cuts that lie too close, and from numbers that are no cut', () => {
    const cutsOf = (name: string): number[][] => numberOf<{ crownCuts?: number[][] }[]>('fallenCarveEach')[solidOf(area, name).centre[0] < WAY ? 0 : 1].crownCuts ?? [];
    expect(numberOf<number[][]>('crownCuts')).toEqual([]);
    const cut = names.filter((name) => cutsOf(name).length > 0);
    expect(cut.length).toBeGreaterThan(0);
    for (const { name, record } of made) expect(crownCutFaults(bytesOf(record.file), STONE, cutsOf(name)), record.file).toEqual([]);
    const cuts = cutsOf(cut[0]);
    const [bearing, plain] = [made.find(({ name }) => name === cut[0])!, made.find(({ name }) => cutsOf(name).length === 0)];
    // a head the data cuts no band into is told when it is held to the other head's cuts
    expect(plain).toBeDefined();
    expect(has(crownCutFaults(bytesOf(plain!.record.file), STONE, cuts), /no band is cut round the crown/)).toBe(true);
    // the cut head itself, looked at where no cut lies: cuts sought midway between each two of the data's, on the stone that stands between them
    expect(cuts.length).toBeGreaterThan(1);
    const between = cuts.slice(1).map(([at, wide, deep], i) => [(at + cuts[i][0]) / 2, wide, deep]);
    expect(has(crownCutFaults(bytesOf(bearing.record.file), STONE, between), /no band is cut round the crown/)).toBe(true);
    expect(has(crownCutFaults(bytesOf(bearing.record.file), STONE, [cuts[0], between[0]]), /no uncut stone stands between them/)).toBe(true);
    expect(has(crownCutFaults(bytesOf(bearing.record.file), STONE, [[cuts[0][0], 0, cuts[0][2]]]), /are not three numbers over 0 each/)).toBe(true);
    expect(has(crownCutFaults(bytesOf(bearing.record.file), 'some-other-stone', cuts), /has no mesh of the material/)).toBe(true);
  });

  it('keeps each face pale: the moss on it, by area, lies inside the data\'s fallenFaceMoss at every tier; told from a face with twice the moss, from one with half and from a file that shows no face', () => {
    // the lead's note n2930, point 3: the faces stay pale, the moss on each about where take 8 had it
    const band = numberOf<number[]>('fallenFaceMoss');
    const faceDeg = numberOf('fallenCoverFaceDeg');
    expect(band.length).toBe(2);
    expect(band[0]).toBeGreaterThan(0);
    expect(band[1]).toBeGreaterThan(band[0]);
    for (const { record } of made) {
      const moss = mossOf(bytesOf(record.file), STONE, faceDeg);
      expect(paleFaults(moss, band), record.file).toEqual([]);
      expect(moss.faceTriangles, record.file).toBeGreaterThan(0);
      expect(has(paleFaults({ ...moss, face: moss.face * 2 }, band), /keeps the faces pale/), record.file).toBe(true);
      expect(has(paleFaults({ ...moss, face: moss.face / 2 }, band), /at least, about where take 8 had it/), record.file).toBe(true);
      // a face told by a narrower angle than any triangle keeps: nothing reads as a face, and that is said
      expect(has(paleFaults(mossOf(bytesOf(record.file), STONE, 0), band), /no triangle that reads as its face/), record.file).toBe(true);
    }
  });

  it('wears the look\'s own row for a fallen head and not the standing heads\' stone, in every tier\'s file and in its height sheet\'s line (the lead\'s note n2940, point 3); told from the standing heads\' name in its place', () => {
    type SheetTable = Parameters<typeof sheetFaults>[0];
    const rows = (JSON.parse(readFileSync(join(ROOT, 'config', 'look.json'), 'utf8')) as { surfaces: { byName: Record<string, unknown> } }).surfaces.byName;
    expect(Object.keys(rows)).toContain(STONE);
    expect(Object.keys(rows)).toContain(data.materials.stone);
    expect(STONE).not.toBe(data.materials.stone);
    const hosted = (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb;
    const read = (file: string): { bytes: Uint8Array; sha256: string } | null => {
      if (!existsSync(join(ROOT, file))) return null;
      const b = bytesOf(file);
      return { bytes: b, sha256: sha(b) };
    };
    for (const { name, record } of made) {
      const bytes = bytesOf(record.file);
      const own = limits(!rooted(name), rooted(name));
      expect(record.meshes.map((m) => m.material), record.file).toContain(STONE);
      expect(record.meshes.map((m) => m.material), record.file).not.toContain(data.materials.stone);
      expect(pointCountFaults(bytes, STONE, numberOf('stonePointsUnder')), record.file).toEqual([]);
      // the same file read for the standing heads' stone: no mesh of that name is in it
      const standing: ModelLimits = { ...own, materials: { ...own.materials, stone: data.materials.stone } };
      expect(modelFaults(bytes, sha(bytes), record, upright(name), standing).length, record.file).toBeGreaterThan(0);
    }
    for (const name of names) {
      const table = JSON.parse(JSON.stringify({ maps: headTable.maps, mapsByFile: headTable.mapsByFile, tiers: fallen[name].tiers })) as SheetTable;
      const mine = TIERS.map((t) => last(fallen[name].tiers[t].file));
      const others = Object.keys(headTable.mapsByFile ?? {}).filter((f) => !mine.includes(f));
      expect(sheetFaults(table, TIERS, STONE, data.heightSheet.ending, hosted, read, others), name).toEqual([]);
      expect(has(sheetFaults(table, TIERS, data.materials.stone, data.heightSheet.ending, hosted, read, others), /names no height sheet for the stone/), name).toBe(true);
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
      const faults = (t: SheetTable, reader = read): string[] => sheetFaults(t, TIERS, STONE, data.heightSheet.ending, (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb, reader, all.filter((f) => !mine.includes(f)));
      expect(faults(table()), name).toEqual([]);
      const c = table();
      delete (c.mapsByFile as Record<string, unknown>)[mine[0]];
      expect(has(faults(c), /names no height sheet for the stone/), name).toBe(true);
      expect(has(faults(table(), () => null), /does not lie at/), name).toBe(true);
    }
  });

  it('ends the roots of a fallen head in its own stone over its foot, the break: no point of them stands under the foot, where nothing lies for a root to run on (take 18); told from a copy whose roots hang lower by the data\'s fallenRootEndM', () => {
    const end = numberOf('fallenRootEndM');
    expect(end).toBeGreaterThan(0);
    let withRoots = 0;
    for (const { name, record } of made) {
      const bytes = bytesOf(record.file);
      const roots = underFloor(bytes, data.materials.roots, 0);
      if (!rooted(name)) {
        expect(roots.points, record.file).toBe(0);
        continue;
      }
      withRoots += 1;
      expect(roots.points, record.file).toBeGreaterThan(0);
      expect(roots.under, `${record.file}: its lowest root point stands at ${roots.lowest.toFixed(3)} m`).toBe(0);
      // the roots come down to the break all the same: their lowest point lies under the height at which they go into the stone
      expect(roots.lowest, record.file).toBeLessThan(end);
      // a copy whose roots hang lower by that height: every point of the roots, and no point of the stone
      const glb = readGlb(bytes);
      const copy = { json: glb.json, bin: new Uint8Array(glb.bin) };
      for (const mesh of copy.json.meshes ?? []) {
        for (const prim of mesh.primitives) {
          if (copy.json.materials?.[prim.material ?? -1]?.name !== data.materials.roots) continue;
          const accessor = copy.json.accessors![prim.attributes.POSITION];
          const view = copy.json.bufferViews![accessor.bufferView];
          const step = view.byteStride ?? 12;
          const floats = new DataView(copy.bin.buffer, copy.bin.byteOffset + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0));
          for (let row = 0; row < accessor.count; row += 1) floats.setFloat32(row * step + 4, floats.getFloat32(row * step + 4, true) - end, true);
        }
      }
      const hung = writeGlb(copy);
      expect(underFloor(hung, data.materials.roots, 0).under, record.file).toBeGreaterThan(0);
      expect(underFloor(hung, STONE, 0).lowest, record.file).toBeCloseTo(underFloor(bytes, STONE, 0).lowest, 6);
    }
    expect(withRoots).toBeGreaterThan(0);
  });

  it('has the roots of a fallen head that lies in roots wet in every file: the green of each of their points lies between what the data\'s fade leaves at the top of the lying head and the stone\'s wet at the water, each by the data\'s share (fallenRootWet, fallenMoss; take 26); told from a copy whose roots are dry and from one whose roots are wetter than the stone at the water', () => {
    const wet = numberOf('fallenRootWet');
    const [, atWater, fade] = numberOf<number[]>('fallenMoss');
    const most = wet * atWater;
    const least = most * Math.max(0, 1 - 1 / fade);
    expect(least).toBeGreaterThan(0);
    const step = 1 / 255; // a point colour may be held in bytes
    let withRoots = 0;
    for (const { name, record } of made) {
      const bytes = bytesOf(record.file);
      const roots = wetOf(bytes, data.materials.roots);
      if (!rooted(name)) {
        expect(roots.points, record.file).toBe(0);
        continue;
      }
      withRoots += 1;
      expect(roots.points, record.file).toBeGreaterThan(0);
      expect(roots.least, record.file).toBeGreaterThanOrEqual(least - step);
      expect(roots.most, record.file).toBeLessThanOrEqual(most + step);
      // copies: every point of the roots dry, and every point of the roots wetter than the stone at the water; the stone untouched
      const turned = (green: number): Uint8Array => {
        const glb = readGlb(bytes);
        const copy = { json: glb.json, bin: new Uint8Array(glb.bin) };
        for (const mesh of copy.json.meshes ?? []) {
          for (const prim of mesh.primitives) {
            if (copy.json.materials?.[prim.material ?? -1]?.name !== data.materials.roots) continue;
            const accessor = copy.json.accessors![prim.attributes.COLOR_0];
            const view = copy.json.bufferViews![accessor.bufferView];
            const width = accessor.type === 'VEC4' ? 4 : 3;
            const size = accessor.componentType === FLOAT ? 4 : accessor.componentType === USHORT ? 2 : 1;
            const rowStep = view.byteStride ?? width * size;
            const at = new DataView(copy.bin.buffer, copy.bin.byteOffset + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0));
            for (let row = 0; row < accessor.count; row += 1) {
              if (size === 4) at.setFloat32(row * rowStep + size, green, true);
              else if (size === 2) at.setUint16(row * rowStep + size, Math.round(green * 65535), true);
              else at.setUint8(row * rowStep + size, Math.round(green * 255));
            }
          }
        }
        return writeGlb(copy);
      };
      const dry = wetOf(turned(0), data.materials.roots);
      expect(dry.mean, record.file).toBe(0);
      expect(dry.least >= least - step, record.file).toBe(false);
      const soaked = wetOf(turned(1), data.materials.roots);
      expect(soaked.most <= most + step, record.file).toBe(most >= 1 - step);
      expect(wetOf(turned(0), STONE).mean, record.file).toBeCloseTo(wetOf(bytes, STONE).mean, 6);
    }
    expect(withRoots).toBeGreaterThan(0);
  });
});

describe('the fallen heads of the causeway: their places', () => {
  it('lays each over its own box of the layout, raised and tilted as the data has it, resting on the bed or on the silt over it, half out of the water and clear of the walker\'s path, its crown away from the walker\'s way, under the unit\'s part id, with the file of every tier; told from a head moved, a head left upright, a head laid flat, a head lifted off the bed, a head on the walker\'s way and a head in another head\'s box', () => {
    const build = (sources.config.units as unknown as Record<string, { build: { noFloor?: string[]; kinds: { floors: string[]; waters: string[] } } }>)[UNIT].build;
    const kinds = build.kinds;
    const noFloor = build.noFloor ?? [];
    const top = (s: { centre: readonly number[]; size?: readonly number[] }): number => s.centre[1] + (s.size?.[1] ?? 0) / 2;
    const water = Math.min(...area.solids.filter((s) => kinds.waters.includes(s.kind)).map(top));
    // the bed a head lies on: the highest floor under the water whose plan holds the middle of the head's box
    const bedUnder = (c: readonly number[]): number => Math.max(...area.solids.filter((s) => kinds.floors.includes(s.kind) && top(s) < water && s.size !== undefined && Math.abs(c[0] - s.centre[0]) <= s.size[0] / 2 && Math.abs(c[2] - s.centre[2]) <= s.size[2] / 2).map(top));
    const way = area.path.reduce((sum, point) => sum + point.p[0], 0) / area.path.length;
    const path = area.path.map((point) => point.p);
    const tilts = new Set<number>();
    for (const name of names) {
      const solid = solidOf(area, name);
      const whole = fallenHead(sources, name);
      const pose = fallenPose(solid.centre[0] < way ? -1 : 1);
      tilts.add(pose.tiltDeg);
      const lim: LyingLimits = { ...pose, tallM: fallenHeadRecord(sources, name).lying!.tall, bedTop: bedUnder(solid.centre), water, restM: numberOf('fallenRestM'), underM: numberOf('fallenUnderM'), path, clearM: numberOf('fallenClearM') };
      expect(filesFaults(whole, sources), name).toEqual([]);
      expect(whole.part, name).toBe(partOf(UNIT, name));
      expect(has(filesFaults({ ...whole, files: { ...whole.files, [TIERS[0]]: 'no such file' } }, sources), /not the file the table has/), name).toBe(true);
      for (const t of TIERS) {
        const record = fallenHeadRecord(sources, name, t);
        const thing = fallenHead(sources, name, t);
        const bytes = bytesOf(record.file);
        const faults = (of = thing, at = solid, limits = lim): string[] => lyingFaults(of, bytes, at, UNIT, record.file, STONE, limits);
        const skins = rooted(name) ? [STONE, data.materials.roots] : [STONE];  // what of the file is measured against the boxes and the path: the roots with the stone where the head has them
        expect(faults(), `${name} ${t}`).toEqual([]);
        const p = thing.pose.p;
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [p[0] + 0.3, p[1], p[2]] } }), /does not stand over the middle of the layout's box/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { p, q: [0, 0, 0, 1] } }), /does not lie as the data has it/), `${name} ${t}`).toBe(true);
        expect(has(faults(thing, solid, { ...lim, tiltDeg: 0 }), /does not lie as the data has it/), `${name} ${t}`).toBe(true);
        // take 6: the turn about the upright is the layout's and the data's together; told from a head left at the layout's turn alone and from a head turned by another number
        expect(lim.turnDeg, `${name} ${t}`).not.toBe(0);
        const back = turnAboutY(-lim.turnDeg);  // the data's turn taken off again: the head as the layout alone turns its thing
        const [ax, ay, az, aw] = back;
        const [bx, by, bz, bw] = thing.pose.q;
        const alone: [number, number, number, number] = [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
        expect(has(faults({ ...thing, pose: { p, q: alone } }), /is not turned as the data has it/), `${name} ${t}`).toBe(true);
        expect(has(faults(thing, solid, { ...lim, turnDeg: lim.turnDeg + 10 }), /is not turned as the data has it/), `${name} ${t}`).toBe(true);
        expect(has(faults(thing, solid, { ...lim, rollDeg: lim.rollDeg + 10 }), /face is not turned up as the data has it/), `${name} ${t}`).toBe(true);
        expect(has(faults(thing, solid, { ...lim, outXM: 0 }), /does not stand over the middle of the layout's box/), `${name} ${t}`).toBe(true);
        expect(has(faults(thing, solid, { ...lim, outZM: 0 }), /does not stand over the middle of the layout's box/), `${name} ${t}`).toBe(true);
        // left over the middle of its box, the larger head meets the far head or its plinth on its side
        expect(posedAgainst({ ...thing, pose: { ...thing.pose, p: [p[0] - lim.outXM, p[1], p[2] - lim.outZM] } }, bytes, skins, solid, area.solids.filter((s) => s.name !== name && !kinds.waters.includes(s.kind) && !noFloor.includes(s.name))).meets.length, `${name} ${t}`).toBeGreaterThan(0);
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [p[0], p[1] + 0.5, p[2]] } }), /does not rest on the bed/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [p[0], p[1] - (lim.water - lim.underM - lim.bedTop) - 0.5, p[2]] } }), /does not rest on the bed/), `${name} ${t}`).toBe(true);
        expect(has(faults(thing, solid, { ...lim, underM: lim.underM + 0.5 }), /does not rest on the bed/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [p[0], p[1] - 2.5, p[2]] } }), /half out of the water/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { ...thing.pose, p: [way, p[1], p[2]] } }), /of the line of the walker's path/), `${name} ${t}`).toBe(true);
        expect(has(faults({ ...thing, pose: { p, q: [thing.pose.q[0] * 2, thing.pose.q[1] * 2, thing.pose.q[2] * 2, thing.pose.q[3] * 2] } }), /would scale/), `${name} ${t}`).toBe(true);
        for (const other of names.filter((n) => n !== name)) expect(faults(thing, solidOf(area, other)).length, `${name} in the box of ${other}`).toBeGreaterThan(0);
        // larger than its box, the dressed shape meets no step, floor, wall, plinth or other thing's box (the water it lies in and the bed it rests on apart)
        const rest = area.solids.filter((s) => s.name !== name && !kinds.waters.includes(s.kind) && !noFloor.includes(s.name));
        const against = posedAgainst(thing, bytes, skins, solid, rest);
        expect(against.meets, `${name} ${t}`).toEqual([]);
        expect(Math.max(...against.outM), `${name} ${t}`).toBeGreaterThan(0);
        const plinth = rest.find((s) => s.kind !== solid.kind && s.size !== undefined && Math.abs(s.centre[2] - solid.centre[2]) < s.size[2] && (s.centre[0] < way) === (solid.centre[0] < way) && s.centre[1] < water)!;
        expect(posedAgainst({ ...thing, pose: { ...thing.pose, p: [plinth.centre[0], p[1], plinth.centre[2]] } }, bytes, skins, solid, rest).meets, `${name} ${t}`).toContain(plinth.name);
        // the roots are measured with the stone: set over the plinth, the roots alone meet a box of another thing, and they stand further out of the head's own box than the stone alone
        if (rooted(name)) {
          expect(posedAgainst({ ...thing, pose: { ...thing.pose, p: [plinth.centre[0], p[1], plinth.centre[2]] } }, bytes, [data.materials.roots], solid, rest).meets.length, `${name} ${t}`).toBeGreaterThan(0);
          expect(Math.max(...against.outM), `${name} ${t}`).toBeGreaterThan(Math.max(...posedAgainst(thing, bytes, [STONE], solid, rest).outM));
        }
        // the layout's own box stays clear of the path too, and the dressed shape stays further off than the body's half width
        expect(posedReach(thing, bytes, skins, path).fromPathM, `${name} ${t}`).toBeGreaterThan((sources.config.walk as { bodyWidthM: number }).bodyWidthM / 2);
        // the crown (the top of the file's own upright line) lies further from the middle of the walker's way than the foot and higher than it
        const crown = turnedBy(thing.pose.q, [0, solid.size![0], 0]);
        expect(Math.abs(p[0] + crown[0] - way), `${name} ${t}`).toBeGreaterThan(Math.abs(p[0] - way));
        expect(crown[1], `${name} ${t}`).toBeGreaterThan(0);
        // take 7: the face looks up, by the data's turn about the head's own long line: the sine of that turn times the cosine of the tilt, and never down
        expect(lim.rollDeg, `${name} ${t}`).not.toBe(0);
        expect(turnedBy(thing.pose.q, [0, 0, 1])[1], `${name} ${t}`).toBeCloseTo(Math.sin((Math.abs(lim.rollDeg) * Math.PI) / 180) * Math.cos((lim.tiltDeg * Math.PI) / 180), 9);
      }
    }
    // no head is the plain mirror of another: each side has a tilt of its own, and the layout turns each by its own angle
    expect(tilts.size).toBe(names.length);
    expect(new Set(names.map((name) => Math.abs(solidOf(area, name).turn_y_deg ?? 0))).size).toBe(names.length);
    expect(() => fallenHead(sources, 'no such head')).toThrow();
    expect(() => fallenHeadRecord(sources, names[0], 'no such tier')).toThrow(/is not a tier/);
  });

  it('keeps the data\'s fallenApartM from the box of every other thing, stands within fallenReachM of its box\'s middle and is turned as the scan sets a turn, at every tier; told from a head slid toward the nearest box, from a head turned on by whole steps of the scan inside the data\'s most, asked for a gap wider than the one the turn leaves it (take 7, take 19), from a shorter reach, from a turn past the scan\'s and from a turn between its steps', () => {
    const build = (sources.config.units as unknown as Record<string, { build: { noFloor?: string[]; kinds: { waters: string[] } } }>)[UNIT].build;
    const noFloor = build.noFloor ?? [];
    const way = area.path.reduce((sum, point) => sum + point.p[0], 0) / area.path.length;
    const times = (a: readonly number[], b: readonly number[]): [number, number, number, number] => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
    const step = numberOf('fallenTurnStepDeg');
    let nearerWhenTurned = 0;
    let gapMoved = 0;
    for (const name of names) {
      const solid = solidOf(area, name);
      const pose = fallenPose(solid.centre[0] < way ? -1 : 1);
      const lim: ApartLimits = { apartM: numberOf('fallenApartM'), reachM: numberOf('fallenReachM'), outXM: pose.outXM, outZM: pose.outZM, turnDeg: pose.turnDeg, turnMostDeg: numberOf('fallenTurnMostDeg'), turnStepDeg: step };
      const rest = area.solids.filter((s) => s.name !== name && !build.kinds.waters.includes(s.kind) && !noFloor.includes(s.name));  // the water it lies in and the bed it rests on apart
      const skins = rooted(name) ? [STONE, data.materials.roots] : [STONE];
      for (const t of TIERS) {
        const record = fallenHeadRecord(sources, name, t);
        const thing = fallenHead(sources, name, t);
        const bytes = bytesOf(record.file);
        const apart = posedApart(thing, bytes, skins, rest);
        expect(apartFaults(apart, lim), `${name} ${t}`).toEqual([]);
        expect(apart.leastM, `${name} ${t}`).toBeGreaterThan(0);
        // a broken copy: the head slid toward the nearest box until half the data's gap is left
        const p = thing.pose.p;
        const by = (apart.leastM - lim.apartM / 2) / apart.leastM;
        const slid = { ...thing, pose: { ...thing.pose, p: [p[0] + (apart.to[0] - apart.from[0]) * by, p[1] + (apart.to[1] - apart.from[1]) * by, p[2] + (apart.to[2] - apart.from[2]) * by] as [number, number, number] } };
        expect(has(apartFaults(posedApart(slid, bytes, skins, rest), lim), /comes within .* of the box of/), `${name} ${t}`).toBe(true);
        // a broken copy: the head turned on about the upright through the middle of its height, by each whole count of the scan's steps, to either side, that keeps it inside the data's fallenTurnMostDeg (take 7 left the left head two steps on, 0.010 m from a plinth's box; since take 18 its roots end at its foot, and it takes five steps to bring it inside the data's gap)
        const tall = record.lying!.tall;
        const half = turnedBy(thing.pose.q, [0, tall / 2, 0]);
        const ons: number[] = [];
        for (let on = step; Math.abs(lim.turnDeg + on) <= lim.turnMostDeg; on += step) ons.push(on);
        for (let on = -step; Math.abs(lim.turnDeg + on) <= lim.turnMostDeg; on -= step) ons.push(on);
        expect(ons.length, `${name} ${t}`).toBeGreaterThan(0);
        for (const on of ons) {
          const q = times(turnAboutY(on), thing.pose.q);
          const h = turnedBy(q, [0, tall / 2, 0]);
          const turned = { ...thing, pose: { p: [p[0] + half[0] - h[0], p[1] + half[1] - h[1], p[2] + half[2] - h[2]] as [number, number, number], q } };
          const gap = posedApart(turned, bytes, skins, rest);
          if (has(apartFaults(gap, lim), /comes within .* of the box of/)) nearerWhenTurned += 1;
          if (Math.abs(gap.leastM - apart.leastM) > lim.apartM / 100) gapMoved += 1;
          // whatever the turn leaves: the guard tells the turned head as soon as the gap asked is wider than the one it has, and not while it is half of it (take 19: with few thick roots no turn inside the most brings the left head inside the data's gap, so the showing no longer rests on one that does)
          expect(has(apartFaults(gap, { ...lim, apartM: gap.leastM + lim.apartM }), /comes within .* of the box of/), `${name} ${t} turned on by ${on}`).toBe(true);
          expect(has(apartFaults(gap, { ...lim, apartM: gap.leastM / 2 }), /comes within .* of the box of/), `${name} ${t} turned on by ${on}`).toBe(false);
        }
        expect(has(apartFaults(apart, { ...lim, reachM: lim.reachM / 2 }), /from the middle of its box/), `${name} ${t}`).toBe(true);
        expect(has(apartFaults(apart, { ...lim, turnDeg: Math.sign(lim.turnDeg) * (lim.turnMostDeg + step) }), /beyond the layout's turn/), `${name} ${t}`).toBe(true);
        expect(has(apartFaults(apart, { ...lim, turnDeg: lim.turnDeg + step / 2 }), /no whole count of the scan's step/), `${name} ${t}`).toBe(true);
      }
    }
    // the turn moves the gap, so the copies are no copies of the head as it lies; how many of them come inside the data's own gap is the shape's and is asked of none (five steps on did until take 18; none does since take 19)
    expect(gapMoved).toBeGreaterThan(0);
    expect(nearerWhenTurned).toBeGreaterThanOrEqual(0);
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
