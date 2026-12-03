// The check of the walk on the cues of a tick (./cuetimes.ts; the lead's ruling of Dec 3, 2026, 7:25 AM MT):
// the swarm at the lantern's glass has come up within its time, and two taps of a moth lie no nearer than
// theirs. A system of this test's own sets the cues off by a script of ticks; the script that keeps the times
// plays with no fault, and each broken copy of it is named. Every cue, thing and time is read from the table.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { System, TickContext, World } from './contract.ts';
import { checkCueTimes, cueTimesStart, timedCuesOf } from './cuetimes.ts';
import { INPUT_LIST_FORMAT, type InputList } from './inputs.ts';
import { linesOf, playList, reportOf } from './play.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld } from './state.ts';
import { step } from './step.ts';
import { cueTimesInTicks } from './timing.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const bare = makeWorld(sources, []);
const timed = timedCuesOf(bare);
const swarm = timed.find((t) => t.withinTicks !== undefined)!;
const tap = timed.find((t) => t.leastGapTicks !== undefined)!;
const lantern = swarm.thing;
const within = swarm.withinTicks!;
const gap = tap.leastGapTicks!;
/** A preset at which the lantern rides with the walker and a hand is free: it can be taken to hand. */
const preset = Object.keys(cfg.units).find((unit) => step(bare.table, makeState(bare, cfg.seed, unit).walker.table, { verb: 'hold', thing: lantern }).ok)!;

/** What the test's system does at a tick, counted from the first tick of the take: an input of the hands, or a cue. */
type Does = { verb: string } | { cue: string };
type Script = Record<number, Does[]>;

/** A world with one system, which does what the script says at each tick and holds nothing. */
function worldOf(script: Script): World {
  const system: System<null> = {
    name: 'cuetimes-test',
    make: () => null,
    step(_slot: null, ctx: TickContext): null {
      for (const d of script[ctx.tick] ?? []) {
        if ('verb' in d) { const r = ctx.act({ verb: d.verb, thing: lantern }); expect(r.ok, `${d.verb} at tick ${ctx.tick}: ${r.why ?? ''}`).toBe(true); }
        else ctx.cue(d.cue);
      }
      return null;
    },
  };
  return makeWorld(sources, [system]);
}

/** The faults of a take in which the walker stands for `ticks` ticks while the script runs. */
function faultsOf(script: Script, ticks: number): string[] {
  const played = playList(worldOf(script), { format: INPUT_LIST_FORMAT, preset, steps: [{ do: 'wait', seconds: ticks / hz }] });
  expect(played.ticks).toBe(ticks);
  return played.cueFaults!.map((f) => f.why);
}

const HOLD = 2;
/** The script that keeps the times: the lantern to hand, the swarm at the last tick of its time, three taps each the least gap after the one before. */
const good = (): Script => ({
  [HOLD]: [{ verb: 'hold' }],
  [HOLD + within]: [{ cue: swarm.cue }, { cue: tap.cue }],
  [HOLD + within + gap]: [{ cue: tap.cue }],
  [HOLD + within + 2 * gap]: [{ cue: tap.cue }],
});
const LENGTH = HOLD + within + 2 * gap + 2;

