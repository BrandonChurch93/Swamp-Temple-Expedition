// The crown of the giant tree of the heart and the low boughs that hang under it, as the page draws them: each as
// its made file where the folder's `parts.json` hands it in. The crown's place is the layout's trunk, with the
// bake's lower edge and width; it and the boughs stop nobody and go down with the temple; no leaf of the boughs
// hangs lower than the walker's eye and the bake's clear height. Each check fails on a broken copy of what it guards.
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type DrawThing } from '../../core/draw.ts';
import { pointsOf, readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { areaOf, boundsOf, partId, slotAt, statesOf } from '../logrun/blockout.ts';
import { FAR_UNITS } from '../logrun/checks.ts';
import { bake, crown, crownFaults, crownShape, crownStandIns, hung, hungOf, madeFaults, madeOf, trunkOf, trunkTop } from './crown.ts';
import rows from './parts.json';
import { drawing } from './draw.ts';
import { mechanism, system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const top = boundsOf(areaOf(sources, UNIT)).max[1];
/** The crown's place as the grey shape the made file is held to, among the stand-ins the page draws at rest. */
const atRest = (): ReturnType<typeof standInsOf> => [...standInsOf(drawing.draw(undefined, 0, world)), ...crownStandIns(sources)];
/** The escape: the last of the far units, where the temple goes down. */
const ESCAPE = FAR_UNITS(sources).slice(-1)[0];
const config = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { repo: { hostedFileMaxMb: number }; walk: { eyeHeightM: number }; units: Record<string, { build: { models: string } }> };
/** The path of the bake's table, from the root of the repo: the config's. The files the table names lie beside it. */
const tablePath = config.units[UNIT].build.models;
const folder = resolve(ROOT, tablePath, '..');
/** What `crown.ts` imports as its table, as a path from the root of the repo. */
const importedTable = (code: string): string[] => [...code.matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));

/** Every point of a file, in the layout's frame: the points of each node that holds a mesh. */
const allPoints = (glb: Glb): number[][] => {
  const nodes = glb.json.nodes ?? [];
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  return nodes.flatMap((node, i) => (children.has(i) ? [] : pointsOf(glb, node.name ?? '')));
};

describe('the crown of the giant tree of the heart', () => {
  it('is drawn once, on the layout\'s trunk, up to the trunk\'s top and no higher than the area, with the bake\'s lower edge and width', () => {
    expect(crownFaults(sources, atRest(), top)).toEqual([]);
    expect(trunkTop(trunkOf(sources))).toBe(top);
    expect(crown.part).toBe(partId(UNIT, crown.name));
    expect(bake.unit).toBe(UNIT);
  });
  it('fails on a broken copy: a crown raised, one moved off the trunk, one narrower, one hanging lower, one drawn twice, none drawn', () => {
    const list = atRest();
    const mine = list.find((s) => s.part === crown.part)!;
    const others = list.filter((s) => s !== mine);
    const moved = (dx: number, dy: number) => [...others, { ...mine, pose: { ...mine.pose, p: [mine.pose.p[0] + dx, mine.pose.p[1] + dy, mine.pose.p[2]] as [number, number, number] } }];
    expect(crownFaults(sources, moved(0, 1), top)).not.toEqual([]);
    expect(crownFaults(sources, moved(crownShape(sources).size[0], 0), top)).not.toEqual([]);
    expect(crownFaults(sources, [...others, ...crownStandIns(sources, { ...bake.crown, leftM: bake.crown.leftM / 2 })], top)).not.toEqual([]);
    expect(crownFaults(sources, [...others, ...crownStandIns(sources, { ...bake.crown, lowerEdgeM: bake.crown.lowerEdgeM - 1 })], top)).not.toEqual([]);
    expect(crownFaults(sources, [...list, mine], top)).not.toEqual([]);
    expect(crownFaults(sources, others, top)).not.toEqual([]);
    // A bake whose shape passes what it measured is caught too.
    expect(crownFaults(sources, list, top, { ...bake.crown, built: { ...bake.crown.built, highestM: bake.crown.topM + 1 } })).not.toEqual([]);
  });
  it('is no solid and no floor: nothing of the walk is named for it, at rest or moving', () => {
    const named = (id: string): boolean => id === crown.part || id === crown.name;
    expect(world.ground.solids.filter((s: { id: string }) => named(s.id))).toEqual([]);
    expect(world.ground.floors.filter((f: { id: string }) => named(f.id))).toEqual([]);
    for (const state of statesOf(world.table, sources, UNIT)) {
      expect(system.moving!(slotAt(mechanism, world, sources.config.seed, state.id), 0, world).shapes.filter((m) => named(m.id)), state.id).toEqual([]);
    }
  });
  it('is drawn at every state of the heart and of the escape as its made file, once, with the low boughs, and goes down with the temple by the metres the temple is down; a grey crown, one drawn twice, none, one that stays up and a row that does not name the file are caught', () => {
    expect(madeOf(sources, crown.part)).toBeDefined();
    expect(hung.length).toBeGreaterThan(0);
    expect(hungOf(sources).map((m) => m.part)).toEqual(hung.map((h) => h.part));
    for (const state of [...statesOf(world.table, sources, UNIT), ...statesOf(world.table, sources, ESCAPE)]) {
      const slot = slotAt(mechanism, world, sources.config.seed, state.id);
      const list = drawing.draw({ ...slot, sink: undefined }, 0, world);
      expect(madeFaults(sources, list), state.id).toEqual([]);
      expect(standInsOf(list).filter((t) => t.part === crown.part || hung.some((h) => h.part === t.part)), state.id).toEqual([]);
    }
    const rest = mechanism.rest(world);
    const downM = 3;
    const down: readonly DrawThing[] = drawing.draw({ ...rest, sink: { ...(rest.sink ?? {}), downM } as NonNullable<typeof rest.sink> }, 0, world);
    expect(madeFaults(sources, down, downM)).toEqual([]);
    // The broken copies: a crown that stays up while the temple goes down; a grey crown; one drawn twice; none; boughs left out.
    const up: readonly DrawThing[] = drawing.draw(undefined, 0, world);
    const model = up.find((t) => 'part' in t && t.part === crown.part)!;
    const others = up.filter((t) => t !== model);
    expect(madeFaults(sources, up, downM)).not.toEqual([]);
    expect(madeFaults(sources, [...others, ...crownStandIns(sources)])).not.toEqual([]);
    expect(madeFaults(sources, [...up, model])).not.toEqual([]);
    expect(madeFaults(sources, others)).not.toEqual([]);
    expect(madeFaults(sources, up.filter((t) => !('part' in t) || !hung.some((h) => h.part === t.part)))).not.toEqual([]);
    // A list of parts whose crown's row does not name the made file hands nothing in: the crown stays grey.
    const unnamed = { parts: rows.parts.map((row) => (row.id === crown.part ? { ...row, madeOf: { ...row.madeOf, files: row.madeOf.files.filter((f) => !f.endsWith('.glb')) } } : row)) };
    expect(madeOf(sources, crown.part, 0, unnamed)).toBeUndefined();
  });
  it('hangs the low boughs over the walker: no thing of the layout, each a row of the table, no point lower than the eye and the bake\'s clear height over the floor, none outside the area; a point at the eye is caught', () => {
    const area = areaOf(sources, UNIT) as unknown as { floor_y: number; solids: { name: string }[] };
    const bounds = boundsOf(areaOf(sources, UNIT));
    const lowFaults = (points: number[][], part: string): string[] => points.filter((p) => p[1] < bake.boughs.clearM - 1e-4).slice(0, 1).map((p) => `${part}: a point hangs at y ${p[1]}, under the clear height y ${bake.boughs.clearM}`);
    expect(bake.boughs.clearM).toBeGreaterThan(area.floor_y + config.walk.eyeHeightM);
    for (const d of bake.dressing) {
      const row = bake.parts.find((r) => r.part === d.part);
      expect(row, d.part).toBeDefined();
      expect(d.part).toBe(partId(UNIT, d.name));
      expect(area.solids.some((s) => partId(UNIT, s.name) === d.part), d.part).toBe(false);
      expect(area.solids.some((s) => s.name === d.at), d.at).toBe(true);
      const points = allPoints(readGlb(resolve(folder, row!.file)));
      expect(points.length).toBeGreaterThan(0);
      expect(lowFaults(points, d.part)).toEqual([]);
      for (const p of points) [0, 1, 2].forEach((i) => { if (p[i] < bounds.min[i] || p[i] > bounds.max[i]) throw new Error(`${d.part}: a point stands outside the area on axis ${i}: ${p[i]}`); });
      // The broken copy: one point more at the walker's eye.
      expect(lowFaults([...points, [0, area.floor_y + config.walk.eyeHeightM, 0]], d.part)).not.toEqual([]);
    }
  });
  it('keeps the openings for the light clear of leaves: no point of a leaf of the crown or of the boughs stands in an opening the table names; a leaf point put on an opening\'s line is caught', () => {
    const gaps = (bake as unknown as { lightGaps: { openings: { through: number[]; acrossM: number }[]; along: number[]; clearOf: string[] } }).lightGaps;
    expect(gaps.openings.length).toBeGreaterThan(0);
    const long = Math.hypot(...gaps.along); const d = gaps.along.map((v) => v / long);
    /** How far a point stands from an opening's line. */
    const off = (p: number[], through: number[]): number => { const q = p.map((v, k) => v - through[k]); const t = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; return Math.hypot(...q.map((v, k) => v - t * d[k])); };
    const shut = (points: number[][], file: string): string[] => gaps.openings.flatMap((o, i) => points.filter((p) => off(p, o.through) < o.acrossM / 2 - 2e-3).slice(0, 1).map((p) => `${file}: a leaf point at ${p} stands in opening ${i}`));
    for (const made of bake.parts) {
      const glb = readGlb(resolve(folder, made.file)); const nodes = glb.json.nodes ?? []; const children = new Set(nodes.flatMap((node) => node.children ?? []));
      const leaves = nodes.flatMap((node, i) => (children.has(i) ? [] : pointsOf(glb, node.name ?? '', (m) => gaps.clearOf.includes(m))));
      expect(leaves.length).toBeGreaterThan(0);
      expect(shut(leaves, made.file)).toEqual([]);
      // The broken copy: one leaf point more on the first opening's line.
      expect(shut([...leaves, gaps.openings[0].through], made.file)).not.toEqual([]);
    }
  });
  it('has each made file beside its table, and it is the file the table names, byte for byte in its length, and a table with another length is caught', () => {
    for (const made of bake.parts) {
    const rows = [made];
    expect(rows.length).toBe(1);
    const file = resolve(folder, rows[0].file);
    const faults = (bytes: number): string[] => (statSync(file).size === bytes ? [] : [`${rows[0].file}: ${statSync(file).size} bytes on disk, ${bytes} in the table`]);
    expect(faults(rows[0].bytes)).toEqual([]);
    expect(faults(rows[0].bytes + 1)).not.toEqual([]);
    const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
    expect(sha(readFileSync(file))).toBe(rows[0].sha256);
    // The broken copy: a file with one byte changed is not the file the table names.
    const other = new Uint8Array(readFileSync(file));
    other[other.length - 1] ^= 1;
    expect(sha(other)).not.toBe(rows[0].sha256);
    expect(statSync(file).size).toBeLessThan(config.repo.hostedFileMaxMb * 1024 * 1024);
    }
    expect(bake.parts.map((row) => row.part).sort()).toEqual([crown.part, ...hung.map((h) => h.part)].sort());
  });
  it('reads the table the config names (`units.<unit>.build.models`), and a table read from another place is caught', () => {
    const code = readFileSync(resolve(__dirname, 'crown.ts'), 'utf8');
    expect(importedTable(code)).toEqual([tablePath]);
    expect(bake.unit).toBe(UNIT);
    expect(JSON.parse(readFileSync(resolve(ROOT, tablePath), 'utf8'))).toEqual(JSON.parse(JSON.stringify(bake)));
    // The broken copy: the table of a folder beside the code.
    expect(importedTable(code.replace(/^import table from '[^']+';$/m, "import table from './crown/models.json';"))).not.toEqual([tablePath]);
  });
});
