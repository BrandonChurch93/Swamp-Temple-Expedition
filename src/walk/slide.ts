import type { BoxShape, Vec3 } from './contract.ts';
import { topOf } from './geometry.ts';
import type { WalkConfig } from './sources.ts';

/** One second (area 3, stop at the vines). The last tick is still in the water. */
export const slideTicks = (config: WalkConfig) => config.clock.tickHz;

/** A single track in metres, zero at the lip: positive down the fall, negative back along the shelf.
 * Each point follows the nose by its distance along that track, not a delay in ticks (the nose speeds up). */
export function slide(config: WalkConfig, head: BoxShape, plinth: BoxShape, surface: number, age: number): Vec3[] | undefined {
  const end = slideTicks(config);
  if (age < 0 || age > end) return undefined;
  const length = config.walk.stepLengthM;
  const width = head.size[0];
  // Measured shelf on the near left head, not the crown. From the west edge: one body width down
  // from the top, a quarter step in from the low-z edge. Both boxes are square to the world.
  const x = head.centre[0] - width / 2;
  const y = topOf(head) - config.walk.bodyWidthM;
  const z = head.centre[2] - head.size[2] / 2 + length / 4;
  const drop = y - surface;

  // Choose the latest surface tick leaving a whole body length of travel under water by the end.
  // Even the straight chord must fit it. Here 55 of 60 works; 56 would leave the tail showing.
  let hit = end;
  while (hit > 1 && Math.hypot(width * (end / hit - 1), drop * ((end / hit) ** 2 - 1)) <= length) hit--;
  const fall = (u: number): Vec3 => [x - width * u, u === 1 ? surface : y - drop * u * u, z];
  // Arc length of the parabola from the lip to u, and its monotone inverse.
  const arc = (u: number) => {
    const slope = 2 * drop * u;
    return (u * Math.hypot(width, slope) + width * width / (2 * drop) * Math.asinh(slope / width)) / 2;
  };
  const now = age / hit;
  const atDistance = (metres: number): Vec3 => {
    let lo = 0, hi = now;
    while (hi - lo > Number.EPSILON) {
      const mid = (lo + hi) / 2;
      if (arc(mid) < metres) lo = mid;
      else hi = mid;
    }
    return fall((lo + hi) / 2);
  };

  // Shelf calibration: half the plinth's overhang for the turn (.05 m); its height for the
  // wave period (.6 m); scale the radius by height / half-width for the inset (.03 m).
  const r = (plinth.size[0] - width) / 4;
  const bend = Math.PI * r / 2;
  const period = plinth.size[1];
  const inset = r * period / (plinth.size[0] / 2);
  const wave = (b: number) => inset * Math.sin(2 * Math.PI * b / period) ** 2;
  // The quarter circle has exact length. Past it, walk the measured shelf at millimetre
  // resolution, interpolating the parameter, not the points. Calls progress toward the tail.
  let b = 0, travelled = bend;
  const shelf = (back: number): Vec3 => {
    if (back <= bend) return [x + r * Math.sin(back / r), y, z + r * (1 - Math.cos(back / r))];
    const mm = 1 / 1000;
    while (travelled < back) {
      const step = Math.hypot(mm, wave(b + mm) - wave(b));
      if (travelled + step >= back) {
        const at = b + mm * (back - travelled) / step;
        return [x + r - wave(at), y, z + r + at];
      }
      travelled += step;
      b += mm;
    }
    return [x + r - wave(b), y, z + r + b];
  };
  // Half-radius spacing around the bend. Span exactly a step even if it is not a multiple.
  const count = Math.max(1, Math.round(length / (r / 2)));
  const nose = arc(now);
  return Array.from({ length: count + 1 }, (_, i) => {
    if (i === 0) return fall(now);
    const along = nose - length * i / count;
    return along < 0 ? shelf(-along) : atDistance(along);
  });
}
