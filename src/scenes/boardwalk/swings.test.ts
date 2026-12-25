// Every swing at the vine curtain is seen to cut (the lead's note n2400 of Dec 4, 2026, 5:47 AM MT, point 4;
// kit/02-SUBJECT.md, the row "Vines that are cut"; src/walk/WALK.md, the boardwalk): after each swing the strands
// it went through hang cut and their lower lengths fall and lie; with the last swing the way is open; the same
// for a swing anywhere along the curtain, and the same on every run. Each check here is held against a broken
// copy of what it guards.
import { describe, expect, it } from 'vitest';
import type { BuiltModel } from '../../core/draw.ts';
import table from '../../../public/models/boardwalk/models.json';
import type { WorldState } from '../../walk/contract.ts';
import { partOf, thingOf } from '../area.ts';
import { CUT, acrossOf, cutBuildOf, cutRow, movingCut } from '../cut.ts';
import { bladeHand, drawn, fallTicks, handAt, sources, stateIn, tableBefore, tick, world } from '../../../tests/scenes/checks.ts';
import { curtainModels } from './draw.ts';
import { builtModels, cutNodes, strandOf, strandsOf, takenBy, type ModelTable, type NodeRow } from './models.ts';
import { poseOfNode } from './moves.ts';
import { UNIT, type BoardwalkSlot } from './system.ts';
import { stepCut } from '../cut.ts';
import { standInOf } from '../standins.ts';
import type { TickEvent } from '../../walk/contract.ts';
import { makeWorld, stillInputs } from '../../walk/state.ts';
import { step } from '../../walk/step.ts';
import { handsOf } from '../../hands/shapes.ts';
import { systems as handSystems } from '../../hands/systems.ts';
import { ticksUntil } from '../../hands/testing.ts';
import { systems as sceneSystems } from '../systems.ts';

const curtainOf = (state: WorldState) => (state.slots[UNIT] as BoardwalkSlot).curtain;
const vines = thingOf(sources, UNIT, CUT);
const part = partOf(UNIT, vines.name);
const build = cutBuildOf(sources, UNIT);
const total = fallTicks(world, UNIT);
const nodes = cutNodes(table as ModelTable);
const strands = strandsOf(nodes, (p) => acrossOf(vines, p));
const { row } = cutRow(world, UNIT);
const start = () => stateIn(UNIT, tableBefore(row.id));
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const piecesOf = (state: WorldState): BuiltModel[] => drawn(UNIT, state).filter((t): t is BuiltModel => t.is === 'model' && t.part === part);

/** A place in front of the curtain, `across` metres from its middle along its width, within the blade's reach. */
function before(across: number): number[] {
  const turn = ((vines.turn_y_deg ?? 0) * Math.PI) / 180;
  const along = build.reachM / 2;
  return [vines.centre[0] + across * Math.cos(turn) + along * Math.sin(turn), vines.centre[1], vines.centre[2] - across * Math.sin(turn) + along * Math.cos(turn)];
}

/** One swing of the hand with the blade to a place across the curtain, and a tick of rest there. */
function swingAt(state: WorldState, across: number): WorldState {
  const hand = bladeHand(UNIT);
  const moved = tick(state, handAt(state, hand, before(across)));
  return tick(moved, handAt(moved, hand, before(across)));
}

/** Ticks with the hand at rest where it is. */
function rest(state: WorldState, ticks: number, see: (state: WorldState) => void = () => undefined): WorldState {
  const hand = bladeHand(UNIT);
  let now = state;
  for (let i = 0; i < ticks; i++) {
    now = tick(now, handAt(now, hand, now.walker.hands[hand].p));
    see(now);
  }
  return now;
}

/**
 * What is wrong with the curtain as it is drawn at a state (`pieces`: the models of its part), read against the
 * slot's own swings: nothing where every strand a swing took stands where the time since that swing has it, every
 * other strand hangs where it hung, and each swing took its even share of what still hung, nearest to its place.
 */
