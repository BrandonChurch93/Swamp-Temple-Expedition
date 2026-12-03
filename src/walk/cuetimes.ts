// The check of the walk on the cues of a tick (the lead's ruling of Dec 3, 2026, 7:25 AM MT): the times a cue
// of the hands' inputs carries in the table (addendum 006, rule 11; ./timing.ts, cueTimesInTicks) are held to
// here, tick by tick, for whatever folder sets the cue off. `playList` runs it on every tick it plays (./play.ts),
// and the report of `npm run walk` names what came against its time.
//
// What is held, for a cue that a row of the hands' inputs meets with a time:
//   - it comes only while the row's thing is in the hand: the row is the input that takes the thing to hand;
//   - a cue with a least gap comes no sooner than that many ticks after it last came;
//   - a cue that has come up "within" its time comes no later than that many ticks after what the row tells
//     began to hold. The table holds that in words, not in data, so the check takes the latest tick at which it
//     can have begun: the tick the thing came into the hand, or the tick the walker came to stand in other areas
//     of world/layout.json than the tick before (the row names its places by areas: outside, a hall, a room).
// What is not held: that the cue comes at all. Whether the walker stands where the row tells is the folder's
// that sets the cue off; the table gives the walk no state for it.
import type { TickEvent, World, WorldState } from './contract.ts';
import { cueTimesInTicks } from './timing.ts';

/** A cue that came against its time. */
export interface CueTimeFault { tick: number; cue: string; why: string }

/** A cue with a time, and the thing of the row that meets it. */
export interface TimedCue { cue: string; thing: string; withinTicks?: number; leastGapTicks?: number }

/** What the check holds from one tick to the next: plain data. */
export interface CueTimesSeen {
  /** For each thing of a timed cue: the tick it came into the hand, or null while it is in no hand. */
  inHandSince: Record<string, number | null>;
  /** The areas of world/layout.json the walker's feet stand in, and the tick they became these. */
  areas: string;
  areasSince: number;
  /** For each timed cue that has come: the tick it last came. */
  lastAt: Record<string, number>;
}

/** The cues of the table that carry a time, each with the thing of its row. */
export function timedCuesOf(world: World): TimedCue[] {
  const out: TimedCue[] = [];
  for (const row of world.table.handRows) {
    for (const m of row.meets ?? []) {
      const times = cueTimesInTicks(world, m.cue);
      if (times.withinTicks === undefined && times.leastGapTicks === undefined) continue;
      if (!out.some((t) => t.cue === m.cue)) out.push({ cue: m.cue, thing: row.thing, ...times });
    }
  }
  return out;
}

/** The areas of world/layout.json whose bounds hold the walker's feet on the plan, as one text. */
function areasAt(world: World, state: WorldState): string {
  const [x, , z] = state.walker.feet;
  return world.sources.layout.areas
    .filter((a) => a.bounds !== undefined && x >= a.bounds.min[0] && x <= a.bounds.max[0] && z >= a.bounds.min[2] && z <= a.bounds.max[2])
    .map((a) => a.id).join(' ');
}

/** The check's memory at a state that was just made. A thing in the hand then is taken as come to hand at that tick. */
export function cueTimesStart(world: World, timed: readonly TimedCue[], state: WorldState): CueTimesSeen {
  const inHandSince: Record<string, number | null> = {};
  for (const t of timed) inHandSince[t.thing] = state.walker.table.tools[t.thing] === 'hand' ? state.tick : null;
  return { inHandSince, areas: areasAt(world, state), areasSince: state.tick, lastAt: {} };
}

/**
 * One tick: `state` is the state the tick ended in and `events` what happened in it, in their order. Gives the
 * memory for the next tick and the cues of this tick that came against their time.
 */
export function checkCueTimes(world: World, timed: readonly TimedCue[], seen: CueTimesSeen, state: WorldState, events: readonly TickEvent[]): { seen: CueTimesSeen; faults: CueTimeFault[] } {
  const tick = state.tick;
  const faults: CueTimeFault[] = [];
  const inHandSince = { ...seen.inHandSince };
  const lastAt = { ...seen.lastAt };
  const areas = areasAt(world, state);
  const areasSince = areas === seen.areas ? seen.areasSince : tick;
  for (const e of events) {
    if (e.kind === 'table' && e.event.kind === 'tool' && Object.hasOwn(inHandSince, e.event.tool)) {
      const inHand = e.event.place === 'hand';
      if (inHand && inHandSince[e.event.tool] === null) inHandSince[e.event.tool] = tick;
      if (!inHand) inHandSince[e.event.tool] = null;
    }
    if (e.kind !== 'cue') continue;
    const t = timed.find((x) => x.cue === e.cue);
    if (!t) continue;
    const since = inHandSince[t.thing];
    const say = (why: string): void => { faults.push({ tick, cue: e.cue, why: `\`${e.cue}\`, set off by \`${e.from}\` at tick ${tick}: ${why}` }); };
    if (since === null) say(`\`${t.thing}\` is in no hand`);
    if (t.leastGapTicks !== undefined && Object.hasOwn(lastAt, e.cue) && tick - lastAt[e.cue] < t.leastGapTicks) say(`${tick - lastAt[e.cue]} ticks after it last came; the table gives at least ${t.leastGapTicks} between two`);
    if (t.withinTicks !== undefined && since !== null && tick - Math.max(since, areasSince) > t.withinTicks) {
      say(`${tick - Math.max(since, areasSince)} ticks after \`${t.thing}\` came to hand (tick ${since}) and the walker came to where he stands (tick ${areasSince}); the table gives it within ${t.withinTicks}`);
    }
    lastAt[e.cue] = tick;
  }
  return { seen: { inHandSince, areas, areasSince, lastAt }, faults };
}
