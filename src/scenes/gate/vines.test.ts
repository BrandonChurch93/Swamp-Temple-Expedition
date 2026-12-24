// The vines and roots over the door as made files (./vines.ts; the lead's note n2610 of Dec 4, 2026, 6:51 PM MT,
// point 4; kit/03-METHOD.md, The hands and the tools, Using: short lengths, so that each parts at the cut, and
// the cut pieces fall). Held here: the table names the two pieces, whole and cut, in every set, each a file the
// drawer reads, its bytes and hash the table's, its surfaces the look's; the whole file hangs inside its thing's
// box of world/layout.json; every strand of the cut file is a stub that hangs inside the box and lengths below
// it, none longer than the bake says a length may be, each lying on the floor at its rest; the page draws the
// whole file before the cut, every node of the cut file as a model of its own while they move, the cut file
// after, the same from the same tick, and never the grey slab beside them; and a row of parts.json that does not
// name the files hands none in. Nothing here judges how the vines look.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { areaOf, partOf, thingOf } from '../area.ts';
import { PIECES, strandOf } from '../boardwalk/models.ts';
import { cutBuildOf, cutRow } from '../cut.ts';
import { ROOT, bladeHand, drawn, fallTicks, sources, stateIn, swing, tableBefore, world } from '../../../tests/scenes/checks.ts';
import { boundsOf, readGlb } from '../../../tests/scenes/glb.ts';
import { UNIT, type GateSlot } from './system.ts';
import { handedInPieces, pieces, vinesModels, vinesOf, type Piece } from './vines.ts';
import rows from './parts.json';

interface Solid { name: string; kind: string; centre: number[]; size?: number[] }
const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ look: { file: string }; units: Record<string, { build: { stone: { models: string; files: Record<string, string>; proudM: number } } }> }>('config', 'showcase.json');
const stone = config.units[UNIT].build.stone;
const facts = json<{ stone: { cutVines: { strands: number; nodes: number; lengthM: number; longestLengthM: number } } }>(stone.models).stone.cutVines;
const surfaces = json<{ surfaces: { byName: Record<string, unknown> } }>(config.look.file).surfaces.byName;
const thing = thingOf(sources, UNIT, 'cut') as Solid;
const part = partOf(UNIT, thing.name);
const lo = thing.centre.map((c, i) => c - thing.size![i] / 2);
const hi = thing.centre.map((c, i) => c + thing.size![i] / 2);
const floors = (areaOf(sources, UNIT).solids as Solid[]).filter((solid) => solid.kind === 'floor' && solid.size);
/** The top of the floor under a point. */
const floorAt = (p: number[]): number => Math.max(...floors.filter((f) => Math.abs(p[0] - f.centre[0]) <= f.size![0] / 2 && Math.abs(p[2] - f.centre[2]) <= f.size![2] / 2).map((f) => f.centre[1] + f.size![1] / 2));
/** How far a box stands out of the thing's box, at most, over its three axes. */
const outOf = (min: number[], max: number[]): number => Math.max(...[0, 1, 2].map((i) => Math.max(lo[i] - min[i], max[i] - hi[i])));
const pieceOf = (name: string, of: Piece[] = pieces): Piece => of.filter((row) => row.piece === name)[0];
const vinesIn = (list: DrawList): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model' && t.part === part);