function swingFaults(state: WorldState, pieces: readonly BuiltModel[] = piecesOf(state)): string[] {
  const slot = curtainOf(state);
  const passes = slot.passes ?? [];
  const faults: string[] = [];
  if (passes.length !== slot.swings) faults.push(`${slot.swings} swings are counted and ${passes.length} are kept with their tick and place`);
  if (slot.swings === 0 || (slot.cut && slot.fallenTicks >= total)) {
    if (pieces.length !== 1 || pieces[0].node !== undefined) faults.push(`the curtain at rest is drawn as ${pieces.length} things`);
    return faults;
  }
  const taken = takenBy(strands, passes, build.swings);
  let left = strands.length;
  passes.forEach((pass, i) => {
    const mine = strands.filter((s) => taken.get(s.strand) === i);
    const hanging = strands.filter((s) => (taken.get(s.strand) ?? passes.length) > i);
    const share = i === build.swings - 1 ? left : Math.ceil(left / (build.swings - i));
    if (mine.length !== share) faults.push(`swing ${i + 1} took ${mine.length} strands, its share is ${share}`);
    if (mine.length === 0) faults.push(`swing ${i + 1} cut nothing`);
    left -= mine.length;
    const reach = Math.max(...mine.map((s) => Math.abs(s.across - pass.across)));
    const next = Math.min(...hanging.map((s) => Math.abs(s.across - pass.across)));
    if (reach > next + 1e-9) faults.push(`swing ${i + 1} left a strand hanging that is nearer to the blade than one it cut`);
  });
  if (slot.cut && taken.size !== strands.length) faults.push(`the way is open and ${strands.length - taken.size} strands were taken by no swing`);
  const drawnAt = new Map(pieces.map((model) => [model.node, model]));
  if (pieces.length !== nodes.length) faults.push(`${pieces.length} things are drawn for the ${nodes.length} nodes of the cut file`);
  for (const node of nodes) {
    const model = drawnAt.get(node.node);
    if (model === undefined) { faults.push(`${node.node} is not drawn`); continue; }
    const strand = strandOf(node.node);
    const by = strand === null ? undefined : taken.get(strand);
    const since = by === undefined ? 0 : state.tick - passes[by].tick;
    const want = poseOfNode(node, Math.min(1, since / total));
    if (far(model.pose.p, want.p) > 1e-9 || far(model.pose.q, want.q) > 1e-9) faults.push(`${node.node} does not stand where ${since} ticks since its swing have it`);
    if (node.moves?.kind !== 'fall') continue;
    if (by === undefined && far(model.pose.p, node.moves.from) > 1e-9) faults.push(`${node.node} was taken by no swing and does not hang where it hung`);
    if (by !== undefined && since >= total && (far(model.pose.p, node.at.p) > 1e-9 || !(model.pose.p[1] < node.moves.from[1]))) faults.push(`${node.node} was cut ${since} ticks ago and does not lie at its rest, lower than it hung`);
  }
  return faults;
}

