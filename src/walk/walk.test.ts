// The state table tests of step 2 (kit/08-BUILD-ORDER.md, Phase 1): the walk's table proven by program, with no drawing.
// Each test is named after the sentence of step 2 that it proves, and each shows that its proof fails
// on a copy of the table that breaks that sentence.
// Every proof itself runs on the whole table. The broken copies of the three proofs that walk every state the
// inputs can bring about are made from a narrowed copy (below), which one test proves whole first, so that
// the side way's states are proved once and not walked again for each broken case.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { allActs, allSetBacks, allStates, buildWalkTable, outlineOf } from './table.ts';
import { explore, placeInWords, proveNoDeadEnd, proveOutlineReachesLast, proveSetBacksBefore, proveToolsComeBack, proveOutOfTurnStartsAgain, proveWayForwardShut, statesRoundTheWayForward, type Explored } from './proofs.ts';
import { fightOf, play, startWalk, step } from './step.ts';
import type { WalkSources } from './sources.ts';
import type { WalkTable } from './types.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): its proofs walk the whole table.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const ROOT = resolve(__dirname, '..', '..');
let src: WalkSources;
let table: WalkTable;
let seed: number;
let narrow: WalkTable;
let items: string[];
let things: string[];

beforeAll(() => {
  src = readWalkSources(ROOT);
  table = buildWalkTable(src);
  seed = src.config.seed;
  narrow = narrowed();
  items = src.config.messages.items.map((i) => i.thing);
  things = [...src.config.messages.items, ...src.config.messages.neededLater].map((i) => i.thing);
});

/**
 * A thing made the first time it is asked for and kept for the file. The hook above makes the tables and walks
 * no states: a walk of every state is made inside the first test that asks for it, under the limit the runner
 * gives a test, and never under the shorter limit it gives a hook.
 */
function once<T>(make: () => T): () => T {
  let made: { it: T } | undefined;
  return () => (made ??= { it: make() }).it;
}
/** Every state the inputs can bring about on the real table: one walk, shared by the file. */
const explored = once((): Explored => explore(table, seed));
/** The same on the narrowed copy: one walk, shared by the file. */
const exploredNarrow = once((): Explored => explore(narrow, seed));

/** A copy of the real table, changed. */
function broken(change: (t: WalkTable) => void, of: WalkTable = table): WalkTable {
  const t = structuredClone(of);
  change(t);
  return t;
}

/** A copy of the narrowed table, changed. */
const brokenNarrow = (change: (t: WalkTable) => void) => broken(change, narrow);

/**
 * The real table with nothing added and two things left out: of the areas that only the optional side way
 * enters, the states the outline does not walk, with their rows; and every count of hits but the fewest.
 * So it holds every tool, every area, the way forward, the set-backs and one way into the side room.
 */
