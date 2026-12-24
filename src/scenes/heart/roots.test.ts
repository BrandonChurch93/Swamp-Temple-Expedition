// The roots round the idol as made files (./roots.ts; the lead's notes n2610 of Dec 4, 2026, 6:51 PM MT, point
// 2, and n2620 of Dec 4, 2026, 7:54 PM MT, point 3; kit/03-METHOD.md, The hands and the tools, Using: short
// lengths, so that each parts at the cut, and the cut pieces fall). Held here: the table names the two pieces,
// whole and cut, in every set, each a file the drawer reads, its bytes and hash the table's, its surfaces the
// look's; the whole file grips inside its thing's box of world/layout.json; every strand of the cut file is a
// stub that stays in the box and lengths below it, none longer than the bake says a length may be, each lying
// at its rest on the altar or on the floor; the slot keeps the tick of the cut from the tick the machete cuts
// the roots; and a drawing whose list of parts names the two files draws the whole file before the cut, every
// node of the cut file as a model of its own while they move, the cut file after, the same from the same tick,
// lower by what the temple went down, and never the grey box beside them, while a list that does not name them
// hands none in and the grey box stands. Nothing here judges how the roots look.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { actOf, areaOf } from '../area.ts';
import { PIECES, strandOf } from '../boardwalk/models.ts';
import { takeReaches, takesOf } from '../logrun/takes.ts';
import { KIND } from '../logrun/words.ts';
import { ROOT, handAt, sources, stateIn, tableBefore, tick, world } from '../../../tests/scenes/checks.ts';
import { boundsOf, readGlb } from '../../../tests/scenes/glb.ts';
import { drawing, drawingBy } from './draw.ts';
import { ROOTS, handedInPieces, pieces, rootsFallTicks, rootsModels, rootsOf, type Piece } from './roots.ts';
import { UNIT, type HeartSlot } from './system.ts';
import { configPaths } from './config-paths.ts';
import { UNIT as FELL_AS } from '../gate/system.ts';
import type { World } from '../../walk/contract.ts';
import rows from './parts.json';
import { trianglesOf as idolTriangles } from '../../../tests/scenes/glb.ts';

interface Solid { name: string; kind: string; centre: number[]; size?: number[]; radius?: number; height?: number }
const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ look: { file: string }; units: Record<string, { build: { stone: { models: string; files: Record<string, string>; proudM: number } } }> }>('config', 'showcase.json');
const stone = config.units[UNIT].build.stone;
const facts = json<{ stone: { cutVines: { strands: number; nodes: number; lengthM: number; longestLengthM: number } } }>(stone.models).stone.cutVines;
const surfaces = json<{ surfaces: { byName: Record<string, unknown> } }>(config.look.file).surfaces.byName;
const take = takesOf(sources, world.table, UNIT)[0];
const part = take.parts[0].part;
const cutAct = actOf(world.table, UNIT, take.verb, take.thing);
const thing = (areaOf(sources, UNIT).solids as Solid[]).find((solid) => solid.name === take.parts[0].name)!;
const lo = thing.centre.map((c, i) => c - thing.size![i] / 2);
const hi = thing.centre.map((c, i) => c + thing.size![i] / 2);
/** How far a box stands out of the thing's box, at most, over its three axes. */
const outOf = (min: number[], max: number[]): number => Math.max(...[0, 1, 2].map((i) => Math.max(lo[i] - min[i], max[i] - hi[i])));
const pieceOf = (name: string, of: Piece[] = pieces): Piece => of.filter((row) => row.piece === name)[0];
const rootsIn = (list: DrawList): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model' && t.part === part);
/** A list of parts whose row of the roots names the two made files, as a built row will. */
const naming = { parts: rows.parts.map((r) => (r.id === part ? { ...r, madeOf: { ...r.madeOf, files: [...r.madeOf.files.filter((f) => !f.endsWith('.glb')), ...pieces.map((row) => `${dirname(stone.models)}/${row.file}`)] } } : r)) };
const slotOf = (state: { slots: Record<string, unknown> }) => state.slots[UNIT] as HeartSlot;
/** The state before the cut, and the states of the ticks from the cut on: the machete's hand is held into the roots. */
function cutRun(ticks: number) {
  const before = stateIn(UNIT, tableBefore(cutAct.id));
  const reach = takeReaches(slotOf(before), world, UNIT).find((r) => r.id === part)!;
  const hand = sources.config.hands.items[cutAct.needs!.inHand![0] as string].hand as 'main' | 'other';
  const states = [];
  let state = before;
  for (let i = 0; i < ticks; i++) { state = tick(state, handAt(state, hand, (reach.shape as { centre: number[] }).centre)); states.push(state); }
  return { before, states };
}

