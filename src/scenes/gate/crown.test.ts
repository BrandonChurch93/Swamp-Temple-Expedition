// The roof tree's crown begins low (the lead's note n2380, Dec 4, 2026, 5:00 AM MT, point 1): the limbs of its fork
// carry leaves from the height the config names (`units.gate.build.crownFromM`), over the tree's own foot, so that
// the lowest part of the crown shows under the top edge of the look picture's frame. The tree is the layout's tree:
// its place and its width are read from world/layout.json; the height is the config's. No number stands here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtModels, type ModelTable } from '../boardwalk/models.ts';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { pointsOf, readGlb } from '../../../tests/scenes/glb.ts';
import { UNIT } from './system.ts';

interface Solid { name: string; kind: string; centre: number[]; size?: number[] }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ world: { layout: { path: string } }; units: Record<string, { build: { models: string; crownFromM: number } }> }>('config', 'showcase.json');
const build = config.units[UNIT].build;
const area = json<{ areas: { unit?: string; solids: Solid[] }[] }>(config.world.layout.path).areas.filter((a) => a.unit === UNIT)[0];
const table = json<ModelTable>(build.models);
const things = builtModels(table, build.models);
const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** The roof tree: the tree of the area whose foot stands highest. */
const footOf = (s: Solid): number => s.centre[1] - (s.size as number[])[1] / 2;
const tree = area.solids.filter((s) => s.kind === 'tree').sort((a, b) => footOf(b) - footOf(a))[0];
const width = (tree.size as number[])[0];
const part = `${UNIT}.${slug(tree.name)}`;
const fromAxis = (p: number[]): number => Math.hypot(p[0] - tree.centre[0], p[2] - tree.centre[2]);

/** The points of the tree's file by the surface they wear. */
function bySurface(): Map<string, number[][]> {
  const files = things.filter((thing) => thing.part === part);
  if (files.length !== 1) throw new Error(`${part} has ${files.length} built files.`);
  const glb = readGlb(resolve(ROOT, files[0].file));
  const nodes = glb.json.nodes ?? [];
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  const names = table.parts.filter((row) => row.part === part)[0].materials;
  return new Map(names.map((name) => [name, nodes.flatMap((node, i) => (children.has(i) ? [] : pointsOf(glb, node.name ?? '', (m) => m === name)))]));
}
/** The leaves: the surface of the tree that begins highest (the bark stands on the roof). */
function leavesOf(surfaces: Map<string, number[][]>): number[][] {
  const lowest = (list: number[][]): number => list.reduce((a, p) => Math.min(a, p[1]), Infinity);
  return [...surfaces.values()].sort((a, b) => lowest(b) - lowest(a))[0];
}
/** The low leaves: over the tree's own foot, nearer its axis than three quarters of its width, and no higher over the height than a fifth of its width. */
const low = (leaves: number[][]): number[][] => leaves.filter((p) => fromAxis(p) < width * 0.75 && p[1] < build.crownFromM + width / 5);
/** What is wrong with the crown's lower edge: an empty list where leaves begin at the height, and none far under it. */
function faults(leaves: number[][]): string[] {
  const out: string[] = []; const found = low(leaves);
  if (found.length < leaves.length / 200) out.push(`only ${found.length} of ${leaves.length} leaf points stand at the height the crown begins at, over the tree's foot`);
  const under = leaves.filter((p) => fromAxis(p) < width * 0.75 && p[1] < build.crownFromM - width / 4);
  if (under.length > 0) out.push(`${under.length} leaf points hang further under the height than a quarter of the tree's width`);
  return out;
}

describe('the roof tree\'s crown begins where the limbs of its fork part', () => {
  const surfaces = bySurface(); const leaves = leavesOf(surfaces);

  it('names a height over the tree\'s foot and under its middle, and the tree wears bark and leaves', () => {
    expect(build.crownFromM).toBeGreaterThan(footOf(tree));
    expect(build.crownFromM).toBeLessThan(tree.centre[1]);
    expect(surfaces.size).toBeGreaterThan(1);
    expect(leaves.length).toBeGreaterThan(0);
  });

  it('carries leaves from that height over the tree\'s own foot, and finds a copy without them and one with the leaves let down', () => {
    expect(faults(leaves)).toEqual([]);
    // The broken copies: the crown as it began before (its low leaves gone), and the leaves let down by half the tree's width.
    const gone = new Set(low(leaves));
    expect(faults(leaves.filter((p) => !gone.has(p))).length).toBeGreaterThan(0);
    expect(faults(leaves.map((p) => [p[0], p[1] - width / 2, p[2]])).length).toBeGreaterThan(0);
  });
});
