// The camera of the sample head's close working frame (the lead's note of Dec 3): the walker's eyes on the
// causeway where his path passes nearest the head, looking at the middle of the head, as wide as the walker's own view (formats.captureFovDegrees). A working frame, never
// a judged view: it has no key and no row of `views`. Every number comes from world/layout.json and the
// config, by code. Plain data in and out; nothing here draws.
import type { WalkSources } from '../../../walk/sources.ts';
import { areaOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import { sampleHeadSolid } from './head.ts';

type Triple = [number, number, number];

/** Where a working camera stands, the point it looks at and the height of its view in degrees. */
export interface WorkingCamera {
  what: string;
  p: Triple;
  lookAt: Triple;
  vfovDeg: number;
}

/** The point of a path, seen from above, that lies nearest to (x, z); its height is the path's there. */
export function nearestOnPath(path: readonly { p: number[] }[], x: number, z: number): Triple {
  if (path.length === 0) throw new Error('A path without a point has no nearest point.');
  let best: Triple = [path[0].p[0], path[0].p[1], path[0].p[2]];
  let least = Math.hypot(best[0] - x, best[2] - z);
  for (let i = 1; i < path.length; i += 1) {
    const [a, b] = [path[i - 1].p, path[i].p];
    const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
    const long = dx * dx + dz * dz;
    const t = long === 0 ? 0 : Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[2]) * dz) / long));
    const at: Triple = [a[0] + t * dx, a[1] + t * (b[1] - a[1]), a[2] + t * dz];
    const far = Math.hypot(at[0] - x, at[2] - z);
    if (far < least) [best, least] = [at, far];
  }
  return best;
}

/**
 * Which of the four sides of a block the path passes, in degrees round the block's own upright, counted in
 * the block's own space as the bake counts round the head: 0 its front (its own +z), a quarter turn its own
 * +x, and on. The block is turned as the layout turns it. The bake thins the side turned away from this
 * one first, so its data file's number is held to this by a test.
 */
export function sideThePathPasses(solid: { centre: number[]; turn_y_deg?: number }, path: readonly { p: number[] }[]): number {
  const on = nearestOnPath(path, solid.centre[0], solid.centre[2]);
  const [dx, dz] = [on[0] - solid.centre[0], on[2] - solid.centre[2]];
  if (dx === 0 && dz === 0) throw new Error('The path runs through the middle of the block: it passes no side of it.');
  const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180;
  const [mx, mz] = [dx * Math.cos(turn) - dz * Math.sin(turn), dx * Math.sin(turn) + dz * Math.cos(turn)];
  const quarter = Math.PI / 2;
  const sides = (2 * Math.PI) / quarter;
  const side = ((Math.round(Math.atan2(mx, mz) / quarter) % sides) + sides) % sides;
  return (side * quarter * 180) / Math.PI;
}

/** The height of a view in degrees that is `wideDeg` wide in a frame of the shape `width` to `height`. */
export function heightOfView(wideDeg: number, width: number, height: number): number {
  if (!(wideDeg > 0 && wideDeg < 180 && width > 0 && height > 0)) throw new Error('A view needs a width in degrees between 0 and 180 and a frame with a width and a height.');
  return (2 * Math.atan((Math.tan((wideDeg * Math.PI) / 360) * height) / width) * 180) / Math.PI;
}

/** The camera of the close working frame of the sample head, for a frame of the shape `width` to `height`. */
export function closeWorkingCamera(sources: WalkSources, width: number, height: number): WorkingCamera {
  const solid = sampleHeadSolid(sources);
  const { eyeHeightM } = sources.config.walk as { eyeHeightM: number };
  const { captureFovDegrees } = sources.config.formats as { captureFovDegrees: number };
  const [x, y, z] = solid.centre;
  const on = nearestOnPath(areaOf(sources, UNIT).path, x, z);
  return {
    what: `A working frame, no judged view: the walker's eyes on the path of the unit ${UNIT} where it passes nearest "${solid.name}", looking at the middle of it.`,
    p: [on[0], on[1] + eyeHeightM, on[2]],
    lookAt: [x, y, z],
    vfovDeg: heightOfView(captureFovDegrees, width, height),
  };
}
