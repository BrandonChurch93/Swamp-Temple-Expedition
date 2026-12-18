// The causeway for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, and the thick vines that close the way until they are cut
// (src/walk/WALK.md, area 3). It imports no drawing.
import type { BoxShape, Ground, GroundKind, System, Vec3, World } from '../../walk/contract.ts';
import { bottomOf, inside, topOf } from '../../walk/geometry.ts';
import { ringKeepTicks } from '../../walk/marks.ts';
import { slide, slideTicks } from '../../walk/slide.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { areaOf, buildOf, groundOf, partOf, roleOf, shapeOf, solidOf, type UnitBuild } from '../area.ts';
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
  snakeHit?: { bornTick: number; at: Vec3 };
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

function withoutSnake(slot: CausewaySlot): CausewaySlot {
  if (slot.snakeBorn === undefined) return slot;
  const { snakeBorn, ...rest } = slot;
  return rest;
}

function keepNose(slot: CausewaySlot, tick: number, world: World, reset = false): CausewaySlot {
  const { snakeHit } = slot;
  if (!snakeHit || (tick - snakeHit.bornTick <= ringKeepTicks(world) && (!reset || tick !== snakeHit.bornTick))) return slot;
  const { snakeHit: expired, ...rest } = slot;
  return rest;
}

/** Keep the paving and all its joins whole. The two stones already in solids also stop the feet. */
function paving(sources: WalkSources): Ground {
  const ground = named(groundOf(sources, UNIT), () => STUFF);
  const area = areaOf(sources, UNIT);
  function box(name: string, kind: 'wall' | 'floor' | 'platform' | 'step'): BoxShape {
    const role = kind === 'wall' ? 'solids' : 'floors';
    const rows = area.solids.filter((s) => s.name === name);
    const raw = rows[0];
    const parts = ground[role].filter((p) => p.id === partOf(UNIT, name));
    const shape = parts[0]?.shape;
    if (rows.length !== 1 || raw.kind !== kind || roleOf(sources, UNIT, kind) !== role || raw.moves !== false ||
        raw.shape !== 'box' || raw.turn_y_deg !== 0 || !Array.isArray(raw.centre) || !Array.isArray(raw.size) ||
        parts.length !== 1 || shape?.kind !== 'box' || !shape.centre.every(Number.isFinite) ||
        !shape.size.every((m) => Number.isFinite(m) && m > 0)) {
      throw new Error(`The causeway needs one still upright box for "${name}".`);
    }
    return shape;
  }
  const deck = box('Causeway deck (paved way)', 'floor');
  const left = box('Kerb, left', 'wall'), right = box('Kerb, right', 'wall');
  const edge = (s: BoxShape, sign: number) => s.centre[0] + sign * s.size[0] / 2;
  const margin = (s: BoxShape, sign: number) =>
    edge(s, sign) === edge(deck, sign) && s.centre[2] === deck.centre[2] && s.size[2] === deck.size[2] &&
    bottomOf(s) === topOf(deck) && topOf(s) > topOf(deck) && s.size[1] <= sources.config.walk.build.stepRiseM;
  if (deck.size[2] <= deck.size[0] || !margin(left, -1) || !margin(right, 1) ||
      edge(left, 1) >= deck.centre[0] || edge(right, -1) <= deck.centre[0]) {
    throw new Error('The causeway needs low kerbs flush along opposite margins of the paving with room between.');
  }
  const tread = box('Flight step 1', 'step');
  const end = deck.centre[2] + deck.size[2] / 2;
  const drop = topOf(deck) - topOf(tread);
  const radius = sources.config.walk.bodyWidthM / 2;
  if (tread.centre[0] !== deck.centre[0] || Math.abs(tread.centre[2] - tread.size[2] / 2 - end) > 1e-9 ||
      drop <= 0 || drop > sources.config.walk.build.stepRiseM || tread.size[2] <= radius) {
    throw new Error('The top step must meet the end of the paving and leave room to pass the kerbs.');
  }
  function outside(stone: BoxShape, side: string, sign: number) {
    const wing = box(`Head platform, ${side} wing`, 'platform');
    if (topOf(wing) !== topOf(deck) || Math.abs(edge(wing, -sign) - edge(stone, sign)) > 1e-9 ||
        wing.centre[2] + wing.size[2] / 2 !== end || wing.size[2] >= stone.size[2] ||
        sign * (edge(tread, sign) - edge(stone, sign)) <= radius) {
      throw new Error(`The ${side} wing must meet the outside of its kerb and the top step.`);
    }
    return { stone, wing, tread };
  }
  return { ...ground, soleObstacles: [left, right], wingReturns: [outside(left, 'left', -1), outside(right, 'right', 1)] };
}

export const system: System<CausewaySlot> = {
  name: UNIT,
  ground: paving,
  make: (at) => ({ vines: makeCut(at, UNIT) }),
  step: (slot, tick) => {
    // The going of the feet is already in the table. Read it before a cut can advance the table again.
    const up = tick.before.walker.table.at === 'causeway.flight' && tick.table().at === 'causeway.vines';
    const born = slot.snakeBorn ?? (up ? tick.tick : undefined);
    const vines = stepCut(slot.vines, tick, UNIT);
    const kept = keepNose(slot, tick.tick, tick.world);
    const next = vines === kept.vines ? kept : { ...kept, vines };
    if (born === undefined) return next;
    const at = tick.table().at;
    if ((at !== 'causeway.vines' && at !== 'causeway.open') || tick.tick - born > slideTicks(tick.world.sources.config)) {
      return withoutSnake(next);
    }
    // C08 is the nose itself at the surface, not the later passage of the tail.
    if (born > 0 && tick.tick > born && !next.snakeHit) {
      const { sources } = tick.world;
      const nose = snakeAt(sources, tick.tick - born)?.[0];
      const sheet = shapeOf(solidOf(areaOf(sources, UNIT), 'Swamp water, causeway left'));
      if (nose && nose[1] === topOf(sheet) && inside(sheet, nose[0], nose[2])) {
        return { ...next, snakeBorn: born, snakeHit: { bornTick: tick.tick, at: [...nose] } };
      }
    }
    return next.snakeBorn === born ? next : { ...next, snakeBorn: born };
  },
  putBack: (slot, back) => withoutSnake(keepNose(slot, back.tick, back.world, true)),
  moving: (slot, _tick, world) => ({ shapes: movingCut(slot.vines, world, UNIT), waters: [], floors: [] }),
};

export const reach: ReachOf<CausewaySlot> = (slot, world) => reachCut(slot.vines, world, UNIT);
