// The bed under the water beside the paved way (the deputy's notes n3308 and n3311, Dec 8, 2026: "the bed beside
// the causeway" is built in the place of its stand-in). The layout has it as a thing of a floor kind that the
// config names as no floor: "drawn, as the bottom that is seen through the water", never walked. `bed.py` makes
// its one file, a sheet of silt with a few broken stones, and the table names it under `beds`; `head.ts` sets
// it at the foot of its own box. Held here: the table against the layout and the config; the file against its
// record and the data's numbers; the thing to draw against its box, the things that stand in the water on it
// and the laid heads; and the drawing, which holds the model once and no stand-in of its part. Each guard is
// shown to fail on a broken copy.
// The bed is a RECORDED STAND-IN (the lead's ruling of Dec 9, 2026, 7:18 PM MT; the deputy's note n3729 of Dec 10,
// 2026): `bed.py` is a script without Blender and bakes no height or normal map, so the row of the part reads
// stand-in and not built. The made file is drawn all the same and carries the flag of a stand-in while its row
// reads so (`readsStandIn`): the `standins` view marks it and the picture's flag counts it. Held here too: the
// flag against the row, both ways.
// Added Dec 11, 2026 (the lead's word of 6:30 AM MT on row 9; the deputy's notes n4119 and n4121): one first-pass
// take of the bed by a headless Blender script on the bake branch (`bed_bake.py`), which models the silt and the
// stones and bakes a normal map for each and a height map of the silt. No line above is changed by it: the flag
// still follows the row's word. Held here too, for a row that reads built: the row names the script, its branch
// and its commit, the record names the same script, each skin of the file has its normal map inside the file, and
// the height map lies in the repo as its record has it; a cut copy of the height map is told.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { flaggedOf, standInsOf } from '../../../core/draw.ts';
import { makeState } from '../../../walk/state.ts';
import type { LayoutSolid } from '../../../walk/sources.ts';
import { drawn, ROOT, SEED, sources, world } from '../../../../tests/scenes/checks.ts';
import { areaOf, partOf, solidOf } from '../../area.ts';
import { standInOf } from '../../standins.ts';
import { UNIT } from '../system.ts';
import { bedFaults, readGlb, writeGlb, type BedLimits } from './checks.ts';
import { bed, bedRecord, bedSolids, builtHeads, fallenHeadSolids, fallenPose, filesFaults, headTable, plinthSolids, readsStandIn, tierNames } from './head.ts';
import rows from '../parts.json';

const TIERS = tierNames(sources);
const data = JSON.parse(readFileSync(join(ROOT, 'pipeline', 'blender', UNIT, 'sample', 'head.json'), 'utf8')) as { numbers: Record<string, { v: unknown }>; materials: { fallenStone: string; moundSilt: string } };
const BED = data.numbers.bed.v as { gridM: number; dipMostM: number; nearM: number; farM: number; stones: number; stoneUnderTopM: number; ending: string };
const area = areaOf(sources, UNIT);
const build = (sources.config.units as unknown as Record<string, { build: { noFloor?: string[]; kinds: { floors: string[]; waters: string[] } } }>)[UNIT].build;
const hosted = (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb;
const names = Object.keys(headTable.beds ?? {});
const has = (faults: string[], pattern: RegExp): boolean => faults.some((f) => pattern.test(f));
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const bytesOf = (file: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, file)));
const sized = area.solids.filter((s) => s.size !== undefined);
const top = (s: LayoutSolid): number => s.centre[1] + (s.size?.[1] ?? 0) / 2;
const foot = (s: LayoutSolid): number => s.centre[1] - (s.size?.[1] ?? 0) / 2;
/** Half a box's plan along the layout's x and z, a turned box by the bounds of its turned plan. */
const plan = (s: LayoutSolid): [number, number] => {
  const t = ((s.turn_y_deg ?? 0) * Math.PI) / 180;
  const [c, si] = [Math.abs(Math.cos(t)), Math.abs(Math.sin(t))];
  return [((s.size?.[0] ?? 0) / 2) * c + ((s.size?.[2] ?? 0) / 2) * si, ((s.size?.[0] ?? 0) / 2) * si + ((s.size?.[2] ?? 0) / 2) * c];
};
const over = (a: LayoutSolid, b: LayoutSolid): boolean => Math.abs(a.centre[0] - b.centre[0]) < plan(a)[0] + plan(b)[0] && Math.abs(a.centre[2] - b.centre[2]) < plan(a)[1] + plan(b)[1];
const waters = sized.filter((s) => build.kinds.waters.includes(s.kind));
const WATER = Math.min(...waters.map(top));
/** The beds of the area as the layout and the config have them: a thing of a floor kind whose top lies under the lowest water's top and whose plan a water covers. */
const due = sized.filter((s) => build.kinds.floors.includes(s.kind) && top(s) < WATER && waters.some((w) => over(s, w)));
/** The things that stand in the water on a bed: their plan over its plan, their top over its top, their foot not over the water's top. */
const standsOn = (s: LayoutSolid): LayoutSolid[] => sized.filter((o) => o !== s && !waters.includes(o) && over(s, o) && top(o) > top(s) && foot(o) <= WATER);
const WAY = area.path.reduce((sum, point) => sum + point.p[0], 0) / area.path.length;
/** Where the scene lays the fallen heads that stand on a bed, off the middle of their boxes (`fallenPose`), each with half the diagonal of its box's plan as its reach. */
const laidOn = (s: LayoutSolid): BedLimits['laid'] => fallenHeadSolids(sources).filter((o) => standsOn(s).some((x) => x.name === o.name)).map((o) => {
  const pose = fallenPose(o.centre[0] < WAY ? -1 : 1);
  return { name: `${o.name} (as laid)`, at: [o.centre[0] + pose.outXM, o.centre[2] + pose.outZM] as const, reachM: Math.hypot((o.size?.[0] ?? 0) / 2, (o.size?.[2] ?? 0) / 2) };
});
const limitsOf = (s: LayoutSolid): BedLimits => ({ water: WATER, dipMostM: BED.dipMostM, nearM: BED.nearM, stoneUnderTopM: BED.stoneUnderTopM, materials: [data.materials.moundSilt, data.materials.fallenStone], stands: standsOn(s), laid: laidOn(s) });

