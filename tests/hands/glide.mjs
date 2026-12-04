// The walk's start in the boat, for the tests of the hands that walk the walker from the boat to the dock.

/**
 * How many ticks the boat takes to glide in to the dock with the walker on it, before he can step off: the
 * landing's own time for it on the world's clock, where the config has one (the glide is built from that key on;
 * src/scenes/landing/system.ts); none where the boat lies at its rest from the first tick. A walk from the boat is
 * given that long on top of its own bound, and a walker who is to stand before he walks stands that long.
 */
export function glideTicks(config) {
  return Math.round((config.units.landing.build.glideInS ?? 0) * config.clock.tickHz);
}