describe('the roots round the idol, as made files', () => {
  it('names the two pieces of the one thing in every set, each a binary glTF 2 beside its table with the table\'s bytes and hash, wearing only surfaces the look holds; a changed byte is caught', () => {
    expect(ROOTS).toBe(part);
    expect(pieces.map((row) => `${row.part} ${row.piece}`).sort()).toEqual([`${part} ${PIECES.cut}`, `${part} ${PIECES.whole}`]);
    for (const path of [stone.models, ...Object.values(stone.files)]) {
      const set = json<{ parts: (Piece | { piece?: undefined })[] }>(path).parts.filter((row): row is Piece => row.piece !== undefined);
      expect(set.map((row) => `${row.part} ${row.piece} ${row.file}`).sort(), path).toEqual(pieces.map((row) => `${row.part} ${row.piece} ${row.file}`).sort());
      expect(pieceOf(PIECES.cut, set).nodes, path).toEqual(pieceOf(PIECES.cut).nodes);
      for (const row of set) {
        const data = readFileSync(resolve(ROOT, dirname(path), row.file));
        expect(data.length, row.file).toBe(row.bytes);
        expect(createHash('sha256').update(data).digest('hex'), row.file).toBe(row.sha256);
        const glb = readGlb(resolve(ROOT, dirname(path), row.file));
        expect([glb.magic, glb.version], row.file).toEqual(['glTF', 2]);
        expect((glb.json.materials ?? []).map((m) => m.name).sort(), row.file).toEqual([...row.materials].sort());
        expect(row.materials.filter((name) => !(name in surfaces)), row.file).toEqual([]);
      }
    }
    const first = pieces[0];
    const broken = Buffer.from(readFileSync(resolve(ROOT, dirname(stone.models), first.file)));
    broken[broken.length - 1] ^= 1;
    expect(createHash('sha256').update(broken).digest('hex')).not.toBe(first.sha256);
  });

  it('keeps the whole file inside its thing\'s box of the layout; a file moved is caught', () => {
    const b = boundsOf(readGlb(resolve(ROOT, dirname(stone.models), pieceOf(PIECES.whole).file)));
    expect(outOf(b.min, b.max)).toBeLessThanOrEqual(stone.proudM);
    expect(outOf(b.min.map((v, i) => v + (i === 0 ? 1 : 0)), b.max.map((v, i) => v + (i === 0 ? 1 : 0)))).toBeGreaterThan(stone.proudM);
  });

  it('makes every strand of the cut file in short lengths that part at the cut: a stub that stays inside the box and swings, and lengths no longer than the bake lets a length be, each of which stood in the box, drops and lies at its rest no lower than the floor', () => {
    const cut = pieceOf(PIECES.cut);
    const nodes = cut.nodes ?? [];
    const glb = readGlb(resolve(ROOT, dirname(stone.models), cut.file));
    const inFile = new Set((glb.json.nodes ?? []).map((node) => node.name));
    expect(nodes.length).toBe(facts.nodes);
    expect(nodes.filter((node) => !inFile.has(node.node)).map((node) => node.node)).toEqual([]);
    expect(facts.longestLengthM).toBeLessThanOrEqual(facts.lengthM);
    const floors = (areaOf(sources, UNIT).solids as Solid[]).filter((solid) => solid.kind === KIND.floor && solid.size);
    const lowest = Math.min(...floors.map((f) => f.centre[1] + f.size![1] / 2));
    const strands = new Map<number, { hang: number; fall: number }>();
    for (const node of nodes) {
      const k = strandOf(node.node);
      expect(k, node.node).not.toBeNull();
      const of = strands.get(k!) ?? { hang: 0, fall: 0 };
      strands.set(k!, of);
      const b = boundsOf(glb, node.node);
      expect(node.moves, node.node).toBeDefined();
      if (node.moves!.kind === 'swing') {
        of.hang += 1;
        expect(outOf(b.min, b.max), node.node).toBeLessThanOrEqual(stone.proudM);
        expect(Math.hypot(...node.moves!.axis), node.node).toBeCloseTo(1, 4);
      } else {
        of.fall += 1;
        expect(outOf(node.moves!.from, node.moves!.from), node.node).toBeLessThanOrEqual(stone.proudM);
        expect(Math.hypot(...b.max.map((v, i) => v - b.min[i])), node.node).toBeLessThanOrEqual(facts.lengthM + thing.size![2]);
        expect(b.min[1], node.node).toBeGreaterThanOrEqual(lowest - stone.proudM);
        expect(b.max[1], node.node).toBeLessThanOrEqual(hi[1]);
        expect(node.moves!.drop[1], node.node).toBeLessThanOrEqual(node.moves!.from[1]);
        expect(node.moves!.dropShare, node.node).toBeGreaterThan(0);
      }
    }
    expect(strands.size).toBe(facts.strands);
    expect([...strands.values()].filter((of) => of.hang !== 1 || of.fall < 1)).toEqual([]);
  });

  it('takes the time of the fall from the heart\'s own key, follows it when it changes, fails by its name without it, and lists no key of the gate', () => {
    const units = sources.config.units as unknown as Record<string, { build: Record<string, unknown> }>;
    const seconds = units[UNIT].build.rootsFallSeconds as number;
    const worldWith = (build: Record<string, unknown>): World => ({ ...world, sources: { ...sources, config: { ...sources.config, units: { ...units, [UNIT]: { ...units[UNIT], build } } } } as unknown as World['sources'] });
    const ticksOf = (s: number) => Math.max(1, Math.round(s / world.tickSeconds));
    expect(seconds).toBeGreaterThan(0);
    expect(rootsFallTicks(world)).toBe(ticksOf(seconds));
    const twice = seconds + seconds;
    expect(rootsFallTicks(worldWith({ ...units[UNIT].build, rootsFallSeconds: twice }))).toBe(ticksOf(twice));
    expect(ticksOf(twice)).toBeGreaterThan(ticksOf(seconds));
    const { rootsFallSeconds: _gone, ...without } = units[UNIT].build;
    expect(() => rootsFallTicks(worldWith(without))).toThrow(/rootsFallSeconds/);
    expect(configPaths.filter((path) => path.startsWith(`units.${FELL_AS}.`))).toEqual([]);
  });

  it('keeps the tick of the cut in the slot from the tick the machete cuts the roots, and none in a state made after the cut', () => {
    const { before, states } = cutRun(rootsFallTicks(world) + 3);
    expect(slotOf(before).gone).not.toContain(part);
    expect(slotOf(before).cutAt).toBeUndefined();
    const at = states.findIndex((state) => slotOf(state).gone.includes(part));
    expect(at).toBeGreaterThanOrEqual(0);
    for (const state of states.slice(0, at)) expect(slotOf(state).cutAt).toBeUndefined();
    for (const state of states.slice(at)) expect(slotOf(state).cutAt, `tick ${state.tick}`).toBe(states[at].tick);
    const after = slotOf(stateIn(UNIT, cutAct.to));
    expect(after.gone).toContain(part);
    expect(after.cutAt).toBeUndefined();
  });

  it('draws, by a list that names the two files, the whole file before the cut, every node of the cut file as a model of its own while the pieces move, the cut file after, the same from the same tick, lower by what the temple went down, and never the grey box; by this folder\'s list as it stands, what its row names', () => {
    const total = rootsFallTicks(world);
    const named = drawingBy(naming);
    const run = () => {
      const { before, states } = cutRun(total + 3);
      return { before: named.draw(slotOf(before), before.tick, world), frames: states.map((state) => ({ cut: slotOf(state).gone.includes(part), since: state.tick - (slotOf(state).cutAt ?? state.tick), list: named.draw(slotOf(state), state.tick, world) })) };
    };
    const a = run();
    expect(JSON.stringify(run())).toEqual(JSON.stringify(a));
    expect(rootsIn(a.before).map((m) => [m.piece, m.node])).toEqual([[PIECES.whole, undefined]]);
    expect(standInsOf(a.before).filter((s) => s.part === part)).toEqual([]);
    const moving = a.frames.filter((f) => f.cut && f.since < total);
    const atRest = a.frames.filter((f) => f.cut && f.since >= total);
    expect(moving.length).toBe(total);
    expect(atRest.length).toBeGreaterThan(1);
    const names = (pieceOf(PIECES.cut).nodes ?? []).map((node) => node.node).sort();
    for (const f of moving) {
      const models = rootsIn(f.list);
      expect(models.map((m) => m.node).sort(), `tick ${f.since} of the fall`).toEqual(names);
      expect(models.every((m) => m.piece?.startsWith(`${PIECES.cut}:`))).toBe(true);
      expect(standInsOf(f.list).filter((s) => s.part === part)).toEqual([]);
    }
    expect(new Set(moving.map((f) => JSON.stringify(rootsIn(f.list)))).size).toBe(moving.length);
    for (const f of atRest) {
      expect(rootsIn(f.list).map((m) => [m.piece, m.node, m.pose.p])).toEqual([[PIECES.cut, undefined, [0, 0, 0]]]);
      expect(standInsOf(f.list).filter((s) => s.part === part)).toEqual([]);
    }
    // A state made after the cut has the pieces at rest, and the temple takes them down with it.
    const after = slotOf(stateIn(UNIT, cutAct.to));
    expect(rootsIn(named.draw(after, 0, world)).map((m) => [m.piece, m.node])).toEqual([[PIECES.cut, undefined]]);
    const models = rootsOf(sources, naming);
    expect(models.map((m) => m.piece).sort()).toEqual([PIECES.cut, PIECES.whole]);
    expect(rootsModels(models, { cut: true }, 0, world, 1).map((m) => m.pose.p)).toEqual([[0, -1, 0]]);
    expect(rootsModels(models, { cut: false }, 0, world, 1).map((m) => [m.piece, m.pose.p])).toEqual([[PIECES.whole, [0, -1, 0]]]);
    // By this folder's own list: the files its row names, and where it names none, the grey box until the cut and nothing after it.
    const own = handedInPieces();
    const { before, states } = cutRun(2);
    expect(rootsIn(drawing.draw(slotOf(before), before.tick, world)).length).toBe(own.length === 0 ? 0 : 1);
    expect(standInsOf(drawing.draw(slotOf(before), before.tick, world)).filter((s) => s.part === part).length).toBe(own.length === 0 ? 1 : 0);
    expect(standInsOf(drawing.draw(slotOf(states[1]), states[1].tick, world)).filter((s) => s.part === part)).toEqual([]);
    // Red on a broken copy: a list that names no made file hands none in, and no model is made of none.
    const without = { parts: rows.parts.map((r) => (r.id === part ? { ...r, madeOf: { ...r.madeOf, files: r.madeOf.files.filter((f) => !f.endsWith('.glb')) } } : r)) };
    expect(handedInPieces(without)).toEqual([]);
    expect(rootsOf(sources, without)).toEqual([]);
    expect(handedInPieces(naming).length).toBe(pieces.length);
    expect(rootsModels([], { cut: true, cutAt: 0 }, 1, world)).toEqual([]);
  });

  it('keeps one thin gripping root only on the whole file, at the back of its lowered layout box', () => {
    const total = rootsFallTicks(world);
    const { before, states } = cutRun(total + 3);
    const fall = states.filter((s) => slotOf(s).gone.includes(part));
    expect(total).toBeGreaterThan(1);
    expect(fall.length).toBeGreaterThan(total);
    expect(slotOf(fall[0]).cutAt).toBe(fall[0].tick);
    const grey = drawingBy({ parts: rows.parts.map((r) => r.id !== part ? r : {
      ...r, madeOf: { ...r.madeOf, files: r.madeOf.files.filter((f) => !f.endsWith('.glb')) },
    }) });
    const cached = rootsOf(sources);
    const clean = rootsOf(sources, naming);
    expect(cached).toEqual(clean);
    expect(cached.map((m) => m.piece).sort()).toEqual([PIECES.cut, PIECES.whole]);
    expect(cached.every((m) => m.failedStandIn === undefined)).toBe(true);
    const [width, height, depth] = thing.size!;
    const d = Math.min(height / 10, depth);
    const boxes = (list: DrawList) => standInsOf(list).filter((s) => s.part === part);

    function check(slot: HeartSlot, at: number, downM = 0) {
      const input = structuredClone(slot);
      const cut = slot.gone.includes(part);
      const plain = grey.draw(slot, at, world);
      const page = drawing.draw(slot, at, world);
      expect(slot).toEqual(input);
      expect(rootsOf(sources)).toEqual(clean);
      expect(rootsIn(plain)).toEqual([]);
      expect(boxes(plain)).toHaveLength(cut ? 0 : 1);
      expect(boxes(page)).toEqual([]);
      const models = rootsIn(page);
      const expected = rootsModels(clean, { cut, cutAt: slot.cutAt }, at, world, downM);
      expect(models.length).toBeGreaterThan(0);
      expect(models.map(({ failedStandIn: _nested, ...model }) => model)).toEqual(expected);
      if (cut) {
        expect(models.every((m) => m.failedStandIn === undefined)).toBe(true);
        return;
      }
      expect(models).toHaveLength(1);
      const [model] = models;
      expect(model).toMatchObject({ part, unit: UNIT, piece: PIECES.whole, standIn: false });
      expect(model.node).toBeUndefined();
      const [box] = boxes(plain);
      expect(box.shape).toEqual({ kind: 'box', size: thing.size });
      const [x, y, z] = thing.centre;
      expect(box.pose.p).toEqual([x, y - downM, z]);
      const root = model.failedStandIn!;
      expect(root).toMatchObject({
        is: 'standin', standIn: true, part, unit: UNIT, piece: PIECES.whole,
        shape: { kind: 'cylinder', axis: 'x', size: [width, d, d] }, pose: { q: box.pose.q },
      });
      [x, y - downM - height / 8, z - (depth - d) / 2].forEach((v, i) => expect(root.pose.p[i]).toBeCloseTo(v, 9));
      const idol = (areaOf(sources, UNIT).solids as Solid[]).find((s) => s.name === 'Idol')!;
      const foot = idol.centre[1] - idol.size![1] / 2 - downM;
      expect(d).toBeCloseTo(0.06, 9);
      expect(root.pose.p[2] - d / 2).toBeCloseTo(lo[2], 9);
      expect(root.pose.p[1] + d / 2).toBeGreaterThan(foot);
      expect(root.pose.p[1] + d / 2).toBeLessThanOrEqual(foot + idol.size![1] / 5);
    }

    const rest = slotOf(before);
    check(rest, before.tick);
    const first = rootsIn(drawing.draw(rest, before.tick, world));
    const snapshot = structuredClone(first);
    check({ ...rest, sink: { fromM: 0, downM: height } }, before.tick, height);
    for (const state of [fall[0], fall[Math.floor(total / 2)], fall[total], stateIn(UNIT, cutAct.to)]) {
      check(slotOf(state), state.tick);
    }
    expect(first).toEqual(snapshot);
    expect(rootsIn(drawing.draw(rest, before.tick, world))).toEqual(snapshot);
    expect(cached).toEqual(clean);
  });
});

