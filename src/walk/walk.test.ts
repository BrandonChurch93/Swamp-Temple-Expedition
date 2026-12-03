// The state table tests of step 2 (kit/08-BUILD-ORDER.md, Phase 1): the walk's table proven by program, with no drawing.
// Each test is named after the sentence of step 2 that it proves, and each shows that its proof fails
// on a copy of the table that breaks that sentence.
import { beforeAll, describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { allActs, allSetBacks, allStates, buildWalkTable, outlineOf } from './table.ts';
import { explore, proveNoDeadEnd, proveOutlineReachesLast, proveSetBacksBefore, proveToolsComeBack, proveWayForwardShut, type Explored } from './proofs.ts';
import { play, startWalk, step } from './step.ts';
import type { WalkSources } from './sources.ts';
import type { WalkTable } from './types.ts';

const ROOT = resolve(__dirname, '..', '..');
let src: WalkSources;
let table: WalkTable;
let seed: number;
let explored: Explored;
let items: string[];
let things: string[];

beforeAll(() => {
  src = readWalkSources(ROOT);
  table = buildWalkTable(src);
  seed = src.config.seed;
  explored = explore(table, seed);
  items = src.config.messages.items.map((i) => i.thing);
  things = [...src.config.messages.items, ...src.config.messages.neededLater].map((i) => i.thing);
});

/** A copy of the real table, changed. */
function broken(change: (t: WalkTable) => void): WalkTable {
  const t = structuredClone(table);
  change(t);
  return t;
}

const dropActs = (t: WalkTable, drop: (id: string) => boolean) => { for (const a of t.areas) a.acts = a.acts.filter((r) => !drop(r.id)); };

describe('the state table, step 2', () => {
  it('from the first state, the acts of the outline reach the last state', () => {
    expect(proveOutlineReachesLast(table, seed)).toEqual([]);
    expect(table.first).toBe(allStates(table)[0].id);
    expect(table.last).toBe(allStates(table).at(-1)!.id);

    // Broken: the row of the outline's last act is gone.
    const start = startWalk(table, seed).walker;
    const inputs = outlineOf(table);
    const beforeLast = play(table, start, inputs.slice(0, -1)).walker;
    const lastRow = step(table, beforeLast, inputs.at(-1)!).act!;
    expect(proveOutlineReachesLast(broken((t) => dropActs(t, (id) => id === lastRow)), seed)).not.toEqual([]);
    // Broken: the outline loses an act from its middle.
    expect(proveOutlineReachesLast(broken((t) => { t.areas[0].outline.splice(0, 1); }), seed)).not.toEqual([]);
  });

  it('no state is a dead end', () => {
    expect(proveNoDeadEnd(table, seed, explored)).toEqual([]);

    // Broken: a state in the middle of the route loses every act that leads on.
    const states = allStates(table);
    const middle = states[Math.floor(states.length / 2)].id;
    expect(proveNoDeadEnd(broken((t) => dropActs(t, (id) => allActs(table).some((r) => r.id === id && r.from === middle && r.by === 'walker'))), seed).join('\n')).toContain(`\`${middle}\``);
    // Broken: nothing leads back to where a tool was left, so a walker without it is stuck where it is asked for.
    const stuck = proveNoDeadEnd(broken((t) => dropActs(t, (id) => allActs(table).some((r) => r.id === id && r.verb === 'walk back'))), seed);
    if (allActs(table).some((r) => r.wayForward)) expect(stuck).not.toEqual([]);
  });

  it('every set-back returns to a state before its obstacle', (ctx) => {
    if (allSetBacks(table).length === 0) return ctx.skip();
    expect(proveSetBacksBefore(table, seed)).toEqual([]);

    // Broken, once for every set-back: it returns to the last state of its own obstacle.
    for (const sb of allSetBacks(table)) {
      const faults = proveSetBacksBefore(broken((t) => {
        const row = allSetBacks(t).find((x) => x.id === sb.id)!;
        row.to = row.obstacle.at(-1)!;
        for (const r of allActs(t)) if (r.by === 'danger' && row.obstacle.includes(r.from)) r.to = row.to;
      }), seed);
      expect(faults.join('\n')).toContain(`\`${sb.id}\``);
    }
    // Broken: something gets the walker in a state no set-back names.
    expect(proveSetBacksBefore(broken((t) => { allSetBacks(t)[0].obstacle = []; }), seed)).not.toEqual([]);
  });

  it('the way forward is shut until every tool in messages.items is with the walker, in a hand or in the place where it rides', (ctx) => {
    if (!allActs(table).some((r) => r.wayForward)) return ctx.skip();
    expect(items.length).toBeGreaterThan(0);
    expect(proveWayForwardShut(table, seed, items, explored)).toEqual([]);

    // Broken, once for every tool: the way forward no longer asks for it.
    for (const tool of items) {
      const faults = proveWayForwardShut(broken((t) => { for (const r of allActs(t)) if (r.wayForward) r.needs = { ...r.needs, withWalker: (r.needs?.withWalker ?? []).filter((x) => x !== tool) }; }), seed, items);
      expect(faults.join('\n')).toContain(tool);
    }
    // Broken: the way forward is not marked, so a way round it stands open.
    expect(proveWayForwardShut(broken((t) => { for (const r of allActs(t)) delete r.wayForward; }), seed, items)).not.toEqual([]);
    // Broken: a tool that only lies near counts as with the walker.
    expect(proveWayForwardShut(broken((t) => { for (const r of allActs(t)) if (r.wayForward) r.needs = {}; }), seed, items)).not.toEqual([]);
  });

  it('a tool that cannot be reached comes back (messages.returnSeconds)', () => {
    expect(table.numbers.returnSeconds).toBe(src.config.messages.returnSeconds);
    expect(proveToolsComeBack(table, seed, things.filter((t) => table.tools.some((x) => x.id === t)), explored)).toEqual([]);

    // Broken: the time never comes.
    expect(proveToolsComeBack(broken((t) => { t.numbers.returnSeconds = Infinity; }), seed, things)).not.toEqual([]);
    // Broken, once for every tool: it comes back somewhere else than its returnsTo says, or not at all.
    for (const tool of table.tools) {
      const faults = proveToolsComeBack(broken((t) => { t.tools.find((x) => x.id === tool.id)!.returnPlace = 'lost'; }), seed, things);
      expect(faults.join('\n')).toContain(`\`${tool.id}\``);
    }
    // Broken: a thing of messages is missing from the table.
    expect(proveToolsComeBack(broken((t) => { t.tools.pop(); }), seed, things)).not.toEqual([]);
  });
});

describe('the step of the table', () => {
  it('gives the same state and the same events for the same seed and inputs, and changes nothing it was handed', () => {
    const a = startWalk(table, seed);
    const frozen = JSON.stringify(a.walker);
    const one = play(table, a.walker, outlineOf(table));
    const two = play(table, startWalk(table, seed).walker, outlineOf(table));
    expect(JSON.stringify(a.walker)).toBe(frozen);
    expect(one).toEqual(two);
  });

  it('refuses an act that is not a row of the state, and leaves the walker as it was', () => {
    const { walker } = startWalk(table, seed);
    const r = step(table, walker, { verb: 'no such verb' });
    expect(r.ok).toBe(false);
    expect(r.walker).toBe(walker);
  });
});
