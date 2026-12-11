// The made stone of the gate (./stone.ts; the lead's note n2500 of Dec 4, 2026, 2:38 PM MT, a first built pass):
// the table the config names is the one the code reads; every row of it is a file the drawer reads as it stands,
// its bytes the table's, its surfaces the look's; every file lies in its own thing's box of world/layout.json,
// within the share the config lets a block stand proud; the page draws each handed-in file at every state of the
// route in the place of its thing's grey box and never both; the smaller set names the same things; and a made
// file whose row of parts.json does not name it is not handed in. The front's dressing (the roots and the moss
// over the tiers) is no thing of the layout and is held to its own rule: its box is the table's, it stands inside
// the area, no point of it lies in the box of the door or of the vines over it, and none in the walker's way.
// Nothing here judges how the stone looks.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { flaggedOf } from '../../core/draw.ts';
import { areaOf, partOf, thingOf } from '../area.ts';
import { ROOT, drawn, sources, stateIn, wayStates, world } from '../../../tests/scenes/checks.ts';
import { boundsOf, pointsOf, readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { bake, carriedBy, handedIn, handedInBy, stoneOf, type Made } from './stone.ts';
import { readsStandIn } from './stone.ts';
import { UNIT, doorOffset, type GateSlot } from './system.ts';
import { pieces as vinePieces } from './vines.ts';
import rows from './parts.json';

interface Solid { name: string; kind: string; centre: number[]; size?: number[] }
const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; look: { file: string }; walk: { bodyWidthM: number }; units: Record<string, { build: { stone: { models: string; files: Record<string, string>; proudM: number } } }> }>('config', 'showcase.json');
const stone = config.units[UNIT].build.stone;
/** The word of a row that waits: the first state of the config's `tools.parts.madeBy`; and the word of a row made by script. */
const partsOf = json<{ tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string } } }>('config', 'showcase.json').tools.parts;
const waits = Object.keys(partsOf.madeBy)[0];
const built = Object.keys(partsOf.madeBy).find((state) => partsOf.madeBy[state].includes(partsOf.scriptMade))!;
const surfaces = json<{ surfaces: { byName: Record<string, unknown> } }>(config.look.file).surfaces.byName;
const solids = areaOf(sources, UNIT).solids as Solid[];
const solidOfPart = (part: string): Solid | undefined => solids.filter((solid) => partOf(UNIT, solid.name) === part)[0];
const modelsOf = (list: DrawList): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model');
/** What a file of code imports as its table, as a path from the root of the repo. */
const importedTable = (code: string): string[] => [...code.matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));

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

/** Every point of a file as it stands there. */
const allPoints = (glb: Glb): number[][] => {
  const nodes = glb.json.nodes ?? [];
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  return nodes.flatMap((node, i) => (children.has(i) ? [] : pointsOf(glb, node.name ?? '')));
};