// The idol is seen past the roots round it (the deputy's notes n4284 and n4289 of Dec 11, 2026: in the heart's own
// still beside S12 at phone size the idol "cannot be found: at the trunk's middle stand a few pale crooked bars";
// the plan taken: "the head and chest open, one gripping root low, hair roots thin"). Held here by code, with no
// picture: from the camera of the picture (world/layout.json, the heart's camera of scene 12) a straight line is
// drawn to the middle of one in every few triangles of the idol's figure (the hands' made file, its origin at the
// middle of the layout's solid `Idol`, no turn), those on its near side. A place is seen where the line meets no
// triangle of the whole file of the roots round the idol before it. At least 0.8 of the places are seen, 0.98 of
// those in the top quarter of the solid's height (the head) and 0.85 of those in the quarter under it (the chest).
// Read: the layout, the config's path of the figure, the full set's file. Not read: the tree's trunk and the other
// files of the heart, the light, the tone; whether the figure reads by value is seen in a still, not here.
describe('the idol is seen past the roots round it, from the camera of its picture', () => {
  const SEEN_01 = 0.8;
  const HEAD_01 = 0.98;
  const CHEST_01 = 0.85;
  const PLACES = 1500;
  const layoutOf = json<{ areas: { unit?: string; cameras?: { scene: string; p: number[] }[]; solids: Solid[] }[] }>('world', 'layout.json');
  const heart = layoutOf.areas.find((a) => a.unit === UNIT)!;
  const eye = heart.cameras!.find((c) => c.scene.startsWith('12 '))!.p;
  const idol = heart.solids.find((s) => s.name === 'Idol')!;
  const figurePath = json<{ hands: { build: { toolModels: { idol: string } } } }>('config', 'showcase.json').hands.build.toolModels.idol;
  const figure = idolTriangles(readGlb(resolve(ROOT, 'public', figurePath))).map((v, i) => v + idol.centre[i % 3]);
  const wholeFile = (): Float32Array => idolTriangles(readGlb(resolve(ROOT, dirname(stone.models), pieceOf(PIECES.whole).file)));
  /** The nearest meeting of the line from `from` along `dir` with the triangles, as a share of `dir`; Infinity where none. */
  const nearest = (tris: Float32Array, from: number[], dir: number[]): number => {
    let best = Infinity;
    for (let t = 0; t < tris.length; t += 9) {
      const e1 = [tris[t + 3] - tris[t], tris[t + 4] - tris[t + 1], tris[t + 5] - tris[t + 2]];
      const e2 = [tris[t + 6] - tris[t], tris[t + 7] - tris[t + 1], tris[t + 8] - tris[t + 2]];
      const h = [dir[1] * e2[2] - dir[2] * e2[1], dir[2] * e2[0] - dir[0] * e2[2], dir[0] * e2[1] - dir[1] * e2[0]];
      const a = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
      if (Math.abs(a) < 1e-14) continue;
      const s = [from[0] - tris[t], from[1] - tris[t + 1], from[2] - tris[t + 2]];
      const u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / a;
      if (u < 0 || u > 1) continue;
      const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
      const v = (dir[0] * q[0] + dir[1] * q[1] + dir[2] * q[2]) / a;
      if (v < 0 || u + v > 1) continue;
      const far = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / a;
      if (far > 1e-6 && far < best) best = far;
    }
    return best;
  };
  /** The triangles that come near the lines from the eye to the figure: those that touch the box round the two. */
  const nearTheLines = (tris: Float32Array): Float32Array => {
    const lo = [0, 1, 2].map((k) => Math.min(eye[k], idol.centre[k] - 0.45));
    const hi = [0, 1, 2].map((k) => Math.max(eye[k], idol.centre[k] + 0.45));
    const keep: number[] = [];
    for (let t = 0; t < tris.length; t += 9) {
      if ([0, 1, 2].some((k) => Math.max(tris[t + k], tris[t + 3 + k], tris[t + 6 + k]) < lo[k] || Math.min(tris[t + k], tris[t + 3 + k], tris[t + 6 + k]) > hi[k])) continue;
      for (let i = 0; i < 9; i += 1) keep.push(tris[t + i]);
    }
    return new Float32Array(keep);
  };
  /** The places of the figure's near side: the middle of one in every few of its triangles, not behind the figure itself. */
  const places: number[][] = [];
  const every = Math.max(1, Math.floor(figure.length / 9 / PLACES));
  for (let t = 0; t < figure.length; t += 9 * every) {
    const p = [0, 1, 2].map((k) => (figure[t + k] + figure[t + 3 + k] + figure[t + 6 + k]) / 3);
    if (nearest(figure, eye, p.map((v, k) => v - eye[k])) >= 1 - 2e-3) places.push(p);
  }
  /** The shares of the places that are seen past the roots: of all, of the head's, of the chest's. */
  const seenPast = (roots: Float32Array): { all: number; head: number; chest: number } => {
    const near = nearTheLines(roots);
    const foot = idol.centre[1] - idol.size![1] / 2;
    const count = { all: [0, 0], head: [0, 0], chest: [0, 0] };
    for (const p of places) {
      const seen = nearest(near, eye, p.map((v, k) => v - eye[k])) >= 1 - 1e-3 ? 1 : 0;
      const up = (p[1] - foot) / idol.size![1];
      for (const band of ['all', up >= 0.75 ? 'head' : up >= 0.5 ? 'chest' : ''] as const) if (band) { count[band][0] += seen; count[band][1] += 1; }
    }
    return { all: count.all[0] / count.all[1], head: count.head[0] / count.head[1], chest: count.chest[0] / count.chest[1] };
  };
  it('sees at least 0.8 of the figure\'s near side, 0.98 of its head and 0.85 of its chest', () => {
    expect(places.length).toBeGreaterThan(500);
    const seen = seenPast(wholeFile());
    expect(seen.all, `seen ${JSON.stringify(seen)}`).toBeGreaterThanOrEqual(SEEN_01);
    expect(seen.head, `seen ${JSON.stringify(seen)}`).toBeGreaterThanOrEqual(HEAD_01);
    expect(seen.chest, `seen ${JSON.stringify(seen)}`).toBeGreaterThanOrEqual(CHEST_01);
  });
  it('fails on a broken copy: a root laid across the head, and no roots at all read as all seen', () => {
    // A flat root 0.3 m wide across the top quarter of the solid, 0.25 m nearer the camera than its middle.
    const [x, y, z] = [idol.centre[0], idol.centre[1] + idol.size![1] / 2, idol.centre[2] + 0.25];
    const across = new Float32Array([x - 0.15, y - 0.075, z, x + 0.15, y - 0.075, z, x + 0.15, y + 0.02, z, x - 0.15, y - 0.075, z, x + 0.15, y + 0.02, z, x - 0.15, y + 0.02, z]);
    const roots = wholeFile();
    const broken = new Float32Array(roots.length + across.length);
    broken.set(roots);
    broken.set(across, roots.length);
    expect(seenPast(broken).head).toBeLessThan(0.5);
    expect(seenPast(new Float32Array(0))).toEqual({ all: 1, head: 1, chest: 1 });
  });
});
