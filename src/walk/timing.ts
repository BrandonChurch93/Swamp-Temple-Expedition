// The timings the kit leaves to the builder (kit/02-SUBJECT.md, How danger works), as the walk reads them from
// walk.build: the spider's drop after a set-back, and the rise of the water in a room of the escape. The system
// of the creature and the system of the escape's unit call these; nothing here reads a clock but the tick's length.
import type { World, WorldState } from './contract.ts';

/**
 * The times a cue of the hands' inputs carries in the table (addendum 006, rule 11), in ticks: the ticks within which
 * it has come up (the swarm at the lantern's glass), and the least ticks between two of it (a moth's tap). The cue is
 * its id in the sound list. A cue with no time gives neither.
 */
export function cueTimesInTicks(world: World, cue: string): { withinTicks?: number; leastGapTicks?: number } {
  const hz = world.sources.config.clock.tickHz;
  const out: { withinTicks?: number; leastGapTicks?: number } = {};
  for (const row of world.table.handRows) {
    for (const m of row.meets ?? []) {
      if (m.cue !== cue) continue;
      if (m.withinSeconds !== undefined) out.withinTicks = Math.round(m.withinSeconds * hz);
      if (m.leastGapSeconds !== undefined) out.leastGapTicks = Math.round(m.leastGapSeconds * hz);
    }
  }
  return out;
}

/** The ticks a beat of a creature lasts, where the table gives it a length (the spider's stand-off); null where it gives none. `does` is the index of its line. */
export function beatTicks(world: World, creature: string, does: number): number | null {
  for (const area of world.table.areas) {
    for (const b of area.beats) if (b.creature === creature && b.does === does && b.lastsSeconds !== undefined) return Math.round(b.lastsSeconds * world.sources.config.clock.tickHz);
  }
  return null;
}

/**
 * The ticks the change takes that an act of the table sets off, where a mechanism's row carries its length (the far
 * door's sinking from the last catch, the fall of the hall's blocks from the walker's coming in); null where none
 * does. `act` is the id of the act's row. The longest, where the act sets off more than one that has a length.
 */
export function changeTicks(world: World, act: string): number | null {
  let seconds: number | null = null;
  for (const area of world.table.areas) {
    for (const m of area.mechanisms) if (m.lastsSeconds !== undefined && m.setOffBy.includes(act)) seconds = Math.max(seconds ?? 0, m.lastsSeconds);
  }
  return seconds === null ? null : Math.round(seconds * world.sources.config.clock.tickHz);
}

/**
 * The ticks after the walker's return before which the spider does not drop again. It drops then or later: not
 * before the walker stands off from the place it lands on (kit/addenda/008-the-layouts-sixth-pass.md, rule 10),
 * which the creature tests.
 */
export function spiderDropTicks(world: World): number {
  return Math.round(world.sources.config.walk.build.spiderDropAfterReturnSeconds * world.sources.config.clock.tickHz);
}

/** The rise of a room's water for a walker who stands, in metres a second: it is at his eyes after walk.build.escapeWaterStandingTimes times the room's time. */
export function standingRiseMps(world: World, room: { fromYM: number; eyesYM: number; seconds: number }): number {
  const times = world.sources.config.walk.build.escapeWaterStandingTimes;
  if (!(room.seconds > 0) || !(times > 0)) throw new Error('The water of the escape: the room\'s time and walk.build.escapeWaterStandingTimes are to be above zero.');
  return Math.max(0, room.eyesYM - room.fromYM) / (times * room.seconds);
}

/**
 * The height of a room's water one tick on (its surface, y in metres). `gainedM` is how much nearer the way out
 * the walker came in this tick, along the way; none or less than none is a walker who stops or turns back.
 * The water gains on him then, at the standing rise. While he comes nearer, however slowly, it rises no higher
 * than walk.build.escapeWaterHeldBelowEyesM below his eyes, and where the way takes his eyes down to it, it gives
 * way: a walker who keeps moving toward the way out is never caught. It never falls otherwise.
 */
export function waterNext(world: World, surfaceYM: number, eyesYM: number, gainedM: number, riseMps: number): number {
  const risen = surfaceYM + riseMps * world.tickSeconds;
  if (!(gainedM > 0)) return risen;
  const held = eyesYM - world.sources.config.walk.build.escapeWaterHeldBelowEyesM;
  const kept = Math.max(surfaceYM, Math.min(risen, held));
  return kept < eyesYM ? kept : held;
}

/**
 * True at the one tick that begins the walk: the first tick of a state made in the table's first state. No act and
 * no set-back of the table leads to its first state, so no row marks that tick. The one who draws the source of a
 * cue that belongs to it (the bow of the boat for the cues of the table's start, a creature for those of its beat on
 * the first state) asks here and sets the cue off itself, at the source's place. The walk sets off none of them.
 */
export function beginsWalk(world: World, before: WorldState): boolean {
  return before.tick === 0 && before.walker.table.at === world.table.first;
}
