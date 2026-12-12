// The made stone of the heart (./stone.ts; the lead's note n2500 of Dec 4, 2026, 2:38 PM MT, a first built pass):
// the table the config names is the one the code reads; every row of it is a file the drawer reads as it stands,
// its bytes the table's, its surfaces the look's; every file lies in its own thing's box of world/layout.json,
// the box turned as the layout turns it, within the share the config lets a block stand proud; the page draws
// each handed-in file at every state of the route in the place of its thing's grey box and never both, lower by
// what the temple took it down; the smaller set names the same things; and a made file whose row of parts.json
// does not name it is not handed in. The tree's dressing (the roots down its trunk and over the altar) is no thing
// of the layout and is held to its own rule: its box is the table's, it stands inside the area, no point of it lies
// in the box of a thing that is cut or taken on the route, and none in the walker's way. Nothing here judges how
// the stone looks.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { areaOf, partOf } from '../area.ts';
import { ROOT, drawn, sources, stateIn, wayStates } from '../../../tests/scenes/checks.ts';
import { pointsOf, readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { handedInPieces, pieces } from './roots.ts';
import { bake, dressingOf, handedIn, handedInBy, stoneOf, type Made } from './stone.ts';
import { UNIT } from './system.ts';
import rows from './parts.json';

interface Solid { name: string; kind: string; centre: number[]; size?: number[]; turn_y_deg?: number; moves?: boolean }
const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; look: { file: string }; walk: { bodyWidthM: number }; units: Record<string, { build: { stone: { models: string; files: Record<string, string>; proudM: number } } }> }>('config', 'showcase.json');
const stone = config.units[UNIT].build.stone;
const surfaces = json<{ surfaces: { byName: Record<string, unknown> } }>(config.look.file).surfaces.byName;
const solids = areaOf(sources, UNIT).solids as Solid[];
const solidOfPart = (part: string): Solid | undefined => solids.filter((solid) => partOf(UNIT, solid.name) === part)[0];
const modelsOf = (list: DrawList): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model');
/** What a file of code imports as its table, as a path from the root of the repo. */
const importedTable = (code: string): string[] => [...code.matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));

/** Every point of a file as it stands there. */
const allPoints = (glb: Glb): number[][] => {
  const nodes = glb.json.nodes ?? [];
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  return nodes.flatMap((node, i) => (children.has(i) ? [] : pointsOf(glb, node.name ?? '')));
};
/**
 * The lowest and highest corner of a file's points in its thing's own square frame: each point turned back about
 * the thing's upright by what the layout turns the thing (src/core/draw.ts, turnAboutY), so that a turned box of
 * the layout is measured as the box it is.
 */
function squareBounds(points: number[][], solid: Solid | undefined): { min: number[]; max: number[] } {
  const t = -((solid?.turn_y_deg ?? 0) * Math.PI) / 180;
  const c = solid?.centre ?? [0, 0, 0];
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  for (const p of points) {
    const [x, z] = [p[0] - c[0], p[2] - c[2]];
    const q = [c[0] + x * Math.cos(t) + z * Math.sin(t), p[1], c[2] - x * Math.sin(t) + z * Math.cos(t)];
    q.forEach((v, i) => { min[i] = Math.min(min[i], v); max[i] = Math.max(max[i], v); });
  }
  return { min, max };
}

/** The faults of one made file against its thing's box: how far its lowest and highest corner stand out of the box, over what the config lets a block stand proud. */
function boxFaults(row: Made, min: number[], max: number[], proudM: number): string[] {
  const solid = solidOfPart(row.part);
  if (!solid || !solid.size) return [`${row.part}: no box of the layout under this part id`];
  const out = [0, 1, 2].map((i) => Math.max((solid.centre[i] - solid.size![i] / 2) - min[i], max[i] - (solid.centre[i] + solid.size![i] / 2)));
  const faults = out.flatMap((v, i) => (v > proudM ? [`${row.part}: stands ${v} m out of its box on axis ${i}`] : []));
  // And it fills its box: no side of the box is left bare by more than the same share.
  const short = [0, 1, 2].map((i) => Math.max(min[i] - (solid.centre[i] - solid.size![i] / 2), (solid.centre[i] + solid.size![i] / 2) - max[i]));
  return [...faults, ...short.flatMap((v, i) => (v > proudM ? [`${row.part}: falls ${v} m short of its box on axis ${i}`] : []))];
}

/**
 * The faults of the dressing's points: a point in the box of a thing it must keep clear of (what is cut or taken on
 * the route), or nearer to the walker's way of the layout than half the body's width, seen from above.
 */
