import type { BoxShape, Vec3 } from './contract.ts';
import { topOf, turned } from './geometry.ts';
import type { WalkConfig } from './sources.ts';

/** Age in ticks since stepping off. A foot is absent after its one tick at the surface. */
export interface DockHop { age: number; feet: [Vec3 | null, Vec3 | null] }

/** The landing sheet gives a plural, not a count: a pair, one and two body widths along the left lip.
 * Each goes one step out. The second waits the extra walking time to its starting point from the
 * layout's arrival stop. Round both times up so neither interval is short (one width takes 18.46
 * ticks at the present pace, hence 19, and the difference in distances takes just over 11). */
export function dockHop(config: WalkConfig, dock: BoxShape, arrival: readonly number[], waterY: number, age: number): DockHop | undefined {
  const { bodyWidthM, stepLengthM, walkSpeedMps } = config.walk;
  const ticks = (m: number) => Math.ceil(m * config.clock.tickHz / walkSpeedMps);
  const duration = ticks(bodyWidthM);
  const deck = topOf(dock);
  const lip = (along: number): Vec3 => {
    const [x, z] = turned(-dock.size[0] / 2, dock.size[2] / 2 - along, dock.turnYDeg);
    return [dock.centre[0] + x, deck, dock.centre[2] + z];
  };
  const first = lip(bodyWidthM);
  const second = lip(2 * bodyWidthM);
  const distance = (p: Vec3) => Math.hypot(p[0] - arrival[0], p[2] - arrival[2]);
  const delay = ticks(Math.max(0, distance(second) - distance(first)));
  if (age < 0 || age > delay + duration) return undefined;
  const [dx, dz] = turned(-stepLengthM, 0, dock.turnYDeg);
  const foot = (from: Vec3, elapsed: number): Vec3 | null => {
    if (elapsed <= 0) return from;
    if (elapsed > duration) return null;
    const u = elapsed / duration;
    // A parabola half the drop above the straight chord at mid-flight. Land exactly on the surface.
    const above = (deck - waterY) / 2 * (4 * u * (1 - u));
    const y = elapsed === duration ? waterY : deck + (waterY - deck) * u + above;
    return [from[0] + dx * u, y, from[2] + dz * u];
  };
  return { age, feet: [foot(first, age), foot(second, age - delay)] };
}
