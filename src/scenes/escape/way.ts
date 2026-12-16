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

/**
 * The corner of a line of points on whose outer side `p` lies, seen from above: the count of that point in the line,
 * or -1. On a corner's outer side the point of the line nearest to `p` is the corner itself: `p` lies past the end of
 * the stretch that comes to the corner and before the start of the stretch that leaves it, and nearer to the corner
 * than to any other stretch. There `alongOf` reads the corner's metres for every place, so it stands for every move.
 */
export function outerCornerOf(line: readonly (readonly number[])[], p: readonly number[]): number {
  let [best, at] = [Infinity, -1];
  for (let i = 0; i + 1 < line.length; i += 1) {
    const [a, b] = [line[i], line[i + 1]];
    const length = flat(a, b);
    const share = length === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[2]) * (b[2] - a[2])) / (length * length)));
    const far = Math.hypot(p[0] - (a[0] + (b[0] - a[0]) * share), p[2] - (a[2] + (b[2] - a[2]) * share));
    if (far < best) [best, at] = [far, length === 0 ? -1 : share === 1 ? i + 1 : share === 0 ? i : -1];
  }
  if (at < 1 || at + 1 >= line.length) return -1;
  const [a, v, b] = [line[at - 1], line[at], line[at + 1]];
  const past = (p[0] - v[0]) * (v[0] - a[0]) + (p[2] - v[2]) * (v[2] - a[2]);
  const short = (p[0] - v[0]) * (b[0] - v[0]) + (p[2] - v[2]) * (b[2] - v[2]);
  return past > 0 && short < 0 ? at : -1;
}

/**
 * A move about a corner of a line of points, seen from above, in metres: where `from` and `to` both lie on the outer
 * side of one corner (`outerCornerOf`), the part of the move that lies across the line from `from` to the corner,
 * counted with the sense of the corner's turn: more than none about the corner the way the line goes, less than none
 * the other way, none for a move straight to the corner or from it and for no move. None wherever else: there
 * `alongOf` reads the move itself. (The lead's ruling VD-56 of Dec 15, 2026: the escape counts this as his own gain.)
 */
export function aboutCorner(line: readonly (readonly number[])[], from: readonly number[], to: readonly number[]): number {
  const at = outerCornerOf(line, from);
  if (at < 0 || outerCornerOf(line, to) !== at) return 0;
  const [a, v, b] = [line[at - 1], line[at], line[at + 1]];
  const far = flat(from, v);
  if (far === 0) return 0;
  // The sense of the turn: the sign of the cross of the stretch that comes and the stretch that leaves.
  const sense = Math.sign((v[0] - a[0]) * (b[2] - v[2]) - (v[2] - a[2]) * (b[0] - v[0]));
  return (sense * ((from[0] - v[0]) * (to[2] - from[2]) - (from[2] - v[2]) * (to[0] - from[0]))) / far;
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