describe('the vine curtain, swing by swing', () => {
  it('names a strand for every node of the cut file that moves, and a stub for every strand', () => {
    const faults = (rows: readonly NodeRow[]) => {
      const out: string[] = [];
      for (const node of rows) if (node.moves !== undefined && strandOf(node.node) === null) out.push(`${node.node} moves and is of no strand`);
      const stubs = new Set(rows.filter((node) => node.moves?.kind === 'swing').map((node) => strandOf(node.node)));
      for (const node of rows) if (node.moves?.kind === 'fall' && !stubs.has(strandOf(node.node))) out.push(`${node.node} falls from no stub`);
      if (rows.filter((node) => node.moves?.kind === 'swing').length !== stubs.size) out.push('two stubs are of one strand');
      return out;
    };
    expect(nodes.length).toBeGreaterThan(build.swings);
    expect(strands.length).toBeGreaterThanOrEqual(build.swings);
    expect(faults(nodes)).toEqual([]);
    // Broken copies: a length under a name that says no strand; a length whose stub is gone.
    const length = nodes.find((node) => node.moves?.kind === 'fall') as NodeRow;
    expect(faults(nodes.map((node) => (node === length ? { ...node, node: 'length' } : node)))).not.toEqual([]);
    expect(faults(nodes.filter((node) => !(node.moves?.kind === 'swing' && strandOf(node.node) === strandOf(length.node))))).not.toEqual([]);
  });

  it('counts a swing with its tick and its place, cuts with it the strands nearest to that place, and stops the body until the last', () => {
    const width = (vines.size as number[])[0];
    const first = swingAt(start(), -width / 4);
    const slot = curtainOf(first);
    expect(slot).toMatchObject({ cut: false, swings: 1 });
    expect(slot.passes).toHaveLength(1);
    expect(slot.passes?.[0].across).toBeCloseTo(-width / 4, 6);
    expect(first.walker.table.at).toBe(row.from);
    expect(movingCut(slot, world, UNIT)).toHaveLength(1);
    expect(swingFaults(start())).toEqual([]);
    expect(swingFaults(first)).toEqual([]);
    // The strands it took hang on the side of the swing; a swing on the other side takes others.
    const sideOf = (state: WorldState) => {
      const taken = takenBy(strands, curtainOf(state).passes ?? [], build.swings);
      const mine = strands.filter((s) => taken.has(s.strand));
      return { strands: mine.map((s) => s.strand), middle: mine.reduce((sum, s) => sum + s.across, 0) / mine.length };
    };
    const [left, right] = [sideOf(first), sideOf(swingAt(start(), width / 4))];
    expect(left.middle).toBeLessThan(0);
    expect(right.middle).toBeGreaterThan(0);
    expect(left.strands).not.toEqual(right.strands);
    // While its lengths fall, and when they lie: each tick drawn as the slot has it.
    let lowest = Infinity;
    const lain = rest(first, total + 1, (state) => {
      expect(swingFaults(state), `tick ${state.tick}`).toEqual([]);
      lowest = Math.min(lowest, state.tick);
    });
    expect(curtainOf(lain)).toMatchObject({ cut: false, swings: 1 });
    expect(lain.tick - (slot.passes?.[0].tick ?? 0)).toBeGreaterThanOrEqual(total);
    // Broken copies of the drawing, at a tick inside the fall and when the lengths lie.
    const falling = rest(first, Math.floor(total / 2));
    const models = builtModels(table as ModelTable, (sources.config.units[UNIT].build as unknown as { models: string }).models);
    const curtain = (state: WorldState, change: Partial<BoardwalkSlot['curtain']> = {}, at = state.tick) =>
      curtainModels(models, { ...curtainOf(state), ...change }, at, world).filter((model) => model.part === part);
    expect(swingFaults(falling, curtain(falling))).toEqual([]);
    // The drawing as it was: the whole curtain until the last swing.
    expect(swingFaults(falling, curtain(falling, { passes: undefined }))).not.toEqual([]);
    // The lengths drawn at another tick than the state's.
    expect(swingFaults(falling, curtain(falling, {}, falling.tick + 3))).not.toEqual([]);
    // The swing drawn at the other side of the curtain.
    expect(swingFaults(falling, curtain(falling, { passes: [{ tick: slot.passes?.[0].tick ?? 0, across: width / 4 }] }))).not.toEqual([]);
    // A cut length that still hangs when its fall is over.
    const cutLength = nodes.find((node) => node.moves?.kind === 'fall' && takenBy(strands, slot.passes ?? [], build.swings).has(strandOf(node.node) as number)) as NodeRow;
    expect(swingFaults(lain, piecesOf(lain).map((model) => (model.node === cutLength.node ? { ...model, pose: poseOfNode(cutLength, 0) } : model)))).not.toEqual([]);
    // A slot that counts a swing and keeps no tick and place of it.
    const lost = { ...first, slots: { ...first.slots, [UNIT]: { curtain: { ...slot, passes: undefined } } } } as WorldState;
    expect(swingFaults(lost)).not.toEqual([]);
  });

  it('cuts more with every swing, opens the way with the last, and draws the same on every run', () => {
    const width = (vines.size as number[])[0];
    const places = Array.from({ length: build.swings }, (_, i) => -width / 4 + (i * width) / (2 * Math.max(1, build.swings - 1)));
    const run = () => {
      let state = start();
      const frames: string[] = [];
      const cut: number[] = [];
      for (const across of places) {
        state = swingAt(state, across);
        expect(swingFaults(state), `after the swing at ${across.toFixed(2)} m`).toEqual([]);
        cut.push(takenBy(strands, curtainOf(state).passes ?? [], build.swings).size);
        state = rest(state, 3, (now) => frames.push(JSON.stringify(piecesOf(now))));
      }
      const open = state;
      state = rest(state, total + 1, (now) => {
        expect(swingFaults(now), `tick ${now.tick}`).toEqual([]);
        frames.push(JSON.stringify(piecesOf(now)));
      });
      return { frames, cut, open, end: state };
    };
    const a = run();
    // More strands with every swing; all of them with the last.
    expect(a.cut.every((n, i) => i === 0 || n > a.cut[i - 1])).toBe(true);
    expect(a.cut[0]).toBeGreaterThan(0);
    expect(a.cut[a.cut.length - 1]).toBe(strands.length);
    expect(curtainOf(a.open).cut).toBe(true);
    expect(a.open.walker.table.at).toBe(row.to);
    expect(movingCut(curtainOf(a.open), world, UNIT)).toEqual([]);
    expect(piecesOf(a.end)).toHaveLength(1);
    expect(run().frames).toEqual(a.frames);
    expect(new Set(a.frames).size).toBeGreaterThan(build.swings);
  });

  it('gives each swing its even share of the strands that still hang, nearest first, whatever the places', () => {
    const fake = Array.from({ length: 10 }, (_, i) => ({ strand: i, across: i - 4.5 }));
    const taken = takenBy(fake, [{ across: -4.5 }, { across: 4.5 }, { across: 0 }], 3);
    expect(fake.filter((s) => taken.get(s.strand) === 0).map((s) => s.strand)).toEqual([0, 1, 2, 3]);
    expect(fake.filter((s) => taken.get(s.strand) === 1).map((s) => s.strand)).toEqual([7, 8, 9]);
    expect(fake.filter((s) => taken.get(s.strand) === 2).map((s) => s.strand)).toEqual([4, 5, 6]);
    // Fewer swings than the build asks: the rest still hangs. More: no more than the build's are read.
    expect(takenBy(fake, [{ across: 0 }], 3).size).toBe(4);
    expect(takenBy(fake, [{ across: 0 }, { across: 0 }, { across: 0 }, { across: 0 }], 3).size).toBe(10);
  });
});

