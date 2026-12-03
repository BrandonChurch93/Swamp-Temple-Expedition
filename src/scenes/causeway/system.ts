// The causeway for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, and the thick vines that close the way until they are cut
// (src/walk/WALK.md, area 3). It imports no drawing.
import type { System } from '../../walk/contract.ts';
import { groundOf } from '../area.ts';
import { makeCut, movingCut, reachCut, stepCut, type CutSlot } from '../cut.ts';
import type { ReachOf } from '../reach.ts';

export const UNIT = 'causeway';

export interface CausewaySlot {
  /** The thick vines that close the way. */
  vines: CutSlot;
}

export const system: System<CausewaySlot> = {
  name: UNIT,
  ground: (sources) => groundOf(sources, UNIT),
  make: (at) => ({ vines: makeCut(at, UNIT) }),
  step: (slot, tick) => {
    const vines = stepCut(slot.vines, tick, UNIT);
    return vines === slot.vines ? slot : { vines };
  },
  moving: (slot, _tick, world) => ({ shapes: movingCut(slot.vines, world, UNIT), waters: [], floors: [] }),
};

export const reach: ReachOf<CausewaySlot> = (slot, world) => reachCut(slot.vines, world, UNIT);
