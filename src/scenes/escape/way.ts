// The way out of the escape (area 9) as world/layout.json has it, and the reckoning along a line of points seen
// from above. A file of its own so that the escape's system and the rule of the temple going down (./sinking.ts)
// read one way, and a room's folder can read that rule without a circle of imports.
import type { Vec3 } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { areaOf, kept } from '../logrun/blockout.ts';

export const UNIT = 'escape';

const flat = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[2] - b[2]);

/** How far along a line of points, seen from above, the point of the line nearest to `p` lies. */
export function alongOf(line: readonly (readonly number[])[], p: readonly number[]): number {
  let [best, at, before] = [Infinity, 0, 0];
  for (let i = 0; i + 1 < line.length; i += 1) {
    const [a, b] = [line[i], line[i + 1]];
    const length = flat(a, b);
    const share = length === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[2]) * (b[2] - a[2])) / (length * length)));
    const far = Math.hypot(p[0] - (a[0] + (b[0] - a[0]) * share), p[2] - (a[2] + (b[2] - a[2]) * share));
    if (far < best) [best, at] = [far, before + share * length];
    before += length;
  }
  return at;
}

/** The point of a line of points that lies `m` metres along it, seen from above; the line's own heights between. */
export function pointAlong(line: readonly (readonly number[])[], m: number): Vec3 {
  let left = Math.max(0, m);
  for (let i = 0; i + 1 < line.length; i += 1) {
    const [a, b] = [line[i], line[i + 1]];
    const length = flat(a, b);
    if (left <= length && length > 0) { const s = left / length; return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s]; }
    left -= length;
  }
  const end = line[line.length - 1];
  return [end[0], end[1], end[2]];
}

/**
 * The lowest height of a line of points between `fromM` and `toM` metres along it, both ends counted; at `fromM`
 * alone where `toM` is not further on.
 */
export function lowestBetween(line: readonly (readonly number[])[], fromM: number, toM: number): number {
  let low = pointAlong(line, fromM)[1];
  if (!(toM > fromM)) return low;
  low = Math.min(low, pointAlong(line, toM)[1]);
  let at = 0;
  for (let i = 0; i < line.length; i += 1) {
    if (i > 0) at += flat(line[i - 1], line[i]);
    if (at > fromM && at < toM) low = Math.min(low, line[i][1]);
  }
  return low;
}

export const lengthOf = (line: readonly (readonly number[])[]): number => line.slice(1).reduce((sum, p, i) => sum + flat(line[i], p), 0);

/** The way out, as the layout's path of the escape has it. */
export const wayOut = (sources: WalkSources): number[][] => kept(sources, 'the way out', () => areaOf(sources, UNIT).path.map((x) => x.p));