it('reserves the whole curtain once on the first cut node only while a partial cut still blocks', () => {
  const models = builtModels(table as ModelTable, (sources.config.units[UNIT].build as unknown as { models: string }).models);
  const original = structuredClone(models);
  expect(build.swings).toBeGreaterThanOrEqual(3);
  expect(nodes.length).toBeGreaterThan(1);
  const check = (state: WorldState, swings: number, split: boolean) => {
    const pieces = piecesOf(state);
    const open = swings === build.swings;
    expect(curtainOf(state)).toMatchObject({ swings, cut: open });
    expect(movingCut(curtainOf(state), world, UNIT)).toHaveLength(open ? 0 : 1);
    if (split) expect(pieces.map((p) => p.node)).toEqual(nodes.map((n) => n.node));
    else expect(pieces.map((p) => p.piece)).toEqual([open ? 'cut' : 'whole']);
    expect(pieces.flatMap((p, i) => p.keepPieceWhileLoading === undefined ? [] : [[i, p.keepPieceWhileLoading]]))
      .toEqual(split && !open ? [[0, 'whole']] : []);
    expect(models).toStrictEqual(original);
  };
  const width = (vines.size as number[])[0];
  let state = start();
  check(state, 0, false);
  for (let i = 1; i < build.swings; i++) {
    state = swingAt(state, -width / 4 + (i - 1) * width / (2 * (build.swings - 1)));
    check(state, i, true);
    state = rest(state, total + 1);
    check(state, i, true);
  }
  // Check the successful swing itself, before the extra tick of rest in swingAt.
  const open = tick(state, handAt(state, bladeHand(UNIT), before(width / 4)));
  expect(curtainOf(open).fallenTicks).toBe(0);
  check(open, build.swings, true);
  const falling = rest(open, Math.floor(total / 2));
  expect(curtainOf(falling).fallenTicks).toBeGreaterThan(0);
  check(falling, build.swings, true);
  check(rest(falling, total + 1), build.swings, false);
  check(start(), 0, false);
});