describe('the bed under the water beside the paved way', () => {
  it('stands in the table for every bed of the layout and for no other thing: a thing of a floor kind under the water that the config names as no floor', () => {
    expect(names.length).toBeGreaterThan(0);
    expect(names).toEqual(due.map((s) => s.name));
    expect(bedSolids(sources).map((s) => s.name)).toEqual(names);
    for (const name of names) expect(build.noFloor ?? [], name).toContain(name);
    expect(() => bedRecord('no such bed')).toThrow(/no record of the bed/);
  });

  it('has its one file as its record has it, with the data\'s numbers and the box\'s own sizes; a cut file is told', () => {
    for (const name of names) {
      const solid = solidOf(area, name);
      const record = bedRecord(name);
      const bytes = bytesOf(record.file);
      expect(record.layoutSolid, name).toBe(name);
      expect(record.file.endsWith(`.${BED.ending}`), name).toBe(true);
      expect(bytes.length, name).toBe(record.bytes);
      expect(sha(bytes), name).toBe(record.sha256);
      expect(sha(bytes.slice(0, bytes.length - 4)), name).not.toBe(record.sha256);
      expect(bytes.length / (1024 * 1024), name).toBeLessThan(hosted);
      expect(record.bed.tallM, name).toBe(solid.size?.[1]);
      expect(record.bed.halfM, name).toEqual([(solid.size?.[0] ?? 0) / 2, (solid.size?.[2] ?? 0) / 2]);
      expect([record.bed.dipMostM, record.bed.nearM, record.bed.farM, record.bed.stones, record.bed.stoneUnderTopM], name).toEqual([BED.dipMostM, BED.nearM, BED.farM, BED.stones, BED.stoneUnderTopM]);
      expect(record.bed.flatBeside, name).toBe(standsOn(solid).length);
      expect(record.bed.flatUnder, name).toBe(laidOn(solid).length);
      const glb = readGlb(bytes);
      expect((glb.json.meshes ?? []).map((mesh) => ({ material: glb.json.materials?.[mesh.primitives[0].material ?? -1]?.name, triangles: (glb.json.accessors?.[mesh.primitives[0].indices ?? -1]?.count ?? 0) / 3, points: glb.json.accessors?.[mesh.primitives[0].attributes.POSITION]?.count })), name).toEqual(record.meshes);
      // a point every gridM or nearer: the sheet alone has that many
      expect(record.meshes[0].points, name).toBeGreaterThanOrEqual((Math.ceil((solid.size?.[0] ?? 0) / BED.gridM) + 1) * (Math.ceil((solid.size?.[2] ?? 0) / BED.gridM) + 1));
    }
  });

  it('is set at the foot of its own box, never scaled, its one file at every tier; the silt covers the whole plan under the box\'s top, lies at the top beside what stands in the water on it and under the laid heads, and the whole lies under the water; each broken copy is told', () => {
    for (const name of names) {
      const solid = solidOf(area, name);
      const record = bedRecord(name);
      const bytes = bytesOf(record.file);
      const part = partOf(UNIT, name);
      const lim = limitsOf(solid);
      expect(lim.stands.length, name).toBeGreaterThan(0);
      const thing = bed(sources, name);
      expect(thing.pose.p, name).toEqual([solid.centre[0], foot(solid), solid.centre[2]]);
      expect(filesFaults(thing, sources), name).toEqual([]);
      expect(new Set(Object.values(thing.files ?? {})), name).toEqual(new Set([record.file]));
      for (const t of TIERS) expect(bed(sources, name, t).file, `${name} ${t}`).toBe(record.file);
      const faults = (of = thing, limits = lim, from = bytes): string[] => bedFaults(of, from, solid, UNIT, part, record.file, limits, readsStandIn(part));
      expect(faults(), name).toEqual([]);
      // the flag is the row's word: a bed that carries the other flag is told, and so is the same bed held to a row that reads the other way
      expect(has(faults({ ...thing, standIn: !thing.standIn }), /the flag of a stand-in/), name).toBe(true);
      expect(has(bedFaults(thing, bytes, solid, UNIT, part, record.file, lim, !readsStandIn(part)), /the flag of a stand-in/), name).toBe(true);
      const p = thing.pose.p;
      const moved = (by: readonly number[]) => ({ ...thing, pose: { ...thing.pose, p: [p[0] + by[0], p[1] + by[1], p[2] + by[2]] as [number, number, number] } });
      expect(has(faults(moved([0, 0.05, 0])), /stand out of its box/), name).toBe(true);
      expect(has(faults(moved([0, -0.05, 0])), /does not reach the top of its box/), name).toBe(true);
      expect(has(faults(moved([0.5, 0, 0])), /does not reach the four sides/), name).toBe(true);
      expect(has(faults({ ...thing, pose: { p, q: [Math.sin(0.1), 0, 0, Math.cos(0.1)] } }), /does not lie flat/), name).toBe(true);
      expect(has(faults({ ...thing, pose: { p, q: [0, 0, 0, 2] } }), /would scale the model/), name).toBe(true);
      expect(has(faults({ ...thing, piece: 'a piece' }), /not the whole of its own part/), name).toBe(true);
      expect(has(faults({ ...thing, file: `${record.file}.other` }), /does not name the file of its record/), name).toBe(true);
      expect(has(faults(thing, { ...lim, materials: [lim.materials[1], lim.materials[1]] }), /should hold the silt and the broken stone/), name).toBe(true);
      expect(has(faults(thing, { ...lim, dipMostM: BED.dipMostM / 4 }), /fall further under the box's top/), name).toBe(true);
      expect(has(faults(thing, { ...lim, nearM: BED.farM + 1 }), /falls away beside/), name).toBe(true);
      expect(has(faults(thing, { ...lim, stoneUnderTopM: solid.size?.[1] ?? 0 }), /a broken stone stands nearer the box's top/), name).toBe(true);
      expect(has(faults(thing, { ...lim, water: top(solid) }), /does not lie under the water/), name).toBe(true);
      // a copy of the file that lacks the sheet's first two faces: a hole in the bed
      const glb = readGlb(bytes);
      const faces = glb.json.accessors?.[glb.json.meshes?.[0].primitives[0].indices ?? -1];
      expect(faces, name).toBeDefined();
      if (faces) {
        faces.byteOffset = (faces.byteOffset ?? 0) + 6 * 2;
        faces.count -= 6;
      }
      expect(has(faults(thing, lim, writeGlb(glb)), /does not cover the plan of its box once/), name).toBe(true);
      expect(has(faults(thing, lim, bytes.slice(0, 8)), /./), name).toBe(true);
    }
  });

  it('is drawn once, as its model, after the plinths and before the fallen heads, and no stand-in of its part is drawn with it', () => {
    const heads = builtHeads(sources);
    const parts = names.map((name) => partOf(UNIT, name));
    const after = 1 + (Object.keys(headTable.others ?? {}).length) + plinthSolids(sources).length;
    expect(heads.slice(after, after + names.length).map((h) => h.part)).toEqual(parts);
    const list = drawn(UNIT, makeState(world, SEED, UNIT));
    for (const name of names) {
      const part = partOf(UNIT, name);
      expect(list.filter((t) => t.is === 'model' && t.part === part), name).toEqual([bed(sources, name)]);
      expect(standInsOf(list).filter((s) => s.part === part), name).toEqual([]);
      // the layout's own stand-in of the thing bears the same part: drawn beside the model it would be found
      expect(standInOf(UNIT, solidOf(area, name)).part, name).toBe(part);
    }
  });

  it('carries the flag of a stand-in exactly while its row reads stand-in: the standins view marks the made file, and the flag follows the row both ways', () => {
    const madeBy = (sources.config.tools as unknown as { parts: { madeBy: Record<string, string[]>; scriptMade: string } }).parts;
    const waits = Object.keys(madeBy.madeBy)[0];
    const built = Object.keys(madeBy.madeBy).find((state) => madeBy.madeBy[state].includes(madeBy.scriptMade))!;
    // the word the scene's code reads is the config's first state, and no other
    expect(waits).toBe('stand-in');
    expect(built).not.toBe(waits);
    const stateOf = (part: string): string | undefined => rows.parts.find((row) => row.id === part)?.state;
    const list = drawn(UNIT, makeState(world, SEED, UNIT));
    for (const name of names) {
      const part = partOf(UNIT, name);
      expect(stateOf(part), name).toBeDefined();
      expect(readsStandIn(part), name).toBe(stateOf(part) === waits);
      expect(bed(sources, name).standIn, name).toBe(stateOf(part) === waits);
      // among the things the standins view marks and the picture's flag counts exactly while the row reads stand-in
      expect(flaggedOf(list).filter((t) => t.part === part).length, name).toBe(stateOf(part) === waits ? 1 : 0);
      // a row turned round turns the flag round
      expect(readsStandIn(part, { parts: rows.parts.map((r) => (r.id === part ? { ...r, state: stateOf(part) === waits ? built : waits } : r)) }), name).toBe(stateOf(part) !== waits);
      // the row says how the bed was made: by no script of the register's kind and by no code planned by the kit, with the script without Blender among its files
      const row = rows.parts.find((r) => r.id === part)! as { state: string; madeOf: { by: string; files: string[]; script?: unknown } };
      if (row.state === waits) {
        expect(madeBy.madeBy[waits], name).toContain(row.madeOf.by);
        expect(row.madeOf.script, name).toBeUndefined();
        expect(row.madeOf.files, name).toContain(bedRecord(name).file);
        expect(row.madeOf.files.some((f) => f.endsWith('/bed.py')), name).toBe(true);
      } else {
        // added Dec 11, 2026: a row that reads built says which script modelled and baked the bed, and the record says the same
        const script = row.madeOf.script as { branch?: string; commit?: string; path?: string } | undefined;
        const baked = (bedRecord(name) as unknown as { bake?: { script: string; branch: string; numbers: string; normalMaps: { material: string; sizePx: number }[]; heightMap: { file: string; bytes: number; sha256: string } } }).bake;
        expect(row.madeOf.by, name).toBe(madeBy.scriptMade);
        expect(script?.branch ?? '', name).toMatch(/^agent\/[a-z0-9-]+$/);
        expect(script?.commit ?? '', name).toMatch(/^[0-9a-f]{7,40}$/);
        expect(baked, name).toBeDefined();
        if (!baked) continue;
        expect([script?.path, script?.branch], name).toEqual([baked.script, baked.branch]);
        for (const f of [bedRecord(name).file, baked.heightMap.file, baked.numbers]) expect(row.madeOf.files, `${name} ${f}`).toContain(f);
        // each skin of the file carries its own normal map inside the file, in the order of the skins
        const made = readGlb(bytesOf(bedRecord(name).file)).json as unknown as { materials?: { name?: string; normalTexture?: { index: number } }[]; textures?: { source?: number }[]; images?: { bufferView?: number; mimeType?: string }[] };
        expect(baked.normalMaps.map((m) => m.material), name).toEqual([data.materials.moundSilt, data.materials.fallenStone]);
        for (const m of made.materials ?? []) {
          const picture = made.images?.[made.textures?.[m.normalTexture?.index ?? -1]?.source ?? -1];
          expect(picture?.bufferView, `${name} ${m.name}`).toBeDefined();
          expect(picture?.mimeType, `${name} ${m.name}`).toBe('image/png');
        }
        // the height map lies in the repo as the record has it; a cut copy is told
        const high = bytesOf(baked.heightMap.file);
        expect([high.length, sha(high)], name).toEqual([baked.heightMap.bytes, baked.heightMap.sha256]);
        expect(sha(high.slice(0, high.length - 4)), name).not.toBe(baked.heightMap.sha256);
      }
    }
    expect(readsStandIn('causeway.no-such-part')).toBe(false);
  });
});
