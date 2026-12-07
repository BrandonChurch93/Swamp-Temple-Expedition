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
});