it('keeps one failure box on the blocking curtain through a refused last swing, never on the open way', () => {
  const cached = builtModels(table as ModelTable, (sources.config.units[UNIT].build as unknown as { models: string }).models);
  const original = structuredClone(cached);
  expect(cached.filter((m) => m.part === part && m.failedStandIn !== undefined)).toEqual([]);
  expect(nodes.length).toBeGreaterThan(1);
  expect(new Set(nodes.map((node) => node.node)).size).toBe(nodes.length);
  const backups = (pieces: BuiltModel[]) => pieces.flatMap((m, i) => m.failedStandIn === undefined ? [] : [[i, m.failedStandIn]]);
  function check(state: WorldState, swings: number, split: boolean) {
    const open = swings === build.swings;
    expect(curtainOf(state)).toMatchObject({ swings, cut: open });
    expect(state.walker.table.at).toBe(open ? row.to : row.from);
    expect(movingCut(curtainOf(state), world, UNIT)).toHaveLength(open ? 0 : 1);
    const list = drawn(UNIT, state);
    expect(list.filter((t) => t.is === 'standin' && t.part === part)).toEqual([]);
    expect(list.filter((t) => t.is === 'model' && t.part !== part && t.failedStandIn?.part === part)).toEqual([]);
    const pieces = list.filter((t): t is BuiltModel => t.is === 'model' && t.part === part);
    if (split) expect(pieces.map((m) => m.node)).toEqual(nodes.map((n) => n.node));
    else expect(pieces.map((m) => m.piece)).toEqual([open ? 'cut' : 'whole']);
    const [first] = pieces;
    expect(first).toMatchObject({ unit: UNIT, standIn: false });
    const wanted = split ? 'cut:' + nodes[0].node : open ? 'cut' : 'whole';
    expect(first.piece).toBe(wanted);
    expect(backups(pieces)).toStrictEqual(open ? [] : [[0, standInOf(UNIT, vines, { piece: wanted })]]);
    expect(pieces.flatMap((m, i) => m.keepPieceWhileLoading === undefined ? [] : [[i, m.keepPieceWhileLoading]]))
      .toEqual(split && !open ? [[0, 'whole']] : []);
    expect(cached).toStrictEqual(original);
    return pieces;
  }

  expect(build.swings).toBe(3);
  const width = vines.size![0];
  const fresh = start();
  check(fresh, 0, false);
  const one = swingAt(fresh, -width / 4);
  check(one, 1, true);
  const two = swingAt(one, 0);
  const pieces = check(two, 2, true);
  check(rest(two, total + 1), 2, true);
  const expected = [[0, standInOf(UNIT, vines, { piece: pieces[0].piece })]];
  const duplicate = pieces.map((m, index) => index === 1 ? { ...m, failedStandIn: standInOf(UNIT, vines, { piece: m.piece }) } : m);
  expect(backups(duplicate)).not.toEqual(expected);
  expect(backups(pieces.map(({ failedStandIn: _missing, ...m }) => m))).not.toEqual(expected);
  expect(backups([{ ...pieces[0], failedStandIn: standInOf(UNIT, vines, { piece: 'whole' }) }, ...pieces.slice(1)])).not.toEqual(expected);

  // Replay the same hand movement against the pre-swing table, refusing only its act.
  const inputs = handAt(two, bladeHand(UNIT), before(width / 4));
  const open = tick(two, inputs);
  const walker = { ...open.walker, table: two.walker.table };
  let calls = 0;
  const refused = stepCut(curtainOf(two), {
    world, seed: two.seed, tick: open.tick, inputs, before: two, walker,
    gripped: { main: false, other: false }, letGo: { main: false, other: false },
    table: () => walker.table,
    act: (input) => {
      calls++;
      expect(input).toMatchObject({ verb: row.verb, thing: row.thing });
      return { ok: false, walker: walker.table, events: [] };
    },
    stream: () => { throw new Error('unexpected stream'); }, setBack: () => false, cue: () => undefined,
  }, UNIT);
  expect(calls).toBe(1);
  expect(refused.passes).toEqual(curtainOf(two).passes);
  expect(refused.swinging).toBe(true);
  const slot = { ...(two.slots[UNIT] as BoardwalkSlot), curtain: refused };
  check({ ...two, tick: open.tick, walker, slots: { ...two.slots, [UNIT]: slot } }, 2, true);

  expect(curtainOf(open).fallenTicks).toBe(0);
  check(open, build.swings, true);
  const falling = rest(open, Math.floor(total / 2));
  expect(curtainOf(falling).fallenTicks).toBeGreaterThan(0);
  expect(curtainOf(falling).fallenTicks).toBeLessThan(total);
  check(falling, build.swings, true);
  check(rest(falling, total + 1), build.swings, false);
  check(start(), 0, false);
});

