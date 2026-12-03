// The boardwalk for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, the bed a fall off the broken end ends on, and the vine curtain that is cut
// (src/walk/WALK.md, area 2). It imports no drawing.
import type { System } from '../../walk/contract.ts';
import { groundOf } from '../area.ts';
import { makeCut, movingCut, reachCut, stepCut, type CutSlot } from '../cut.ts';
import type { ReachOf } from '../reach.ts';

export const UNIT = 'boardwalk';

export interface BoardwalkSlot {
  /** The vine curtain across the boardwalk. */
  curtain: CutSlot;
}

export const system: System<BoardwalkSlot> = {
  name: UNIT,
  ground: (sources) => groundOf(sources, UNIT),
  make: (at) => ({ curtain: makeCut(at, UNIT) }),
  step: (slot, tick) => {
    const curtain = stepCut(slot.curtain, tick, UNIT);
    return curtain === slot.curtain ? slot : { curtain };
  },
  moving: (slot, _tick, world) => ({ shapes: movingCut(slot.curtain, world, UNIT), waters: [], floors: [] }),
};

export const reach: ReachOf<BoardwalkSlot> = (slot, world) => reachCut(slot.curtain, world, UNIT);
