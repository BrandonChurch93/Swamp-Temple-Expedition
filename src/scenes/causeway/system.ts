// The causeway for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, and the thick vines that close the way until they are cut
// (src/walk/WALK.md, area 3). It imports no drawing.
import type { GroundKind, System } from '../../walk/contract.ts';
import { groundOf } from '../area.ts';
import { makeCut, movingCut, reachCut, stepCut, type CutSlot } from '../cut.ts';
import { named } from '../named.ts';
import type { ReachOf } from '../reach.ts';

export const UNIT = 'causeway';

/**
 * What the causeway's floors are made of (kit/12-SOUND.md, Footsteps by surface: "Wet stone. Causeway and temple floors."):
 * the wings of the head platform, the paved way and every step of the flight. Where water stands on a step in a skin the walk
 * picks that row itself (src/walk/steps.ts).
 */
export const STUFF: GroundKind = 'stone';

export interface CausewaySlot {
  /** The thick vines that close the way. */
  vines: CutSlot;
}

export const system: System<CausewaySlot> = {
  name: UNIT,
  ground: (sources) => named(groundOf(sources, UNIT), () => STUFF),
  make: (at) => ({ vines: makeCut(at, UNIT) }),
  step: (slot, tick) => {
    const vines = stepCut(slot.vines, tick, UNIT);
    return vines === slot.vines ? slot : { vines };
  },
  moving: (slot, _tick, world) => ({ shapes: movingCut(slot.vines, world, UNIT), waters: [], floors: [] }),
};

export const reach: ReachOf<CausewaySlot> = (slot, world) => reachCut(slot.vines, world, UNIT);
