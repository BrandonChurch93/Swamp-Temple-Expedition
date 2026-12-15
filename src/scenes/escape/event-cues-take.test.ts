// The escape's cues at events in the performer's whole take (the lead's orders EC-1, EC-2 and EC-3 of Dec 14,
// 2026). The take is played here once, as the site plays it, with every system of the page; beside it, tick for
// tick and on the same inputs, a world with the cues off and a second world with them on are stepped. Held: each
// run inside the temple gives its shudder, its debris and, where the room holds roots overhead, its roots, by the
// rules of ./event-cues.test.ts; nothing owed is dropped and nothing due goes without its cue; THE VIEW: the
// walker with the cues on is the walker with the cues off at every tick of the take (EC-2: "the view's pose with
// the cues on equals the view's pose with the cues off, tick for tick, on the same inputs"), and all else of the
// world with him; no event but the three cues comes of them; and the take played again gives the same cues at
// the same ticks and places (kit/03-METHOD.md, The escape: "stepped on the fixed clock from the seed and from
// where the walker is, and written into the take": the take holds the preset, the seed and the inputs, and the
// cues are what the walk gives for them). These cases play a whole take: they sit with the tree's other
// whole-take cases, in the list of the files that open no page, each with the slow cases' time.
import { describe, expect, it } from 'vitest';
import { ROOT, SEED } from '../../../tests/scenes/checks.ts';
import { buildOf as performBuildOf } from '../../perform/numbers.ts';
import { perform } from '../../perform/take.ts';
import type { TickEvent, TickInputs, WorldState } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, stepState } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { SLOW_TEST_MS } from '../../walk/testworld.ts';
import { allActs } from '../../walk/table.ts';
import { cueFaults, cueLog, countsOf, restOf, rootsOverhead, viewFault, Watch, withoutEventCues, type Box, type CueLog, type Timed } from './event-cues-checks.ts';
import { eventCuesOf, rattlersOf, rattlesOf, rattleTicks, rattleUnits } from './shudder.ts';
import { eventCueIds, roomAt, roomsOf, runActs, UNIT, type EscapeSlot } from './system.ts';

const sources = readWalkSources(ROOT);
const world = makeWorld(sources, gatherSystems());
const off = makeWorld(withoutEventCues(sources), gatherSystems());
const numbers = eventCuesOf(sources)!;
const three = Object.values(eventCueIds(world));
const rooms = roomsOf(world);
const roots = (unit: string): Box[] => rootsOverhead(sources, unit);

/** An event with its tick before it, as text: the same text for the same event whoever wrote its tick. */
const textOf = (e: TickEvent, tick: number): string => { const { tick: _own, ...rest } = e as TickEvent & { tick?: number }; return `${tick} ${JSON.stringify(rest)}`; };
const isOfThree = (e: TickEvent): boolean => e.kind === 'cue' && e.from === UNIT && three.includes(e.cue);

interface Take {
  ticks: number;
  log: CueLog;
  /** The events of the take as the performer has them, as text; of the same inputs with the cues off; and of the same inputs with the cues on, stepped a second time. */
  events: string[]; offEvents: string[]; againEvents: string[];
  /** What differed between the walker with the cues on and off, and between the rest of the two worlds: the first few. */
  viewFaults: string[]; restFaults: string[];
  /** The last states of the three. */
  end: WorldState; offEnd: WorldState; againEnd: WorldState;
  /** The most rattling things that stood marked at one tick, and the ticks at which any stood marked. */
  mostMarked: number; markedTicks: number;
  /** Each change of a room's marks: the tick, the unit, and how many marks it bore after it. */
  marks: { tick: number; unit: string; marks: number }[];
  setBacks: number;
}

let played: Take | null = null;

