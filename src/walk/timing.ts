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
 * The water gains on him then, at the standing rise. Whose move `gainedM` is, is its caller's to say: the escape
 * hands in what he carried himself along the way with the stick or the keys, the move of his feet in the tick less
 * the move his head made inside the rig, and none in a tick with no push; and of that only the ground he does not
 * owe: ground counts once, and what his moves gave back, in a tick with a push or without, up to the escape's
 * bound, he walks again before a tick has a gain (src/scenes/escape/system.ts, `ownM`, `sumGainM`, `owedM` and
 * `overM`; the lead's rulings EC-32, EC-42, EC-43 and EC-45 of Dec 15, 2026).
 * (Through the stand after a set-back the escape holds the water, in its own file: src/scenes/escape/system.ts, `stood`.)
 *
 * `eyesAheadYM` is the height his eyes will have on the lowest floor of the way out still ahead of him in the
 * room: its owner reads the floors from the layout and hands it in (the lead's ruling of Dec 3, 2026, 10:04 AM
 * MT). The water never falls: it rises or holds. While he comes nearer, however slowly, it rises no higher than
 * walk.build.escapeWaterHeldBelowEyesM below the lower of his eyes now and his eyes there, so he wades down a
 * flight into deeper water and a walker who keeps moving keeps that much over it. Water that stands higher than
 * that already, because he stopped, holds where it is while he moves.
 */
export function waterNext(world: World, surfaceYM: number, eyesYM: number, gainedM: number, riseMps: number, eyesAheadYM: number): number {
  const risen = surfaceYM + riseMps * world.tickSeconds;
  if (!(gainedM > 0)) return risen;
  const below = world.sources.config.walk.build.escapeWaterHeldBelowEyesM;
  return Math.max(surfaceYM, Math.min(risen, Math.min(eyesYM, eyesAheadYM) - below));
}

/** A metre-scale subtraction can put a full tread just below the threshold (-1.2 minus -1.4).
 * Allow only roundoff here, for speed and footsteps alike. Do not round the depth itself. */
export function atWadingDepth(depthM: number, fullM: number): boolean {
  return depthM > 0 && fullM - depthM <= Number.EPSILON;
}

/**
 * The speed of the feet in water, in metres a second: the wading speed comes in with the water's depth at his
 * feet (the lead's ruling of Dec 3, 2026, 10:04 AM MT). At dry feet it is the speed his inputs ask for on dry
 * ground, at walk.build.wadeFullDepthM or deeper the full wading speed, between them a straight line; the same
 * way coming out. So water that comes up over a floor changes his speed, in a tick, by no more than its rise in
 * that tick takes of the way from the one speed to the other. A step down into water changes it by the depth the
 * step takes him to: where a riser is as deep as the key, as on the flights of world/layout.json with the key of
 * today, the whole change still comes at that one step (named to the lead, who let it stand, Dec 3, 2026, 10:50
 * AM MT).
 */
export function speedInWaterMps(world: World, dryMps: number, depthM: number): number {
  const full = world.sources.config.walk.build.wadeFullDepthM;
  if (!(full > 0)) throw new Error('The wading speed: walk.build.wadeFullDepthM is to be above zero.');
  const wadeMps = world.sources.config.walk.wadeSpeedMps;
  // The two ends are the config's own numbers, to the last bit: dry ground and deep water are as they were.
  if (!(depthM > 0)) return dryMps;
  if (atWadingDepth(depthM, full)) return wadeMps;
  return dryMps + (wadeMps - dryMps) * (depthM / full);
}

/**
 * True at the one tick that begins the walk: the first tick of a state made in the table's first state. No act and
 * no set-back of the table leads to its first state, so no row marks that tick, and the walk sets off none of the
 * cues that belong to that state. The one who draws the source of such a cue sets it off itself, at the source's
 * place, in the tick the source makes its sound. The cue of the boat's bow against the dock (B01 of the cue sheet)
 * sounds in the tick the bow meets the dock, where the boat's glide in ends, and not in this one (the lead's ruling
 * of Dec 3, 2026, 6:16 PM MT): the landing's system counts its glide to that tick, and asks here only for a walk
 * in which the boat lies at the dock from the first tick. A creature whose beat on the first state sounds as the
 * walk begins asks here.
 */
export function beginsWalk(world: World, before: WorldState): boolean {
  return before.tick === 0 && before.walker.table.at === world.table.first;
}