describe('the times of the cues, held to on the cues of a tick', () => {
  it('reads the two times from the table: one cue with a time within which it has come up, one with a least gap, both of the lantern\'s row', () => {
    expect(timed).toHaveLength(2);
    expect(swarm.cue).not.toBe(tap.cue);
    expect(tap.thing).toBe(lantern);
    expect(cueTimesInTicks(bare, swarm.cue)).toEqual({ withinTicks: within });
    expect(cueTimesInTicks(bare, tap.cue)).toEqual({ leastGapTicks: gap });
    expect(within).toBe(Math.round(cfg.hands.items[lantern].swarmGatherSeconds! * hz));
    expect(gap).toBe(Math.round(cfg.hands.items[lantern].mothTapLeastGapSeconds! * hz));
    expect(preset).toBeDefined();
  });

  it('a take that keeps the times has no fault, and its report says so', () => {
    const world = worldOf(good());
    const list: InputList = { format: INPUT_LIST_FORMAT, preset, steps: [{ do: 'wait', seconds: LENGTH / hz }] };
    const played = playList(world, list);
    expect(played.events.filter((e) => e.kind === 'cue' && (e.cue === swarm.cue || e.cue === tap.cue))).toHaveLength(4);
    expect(played.cueFaults).toEqual([]);
    const report = reportOf(world, list, played, 'made-up.json');
    expect(report.cueTimes.cues.map((c) => c.cue).sort()).toEqual([swarm.cue, tap.cue].sort());
    expect(report.cueTimes.faults).toEqual([]);
    expect(linesOf(report).some((line) => line.includes('AGAINST ITS TIME'))).toBe(false);
  });

  it('a broken copy: the swarm one tick after its time is named, and the report prints it', () => {
    const late: Script = { ...good(), [HOLD + within]: [{ cue: tap.cue }], [HOLD + within + 1]: [{ cue: swarm.cue }] };
    const world = worldOf(late);
    const list: InputList = { format: INPUT_LIST_FORMAT, preset, steps: [{ do: 'wait', seconds: LENGTH / hz }] };
    const played = playList(world, list);
    expect(played.cueFaults).toHaveLength(1);
    expect(played.cueFaults![0].cue).toBe(swarm.cue);
    expect(played.cueFaults![0].why).toContain(`within ${within}`);
    expect(linesOf(reportOf(world, list, played, 'made-up.json')).filter((line) => line.includes('AGAINST ITS TIME'))).toHaveLength(1);
  });

  it('a broken copy: a tap one tick short of the least gap is named; so are two taps in one tick', () => {
    const near: Script = { ...good(), [HOLD + within + gap]: [], [HOLD + within + gap - 1]: [{ cue: tap.cue }] };
    const faults = faultsOf(near, LENGTH);
    expect(faults).toHaveLength(1);
    expect(faults[0]).toContain(`${gap - 1} ticks after it last came`);
    expect(faults[0]).toContain(`at least ${gap} between two`);
    const twice = faultsOf({ ...good(), [HOLD + within]: [{ cue: swarm.cue }, { cue: tap.cue }, { cue: tap.cue }] }, HOLD + within + 1);
    expect(twice).toHaveLength(1);
    expect(twice[0]).toContain('0 ticks after it last came');
  });

  it('a broken copy: a cue with the lantern in no hand is named, before it is held and after it is stowed', () => {
    const before = faultsOf({ [HOLD - 1]: [{ cue: swarm.cue }], [HOLD]: [{ verb: 'hold' }] }, HOLD + 1);
    expect(before).toHaveLength(1);
    expect(before[0]).toContain(`\`${lantern}\` is in no hand`);
    const after = faultsOf({ [HOLD]: [{ verb: 'hold' }], [HOLD + 1]: [{ cue: swarm.cue }, { verb: 'stow' }], [HOLD + 2]: [{ cue: tap.cue }] }, HOLD + 3);
    expect(after).toHaveLength(1);
    expect(after[0]).toContain(tap.cue);
  });

  it('the time within runs anew from a second holding, and a cue with no time is never named', () => {
    const again: Script = {
      [HOLD]: [{ verb: 'hold' }], [HOLD + 1]: [{ cue: swarm.cue }], [HOLD + 2]: [{ verb: 'stow' }],
      [HOLD + 2 + 2 * within]: [{ verb: 'hold' }], [HOLD + 2 + 3 * within]: [{ cue: swarm.cue }],
    };
    expect(faultsOf(again, HOLD + 3 + 3 * within)).toEqual([]);
    const other = bare.table.handRows.find((h) => h.thing === lantern && h.verb === 'hold')!.cues[0];
    expect(cueTimesInTicks(bare, other)).toEqual({});
    expect(faultsOf({ 1: [{ cue: other }, { cue: other }] }, 2)).toEqual([]);
  });

  it('the time within runs anew where the walker comes to stand in other areas of world/layout.json', () => {
    // The check itself, on two states a tick apart: the same cue, late where he stood on, in time where he came into another area.
    const world = worldOf({});
    const start = makeState(world, cfg.seed, preset);
    const held = { ...cueTimesStart(world, timed, start), inHandSince: { [lantern]: start.tick } };
    const at = (tick: number, feet: [number, number, number]) => ({ ...start, tick, walker: { ...start.walker, feet } });
    const cue = [{ kind: 'cue' as const, cue: swarm.cue, from: 'made-up' }];
    const later = start.tick + within + 1;
    expect(checkCueTimes(world, timed, held, at(later, start.walker.feet), cue).faults).toHaveLength(1);
    const here = sources.layout.areas.filter((a) => a.bounds && start.walker.feet[0] >= a.bounds.min[0] && start.walker.feet[0] <= a.bounds.max[0] && start.walker.feet[2] >= a.bounds.min[2] && start.walker.feet[2] <= a.bounds.max[2]).map((a) => a.id);
    const elsewhere = sources.layout.areas.find((a) => a.bounds && !here.includes(a.id) && a.path.length > 0)!;
    const moved = checkCueTimes(world, timed, held, at(later, [elsewhere.path[0].p[0], elsewhere.path[0].p[1], elsewhere.path[0].p[2]]), cue);
    expect(moved.faults).toEqual([]);
    expect(moved.seen.areasSince).toBe(later);
  });
});
