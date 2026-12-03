// A small test world of the walk's own, for its tests and for `npm run walk` until the rooms of the other
// folders stand: plain shapes, flagged as stand-ins by this file's name, never drawn and never shown as built.
// Its sizes are the tests' own numbers, in metres; they are no sizes of the site.
import type { Ground, System } from './contract.ts';

/** A flat floor at the height of the route's first point, wide enough to walk on. */
export function flatFloor(at: { x: number; y: number; z: number }, sizeM: number): Ground {
  const thick = 1;
  return {
    floors: [{ id: 'test floor', shape: { kind: 'box', centre: [at.x, at.y - thick / 2, at.z], size: [sizeM, thick, sizeM], turnYDeg: 0 } }],
    solids: [],
    waters: [],
    places: [],
  };
}

/** A system that does nothing: it stands on a ground, keeps a count of nothing, and steps to itself. */
export function idleSystem(name: string, ground?: Ground): System<{ idle: true }> {
  return {
    name,
    ...(ground ? { ground: () => ground } : {}),
    make: () => ({ idle: true }),
    step: (slot) => slot,
  };
}