/**
 * The faults of the dressing's points: a point in the box of a thing it must keep clear of (the door that rolls,
 * the vines that are cut), or nearer to the walker's way of the layout than half the body's width, seen from above.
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

describe('the made stone of the gate', () => {
  it('reads the table the config names (`units.gate.build.stone.models`), and a table read from another place is caught', () => {
    const code = readFileSync(resolve(__dirname, 'stone.ts'), 'utf8');
    expect(importedTable(code)).toEqual([stone.models]);
    expect(importedTable(code.replace(/^import table from '[^']+';$/m, "import table from '../../../public/models/gate/models.json';"))).not.toEqual([stone.models]);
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
    const bounds = new Map(things.map((row) => [row.part, boundsOf(readGlb(resolve(ROOT, folder, row.file)))]));
    for (const row of things) {
      const b = bounds.get(row.part)!;
      expect(boxFaults(row, b.min, b.max, stone.proudM), row.part).toEqual([]);
    }
    // Red on broken copies: the file a metre to one side; the file under another thing's part id; a part id of no thing.
    const [a, other] = [things[0], things[things.length - 1]];
    const b = bounds.get(a.part)!;
    expect(boxFaults(a, b.min.map((v, i) => v + (i === 0 ? 1 : 0)), b.max.map((v, i) => v + (i === 0 ? 1 : 0)), stone.proudM)).not.toEqual([]);
    expect(boxFaults({ ...a, part: other.part }, b.min, b.max, stone.proudM)).not.toEqual([]);
    expect(boxFaults({ ...a, part: `${a.part}-of-no-thing` }, b.min, b.max, stone.proudM)).not.toEqual([]);
  });

  it('holds the dressing behind the door\'s plane (the stone in the corners of its opening) clear of every way of the layout, the escape\'s through the opening too: below the walker\'s eyes no point nearer to a way than half the body\'s width, seen from above; a point on the escape\'s way in that plane is caught', () => {
    // The lead's note n3030 of Dec 5, 2026, 11:45 AM MT, point 3: the lower corners are the builder's to make; where he walks, the layout holds.
    const folder = dirname(stone.models);
    const eyes = (config.walk as unknown as { eyeHeightM: number }).eyeHeightM;
    const ways = (sources.layout.areas as unknown as { unit: string; path?: { p: number[] }[] }[]).map((a) => ({ unit: a.unit, way: (a.path ?? []).map((q) => q.p) })).filter((a) => a.way.length > 1);
    expect(ways.length).toBeGreaterThan(1);
    const door = thingOf(sources, UNIT, 'door') as unknown as Solid;
    const floor = areaOf(sources, UNIT).path[0].p[1];
    const behind = bake.dressing.filter((d) => d.max[2] < door.centre[2]);
    expect(behind.length).toBeGreaterThan(0);
    let low = 0;
    for (const d of behind) {
      const points = allPoints(readGlb(resolve(ROOT, folder, bake.parts.find((r) => r.part === d.part)!.file))).filter((p) => p[1] < floor + eyes);
      low += points.length;
      for (const { unit, way } of ways) expect(dressingFaults(points, [], way, config.walk.bodyWidthM), `${d.part} on the way of ${unit}`).toEqual([]);
      // Red on a broken copy: one point more where the escape's way crosses that plane.
      const out = ways.find((a) => a.unit === 'escape')!.way;
      const z = (d.min[2] + d.max[2]) / 2;
      const i = out.findIndex((b, k) => k > 0 && (out[k - 1][2] - z) * (b[2] - z) <= 0);
      expect(i).toBeGreaterThan(0);
      const t = (z - out[i - 1][2]) / (out[i][2] - out[i - 1][2]);
      const on = [out[i - 1][0] + t * (out[i][0] - out[i - 1][0]), floor + eyes / 2, z];
      expect(dressingFaults([...points, on], [], out, config.walk.bodyWidthM)).not.toEqual([]);
    }
    // The lower corners are made: stone stands below the walker's eyes behind the door's plane.
    expect(low).toBeGreaterThan(0);
  });

  it('holds the front\'s dressing to its own rule: no thing of the layout, its box the table\'s and inside the area, clear of the door that rolls and of the vines that are cut and off the walker\'s way, drawn with the stone at every state and with no grey box; a point in the door\'s box or on the way is caught', () => {
    const folder = dirname(stone.models);
    const area = areaOf(sources, UNIT) as unknown as { bounds: { min: number[]; max: number[] }; path: { p: number[] }[] };
    const way = area.path.map((q) => q.p);
    // What moves or is cut at the gate: the round door, and the thing in pieces (the vines over the door).
    const moved = [thingOf(sources, UNIT, 'door').name, ...solids.filter((solid) => vinePieces.some((row) => row.part === partOf(UNIT, solid.name))).map((solid) => solid.name)];
    expect(moved.length).toBeGreaterThan(1);
    expect(bake.dressing.length).toBeGreaterThan(0);
    const lists = wayStates().map((state) => drawn(UNIT, stateIn(UNIT, state)));
    for (const d of bake.dressing) {
      const row = bake.parts.find((r) => r.part === d.part);
      expect(row, d.part).toBeDefined();
      expect(solidOfPart(d.part), d.part).toBeUndefined();
      expect(solids.some((solid) => solid.name === d.at), d.at).toBe(true);
      const points = allPoints(readGlb(resolve(ROOT, folder, row!.file)));
      expect(points.length, d.part).toBeGreaterThan(0);
      [0, 1, 2].forEach((i) => {
        const [lo, hi] = [Math.min(...points.map((p) => p[i])), Math.max(...points.map((p) => p[i]))];
        expect(lo, `${d.part} min ${i}`).toBeCloseTo(d.min[i], 3);
        expect(hi, `${d.part} max ${i}`).toBeCloseTo(d.max[i], 3);
        expect(lo, `${d.part} min ${i}`).toBeGreaterThanOrEqual(area.bounds.min[i]);
        expect(hi, `${d.part} max ${i}`).toBeLessThanOrEqual(area.bounds.max[i]);
      });
      const clear = d.clearOf.map((name) => solids.find((solid) => solid.name === name));
      expect(clear.every((solid) => solid !== undefined && solid.size !== undefined), d.part).toBe(true);
      expect(moved.filter((name) => !d.clearOf.includes(name)), d.part).toEqual([]);
      expect(dressingFaults(points, clear as Solid[], way, config.walk.bodyWidthM), d.part).toEqual([]);
      // Red on broken copies: one point more in the middle of a thing it keeps clear of; one point more on the walker's way.
      expect(dressingFaults([...points, (clear[0] as Solid).centre], clear as Solid[], way, config.walk.bodyWidthM)).not.toEqual([]);
      expect(dressingFaults([...points, way[way.length - 1]], clear as Solid[], way, config.walk.bodyWidthM)).not.toEqual([]);
      // Drawn with the stone at every state, where the layout has it, and never as a grey box.
      for (const list of lists) {
        expect(modelsOf(list).filter((m) => m.part === d.part).map((m) => m.pose), d.part).toEqual([{ p: [0, 0, 0], q: [0, 0, 0, 1] }]);
        expect(standInsOf(list).some((t) => t.part === d.part), d.part).toBe(false);
      }
    }
  });

  it('is drawn at every state of the route: each handed-in file once, under its thing\'s part id, with no pose (the round door alone where it has rolled to), and no grey box of that thing beside it; a made file whose row of parts.json does not name it is not handed in', () => {
    expect(handedIn.length).toBe(bake.parts.length);
    const models = stoneOf(sources);
    expect(models.map((m) => m.part)).toEqual(handedIn.map((row) => row.part));
    const states = wayStates();
    expect(states.length).toBeGreaterThan(1);
    // The round door is the one thing of the stone that moves: its file is drawn where the door has rolled to; every other file as it lies.
    const doorPart = partOf(UNIT, thingOf(sources, UNIT, 'door').name);
    for (const state of states) {
      const at = stateIn(UNIT, state);
      const list = drawn(UNIT, at);
      const files = new Set(models.map((m) => m.file));
      expect(modelsOf(list).filter((m) => files.has(m.file) && m.part !== doorPart), state).toEqual(models.filter((m) => m.part !== doorPart));
      expect(modelsOf(list).filter((m) => m.part === doorPart), state).toEqual(carriedBy(models, doorPart, doorOffset(at.slots[UNIT] as GateSlot, world)));
      // No grey stand-in of the whole thing beside its file (the stone disc in the door's seat is the hands' built file under the hands' own part, ./draw.ts: it is not this folder's to make).
      expect(standInsOf(list).filter((s) => s.piece === undefined && models.some((m) => m.part === s.part)).map((s) => s.part), state).toEqual([]);
    }
    for (const m of models) {
      expect(m.unit).toBe(UNIT);
      expect(m.standIn, m.part).toBe(rows.parts.some((row) => row.id === m.part && row.state === waits));
      expect(m.pose).toEqual({ p: [0, 0, 0], q: [0, 0, 0, 1] });
      expect(existsSync(resolve(ROOT, m.file)), m.file).toBe(true);
    }
    // Red on a broken copy: a row that no longer names the made file hands nothing in for its part, and the others stay.
    const first = handedIn[0];
    const without = { parts: rows.parts.map((row) => (row.id === first.part ? { ...row, madeOf: { ...row.madeOf, files: row.madeOf.files.filter((f) => !f.endsWith(`/${first.file}`)) } } : row)) };
    expect(handedInBy(without).map((row) => row.part)).toEqual(handedIn.filter((row) => row.part !== first.part).map((row) => row.part));
    expect(handedInBy({ parts: [] })).toEqual([]);
  });

  it('carries the made file of a thing that moves by the thing\'s own way and leaves every other file where it lies; a list without such a file gives none, so that the thing keeps its stand-in; the round door is drawn so at every state', () => {
    const laid = stoneOf(sources);
    expect(laid.length).toBeGreaterThan(1);
    const [first, second] = laid;
    const by = [0.5, -0.25, 2];
    const moved = carriedBy(laid, first.part, by);
    expect(moved.map((model) => model.file)).toEqual(laid.filter((model) => model.part === first.part).map((model) => model.file));
    for (const model of moved) expect(model.pose.p).toEqual([first.pose.p[0] + by[0], first.pose.p[1] + by[1], first.pose.p[2] + by[2]]);
    // The list itself is not touched: the same file is drawn at its own place at the next tick.
    expect(first.pose.p).toEqual([0, 0, 0]);
    expect(moved.some((model) => model.part === second.part)).toBe(false);
    expect(carriedBy(laid, `${first.part}-of-no-table`, by)).toEqual([]);
    // The round door's made file is handed in (the lead's note n2940 of Dec 5, 2026, 6:01 AM MT, point 3): it is drawn once, moved by the door's own way,
    // at every state, and no grey stand-in of the whole door beside it; a list of parts whose row of the door names no made file hands none in, so that the door keeps its stand-in.
    const doorPart = partOf(UNIT, thingOf(sources, UNIT, 'door').name);
    expect(laid.filter((model) => model.part === doorPart).length).toBe(1);
    const ways = new Set<string>();
    for (const stateId of wayStates()) {
      const at = stateIn(UNIT, stateId);
      const things = drawn(UNIT, at);
      const way = doorOffset(at.slots[UNIT] as GateSlot, world);
      ways.add(way.join(' '));
      expect(standInsOf(things).filter((t) => t.part === doorPart && t.piece === undefined).length, stateId).toBe(0);
      expect(modelsOf(things).filter((t) => t.part === doorPart).map((t) => t.pose.p), stateId).toEqual([[...way]]);
    }
    // The door does move on the route: it is seen at rest and rolled aside.
    expect(ways.size).toBeGreaterThan(1);
    expect(ways.has('0 0 0')).toBe(true);
    const noDoor = { parts: rows.parts.map((row) => (row.id === doorPart ? { ...row, madeOf: { ...row.madeOf, files: row.madeOf.files.filter((f) => !f.endsWith('.glb')) } } : row)) };
    expect(handedInBy(noDoor).some((row) => row.part === doorPart)).toBe(false);
    expect(handedInBy(noDoor).length).toBe(handedIn.length - 1);
  });

  it('names in each smaller set the same things under the same file names, each a file beside its table and no heavier than the full set\'s; a set that lacks a thing is caught', () => {
    const full = bake.parts.map((row) => `${row.part} ${row.file}`).sort();
    expect(Object.keys(stone.files).length).toBeGreaterThan(0);
    for (const [tier, path] of Object.entries(stone.files)) {
      const all = json<{ unit: string; parts: (Made & { piece?: string })[]; triangles: number }>(path);
      // A thing in pieces (the vines over the door) is `vines.test.ts`'s; the stone is every row that is the whole of its thing.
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
      for (const m of stoneOf(sources)) expect(m.files?.[tier], `${tier}: ${m.part}`).toBe(`${dirname(path)}/${m.file.slice(m.file.lastIndexOf('/') + 1)}`);
    }
  });

  it('flags each handed-in file whose row reads stand-in and no file of a row that reads built, at every state of the route, the round door where it has rolled to; a row whose word is turned turns the flag', () => {
    const stateOf = (part: string): string | undefined => rows.parts.find((row) => row.id === part)?.state;
    const waiting = rows.parts.filter((row) => row.state === waits && handedIn.some((m) => m.part === row.id)).map((row) => row.id).sort();
    const models = stoneOf(sources);
    for (const m of models) expect(m.standIn, m.part).toBe(stateOf(m.part) === waits);
    expect(models.filter((m) => stateOf(m.part) === built && m.standIn !== false).map((m) => m.part)).toEqual([]);
    expect(models.filter((m) => m.standIn).map((m) => m.part).sort()).toEqual(waiting);
    const files = new Set(models.map((m) => m.file));
    const states = wayStates();
    expect(states.length).toBeGreaterThan(1);
    for (const state of states) {
      const list = drawn(UNIT, stateIn(UNIT, state));
      // Each file of the stone is drawn at every state, so each file of a row that reads stand-in carries the flag there.
      expect(flaggedOf(list).flatMap((t) => (t.is === 'model' && files.has(t.file) ? [t.part] : [])).sort(), state).toEqual(waiting);
      // The flag makes no stand-in and takes none away: the grey shapes of the list are counted as before.
      expect(flaggedOf(list).filter((t) => t.is === 'standin'), state).toEqual(standInsOf(list));
    }
    // The word is read from the list handed in, and it is the config's first state. Broken copies: a row that reads
    // stand-in turned to built loses the flag, a built row turned round gains it, and a part with no row has none.
    for (const row of handedIn) {
      expect(readsStandIn(row.part, rows), row.part).toBe(stateOf(row.part) === waits);
      expect(readsStandIn(row.part, { parts: rows.parts.map((r) => (r.id === row.part ? { ...r, state: stateOf(row.part) === waits ? built : waits } : r)) }), row.part).toBe(stateOf(row.part) !== waits);
    }
    expect(readsStandIn(`${handedIn[0].part}-never-made`, rows)).toBe(false);
  });
  it('calls a flag that does not match its row a fault, both ways: a handed-in file that carries the flag while its row reads built, and one that carries none while its row reads stand-in', () => {
    /** The files whose flag is not their row's word: the rule that the drawn files are held to above. */
    const flagFaults = (models: readonly BuiltModel[], list: { parts: readonly { id: string; state: string }[] } = rows): string[] => models.filter((m) => m.standIn !== list.parts.some((row) => row.id === m.part && row.state === waits)).map((m) => m.part);
    const models = stoneOf(sources);
    const stateOf = (part: string, list: { parts: readonly { id: string; state: string }[] } = rows): string | undefined => list.parts.find((row) => row.id === part)?.state;
    // While a live row of this room waits, the case keeps it. Only where none waits does it make its specimen: a built row of this room turned back to
    // waiting on a copy in memory, never in the register file (the lead's word of Dec 11, 2026, 6:42 AM MT, term 1). Live row or specimen, the flag of
    // each file is read by the function the page reads it by (readsStandIn), from the list the row stands in: no skip, no second path.
    const live = models.find((m) => stateOf(m.part) === waits);
    const turned = live ? undefined : models.find((m) => stateOf(m.part) === built);
    const list = turned ? { parts: rows.parts.map((row) => (row.id === turned.part ? { ...row, state: waits } : row)) } : rows;
    const shown = models.map((m) => ({ ...m, standIn: readsStandIn(m.part, list) }));
    // The register file itself is never the copy, and where a live row waits what is shown is the page's own files, flag for flag.
    expect(models.map((m) => ({ ...m, standIn: readsStandIn(m.part, rows) }))).toEqual(models);
    expect(live === undefined ? list !== rows && rows.parts.every((row) => row.state !== waits || !models.some((m) => m.part === row.id)) : list === rows).toBe(true);
    const flagged = shown.find((m) => stateOf(m.part, list) === waits)!;
    const plain = shown.find((m) => stateOf(m.part, list) === built)!;
    expect(flagged).toBeDefined();
    expect(plain).toBeDefined();
    expect(flagged.part).toBe((live ?? turned)!.part);
    // As the page draws them each flag is its row's word, at rest and at every state of the route.
    expect(flagFaults(models)).toEqual([]);
    const files = new Set(models.map((m) => m.file));
    for (const state of wayStates()) expect(flagFaults(modelsOf(drawn(UNIT, stateIn(UNIT, state))).filter((m) => files.has(m.file))), state).toEqual([]);
    // A file of a built row that carries the flag; a file of a row that reads stand-in that carries none.
    expect(flagFaults(shown, list)).toEqual([]);
    expect(flagFaults(shown.map((m) => (m === plain ? { ...plain, standIn: true } : m)), list)).toEqual([plain.part]);
    expect(flagFaults(shown.map((m) => (m === flagged ? { ...flagged, standIn: false } : m)), list)).toEqual([flagged.part]);
  });
});
