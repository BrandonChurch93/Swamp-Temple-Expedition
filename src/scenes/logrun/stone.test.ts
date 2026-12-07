// The log run's first built pass (the lead's notes n2500 of Dec 4, 2026, 2:38 PM MT, point 2, and n2510 of 2:59 PM
// MT, point 1): the floor slabs, the two walls, the roof slabs, the two wall piers and the beam between them as
// files of the bake, each in the place of its grey stand-in. The three spiked logs are no stone: ./logs.test.ts
// holds their made files, which are the rows of the same table that name a piece. Each check here finds a broken copy of what it holds.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DrawList } from '../../core/draw.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { buildOf } from '../area.ts';
import { modelsFolder, type ModelTable } from '../boardwalk/models.ts';
import { areaOf, partId, thingsOf, withSink } from './blockout.ts';
import { grey, stone } from './draw.ts';
import { bake, dressingParts, handedIn, handedInBy, stoneFaults, stoneOf, withStone, type StoneBuild } from './stone.ts';
import { logsOf, mechanism, system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const config = sources.config as unknown as {
  repo: { hostedFileMaxMb: number }; look: { file: string }; walk: { eyeHeightM: number };
  tools: { parts: { file: string; madeBy: Record<string, string[]>; scriptMade: string } };
};
const json = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;
const tablePath = buildOf<StoneBuild>(sources, UNIT).models;
const table = json<ModelTable>(tablePath);
const fileOf = (name: string): string => `${modelsFolder(tablePath)}/${name}`;
const partsFile = `src/scenes/${UNIT}/${config.tools.parts.file}`;
const drawFile = `src/scenes/${UNIT}/draw.ts`;
const builtState = Object.keys(config.tools.parts.madeBy).find((state) => config.tools.parts.madeBy[state].includes(config.tools.parts.scriptMade))!;
interface Row { id: string; name: string; state: string; madeOf: { by: string; files: string[]; script?: { branch?: string; commit?: string; path?: string } } }
const rows = json<{ unit: string; parts: Row[] }>(partsFile);
/** The rows of the table that are stone: the whole of their part. A row with a piece is a log's. */
const stoneRows = table.parts.filter((row) => row.piece === undefined && !dressingParts.includes(row.part));
/** Every made file that the parts file hands in, the logs' with the stone. */
const everyHandedIn = handedInBy(rows);

/** What is wrong with the parts of the table: a part it names twice, one the layout does not lay in this area, one that swings. */
function tableFaults(parts: string[], laid: string[], swinging: string[]): string[] {
  return [
    ...parts.filter((part, i) => parts.indexOf(part) !== i).map((part) => `${part}: twice`),
    ...parts.filter((part) => !laid.includes(part)).map((part) => `${part}: no thing of this area`),
    ...parts.filter((part) => swinging.includes(part)).map((part) => `${part}: it swings, and the walk's state poses it`),
  ];
}

/** What is wrong with the rows of the parts file against the made files that are handed in. */
function rowFaults(list: Row[]): string[] {
  return list.flatMap((row) => {
    const made = everyHandedIn.filter((r) => r.part === row.id);
    if (made.length === 0) return row.state === builtState ? [`${row.id}: it reads built and the bake made no file of it`] : [];
    const out: string[] = [];
    if (row.state !== builtState || row.madeOf.by !== config.tools.parts.scriptMade) out.push(`${row.id}: it is drawn as a made file and its row does not read built by script`);
    if (!made.every((m) => row.madeOf.files.includes(fileOf(m.file))) || !row.madeOf.files.includes(tablePath) || !row.madeOf.files.includes(drawFile)) out.push(`${row.id}: its row does not name its made file, the bake's table and the drawing`);
    if (!row.madeOf.files.every((f) => existsSync(resolve(ROOT, f)))) out.push(`${row.id}: a file of its row is not there`);
    if (!row.madeOf.script?.branch || !row.madeOf.script?.commit || !row.madeOf.script?.path) out.push(`${row.id}: its row does not name the script's branch, commit and path`);
    return out;
  });
}

/**
 * The foot of a built thing against its solid of the layout, between the solid's own foot and the walker's eyes
 * over it: how many corners of its triangles lie there, and how far the middle of them lies off the solid seen
 * from above (0: on it).
 */
function footOf(points: ArrayLike<number>, solid: { name: string; centre: number[]; size?: number[]; turn_y_deg?: number }, eyeHeightM: number): { corners: number; middleOff: number } {
  const size = solid.size; if (size === undefined) throw new Error(`"${solid.name}" has no size in the layout.`);
  const foot = solid.centre[1] - size[1] / 2;
  const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180;
  const off = (x: number, z: number): number => {
    const dx = x - solid.centre[0]; const dz = z - solid.centre[2];
    const along = dx * Math.cos(turn) - dz * Math.sin(turn); const across = dx * Math.sin(turn) + dz * Math.cos(turn);
    return Math.hypot(Math.max(Math.abs(along) - size[0] / 2, 0), Math.max(Math.abs(across) - size[2] / 2, 0));
  };
  let corners = 0; let sumX = 0; let sumZ = 0;
  for (let i = 0; i < points.length; i += 3) {
    if (points[i + 1] < foot || points[i + 1] > foot + eyeHeightM) continue;
    corners += 1; sumX += points[i]; sumZ += points[i + 2];
  }
  return { corners, middleOff: corners === 0 ? Infinity : off(sumX / corners, sumZ / corners) };
}

describe('the log run\'s first built pass', () => {
  it('reads the one table the config names, each part of it a thing of its area once and none that swings', () => {
    const stoneTs = resolve(ROOT, 'src', 'scenes', UNIT, 'stone.ts');
    const tables = [...readFileSync(stoneTs, 'utf8').matchAll(/from '([^']+\.models\.json)'/g)].map((m) => resolve(stoneTs, '..', m[1]));
    expect(tables).toEqual([resolve(ROOT, tablePath)]);
    expect(table.unit).toBe(UNIT);
    expect(bake).toEqual(table);
    const parts = stoneRows.map((row) => row.part);
    const laid = thingsOf(sources, UNIT).map((thing) => thing.part);
    const swinging = logsOf(sources).map((log) => log.part);
    expect(parts.length).toBeGreaterThan(0);
    expect(swinging.length).toBeGreaterThan(0);
    expect(tableFaults(parts, laid, swinging)).toEqual([]);
    // The broken copies: a table with a part twice, one with a part this area does not lay, one with a log in it.
    expect(tableFaults([...parts, parts[0]], laid, swinging)).not.toEqual([]);
    expect(tableFaults([...parts, `${UNIT}.no-thing-of-the-layout`], laid, swinging)).not.toEqual([]);
    expect(tableFaults([...parts, swinging[0]], laid, swinging)).not.toEqual([]);
  });

  it('draws each handed-in part once as its made file in the place of its stand-in, lower with the temple, every other thing as before; the broken copies are found', () => {
    expect(handedIn.length).toBeGreaterThan(0);
    const rest = mechanism.rest(world);
    const downM = sources.config.walk.eyeHeightM;
    const down = withSink(rest, { fromM: 0, downM });
    for (const [slot, m] of [[undefined, 0], [down, downM]] as const) {
      for (const tick of [0, 37]) expect(stoneFaults(grey.draw(slot, tick, world), stone.draw(slot, tick, world), sources, m), `down ${m}, tick ${tick}`).toEqual([]);
    }
    const stand = grey.draw(undefined, 0, world);
    const list = stone.draw(undefined, 0, world);
    // The logs stay stand-ins in the list of the made stone: their made files are laid over it (./logs.ts).
    for (const log of logsOf(sources)) expect(list.filter((t) => t.is === 'standin' && t.part === log.part).length, log.part).toBe(1);
    // The broken copies: the made stone left standing while the temple is down; a stand-in drawn beside its made
    // file; a made file left out; a made file drawn that the parts file does not hand in; a stand-in left out.
    expect(stoneFaults(grey.draw(down, 0, world), withStone(grey.draw(down, 0, world), sources, 0), sources, downM)).not.toEqual([]);
    const first = stoneOf(sources)[0];
    const beside: DrawList = [...list, stand.find((t) => t.is === 'standin' && t.part === first.part)!];
    expect(stoneFaults(stand, beside, sources)).not.toEqual([]);
    expect(stoneFaults(stand, list.filter((t) => !('part' in t) || t.part !== first.part), sources)).not.toEqual([]);
    expect(stoneFaults(stand, list, sources, 0, handedIn.slice(1))).not.toEqual([]);
    const grey1 = list.find((t) => t.is === 'standin')!;
    expect(stoneFaults(stand, list.filter((t) => t !== grey1), sources)).not.toEqual([]);
  });

  it('hands in a made file only where the part\'s row names it, and each such row reads built by script with its files and its script; the broken copies are found', () => {
    expect(handedIn.map((row) => row.part).sort()).toEqual(stoneRows.map((row) => row.part).sort());
    expect(everyHandedIn.map((row) => row.file).sort()).toEqual(table.parts.map((row) => row.file).sort());
    expect(rowFaults(rows.parts)).toEqual([]);
    const firstBuilt = rows.parts.findIndex((row) => handedIn.some((r) => r.part === row.id));
    const withBuilt = (change: (row: Row) => Row): Row[] => rows.parts.map((row, i) => (i === firstBuilt ? change(JSON.parse(JSON.stringify(row)) as Row) : row));
    const greyState = Object.keys(config.tools.parts.madeBy).find((state) => state !== builtState)!;
    expect(greyState).toBeDefined();
    expect(rowFaults(withBuilt((row) => ({ ...row, state: greyState })))).not.toEqual([]);
    expect(rowFaults(withBuilt((row) => ({ ...row, madeOf: { ...row.madeOf, files: [drawFile] } })))).not.toEqual([]);
    expect(rowFaults(withBuilt((row) => ({ ...row, madeOf: { ...row.madeOf, script: {} } })))).not.toEqual([]);
    // A row that reads built and that the bake made no file of.
    expect(rowFaults([...rows.parts, { ...rows.parts[firstBuilt], id: `${UNIT}.no-file-of-the-bake` }])).not.toEqual([]);
    // A row that does not name the made file hands none in: its thing keeps its stand-in.
    const unnamed = { parts: withBuilt((row) => ({ ...row, madeOf: { ...row.madeOf, files: [drawFile] } })) };
    expect(handedInBy(unnamed).length).toBe(everyHandedIn.length - 1);
  });

  it('holds each file to its row of the table and to the surfaces of the look, and a material of no surface is found', () => {
    const surfaces = Object.keys(json<{ surfaces: { byName: Record<string, unknown> } }>(config.look.file).surfaces.byName);
    const unknown = (names: string[]): string[] => names.filter((name) => !surfaces.includes(name));
    expect(unknown([...surfaces, 'a material of no surface'])).toEqual(['a material of no surface']);
    for (const row of table.parts) {
      const file = fileOf(row.file);
      expect(file).toMatch(/^public\/([A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.glb$/);
      const path = resolve(ROOT, file);
      expect(existsSync(path), file).toBe(true);
      expect(statSync(path).size, file).toBe(row.bytes);
      expect(row.bytes, file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      const glb = readGlb(path);
      expect(glb.magic, file).toBe('glTF');
      expect(glb.version, file).toBe(2);
      expect((glb.json.extensionsUsed ?? []).filter((name) => /meshopt|draco|basisu/i.test(name)), file).toEqual([]);
      for (const node of glb.json.nodes ?? []) {
        expect(node.scale ?? [1, 1, 1], file).toEqual([1, 1, 1]);
        (node.translation ?? [0, 0, 0]).forEach((v) => expect(Math.abs(v), `${file}: ${node.name} is moved`).toBeLessThan(1e-5));
        expect(Math.abs((node.rotation ?? [0, 0, 0, 1])[3]), `${file}: ${node.name} is turned`).toBeGreaterThan(1 - 1e-9);
      }
      const materials = (glb.json.materials ?? []).map((material) => material.name);
      expect(materials.sort(), file).toEqual([...row.materials].sort());
      expect(unknown(materials), file).toEqual([]);
      expect(trianglesOf(glb).length / 9, file).toBe(row.triangles);
    }
  });

  it('stands each made thing on its own solid of the layout, and a copy pushed aside by the solid\'s width is found', () => {
    const area = areaOf(sources, UNIT);
    const placed = stoneRows.flatMap((row) => area.solids.filter((solid) => partId(UNIT, solid.name) === row.part).map((solid) => ({ row, solid })));
    expect(placed.map(({ row }) => row.part).sort()).toEqual(stoneRows.map((row) => row.part).sort());
    const { eyeHeightM } = config.walk;
    for (const { row, solid } of placed) {
      const points = trianglesOf(readGlb(resolve(ROOT, fileOf(row.file))));
      const found = footOf(points, solid, eyeHeightM);
      expect(found.corners, `${row.file}: corners between its foot and his eyes`).toBeGreaterThan(0);
      expect(found.middleOff, `${row.file}: the middle of its foot lies off the solid`).toBe(0);
      // The broken copy: the same thing pushed aside by the width of its solid.
      const pushed = footOf(Float32Array.from(points, (v, i) => (i % 3 === 0 ? v + (solid.size ?? [])[0] : v)), solid, eyeHeightM);
      expect(pushed.middleOff, 'the copy pushed aside').toBeGreaterThan(0);
    }
  });
});
