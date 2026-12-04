// The boardwalk for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, the bed a fall off the broken end ends on, and the vine curtain that is cut
// (src/walk/WALK.md, area 2). It imports no drawing.
import type { GroundKind, System } from '../../walk/contract.ts';
import { groundOf } from '../area.ts';
import { makeCut, movingCut, reachCut, stepCut, type CutSlot } from '../cut.ts';
import { dry, named } from '../named.ts';
import type { ReachOf } from '../reach.ts';

export const UNIT = 'boardwalk';

/** What the boardwalk's floors are made of (kit/12-SOUND.md, Footsteps by surface: "Old planks. Steps on wet boards. Dock and boardwalk."). */
export const STUFF: GroundKind = 'planks';

export interface BoardwalkSlot {
  /** The vine curtain across the boardwalk. */
  curtain: CutSlot;
}

export const system: System<BoardwalkSlot> = {
  name: UNIT,
  // Every floor that lies dry is the deck of old planks. The bed a fall ends on lies under the water and names no kind: there the depth picks the row.
  ground: (sources) => {
    const ground = groundOf(sources, UNIT);
    return named(ground, (floor) => (dry(ground, floor) ? STUFF : undefined));
  },
  make: (at) => ({ curtain: makeCut(at, UNIT) }),
  step: (slot, tick) => {
    const curtain = stepCut(slot.curtain, tick, UNIT);
    return curtain === slot.curtain ? slot : { curtain };
  },
  moving: (slot, _tick, world) => ({ shapes: movingCut(slot.curtain, world, UNIT), waters: [], floors: [] }),
};

export const reach: ReachOf<BoardwalkSlot> = (slot, world) => reachCut(slot.curtain, world, UNIT);
