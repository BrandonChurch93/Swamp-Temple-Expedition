// A TRIAL on the branch agent/scenes-near-farend (the lead's note n2340, Dec 4, 2026, 3:55 AM MT, point 4): thin
// bare limbs with moss at the top edge of the look picture's frame. The trunk of the unit that stands nearest
// ahead of the camera of the view the config names, on each side of its line, reaches a limb to the place of the
// frame the config gives (`units.boardwalk.build.lookLimbs`), and moss hangs from the length of it that the camera
// sees, never lower over the water than the config lets it. The camera and the trunks are the layout's; no number
// stands here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { farEndOf, type Seen } from '../../../tests/scenes/far-end.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { builtModels, type ModelTable } from './models.ts';
import { UNIT } from './system.ts';

interface LookLimbs { view: string; moss: string; across01: [number, number]; down01: [number, number]; ends01: [number, number]; endDown01: number; lengthM: number; endAboveWaterM: number }
interface Solid { name: string; kind: string; centre: number[] }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ world: { layout: { path: string } }; units: Record<string, { build: { models: string; lookLimbs: LookLimbs } }> }>('config', 'showcase.json');
const build = config.units[UNIT].build;
const limbs = build.lookLimbs;
const far = farEndOf(UNIT, 'lookLimbs');
const area = json<{ areas: { unit?: string; water_level_y: number; solids: Solid[] }[] }>(config.world.layout.path).areas.filter((a) => a.unit === UNIT)[0];
const table = json<ModelTable>(build.models);
const things = builtModels(table, build.models);
const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** How far ahead of the camera a solid's middle stands, and how far to its right. */
const from = (s: Solid): { ahead: number; right: number } => {
  const v = s.centre.map((c, i) => c - far.p[i]);
  return { ahead: v[0] * far.ahead[0] + v[1] * far.ahead[1] + v[2] * far.ahead[2], right: v[0] * far.right[0] + v[1] * far.right[1] + v[2] * far.right[2] };
};
/** The trunk of the unit nearest ahead of the camera on a side of its line (-1 left, 1 right). */
const trunkOn = (side: number): Solid | undefined => area.solids
  .filter((s) => s.kind === 'tree' && from(s).ahead > 0 && from(s).right * side > 0)
  .sort((a, b) => from(a).ahead - from(b).ahead)[0];
/** Every corner of every triangle of the one built file of a part. */
function cornersOf(part: string): number[][] {
  const files = things.filter((thing) => thing.part === part);
  if (files.length !== 1) throw new Error(`${part} has ${files.length} built files.`);
  const tris = trianglesOf(readGlb(resolve(ROOT, files[0].file)));
  const out: number[][] = [];
  for (let i = 0; i < tris.length; i += 3) out.push([tris[i], tris[i + 1], tris[i + 2]]);
  return out;
}
const inBand = (at: Seen | undefined): at is Seen => at !== undefined && far.outside(at) <= 0;
const flat = (a: number[], b: number[]): number => Math.hypot(a[0] - b[0], a[2] - b[2]);

/** The points of a trunk's bark that the camera sees inside the band, further from the trunk's middle line than half the limb's length: the seen length of its look limb. */
const seenLimb = (trunk: Solid, bark: number[][]): number[][] => bark.filter((p) => flat(p, trunk.centre) > limbs.lengthM / 2 && inBand(far.seen(p)));
/** What is wrong with a look limb: an empty list where its end stands at the place of the frame the config gives. */
function limbFaults(trunk: Solid, side: number, bark: number[][]): string[] {
  const faults: string[] = []; const end = limbs.ends01[side < 0 ? 0 : 1];
  const seen = seenLimb(trunk, bark);
  if (seen.length === 0) return [`${trunk.name}: the camera sees no limb inside the band`];
  // The end: a point of the limb within its own thickness of the place, across and down the frame.
  const near = (p: number[]): number => { const at = far.seen(p) as Seen; return Math.hypot(at.across - end, at.down - limbs.endDown01); };
  const tip = seen.reduce((a, b) => (near(a) <= near(b) ? a : b));
  const width = limbs.down01[1] - limbs.down01[0];
  if (near(tip) > width / 10) faults.push(`${trunk.name}: the limb ends ${near(tip).toFixed(3)} of the frame from its place`);
  if (Math.abs(flat(tip, trunk.centre) - limbs.lengthM) > limbs.lengthM / 4) faults.push(`${trunk.name}: the end stands ${flat(tip, trunk.centre).toFixed(2)} m from the trunk`);
  return faults;
}
/** The moss that hangs under the seen length of a look limb: the points of the moss the camera sees inside the band, under a seen point of the limb. */
function mossUnder(limb: number[][], moss: number[][]): number[][] {
  const reach = limbs.lengthM / 20;
  return moss.filter((p) => inBand(far.seen(p)) && limb.some((l) => flat(p, l) < reach && p[1] <= l[1] + reach));
}
/** What is wrong with the moss of a look limb: none where none hangs under it, or where a strand ends lower over the water than the config lets it. */
function mossFaults(trunk: Solid, limb: number[][], moss: number[][]): string[] {
  const hung = mossUnder(limb, moss);
  if (hung.length === 0) return [`${trunk.name}: no moss hangs under the limb the camera sees`];
  const lowest = hung.reduce((a, b) => Math.min(a, b[1]), Infinity) - area.water_level_y;
  return lowest < limbs.endAboveWaterM - limbs.lengthM / 1000 ? [`${trunk.name}: moss ends ${lowest.toFixed(2)} m over the water`] : [];
}

