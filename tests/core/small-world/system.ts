// The small world in the one state: a system of the tests' own, through the contract of src/walk/, so that the
// tests of the engine step the real state with the real tick and no second type of inputs. Its ground is the
// small floor, the bed under the pool, the pillar; its one mechanism is the box, which the main hand takes when
// it closes near it. Every size is the test's own; nothing of it ships.
import type { System, Vec3 } from '../../../src/walk/contract.ts';
import type { WalkSources } from '../../../src/walk/sources.ts';
import { START_PRESET } from '../../../src/capture/presets.ts';
import { SMALL_PATH, type SmallPart } from './small-world.ts';

/** How near the walker must stand to the box for a closing hand to take it: the test's own. */
export const REACH_M = 1.2;
export const BOX: Vec3 = [0.8, 0.2, -3];
/** How many seconds one swing of the log takes: the test's own. */
const SWING_SECONDS = 4;

/** The system of the small world. Taking the box sets off `cue`, a cue of the sound list the test picks. */
export function smallSystem(cue: string): System<SmallPart> {
  return {
    name: 'small',
    ground: () => ({
      floors: [
        { id: 'small.floor', shape: { kind: 'box', centre: [0, -0.15, -4], size: [8, 0.3, 12], turnYDeg: 0 } },
        { id: 'small.bed', shape: { kind: 'box', centre: [0, -1.5, -13], size: [8, 0.2, 6], turnYDeg: 0 } },
      ],
      solids: [{ id: 'small.pillar', shape: { kind: 'round', centre: [2.5, 1.5, -7], radiusM: 0.4, heightM: 3 } }],
      waters: [{ id: 'small.pool', shape: { kind: 'box', centre: [0, -0.9, -13], size: [8, 1, 6], turnYDeg: 0 } }],
      places: [],
    }),
    // Every preset of the small world starts with the box where it lies but the start's own does: any other has it taken.
    make: (at) => ({ swingTicks: Math.round(SWING_SECONDS / at.world.tickSeconds), taken: at.preset !== START_PRESET }),
    step(slot, tick) {
      if (slot.taken || !tick.gripped.main) return slot;
      const feet = tick.walker.feet;
      if (Math.hypot(feet[0] - BOX[0], feet[2] - BOX[2]) > REACH_M) return slot;
      tick.cue(cue, BOX);
      return { ...slot, taken: true };
    },
  };
}

/**
 * The walk's sources with the small path in the place of every path of world/layout.json: the walker of every
 * preset starts where the small world lies. The rest of the layout stays, because the walk's table is made from it.
 */
export function smallSources(real: WalkSources): WalkSources {
  const first = real.layout.areas.findIndex((a) => a.path.length > 0);
  return { ...real, layout: { ...real.layout, areas: real.layout.areas.map((a, i) => ({ ...a, path: i === first ? SMALL_PATH.map((p) => ({ p: [...p] })) : [] })) } };
}
