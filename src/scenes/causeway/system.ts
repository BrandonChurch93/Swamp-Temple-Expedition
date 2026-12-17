// The causeway for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, and the thick vines that close the way until they are cut
// (src/walk/WALK.md, area 3). It imports no drawing.
import type { GroundKind, System, Vec3 } from '../../walk/contract.ts';
import { topOf } from '../../walk/geometry.ts';
import { slide, slideTicks } from '../../walk/slide.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { areaOf, buildOf, groundOf, shapeOf, solidOf, type UnitBuild } from '../area.ts';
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
  /** Tick of the walk up from the flight, only until the tail has gone under. */
  snakeBorn?: number;
}

/** The resting snake at age zero, then the same line of points from nose to tail. */
export function snakeAt(sources: WalkSources, age = 0): Vec3[] | undefined {
  const area = areaOf(sources, UNIT);
  const { sampleHead } = buildOf<UnitBuild & { sampleHead: { solid: string } }>(sources, UNIT);
  const head = shapeOf(solidOf(area, sampleHead.solid));
  const plinth = shapeOf(solidOf(area, 'Plinth of the near left head'));
  const water = shapeOf(solidOf(area, 'Swamp water, causeway left'));
  if (head.kind !== 'box' || plinth.kind !== 'box' || plinth.size[0] <= head.size[0]) {
    throw new Error('The near left head needs its wider plinth.');
  }
  return slide(sources.config, head, plinth, topOf(water), age);
}

const withoutSnake = (slot: CausewaySlot): CausewaySlot => slot.snakeBorn === undefined ? slot : { vines: slot.vines };

export const system: System<CausewaySlot> = {
  name: UNIT,
  ground: (sources) => named(groundOf(sources, UNIT), () => STUFF),
  make: (at) => ({ vines: makeCut(at, UNIT) }),
  step: (slot, tick) => {
    // The going of the feet is already in the table. Read it before a cut can advance the table again.
    const up = tick.before.walker.table.at === 'causeway.flight' && tick.table().at === 'causeway.vines';
    const born = slot.snakeBorn ?? (up ? tick.tick : undefined);
    const vines = stepCut(slot.vines, tick, UNIT);
    const next = vines === slot.vines ? slot : { vines };
    if (born === undefined) return next;
    const at = tick.table().at;
    if ((at !== 'causeway.vines' && at !== 'causeway.open') || tick.tick - born > slideTicks(tick.world.sources.config)) {
      return withoutSnake(next);
    }
    return next === slot && slot.snakeBorn === born ? slot : { vines, snakeBorn: born };
  },
  putBack: withoutSnake,
  moving: (slot, _tick, world) => ({ shapes: movingCut(slot.vines, world, UNIT), waters: [], floors: [] }),
};

export const reach: ReachOf<CausewaySlot> = (slot, world) => reachCut(slot.vines, world, UNIT);