it('refuses the last swing before the lantern returns that tick, then opens only on a fresh swing', () => {
  const w = makeWorld(sources, [...sceneSystems, ...handSystems]);
  const lost = step(w.table, tableBefore(row.id), { verb: 'lose', thing: 'lantern' });
  expect(lost.ok).toBe(true);
  // Leave five real ticks: swing, rest, swing, rest, refusal. Add like the table, not by multiplication.
  const due = ticksUntil(w, w.table.numbers.returnSeconds);
  let seconds = 0;
  for (let i = 0; i < due - 5; i++) seconds += w.tickSeconds;
  // Check the old running sum against the clock, then give the single setup wait the exact
  // duration of those ticks. A direct fractional wait must not get rounded up by the table.
  const hz = w.table.numbers.tickHz;
  expect(due).toBe(w.table.numbers.returnSeconds * hz);
  const elapsedTicks = Math.round(seconds * hz);
  expect(elapsedTicks).toBe(due - 5);
  seconds = elapsedTicks / hz;
  const waited = step(w.table, lost.walker, { verb: 'wait', seconds });
  expect(waited.ok).toBe(true);
  let state = stateIn(UNIT, waited.walker, w);
  const startTick = state.tick;
  const hand = bladeHand(UNIT);
  const still = stillInputs(w);
  const grip = { ...still.grip, [hand]: true };
  expect(handsOf(state).hands[hand].holds).toBe('machete');

  function move(across: number, expected: TickEvent[] = []) {
    const events: TickEvent[] = [];
    state = tick(state, handAt(state, hand, before(across), { ...still, grip }), events, w);
    const slot = handsOf(state);
    expect(slot.hands[hand].holds).toBe('machete');
    const words = slot.messages.filter(m => m.thing === 'lantern');
    expect(words.some(m => m.id === 'lantern.dropped.shutWay')).toBe(true);
    expect(words.filter(m => m.showing || m.goesInTicks !== null)).toEqual([]);
    // A spurious prompt in the refusal could be gone already by the time the hands settle.
    const reports = events.filter(e => e.kind === 'refused' || (e.kind === 'table' && (
      e.event.kind === 'shut' || e.event.kind === 'moved' ||
      (e.event.kind === 'message' && e.event.id.startsWith('lantern.')) ||
      (e.event.kind === 'tool' && e.event.tool === 'lantern'))));
    expect(reports).toStrictEqual(expected);
    return curtainOf(state);
  }

  const p = state.walker.hands[hand].p;
  const side = far(p, before(-0.1)) > far(p, before(0.1)) ? -0.1 : 0.1;
  expect(move(side).swings).toBe(1);
  move(side);
  expect(move(0).swings).toBe(2);
  const two = move(0);
  const kept = two.passes?.map(pass => ({ ...pass })) ?? [];
  expect(kept.map(pass => pass.tick)).toEqual([startTick + 1, startTick + 3]);
  expect(state.walker.table.tools.lantern).toBe('lost');

  const refused = move(-side, [
    { kind: 'refused', system: UNIT, what: 'cut curtain', why: 'shut' },
    { kind: 'table', act: row.id, event: { kind: 'shut', missing: ['lantern'] } },
    { kind: 'table', event: { kind: 'tool', tool: 'lantern', place: 'rides', how: 'came back' } },
  ]);
  expect(state.walker.table.at).toBe(row.from);
  expect(state.walker.table.tools.lantern).toBe('rides');
  expect(state.walker.table.seconds.lantern).toBe(0);
  expect(handsOf(state).things.lantern.place).toBe('rides');
  expect(refused).toMatchObject({ cut: false, swings: 2, swinging: true, passes: kept });
  expect(movingCut(refused, w, UNIT)).toMatchObject([{ solid: true }]);

  // Keep moving fast in the same direction. Only a rest and another swing may open the way.
  expect(move(-2 * side)).toMatchObject({ cut: false, swings: 2, swinging: true, passes: kept });
  expect(move(-2 * side).swinging).toBe(false);
  const open = move(0, [{ kind: 'table', act: row.id, event: { kind: 'moved', from: row.from, to: row.to } }]);
  expect(open).toMatchObject({ cut: true, swings: 3, fallenTicks: 0 });
  expect(open.passes).toMatchObject([...kept, { tick: state.tick }]);
  expect(state.walker.table.at).toBe(row.to);
  expect(movingCut(open, w, UNIT)).toEqual([]);
});