function dressingFaults(points: number[][], clear: Solid[], way: number[][], bodyWidthM: number): string[] {
  const inBox = (p: number[], s: Solid): boolean => [0, 1, 2].every((i) => Math.abs(p[i] - s.centre[i]) < s.size![i] / 2);
  const offWay = (p: number[]): number => Math.min(...way.slice(1).map((b, i) => {
    const a = way[i];
    const l2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
    const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[2]) * (b[2] - a[2])) / l2));
    return Math.hypot(p[0] - (a[0] + t * (b[0] - a[0])), p[2] - (a[2] + t * (b[2] - a[2])));
  }));
  return [
    ...clear.flatMap((s) => (points.some((p) => inBox(p, s)) ? [`a point in the box of ${s.name}`] : [])),
    ...(points.some((p) => offWay(p) < bodyWidthM / 2) ? ['a point in the walker\'s way'] : []),
  ];
}

describe('the made stone of the heart', () => {
  it('reads the table the config names (`units.heart.build.stone.models`), and a table read from another place is caught', () => {
    const code = readFileSync(resolve(__dirname, 'stone.ts'), 'utf8');
    expect(importedTable(code)).toEqual([stone.models]);
    expect(importedTable(code.replace(/^import table from '[^']+';$/m, "import table from '../../../public/models/heart/models.json';"))).not.toEqual([stone.models]);
    expect(bake.unit).toBe(UNIT);
    expect(bake.parts.length).toBeGreaterThan(0);
  });

  it('names for every row a binary glTF 2 beside the table, its bytes and its hash the table\'s, under the hosted size, wearing only surfaces the look holds; and a changed byte is caught', () => {
    const folder = dirname(stone.models);
    const parts = new Set<string>();
    for (const row of bake.parts) {
      expect(parts.has(row.part), `${row.part} twice`).toBe(false);
      parts.add(row.part);
      const path = resolve(ROOT, folder, row.file);
      expect(existsSync(path), row.file).toBe(true);
      const data = readFileSync(path);
      expect(data.length, row.file).toBe(row.bytes);
      expect(data.length, row.file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      expect(createHash('sha256').update(data).digest('hex'), row.file).toBe(row.sha256);
      const glb = readGlb(path);
      expect(glb.magic, row.file).toBe('glTF');
      expect(glb.version, row.file).toBe(2);
      expect(glb.json.extensionsRequired ?? [], row.file).toEqual([]);
      expect((glb.json.materials ?? []).map((m) => m.name).sort(), row.file).toEqual([...row.materials].sort());
      expect(row.materials.filter((name) => !(name in surfaces)), row.file).toEqual([]);
      expect(row.materials.length, row.file).toBeGreaterThan(0);
    }
    // Red on a broken copy: one byte of a file changed is not the table's hash.
    const first = bake.parts[0];
    const broken = Buffer.from(readFileSync(resolve(ROOT, folder, first.file)));
    broken[broken.length - 1] ^= 1;
    expect(createHash('sha256').update(broken).digest('hex')).not.toBe(first.sha256);
  });

  it('lays every file in its own thing\'s box of the layout, no farther out of it and no shorter of it than the config lets a block stand proud; a file moved or under another thing\'s id is caught', () => {
    const folder = dirname(stone.models);
    expect(stone.proudM).toBeGreaterThan(0);
    // The dressing is no thing of the layout and has no box of its own there: it is held by its own test below.
    const things = bake.parts.filter((row) => !bake.dressing.some((d) => d.part === row.part));
    expect(things.length).toBe(bake.parts.length - bake.dressing.length);
    const bounds = new Map(things.map((row) => [row.part, squareBounds(allPoints(readGlb(resolve(ROOT, folder, row.file))), solidOfPart(row.part))]));
    // Some thing of the heart is turned by the layout, so that the turning back is tried.
    expect(things.some((row) => (solidOfPart(row.part)?.turn_y_deg ?? 0) !== 0)).toBe(true);
    for (const row of things) {
      const b = bounds.get(row.part)!;
      expect(boxFaults(row, b.min, b.max, stone.proudM), row.part).toEqual([]);
    }
    // Red on a broken copy: a turned thing's file measured without turning it back stands out of its box.
    const turnedRow = things.filter((row) => ((solidOfPart(row.part)?.turn_y_deg ?? 0) % 90) !== 0)[0];
    const unturned = squareBounds(allPoints(readGlb(resolve(ROOT, folder, turnedRow.file))), { ...solidOfPart(turnedRow.part)!, turn_y_deg: 0 });
    expect(boxFaults(turnedRow, unturned.min, unturned.max, stone.proudM)).not.toEqual([]);
    // Red on broken copies: the file a metre to one side; the file under another thing's part id; a part id of no thing.
    const [a, other] = [things[0], things[things.length - 1]];
    const b = bounds.get(a.part)!;
    expect(boxFaults(a, b.min.map((v, i) => v + (i === 0 ? 1 : 0)), b.max.map((v, i) => v + (i === 0 ? 1 : 0)), stone.proudM)).not.toEqual([]);
    expect(boxFaults({ ...a, part: other.part }, b.min, b.max, stone.proudM)).not.toEqual([]);
    expect(boxFaults({ ...a, part: `${a.part}-of-no-thing` }, b.min, b.max, stone.proudM)).not.toEqual([]);
  });

  it('is drawn at every state of the route: each handed-in file once, under its thing\'s part id, with no pose, and no grey box of that thing beside it; the file of a thing that the state has taken away is not drawn; a made file whose row of parts.json does not name it is not handed in and its thing stays a grey box', () => {
    // A made file whose row is a stand-in again waits in the table and is not drawn (the roots round the idol: the lead's note n2610 of
    // Dec 4, 2026, 6:51 PM MT, point 2: the row reads built when short lengths part at the cut and pieces fall). Those are the files of rows without a script.
    // Since the lead's note n2620 of Dec 4, 2026, 7:54 PM MT, point 3, those roots are two files, whole and cut (`./roots.ts`); they wait the same way.
    const inPieces = handedInPieces();
    const every: Made[] = [...bake.parts, ...pieces];
    const waiting = every.filter((m) => !handedIn.includes(m) && !inPieces.some((p) => p.file === m.file));
    // A file waits where its thing's row does not name it; the roots' two files are named, laid and drawn while their row's word waits (the lead's note n2630 of Dec 4, 2026, 8:10 PM MT, point 1).
    expect(waiting.map((m) => m.file)).toEqual(every.filter((m) => !(rows.parts.find((row) => row.id === m.part)?.madeOf.files ?? []).some((f) => f.endsWith(`/${m.file}`))).map((m) => m.file));
    expect(handedIn.length + inPieces.length + waiting.length).toBe(every.length);
    const modelsAt = (downM: number): BuiltModel[] => handedIn.map((row) => stoneOf(sources, row.part, downM)!);
    const models = modelsAt(0);
    expect(models.map((m) => m.part)).toEqual(handedIn.map((row) => row.part));
    const states = wayStates();
    expect(states.length).toBeGreaterThan(1);
    const byPart = (a: BuiltModel, b: BuiltModel): number => a.part.localeCompare(b.part);
    const taken = new Set<string>();
    for (const state of states) {
      const at = stateIn(UNIT, state);
      const downM = (at.slots[UNIT] as { sink?: { downM: number } } | undefined)?.sink?.downM ?? 0;
      const list = drawn(UNIT, at);
      const files = new Set(models.map((m) => m.file));
      // What the state has taken away is read from the state's own slot, not from what is drawn.
      const gone = (at.slots[UNIT] as { gone?: string[] } | undefined)?.gone ?? [];
      for (const part of gone) if (models.some((m) => m.part === part) || inPieces.some((p) => p.part === part)) taken.add(part);
      expect(modelsOf(list).filter((m) => files.has(m.file)).sort(byPart), state).toEqual(modelsAt(downM).filter((m) => !gone.includes(m.part)).sort(byPart));
      expect(standInsOf(list).filter((s) => models.some((m) => m.part === s.part)).map((s) => s.part), state).toEqual([]);
      // A waiting file is drawn at no state: its thing stands as its grey box until the state takes it away.
      for (const m of waiting) {
        expect(modelsOf(list).some((x) => x.file.endsWith(`/${m.file}`)), `${state}: ${m.file}`).toBe(false);
        expect(standInsOf(list).some((s) => s.part === m.part), `${state}: ${m.part}`).toBe(!gone.includes(m.part));
        if (gone.includes(m.part)) taken.add(m.part);
      }
    }
    // The route takes a made thing away at some state, so that the line above is held to something.
    expect([...taken].sort()).toEqual([...new Set([...handedIn, ...inPieces, ...waiting].map((row) => row.part))].filter((part) => solidOfPart(part)?.moves === true).sort());
    expect(taken.size).toBeGreaterThan(0);
    expect(stoneOf(sources, `${handedIn[0].part}-of-no-thing`)).toBeUndefined();
    expect(stoneOf(sources, handedIn[0].part, 1)?.pose.p).toEqual([0, -1, 0]);
    for (const m of models) {
      expect(m.unit).toBe(UNIT);
      expect(m.standIn).toBe(false);
      expect(m.pose).toEqual({ p: [0, 0, 0], q: [0, 0, 0, 1] });
      expect(existsSync(resolve(ROOT, m.file)), m.file).toBe(true);
    }
    // Red on a broken copy: a row that no longer names the made file hands nothing in for its part, and the others stay.
    const first = handedIn[0];
    const without = { parts: rows.parts.map((row) => (row.id === first.part ? { ...row, madeOf: { ...row.madeOf, files: row.madeOf.files.filter((f) => !f.endsWith(`/${first.file}`)) } } : row)) };
    expect(handedInBy(without).map((row) => row.part)).toEqual(handedIn.filter((row) => row.part !== first.part).map((row) => row.part));
    expect(handedInBy({ parts: [] })).toEqual([]);
  });

  it('holds the tree\'s dressing to its own rule: no thing of the layout, its box the table\'s and inside the area, clear of every thing that is cut or taken on the route and off the walker\'s way, drawn with the stone and with no grey box; a point in the idol\'s box or on the way is caught', () => {
    const folder = dirname(stone.models);
    const area = areaOf(sources, UNIT) as unknown as { bounds: { min: number[]; max: number[] }; path: { p: number[] }[] };
    const way = area.path.map((q) => q.p);
    const states = wayStates();
    // What is cut or taken on the route: every thing of the layout that some state of the route does not draw.
    const lists = states.map((state) => drawn(UNIT, stateIn(UNIT, state)));
    const gone = solids.filter((solid) => lists.some((list) => !list.some((t) => 'part' in t && t.part === partOf(UNIT, solid.name))));
    expect(gone.length).toBeGreaterThan(0);
    expect(bake.dressing.length).toBeGreaterThan(0);
    for (const d of bake.dressing) {
      const row = bake.parts.find((r) => r.part === d.part);
      expect(row, d.part).toBeDefined();
      expect(solidOfPart(d.part), d.part).toBeUndefined();
      expect(solids.some((solid) => solid.name === d.at), d.at).toBe(true);
      const points = allPoints(readGlb(resolve(ROOT, folder, row!.file)));
      const b = squareBounds(points, undefined);
      [0, 1, 2].forEach((i) => {
        expect(b.min[i], `${d.part} min ${i}`).toBeCloseTo(d.min[i], 3);
        expect(b.max[i], `${d.part} max ${i}`).toBeCloseTo(d.max[i], 3);
        expect(b.min[i], `${d.part} min ${i}`).toBeGreaterThanOrEqual(area.bounds.min[i]);
        expect(b.max[i], `${d.part} max ${i}`).toBeLessThanOrEqual(area.bounds.max[i]);
      });
      const clear = d.clearOf.map((name) => solids.find((solid) => solid.name === name));
      expect(clear.every((solid) => solid !== undefined), d.part).toBe(true);
      expect(gone.filter((solid) => !d.clearOf.includes(solid.name)).map((solid) => solid.name), d.part).toEqual([]);
      expect(dressingFaults(points, clear as Solid[], way, config.walk.bodyWidthM), d.part).toEqual([]);
      // Red on broken copies: one point more in the middle of a thing it keeps clear of; one point more on the walker's way.
      expect(dressingFaults([...points, (clear[0] as Solid).centre], clear as Solid[], way, config.walk.bodyWidthM)).not.toEqual([]);
      expect(dressingFaults([...points, way[way.length - 1]], clear as Solid[], way, config.walk.bodyWidthM)).not.toEqual([]);
      // Drawn with the stone at every state, lower by what the temple took it down, and never as a grey box.
      expect(dressingOf(sources, 1).filter((m) => m.part === d.part).map((m) => m.pose.p)).toEqual([[0, -1, 0]]);
      for (const list of lists) {
        expect(modelsOf(list).filter((m) => m.part === d.part).length, d.part).toBe(1);
        expect(standInsOf(list).some((t) => t.part === d.part), d.part).toBe(false);
      }
    }
  });

  it('names in each smaller set the same things under the same file names, each a file beside its table and no heavier than the full set\'s; a set that lacks a thing is caught', () => {
    const full = bake.parts.map((row) => `${row.part} ${row.file}`).sort();
    expect(Object.keys(stone.files).length).toBeGreaterThan(0);
    for (const [tier, path] of Object.entries(stone.files)) {
      const all = json<{ unit: string; parts: (Made & { piece?: string })[]; triangles: number }>(path);
      // A thing in pieces (the roots round the idol) is `roots.test.ts`'s; the stone is every row that is the whole of its thing.
      const small = { ...all, parts: all.parts.filter((row) => row.piece === undefined) };
      expect(small.unit, tier).toBe(UNIT);
      expect(small.parts.map((row) => `${row.part} ${row.file}`).sort(), tier).toEqual(full);
      expect(small.parts.slice(1).map((row) => `${row.part} ${row.file}`).sort(), tier).not.toEqual(full);
      expect(small.triangles, tier).toBeLessThanOrEqual(bake.triangles);
      for (const row of small.parts) {
        const file = resolve(ROOT, dirname(path), row.file);
        expect(existsSync(file), `${tier}: ${row.file}`).toBe(true);
        expect(statSync(file).size, `${tier}: ${row.file}`).toBe(row.bytes);
      }
      for (const m of handedIn.map((row) => stoneOf(sources, row.part)!)) expect(m.files?.[tier], `${tier}: ${m.part}`).toBe(`${dirname(path)}/${m.file.slice(m.file.lastIndexOf('/') + 1)}`);
    }
  });
});

// The wall's rings are worn and half lost (the deputy's notes n4284, point 3, of Dec 11, 2026: the walls read as
// "hard grey blocks with dark drawn rings"; "S12 has a worn, mossed, lower wall with carved spirals half lost"; and
// n4355, point 3: one named fault against S12; the wall's: its rings are cut whole and deep on every run). Held here
// by code, with no picture, on the full set's files of the seven runs behind the tree: the points of a run's face
// toward the chamber's middle that lie in the relief's field (RINGS rings of PITCH_M about the face's middle,
// OVER_FLOOR_M over the floor, the recipe's figures) are sorted into cells, each ring in each of PARTS parts of the
// turn. In a cell the ring's cut is read by its own shape: the depth of its points behind the solid's face is laid
// beside the ring's wave (a cosine of the distance from the middle, one turn to a ring), and the cut is twice the
// wave's share in that depth (least squares, with a height of its own for the cell, so that a stone standing a little
// proud or back is not counted as a ring). Over the seven runs: no cell is cut deeper than DEEP_M; the mean cut is
// at most LOST_01 of the deepest (half of the carving is gone); and in every run rings can still be found (a cut of
// FELT_M or more) in at least KEPT_01 of the cells. Read: the layout, the table, the files. Not read: the smaller
// set, the masks, the look, the light; whether the rings read as worn is seen in a still, not here.
describe('the wall\'s rings are worn and half lost, as its made files have them', () => {
  const DEEP_M = 0.065;
  const LOST_01 = 0.5;
  const KEPT_01 = 0.3;
  const FELT_M = 0.01;
  const RINGS = 7;
  const PITCH_M = 0.14;
  const OVER_FLOOR_M = 1.75;
  const PARTS = 16;
  const SKIN_M = [-0.03, 0.12];
  const CELL_POINTS = 12;
  const CELLS = 80;
  const RUNS = [5, 6, 7, 8, 9, 10, 11].map((k) => `Chamber wall, run ${k}`);
  interface Spot { rho: number; part: number; depth: number }
  const layoutOf = json<{ areas: { unit?: string; floor_y?: number }[] }>('world', 'layout.json');
  const floor = layoutOf.areas.find((a) => a.unit === UNIT)!.floor_y!;
  const walls = solids.filter((solid) => solid.name.startsWith('Chamber wall, run '));
  const middle = [0, 2].map((axis) => walls.reduce((sum, solid) => sum + solid.centre[axis], 0) / walls.length);
  /** The points of a run's field: how far each lies from the relief's middle, in which part of the turn, and how deep behind the solid's face toward the chamber's middle. */
  const fieldOf = (name: string, points: number[][]): Spot[] => {
    const run = solids.find((solid) => solid.name === name)!;
    const t = -((run.turn_y_deg ?? 0) * Math.PI) / 180;
    const back = (x: number, z: number): number[] => [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t)];
    const inward = Math.sign(back(middle[0] - run.centre[0], middle[1] - run.centre[2])[1]);
    const spots: Spot[] = [];
    for (const p of points) {
      const [along, thick] = back(p[0] - run.centre[0], p[2] - run.centre[2]);
      const up = p[1] - (floor + OVER_FLOOR_M);
      const rho = Math.hypot(along, up);
      const depth = run.size![2] / 2 - thick * inward;
      if (rho >= RINGS * PITCH_M || depth < SKIN_M[0] || depth > SKIN_M[1]) continue;
      spots.push({ rho, part: Math.min(PARTS - 1, Math.floor(((Math.atan2(up, along) + Math.PI) / (2 * Math.PI)) * PARTS)), depth });
    }
    return spots;
  };
  /** The cut of each cell of a field that holds CELL_POINTS points or more. */
  const cutsOf = (spots: Spot[]): number[] => {
    const cells = new Map<number, Spot[]>();
    for (const spot of spots) {
      const key = spot.part * RINGS + Math.min(RINGS - 1, Math.floor(spot.rho / PITCH_M));
      cells.set(key, [...(cells.get(key) ?? []), spot]);
    }
    return [...cells.values()].filter((cell) => cell.length >= CELL_POINTS).map((cell) => {
      const wave = cell.map((spot) => Math.cos((2 * Math.PI * spot.rho) / PITCH_M));
      const meanWave = wave.reduce((sum, x) => sum + x, 0) / cell.length;
      const meanDepth = cell.reduce((sum, spot) => sum + spot.depth, 0) / cell.length;
      let both = 0;
      let ww = 0;
      cell.forEach((spot, i) => {
        both += (wave[i] - meanWave) * (spot.depth - meanDepth);
        ww += (wave[i] - meanWave) ** 2;
      });
      return (-2 * both) / Math.max(1e-12, ww);
    });
  };
  const read = (fields: Spot[][]): { deepest: number; mean: number; keptLeast: number; cellsLeast: number } => {
    const cuts = fields.map(cutsOf);
    const all = cuts.flat();
    return {
      deepest: Math.max(...all),
      mean: all.reduce((sum, x) => sum + x, 0) / all.length,
      keptLeast: Math.min(...cuts.map((run) => run.filter((cut) => cut >= FELT_M).length / run.length)),
      cellsLeast: Math.min(...cuts.map((run) => run.length)),
    };
  };

  it('cuts no ring deeper than a worn one, keeps at most half of the carving over the seven runs, and leaves rings to be found on every run; rings cut whole and a face with none are caught', () => {
    const fields = RUNS.map((name) => {
      const row = bake.parts.find((made) => made.part === partOf(UNIT, name))!;
      return fieldOf(name, allPoints(readGlb(resolve(ROOT, dirname(stone.models), row.file))));
    });
    const got = read(fields);
    expect(got.cellsLeast).toBeGreaterThanOrEqual(CELLS);
    expect(got.deepest).toBeLessThanOrEqual(DEEP_M);
    expect(got.mean / got.deepest).toBeLessThanOrEqual(LOST_01);
    expect(got.keptLeast).toBeGreaterThanOrEqual(KEPT_01);
    const whole = read(fields.map((field) => field.map((spot) => ({ ...spot, depth: (got.deepest / 2) * (1 - Math.cos((2 * Math.PI * spot.rho) / PITCH_M)) }))));
    expect(whole.mean / whole.deepest).toBeGreaterThan(LOST_01);
    expect(whole.keptLeast).toBeGreaterThan(0.99);
    const none = read(fields.map((field) => field.map((spot) => ({ ...spot, depth: 0.001 * (spot.part % 2) }))));
    expect(none.keptLeast).toBeLessThan(KEPT_01);
  });
});

// The trunk's bark is broken into short plates (the deputy's notes n4284, point 2, n4397, point 4, and n4405,
// point 3, of Dec 11 and 12, 2026: the trunk read as "smooth grey-tan ridges like poured wax"; its one named
// fault: its ridges run unbroken down it, where S12's bark is cracked across into short plates). Held here by
// code, with no picture, on the full set's file of the trunk: its points lie in rings; a point's relief is its
// distance from the middle line of the layout's solid, less the mean of that distance over ROUND_M of the ring to
// either side of it (the trunk's great shape and its nine ribs taken off). On the side the camera of S12 sees,
// between the heights that picture shows over the idol, the relief of every ring is laid beside the relief at the
// same angle of the ring that lies nearest LOWER_M under it: their likeness (the correlation of the two) is 1 where
// every ridge runs on unbroken and 0 where what lies lower has nothing to do with what lies above. At most LIKE_01.
// Read: the layout, the table, the file. Not read: the smaller set (it carries no bark), the tone, the look's
// colour, the light; whether the bark reads as bark is seen in a still, not here.
describe('the trunk\'s bark is broken into short plates, as its made file has it', () => {
  const LIKE_01 = 0.4;
  const LOWER_M = 0.12;
  const WITHIN_M = 0.03;
  const HEIGHTS_M = [0.7, 2.2];
  const ROUND_M = 0.06;
  const RING_POINTS = 64;
  const PLACES = 2000;
  const TRUNK = 'Giant tree of the heart, trunk';
  interface Ring { y: number; angle: number[]; relief: number[] }
  const layoutOf = json<{ areas: { unit?: string; cameras?: { scene: string; p: number[] }[] }[] }>('world', 'layout.json');
  const eye = layoutOf.areas.find((a) => a.unit === UNIT)!.cameras!.find((c) => c.scene.startsWith('12 '))!.p;
  const trunk = solids.find((solid) => solid.name === TRUNK)!;
  const row = bake.parts.find((made) => made.part === partOf(UNIT, TRUNK))!;
  /** The rings of the skin, lowest first: each ring's points by their angle about the solid's middle line, with the relief of each. */
  const ringsOf = (points: number[][]): Ring[] => {
    const byHeight = new Map<number, number[][]>();
    for (const p of points) {
      const y = Math.round(p[1] * 1e4) / 1e4;
      if (!byHeight.has(y)) byHeight.set(y, []);
      byHeight.get(y)!.push(p);
    }
    return [...byHeight.entries()].filter(([, ring]) => ring.length >= RING_POINTS).sort((a, b) => a[0] - b[0]).map(([y, ring]) => {
      const at = ring.map((p) => ({ a: Math.atan2(p[2] - trunk.centre[2], p[0] - trunk.centre[0]), r: Math.hypot(p[0] - trunk.centre[0], p[2] - trunk.centre[2]) }))
        .sort((p, q) => p.a - q.a).filter((p, i, all) => i === 0 || p.a - all[i - 1].a > 1e-9);
      const n = at.length;
      const mean = at.reduce((sum, p) => sum + p.r, 0) / n;
      const w = Math.max(1, Math.round(ROUND_M / ((2 * Math.PI * mean) / n)));
      const relief = at.map((p, i) => {
        let sum = 0;
        for (let k = -w; k <= w; k += 1) sum += at[(i + k + n) % n].r;
        return p.r - sum / (2 * w + 1);
      });
      return { y, angle: at.map((p) => p.a), relief };
    });
  };
  /** A ring's relief at an angle: between its two points to either side of that angle, round the ring. */
  const reliefAt = (ring: Ring, a: number): number => {
    const n = ring.angle.length;
    const found = ring.angle.findIndex((v) => v >= a);
    const i1 = found === -1 ? 0 : found;
    const i0 = (i1 - 1 + n) % n;
    let a0 = ring.angle[i0];
    let a1 = ring.angle[i1];
    if (i1 === 0) {
      if (a >= a0) a1 += 2 * Math.PI; else a0 -= 2 * Math.PI;
    }
    const t = a1 === a0 ? 0 : (a - a0) / (a1 - a0);
    return ring.relief[i0] + (ring.relief[i1] - ring.relief[i0]) * t;
  };
  /** How like itself the relief is LOWER_M lower, on the seen side between the two heights, and over how many places. */
  const likeness = (rings: Ring[]): { like: number; places: number } => {
    const above: number[] = [];
    const under: number[] = [];
    for (const ring of rings) {
      if (ring.y < HEIGHTS_M[0] || ring.y > HEIGHTS_M[1]) continue;
      const lower = rings.reduce((best, other) => (Math.abs(other.y - (ring.y - LOWER_M)) < Math.abs(best.y - (ring.y - LOWER_M)) ? other : best));
      if (Math.abs(lower.y - (ring.y - LOWER_M)) > WITHIN_M) continue;
      ring.angle.forEach((a, i) => {
        if (Math.sin(a) * (eye[2] - trunk.centre[2]) <= 0) return;
        above.push(ring.relief[i]);
        under.push(reliefAt(lower, a));
      });
    }
    const mean = (v: number[]): number => v.reduce((sum, x) => sum + x, 0) / v.length;
    const [ma, mu] = [mean(above), mean(under)];
    let both = 0;
    let aa = 0;
    let uu = 0;
    above.forEach((x, i) => {
      both += (x - ma) * (under[i] - mu);
      aa += (x - ma) ** 2;
      uu += (under[i] - mu) ** 2;
    });
    return { like: both / Math.sqrt(aa * uu), places: above.length };
  };

  it('has a relief that is no more like itself a hand\'s width lower than a bark of short plates is; a skin whose ridges run on unbroken is caught', () => {
    const rings = ringsOf(allPoints(readGlb(resolve(ROOT, dirname(stone.models), row.file))));
    const got = likeness(rings);
    expect(got.places).toBeGreaterThanOrEqual(PLACES);
    expect(got.like).toBeLessThanOrEqual(LIKE_01);
    const middle = rings[Math.floor(rings.length / 2)];
    const unbroken = likeness(rings.map((ring) => ({ y: ring.y, angle: middle.angle, relief: middle.relief })));
    expect(unbroken.places).toBeGreaterThanOrEqual(PLACES);
    expect(unbroken.like).toBeGreaterThan(0.99);
    expect(unbroken.like).toBeGreaterThan(LIKE_01);
  });
});

// The hollow behind the figure (the deputy's notes n4289, point 3, of Dec 11, 2026: "a dark hollow behind the figure
// so it reads by value", and n4423, point 2, of Dec 12: "the hollow with it", with the trunk). Held here by code,
// with no picture, on the full set's file of the trunk: on the side the camera of S12 sees, between the heights of
// the layout's Idol, the points of the skin that lie behind the figure (no farther to either side of its middle than
// half its width) are laid beside the points at the same heights that lie BESIDE_M[0] to BESIDE_M[1] round the skin
// to either side of it: behind the figure the skin lies at least HOLLOW_M nearer the trunk's middle line than beside
// it, and at least BACK_M behind the figure's back. Read: the layout, the table, the file. Not read: the smaller set
// (made without it), the skin's masks, the look, the light; whether the hollow reads dark is seen in a still, not here.
describe('the trunk\'s skin stands back in a hollow behind the figure, as its made file has it', () => {
  const HOLLOW_M = 0.15;
  const BACK_M = 0.1;
  const BESIDE_M = [0.5, 0.7];
  const POINTS = 60;
  const TRUNK = 'Giant tree of the heart, trunk';
  const FIGURE = 'Idol';
  const layoutOf = json<{ areas: { unit?: string; cameras?: { scene: string; p: number[] }[]; solids?: Solid[]; things?: Solid[] }[] }>('world', 'layout.json');
  const area = layoutOf.areas.find((a) => a.unit === UNIT)!;
  const eye = area.cameras!.find((c) => c.scene.startsWith('12 '))!.p;
  const figure = [...(area.solids ?? []), ...(area.things ?? [])].find((thing) => thing.name === FIGURE)!;
  const trunk = solids.find((solid) => solid.name === TRUNK)!;
  const row = bake.parts.find((made) => made.part === partOf(UNIT, TRUNK))!;
  const mean = (v: number[]): number => v.reduce((sum, x) => sum + x, 0) / v.length;
  /** The skin's distance from the trunk's middle line behind the figure and beside it, and how far behind the figure's back it lies. */
  const hollow = (points: number[][]): { behind: number[]; beside: number[]; back: number } => {
    const toEye = Math.sign(eye[2] - trunk.centre[2]);
    const size = figure.size!;
    const [low, high] = [figure.centre[1] - size[1] / 2, figure.centre[1] + size[1] / 2];
    const backOfFigure = figure.centre[2] - (toEye * size[2]) / 2;
    const behind: number[] = [];
    const beside: number[] = [];
    const backs: number[] = [];
    for (const p of points) {
      if (p[1] < low || p[1] > high || (p[2] - trunk.centre[2]) * toEye <= 0) continue;
      const r = Math.hypot(p[0] - trunk.centre[0], p[2] - trunk.centre[2]);
      const round = Math.abs(Math.atan2(p[0] - figure.centre[0], (p[2] - trunk.centre[2]) * toEye)) * r;
      if (Math.abs(p[0] - figure.centre[0]) <= size[0] / 2) {
        behind.push(r);
        backs.push((backOfFigure - p[2]) * toEye);
      } else if (round >= BESIDE_M[0] && round <= BESIDE_M[1]) beside.push(r);
    }
    return { behind, beside, back: mean(backs) };
  };

  it('lies nearer the trunk\'s middle line behind the figure than beside it, and behind the figure\'s back; a skin that runs on round the trunk is caught', () => {
    expect(figure.centre[0]).toBeCloseTo(trunk.centre[0], 6);
    const points = allPoints(readGlb(resolve(ROOT, dirname(stone.models), row.file)));
    const got = hollow(points);
    expect(got.behind.length).toBeGreaterThanOrEqual(POINTS);
    expect(got.beside.length).toBeGreaterThanOrEqual(POINTS);
    expect(mean(got.beside) - mean(got.behind)).toBeGreaterThanOrEqual(HOLLOW_M);
    expect(got.back).toBeGreaterThanOrEqual(BACK_M);
    const runsOn = hollow(points.map((p) => {
      const r = Math.hypot(p[0] - trunk.centre[0], p[2] - trunk.centre[2]);
      const k = mean(got.beside) / r;
      return [trunk.centre[0] + (p[0] - trunk.centre[0]) * k, p[1], trunk.centre[2] + (p[2] - trunk.centre[2]) * k];
    }));
    expect(runsOn.behind.length).toBeGreaterThanOrEqual(POINTS);
    expect(mean(runsOn.beside) - mean(runsOn.behind)).toBeLessThan(HOLLOW_M);
  });
});
