// The inputs of a tick that take the walker somewhere: what a list of readable steps is turned into (./inputs.ts).
// Nothing here touches the state: it reads where the walker is and gives the inputs of the next tick.
import type { TickInputs, World, WorldState } from './contract.ts';
import { facing, turned, yawOf } from './geometry.ts';
import { speedInWaterMps } from './timing.ts';

/** How near a place counts as reached, in metres: a hair, for the sums of the floats. */
export const REACHED_M = 1e-6;

/** How far the walker's feet are from a place of the plan. */
export const awayFrom = (state: WorldState, p: readonly [number, number]): number => Math.hypot(p[0] - state.walker.feet[0], p[1] - state.walker.feet[2]);

/**
 * The move of one tick straight toward a place of the plan, at `share` of the speed for where the walker is.
 * The last step is as short as the way that is left, so that he ends on the place and not past it.
 */
export function moveToward(world: World, state: WorldState, pose: Pick<TickInputs, 'head'>, p: readonly [number, number], share = 1, run = false): TickInputs['move'] {
  const away = awayFrom(state, p);
  if (away <= REACHED_M) return { forward: 0, right: 0, run: false };
  const w = world.sources.config.walk;
  // The way one tick takes him at the whole of his inputs: the walk's own rule for the depth he stands in (./timing.ts).
  const reach = speedInWaterMps(world, run ? w.runSpeedMps : w.walkSpeedMps, state.walker.depthM) * world.tickSeconds;
  const part = Math.min(Math.min(1, share), away / reach);
  const yaw = state.walker.rig.yawDeg + yawOf(pose.head.q);
  const [fx, fz] = facing(yaw);
  const [rx, rz] = turned(1, 0, yaw);
  const dx = (p[0] - state.walker.feet[0]) / away;
  const dz = (p[1] - state.walker.feet[2]) / away;
  return { forward: (dx * fx + dz * fz) * part, right: (dx * rx + dz * rz) * part, run };
}
