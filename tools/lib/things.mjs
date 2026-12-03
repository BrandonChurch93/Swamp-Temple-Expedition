// One reading of the config that every helper command shares. Nothing here reaches a pixel.

/**
 * The entries of a config object that are things of their own: a key whose value is an object. A
 * config object may also hold words beside its things (a `note`, a number); those are never walked
 * as if they were a tier, a unit, a view or a picture.
 */
export function thingsOf(object) {
  return Object.entries(object || {}).filter(([, value]) => value !== null && typeof value === 'object' && !Array.isArray(value));
}
