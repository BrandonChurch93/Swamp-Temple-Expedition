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

// The strewn leaves of the heart lie apart (the deputy's notes n4473, point 3, and n4482, point 1, of Dec 12, 2026:
// the fallen leaves read as a carpet where S12 shows single leaves apart; "the STREWN leaves alone, 70 down to
// about 8 to the square metre, same sizes, so each lies apart. The 23 HEAPS STAY as they are"). Held here by code
// from the made files of the full set that wear the leaf litter, with no picture. A leaf is a piece of that surface
// of four triangles on six points (a twig has more). It is STREWN when it lies flat: its two rim points at each
// side stand at one height and its tip stands half as high over its stalk end as its rim; a leaf of a heap leans
// on the leaves under it. Seen from above, no strewn leaf's outline meets another strewn leaf's; the chamber's
// paving has strewn leaves, and no floor more than 10 to the square metre of its box; every leaf is as long as
// the leaves were (0.1 to 0.24 m); and the heaps hold the leaves the table counts in them.
describe('the strewn leaves of the heart lie apart, as the made files have them', () => {
  const LITTER = 'leaf-litter';
  const MOST_PER_M2 = 10;
  const LENGTH_M = [0.1, 0.24];
  type Flat = [number, number];
  interface Leaf { strewn: boolean; outline: Flat[]; lengthM: number }
  const folder = dirname(stone.models);
  const heaped = json<{ stone: { litter: { leavesInHeaps: number; heaps: number } } }>(stone.models).stone.litter;
  /** The leaves of one made file: every piece of the litter of four triangles on six points, its outline seen from above. */
  const leavesOf = (file: string): Leaf[] => {
    const glb = readGlb(resolve(ROOT, folder, file));
    const leaves: Leaf[] = [];
    for (const node of glb.json.nodes ?? []) {
      if (node.mesh === undefined) continue;
      expect(node.rotation, `${file}: the file turns no node`).toBeUndefined();
      const moved = node.translation ?? [0, 0, 0];
      for (const prim of glb.json.meshes[node.mesh].primitives) {
        if ((glb.json.materials ?? [])[prim.material ?? -1]?.name !== LITTER) continue;
        const pa = glb.json.accessors[prim.attributes.POSITION]; const pv = glb.json.bufferViews[pa.bufferView];
        const stride = pv.byteStride ?? 12; const p0 = (pv.byteOffset ?? 0) + (pa.byteOffset ?? 0);
        const points = Array.from({ length: pa.count }, (_n, n) => [0, 4, 8].map((o, i) => glb.bin.readFloatLE(p0 + n * stride + o) + moved[i]));
        const ia = glb.json.accessors[prim.indices!]; const iv = glb.json.bufferViews[ia.bufferView]; const i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
        const index = (i: number): number => (ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + i * 4) : ia.componentType === 5123 ? glb.bin.readUInt16LE(i0 + i * 2) : glb.bin.readUInt8(i0 + i));
        // Points at one place are one point; triangles that share a point are one piece.
        const places = new Map<string, number>();
        const id = points.map((p) => { const key = p.map((v) => v.toFixed(5)).join(','); if (!places.has(key)) places.set(key, places.size); return places.get(key)!; });
        const head = Array.from({ length: places.size }, (_v, k) => k);
        const find = (a: number): number => { let r = a; while (head[r] !== r) { head[r] = head[head[r]]; r = head[r]; } return r; };
        const tris: number[][] = [];
        for (let i = 0; i + 2 < ia.count; i += 3) { const t = [index(i), index(i + 1), index(i + 2)]; tris.push(t); head[find(id[t[1]])] = find(id[t[0]]); head[find(id[t[2]])] = find(id[t[0]]); }
        const piecesBy = new Map<number, number[][]>();
        for (const t of tris) { const r = find(id[t[0]]); piecesBy.set(r, [...(piecesBy.get(r) ?? []), t]); }
        for (const piece of piecesBy.values()) {
          const at = new Map<number, number[]>(); const shares = new Map<number, number>();
          for (const t of piece) for (const i of t) { at.set(id[i], points[i]); shares.set(id[i], (shares.get(id[i]) ?? 0) + 1); }
          if (piece.length !== 4 || at.size !== 6) continue;
          const stalks = [...shares].filter(([, n]) => n === 4).map(([k]) => k);
          expect(stalks.length, `${file}: a leaf is a fan about its stalk end`).toBe(1);
          const s = at.get(stalks[0])!; const rest = [...at.keys()].filter((k) => k !== stalks[0]);
          const far = (k: number): number => Math.hypot(at.get(k)![0] - s[0], at.get(k)![2] - s[2]);
          const tipKey = rest.reduce((best, k) => (far(k) > far(best) ? k : best)); const tip = at.get(tipKey)!;
          const lengthM = far(tipKey); const [ux, uz] = [(tip[0] - s[0]) / lengthM, (tip[2] - s[2]) / lengthM];
          const along = (k: number): number => (at.get(k)![0] - s[0]) * ux + (at.get(k)![2] - s[2]) * uz;
          const side = (k: number): number => (at.get(k)![0] - s[0]) * -uz + (at.get(k)![2] - s[2]) * ux;
          const rim = rest.filter((k) => k !== tipKey).sort((a, b) => along(a) - along(b));
          const [a, b] = rim.slice(0, 2).sort((p, q) => side(p) - side(q)).map((k) => at.get(k)!);
          const [c, d] = rim.slice(2).sort((p, q) => side(p) - side(q)).map((k) => at.get(k)!);
          const strewn = Math.abs(a[1] - b[1]) < 2e-5 && Math.abs(c[1] - d[1]) < 2e-5 && Math.abs((a[1] - s[1]) - 2 * (tip[1] - s[1])) < 4e-5;
          leaves.push({ strewn, lengthM, outline: [s, a, c, tip, d, b].map((p): Flat => [p[0], p[2]]) });
        }
      }
    }
    return leaves;
  };
  /** Whether two outlines meet, seen from above: no line along a side of either parts them. */
  const meet = (p: Flat[], q: Flat[]): boolean => {
    for (const poly of [p, q]) for (let i = 0; i < poly.length; i += 1) {
      const [n0, n1] = [-(poly[(i + 1) % poly.length][1] - poly[i][1]), poly[(i + 1) % poly.length][0] - poly[i][0]];
      const [pa, qa] = [p.map(([x, z]) => x * n0 + z * n1), q.map(([x, z]) => x * n0 + z * n1)];
      if (Math.max(...pa) < Math.min(...qa) || Math.max(...qa) < Math.min(...pa)) return false;
    }
    return true;
  };
  /** How many of the strewn leaves meet another strewn leaf. */
  const meeting = (strewn: Leaf[]): number => strewn.filter((leaf, i) => strewn.some((other, k) => k !== i && Math.hypot(other.outline[0][0] - leaf.outline[0][0], other.outline[0][1] - leaf.outline[0][1]) < 2 * LENGTH_M[1] && meet(leaf.outline, other.outline))).length;
  const littered = bake.parts.filter((row) => row.materials.includes(LITTER));
  const all = littered.map((row) => ({ row, leaves: leavesOf(row.file) }));

  it('no strewn leaf meets another; no floor has more than 10 to the square metre; every leaf is 0.1 to 0.24 m long; the heaps hold the leaves the table counts', () => {
    expect(littered.map((row) => row.part)).toContain(`${UNIT}.chamber-paving`);
    for (const { row, leaves } of all) {
      const strewn = leaves.filter((leaf) => leaf.strewn);
      const solid = solidOfPart(row.part)!;
      expect(meeting(strewn), `${row.file}: strewn leaves that meet another, of ${strewn.length}`).toBe(0);
      expect(strewn.length / (solid.size![0] * solid.size![2]), `${row.file}: strewn leaves to the square metre`).toBeLessThanOrEqual(MOST_PER_M2);
      for (const leaf of leaves) { expect(leaf.lengthM, row.file).toBeGreaterThanOrEqual(LENGTH_M[0] - 1e-3); expect(leaf.lengthM, row.file).toBeLessThanOrEqual(LENGTH_M[1] + 1e-3); }
    }
    const paving = all.find(({ row }) => row.part === `${UNIT}.chamber-paving`)!.leaves;
    expect(paving.filter((leaf) => leaf.strewn).length, 'strewn leaves on the paving of the chamber').toBeGreaterThan(0);
    expect(heaped.heaps).toBeGreaterThan(0);
    expect(all.flatMap(({ leaves }) => leaves).filter((leaf) => !leaf.strewn).length, 'the leaves that lean, in the heaps').toBe(heaped.leavesInHeaps);
  });
  it('fails on a broken copy: a strewn leaf laid again a finger\'s width aside meets the first', () => {
    const strewn = all.find(({ row }) => row.part === `${UNIT}.chamber-paving`)!.leaves.filter((leaf) => leaf.strewn);
    const again: Leaf = { ...strewn[0], outline: strewn[0].outline.map(([x, z]): Flat => [x + 0.02, z]) };
    expect(meeting([...strewn, again])).toBeGreaterThanOrEqual(2);
  });
});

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
