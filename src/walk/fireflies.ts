import { hash01, hashText } from '../core/random.ts';
import type { Vec3 } from './contract.ts';

export interface GlowStart { born: number; seed: number }
export interface Firefly { id: string; p: Vec3; pulse: number }
type Place = 'landing' | 'escape';

// Chosen clusters in layout metres, not an even scatter. The surveyed frame is part
// of the choice: if the dock or crossing moves, recheck the lanes before using them.
const landmark: Record<Place, Vec3> = { landing: [2.95, -.75, 57.2], escape: [0, -1.21, 30.875] };
const points: Record<Place, Vec3[]> = {
  landing: [[.82, .62, 56.4], [1.32, 1.03, 55.68], [.68, 1.6, 55.21], [.21, 1.05, 54.46],
    [4.76, .66, 57.54], [5.56, .98, 57.27], [4.92, .45, 56.84], [.28, .52, 51.11],
    [-.97, 1.27, 50.14], [-1.25, .54, 49.6], [4.51, 1.26, 52.25], [5.47, 1.88, 51.88]],
  escape: [[-1.59, 1.47, 23.49], [-1.53, .37, 24.9], [-1.94, .72, 24.25], [-4.14, 1.07, 25.67],
    [-2.04, .96, 23.52], [-1.21, .39, 23.38], [-3.74, .58, 26.04], [2.12, .54, 23.7],
    [2.99, 1.05, 24.17], [3.39, .46, 24.42], [3.62, 1.63, 24.94], [4.52, .55, 25.1],
    [4.26, 1.15, 25.72], [3.72, 1.41, 26.26], [4.33, .66, 27.94], [4.61, 1.02, 28.62],
    [3.52, .65, 28.76], [3.79, .51, 30.02], [3.55, 1.03, 30.32], [1.98, .38, 27.13],
    [1.89, 1.08, 26.78], [1.93, 1.53, 25.29], [2.38, .42, 29.58], [3.39, .31, 32.11]],
};

/** Numeric intensities only (02, 03, addendum 015 rule 4). The slot holds no oscillator
 * or random state. Even a point whose neighbours have not started has its own ID. */
export function fireflies(unit: Place, centre: readonly number[], start: GlowStart, tick: number, tickSeconds: number): Firefly[] {
  if (landmark[unit].some((v, k) => v !== centre[k])) throw new Error('Recheck firefly clearances at ' + unit);
  const seconds = (tick - start.born) * tickSeconds;
  if (seconds <= 0) return [];
  const lane = hashText(unit + '/fireflies');
  const result: Firefly[] = [];
  points[unit].forEach(([x, y, z], i) => {
    const draw = (key: number) => hash01(start.seed, lane, i, key);
    const age = seconds - draw(0);
    if (age <= 0) return;
    // Start within a second and ease in for two. Each axis has its own phase and
    // period (three to six seconds); the pulse runs on a separate, faster cycle.
    const u = Math.min(1, age / 2);
    const gain = u * u * (3 - 2 * u);
    const wave = (key: number, period: number) => Math.sin(2 * Math.PI * (draw(key) + age / period));
    const drift = (key: number) => wave(key, 3 + 3 * draw(key + 1));
    const p: Vec3 = [x + .14 * drift(1), y + .11 * drift(3), z + .15 * drift(5)];
    const beat = (1 + wave(7, 1 + draw(8))) / 2;
    result.push({ id: unit + '/fireflies/' + i, p, pulse: gain * (1 + 15 * beat * beat) / 16 });
  });
  return result;
}