describe('thin limbs with moss at the top edge of the look picture (a trial)', () => {
  const sides = [-1, 1]; const trunks = sides.map(trunkOn);
  const mossPart = table.parts.filter((row) => row.materials.includes(limbs.moss)).map((row) => row.part);

  it('names a band and two ends inside the frame of its view, and finds a trunk of the unit ahead of the camera on each side', () => {
    for (const span of [limbs.across01, limbs.down01]) {
      expect(span[0]).toBeGreaterThanOrEqual(0);
      expect(span[1]).toBeLessThanOrEqual(1);
      expect(span[1]).toBeGreaterThan(span[0]);
    }
    for (const end of limbs.ends01) expect(far.outside({ across: end, down: limbs.endDown01 })).toBeLessThan(0);
    expect(limbs.ends01[1]).toBeGreaterThan(limbs.ends01[0]);
    expect(trunks.every((trunk) => trunk !== undefined)).toBe(true);
    expect(new Set(trunks.map((trunk) => trunk?.name)).size).toBe(sides.length);
    expect(mossPart.length).toBe(1);
  });

  it('ends each limb at its place of the frame, and finds a copy of the trunk without the limb and one with the limb pushed aside', () => {
    sides.forEach((side, k) => {
      const trunk = trunks[k] as Solid; const bark = cornersOf(`${UNIT}.${slug(trunk.name)}`);
      expect(limbFaults(trunk, side, bark)).toEqual([]);
      // The broken copies: the trunk without what reaches out of it, and the limb pushed a fifth of the band across the frame.
      expect(limbFaults(trunk, side, bark.filter((p) => flat(p, trunk.centre) <= limbs.lengthM / 2)).length).toBeGreaterThan(0);
      const push = far.right.map((v) => v * side * (limbs.across01[1] - limbs.across01[0]) / 5 * 2 * far.half * far.aspect * from(trunk).ahead);
      const pushed = bark.map((p) => (flat(p, trunk.centre) > limbs.lengthM / 2 ? p.map((c, i) => c + push[i]) : p));
      expect(limbFaults(trunk, side, pushed).length).toBeGreaterThan(0);
    });
  });

  it('hangs moss under each limb where the camera sees it, none too low over the water, and finds a copy with no moss there and one with the moss let down', () => {
    const moss = cornersOf(mossPart[0]);
    sides.forEach((_side, k) => {
      const trunk = trunks[k] as Solid; const limb = seenLimb(trunk, cornersOf(`${UNIT}.${slug(trunk.name)}`));
      expect(mossFaults(trunk, limb, moss)).toEqual([]);
      const hung = new Set(mossUnder(limb, moss));
      expect(mossFaults(trunk, limb, moss.filter((p) => !hung.has(p))).length).toBeGreaterThan(0);
      // The moss let down: what hangs under the limb, lowered until its lowest end stands under the least height over the water.
      let lowest = Infinity; hung.forEach((p) => { lowest = Math.min(lowest, p[1] - area.water_level_y); });
      const drop = lowest - limbs.endAboveWaterM + limbs.lengthM / 20;
      expect(mossFaults(trunk, limb, moss.map((p) => (hung.has(p) ? [p[0], p[1] - drop, p[2]] : p))).length).toBeGreaterThan(0);
    });
  });
});