/** The whole take, played once for every case of this file. */
function take(): Take {
  if (played) return played;
  const watch = new Watch(world);
  const [viewFaults, restFaults, offEvents, againEvents]: string[][] = [[], [], [], []];
  const marks: Take['marks'] = [];
  let [mostMarked, markedTicks] = [0, 0];
  let offState: WorldState | null = null;
  let againState: WorldState | null = null;
  const see = (was: WorldState, inputs: TickInputs, state: WorldState): void => {
    if (offState === null || againState === null) {
      // The two worlds beside the take begin from their own states at the take's preset: held to the take's first state.
      offState = makeState(off, was.seed, was.preset);
      againState = makeState(world, was.seed, was.preset);
      const first = viewFault(was, offState);
      if (first) viewFaults.push(`before the first tick: ${first}`);
      if (JSON.stringify(againState) !== JSON.stringify(was)) restFaults.push('before the first tick: the take does not begin from the state of its preset');
    }
    watch.see(was, state);
    const without = stepState(off, offState, inputs);
    const second = stepState(world, againState, inputs);
    offState = without.state;
    againState = second.state;
    for (const e of without.events) offEvents.push(textOf(e, offState.tick));
    for (const e of second.events) againEvents.push(textOf(e, againState.tick));
    if (viewFaults.length < 5) { const fault = viewFault(state, offState); if (fault) viewFaults.push(fault); }
    if (restFaults.length < 5 && restOf(state) !== restOf(offState)) restFaults.push(`tick ${state.tick}: the world differs with the cues on and off beyond what the cues write into the slots`);
    if (restFaults.length < 5 && JSON.stringify(state) !== JSON.stringify(againState)) restFaults.push(`tick ${state.tick}: the same inputs stepped again give another state`);
    let marked = 0;
    for (const unit of rattleUnits) {
      const [before, now] = [rattlesOf(was.slots[unit]).length, rattlesOf(state.slots[unit]).length];
      if (before !== now) marks.push({ tick: state.tick, unit, marks: now });
      if (now > 0) marked += rattlersOf(sources, unit).size;
    }
    mostMarked = Math.max(mostMarked, marked);
    if (marked > 0) markedTicks += 1;
  };
  const performed = perform(world, performBuildOf(world).wholeTake, SEED, see as never).played;
  const timed = performed.events as unknown as Timed[];
  played = {
    ticks: performed.ticks, log: cueLog(world, watch, timed), events: timed.map((e) => textOf(e, e.tick)), offEvents, againEvents, viewFaults, restFaults,
    end: performed.state, offEnd: offState!, againEnd: againState!, mostMarked, markedTicks, marks, setBacks: timed.filter((e) => e.kind === 'setBack').length,
  };
  return played;
}