function narrowed(): WalkTable {
  const walkedBy = (withOptional: boolean) => {
    const seen = new Set<string>([table.first]);
    let w = startWalk(table, seed).walker;
    for (const input of outlineOf(table, withOptional)) { w = step(table, w, input).walker; seen.add(w.at); }
    return seen;
  };
  const main = walkedBy(false);
  const all = walkedBy(true);
  const left = new Set<string>();
  for (const a of table.areas) if (!a.states.some((s) => main.has(s.id))) for (const s of a.states) if (!all.has(s.id)) left.add(s.id);
  return broken((t) => {
    for (const a of t.areas) {
      a.states = a.states.filter((s) => !left.has(s.id));
      a.acts = a.acts.filter((r) => !left.has(r.from) && !left.has(r.to) && !(r.toWhenDown !== undefined && left.has(r.toWhenDown)));
    }
    for (const range of Object.values(t.numbers.hitsToFall)) range.max = range.min;
  });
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

  it('the narrowed copy, from which the broken copies of the next proofs are made, passes every proof itself', () => {
    // It only leaves out: every state, row and tool of it is one of the real table, and something is left out.
    const ids = <T extends { id: string }>(rows: T[]) => rows.map((r) => JSON.stringify(r));
    expect(ids(allStates(table))).toEqual(expect.arrayContaining(ids(allStates(narrow))));
    expect(ids(allActs(table))).toEqual(expect.arrayContaining(ids(allActs(narrow))));
    expect(allStates(narrow).length).toBeLessThan(allStates(table).length);
    expect(allStates(narrow).length).toBeGreaterThan(0);
    expect(narrow.tools).toEqual(table.tools);
    expect(allSetBacks(narrow)).toEqual(allSetBacks(table));
    expect(narrow.areas.map((a) => a.area)).toEqual(table.areas.map((a) => a.area));
    for (const a of narrow.areas) expect(a.states.length, a.area).toBeGreaterThan(0);
    expect(narrow.first).toBe(table.first);
    expect(narrow.last).toBe(table.last);
    for (const [creature, range] of Object.entries(narrow.numbers.hitsToFall)) expect(range).toEqual({ ...table.numbers.hitsToFall[creature], max: table.numbers.hitsToFall[creature].min });
    // Every state it can bring about is one the real table can bring about.
    expect(exploredNarrow().walkers.size).toBeLessThan(explored().walkers.size);
    for (const k of exploredNarrow().walkers.keys()) if (!explored().walkers.has(k)) throw new Error(`the narrowed copy brings about a state the real table does not: ${k}`);
    // And it passes what the real table passes.
    expect(proveOutlineReachesLast(narrow, seed)).toEqual([]);
    expect(proveNoDeadEnd(narrow, seed, exploredNarrow())).toEqual([]);
    expect(proveSetBacksBefore(narrow, seed)).toEqual([]);
    expect(proveWayForwardShut(narrow, seed, items, exploredNarrow())).toEqual([]);
    expect(proveToolsComeBack(narrow, seed, things, exploredNarrow())).toEqual([]);
    expect(proveOutOfTurnStartsAgain(narrow, seed)).toEqual([]);
  });

  it('the walk of every state follows the fight as the table moves it: its number changes at a creature\'s own set-back and at no other step', () => {
    // The lead's ruling of Dec 3, 2026, 5:08 AM MT: only a creature's own set-back moves its count of hits.
    const own = new Set(allSetBacks(table).filter((sb) => fightOf(table, sb.id) !== null).flatMap((sb) => sb.obstacle));
    const others = new Set(allSetBacks(table).filter((sb) => fightOf(table, sb.id) === null).flatMap((sb) => sb.obstacle));
    expect(own.size).toBeGreaterThan(0);
    const { walkers, next } = explored();
    let anew = 0;
    let elsewhere = 0;
    for (const [k, outs] of next) {
      const w = walkers.get(k)!;
      if (others.has(w.at) && !own.has(w.at)) elsewhere += 1;
      for (const o of outs) {
        if (walkers.get(o.key)!.fight === w.fight) continue;
        expect(own.has(w.at), `the number of the fight changes on a step out of \`${w.at}\``).toBe(true);
        anew += 1;
      }
    }
    // Both are met: the count is drawn anew somewhere, and states of other set-backs are walked.
    expect(anew).toBeGreaterThan(0);
    expect(elsewhere).toBeGreaterThan(0);
  });

  it('no state is a dead end', () => {
    expect(proveNoDeadEnd(table, seed, explored())).toEqual([]);

    // Broken: a state in the middle of the route loses every act that leads on.
    const states = allStates(narrow);
    const middle = states[Math.floor(states.length / 2)].id;
    expect(proveNoDeadEnd(brokenNarrow((t) => dropActs(t, (id) => allActs(narrow).some((r) => r.id === id && r.from === middle && r.by === 'walker'))), seed).join('\n')).toContain(`\`${middle}\``);
    // Broken: nothing leads back to where a tool was left, so a walker without it is stuck where it is asked for.
    const stuck = proveNoDeadEnd(brokenNarrow((t) => dropActs(t, (id) => allActs(narrow).some((r) => r.id === id && r.verb === 'walk back'))), seed);
    expect(stuck).not.toEqual([]);
  });

  it('every set-back returns to a state before its obstacle', () => {
    expect(new Set(allSetBacks(table).map((sb) => sb.cause)).size).toBe(src.config.danger.causes.length);
    expect(proveSetBacksBefore(table, seed)).toEqual([]);

    // Broken, once for every set-back: it returns to the last state of its own obstacle.
    for (const [at, sb] of allSetBacks(table).entries()) {
      const faults = proveSetBacksBefore(broken((t) => {
        const row = allSetBacks(t)[at];
        row.to = row.obstacle.at(-1)!;
        for (const r of allActs(t)) if (r.by === 'danger' && row.obstacle.includes(r.from)) r.to = row.to;
      }), seed);
      expect(faults.join('\n')).toContain(`\`${sb.id}\``);
    }
    // Broken: something gets the walker in a state no set-back names.
    expect(proveSetBacksBefore(broken((t) => { allSetBacks(t)[0].obstacle = []; }), seed)).not.toEqual([]);

    // Broken (the check's table): the logs return to the state past them, row and act, and that state is written
    // first among its area's states. The order of the rows proves nothing: the ways through the table do.
    const logs = table.areas.find((a) => a.setBacks.length > 1)!;
    const pastLogs = logs.states.at(-1)!.id;
    const logsPast = (first: boolean) => broken((t) => {
      const area = t.areas.find((a) => a.area === logs.area)!;
      for (const row of area.setBacks) {
        row.to = pastLogs;
        for (const r of allActs(t)) if (r.by === 'danger' && row.obstacle.includes(r.from)) r.to = pastLogs;
      }
      if (first) area.states.unshift(area.states.pop()!);
    });
    for (const first of [false, true]) {
      const faults = proveSetBacksBefore(logsPast(first), seed).join('\n');
      expect(faults, `listed first: ${first}`).toContain(`\`${pastLogs}\`, which is not before`);
      for (const sb of logs.setBacks) expect(faults).toContain(`\`${sb.id}\``);
    }
    // And a set-back that returns to a state before its obstacle, with a second way to the obstacle that passes it by.
    const sb = allSetBacks(table).find((x) => x.area === logs.area)!;
    const by = broken((t) => {
      const into = allActs(t).find((r) => r.to === sb.to && r.by === 'walker')!;
      t.areas.find((a) => a.area === into.area)!.acts.push({ ...into, id: `${into.from}:slip`, verb: 'slip', to: sb.obstacle[0] });
    });
    expect(proveSetBacksBefore(by, seed).join('\n')).toContain('a way leads there that does not pass it');
  });

  it('the way forward is shut until every tool in messages.items is with the walker, in a hand or in the place where it rides', () => {
    expect(allActs(table).some((r) => r.wayForward)).toBe(true);
    expect(items.length).toBeGreaterThan(0);
    expect(proveWayForwardShut(table, seed, items, explored())).toEqual([]);

    // Broken, once for every tool: the way forward no longer asks for it.
    for (const tool of items) {
      const faults = proveWayForwardShut(brokenNarrow((t) => { for (const r of allActs(t)) if (r.wayForward) r.needs = { ...r.needs, withWalker: (r.needs?.withWalker ?? []).filter((x) => x !== tool) }; }), seed, items);
      expect(faults.join('\n')).toContain(tool);
    }
    // Broken: the way forward is not marked, so a way round it stands open.
    expect(proveWayForwardShut(brokenNarrow((t) => { for (const r of allActs(t)) delete r.wayForward; }), seed, items)).not.toEqual([]);
    // Broken: a tool that only lies near counts as with the walker.
    expect(proveWayForwardShut(brokenNarrow((t) => { for (const r of allActs(t)) if (r.wayForward) r.needs = {}; }), seed, items)).not.toEqual([]);

    // The search for a way round follows a fight's last hit too, so it sees the whole table but what lies behind the marked acts.
    const gate = allActs(table).find((r) => r.wayForward)!;
    const round = statesRoundTheWayForward(table);
    expect(round.has(gate.from)).toBe(true);
    expect(round.has(gate.to)).toBe(false);
    expect(round.has(table.last)).toBe(false);
    const open = statesRoundTheWayForward(broken((t) => { for (const r of allActs(t)) delete r.wayForward; }));
    expect(open.size).toBe(allStates(table).length);
    // Broken (the check's table): an unmarked act beside the marked one, from the same state to the same state, that asks for nothing.
    const slip = brokenNarrow((t) => { t.areas.find((a) => a.area === gate.area)!.acts.push({ id: `${gate.from}:slip`, area: gate.area, from: gate.from, verb: 'slip', to: gate.to, by: 'walker' }); });
    expect(proveWayForwardShut(slip, seed, items).join('\n')).toContain('a way round');
    // Broken (the check's table): a second marked act from the same state that asks for one tool only, written before the real one, and after it.
    for (const before of [true, false]) {
      const second = brokenNarrow((t) => {
        const acts = t.areas.find((a) => a.area === gate.area)!.acts;
        const row = { id: `${gate.from}:push`, area: gate.area, from: gate.from, verb: 'push', to: gate.to, by: 'walker' as const, wayForward: true, needs: { withWalker: [items[0]] } };
        acts.splice(acts.findIndex((r) => r.id === gate.id) + (before ? 0 : 1), 0, row);
      });
      expect(proveWayForwardShut(second, seed, items).join('\n'), `written before: ${before}`).toContain(`\`${gate.from}:push\` opens without`);
    }
  });

  it('a tool that cannot be reached comes back (messages.returnSeconds)', () => {
    expect(table.numbers.returnSeconds).toBe(src.config.messages.returnSeconds);
    expect(proveToolsComeBack(table, seed, things, explored())).toEqual([]);

    // Broken: the time never comes.
    expect(proveToolsComeBack(brokenNarrow((t) => { t.numbers.returnSeconds = Infinity; }), seed, things)).not.toEqual([]);
    // Broken, once for every tool: it comes back somewhere else than its returnsTo says, or not at all.
    for (const tool of table.tools) {
      const faults = proveToolsComeBack(brokenNarrow((t) => { t.tools.find((x) => x.id === tool.id)!.returnPlace = 'lost'; }), seed, things);
      expect(faults.join('\n')).toContain(`\`${tool.id}\``);
    }
    // Broken (the check's tables): every thing comes back as used up; every thing comes back on the ground.
    // The proof reads the place from the words of returnsTo and ridesAt itself, so the table's own word for it cannot hide the fault.
    for (const place of ['done', 'down'] as const) {
      const faults = proveToolsComeBack(brokenNarrow((t) => { for (const x of t.tools) x.returnPlace = place; }), seed, things).join('\n');
      for (const tool of table.tools) {
        if (placeInWords(tool.returnsTo, tool.ridesAt) !== place) expect(faults, `${tool.id} at ${place}`).toContain(`\`${tool.id}\`: it is back at \`${place}\``);
      }
    }
    for (const tool of table.tools) expect(placeInWords(tool.returnsTo, tool.ridesAt), tool.id).toBe(tool.returnPlace);
    // Broken: the words of a returnsTo name no place.
    expect(proveToolsComeBack(brokenNarrow((t) => { t.tools[0].returnsTo = 'somewhere'; t.tools[0].ridesAt = null; }), seed, things)).not.toEqual([]);

    // No proof costs more when a number of the config grows: the return is one event, and time is never walked.
    // This is the whole table, with its states counted once and handed to both proofs.
    const long = broken((t) => { t.numbers.returnSeconds *= 1e6; t.numbers.dropSeconds *= 1e3; });
    const exploredLong = explore(long, seed);
    expect(exploredLong.walkers.size).toBe(explored().walkers.size);
    expect(proveToolsComeBack(long, seed, things, exploredLong)).toEqual([]);
    expect(proveNoDeadEnd(long, seed, exploredLong)).toEqual([]);

    // Broken: a thing of messages is missing from the table.
    expect(proveToolsComeBack(brokenNarrow((t) => { t.tools.pop(); }), seed, things)).not.toEqual([]);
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

  it('picks a thing up only where it was set down, and takes a thing no row leads back to as out of reach', () => {
    const tool = table.tools.find((t) => t.mustCarry)!;
    const take = allActs(table).find((r) => r.gives === tool.id)!;
    const on = allActs(table).find((r) => r.from === take.to && r.to !== r.from && r.by === 'walker')!;
    const input = (r: { verb: string; thing?: string }) => ({ verb: r.verb, ...(r.thing === undefined ? {} : { thing: r.thing }) });
    const at = (state: string) => ({ ...startWalk(table, seed).walker, at: state });
    const down = play(table, at(take.from), [input(take), { verb: 'set down', thing: tool.id }]);
    expect(down.stoppedAt).toBe(-1);
    expect(down.walker.lies[tool.id]).toBe(take.to);
    const away = step(table, down.walker, input(on));
    expect(away.walker.tools[tool.id]).toBe('down');
    const far = step(table, away.walker, { verb: 'pick up', thing: tool.id });
    expect(far.ok).toBe(false);
    expect(far.why).toContain(take.to);
    const back = allActs(table).find((r) => r.from === on.to && r.to === on.from)!;
    const again = play(table, away.walker, [input(back), { verb: 'pick up', thing: tool.id }]);
    expect(again.stoppedAt).toBe(-1);
    expect(again.walker.tools[tool.id]).toBe('hand');
    // Where no row leads back, the thing is out of reach at once, shows no words and is back after messages.returnSeconds.
    const noBack = broken((t) => dropActs(t, (id) => id === back.id));
    const gone = step(noBack, down.walker, input(on));
    expect(gone.walker.tools[tool.id]).toBe('lost');
    expect(step(noBack, gone.walker, { verb: 'wait', seconds: table.numbers.returnSeconds }).walker.tools[tool.id]).toBe(tool.returnPlace);
  });

  it('from every count of catches a pull out of turn leads to the count of none, and from every count the far door can still be opened', () => {
    expect(proveOutOfTurnStartsAgain(table, seed)).toEqual([]);
    const right = allActs(table).filter((r) => r.turn === 'right');
    const wrong = allActs(table).filter((r) => r.turn === 'wrong');
    expect(wrong.length).toBe(right.length * (right.length - 1));
    // Broken: a pull out of turn leaves the catches as they were (the first ruling, which the manager's call replaced).
    const kept = wrong.find((r) => r.from !== r.to)!;
    expect(proveOutOfTurnStartsAgain(broken((t) => { allActs(t).find((r) => r.id === kept.id)!.to = kept.from; }), seed).join('\n')).toContain(`\`${kept.id}\` is out of turn and leads to \`${kept.from}\``);
    // Broken: one ring out of its turn has no row.
    expect(proveOutOfTurnStartsAgain(broken((t) => dropActs(t, (id) => id === kept.id)), seed).join('\n')).toContain('has no row');
    // Broken: a pull out of turn sets the walker back.
    expect(proveOutOfTurnStartsAgain(broken((t) => { allActs(t).find((r) => r.id === kept.id)!.by = 'danger'; }), seed)).not.toEqual([]);
    // Broken: from a count the next right ring is gone, so the far door can never be opened from there.
    const middle = right[Math.floor(right.length / 2)];
    expect(proveOutOfTurnStartsAgain(broken((t) => dropActs(t, (id) => id === middle.id || allActs(table).some((r) => r.id === id && r.from === middle.from && r.turn === 'wrong'))), seed).join('\n')).toContain('stuck');
    // Broken: no act is marked as done in its turn.
    expect(proveOutOfTurnStartsAgain(broken((t) => { for (const r of allActs(t)) delete r.turn; }), seed)).not.toEqual([]);
  });

  it('lets a walker without the disc walk back to where it lies, and pulls a ring out of its turn with no flash, no set-back and no message', () => {
    const disc = table.tools.find((t) => t.hands === table.numbers.hands)!;
    // Every act that asks for the disc in the hands: a walker who never took it gets it by rows of his own and comes back.
    const fit = allActs(table).find((r) => r.uses === disc.id)!;
    const without = [...explored().walkers.values()].filter((w) => w.at === fit.from && w.tools[disc.id] === 'found');
    expect(without.length).toBeGreaterThan(0);
    expect(allActs(table).some((r) => r.verb === 'fetch')).toBe(false);
    expect(proveNoDeadEnd(table, seed, explored())).toEqual([]);
    // A ring out of its turn: the catches let go, and nothing else happens.
    const wrong = allActs(table).filter((r) => r.turn === 'wrong');
    expect(wrong.length).toBeGreaterThan(0);
    for (const r of wrong) {
      const w = { ...startWalk(table, seed).walker, at: r.from };
      const out = step(table, w, { verb: r.verb, thing: r.thing });
      expect(out.ok).toBe(true);
      expect(out.walker).toEqual({ ...w, at: r.to });
      expect(out.events.filter((e) => e.kind !== 'mechanism' && e.kind !== 'moved')).toEqual([]);
      expect(r.open?.ruled).toBe(true);
    }
  });

  it('refuses an act that is not a row of the state, and leaves the walker as it was', () => {
    const { walker } = startWalk(table, seed);
    const r = step(table, walker, { verb: 'no such verb' });
    expect(r.ok).toBe(false);
    expect(r.walker).toBe(walker);
  });
});