describe('the vines over the door, as made files', () => {
  it('names the two pieces of the one thing in every set, each a binary glTF 2 beside its table with the table\'s bytes and hash, wearing only surfaces the look holds; a changed byte is caught', () => {
    expect(pieces.map((row) => `${row.part} ${row.piece}`).sort()).toEqual([`${part} ${PIECES.cut}`, `${part} ${PIECES.whole}`]);
    for (const path of [stone.models, ...Object.values(stone.files)]) {
      const set = json<{ parts: (Piece | { piece?: undefined })[] }>(path).parts.filter((row): row is Piece => row.piece !== undefined);
      expect(set.map((row) => `${row.part} ${row.piece} ${row.file}`).sort(), path).toEqual(pieces.map((row) => `${row.part} ${row.piece} ${row.file}`).sort());
      // The nodes and their ways are the same in every set: the page reads them from the full set's table.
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

  it('hangs the whole file inside its thing\'s box of the layout, from the top of the box or the stone over it down; a file moved is caught', () => {
    const b = boundsOf(readGlb(resolve(ROOT, dirname(stone.models), pieceOf(PIECES.whole).file)));
    expect(outOf(b.min, b.max)).toBeLessThanOrEqual(stone.proudM);
    // It fills the box across and down: no side is left bare by more than the box is deep.
    expect(Math.max(b.min[0] - lo[0], hi[0] - b.max[0], b.min[1] - lo[1])).toBeLessThanOrEqual(thing.size![2]);
    expect(outOf(b.min.map((v, i) => v + (i === 0 ? 1 : 0)), b.max.map((v, i) => v + (i === 0 ? 1 : 0)))).toBeGreaterThan(stone.proudM);
  });

  it('makes every strand of the cut file in short lengths that part at the cut: a stub that hangs inside the box and swings, and below it lengths no longer than the bake lets a length be, each of which stood in the box, drops and lies on the floor at its rest', () => {
    const cut = pieceOf(PIECES.cut);
    const nodes = cut.nodes ?? [];
    const glb = readGlb(resolve(ROOT, dirname(stone.models), cut.file));
    const inFile = new Set((glb.json.nodes ?? []).map((node) => node.name));
    expect(nodes.length).toBe(facts.nodes);
    expect(nodes.filter((node) => !inFile.has(node.node)).map((node) => node.node)).toEqual([]);
    expect(facts.longestLengthM).toBeLessThanOrEqual(facts.lengthM);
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
        // The stub: it hangs where the file has it, inside the box, from the box's top or the stone over it.
        expect(outOf(b.min, b.max), node.node).toBeLessThanOrEqual(stone.proudM);
        expect(Math.abs(b.max[1] - node.at.p[1]), node.node).toBeLessThanOrEqual(stone.proudM);
        expect(Math.hypot(...node.moves!.axis), node.node).toBeCloseTo(1, 4);
        expect(Math.abs(node.moves!.axis[1]), node.node).toBe(0);
      } else {
        of.fall += 1;
        // A length: it stood in the box, under its stub; it is short; at its rest it lies on the floor, no higher over it than the box is deep.
        expect(outOf(node.moves!.from, node.moves!.from), node.node).toBeLessThanOrEqual(0);
        expect(Math.hypot(...b.max.map((v, i) => v - b.min[i])), node.node).toBeLessThanOrEqual(facts.lengthM + thing.size![2]);
        const floor = floorAt(node.at.p);
        expect(b.min[1], node.node).toBeGreaterThanOrEqual(floor - stone.proudM);
        expect(b.max[1], node.node).toBeLessThanOrEqual(floor + thing.size![2]);
        expect(node.moves!.drop[1], node.node).toBeGreaterThanOrEqual(floorAt(node.moves!.drop));
        expect(node.moves!.dropShare, node.node).toBeGreaterThan(0);
      }
    }
    expect(strands.size).toBe(facts.strands);
    // Every strand parts: one stub, and at least one length below it.
    expect([...strands.values()].filter((of) => of.hang !== 1 || of.fall < 1)).toEqual([]);
  });

  it('draws the whole file before the cut, every node of the cut file as a model of its own while the pieces move, the cut file after, the same from the same tick, and never the grey slab; a row that names no made file hands none in', () => {
    const { row } = cutRow(world, UNIT);
    const total = fallTicks(world, UNIT);
    const slotOf = (state: { slots: Record<string, unknown> }) => (state.slots[UNIT] as GateSlot).vines;
    const before = drawn(UNIT, stateIn(UNIT, tableBefore(row.id)));
    expect(vinesIn(before).map((m) => m.piece)).toEqual([PIECES.whole]);
    expect(standInsOf(before).filter((s) => s.part === part)).toEqual([]);
    const run = () => {
      let state = swing(stateIn(UNIT, tableBefore(row.id)), UNIT, bladeHand(UNIT), cutBuildOf(sources, UNIT).swings);
      const frames = [{ fallen: slotOf(state).fallenTicks, list: drawn(UNIT, state) }];
      for (let i = 0; i < total + 2; i++) {
        state = swing(state, UNIT, bladeHand(UNIT), 1);
        frames.push({ fallen: slotOf(state).fallenTicks, list: drawn(UNIT, state) });
      }
      return frames;
    };
    const a = run();
    expect(JSON.stringify(run())).toEqual(JSON.stringify(a));
    const moving = a.filter((f) => f.fallen < total);
    const atRest = a.filter((f) => f.fallen >= total);
    expect(moving.length).toBeGreaterThan(0);
    expect(atRest.length).toBeGreaterThan(1);
    const names = (pieceOf(PIECES.cut).nodes ?? []).map((node) => node.node).sort();
    for (const f of moving) {
      const models = vinesIn(f.list);
      expect(models.map((m) => m.node).sort(), `tick ${f.fallen} of the fall`).toEqual(names);
      expect(models.every((m) => m.piece?.startsWith(`${PIECES.cut}:`))).toBe(true);
      expect(standInsOf(f.list).filter((s) => s.part === part)).toEqual([]);
    }
    expect(new Set(moving.map((f) => JSON.stringify(vinesIn(f.list)))).size).toBe(moving.length);
    for (const f of atRest) {
      expect(vinesIn(f.list).map((m) => [m.piece, m.node])).toEqual([[PIECES.cut, undefined]]);
      expect(standInsOf(f.list).filter((s) => s.part === part)).toEqual([]);
    }
    // Red on a broken copy: a row that no longer names the made files hands none in, and no model is made of none.
    const without = { parts: rows.parts.map((r) => (r.id === part ? { ...r, madeOf: { ...r.madeOf, files: r.madeOf.files.filter((f) => !f.endsWith('.glb')) } } : r)) };
    expect(handedInPieces(without)).toEqual([]);
    expect(vinesOf(sources, without)).toEqual([]);
    expect(handedInPieces().length).toBe(pieces.length);
    expect(vinesModels([], slotOf(stateIn(UNIT, tableBefore(row.id))), 0, world)).toEqual([]);
  });
});

it('keeps one solid box until the final swing without changing the cut nodes or cached files', () => {
  const { row } = cutRow(world, UNIT);
  const start = () => stateIn(UNIT, tableBefore(row.id));
  const { swings } = cutBuildOf(sources, UNIT);
  const total = fallTicks(world, UNIT);
  const cached = vinesOf(sources);
  expect(cached.every((m) => m.failedStandIn === undefined && m.keepPieceWhileLoading === undefined)).toBe(true);
  const before = JSON.stringify(cached);
  const nodes = (pieceOf(PIECES.cut).nodes ?? []).map(({ node }) => [PIECES.cut + ':' + node, node]);
  expect(nodes.length).toBeGreaterThan(1);
  expect(swings).toBeGreaterThan(1);

  function check(state: ReturnType<typeof start>, phase: 'whole' | 'partial' | 'falling' | 'settled') {
    const list = drawn(UNIT, state);
    const models = vinesIn(list);
    expect(standInsOf(list).filter((s) => s.part === part)).toEqual([]);
    const expected = phase === 'whole' ? [[PIECES.whole, undefined]]
      : phase === 'settled' ? [[PIECES.cut, undefined]] : nodes;
    expect(models.map((m) => [m.piece, m.node]), phase).toEqual(expected);
    const first = models[0];
    expect(models.filter((m) => m.keepPieceWhileLoading !== undefined).map((m) => [m.piece, m.keepPieceWhileLoading]))
      .toEqual(phase === 'partial' ? [[first.piece, PIECES.whole]] : []);
    const boxes = models.filter((m) => m.failedStandIn !== undefined).map((m) => m.failedStandIn);
    if (phase === 'whole' || phase === 'partial') {
      expect(first).toMatchObject({ part, unit: UNIT, standIn: false });
      expect(boxes).toEqual([{
        is: 'standin', part, unit: UNIT, piece: first.piece, standIn: true,
        shape: { kind: 'box', size: thing.size }, pose: { p: thing.centre, q: [0, 0, 0, 1] },
      }]);
      expect(first.failedStandIn).toBe(boxes[0]);
    } else expect(boxes).toEqual([]);
    expect(JSON.stringify(cached)).toBe(before);
  }

  check(start(), 'whole');
  for (let n = 1; n < swings; n++) {
    const state = swing(start(), UNIT, bladeHand(UNIT), n);
    const vines = (state.slots[UNIT] as GateSlot).vines;
    expect(vines).toMatchObject({ cut: false, swings: n });
    expect(vines.passes).toHaveLength(n);
    check(state, 'partial');
  }
  let state = swing(start(), UNIT, bladeHand(UNIT), swings);
  const vines = () => (state.slots[UNIT] as GateSlot).vines;
  expect(vines().cut).toBe(true);
  expect(vines().fallenTicks).toBeLessThan(total);
  check(state, 'falling');
  for (let i = 0; i < total; i++) state = swing(state, UNIT, bladeHand(UNIT), 1);
  expect(vines().fallenTicks).toBe(total);
  check(state, 'settled');
  check(start(), 'whole');
});
