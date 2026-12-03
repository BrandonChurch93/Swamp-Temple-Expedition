// The timings the kit leaves to the builder (kit/02-SUBJECT.md, How danger works), as the walk reads them from
// walk.build: the spider's drop after a set-back, and the rise of the water in a room of the escape. The system
// of the creature and the system of the escape's unit call these; nothing here reads a clock but the tick's length.
import type { World } from './contract.ts';

/** The ticks after the walker's return at which the spider drops again. */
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