describe('the cues at events in the performer\'s whole take', () => {
  it('each run inside the temple begins once and gives one shudder, then one fall of small debris, then, in the hall and in the log run alone, one whip of roots, each by the rules of the riders; nothing owed is dropped, nothing due goes without its cue, and the take ends owing nothing', () => {
    const got = take();
    expect(got.ticks).toBeGreaterThan(30000);
    expect(cueFaults(world, got.log, SEED, roots)).toEqual([]);
    // The take has no set-back, so each run of the table is taken once.
    expect(got.setBacks).toBe(0);
    expect(got.log.begun.map((b) => b.run).sort()).toEqual([...runActs(world)].sort());
    const acts = allActs(world.table);
    const rooted = got.log.begun.filter((b) => roots(rooms[roomAt(world, acts.find((r) => r.id === b.run)!.to)].area.unit).length > 0);
    expect(countsOf(got.log)).toEqual({ shudder: got.log.begun.length, debris: got.log.begun.length, roots: rooted.length });
    expect(rooted.length).toBeGreaterThan(0);
    expect(rooted.length).toBeLessThan(got.log.begun.length);
    // Point 3 (b) of EC-3: no cue is dropped in the take, for a room left or for any other cause; and none goes without a place.
    expect(got.log.dropped).toEqual([]);
    expect(got.log.notGiven).toEqual([]);
    for (const g of got.log.given) if (g.kind !== 'block') expect(g.owed, `tick ${g.tick}`).toBeDefined();
    const end = got.end.slots[UNIT] as EscapeSlot;
    expect(end.owed).toBeUndefined();
    expect(end.shook).toBeUndefined();
    for (const unit of rattleUnits) expect(rattlesOf(got.end.slots[unit]), unit).toEqual([]);
  }, SLOW_TEST_MS);

  it('THE VIEW: at every tick of the take the walker with the cues on is the walker with the cues off, on the same inputs: his rig, his heading, his head\'s pose, his feet and the flash, to the last bit; and all else of the world is the same but what the cues write into the slots', () => {
    const got = take();
    expect(got.viewFaults).toEqual([]);
    expect(got.restFaults).toEqual([]);
    expect(got.offEnd.tick).toBe(got.ticks);
    expect(viewFault(got.end, got.offEnd)).toBeNull();
    // The world beside the take had the cues off: it gave none of the three and wrote none of their keys.
    expect(got.offEvents.filter((text) => three.some((id) => text.includes(`"cue":"${id}"`) && text.includes(`"from":"${UNIT}"`)))).toEqual([]);
    expect(JSON.stringify(got.offEnd.slots)).not.toMatch(/"(owed|shook|rattle)":/);
    // A broken copy: the last state with the head a hair lower, the rig turned, the flash begun.
    const w = got.end.walker;
    expect(viewFault({ ...got.end, walker: { ...w, head: { p: [w.head.p[0], w.head.p[1] - 0.001, w.head.p[2]], q: w.head.q } } }, got.offEnd)).toMatch(/in head/);
    expect(viewFault({ ...got.end, walker: { ...w, rig: { ...w.rig, yawDeg: w.rig.yawDeg + 0.1 } } }, got.offEnd)).toMatch(/in rig/);
    expect(viewFault({ ...got.end, walker: { ...w, flashTicks: w.flashTicks + 1 } }, got.offEnd)).toMatch(/in flashTicks/);
  }, SLOW_TEST_MS);

  it('no set-back, no touch and no other event comes of the three: but for the three cues the take gives the same events at the same ticks with the cues on and off', () => {
    const got = take();
    const but = got.events.filter((text) => !three.some((id) => text.includes(`"cue":"${id}"`) && text.includes(`"from":"${UNIT}"`)));
    expect(got.events.length - but.length).toBe(got.log.given.filter((g) => g.kind !== 'block').length);
    expect(but).toEqual(got.offEvents);
    expect(isOfThree({ kind: 'cue', cue: three[0], from: UNIT })).toBe(true);
  }, SLOW_TEST_MS);

  it('the take played again gives the same cues at the same ticks and places: the cues are what the walk gives for the take\'s preset, seed and inputs', () => {
    const got = take();
    expect(got.againEvents).toEqual(got.events);
    expect(JSON.stringify(got.againEnd)).toBe(JSON.stringify(got.end));
  }, SLOW_TEST_MS);

  it('each shudder in the heart, the hall and the log run marks its room for the rattle\'s seconds and no longer, the flooded room\'s mark nothing, and never more than four things stand marked at one tick', () => {
    const got = take();
    const whole = rattleTicks(numbers, sources.config.clock.tickHz);
    const shudders = got.log.given.filter((g) => g.kind === 'shudder').map((g) => ({ tick: g.tick, unit: rooms[g.owed!.room].area.unit }));
    const seen = shudders.filter((s) => rattleUnits.includes(s.unit));
    expect(seen.length).toBeGreaterThan(0);
    expect(shudders.length).toBeGreaterThan(seen.length);
    // Each shudder that is seen adds a mark a tick after its cue and loses it when its seconds end.
    const want = seen.flatMap((s) => [{ tick: s.tick + 1, unit: s.unit, change: 1 }, { tick: s.tick + whole, unit: s.unit, change: -1 }]);
    for (const unit of rattleUnits) {
      const byTick = new Map<number, number>();
      for (const w of want) if (w.unit === unit) byTick.set(w.tick, (byTick.get(w.tick) ?? 0) + w.change);
      let bears = 0;
      const changes = [...byTick].sort((a, b) => a[0] - b[0]).filter(([, change]) => change !== 0).map(([tick, change]) => { bears += change; return { tick, unit, marks: bears }; });
      expect(got.marks.filter((m) => m.unit === unit), unit).toEqual(changes);
    }
    expect(got.mostMarked).toBeGreaterThan(0);
    expect(got.mostMarked).toBeLessThanOrEqual(4);
    expect(got.markedTicks).toBeLessThanOrEqual(seen.length * (whole - 1));
  }, SLOW_TEST_MS);
});
