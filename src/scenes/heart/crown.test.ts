// The crown of the giant tree of the heart, as the page draws it until the made shape is judged: one grey stand-in
// that stands on the layout's trunk, with the bake's lower edge and width, that stops nobody and goes down with the
// temple. Each check fails on a broken copy of what it guards.
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { areaOf, boundsOf, partId, slotAt, statesOf } from '../logrun/blockout.ts';
import { FAR_UNITS } from '../logrun/checks.ts';
import { bake, crown, crownFaults, crownShape, crownStandIns, trunkOf, trunkTop } from './crown.ts';
import { drawing } from './draw.ts';
import { mechanism, system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const top = boundsOf(areaOf(sources, UNIT)).max[1];
const atRest = (): ReturnType<typeof standInsOf> => standInsOf(drawing.draw(undefined, 0, world));
/** The escape: the last of the far units, where the temple goes down. */
const ESCAPE = FAR_UNITS(sources).slice(-1)[0];
const config = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { repo: { hostedFileMaxMb: number }; units: Record<string, { build: { models: string } }> };
/** The path of the bake's table, from the root of the repo: the config's. The files the table names lie beside it. */
const tablePath = config.units[UNIT].build.models;
const folder = resolve(ROOT, tablePath, '..');
/** What `crown.ts` imports as its table, as a path from the root of the repo. */
const importedTable = (code: string): string[] => [...code.matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));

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
  it('is drawn at every state of the heart and of the escape, and goes down with the temple by the metres the temple is down', () => {
    for (const state of [...statesOf(world.table, sources, UNIT), ...statesOf(world.table, sources, ESCAPE)]) {
      const slot = slotAt(mechanism, world, sources.config.seed, state.id);
      expect(crownFaults(sources, standInsOf(drawing.draw({ ...slot, sink: undefined }, 0, world)), top), state.id).toEqual([]);
    }
    const rest = mechanism.rest(world);
    const downM = 3;
    const down = standInsOf(drawing.draw({ ...rest, sink: { ...(rest.sink ?? {}), downM } as NonNullable<typeof rest.sink> }, 0, world)).find((s) => s.part === crown.part)!;
    expect(down.pose.p[1]).toBeCloseTo(crownShape(sources).centre[1] - downM, 9);
    // The broken copy: a crown that stays up while the temple goes down.
    expect(crownStandIns(sources)[0].pose.p[1]).not.toBeCloseTo(down.pose.p[1], 3);
  });
  it('has a made file beside its table that is the file the table names, byte for byte in its length, and a table with another length is caught', () => {
    const rows = bake.parts.filter((row) => row.part === crown.part);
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
