// The first whole take (kit/08-BUILD-ORDER.md, Phase 2, step 6): the unhurried play of the route from the first
// area to the end. The route is the outline of the walk's table, area by area, with the side way the table marks
// as optional; each act is played by the head, the feet and the hands, and counts only when the walk's own state
// says it is done. Where the performer cannot yet play an act, the take ends there and says so: nothing is skipped.
import type { HandName, Shape, Vec3 } from '../walk/contract.ts';
import { floorAt, movingOf, slotOf } from '../walk/state.ts';
import { bottomOf, facing, gapTo, headingOf, inside, topOf, turned, turnedBy } from '../walk/geometry.ts';
import { actsFrom, HAND_VERBS, startWalk, step } from '../walk/step.ts';
import type { ActRow, Input, Walker } from '../walk/types.ts';
import { logRunOf, logShape, swingAt } from '../walk/logline.ts';
import { allSetBacks } from '../walk/table.ts';
import { changeTicks } from '../walk/timing.ts';
import { reachAt, type Reach as SceneReach } from '../scenes/reach.ts';
import { discRows, gapPoint, UNIT as GATE, type GateBuild } from '../scenes/gate/system.ts';
import { UNIT as LOGRUN, type LogRunSlot } from '../scenes/logrun/system.ts';
import { UNIT as ROOTS, type RootsSlot } from '../scenes/roots/system.ts';
import { boarding } from '../scenes/escape/system.ts';
import { sinkingOf } from '../scenes/escape/sinking.ts';
import { buildOf as unitBuild } from '../scenes/area.ts';
import { bodyShapes, spiderShapes } from '../creatures/reach.ts';
import { alligatorNumbers, noseOf, piecesOf, shows, type Animal, type AlligatorNumbers } from '../creatures/alligator/rig.ts';
import { handsRead } from '../creatures/hands.ts';
import { SPIDER, spiderNumbers, spiderPose, standing, type SpiderAction, type SpiderSlot } from '../creatures/spider/rig.ts';
import { glide, toward as easedTo, wrap } from './motion.ts';
import { HANDS, buildOf as handsBuild } from '../hands/numbers.ts';
import { onBody } from '../hands/places.ts';
import { folioAt, type HandsSlot } from '../hands/slot.ts';
import { apart, clearOf, DUCK_SETTLE_TIMES, HAND_NAMES, plus, type Performer, type WalkAsk } from './performer.ts';
import { buildOf } from './numbers.ts';
import type { PassRow } from './numbers.ts';
import { STRIKE, carvedHeads, picturedStandM, spiderEyes, strikeInFrame, viewOf } from './view.ts';
import { gripOf, handFor, landingClip, lookAround, lookAt, Missed, takeThing, thingAside } from './route.ts';
import { meet } from './stay.ts';

/** What became of the whole take: how many acts of the route were played, and, where it ended early, at which act and why. */
/** A stop of the way in as the take held it: its point, the seconds the layout gives it, and the seconds he held of it by his own count. */
export interface StopHeld { at: Vec3; seconds: number; heldSeconds: number }

/**
 * How far the whole take came. `acts` counts the acts of the outline it came past; `passedOver` names those of them
 * it did not play; `stops` has each stop of the way in with what he held of it.
 */
export interface Told { acts: number; of: number; endedIn: string; stoppedAt: string | null; why: string | null; passedOver: string[]; stops: StopHeld[] }

/** How near a point of the way his feet count as standing by it: a reach and a stand-off from it, with the body's width. */
export const stopNearM = (world: Pick<Performer['world'], 'sources'>, n: { armReachM: number; standOffM: number }): number => n.armReachM + n.standOffM + world.sources.config.walk.bodyWidthM;

const handsOf = (p: Performer): HandsSlot => slotOf<HandsSlot>(p.state, HANDS);
const nameOf = (a: Input): string => `${a.verb}${a.thing === undefined ? '' : ` ${a.thing}`}`;

/** The route as the table has it: the outline of each area in order, its optional side way included (the table marks those acts in `optional`). */
export function routeActs(p: Performer): Input[] {
  return p.world.table.areas.flatMap((a) => a.outline);
}

/**
 * The points of the way through the world, area by area, as world/layout.json has them. On the way out the logs
 * hang dead on the axis and the round door stands at its last gap: there the way goes along the wall on the gap's
 * side, the logged line of the way in turned round, and through the middle of the gap.
 */
function wayPoints(p: Performer): { points: Vec3[]; gap: Vec3[]; stops: number[]; sights: (Vec3 | null)[]; firsts: (Vec3 | null)[]; firstEyes: (number | null)[]; aheads: (Vec3 | null)[]; aheadFroms: (Vec3 | null)[]; owns: boolean[]; lates: boolean[]; views: (View | null)[]; passes: (Pass | null)[] } {
  const sources = p.world.sources;
  const out: Vec3[] = [];
  // Beside each point of the way, the seconds the layout has the walker stop at it (`stop_s`), 0 where it has none.
  const stops: number[] = [];
  // And what the words of its stop have him look at there, null where they name nothing that stands in the layout.
  const sights: (Vec3 | null)[] = [];
  const firsts: (Vec3 | null)[] = [];
  // And the height the camera of that picture stood at (`firstEyeOf`), null where the stop has no such first look.
  const firstEyes: (number | null)[] = [];
  // And where the picture of the next area looks, at the stop of this area it was taken nearest to (`aheadSightOf`), or where the area's own picture looks, at the stop it was taken nearest to (`ownSightOf`); null else.
  const aheads: (Vec3 | null)[] = [];
  // And the place that picture was taken from (`aheadFromOf`), null where `aheads` is.
  const aheadFroms: (Vec3 | null)[] = [];
  // Whether the look of `aheads` is where the area's OWN picture looks (`ownSightOf`): made when he goes on from the stop (`standOut`).
  const owns: boolean[] = [];
  // Whether the look of `aheads` is where the picture of the next place looks from over a place his eyes do not come up to (`overSightOf`): made last at the stop, before he goes on.
  const lates: boolean[] = [];
  // And where the picture of its area looks from it, null where the picture was not taken from it (`viewFrom`).
  const views: (View | null)[] = [];
  // And where the way from it to the next point passes the place the picture of its area was taken from (`passOf`), null else.
  const passes: (Pass | null)[] = [];
  const through: Vec3[] = [];
  const areas = p.world.table.areas;
  areas.forEach((area, k) => {
    const found = sources.layout.areas.find((a) => a.unit === area.unit);
    const path: Vec3[] = (found?.path ?? []).map((point) => [point.p[0], point.p[1], point.p[2]]);
    if (k < areas.length - 1) { out.push(...path); stops.push(...(found?.path ?? []).map((point) => (point as { stop_s?: number }).stop_s ?? 0)); sights.push(...(found?.path ?? []).map((point) => sightOf(found, point))); firsts.push(...(found?.path ?? []).map((point) => firstSightOf(found, point))); firstEyes.push(...(found?.path ?? []).map((point) => firstEyeOf(found, point))); { const after = areas[k + 1] === undefined ? undefined : sources.layout.areas.find((a) => a.unit === areas[k + 1].unit); aheads.push(...(found?.path ?? []).map((point) => aheadSightOf(found, after, point) ?? overSightOf(p, found, after, point) ?? ownSightOf(p, found, point))); lates.push(...(found?.path ?? []).map((point) => aheadSightOf(found, after, point) === null && overSightOf(p, found, after, point) !== null)); aheadFroms.push(...(found?.path ?? []).map((point) => aheadFromOf(found, after, point))); owns.push(...(found?.path ?? []).map((point) => aheadSightOf(found, after, point) === null && overSightOf(p, found, after, point) === null && ownSightOf(p, found, point) !== null)); } views.push(...(found?.path ?? []).map((point) => viewFrom(found, point, area.unit, p.n.passWithinM))); passes.push(...(found?.path ?? []).map((point) => passOf(p, found, point) ?? comeDownOf(p, found, point))); return; }
    const run = logRunOf(sources);
    const gap = gapPoint(sources, 0);
    const side = Math.sign(gap[0]) || 1;
    const nearEnd = Math.max(...run.logs.map((l) => l.centre[2] + (l.length ?? 0) / 2));
    const reach = sources.config.walk.bodyWidthM * 2;
    for (let i = 0; i < path.length; i += 1) {
      const at = path[i];
      // A point of the way at the door gives way to the line through the gap.
      if (Math.abs(at[2] - gap[2]) <= reach * 1.5 && i > 0) continue;
      out.push(at);
      const next = path[i + 1];
      if (next && at[2] < run.farSideZ && next[2] > nearEnd) {
        for (const [x, z] of [...run.line].reverse()) out.push([side * Math.abs(x), at[1], z]);
        for (const by of [reach, 0, -reach]) { const at = gapPoint(sources, by); through.push(at); out.push(at); }
      }
    }
  });
  // The way out is a flight from the rising water: its seconds are those of the run, the squeeze and the boat, and he stands none out.
  while (stops.length < out.length) stops.push(0);
  while (sights.length < out.length) sights.push(null);
  while (firsts.length < out.length) firsts.push(null);
  while (firstEyes.length < out.length) firstEyes.push(null);
  while (aheads.length < out.length) aheads.push(null);
  while (aheadFroms.length < out.length) aheadFroms.push(null);
  while (owns.length < out.length) owns.push(false);
  while (lates.length < out.length) lates.push(false);
  while (views.length < out.length) views.push(null);
  while (passes.length < out.length) passes.push(null);
  return { points: out, gap: through, stops, sights, firsts, firstEyes, aheads, aheadFroms, owns, lates, views, passes };
}

/**
 * What the words of a stop have him look at (the lead's ruling of Dec 3, 2026, 3:50 PM MT: at the stop whose words
 * are "Look up at the tree" he looks at the tree by name). Where the words of the stop name the kind of the solid
 * that stands highest in the stop's own area, it is the top of that solid as world/layout.json has it; null else.
 */
function sightOf(area: unknown, point: unknown): Vec3 | null {
  const words = ((point as { stop_s?: number; note?: string }).stop_s ?? 0) > 0 ? ((point as { note?: string }).note ?? '').toLowerCase().split(/[^a-z]+/) : [];
  const solids = ((area as { solids?: { kind?: string; centre: number[]; size: number[] }[] } | undefined)?.solids ?? []).filter((s) => Array.isArray(s.centre) && Array.isArray(s.size));
  if (words.length === 0 || solids.length === 0) return null;
  const top = (s: { centre: number[]; size: number[] }): number => s.centre[1] + s.size[1] / 2;
  const highest = solids.reduce((a, b) => (top(b) > top(a) ? b : a));
  return highest.kind !== undefined && words.includes(highest.kind.toLowerCase()) ? [highest.centre[0], top(highest), highest.centre[2]] : null;
}

/**
 * What he looks at first at such a stop, before his head goes up (the lead's note n2610 of Dec 4, 2026, 6:51 PM MT,
 * point 1: "First his look at the foot of the tree and the idol, as S12 frames it, held long enough to be read;
 * then up at the crown"). Where the words of a stop send his look up (`sightOf`) and world/layout.json has a
 * picture's camera for the stop's own area (`cameras`), it is where that picture looks at what the words name: the
 * point of the camera's line of sight (from `p` through `look_at`) that lies as far from the camera, over the
 * ground, as the named solid stands. Null else.
 */
function firstSightOf(area: unknown, point: unknown): Vec3 | null {
  const top = sightOf(area, point);
  const camera = ((area as { cameras?: { p?: number[]; look_at?: number[] }[] } | undefined)?.cameras ?? []).find((c) => Array.isArray(c.p) && c.p.length === 3 && Array.isArray(c.look_at) && c.look_at.length === 3);
  if (top === null || camera === undefined) return null;
  const [from, to] = [camera.p as number[], camera.look_at as number[]];
  const flat = Math.hypot(to[0] - from[0], to[2] - from[2]);
  if (!(flat > 0)) return null;
  const k = Math.hypot(top[0] - from[0], top[2] - from[2]) / flat;
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
}

/**
 * The height the camera of the picture stood at whose look is his first at such a stop (`firstSightOf`), from
 * world/layout.json (`cameras`, `p`); null where the stop has no such look. Where his way to the stop climbs past
 * that height he makes the picture's look there, his eyes where the camera's stood, and not from the stop, where
 * they stand higher and nearer (the lead's note n3030 of Dec 5, 2026, 11:45 AM MT, point 4: "name the three that
 * stand farthest from the picture's camera, and mend the worst first").
 */
function firstEyeOf(area: unknown, point: unknown): number | null {
  if (firstSightOf(area, point) === null) return null;
  const camera = ((area as { cameras?: { p?: number[]; look_at?: number[] }[] } | undefined)?.cameras ?? []).find((c) => Array.isArray(c.p) && c.p.length === 3 && Array.isArray(c.look_at) && c.look_at.length === 3);
  return camera?.p?.[1] ?? null;
}

/**
 * Where the picture of the NEXT area of the way was taken from inside this area (world/layout.json: the first camera
 * of the next area stands within this area's bounds, seen from above), the stop of this area's way that lies nearest
 * that camera has a look of its own: what that camera looks at (`look_at`). The lead's note n3040 of Dec 5, 2026,
 * 1:16 PM MT: "Ask 1 (a look up the flight before he bends for the disc, 4 s): yes": the picture of the causeway
 * steps was taken over the crossing's water, beside the stop at which he finds the disc, and no point of his way
 * comes nearer to it. Null else.
 */
function aheadSightOf(area: unknown, next: unknown, point: unknown): Vec3 | null {
  const here = area as { bounds?: { min?: number[]; max?: number[] }; path?: { p: number[]; stop_s?: number }[] } | undefined;
  const camera = ((next as { cameras?: { p?: number[]; look_at?: number[] }[] } | undefined)?.cameras ?? []).find((c) => Array.isArray(c.p) && c.p.length === 3 && Array.isArray(c.look_at) && c.look_at.length === 3);
  const [min, max] = [here?.bounds?.min, here?.bounds?.max];
  if (here === undefined || camera === undefined || !Array.isArray(min) || !Array.isArray(max)) return null;
  const [from, to] = [camera.p as number[], camera.look_at as number[]];
  if (from[0] < min[0] || from[0] > max[0] || from[2] < min[2] || from[2] > max[2]) return null;
  const stops = (here.path ?? []).filter((other) => (other.stop_s ?? 0) > 0);
  if (stops.length === 0) return null;
  const far = (other: { p: number[] }): number => Math.hypot(other.p[0] - from[0], other.p[2] - from[2]);
  const nearest = stops.reduce((a, b) => (far(b) < far(a) ? b : a));
  return nearest === point ? [to[0], to[1], to[2]] : null;
}

/** The place the picture of the next area was taken from, at the stop that has its look (`aheadSightOf`): the first camera of the next area (world/layout.json, `cameras`). Null where the stop has no such look. */
function aheadFromOf(area: unknown, next: unknown, point: unknown): Vec3 | null {
  if (aheadSightOf(area, next, point) === null) return null;
  const camera = ((next as { cameras?: { p?: number[]; look_at?: number[] }[] } | undefined)?.cameras ?? []).find((c) => Array.isArray(c.p) && c.p.length === 3 && Array.isArray(c.look_at) && c.look_at.length === 3);
  const from = camera?.p;
  return from === undefined ? null : [from[0], from[1], from[2]];
}

/**
 * Where the picture of the NEXT area of the way was taken inside that area, over a place his eyes do not come up
 * to (world/layout.json: the first camera of the next area stands within that area's own bounds, seen from above,
 * and higher than his standing eyes, walk.eyeHeightM, are at the nearest place of that area's own way: he wades
 * under it), the last stop of this area's way has that picture's look where it stands behind that camera on its
 * line of sight, no further from the line over the ground than a step (walk.stepLengthM), and his standing eyes
 * are there less than half as far from the camera's height as they are on the next area's way. What he looks at
 * is what the camera looks at (`look_at`), moved as far as his standing eyes at the stop lie from the camera: the
 * camera's own line of sight, laid through his eyes. He makes it last at the stop, the stop's seconds stood out,
 * before he goes on (`standOut`): the picture of the crossing was taken 2.4 m over the water he wades through, and
 * from the broken end of the boardwalk, before he climbs down, his eyes stand 0.2 m under that camera and 3.6 m
 * behind it (quality first, the lead's notes n3040 of Dec 5, 2026, point 3, and n3045, point 1: "take the worst
 * fault you can see in your part beside its approved picture, mend it"). Null else.
 */
function overSightOf(p: Performer, area: unknown, next: unknown, point: unknown): Vec3 | null {
  const here = area as { path?: { p: number[]; stop_s?: number }[] } | undefined;
  const there = next as { bounds?: { min?: number[]; max?: number[] }; cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[] }[] } | undefined;
  const camera = (there?.cameras ?? []).find((c) => Array.isArray(c.p) && c.p.length === 3 && Array.isArray(c.look_at) && c.look_at.length === 3);
  const [min, max] = [there?.bounds?.min, there?.bounds?.max];
  if (here === undefined || there === undefined || camera === undefined || !Array.isArray(min) || !Array.isArray(max)) return null;
  const [from, to] = [camera.p as number[], camera.look_at as number[]];
  if (from[0] < min[0] || from[0] > max[0] || from[2] < min[2] || from[2] > max[2]) return null;
  const stops = (here.path ?? []).filter((other) => (other.stop_s ?? 0) > 0);
  if (stops.length === 0 || stops[stops.length - 1] !== point) return null;
  // The nearest place of the next area's own way to the camera, over the ground, and its height.
  const way = there.path ?? [];
  let near: { far: number; y: number } | null = null;
  for (let k = 0; k + 1 < way.length; k += 1) {
    const [a, b] = [way[k].p, way[k + 1].p];
    const long = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
    if (!(long > 0)) continue;
    const t = Math.min(1, Math.max(0, ((from[0] - a[0]) * (b[0] - a[0]) + (from[2] - a[2]) * (b[2] - a[2])) / long));
    const far = Math.hypot(a[0] + (b[0] - a[0]) * t - from[0], a[2] + (b[2] - a[2]) * t - from[2]);
    if (near === null || far < near.far) near = { far, y: a[1] + (b[1] - a[1]) * t };
  }
  const walk = p.world.sources.config.walk;
  if (near === null || !(from[1] > near.y + walk.eyeHeightM)) return null;
  const stop = (point as { p: number[] }).p;
  const eyes = stop[1] + walk.eyeHeightM;
  if (!(Math.abs(eyes - from[1]) < (from[1] - near.y - walk.eyeHeightM) / 2)) return null;
  const flat = Math.hypot(to[0] - from[0], to[2] - from[2]);
  if (!(flat > 0)) return null;
  const [ux, uz] = [(to[0] - from[0]) / flat, (to[2] - from[2]) / flat];
  const behind = (from[0] - stop[0]) * ux + (from[2] - stop[2]) * uz;
  const aside = Math.abs((from[0] - stop[0]) * -uz + (from[2] - stop[2]) * ux);
  if (!(behind > 0) || aside > walk.stepLengthM) return null;
  return [to[0] + stop[0] - from[0], to[1] + eyes - from[1], to[2] + stop[2] - from[2]];
}

/**
 * Where the picture of an area was taken inside the area itself and looks flat or up (world/layout.json: the
 * area's first camera stands within the area's own bounds, seen from above, and its `look_at` lies no lower than
 * the camera), the stop of the area's own way that lies nearest that camera has the picture's look too, made as
 * the look where the picture of a next place looks is made (`lookAhead`), his hands low: as he goes on from that
 * stop, the work of his hands there done and the way open (`standOut`), he comes to stand on it and looks. No look from a picture's place serves such a picture (`viewFrom` takes a
 * camera that looks down, at the floor), and at his look on the way the floor fills his frame where the picture
 * has the vault (quality first, the lead's notes n3040 of Dec 5, 2026, point 3, and n3045, point 1: "take the
 * worst fault you can see in your part beside its approved picture, mend it"). What he looks at is where that
 * camera's line of sight ends in its own area: the last point of the line, read at every width of his body from
 * the camera on, that is clear of every solid of the still world by half a width and lies within the area's
 * bounds; his eyes stand higher than the camera's, so the middle of his frame lies on the middle of the picture
 * there. The look is owed only where his look on the way does not hold that end in the middle half of his frame's
 * height as he stands on the stop. Null else.
 */
/**
 * Where a picture's line of sight ends in its own area (`ownSightOf`, `backShotsOf`): the last point of the line
 * from the camera through its `look_at`, read at every width of his body from the camera on, that is clear of every
 * solid of the still world by half a width and lies within the area's bounds. Null where not even the first does.
 */
function lineEndIn(world: Performer['world'], min: readonly number[], max: readonly number[], from: readonly number[], to: readonly number[]): Vec3 | null {
  const span = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  if (!(span > 0)) return null;
  const by = world.sources.config.walk.bodyWidthM;
  let end: Vec3 | null = null;
  for (let d = by; ; d += by) {
    const q: Vec3 = [from[0] + ((to[0] - from[0]) * d) / span, from[1] + ((to[1] - from[1]) * d) / span, from[2] + ((to[2] - from[2]) * d) / span];
    if (q.some((x, k) => x < min[k] || x > max[k]) || world.ground.solids.some((solid) => clearOf(solid.shape, q) < by / 2)) break;
    end = q;
  }
  return end;
}
function ownSightOf(p: Performer, area: unknown, point: unknown): Vec3 | null {
  const here = area as { bounds?: { min?: number[]; max?: number[] }; cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[]; stop_s?: number }[] } | undefined;
  const camera = (here?.cameras ?? []).find((c) => Array.isArray(c.p) && c.p.length === 3 && Array.isArray(c.look_at) && c.look_at.length === 3);
  const [min, max] = [here?.bounds?.min, here?.bounds?.max];
  if (here === undefined || camera === undefined || !Array.isArray(min) || !Array.isArray(max)) return null;
  const [from, to] = [camera.p as number[], camera.look_at as number[]];
  if (from[0] < min[0] || from[0] > max[0] || from[2] < min[2] || from[2] > max[2] || to[1] < from[1]) return null;
  const stops = (here.path ?? []).filter((other) => (other.stop_s ?? 0) > 0);
  if (stops.length === 0) return null;
  const far = (other: { p: number[] }): number => Math.hypot(other.p[0] - from[0], other.p[2] - from[2]);
  if (stops.reduce((a, b) => (far(b) < far(a) ? b : a)) !== point) return null;
  const end = lineEndIn(p.world, min, max, from, to);
  if (end === null) return null;
  // Owed where his look on the way does not hold it: as he stands on the stop, his head toward that end and
  // performer.build.walkLookDownDeg under the flat, the end lies outside the middle half of his frame's height.
  const stop = (point as { p: number[] }).p;
  const up = Math.atan2(end[1] - (stop[1] + p.world.sources.config.walk.eyeHeightM), Math.hypot(end[0] - stop[0], end[2] - stop[2]));
  if (Math.abs(Math.tan(up + (p.n.walkLookDownDeg * Math.PI) / 180)) <= viewOf(p.world).halfHigh / 2) return null;
  return end;
}

/** A look from the place a picture was taken from: what he looks at there, and the unit of the area it stands in. */
interface View { to: Vec3; unit: string; eyeY: number }

/**
 * Where the picture of an area was taken from a point of the area's own way (the lead's note n2650 of Dec 4, 2026,
 * 8:52 PM MT, point 2: "At the top of the steps he stops and looks where S11's camera looks: the slab with the
 * journal, the skeleton, the bedroll and the lying lantern in his view, as long as his other first looks. Then he
 * steps in"). It holds for the first point of the way that has no stop of its own and lies within `withinM` over
 * the ground of the camera of the area's picture (world/layout.json, `cameras`), in an area none of whose stops
 * sends his look up (there `firstSightOf` has the picture's look, at the stop itself). What he looks at from it is
 * what the camera looks at: the point where its line of sight, from `p` through `look_at`, meets the floor of the
 * area (`floor_y`). His eyes stand higher than the camera, so the same point lies steeper under them, and the
 * things at his feet stay in his view. Null else.
 */
function viewFrom(area: unknown, point: unknown, unit: string, withinM: number): View | null {
  const found = area as { cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[]; stop_s?: number }[]; floor_y?: number } | undefined;
  const camera = (found?.cameras ?? []).find((c) => Array.isArray(c.p) && c.p.length === 3 && Array.isArray(c.look_at) && c.look_at.length === 3);
  const path = found?.path ?? [];
  if (found === undefined || camera === undefined || typeof found.floor_y !== 'number' || path.some((other) => sightOf(area, other) !== null)) return null;
  const [from, to] = [camera.p as number[], camera.look_at as number[]];
  const first = path.find((other) => !((other.stop_s ?? 0) > 0) && Math.hypot(other.p[0] - from[0], other.p[2] - from[2]) <= withinM);
  if (first === undefined || first !== point || !(from[1] > to[1]) || !(from[1] > found.floor_y)) return null;
  const k = (from[1] - found.floor_y) / (from[1] - to[1]);
  return { to: [from[0] + (to[0] - from[0]) * k, found.floor_y, from[2] + (to[2] - from[2]) * k], unit, eyeY: from[1] };
}

/**
 * The look from where the picture of the place was taken (`viewFrom`), before an act is played in its area: he
 * comes to that point of the way, stops, and looks at what the picture looks at for a longest look
 * (performer.build.lookSeconds) once his head has come to it, as long as his other first looks (`standOut`); once.
 * Then the act is played from there, so the cues of the place keep their order. Not while a creature is after him.
 *
 * Where the camera stands lower than his standing eyes he lowers his head to its height as he comes by the point,
 * and keeps it there until the act of the place bends or raises him (`eyeY`, from the layout's camera; no key):
 * the picture of the side room was taken at 1.25 m over the landing, under a roof that stands 1.5 m over it, and
 * a standing head (walk.eyeHeightM) would stand inside that roof and see nothing of the room.
 */
function viewFirst(p: Performer, r: Route): void {
  if (afterHim(p) !== null || aboard(p) !== null) return;
  const unit = p.state.walker.table.at.split('.')[0];
  const i = r.views.findIndex((view, k) => view !== null && view.unit === unit && !r.looked[k]);
  const view = i < 0 ? null : r.views[i];
  if (view === null) return;
  r.looked[i] = true;
  r.goal = r.points[i];
  r.next = Math.max(r.next, i + 1);
  const cfg = p.world.sources.config as unknown as { engine: { desktopLoweredHeadM: number }; walk: { eyeHeightM: number } };
  const lower = Math.min(Math.max(0, r.points[i][1] + cfg.walk.eyeHeightM - view.eyeY), cfg.walk.eyeHeightM - cfg.engine.desktopLoweredHeadM);
  // With his head lowered his hands stand higher in his view: the hand at his right goes lower with it, as it does
  // while he reads (`lowTick`), so that it does not lie over the things the picture shows; until the act's stay ends.
  // At every look that stands for a picture's view his hands and what they carry rest low (the lead's note n3030
  // of Dec 5, 2026, 11:45 AM MT, point 3: "hands and what they carry rest low; at most a tip shows at the frame's
  // lower edge"): where his head is not lowered the hand goes down for the look alone and comes up as it ends.
  // The rest of this look is the picture's own for every act of the place, the reading too: the whole lowering
  // (performer.build.readCarryLowerM), the carried tool hanging (`hangTo`), no hand drawn nearer. The rest beside the
  // journal is another one and is taken on his walk from here to the reading (`askForBook`, `bookTurn`).
  const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
  if (p.flatTo(r.points[i]) > p.n.passWithinM) {
    p.walk([r.points[i]], { stop: true });
    p.until(() => !p.walking || p.flatTo(r.points[i]) <= byM(p), p.n.comeSeconds);
    p.duckM = Math.max(p.duckM, lower);
    r.roofBase = Math.max(r.roofBase, lower);
    if (right !== undefined) askLow(p, r, right);
    p.until(() => !p.walking, p.n.comeSeconds);
  }
  p.duckM = Math.max(p.duckM, lower);
  r.roofBase = Math.max(r.roofBase, lower);
  if (right !== undefined) askLow(p, r, right);
  halt(p);
  p.gaze = view.to;
  p.wait(lowLeft(p, r) + p.n.aimEaseSeconds + p.n.headSettleSeconds + p.n.lookSeconds[1]);
  p.gaze = null;
  if (!(lower > 0) && r.low !== null && r.low.until === null) r.low.until = p.state.tick;
}

/** Where the way passes the place a picture was taken from: where he stands for its look, what he looks at there, and the height the camera stood at. */
interface Pass { foot: Vec3; to: Vec3; eyeY: number }

/**
 * Where the picture of an area was taken inside the area itself, looks down, and no point of the area's way lies
 * at its camera (`viewFrom` has those), but the way passes it: the camera of the area's picture (world/layout.json,
 * `cameras`) stands within the area's bounds, seen from above; the nearest place of the area's way to it, over the
 * ground, lies between two points of the way, within one step of the camera (walk.stepLengthM), in the stretch that
 * begins at `point`; and the camera stood no higher than his standing eyes are there (walk.eyeHeightM), so his
 * head can come to its height. There he stops as he goes by and looks as that picture looks (`passLook`; quality
 * first, the lead's notes n3040 of Dec 5, 2026, point 3, and n3045, point 1: "take the worst fault you can see in
 * your part beside its approved picture, mend it"): the picture of the broken boardwalk was taken 2 m before the
 * broken end, where the way has no point, and from the stop at the end the planks lie under him and not before him.
 * What he looks at is where the camera's line of sight, laid over the place he stands on, meets the floor of the
 * area (`floor_y`): the same line beside the camera's, so that what stands far off lies where the picture has it.
 * Null else.
 */
function passOf(p: Performer, area: unknown, point: unknown): Pass | null {
  const here = area as { bounds?: { min?: number[]; max?: number[] }; cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[]; stop_s?: number }[]; floor_y?: number } | undefined;
  const camera = (here?.cameras ?? []).find((c) => Array.isArray(c.p) && c.p.length === 3 && Array.isArray(c.look_at) && c.look_at.length === 3);
  const [min, max] = [here?.bounds?.min, here?.bounds?.max];
  if (here === undefined || camera === undefined || !Array.isArray(min) || !Array.isArray(max) || typeof here.floor_y !== 'number') return null;
  const [from, to] = [camera.p as number[], camera.look_at as number[]];
  if (from[0] < min[0] || from[0] > max[0] || from[2] < min[2] || from[2] > max[2] || !(to[1] < from[1]) || !(from[1] > here.floor_y)) return null;
  const path = here.path ?? [];
  if (path.some((other) => Math.hypot(other.p[0] - from[0], other.p[2] - from[2]) <= p.n.passWithinM)) return null;
  // The nearest place of each stretch of the way to the camera, over the ground; the nearest of them all.
  let best: { k: number; t: number; far: number } | null = null;
  for (let k = 0; k + 1 < path.length; k += 1) {
    const [a, b] = [path[k].p, path[k + 1].p];
    const long = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
    if (!(long > 0)) continue;
    const t = Math.min(1, Math.max(0, ((from[0] - a[0]) * (b[0] - a[0]) + (from[2] - a[2]) * (b[2] - a[2])) / long));
    const far = Math.hypot(a[0] + (b[0] - a[0]) * t - from[0], a[2] + (b[2] - a[2]) * t - from[2]);
    if (best === null || far < best.far) best = { k, t, far };
  }
  const walk = p.world.sources.config.walk;
  if (best === null || path[best.k] !== point || !(best.t > 0) || !(best.t < 1) || best.far > walk.stepLengthM) return null;
  const [a, b] = [path[best.k].p, path[best.k + 1].p];
  const foot: Vec3 = [a[0] + (b[0] - a[0]) * best.t, a[1] + (b[1] - a[1]) * best.t, a[2] + (b[2] - a[2]) * best.t];
  if (from[1] > foot[1] + walk.eyeHeightM) return null;
  const k = (from[1] - here.floor_y) / (from[1] - to[1]);
  return { foot, to: [foot[0] + (to[0] - from[0]) * k, here.floor_y, foot[2] + (to[2] - from[2]) * k], eyeY: from[1] };
}

/**
 * Where the picture of an area was taken inside the area itself, looks down, and stands over a place his eyes do
 * not come up to (world/layout.json: the camera of the area's picture stands within the area's bounds, seen from
 * above, and higher than his standing eyes, walk.eyeHeightM, are at the nearest place of the area's way), but his
 * way comes DOWN to it: on the stretch of the way that begins at `point` his standing eyes go from over the
 * camera's height to under it, and the place of that stretch at which they are nearest that height on the ground
 * as it lies (the middle of that tread of a stair) lies behind the camera on its line of sight, no further from
 * the line over the ground than a step (walk.stepLengthM). There he
 * stops as he comes down and looks as that picture looks (`passLook`), the hand at his right low: what the camera
 * looks at (`look_at`), moved as far as his standing eyes there lie from the camera, the camera's own line of sight
 * laid through his eyes. Not in an area one of whose stops sends his look up (there `firstSightOf` has the
 * picture's look). Quality first (the lead's notes n3040 of Dec 5, 2026, point 3, and n3045, point 1: "take the
 * worst fault you can see in your part beside its approved picture, mend it"): the picture of the flooded hall was
 * taken 0.6 m over his eyes where he wades, his one look there held the blade a quarter up the middle of his
 * frame for a second, and on the stair down into the water his eyes pass the camera's height 2 m behind it.
 * Null else.
 */
function comeDownOf(p: Performer, area: unknown, point: unknown): Pass | null {
  const here = area as { bounds?: { min?: number[]; max?: number[] }; cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[]; stop_s?: number }[] } | undefined;
  const camera = (here?.cameras ?? []).find((c) => Array.isArray(c.p) && c.p.length === 3 && Array.isArray(c.look_at) && c.look_at.length === 3);
  const [min, max] = [here?.bounds?.min, here?.bounds?.max];
  if (here === undefined || camera === undefined || !Array.isArray(min) || !Array.isArray(max)) return null;
  const [from, to] = [camera.p as number[], camera.look_at as number[]];
  if (from[0] < min[0] || from[0] > max[0] || from[2] < min[2] || from[2] > max[2] || !(to[1] < from[1])) return null;
  const path = here.path ?? [];
  if (path.some((other) => sightOf(area, other) !== null)) return null;
  const walk = p.world.sources.config.walk;
  // The nearest place of the area's way to the camera, over the ground, and its height.
  let near: { far: number; y: number } | null = null;
  for (let k = 0; k + 1 < path.length; k += 1) {
    const [a, b] = [path[k].p, path[k + 1].p];
    const long = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
    if (!(long > 0)) continue;
    const t = Math.min(1, Math.max(0, ((from[0] - a[0]) * (b[0] - a[0]) + (from[2] - a[2]) * (b[2] - a[2])) / long));
    const far = Math.hypot(a[0] + (b[0] - a[0]) * t - from[0], a[2] + (b[2] - a[2]) * t - from[2]);
    if (near === null || far < near.far) near = { far, y: a[1] + (b[1] - a[1]) * t };
  }
  if (near === null || !(from[1] > near.y + walk.eyeHeightM)) return null;
  const k = path.findIndex((other) => other === point);
  if (k < 0 || k + 1 >= path.length) return null;
  const [a, b] = [path[k].p, path[k + 1].p];
  if (!(a[1] + walk.eyeHeightM > from[1]) || !(from[1] > b[1] + walk.eyeHeightM)) return null;
  // The ground of that stretch as he walks it, a tick's walk apart (walk.walkSpeedMps): the run of it, in one piece,
  // on which his standing eyes are nearest the camera's height (a stair comes down in treads, the way's line does
  // not), and the middle of that run.
  const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const pieces = Math.ceil(long / (walk.walkSpeedMps * p.dt));
  if (!(pieces > 0)) return null;
  const at = (i: number): [number, number] => [a[0] + ((b[0] - a[0]) * i) / pieces, a[2] + ((b[2] - a[2]) * i) / pieces];
  const off = (i: number): number | null => { const y = floorAt(p.world.ground, ...at(i)); return y === null ? null : Math.abs(y + walk.eyeHeightM - from[1]); };
  let best: { i: number; off: number } | null = null;
  for (let i = 0; i <= pieces; i += 1) { const o = off(i); if (o !== null && (best === null || o < best.off)) best = { i, off: o }; }
  if (best === null) return null;
  let last = best.i;
  while (last < pieces && off(last + 1) === best.off) last += 1;
  const [x, z] = at((best.i + last) / 2);
  const y = floorAt(p.world.ground, x, z);
  if (y === null) return null;
  const foot: Vec3 = [x, y, z];
  const flat = Math.hypot(to[0] - from[0], to[2] - from[2]);
  if (!(flat > 0)) return null;
  const [ux, uz] = [(to[0] - from[0]) / flat, (to[2] - from[2]) / flat];
  const behind = (from[0] - foot[0]) * ux + (from[2] - foot[2]) * uz;
  const aside = Math.abs((from[0] - foot[0]) * -uz + (from[2] - foot[2]) * ux);
  if (!(behind > 0) || aside > walk.stepLengthM) return null;
  return { foot, to: [to[0] + foot[0] - from[0], to[1] + foot[1] + walk.eyeHeightM - from[1], to[2] + foot[2] - from[2]], eyeY: from[1] };
}

/**
 * The look as the way passes the place the picture of the area was taken from (`passOf`): as a going takes him
 * along the stretch of the way that passes it, he walks to that place of the way, his head going down to the height the camera stood
 * at (as at a look from a picture's place, `viewFirst`; as far as engine.desktopLoweredHeadM lets a head go) and
 * the hand at his right going low as he comes (the lead's note n3030, point 3), stops, and looks as the picture
 * looks for a longest look (performer.build.lookSeconds) once his head has come to it; then he stands up and goes
 * on. Once. Not while a creature is after him, not aboard, not while both hands carry one thing (the same note,
 * point 1), and not where the place lies behind him. True where the state of the table changed as he came.
 */
function passLook(p: Performer, r: Route, target: number, run: boolean, changed: () => boolean): boolean {
  // The first stretch of the way he is about to walk, from the point he stands by to the one the going ends at, that passes such a place.
  let s = Math.max(0, r.next - 1);
  while (s < target && (r.passes[s] ?? null) === null) s += 1;
  const pass = s < target ? (r.passes[s] ?? null) : null;
  const on = r.points[s + 1];
  if (pass === null || on === undefined || r.passed[s] || afterHim(p) !== null || aboard(p) !== null) return false;
  if (HANDS in p.state.slots && p.world.table.tools.some((tool) => tool.hands > 1 && holders(p, tool.id).length > 0)) return false;
  if ((pass.foot[0] - p.feet[0]) * (on[0] - pass.foot[0]) + (pass.foot[2] - p.feet[2]) * (on[2] - pass.foot[2]) <= 0) return false;
  r.passed[s] = true;
  const cfg = p.world.sources.config as unknown as { engine: { desktopLoweredHeadM: number }; walk: { eyeHeightM: number } };
  const lower = Math.min(Math.max(0, pass.foot[1] + cfg.walk.eyeHeightM - pass.eyeY), cfg.walk.eyeHeightM - cfg.engine.desktopLoweredHeadM);
  const base = r.roofBase;
  const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
  if (right !== undefined) askLow(p, r, right);
  const up = (): void => { r.roofBase = base; p.duckM = Math.max(base, r.roof); if (r.low !== null && r.low.until === null) r.low.until = p.state.tick; };
  p.gaze = null;
  if (p.flatTo(pass.foot) > p.n.passWithinM) {
    p.walk([...r.points.slice(r.next, s + 1), pass.foot], { stop: true, run });
    r.next = Math.max(r.next, s + 1);
    p.until(() => changed() || !p.walking || p.flatTo(pass.foot) <= byM(p), p.n.wayOnSeconds);
    if (!changed()) { p.duckM = Math.max(p.duckM, lower); r.roofBase = Math.max(r.roofBase, lower); p.until(() => changed() || !p.walking, p.n.comeSeconds); }
  }
  if (changed()) { up(); return true; }
  p.duckM = Math.max(p.duckM, lower);
  r.roofBase = Math.max(r.roofBase, lower);
  halt(p);
  p.gaze = pass.to;
  p.wait(lowLeft(p, r) + p.n.aimEaseSeconds + p.n.headSettleSeconds + p.n.lookSeconds[1]);
  p.gaze = null;
  up();
  return changed();
}

/**
 * Whether the hand that is asked down stays down past the end of this act: the outline's next act puts away what
 * that hand holds. The hand then goes from its low rest straight to where the thing rides (`play`, the act of
 * putting away, lets it go as the hand sets out), not up between the two. Before, the look at the thing let the
 * hand go as it ended, and the hand came up to its rest while the lantern went back to his belt: at the idol, the
 * roots cut, the whole blade stood from the lower right of his view to its middle, its tip beside the idol, for a
 * second before it was put away (MEASURED Dec 8, 2026, 7:06 AM MT: ticks 33,905 to 33,980; SEEN at tick 33,940).
 * Not a hand that is down for a creature or under the water: those have their own ends.
 */
function goesAwayNext(c: Ctx): boolean {
  const low = c.r.low;
  const next = (c.ahead ?? [])[0];
  if (low === null || low.until !== null || low.fight === true || low.wet === true) return false;
  return next !== undefined && next.verb === STOW && next.thing !== undefined && holders(c.p, next.thing).includes(low.hand);
}

/**
 * Asks the hand at his right down (`Route.low`) for a look, also where it is on its way up from a look before: it
 * turns round from where it is, at the share of its way that `lowTick` gives it at this tick, with no leap. Before,
 * a look that asked while the hand came up from another was not heard, and the hand stood up through that look
 * (MEASURED Dec 8, 2026, 4:14 AM MT: at the place the boardwalk's picture was taken from, ticks 4,275 to 4,465,
 * after a cut whose look down had asked the hand low and let it go 5 ticks before).
 */
function askLow(p: Performer, r: Route, hand: HandName, shown = false): void {
  const mark = shown ? { shown: true as const } : {};
  if (r.low === null) { r.low = { hand, from: p.state.tick, until: null, ...mark }; return; }
  if (r.low.until === null) return;
  const ease = Math.max(1, Math.round(lanternLookOf(p).easeSeconds / p.dt));
  const done = Math.max(0, Math.min(r.low.until - r.low.from, ease - (p.state.tick - r.low.until), ease));
  r.low = { hand: r.low.hand, from: p.state.tick - done, until: null, ...(r.low.both === undefined ? {} : { both: r.low.both }), ...mark };
}

/** The seconds the hand that is asked down (`Route.low`) still needs to come to its low rest; 0 where none is asked down. */
function lowLeft(p: Performer, r: Route): number {
  if (r.low === null || r.low.until !== null) return 0;
  return Math.max(0, lanternLookOf(p).easeSeconds - (p.state.tick - r.low.from) * p.dt);
}

/**
 * `gap`: the points of the way on the line through the gap of the round door, from inside to outside. `stops`: the
 * seconds of the layout's stop at each point. `held`: the ticks he has held of each stop so far. `hands`: an act
 * of the hands is being played. `feetWas`: where his feet stood the tick before. `sights`: what the words of a
 * stop have him look at there, and `looked`: whether he has.
 */
interface Route { backBy?: [number, number][]; actedAt?: number[]; wary?: number; aside?: number; unpassed?: number; points: Vec3[]; gap: Vec3[]; stops: number[]; sights: (Vec3 | null)[]; firsts: (Vec3 | null)[]; firstEyes: (number | null)[]; aheads: (Vec3 | null)[]; aheadFroms: (Vec3 | null)[]; owns: boolean[]; lates: boolean[]; aheadSeen: boolean[]; framed: boolean[]; views: (View | null)[]; passes: (Pass | null)[]; passed: boolean[]; kept?: { hand: HandName; from: number; until: number | null; was: number; at: Vec3 } | null; low: { hand: HandName; from: number; until: number | null; down?: boolean; book?: true; bookFrom?: number; both?: number; wet?: boolean; fight?: true; shown?: true; murals?: true } | null; roof: number; roofBase: number; roofSet: number; roofFeet: [number, number] | null; roofAlong: [number, number] | null; looked: boolean[]; held: number[]; hands: boolean; feetWas: [number, number] | null; next: number; goal: Vec3 | null; under?: UnderView | null; back?: BackLook | null; up: { hand: HandName; from: number; until: number; fight?: boolean } | null; upAt: string[]; light: { take: () => boolean; stow: () => void } | null }

const byM = (p: Performer): number => stopNearM(p.world, p.n);

/**
 * Under a roof that stands lower than his head he lowers it, and raises it again past it: the passage to the side
 * room is roofed 1.5 m over its landing (world/layout.json, "Side passage roof"), and the walk holds no head by a
 * roof, so that a standing head (walk.eyeHeightM) went through the stone on his way out of the room.
 *
 * Each tick: over his feet, over his head and along the way his feet go in the time the lowering takes, he asks
 * whether a still box of the layout stands within half his body's width (walk.bodyWidthM, the room a head's top takes over its eyes)
 * over his standing eyes, and how far down the first free place is. Where no lowering frees the place it is a wall
 * and not a roof: nothing is lowered for it. What another act asks of his head stands: he takes the lower of the two.
 * `ROOF_AHEAD` is the count of places asked along his way; no number of the experience.
 */
const ROOF_AHEAD = 3;

/**
 * The boxes of world/layout.json that stand still and are neither water nor a void: what a head can stand inside.
 * Read from the layout itself, since the walk's ground carries no ceiling.
 */
type RoofBox = Extract<Shape, { kind: 'box' }>;
const ROOFS = new WeakMap<object, RoofBox[]>();
function roofsOf(p: Performer): RoofBox[] {
  const layout = p.world.sources.layout as unknown as { areas: { solids?: { kind?: string; shape?: string; centre: number[]; size?: number[]; turn_y_deg?: number; moves?: boolean }[] }[] };
  let kept = ROOFS.get(layout);
  if (kept === undefined) {
    kept = layout.areas.flatMap((area) => (area.solids ?? []).filter((solid) => solid.shape === 'box' && solid.moves !== true && solid.kind !== 'water' && solid.kind !== 'void' && Array.isArray(solid.size)).map((solid): RoofBox => ({ kind: 'box', centre: solid.centre as Vec3, size: solid.size as Vec3, turnYDeg: solid.turn_y_deg ?? 0 })));
    ROOFS.set(layout, kept);
  }
  return kept;
}

function roofTick(p: Performer, r: Route): void {
  const cfg = p.world.sources.config as unknown as { engine: { desktopLoweredHeadM: number }; walk: { eyeHeightM: number; bodyWidthM: number } };
  const feet = p.feet;
  const was = r.roofFeet ?? [feet[0], feet[2]];
  r.roofFeet = [feet[0], feet[2]];
  const half = cfg.walk.bodyWidthM / 2;
  const most = cfg.walk.eyeHeightM - cfg.engine.desktopLoweredHeadM;
  const eyes = feet[1] + cfg.walk.eyeHeightM;
  // A box stands over the place between `from` and `to`, two heights of the world.
  const shut = (x: number, z: number, from: number, to: number): boolean => roofsOf(p).some((roof) => to > roof.centre[1] - roof.size[1] / 2 && from < roof.centre[1] + roof.size[1] / 2 && inside(roof, x, z));
  const lead = p.n.headSettleSeconds * DUCK_SETTLE_TIMES;
  // The way his feet go: as they went this tick; where they wait for his head (below), as they went last.
  const [vx, vz] = [(feet[0] - was[0]) / p.dt, (feet[2] - was[1]) / p.dt];
  const speed = Math.hypot(vx, vz);
  if (speed > 0) r.roofAlong = [vx / speed, vz / speed];
  const along = speed > 0 || (r.roof > 0 && p.walking) ? r.roofAlong : null;
  const head = p.state.walker.head.p;
  const over: [number, number][] = [[feet[0], feet[2]], [head[0], head[2]]];
  // The place half his body's width before him, and the places his feet come to while his head goes down.
  const before: [number, number] | null = along === null ? null : [feet[0] + along[0] * half, feet[2] + along[1] * half];
  if (along !== null && before !== null) {
    over.push(before);
    for (let k = 1; k <= ROOF_AHEAD; k += 1) over.push([feet[0] + (along[0] * speed * lead * k) / ROOF_AHEAD, feet[2] + (along[1] * speed * lead * k) / ROOF_AHEAD]);
  }
  let need = 0;
  for (const [x, z] of over) {
    if (!shut(x, z, eyes - need, eyes - need + half)) continue;
    for (let lower = need + half / 4; lower <= most + 1e-9; lower += half / 4) if (!shut(x, z, eyes - lower, eyes - lower + half)) { need = lower; break; }
  }
  // What the others ask of his head stands under this: it is read where the number is not what this rule wrote last
  // (the look from a picture's place says its own, `viewFirst`), and it is what his head goes back to past the roof.
  if (p.duckM !== r.roofSet) r.roofBase = p.duckM;
  r.roof = need > 0 ? Math.max(r.roof, need) : 0;
  p.duckM = Math.max(r.roofBase, r.roof);
  r.roofSet = p.duckM;
  // His feet wait for his head: where his eyes, as high as they are at this tick, would go into the roof half his
  // body's width on, he does not walk on until they are under it. Not where they are in it already.
  const eyesIn = (x: number, z: number): boolean => shut(x, z, head[1], head[1]);
  p.holdBack = before !== null && r.roof > eyes - head[1] + 1e-3 && !eyesIn(feet[0], feet[2]) && !eyesIn(head[0], head[2]) && eyesIn(before[0], before[1]) ? 0 : 1;
}

/**
 * Counts, after a tick, what he holds of the stops of the way. A tick counts for a stop where his feet are by its
 * point and either stand still or an act of the hands is being played (he steps about as he cuts, lifts and
 * pulls). Where the point lies a step's length or more above or below the point before it, it is the foot of a
 * climb, and its seconds are those of the way down or up: there every tick by it counts. And while a creature is
 * after him the tick counts for the stop he was sent to, wherever the fight takes his feet.
 */
function counts(p: Performer, r: Route): void {
  const feet = p.feet;
  const still = r.feetWas !== null && Math.hypot(feet[0] - r.feetWas[0], feet[2] - r.feetWas[1]) <= p.n.arriveWithinM * p.dt;
  r.feetWas = [feet[0], feet[2]];
  const within = byM(p);
  const spider = p.state.slots[SPIDER] as SpiderSlot | undefined;
  const fight = spider !== undefined && !NOT_AFTER_HIM.includes(spider.action);
  const stepM = p.world.sources.config.walk.stepLengthM;
  for (let i = 0; i < r.stops.length; i += 1) {
    if (!(r.stops[i] > 0)) continue;
    const at = r.points[i];
    const by = Math.hypot(feet[0] - at[0], feet[2] - at[2]) <= within;
    // The foot of a climb: every tick by it counts (the lead's note n2930, point 3 (4): at the crossing he stands the
    // stop's seconds at the foot; the time he stands above it, before the climb, is no part of them).
    const climb = i > 0 && Math.abs(at[1] - r.points[i - 1][1]) >= stepM;
    // Where that climb is steep (further down or up than along: the crossing's broken end, no stair), he is at its
    // foot only once his feet are at its height, within a step, and its seconds are those he stands there.
    const steep = climb && Math.abs(at[1] - r.points[i - 1][1]) > Math.hypot(at[0] - r.points[i - 1][0], at[2] - r.points[i - 1][2]);
    const there = !steep || Math.abs(feet[1] - at[1]) < stepM;
    if ((by && there && (still || r.hands || (climb && !steep))) || (fight && (i === r.next - 1 || i === r.next))) r.held[i] += 1;
  }
}

/**
 * The lantern at his looks (the lead's note n2500 of Dec 4, 2026, point 1): `performer.build.lanternLook`. In the
 * areas it names he raises the lantern into the lower left of his view where he stops to look: `seconds` the least
 * and the most it is held up, `easeSeconds` its way up and its way down, and the place of the hand `leftM` to the
 * left of the line of his look, `belowM` below it and `aheadM` along it; `nearestM` is the nearest to his eyes it
 * comes where his arm does not reach the place (at a steep look up it stays lower in his view instead).
 */
interface LanternLook { units: string[]; seconds: [number, number]; easeSeconds: number; leftM: number; belowM: number; aheadM: number; nearestM: number }

function lanternLookOf(p: Performer): LanternLook {
  const k = (p.world.sources.config as unknown as { performer: { build: { lanternLook?: Partial<LanternLook> } } }).performer.build.lanternLook;
  const numbers = [k?.easeSeconds, k?.leftM, k?.belowM, k?.aheadM, k?.nearestM, k?.seconds?.[0], k?.seconds?.[1]];
  if (k === undefined || !Array.isArray(k.units) || numbers.some((v) => typeof v !== 'number' || !Number.isFinite(v))) throw new Error('performer.build.lanternLook is missing from config/showcase.json, or a number of it is');
  return k as LanternLook;
}

/**
 * Begins a raise of the lantern at a place where he stops to look, once for each such place (`where`): only in an
 * area the key names, only into the hand at his left, and not while a creature is after him or a raise is under
 * way. Where the lantern rides at his belt and that hand is free, he takes it into the hand first (an act of the
 * hands the table allows anywhere, and is told), and true is given back: `lanternBack` puts it where it rode once
 * the look is over, so that what comes after finds his hands as before. It is held up for the seconds of the
 * look, no less and no more than the key has. The raise itself takes no tick of its own: the hand goes up and
 * comes down while he looks (`lanternTick`).
 */
function lanternUp(p: Performer, r: Route, where: string, seconds: number): boolean {
  const k = lanternLookOf(p);
  const hand = p.leftHand;
  if (!k.units.includes(p.state.walker.table.at.split('.')[0]) || r.up !== null || r.upAt.includes(where)) return false;
  if (!(HANDS in p.state.slots) || afterHim(p) !== null) return false;
  r.upAt.push(where);
  const took = handsOf(p).light?.hand !== hand && r.light !== null && r.light.take();
  if (handsOf(p).light?.hand !== hand) { if (took) r.light?.stow(); return false; }
  const held = Math.min(Math.max(seconds, k.seconds[0]), k.seconds[1]);
  r.up = { hand, from: p.state.tick, until: p.state.tick + Math.round((held + k.easeSeconds) / p.dt) };
  p.raisedTo = [k.leftM, k.belowM, k.aheadM];
  p.raisedNearestM = k.nearestM;
  p.raisedFlat = false;
  return took;
}

/** The spider's action in which it shrinks from the light. The rig's own name. */
const FLINCH: SpiderAction = 'flinch';

/**
 * Where the hand at his left holds the lantern for the fight's act, from his eyes, flat (`Performer.raisedFlat`):
 * to his left, below his eyes, ahead. As high as the spider's system asks for the light to count
 * (`creatures.spider.build.lightHeightM` over his feet, for the lantern that hangs under the hand as it hangs now),
 * and an eighth of the lantern's height over that; on the side edge of his view (`formats.captureFovDegrees`), so
 * that the edge cuts the lantern and no more than a tip of it stands in his frame; as far ahead as his elbow is
 * bent at a look (`performer.build.lanternLook.nearestM`). The deputy's note n3049 of Dec 7, 2026: "the lantern
 * fills the lower left"; the lead's note n3030, point 3: at a look that stands for an approved picture's view
 * hands and what they carry rest low, at most a tip shows.
 */
function fightLight(p: Performer): Vec3 {
  const n = spiderNumbers(p.world);
  const k = lanternLookOf(p);
  const slot = handsOf(p);
  const hand = p.leftHand;
  const hangsM = slot.light ? Math.max(0, slot.hands[hand].pose.p[1] - slot.light.at[1]) : 0;
  const lanternM = handsBuild(p.world).lanternBodyM[1];
  const highM = n.lightHeightM + hangsM + lanternM / 8;
  const aheadM = k.nearestM;
  return [aheadM * viewOf(p.world).halfWide, p.world.sources.config.walk.eyeHeightM - highM, aheadM];
}

/**
 * The lantern's act of the fight (the lead's note n2620 of Dec 4, 2026, point 2), begun: where the spider is after
 * him, the table stands where it rears (the state of `creatures.spider`'s rear) and the lantern is in the hand at
 * his left, that hand goes to where the light counts (`fightLight`), his eyes on the spider. It is done on
 * purpose, at every rear he holds it up to, whatever tick he comes to the fight at: until that note the act
 * happened only where the lantern at its rest chanced to hang a hair over the height the spider's system asks.
 */
function lightAtIt(p: Performer, r: Route): boolean {
  const n = spiderNumbers(p.world);
  const hand = p.leftHand;
  if (r.up?.fight === true) return true;
  if (afterHim(p) === null || p.state.walker.table.at !== n.states.rears || !(HANDS in p.state.slots) || handsOf(p).light?.hand !== hand || r.up !== null) return false;
  r.up = { hand, from: p.state.tick, until: Number.MAX_SAFE_INTEGER, fight: true };
  p.raisedTo = fightLight(p);
  p.raisedNearestM = p.raisedTo[2];
  p.raisedFlat = true;
  return true;
}

/**
 * The lantern's act of the fight, held: he stands, his eyes on the spider, and holds the lantern up to it as it
 * rears, until it shrinks from the light (the table has the act then); the hand comes down as it shrinks.
 *
 * Where he stands out of the reach of its strike (`creatures.spider.build.strikeReachM`), he lets it rear first,
 * whole in his view, and brings the light up late: the hand starts up so that it is up as the rear ends
 * (`lanternLook.easeSeconds` before its end), and the light tells on its way. A rear too far gone for that as he
 * comes to stand is let go by, its strike falling short of him, and the next is taken (the deputy's note n3049 of
 * Dec 7, 2026: the reared spider is the picture's view, and it is to be read before it shrinks).
 *
 * Where he stands within its reach, as before: the hand goes up at once, and he waits no longer than the rear
 * leaves him: once the body has risen and the light has not told, or the rear has no more ticks left than a step
 * back takes (the ease of his hand and a settling of his head), the hand comes down and he steps back at once.
 *
 * `through`: whether he stands through its shrinking as well. True is given back where it shrank.
 */
function lightHeld(p: Performer, r: Route, done: () => boolean, through = true): boolean {
  const n = spiderNumbers(p.world);
  const k = lanternLookOf(p);
  const ease = Math.max(1, Math.round(k.easeSeconds / p.dt));
  const slot = (): SpiderSlot | undefined => p.state.slots[SPIDER] as SpiderSlot | undefined;
  const gone = (): boolean => done() || slot() === undefined || p.state.walker.table.at !== n.states.rears;
  const clear = (): boolean => { const s = slot(); return s !== undefined && p.flatTo(s.body.p) > n.strikeReachM; };
  const rearAt = (): number => { const s = slot(); return s !== undefined && s.action === REAR ? p.state.tick - s.since : -1; };
  // He lets it rear whole before him first: the lantern starts up in the last ticks of the rear from which its
  // light still tells before the strike. Only where he comes to this later than that and stands within its
  // strike does it go up at once.
  const round = n.rearTicks + n.strikeTicks + n.standOffTicks + n.flinchTicks + n.hurtTicks;
  const due = (): boolean => rearAt() >= n.rearTicks - ease - Math.round(n.rearRiseTicks / 2) && rearAt() <= n.rearTicks - ease;
  const pressed = (): boolean => !clear() && rearAt() > n.rearTicks - ease;
  if (!p.until(() => gone() || due() || pressed(), (round + n.rearTicks) * p.dt) || gone()) return false;
  const late = due();
  if (!lightAtIt(p, r)) return false;
  const leastLeft = ease + Math.round(p.n.headSettleSeconds / p.dt);
  const up = (): boolean => p.raised[p.leftHand] >= 1;
  const over = (): boolean => {
    const s = slot();
    if (s === undefined || gone() || s.action === FLINCH) return true;
    // Raised in time: until the rear he held it up to is over.
    if (late) return s.action !== REAR;
    if (s.action !== REAR) return false;
    const t = p.state.tick - s.since;
    return n.rearTicks - t <= leastLeft || (up() && t > n.rearRiseTicks + 1);
  };
  p.until(over, k.seconds[1] + n.rearTicks * p.dt);
  const shrank = slot()?.action === FLINCH;
  if (r.up?.fight === true) r.up.until = Math.min(r.up.until, p.state.tick + ease);
  if (shrank && through) p.until(() => slot()?.action !== FLINCH || done(), n.flinchTicks * p.dt + 1);
  return shrank;
}

/** Waits, his look where it is, until a raise of the lantern that is under way is over and the hand is down (the lead's note n2610, point 2: while the lantern is up his look stays on what he raised it for). */
function lanternDown(p: Performer, r: Route): void {
  if (r.up === null) return;
  const k = lanternLookOf(p);
  p.until(() => r.up === null, k.seconds[1] + 2 * k.easeSeconds);
}

/** The lantern he took from his belt for a look goes back there when the hand is down again. */
function lanternBack(p: Performer, r: Route, took: boolean): void {
  if (!took || r.light === null) return;
  const k = lanternLookOf(p);
  p.until(() => r.up === null, k.seconds[1] + 2 * k.easeSeconds);
  r.light.stow();
}

/** After each tick: how far the raised hand is up, eased on its way up and on its way down, never at once; it comes down early where a creature comes after him or the hand lets the light go. */
function lanternTick(p: Performer, r: Route): void {
  const up = r.up;
  if (up === null) { fightLow(p, r); return; }
  const ease = Math.max(1, Math.round(lanternLookOf(p).easeSeconds / p.dt));
  const tick = p.state.tick;
  if (up.until > tick + ease && (handsOf(p).light?.hand !== up.hand || (afterHim(p) !== null && up.fight !== true))) up.until = tick + ease;
  p.raised[up.hand] = tick >= up.until ? 0 : Math.min(glide(Math.min(1, (tick - up.from) / ease)), glide(Math.min(1, (up.until - tick) / ease)));
  if (tick >= up.until) r.up = null;
  fightLow(p, r);
}

/**
 * While the lantern is held up to the spider as it rears (the lantern's act of the fight), the hand at his right
 * rests low and the blade hangs with it (`lowTick`): that rear is the view of the picture of the spider, and at a
 * look that stands for an approved picture's view hands and what they carry rest low (the lead's note n3030,
 * point 3). It comes up again as the lantern starts down, eased as every lowering is.
 *
 * And for as long as the spider is after him the rest of each hand lies lower, by as much as the hands that carry
 * are lowered (`performer.build.carryLowerM`), eased as a hand settles (`handSettleSeconds`): his frame stands
 * for that picture through the whole fight, and the lantern at its rest no longer hangs a hair under the height
 * at which its light counts, where a step's bob took it over by chance and cut a rear short before he had held
 * it up (the deputy's note n3049 of Dec 7, 2026). A reach and a swing go where they go, as before.
 */
function fightLow(p: Performer, r: Route): void {
  const held = r.up !== null && r.up.fight === true && r.up.until === Number.MAX_SAFE_INTEGER;
  if (held && r.low === null) {
    const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
    if (right !== undefined) r.low = { hand: right, from: p.state.tick, until: null, fight: true };
  }
  if (!held && r.low !== null && r.low.fight === true && r.low.until === null) r.low.until = p.state.tick;
  const spider = p.state.slots[SPIDER] as SpiderSlot | undefined;
  const after = spider !== undefined && !NOT_AFTER_HIM.includes(spider.action);
  const wary = easedTo(r.wary ?? 0, after ? 1 : 0, p.dt / p.n.handSettleSeconds);
  r.wary = wary;
  // And while the hand at his right draws, swings or comes back, the lantern's hand hangs lower still, as low as a
  // hand goes that is read over (`readCarryLowerM`): out of the blade's way, which ends its low stroke at his left.
  const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
  const aside = easedTo(r.aside ?? 0, after && right !== undefined && p.handBusy(right) ? 1 : 0, p.dt / p.n.handSettleSeconds);
  r.aside = aside;
  for (const hand of HAND_NAMES) p.wary[hand] = p.n.carryLowerM * glide(wary) + (hand === p.leftHand ? (p.n.readCarryLowerM - p.n.carryLowerM) * glide(aside) : 0);
}

/**
 * Where the tip of the blade stands as it hangs from a lowered hand: straight under the hand where the hand is
 * higher over his feet than the blade is long (the grip's half and the blade, `hands.build`); where it is not, as
 * far down as the floor lets it, the blade's width over it, and out to his right, away from what he looks at;
 * where a solid stands there, behind that, and behind him at the last, where he came from. A side is taken where
 * the blade's middle and its tip are clear of every solid by more than a quarter of its width.
 */
function hangTo(p: Performer, hand: HandName): Vec3 {
  const hands = handsBuild(p.world);
  const tipM = hands.macheteGripM[2] / 2 + hands.macheteBladeM[2];
  const half = hands.macheteBladeM[0] / 2;
  const at = p.state.walker.hands[hand].p;
  const high = Math.max(0, at[1] - p.feet[1] - 2 * half);
  const flat = Math.sqrt(Math.max(0, tipM * tipM - high * high));
  if (flat === 0) return [at[0], p.feet[1], at[2]];
  // To his right as his head is turned, on the plan; ahead of him is a quarter turn from it.
  const side = turnedBy([1, 0, 0], p.state.walker.head.q);
  const wide = Math.hypot(side[0], side[2]);
  const [rx, rz] = wide > 0 ? [side[0] / wide, side[2] / wide] : [1, 0];
  const [fx, fz] = [rz, -rx];
  const ways: [number, number][] = [[rx, rz], [(rx - fx) * Math.SQRT1_2, (rz - fz) * Math.SQRT1_2], [-fx, -fz]];
  const tips = ways.map(([x, z]): Vec3 => [at[0] + x * flat, at[1] - Math.min(high, tipM), at[2] + z * flat]);
  const clear = (tip: Vec3): boolean => p.gapAt(tip, half) > half / 2 && p.gapAt([(at[0] + tip[0]) / 2, (at[1] + tip[1]) / 2, (at[2] + tip[2]) / 2], half) > half / 2;
  return tips.find(clear) ?? tips[tips.length - 1];
}

/**
 * With his head under the water (world/layout.json, the stop at the kerb of the flooded hall: "Head under: look
 * into the pool, find the ring on the sunken head among fish and sunken statues") the hand at his right rests low
 * and what it carries hangs (`lowTick`, `hangTo`): from the tick his head is asked under the surface of the water
 * he stands in until his eyes are over it again. His look there stands where the picture of the pool looks, and
 * with his head lowered his hands stand a forearm under his eyes: the blade stood upright through his frame, up to
 * its middle, for as long as he was under (quality first, the lead's notes n3040 of Dec 5, 2026, point 3, and
 * n3045, point 1; n3030, point 3: at a look that stands for an approved picture's view hands and what they carry
 * rest low). Another step's word that the hand may come up does not raise it while his head is under.
 */
function underTick(p: Performer, r: Route): void {
  const surface = p.surfaceAt(p.feet[0], p.feet[2]);
  const eye = (p.world.sources.config as unknown as { walk: { eyeHeightM: number } }).walk.eyeHeightM;
  const under = surface !== null && (p.feet[1] + eye - p.duckM < surface || p.state.walker.head.p[1] < surface);
  if (!under) {
    if (r.low !== null && r.low.wet === true) { r.low.wet = false; if (r.low.until === null) r.low.until = p.state.tick; }
    return;
  }
  const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
  if (r.low === null) { if (right !== undefined) r.low = { hand: right, from: p.state.tick, until: null, wet: true }; return; }
  // A hand on its way up from another look comes up first and is asked down anew (no leap of the hand).
  if (r.low.wet !== true && r.low.until !== null) return;
  r.low.wet = true;
  r.low.until = null;
}

/**
 * The look back on his way out (references/approved, the picture of the escape inside; quality first, the lead's
 * notes n3040 of Dec 5, 2026, point 3, and n3045, point 1: "take the worst fault you can see in your part beside
 * its approved picture, mend it"). That picture was taken on his way through the hall as it comes down, looking
 * back into it, against the way he flees: he went by its place with his eyes on the way out and the picture's
 * view never stood in his frame. Now, where the way of the unit he is in passes the place a picture of that unit
 * was taken from (world/layout.json, the unit's cameras: no further aside of his way than a step,
 * walk.stepLengthM) and that picture looks back along his way (within the head's own turn,
 * performer.build.headMaxYawDeg, of straight back), he turns as he comes to it and goes on backward
 * (`WalkAsk.back`), without slowing and without standing (the lead's note n3030, point 1; what catches a walker
 * who stops there is the water), his look along the picture's own line of sight laid through his eyes, for the
 * shortest look (performer.build.lookSeconds) with the place in the middle of it; then he turns to his way again.
 * The hand at his right rests low for it (the same note, point 3). Once in a unit. Not aboard, not while a creature is
 * after him, not while both hands carry one thing, and not where another look holds his head. And only where the
 * unit's way never goes by that place along the picture's line: where it does (a room he walks into and out of
 * again), the picture has its look on the way in.
 */
/** A picture owed a look back: where it was taken from, its line of sight from there to what it looks at, and where that line ends in its own area (`lineEndIn`), null where it has no such end. */
export interface BackShot { p: Vec3; line: Vec3; end: Vec3 | null }
interface BackLook { phase: 'wait' | 'to' | 'from' | 'done'; was: [number, number] | null; from: number; seen: number; unit: string; low: boolean }
const BACK_SHOTS = new WeakMap<object, Map<string, BackShot[]>>();
/**
 * The pictures of a unit that are owed a look back (`backLookTick`): where each was taken from, and its line of sight
 * from there to what it looks at. Owed: the unit's way (world/layout.json, the path of its areas) goes by the place no
 * further aside than a step, against the picture's line, and never along it.
 */
export function backShotsOf(world: Performer['world'], unit: string): BackShot[] {
  const layout = world.sources.layout as unknown as { areas: { unit?: string; bounds?: { min?: number[]; max?: number[] }; cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[] }[] }[] };
  const step = world.sources.config.walk.stepLengthM;
  let kept = BACK_SHOTS.get(layout);
  if (kept === undefined) { kept = new Map(); BACK_SHOTS.set(layout, kept); }
  let shots = kept.get(unit);
  if (shots === undefined) {
    const areas = layout.areas.filter((area) => area.unit === unit);
    // The stretches of the unit's way that go by the place, no further aside than a step: one that goes along the
    // picture's line (not against it), and one that goes against it, the picture looking back within the head's
    // own turn of straight back.
    const back = buildOf(world).headMaxYawDeg;
    const goesBy = (at: Vec3, line: Vec3, which: 'along' | 'against'): boolean => areas.some((area) => (area.path ?? []).some((point, k, path) => {
      if (k + 1 >= path.length) return false;
      const [a, b] = [point.p, path[k + 1].p];
      const [dx, dz] = [b[0] - a[0], b[b.length - 1] - a[a.length - 1]];
      const long = dx * dx + dz * dz;
      if (!(long > 0) || !(Math.hypot(line[0], line[2]) > 0)) return false;
      const t = Math.min(1, Math.max(0, ((at[0] - a[0]) * dx + (at[2] - a[a.length - 1]) * dz) / long));
      if (Math.hypot(a[0] + dx * t - at[0], a[a.length - 1] + dz * t - at[2]) > step) return false;
      return which === 'along' ? dx * line[0] + dz * line[2] > 0 : Math.abs(wrap(headingOf(line[0], line[2]) - headingOf(-dx, -dz))) <= back;
    }));
    shots = areas.flatMap((area) => (area.cameras ?? []).map((camera) => ({ camera, bounds: area.bounds })))
      .filter(({ camera }) => Array.isArray(camera.p) && camera.p.length === 3 && Array.isArray(camera.look_at) && camera.look_at.length === 3)
      .map(({ camera, bounds }) => {
        const [a, b] = [camera.p as number[], camera.look_at as number[]];
        const end = Array.isArray(bounds?.min) && Array.isArray(bounds?.max) ? lineEndIn(world, bounds.min, bounds.max, a, b) : null;
        return { p: [a[0], a[1], a[2]] as Vec3, line: [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as Vec3, end };
      })
      .filter((shot) => goesBy(shot.p, shot.line, 'against') && !goesBy(shot.p, shot.line, 'along'));
    kept.set(unit, shots);
  }
  return shots;
}
function backLookTick(p: Performer, r: Route): void {
  const b = (r.back ??= { phase: 'wait', was: null, from: -1, seen: 0, unit: '', low: false });
  const feet = p.feet;
  const was = b.was;
  b.was = [feet[0], feet[2]];
  const unit = p.state.walker.table.at.split('.')[0];
  if (b.phase === 'done' && unit !== b.unit) b.phase = 'wait';
  if (b.phase === 'done' || was === null) return;
  const [mx, mz] = [feet[0] - was[0], feet[2] - was[1]];
  const moved = Math.hypot(mx, mz);
  const up = (): void => { if (b.low && r.low !== null && r.low.until === null) r.low.until = p.state.tick; b.low = false; };
  if (b.phase === 'wait') {
    if (!(moved > 0) || !p.walking || p.gaze !== null) return;
    const shots = backShotsOf(p.world, unit);
    if (shots.length === 0 || aboard(p) !== null || afterHim(p) !== null) return;
    if (HANDS in p.state.slots && p.world.table.tools.some((tool) => tool.hands > 1 && holders(p, tool.id).length > 0)) return;
    const [ux, uz] = [mx / moved, mz / moved];
    const walk = p.world.sources.config.walk;
    const lead = 180 / p.n.bodyTurnMaxDegPerSecond + p.n.headSettleSeconds + p.n.aimEaseSeconds + p.n.lookSeconds[0] / 2;
    for (const shot of shots) {
      const flat = Math.hypot(shot.line[0], shot.line[2]);
      if (!(flat > 0) || Math.abs(wrap(headingOf(shot.line[0], shot.line[2]) - headingOf(-ux, -uz))) > p.n.headMaxYawDeg) continue;
      const ahead = (shot.p[0] - feet[0]) * ux + (shot.p[2] - feet[2]) * uz;
      const aside = Math.abs((shot.p[0] - feet[0]) * -uz + (shot.p[2] - feet[2]) * ux);
      if (aside > walk.stepLengthM || !(ahead > 0) || ahead > (moved / p.dt) * lead) continue;
      b.phase = 'to';
      b.from = p.state.tick;
      b.unit = unit;
      const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
      if (right !== undefined && r.low === null) { r.low = { hand: right, from: p.state.tick, until: null }; b.low = true; }
      // He looks at what the picture looks at: where its line of sight ends in its own area. The picture's camera
      // may stand far under his eyes (the escape inside: near the floor, looking up); its line laid through his
      // eyes would lift his frame onto the roof, where the picture has the hall's far end at its middle. Where the
      // line has no such end, the line itself, laid through his eyes.
      const [line, end] = [shot.line, shot.end];
      p.gaze = end !== null ? end : (): Vec3 => { const eye = p.state.walker.head.p; return [eye[0] + line[0], eye[1] + line[1], eye[2] + line[2]]; };
      p.backward(true);
      return;
    }
    return;
  }
  // The look is given up where the table has him elsewhere, a creature is after him, the boat has him, or he no longer goes.
  if (unit !== b.unit || aboard(p) !== null || afterHim(p) !== null || !p.walking) {
    if (b.phase === 'to') p.gaze = null;
    up();
    p.backward(false);
    b.phase = 'done';
    return;
  }
  p.backward(true);
  if (b.phase === 'to') {
    const gaze = typeof p.gaze === 'function' ? p.gaze() : p.gaze;
    if (gaze !== null && offLookDeg(p, gaze) <= p.n.idleHeadDeg) b.seen += 1;
    const lead = 180 / p.n.bodyTurnMaxDegPerSecond + p.n.headSettleSeconds + p.n.aimEaseSeconds;
    // The look has lasted the shortest look, or the turn to it and twice that look are over (a head the walk holds from it).
    if (b.seen * p.dt >= p.n.lookSeconds[0] || (p.state.tick - b.from) * p.dt >= lead + 2 * p.n.lookSeconds[0]) { p.gaze = null; up(); b.phase = 'from'; }
    return;
  }
  // He goes on backward until his body has come round to his way again, within half the head's own turn of it.
  if (moved > 0 && Math.abs(wrap(headingOf(mx, mz) - p.state.walker.rig.yawDeg)) <= p.n.headMaxYawDeg / 2) { p.backward(false); b.phase = 'done'; }
}

/**
 * Keeps the hand at his left low, empty as it is, from here until he has gone a step from where he stands
 * (walk.stepLengthM) or it takes a thing (`keptTick`):
 * asked where the hand at his right puts a thing away and goes straight on to the thing he takes next from where he
 * stands (`takesNext`), his look down on that thing. The hand at his left had gone down with the other (`lowTick`)
 * and came up to its rest again as the other was let go for the putting away: at the idol, the roots cut, the tips
 * of its fingers stood in the lower left corner of his look down, above the lowest tenth of his frame, for more
 * than three seconds, while he put the blade away, took the idol and looked at it (MEASURED Dec 8, 2026, 6:11 PM MT:
 * ticks 34,031 to 34,315, above the lowest tenth at 208 of them; SEEN at tick 34,100; the lead's note n3030, point
 * 3: "hands and what they carry rest low; at most a tip shows at the frame's lower edge").
 */
function keepLow(p: Performer, r: Route): void {
  const hand = p.leftHand;
  if (p.walking || !(HANDS in p.state.slots) || (handsOf(p).hands[hand].holds ?? null) !== null) return;
  r.kept = { hand, from: p.state.tick, until: null, was: p.lowered[hand], at: [...p.feet] as Vec3 };
}

/**
 * The hand that is kept low (`keepLow`): its rest goes from where it was to performer.build.readCarryLowerM under
 * its place, eased over the ease of the lantern's hand as the other hand's way down is (`lowTick`), never under what
 * `lowTick` asks of it at the same tick, and comes up again, eased as long, once he has gone a step from there or the hand holds a thing.
 */
function keptTick(p: Performer, r: Route): void {
  const kept = r.kept ?? null;
  if (kept === null) return;
  const ease = Math.max(1, Math.round(lanternLookOf(p).easeSeconds / p.dt));
  const tick = p.state.tick;
  const empty = HANDS in p.state.slots && (handsOf(p).hands[kept.hand].holds ?? null) === null;
  const gone = Math.hypot(p.feet[0] - kept.at[0], p.feet[2] - kept.at[2]) > p.world.sources.config.walk.stepLengthM;
  if (kept.until === null && (gone || !empty)) kept.until = tick;
  const base = r.low === null ? 0 : p.lowered[kept.hand];
  const down = kept.was + (p.n.readCarryLowerM - kept.was) * glide(Math.min(1, (tick - kept.from) / ease));
  const share = kept.until === null ? 1 : glide(Math.max(0, 1 - (tick - kept.until) / ease));
  p.lowered[kept.hand] = Math.max(base, down * share);
  if (kept.until !== null && tick >= kept.until + ease) r.kept = null;
}

/**
 * The hand at his right goes lower while he reads (the lead's note n2650, point 2: "While he reads, the right hand
 * lower, out of the slab's way"): its rest is lowered by performer.build.readCarryLowerM, a key of its own by the
 * lead's ruling (note n2750, c), set to what stood here before it: twice performer.build.glanceCarryLowerM (once
 * leaves the hand over the slab in the frame of a head bent over it, twice takes it under the frame's lower edge).
 * It is eased down and eased up again over the ease of the lantern's hand (`lanternLook.easeSeconds`), never at once.
 * The blade in it hangs down for as long (`hangTo`), turned as fast as a hand settles, so that it keeps pace with the hand's way down.
 */
function lowTick(p: Performer, r: Route): void {
  underTick(p, r);
  const low = r.low;
  if (low === null) { keptTick(p, r); return; }
  const ease = Math.max(1, Math.round(lanternLookOf(p).easeSeconds / p.dt));
  const tick = p.state.tick;
  const share = low.until === null ? glide(Math.min(1, (tick - low.from) / ease)) : Math.min(glide(Math.min(1, (low.until - low.from) / ease)), glide(Math.max(0, 1 - (tick - low.until) / ease)));
  // With his head under the water his hands hang near the floor already: the rest goes no lower than the blade's
  // width over his feet (`hangTo` lays the blade there), never under the ground he stands on.
  const room = low.wet === true ? Math.max(0, p.state.walker.hands[low.hand].p[1] + p.lowered[low.hand] - p.feet[1] - handsBuild(p.world).macheteBladeM[0]) : Infinity;
  // The wall is upright. Hanging the tool as low as for the journal would straighten the arm.
  // The rest beside the journal is come to from the rest the hand has (the picture's, at the look before the
  // reading), eased as the hand's own way down is (`bookTurn`): its depth, how near it lies and the tool's aim go
  // over together, tick by tick, never at once.
  const turn = bookTurn(p, low);
  const drop = low.murals === true ? p.n.glanceCarryLowerM : p.n.readCarryLowerM + (0.28 - p.n.readCarryLowerM) * turn;
  p.lowered[low.hand] = Math.min(drop * share, room);
  if (low.book) for (const h of HAND_NAMES) p.nearer[h] = 0.14 * turn * share;
  // What the hand carries hangs with it (`hangTo`) for as long as the hand is asked down, so that the blade does
  // not reach up into the frame of a head bent over the slab (the weakest look of this folder beside S11, the
  // lead's note n2810, point 1), and turns as the arm does again as the hand comes up.
  if (low.until === null && low.down === undefined) {
    low.down = true;
    p.pointTo(low.hand, () => {
      const over = bookTurn(p, low);
      if (over === 0) return hangTo(p, low.hand);
      const book = bookAim(p, low.hand, 0.48, handsBuild(p.world).macheteBladeM[0]);
      if (over === 1) return book;
      const hang = hangTo(p, low.hand);
      return [hang[0] + (book[0] - hang[0]) * over, hang[1] + (book[1] - hang[1]) * over, hang[2] + (book[2] - hang[2]) * over];
    }, p.n.handSettleSeconds);
  }
  if (low.until !== null && low.down === true) { low.down = false; p.pointTo(low.hand, null); }
  // The hand at his left goes down with it for as long as it holds nothing: its fingers stood in the lower left of
  // the look from the steps (the gap named beside S11). The share is eased as the hand's own way down is, so that
  // the hand makes no leap as the lantern comes into it; with the lantern in it the hand keeps its place, since
  // the lantern hangs under the hand and its place while he reads is the lead's (note n2610, point 2).
  const other = HAND_NAMES.find((hand) => hand !== low.hand);
  if (other !== undefined) {
    const empty = HANDS in p.state.slots && (handsOf(p).hands[other].holds ?? null) === null;
    low.both = Math.min(1, Math.max(0, (low.both ?? 0) + (empty ? 1 : -1) / ease));
    p.lowered[other] = p.lowered[low.hand] * glide(low.both);
  }
  if (low.until !== null && tick >= low.until + ease) { p.lowered[low.hand] = 0; if (other !== undefined) p.lowered[other] = 0; r.low = null; }
  keptTick(p, r);
}

/** The seconds he has held of the stop of a point of the way so far. */
const stoodBy = (p: Performer, r: Route, i: number): number => r.held[i] * p.dt;

/** An alligator that shows on the water within the fog of the place he stands in: where its nose is, tick by tick; null where none shows. */
function showsItself(p: Performer): (() => Vec3) | null {
  const slot = { animals: p.alligators() };
  if (slot.animals.length === 0) return null;
  const n = alligatorNumbers(p.world);
  const fog = p.world.sources.layout.areas.map((a) => a as unknown as { bounds?: { min: number[]; max: number[] }; fog_end_m?: number }).find((a) => a.bounds !== undefined && a.fog_end_m !== undefined && p.feet[0] >= a.bounds.min[0] && p.feet[0] <= a.bounds.max[0] && p.feet[2] >= a.bounds.min[2] && p.feet[2] <= a.bounds.max[2])?.fog_end_m;
  if (fog === undefined) return null;
  let seen = -1;
  slot.animals.forEach((animal, k) => { if (shows(animal, n) && apart(noseOf(animal, n), p.feet) <= fog && (seen < 0 || apart(noseOf(animal, n), p.feet) < apart(noseOf(slot.animals[seen], n), p.feet))) seen = k; });
  if (seen < 0) return null;
  return () => { const now = p.alligators()[seen]; return now ? noseOf(now, n) : p.state.walker.head.p; };
}

/**
 * The picture's look at a stop whose first look is the picture's (`firstSightOf`; n2610, point 1): what the picture
 * of the place frames, for a longest look (performer.build.lookSeconds) once the head has come to it and the hand
 * at his right is down (n3030, point 3: "hands and what they carry rest low"); the hand comes up as it ends. Once
 * for a stop: on his climb to it, where his eyes pass the height the picture's camera stood at (`go`), else at the stop.
 */
function lookFirst(p: Performer, r: Route, i: number): void {
  const first = r.firsts[i];
  if (first === null || r.framed[i]) return;
  r.framed[i] = true;
  const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
  if (right !== undefined && r.low === null) r.low = { hand: right, from: p.state.tick, until: null };
  p.gaze = first;
  p.wait(lowLeft(p, r) + p.n.aimEaseSeconds + p.n.headSettleSeconds + p.n.lookSeconds[1]);
  if (r.low !== null && r.low.until === null) r.low.until = p.state.tick;
}

/** Whether no solid of the still world stands between his eyes and a point, read as `clearTo` reads. */
function clearStill(p: Performer, to: Vec3): boolean {
  const from = p.state.walker.head.p;
  const far = apart(from, to);
  const by = p.world.sources.config.walk.bodyWidthM;
  for (let d = by; d < far; d += by) {
    const k = d / far;
    const q: Vec3 = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
    if (p.world.ground.solids.some((solid) => clearOf(solid.shape, q) < by / 2)) return false;
  }
  return true;
}

/** True where no solid thing stands on the line from his eyes to a point: read at every width of his body along it, a solid within half a width of a reading shuts it. */
function clearTo(p: Performer, to: Vec3): boolean {
  const from = p.state.walker.head.p;
  const far = apart(from, to);
  const by = p.world.sources.config.walk.bodyWidthM;
  for (let d = by; d < far; d += by) {
    const k = d / far;
    if (p.gapAt([from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k], by) < by / 2) return false;
  }
  return true;
}

/**
 * True where his eyes stand under the place a picture was taken from by more than a step is long (walk.stepLengthM);
 * with `side` −1, where they stand over it by more than that.
 * The picture of the causeway steps was taken over the crossing's water, 1.5 m over his eyes as he stands in the
 * shallows beside it (`aheadSightOf`): his standing look from there goes up at the flight's face, and the paved way
 * the picture shows lies over his head. His eyes come up to that camera's height only as he climbs the flight, a
 * thing in both hands; there he makes the picture's look walking, along its own line (`looksOnTheWay`, the look of
 * the kind `picture`). Quality first (the lead's note n3045, point 1, and the deputy's n3048, point 2: "Take the
 * worst fault you can see in your part beside its picture, mend it").
 */
function underOf(p: Performer, from: readonly number[], side: 1 | -1 = 1): boolean {
  return side * (from[1] - p.state.walker.head.p[1]) > p.world.sources.config.walk.stepLengthM;
}

/** True where the look of `lookAhead` is still his to make at a stop: the layout gives it one, he has not made it, and no thing lies in both of his hands. */
function aheadDue(p: Performer, r: Route, i: number): boolean {
  if (r.aheads[i] === null || r.aheadSeen[i]) return false;
  return !(HANDS in p.state.slots && p.world.table.tools.some((tool) => tool.hands > 1 && holders(p, tool.id).length > 0));
}

/**
 * The look where the picture of the next place looks (`aheadSightOf`), at the stop it was taken nearest to: once,
 * as he comes to stand there, before the stop's other looks and before the lantern goes up; for a longest look
 * (performer.build.lookSeconds) once his head has come to it, his hands and what they carry low (the lead's note
 * n3030, point 3). It is not made while both hands carry a thing (the same note, point 1: "Nobody stands still
 * holding a heavy stone"), nor where a solid stands between his eyes and what the picture looks at (a door that
 * is still shut).
 */
function lookAhead(p: Performer, r: Route, i: number): void {
  const to = r.aheads[i];
  if (to === null || r.aheadSeen[i]) return;
  // Once for a stop, made or not: a stop he comes to with both hands full has no such look later either.
  const due = aheadDue(p, r, i);
  r.aheadSeen[i] = true;
  // What the area's own picture looks at lies behind what he is still to cut on his way (roots, webs): things of that
  // picture itself, so only the still world can shut it.
  const open = due && (r.owns[i] ? clearStill(p, to) : clearTo(p, to));
  if (!open) { if (due && (r.firsts[i] === null || r.framed[i]) && r.low !== null && r.low.until === null) r.low.until = p.state.tick; return; }
  const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
  if (right !== undefined) askLow(p, r, right);
  // Made standing, it is owed no longer on the walk past the place the picture was taken from (`looksOnTheWay`, the look of the kind `picture`):
  // but for one he makes from far under its camera (`underOf`), which he still owes on his way up past it.
  p.owedViews = p.owedViews.flatMap((view) => (view.at !== to ? [view] : underOf(p, view.from) ? [{ ...view, climbs: true as const }] : []));
  p.gaze = to;
  p.wait(lowLeft(p, r) + p.n.aimEaseSeconds + p.n.headSettleSeconds + p.n.lookSeconds[1]);
  p.gaze = null;
  if (r.low !== null && r.low.until === null) r.low.until = p.state.tick;
}

/**
 * Where he stands for the look of `lookAhead` at a stop, where that is not the stop itself: on the ground under the
 * place the picture of the next area was taken from (`Performer.owedViews`, `from`). It holds where that place lies
 * within the stop's own nearness (`byM`: there he stands by the stop still, and its seconds go on), further from
 * the stop than he passes a point of his way (performer.build.passWithinM), and where his way on from the stop to
 * the next stop does not pass it that near either, so that he would not come to stand there. Null else.
 *
 * The picture of the causeway steps was taken over the crossing's water, 1.42 m to the left of the stop at which he
 * finds the disc. From that stop, his look at what the picture looks at holds the near left head and a third of the
 * near right one; from under the camera both near heads stand 20 to 40 degrees to each side of his look, as they
 * do in the picture (MEASURED from world/layout.json, Dec 7, 2026, 10:30 PM MT). Quality first (the lead's note
 * n3045, point 1, and the deputy's n3048, point 2: "Take the worst fault you can see in your part beside its
 * picture, mend it").
 */
function underPlace(p: Performer, r: Route, i: number): Vec3 | null {
  const to = r.aheads[i];
  const from = to === null || r.owns[i] || r.lates[i] ? undefined : p.owedViews.find((view) => view.at === to)?.from;
  if (from === undefined) return null;
  const at = r.points[i];
  const off = Math.hypot(from[0] - at[0], from[2] - at[2]);
  if (!(off > p.n.passWithinM) || off > byM(p)) return null;
  // His way on from the stop as far as the next stop, leg by leg: the nearest place of each to the picture's place, over the ground.
  for (let k = i; k + 1 < r.points.length && (k === i || !(r.stops[k] > 0)); k += 1) {
    const [a, b] = [r.points[k], r.points[k + 1]];
    const long = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
    const t = long > 0 ? Math.min(1, Math.max(0, ((from[0] - a[0]) * (b[0] - a[0]) + (from[2] - a[2]) * (b[2] - a[2])) / long)) : 0;
    if (Math.hypot(a[0] + (b[0] - a[0]) * t - from[0], a[2] + (b[2] - a[2]) * t - from[2]) <= p.n.passWithinM) return null;
  }
  return [from[0], at[1], from[2]];
}

/**
 * Where the picture of the next place was taken beside this stop and off his way (`underPlace`), he comes to stand
 * under that place first and makes the picture's look from there (`lookAhead`); the stop comes after. Where he does
 * not come to stand there (a thing in his way), nothing is looked at here and the look is made from the stop, as
 * it is elsewhere.
 */
function lookFromUnder(p: Performer, r: Route, i: number, run: boolean): void {
  const under = aheadDue(p, r, i) ? underPlace(p, r, i) : null;
  if (under === null) return;
  p.walk([under], { stop: true, run });
  p.until(() => !p.walking, p.n.comeSeconds);
  halt(p);
  if (p.flatTo(under) <= p.n.passWithinM) lookAhead(p, r, i);
}

/**
 * A stop of the way (world/layout.json, `stop_s` at a point of an area's path; the lead's ruling of Dec 3, 2026,
 * 3:11 PM MT: the performer holds the stops the layout gives the walker). Where he has come to such a point, or was
 * coming to it, and has not stood by it as long as the layout says, he comes to it, stops, and stands the rest out
 * before he goes on: his eyes on what the words of the stop name where it stands in the layout (`sightOf`), on an
 * alligator that shows itself on the water, and else about him and up, look by look. The pause is never frozen: the head, the breath and the hands go on. A point he has left behind by more than
 * its own nearness is past, and nothing is stood out while a creature is after him.
 */
function standOut(p: Performer, r: Route, i: number, run: boolean): void {
  if (i < 0 || i >= r.points.length || !(r.stops[i] > 0) || afterHim(p) !== null || aboard(p) !== null) return;
  const at = r.points[i];
  // He is coming to it where it is the point he walks to; else a point further off than its nearness is behind him.
  const coming = p.walking && r.goal === at;
  // What the words of the stop name is looked at for the stop's seconds, once, whatever he has stood by it already.
  const sight = r.looked[i] ? null : r.sights[i];
  // Where the picture of the area itself was taken beside this stop and looks flat or up (`ownSightOf`): before he
  // goes on from it, whatever he has stood by it already, he comes to stand on the stop, the hand at his right
  // going down as he comes, and looks where that picture looks (`lookAhead`).
  if (r.owns[i] && aheadDue(p, r, i) && (coming || p.flatTo(at) <= byM(p))) {
    const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
    if (right !== undefined) askLow(p, r, right);
    // His eyes leave what the work of his hands held them on: he walks to the stop looking where he goes.
    p.gaze = null;
    if (p.flatTo(at) > p.n.passWithinM) { p.walk([at], { stop: true, run }); p.until(() => !p.walking, p.n.comeSeconds); }
    halt(p);
    lookAhead(p, r, i);
  }
  // The stop's seconds stood out already (by the work of his hands there): the look that is made last at it (`overSightOf`) is still his, before he goes on.
  if (r.lates[i] && aheadDue(p, r, i) && sight === null && r.stops[i] - stoodBy(p, r, i) <= 0 && p.flatTo(at) <= byM(p)) { halt(p); lookAhead(p, r, i); return; }
  if ((!coming && p.flatTo(at) > byM(p)) || (sight === null && r.stops[i] - stoodBy(p, r, i) <= 0)) return;
  // Where his first look there is the picture's (`firsts`), his hands and what they carry rest low for it (the lead's
  // note n3030, point 3): the hand at his right goes down as he comes to the stop, the blade hanging, and comes up
  // again as his head goes up from the picture's look.
  const framedFirst = sight !== null && r.firsts[i] !== null;
  const rightHand = HAND_NAMES.find((hand) => hand !== p.leftHand);
  if (((framedFirst && !r.framed[i]) || (aheadDue(p, r, i) && !r.lates[i])) && rightHand !== undefined) askLow(p, r, rightHand);
  lookFromUnder(p, r, i, run);
  if (p.flatTo(at) > p.n.passWithinM) { p.walk([at], { stop: true, run }); p.until(() => !p.walking, p.n.comeSeconds); }
  halt(p);
  // First, where the picture of the next place was taken beside this stop, the look where that picture looks (`lookAhead`).
  if (!r.lates[i]) lookAhead(p, r, i);
  // Where the picture of the place has his first look (n2610, point 1), the lantern stays at rest until his look up is
  // done (the lead's note n2650, point 3: the picture has no hand, and its lower left holds what lies there).
  const took = sight !== null && r.firsts[i] !== null ? false : lanternUp(p, r, `stop ${i}`, r.stops[i]);
  if (sight !== null) {
    // The head comes to it first, as far up as a head tilts; from then the look lasts as long as the layout says.
    r.looked[i] = true;
    // First what the picture of the place frames (n2610, point 1), where he has not looked at it on his climb to the
    // stop (`lookFirst`); then the head goes up. The lantern is at rest through both (n2650, point 3).
    if (framedFirst) lookFirst(p, r, i);
    p.gaze = sight;
    p.wait(p.n.aimEaseSeconds + p.n.headSettleSeconds);
    p.wait(r.stops[i]);
    p.gaze = null;
  }
  const [least, most] = p.n.lookSeconds;
  // The hand that went down for his look at an animal on the water (below) comes up as that look ends; where the
  // look that is made last at this stop is still his (`lookAhead`, hands low as well), it stays down until that
  // look has ended: a hand on its way up is not asked down anew, and would stand in the picture's view.
  const lowOn = r.lates[i] && aheadDue(p, r, i);
  const shownUp = (): void => { if (r.low !== null && r.low.shown === true && r.low.until === null) r.low.until = p.state.tick; };
  // At the foot of a climb down into water (the crossing's first stop; n2930, point 3 (4)): his look goes down at
  // the water before his feet, as far down as a head tilts, and then across, along the way he will wade, half of
  // what is left of the stop each.
  const waterY = p.state.walker.waterYM;
  const on = r.points[i + 1];
  // A climb, not a stair: the point lies a step's length or more below the point before it, and further below it than ahead of it.
  const fall = i > 0 ? r.points[i - 1][1] - at[1] : 0;
  const steep = i > 0 && fall >= p.world.sources.config.walk.stepLengthM && fall > Math.hypot(at[0] - r.points[i - 1][0], at[2] - r.points[i - 1][2]);
  if (sight === null && steep && typeof waterY === 'number' && on !== undefined && r.stops[i] - stoodBy(p, r, i) > 0) {
    const left = r.stops[i] - stoodBy(p, r, i);
    const far = Math.hypot(on[0] - p.feet[0], on[2] - p.feet[2]);
    if (far > 0) {
      const eyesOver = Math.max(0, p.state.walker.head.p[1] - waterY);
      const [ux, uz] = [(on[0] - p.feet[0]) / far, (on[2] - p.feet[2]) / far];
      // His look down at the water: the hand at his right goes down for it and the blade hangs, and comes up as he
      // looks across (n3030, point 3; MEASURED Dec 8, 2026, 3:49 AM MT, ticks 5,460 to 5,570: the hand stood right
      // of the middle of his view and the blade from there up over its middle).
      if (rightHand !== undefined) askLow(p, r, rightHand, r.low === null || r.low.until !== null);
      p.gaze = [p.feet[0] + ux * eyesOver, waterY, p.feet[2] + uz * eyesOver];
      p.wait(left / 2);
      if (!lowOn) shownUp();
      p.gaze = [on[0], p.state.walker.head.p[1], on[2]];
      p.wait(left / 2);
      p.gaze = null;
    }
  }
  for (let left = r.stops[i] - stoodBy(p, r, i); left > 0; left = r.stops[i] - stoodBy(p, r, i)) {
    const it = showsItself(p);
    // His look follows it down to the water under him: the hand at his right goes down for as long and the blade
    // hangs (`lowTick`), as at every look that goes down to a thing (n3030, point 3: "hands and what they carry rest
    // low; at most a tip shows at the frame's lower edge"; in the frame of tick 4,880 of the take of 12:04 AM MT,
    // Dec 8, the hand stood right of the middle of his view and the blade half way up to its upper edge, over the
    // water the animal swam in). It comes up as his look leaves the animal.
    if (it) { if (rightHand !== undefined && r.low === null) r.low = { hand: rightHand, from: p.state.tick, until: null, shown: true }; p.gaze = it; p.wait(Math.min(left, least)); continue; }
    if (!lowOn) shownUp();
    const before = p.state.tick;
    lookAround(p, 1);
    // While the lantern is up his look stays where it went (n2610, point 2); he looks about him once the hand is down.
    lanternDown(p, r);
    // A last look is cut short where the stop is over before it.
    if ((p.state.tick - before) * p.dt > left + most) break;
  }
  if (!lowOn) shownUp();
  p.gaze = null;
  lanternBack(p, r, took);
  // Last, where the picture of the next place was taken over a place his eyes do not come up to (`overSightOf`): the look as that picture looks, before he goes on.
  if (r.lates[i]) lookAhead(p, r, i);
  shownUp();
}

/**
 * The last stop of the way out (world/layout.json, the last area's path) and what its words name: the top of the
 * highest solid of the layout of a kind they name ("Last look back: the crown of the tree above the water"), as far
 * down as the temple has settled by then (`settled_m`). The lead's ruling of Dec 3, 2026, 3:50 PM MT: a stop on
 * the boat is held by its act, the look back for its seconds, while the boat carries him.
 */
function lastLook(p: Performer): { at: Vec3; seconds: number } | null {
  const layout = p.world.sources.layout as unknown as { areas: { unit: string; path?: { stop_s?: number; note?: string }[]; solids?: { kind?: string; centre: number[]; size: number[] }[] }[] };
  const last = layout.areas.find((a) => a.unit === p.world.table.areas[p.world.table.areas.length - 1].unit);
  const stop = [...(last?.path ?? [])].reverse().find((point) => (point.stop_s ?? 0) > 0);
  if (!stop) return null;
  const words = (stop.note ?? '').toLowerCase().split(/[^a-z]+/);
  let best: Vec3 | null = null;
  for (const a of layout.areas) for (const solid of a.solids ?? []) {
    const top = solid.centre[1] + solid.size[1] / 2;
    if (solid.kind !== undefined && words.includes(solid.kind) && (best === null || top > best[1])) best = [solid.centre[0], top, solid.centre[2]];
  }
  return best === null ? null : { at: [best[0], best[1] - sinkingOf(p.world).settledM, best[2]], seconds: stop.stop_s ?? 0 };
}

/** The middle of an alligator's body as it lies at a tick: the mean of where its pieces are, from the nose to the tip of the tail. */
export function middleOf(animal: Animal, n: AlligatorNumbers): Vec3 {
  const pieces = piecesOf(animal, n);
  const sum = pieces.reduce((at, piece) => [at[0] + piece.p[0], at[1] + piece.p[1], at[2] + piece.p[2]], [0, 0, 0]);
  return [sum[0] / pieces.length, sum[1] / pieces.length, sum[2] / pieces.length];
}

/** His look back from the boat, by performer: one look, kept from the step onto the boat to the end of the take. */
const looksBack = new WeakMap<Performer, () => Vec3>();

/**
 * The look back from the boat with the glance in it (the lead's note n2450 of Dec 4, 2026, 11:46 AM MT, point 3;
 * kit/addenda/009-the-layouts-seventh-pass.md, rule 9: the two make off along their lines as the wave comes in
 * sight). His look rests on what the last stop names (`back`). As the two make off, his head turns to the nearer of
 * them (the nearer by its nose), to the middle of its body as it lies at each tick, and stays on it until it begins
 * to go under (the lead's note n2485 of Dec 4, 2026, 2:03 PM MT, point 2); then it turns back to what it rested on.
 * While he glances, the hand that carries a thing is lowered by performer.build.glanceCarryLowerM, so that the thing
 * does not stand between his eyes and the animal: eased down with the turn of his head to it, and eased up again
 * with the turn back (the same note, points 1 and 3). The middle of the body, and not the nose: the nose goes
 * behind a trunk beside the water well before the animal is under, and the body is what there is to see. Once, and never again. Each turn is led at an even pace, eased in and out: the head's whole turn to a
 * side (performer.build.headMaxYawDeg) in the time of the shortest look (performer.build.lookSeconds), so that a
 * turn across more of his view takes that much longer and is no faster.
 */
function lookBackWithGlance(p: Performer, back: Vec3): () => Vec3 {
  const kept = looksBack.get(p);
  if (kept) return kept;
  const n = alligatorNumbers(p.world);
  const pace = p.n.headMaxYawDeg / p.n.lookSeconds[0];
  const RAD = Math.PI / 180;
  /** The way a point lies from his eyes: its heading, its rise, and how far. */
  const wayTo = (at: Vec3): [number, number, number] => {
    const eye = p.state.walker.head.p;
    const d = [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]];
    return [headingOf(d[0], d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD, Math.hypot(d[0], d[1], d[2])];
  };
  /** The way his head looks. */
  const ahead = (): [number, number] => {
    const [x, y, z, w] = p.state.walker.head.q;
    const f = [-2 * (x * z + w * y), -2 * (y * z - w * x), -(1 - 2 * (x * x + y * y))];
    return [headingOf(f[0], f[2]), Math.asin(Math.max(-1, Math.min(1, f[1]))) / RAD];
  };
  const turn = (deg: number): number => ((((deg + 180) % 360) + 360) % 360) - 180;
  let phase: 'back' | 'to' | 'from' | 'done' = 'back';
  let seen = -1;
  let led: { tick: number; from: [number, number]; ticks: number } | null = null;
  const lead = (to: Vec3): void => {
    const from = ahead();
    const [yaw, pitch] = wayTo(to);
    led = { tick: p.state.tick, from, ticks: Math.max(1, Math.ceil(Math.hypot(turn(yaw - from[0]), pitch - from[1]) / pace / p.dt)) };
  };
  /** The point his look is led to at this tick on its way to `to`: `to` itself once the turn is led out. */
  const ledTo = (to: Vec3): Vec3 => {
    if (led === null) return to;
    const share = Math.min(1, (p.state.tick - led.tick) / led.ticks);
    if (share >= 1) return to;
    const s = share * share * (3 - 2 * share);
    const [yaw, pitch, far] = wayTo(to);
    const [h, v] = [led.from[0] + turn(yaw - led.from[0]) * s, led.from[1] + (pitch - led.from[1]) * s];
    const [fx, fz] = facing(h);
    const eye = p.state.walker.head.p;
    return [eye[0] + fx * Math.cos(v * RAD) * far, eye[1] + Math.sin(v * RAD) * far, eye[2] + fz * Math.cos(v * RAD) * far];
  };
  // The hand that carries (the lead's note n2485 of Dec 4, 2026, 2:03 PM MT, points 1 and 3): the hands that hold a
  // thing as his head turns to the animal, and how much of performer.build.glanceCarryLowerM lies on them now, 0 to 1.
  let carries: HandName[] = [];
  let low = 0;
  let lowFrom = 0;
  let floatsM = Infinity;
  const ledShare = (): number => {
    if (led === null) return 1;
    const share = Math.min(1, (p.state.tick - led.tick) / led.ticks);
    return share * share * (3 - 2 * share);
  };
  const lower = (share: number): void => {
    low = share;
    for (const name of HAND_NAMES) p.lowered[name] = carries.includes(name) ? p.n.glanceCarryLowerM * share : 0;
  };
  const look = (): Vec3 => {
    const animals = p.alligators();
    if (phase === 'back') {
      // Those that make off: they have left their rest along their line, and still show.
      animals.forEach((animal, k) => { if (animal.alongM > 0 && shows(animal, n) && (seen < 0 || apart(noseOf(animal, n), p.state.walker.head.p) < apart(noseOf(animals[seen], n), p.state.walker.head.p))) seen = k; });
      if (seen < 0) return back;
      phase = 'to';
      const hands = (p.state.slots as unknown as { hands?: { hands: Record<string, { holds: string | null }> } }).hands?.hands;
      carries = HAND_NAMES.filter((name) => hands !== undefined && hands[name].holds !== null);
      lead(middleOf(animals[seen], n));
    }
    if (phase === 'to') {
      const animal = animals[seen];
      // It floats as deep as it has lain at the least since he turned to it; deeper than that, it has begun to go under.
      if (animal !== undefined) floatsM = Math.min(floatsM, animal.deepM);
      if (animal !== undefined && shows(animal, n) && !(animal.deepM > floatsM)) { lower(ledShare()); return ledTo(middleOf(animal, n)); }
      phase = 'from';
      lowFrom = low;
      lead(back);
    }
    if (phase === 'from') {
      if (led !== null && p.state.tick - led.tick < led.ticks) { lower(lowFrom * (1 - ledShare())); return ledTo(back); }
      phase = 'done';
    }
    lower(0);
    return back;
  };
  looksBack.set(p, look);
  return look;
}

/** A row of a mechanism as far as this reads it: the acts that set it off, its cues, and the walk's mark that its cues come later (src/walk/types.ts, `cuesLater`, where the table has it). */
export interface LaterRow { setOffBy: string[]; cues?: string[]; cuesLater?: true }

/**
 * The cues that are still owed: those of the mechanisms an act of the play has set off whose change comes after
 * the act, at a moment of the world's, so that the unit's own system gives them when it happens (the wave that is
 * born as the boat leaves, reaches the boat, and has passed it), and that no tick of the play has given yet. A table
 * that marks no such row owes none.
 */
export function owedLater(rows: readonly LaterRow[], events: readonly ({ kind: 'cue'; cue: string } | { kind: 'table'; act?: string } | { kind: 'setBack' | 'touch' | 'refused' })[]): string[] {
  const played = new Set<string>();
  const given = new Set<string>();
  for (const e of events) {
    if (e.kind === 'table' && e.act !== undefined) played.add(e.act);
    if (e.kind === 'cue') given.add(e.cue);
  }
  return rows.filter((row) => row.cuesLater === true && row.setOffBy.some((act) => played.has(act))).flatMap((row) => row.cues ?? []).filter((cue) => !given.has(cue));
}

/**
 * He rides on, his look held where it is, past the front of the wave: for as long as a cue of the route is still
 * owed by the world (`owedLater`) and the boat under his feet still carries him. It ends at the tick the last of
 * them is given, or where the boat has come to rest. The lead's note of Dec 3, 2026, 4:21 PM MT, point 8: "the
 * take then runs on past the front".
 */
function ridesOn(p: Performer): void {
  const rows = p.world.table.areas.flatMap((a) => a.mechanisms as LaterRow[]);
  let floor = aboard(p);
  while (floor !== null && owedLater(rows, p.events).length > 0) {
    p.wait(p.dt);
    const now = aboard(p);
    if (now === null || (now.centre[0] === floor.centre[0] && now.centre[2] === floor.centre[2])) break;
    floor = now;
  }
}

/** What the acts share: the performer, the way, and the table's walker as the route so far leaves him. */
interface Ctx { p: Performer; r: Route; want: Walker; pace?: () => void; after?: Input; ahead?: readonly Input[]; opened?: string; stays?: boolean; still?: boolean; bared?: Shape; reads?: boolean; bookRest?: BookRest }

const [STOW, HOLD] = HAND_VERBS;

/** The row of the table for an input, from the state the walk stands in. */
function rowOf(p: Performer, act: Input): ActRow | undefined {
  return actsFrom(p.world.table, p.state.walker.table.at).find((a) => a.by === 'walker' && a.verb === act.verb && a.thing === act.thing);
}

/**
 * The floor of the boat while it is carried off with him on it, or null. The points of the way ahead of him then are the
 * boat's line over the water and no places of his: he walks to none of them.
 */
function aboard(p: Performer): Shape | null {
  if (!boarding(p.world.sources, p.world.table).carried.includes(p.state.walker.table.at)) return null;
  return movingOf(p.world, p.state).flatMap((m) => m.moving.floors).find((f) => inside(f.shape, p.feet[0], p.feet[2]))?.shape ?? null;
}

/** The actions in which the spider is not after him: up in its webs, and falling or fallen. The rig's own names. */
const NOT_AFTER_HIM: readonly SpiderAction[] = ['webs', 'fall', 'fallen'];
/** The spider's action in which it comes after him up the hall. The rig's own name. */
const COMES: SpiderAction = 'come';

/** The actions through which his look is held where the whole strike will lie in it: the rear and the strike. The rig's own names. */
const REAR: SpiderAction = 'rear';
/** The spider's action in which it stands off between a strike and its next rear. The rig's own name. */
const STANDS_OFF: SpiderAction = 'standOff';
const STRIKES: readonly SpiderAction[] = [REAR, STRIKE];

/**
 * What is after him: the spider that has come down and has not fallen. His look for it, tick by tick, so that its
 * body and its eyes lie in his view before it strikes and through the strike (the lead's note of Dec 3, 2026,
 * 10:04 AM MT). While it rears and strikes his look is held still between its eyes as they stand reared and as
 * they will stand at the far end of the strike, each as he will see it from where his step back takes him
 * (`stepsBackM` from where he stands as the look begins): a lunge is over before a head has followed it.
 * Where it rears before the lantern he holds up to it (the table stands where it rears, and it shrinks from the
 * light: no strike comes of that rear), his head goes up with it, to its eyes as they stand reared, by as much as
 * the lantern is up (the cut list's line of the picture of the spider: "there it rears, and the head goes up with
 * it"). At every other time he looks it in the eyes as they stand; where a strike from there would end lower
 * than half way from the middle of his frame to its lower edge, as much lower as keeps it there.
 * Where he stands so far from it that its whole strike lies in his frame while he looks it in the eyes as they
 * stand reared (`strikeInFrame`: his far stand), he looks it in the eyes as they are drawn, tick by tick, as it
 * rears and as it strikes: his head goes up with it as it rises, by where the rig draws its eyes at that tick, and
 * the reared spider stands whole in his frame (the deputy's note n3055 of Dec 7, 2026: "make his head follow the
 * spider's eyes as it is drawn reared there, not by a stored height").
 * Its eyes are `spiderEyes` of the view. Null where nothing is after him.
 */
function afterHim(p: Performer, stepsBackM = 0): (() => Vec3) | null {
  const n = spiderNumbers(p.world);
  const eyes = (pose: Parameters<typeof spiderEyes>[1]): Vec3 => spiderEyes(p.world, pose);
  let stoodM = -1;
  const at = (): Vec3 | null => {
    const slot = p.state.slots[SPIDER] as SpiderSlot | undefined;
    if (!slot || NOT_AFTER_HIM.includes(slot.action)) return null;
    const far = eyes(spiderPose(standing(p.world, STRIKE, 0, slot.body, slot.cameM), n.strikeOutTicks, p.world));
    const offM = p.flatTo(slot.body.p);
    if (stoodM < 0) stoodM = offM;
    const head = p.state.walker.head.p;
    const flat = (to: Vec3, from: Vec3): number => Math.hypot(to[0] - from[0], to[2] - from[2]);
    const riseFrom = (from: Vec3) => (to: Vec3): number => Math.atan2(to[1] - from[1], flat(to, from));
    const half = Math.atan(viewOf(p.world).halfHigh / 2);
    const now = eyes(spiderPose(slot, p.state.tick, p.world));
    const up = eyes(spiderPose(standing(p.world, REAR, 0, slot.body, slot.cameM), n.rearRiseTicks, p.world));
    // Before the lantern, where the table has it rear: up to its eyes as they will stand reared, by as much as the
    // lantern is up in the hand at his left; until it rears, its eyes as they stand no lower than half way to his
    // frame's lower edge.
    const lit = p.state.walker.table.at === n.states.rears && slot.action !== FLINCH && slot.action !== STRIKE ? Math.min(1, Math.max(0, p.raised[p.leftHand])) : 0;
    const look = (base: number, over: Vec3): Vec3 => {
      const lifted = base + (Math.atan2(up[1] - head[1], flat(over, head)) - base) * lit;
      const aim = lit > 0 && slot.action !== REAR ? Math.min(lifted, riseFrom(head)(now) + half) : lifted;
      return [over[0], head[1] + Math.tan(aim) * flat(over, head), over[2]];
    };
    if (!STRIKES.includes(slot.action) || !(offM > 0)) return look(Math.min(riseFrom(head)(now), riseFrom(head)(far) + half), now);
    // From his far stand: its eyes as they are drawn at this tick.
    if (strikeInFrame(p.world, riseFrom(head)(up), riseFrom(head)(far))) return now;
    // Where his head will be when the strike comes: what is left of his step back, away from it.
    const leftM = Math.max(0, stoodM + stepsBackM - offM);
    const then: Vec3 = [head[0] + ((p.feet[0] - slot.body.p[0]) / offM) * leftM, head[1], head[2] + ((p.feet[2] - slot.body.p[2]) / offM) * leftM];
    const rise = riseFrom(then);
    return look((rise(up) + rise(far)) / 2, [(up[0] + far[0]) / 2, 0, (up[2] + far[2]) / 2]);
  };
  let last = at();
  if (!last) return null;
  let tick = p.state.tick;
  return () => {
    if (p.state.tick !== tick) { last = at() ?? last; tick = p.state.tick; }
    return last as Vec3;
  };
}

/** How he goes to a point while a thing is after him: backward, his eyes on it, where the point leads him away from it. */
function wary(p: Performer, after: (() => Vec3) | null, to: readonly number[]): WalkAsk {
  if (!after) return {};
  const it = after();
  return (to[0] - p.feet[0]) * (it[0] - p.feet[0]) + (to[2] - p.feet[2]) * (it[2] - p.feet[2]) < 0 ? { look: false, back: true } : {};
}

/** Walks on along the way, point by point, until `done`; where the way has no further point he waits. */
function onward(p: Performer, r: Route, done: () => boolean, run: boolean, seconds = p.n.wayOnSeconds, after: (() => Vec3) | null = null): void {
  let end = p.state.tick + Math.round(seconds / p.dt);
  while (!done()) {
    if (!p.walking && r.next < r.points.length && aboard(p) === null) {
      // A point he already stands on is not walked to.
      while (r.next < r.points.length - 1 && p.flatTo(r.points[r.next]) < p.n.passWithinM) r.next += 1;
      // The stop of the point he has come to is stood out before he goes on; the time of it is not the way's.
      const stoodFrom = p.state.tick;
      standOut(p, r, r.next - 1, run);
      backOut(p, r, run);
      end += p.state.tick - stoodFrom;
      if (done()) break;
      r.goal = r.points[r.next];
      p.walk([r.points[r.next]], { stop: r.next === r.points.length - 1, run, ...wary(p, after, r.points[r.next]) });
      r.next += 1;
    }
    if (p.state.tick >= end) throw new Missed('the state of the table did not change along the way');
    p.tick();
  }
}

/**
 * The point of the way he was walking to when the table went on (`go`: a going ends where the state changes, and
 * that is at the edge of the state's place, before its point), where he is still to make a picture's look walking,
 * along the picture's own line, on the climb ahead (`underOf`, `lookAhead`: a view of `Performer.owedViews` that
 * `climbs`), and the point lies before him still (going by it he does not turn back). He comes by that point and
 * keeps to the way's own line from it (`WalkAsk.onLine`): the picture of the causeway steps was taken over the
 * middle of the way, and from the disc's stop he went slantwise up the flight, 0.4 m beside its foot, so that the
 * paved way ran from his lower left to the door (the deputy's picture note of Dec 7, 2026, 11:16 PM MT: "the way
 * runs off to the left of the frame where the picture has it centred on the door"). -1 else.
 */
function unpassedOf(p: Performer, r: Route): number {
  const k = r.unpassed;
  r.unpassed = undefined;
  if (k === undefined || k !== r.next - 1 || r.next >= r.points.length || !p.owedViews.some((view) => view.climbs === true)) return -1;
  const [at, on] = [r.points[k], r.points[r.next]];
  if (p.flatTo(at) <= p.n.passWithinM) return -1;
  return (at[0] - p.feet[0]) * (on[0] - at[0]) + (at[2] - p.feet[2]) * (on[2] - at[2]) > 0 ? k : -1;
}

/**
 * A going: where the table's state has a place and the way has a point in it, he walks the way to that point;
 * where his feet stand in the place already he waits for the table; else he walks on until the state changes.
 * He stops at the point where an act of the hands follows, and walks through where another going does.
 */
function go(p: Performer, r: Route, act: Input, run: boolean, goesOn: boolean): void {
  // The stop of the point he has come to, or was coming to, is stood out before he goes on.
  standOut(p, r, r.next - 1, run);
  backOut(p, r, run);
  // A point he was still walking to, where a picture's look on the climb ahead asks for the way's own line (`unpassedOf`).
  let unpassed = unpassedOf(p, r);
  const from = p.state.walker.table.at;
  const changed = (): boolean => p.state.walker.table.at !== from;
  const row = rowOf(p, act);
  const places = row && row.line === undefined ? p.world.ground.places.filter((x) => x.state === row.to).map((x) => x.shape) : [];
  const within = (at: readonly number[]): boolean => places.some((s) => inside(s, at[0], at[2]));
  // What is after him holds his look as he goes.
  const after = afterHim(p);
  p.gaze = after;
  // On the boat he steps to the middle of its floor, a place the boat carries with it, and the boat brings him on.
  const boat = aboard(p);
  if (boat) {
    p.walk([boat.centre], { stop: true });
    // Once he stands in the boat he turns round to what the words of the last stop name, and the boat carries him on.
    p.until(() => changed() || !p.walking, p.n.comeSeconds);
    const back = lastLook(p);
    if (back) p.gaze = lookBackWithGlance(p, back.at);
    if (!p.until(changed, p.n.wayOnSeconds)) throw new Missed('the boat did not carry him on');
    return;
  }
  if (within(p.feet)) { if (!p.until(changed, p.n.comeSeconds)) throw new Missed('he stands in the place of the state and the table does not go on'); return; }
  let target = -1;
  for (let i = r.next; i < Math.min(r.points.length, r.next + 8) && target < 0; i += 1) if (within(r.points[i])) target = i;
  if (target < 0) { onward(p, r, changed, run, p.n.wayOnSeconds, after); return; }
  // A point of the way before the place that has a stop of its own: he comes to it, stops and stands it out, then goes on.
  for (let i = r.next; i < target && !changed(); i += 1) {
    if (!(r.stops[i] > 0) || r.stops[i] - stoodBy(p, r, i) <= 0 || after !== null) continue;
    // Where his way to that stop passes the place the picture of the area was taken from, he stops there first for that picture's look (`passLook`).
    if (passLook(p, r, i, run, changed)) return;
    p.walk(r.points.slice(unpassed >= 0 ? unpassed : r.next, i + 1), { stop: true, run, ...(unpassed >= 0 ? { onLine: true } : {}) });
    unpassed = -1;
    r.goal = r.points[i];
    r.next = i + 1;
    // Where the stop's first look is the picture's and his way to it climbs past the height the picture's camera
    // stood at (`firstEyeOf`), he stands there for that look, his eyes where the camera's stood, and then walks on
    // to the stop for his look up (the lead's note n3030, point 4: the look that stood farthest from its picture's camera).
    const eyeY = r.looked[i] || r.framed[i] || r.sights[i] === null || r.firsts[i] === null ? null : r.firstEyes[i];
    const below = eyeY !== null && p.state.walker.head.p[1] < eyeY;
    const rose = (): boolean => below && eyeY !== null && p.state.walker.head.p[1] >= eyeY && p.flatTo(r.points[i]) > p.n.passWithinM;
    if (!p.until(() => changed() || !p.walking || rose(), p.n.wayOnSeconds)) throw new Missed('he did not come to the stop of the way');
    if (!changed() && p.walking && rose()) {
      halt(p);
      lookFirst(p, r, i);
      p.gaze = null;
      p.walk([r.points[i]], { stop: true, run });
      if (!p.until(() => changed() || !p.walking, p.n.wayOnSeconds)) throw new Missed('he did not come to the stop of the way');
    }
    // Where the table has gone on as he came, what it asks there is played first; the stop is stood out when he goes on from it.
    if (changed()) return;
    standOut(p, r, i, run);
  }
  if (changed()) return;
  // Where the way on passes the place the picture of the area was taken from, he stops there for that picture's look (`passLook`).
  if (after === null && passLook(p, r, target, run, changed)) return;
  p.walk(r.points.slice(unpassed >= 0 ? unpassed : r.next, target + 1), { stop: !goesOn, run, ...wary(p, after, r.points[target]), ...(unpassed >= 0 ? { onLine: true } : {}) });
  r.goal = r.points[target];
  r.next = target + 1;
  // Unhurried and with nothing after him, he looks at what stands beside the way as he goes.
  const looks = after === null && !run ? looksOnTheWay(p, r.points[target]) : null;
  const came = p.until(() => { looks?.look(); return changed() || !p.walking; }, p.n.wayOnSeconds);
  looks?.end();
  if (!came) throw new Missed('he did not come to the place of the state');
  // The table went on before he came to the point: the next going knows of it (`unpassedOf`).
  if (changed() && p.walking && p.flatTo(r.points[target]) > p.n.passWithinM) r.unpassed = target;
  if (!changed()) onward(p, r, changed, run, p.n.comeSeconds, after);
}

/**
 * Through the gap of the round door, which is hardly wider than he is. He does not aim at the gap from along the wall:
 * he slows, comes to the gap's line a body's width before the gap, where he can stand clear of the wall's end and of the
 * door, turns into the gap there and goes through on its line, at a stroll.
 */
function squeeze(c: Ctx, done: () => boolean, run: boolean): void {
  const { p, r } = c;
  const slow = p.n.strollShare01;
  const before = gapPoint(p.world.sources, p.world.sources.config.walk.bodyWidthM);
  const on = r.gap.filter((at) => r.points.indexOf(at) >= 0).slice(1);
  p.gaze = null;
  if (on.length === 0) { settle(p, r); if (!done()) onward(p, r, done, run); return; }
  // He comes to the gap's line from further out, clear of the end of the wall before it: along the wall as the way
  // leads, to a stand a body's width back from where he stops before the gap and a body's width out to the side he
  // comes from; from that stand, slowed, on a line in to where he stops before the gap.
  const body = p.world.sources.config.walk.bodyWidthM;
  const middle = gapPoint(p.world.sources, 0);
  const along = Math.hypot(middle[0] - before[0], middle[2] - before[2]);
  const [ux, uz] = [(middle[0] - before[0]) / along, (middle[2] - before[2]) / along];
  const side = (p.feet[0] - before[0]) * -uz + (p.feet[2] - before[2]) * ux < 0 ? -1 : 1;
  const from: Vec3 = [before[0] + (side * -uz - ux) * body, before[1], before[2] + (side * ux - uz) * body];
  const lead = r.points.slice(r.next, Math.max(r.next, r.points.indexOf(r.gap[0])));
  p.walk([...lead, from], { stop: true, run });
  if (!p.until(() => done() || !p.walking, p.n.wayOnSeconds)) throw new Missed('he did not come along the wall to the gap of the round door');
  if (done()) return;
  p.walk([before], { stop: true, share: slow, onLine: true });
  if (!p.until(() => done() || !p.walking, p.n.wayOnSeconds)) throw new Missed('he did not come before the gap of the round door');
  if (done()) return;
  r.next = r.points.indexOf(on[on.length - 1]) + 1;
  r.goal = on[on.length - 1];
  p.walk(on, { stop: false, share: slow, onLine: true });
  if (!p.until(() => done() || !p.walking, p.n.wayOnSeconds)) throw new Missed('he did not come through the gap of the round door');
  if (!done()) onward(p, r, done, run);
}

/** Before an act of the hands: he comes to the point he was walking to where it is a step away, and stops where he is otherwise. */
function settle(p: Performer, r: Route): void {
  if (p.walking && r.goal && p.flatTo(r.goal) <= 1) { p.until(() => !p.walking, 20); }
  halt(p);
}

/** He stops where he is: the way is dropped and the speed braked out. */
function halt(p: Performer): void {
  p.walk([]);
  p.until(() => p.feetStill, 6);
}

/** How far the head is lowered for a reach to a height: by what the height lies below his hips, no further than he bends; not at all where it does not. */
function bendOf(p: Performer, y: number): number {
  const above = y - p.feet[1];
  return above < p.n.bendBelowM ? Math.min(p.n.duckM, p.n.bendBelowM - above) : 0;
}

/** Lowers the head for a reach that goes below the hips, and raises it after. */
function bendFor(p: Performer, y: number): void {
  p.duckM = bendOf(p, y);
}

/** A hand goes to a point and stays until the state has it within `withinM` of it. */
function handTo(p: Performer, hand: HandName, at: Vec3 | (() => Vec3), withinM: number, slow = 1): void {
  const where = (): Vec3 => (typeof at === 'function' ? at() : at);
  p.reach(hand, at, { slow });
  if (!p.until(() => !p.handBusy(hand) && apart(p.handAt(hand), where()) <= withinM && p.handSpeed(hand) < 0.15, 8)) throw new Missed(`the ${hand} hand did not come within ${withinM.toFixed(2)} m of where it reached`);
}

/**
 * Puts a thing away where it rides: the hand goes to the place and opens there. An alligator that shows itself on
 * the water of the place he stands in as he does it has his eyes, wherever it lies, and his body comes round after
 * his head (`showsItself`; config/showcase.json, the big alligator: "its eyes shine once more in the crossing, off
 * to one side": it comes up behind his back there as he stands to put his tools away, and a walker who looked on
 * at the steps before him never saw it). His look is his own again once the thing rides.
 */
function stow(p: Performer, thing: string, ask: { rest?: boolean } = {}): void {
  const hand = handsOf(p).hands.main.holds === thing ? 'main' : 'other';
  const ride = (): Vec3 => handsOf(p).rides[thing];
  if (!ride()) throw new Missed(`\`${thing}\` rides nowhere`);
  const was = p.gaze;
  // It may come up while his hand is on its way: asked again at each step of the putting away.
  const turn = (): void => { if (was !== null) return; const it = showsItself(p); if (it !== null) p.gaze = it; };
  turn();
  handTo(p, hand, ride, handsBuild(p.world).stowReachM * p.n.gripWithin01, 1.2);
  turn();
  p.grip(hand, false);
  p.wait(0.3 + 0.2 * p.stream('stow').next());
  turn();
  // Where the same hand takes a thing next from where he stands (`takesNext`), it goes on from here to that thing:
  // it does not come up to its rest between the two.
  if (ask.rest !== false) p.reach(hand, null);
  p.gaze = was;
}

/**
 * True where the act after this one takes, with the hand that holds `thing` now, a thing of one hand that lies
 * within a step and an arm of where he stands. There the hand that puts `thing` away goes from where the thing
 * rides straight to what it takes: between the two it came up to its rest and lay, fingers spread, across the lower
 * edge of his look down at the idol for the better part of a second, the blade put away and the idol not yet taken
 * (SEEN and MEASURED Dec 8, 2026, 12:34 PM MT: ticks 34,090 to 34,130; the lead's note n3030, point 3: "hands and
 * what they carry rest low; at most a tip shows at the frame's lower edge").
 */
function takesNext(c: Ctx, thing: string): boolean {
  const p = c.p;
  const next = (c.ahead ?? [])[0];
  if (next === undefined || next.verb !== 'take' || next.thing === undefined) return false;
  const tool = p.world.table.tools.find((t) => t.id === next.thing);
  if (tool === undefined || tool.hands >= 2 || p.state.walker.table.tools[next.thing] !== 'found') return false;
  if (!holders(p, thing).includes(handFor(p, next.thing))) return false;
  return p.flatTo(gripOf(p, next.thing)) <= p.world.sources.config.walk.stepLengthM + p.n.armReachM;
}

/** Draws a thing from where it rides: the hand goes there, closes, and lifts it out. */
function hold(p: Performer, thing: string): void {
  const hand = handFor(p, thing);
  handTo(p, hand, () => gripOf(p, thing), handsBuild(p.world).reachM * p.n.gripWithin01);
  p.grip(hand, true);
  p.wait(0.25 + 0.2 * p.stream('hold').next());
  p.reach(hand, null, { slow: 1.3 });
}

/** The hands that hold a thing. */
const holders = (p: Performer, thing: string): HandName[] => HAND_NAMES.filter((h) => handsOf(p).hands[h].holds === thing);

/** Sets a thing down on the floor before him, within reach: the hands lower it, one a little ahead of the other, and open. */
function setDown(p: Performer, thing: string): void {
  const hands = holders(p, thing);
  if (hands.length === 0) throw new Missed(`no hand holds \`${thing}\``);
  const [fx, fz] = facing(p.state.walker.rig.yawDeg);
  const [rx, rz] = facing(p.state.walker.rig.yawDeg - 90);
  const low = p.feet[1] + 0.25;
  // A thing of two hands goes down as far before his feet as he stops from a thing to reach it
  // (performer.build.standOffM): there it stands well inside his frame as he sets it down and as he bends for it
  // again, and he takes it up without a step (the look of the lead's note n2930, point 3 (5): nearer his feet it
  // lay at the frame's lower edge, further down than a head tilts).
  const ahead = hands.length > 1 ? p.n.standOffM : 0.42;
  bendFor(p, low);
  p.gaze = [p.feet[0] + fx * Math.max(0.5, ahead), low, p.feet[2] + fz * Math.max(0.5, ahead)];
  hands.forEach((hand, i) => {
    const side = (hand === 'main' ? 1 : -1) * (hands.length > 1 ? 0.16 : 0.1);
    const at: Vec3 = [p.feet[0] + fx * ahead + rx * side, low, p.feet[2] + fz * ahead + rz * side];
    p.reach(hand, at, { slow: 1.5 + 0.2 * i });
    if (i === 0 && hands.length > 1) p.wait(0.12);
  });
  for (const hand of hands) p.settled(hand, 8);
  for (const hand of hands) { p.grip(hand, false); p.wait(0.08); }
  p.wait(0.3);
  p.duckM = 0;
  hands.forEach((hand, i) => { p.reach(hand, null); if (i === 0) p.wait(0.2); });
  p.gaze = null;
}

/** Picks up a thing that lies or stands within reach: with its hand, or with both for a thing of two hands. */
function pickUp(p: Performer, thing: string): void {
  const tool = p.world.table.tools.find((t) => t.id === thing);
  if (!tool) throw new Missed(`\`${thing}\` is no thing of the table`);
  const at = gripOf(p, thing);
  if (p.flatTo(at) > p.n.standOffM) { p.gaze = at; p.walk([[at[0] + ((p.feet[0] - at[0]) / p.flatTo(at)) * p.n.standOffM, at[2] + ((p.feet[2] - at[2]) / p.flatTo(at)) * p.n.standOffM]]); p.arrive(40); }
  if (tool.hands < 2) { bendFor(p, at[1]); takeThing(p, thing); p.duckM = 0; return; }
  bendFor(p, at[1]);
  lookAt(p, at, 0.5);
  const yaw = headingOf(at[0] - p.feet[0], at[2] - p.feet[2]);
  const [rx, rz] = facing(yaw - 90);
  const reachM = handsBuild(p.world).reachM;
  HAND_NAMES.forEach((hand, i) => {
    const side = hand === 'main' ? 0.14 : -0.14;
    p.reach(hand, [at[0] + rx * side, at[1] + 0.03 * i, at[2] + rz * side], { slow: 1 + 0.25 * i });
    if (i === 0) p.wait(0.15);
  });
  for (const hand of HAND_NAMES) p.settled(hand, 8);
  for (const hand of HAND_NAMES) { p.grip(hand, true); p.wait(0.07); }
  // Both hands are closed on it now; the hand that closed first closes again so that the grip counts with both shut.
  if (holders(p, thing).length < 2) { p.grip('main', false); p.wait(0.1); p.grip('main', true); p.wait(0.1); }
  if (holders(p, thing).length < 2) throw new Missed(`both hands closed on \`${thing}\` within ${reachM} m and do not hold it`);
  p.wait(0.3);
  p.duckM = 0;
  HAND_NAMES.forEach((hand, i) => { p.reach(hand, null, { slow: 1.7 }); if (i === 0) p.wait(0.1); });
  for (const hand of HAND_NAMES) p.settled(hand, 8);
  p.gaze = null;
}

/**
 * What he looks at on a walk of some length (the lead's rulings n2135 and n2150, point 3: on the way he looks at
 * things, the water, the trunks, his footing, and his speed changes). `look` is called before every tick of such a
 * walk, `end` after it. Between two looks his eyes are on the way ahead, as on any walk. A look is at one of three
 * things, taken in turn from a start the seed draws, each only where it is there: what stands tall to a side of the
 * way ahead of him (a trunk), the open water to a side of the way, the floor some steps before his feet. He walks
 * slower while he looks aside, and a little slower or faster after each look. No look begins where he is nearly at
 * `to`: there he looks at what he comes to. No look lands on a near plain face (the lead's note n2260, point 2): a
 * trunk is looked at from so far that it fills a small share of his view, and the water where nothing near stands
 * in the way. Which thing comes next, the side of the last look at the water and the trunks he has looked at stay
 * with him from one leg of a walk to the next (`Performer.wayLooks`). A look aside is checked so along its whole
 * span (the lead's note n2340, point 4): where a near plain face comes into it, he turns to the next thing or the
 * look ends early. As he passes a carved head that stands upright beside the way he looks at it, once in its unit
 * (the lead's note n2340, point 5). He keeps a record of each look he begins here, with its kind and the ticks he
 * begins it and lets it go at (`Performer.wayLooks.log`): the tests judge his looks aside by it; it is no part of
 * the take. Every number is of performer.build.
 */
function looksOnTheWay(p: Performer, to: readonly number[], standM = 0): { look: () => void; end: () => void } {
  const s = p.stream('way');
  const n = p.n;
  const walk = p.world.sources.config.walk;
  const between = ([least, most]: readonly [number, number]): number => least + (most - least) * s.next();
  const ticksOf = (seconds: number): number => Math.round(seconds / p.dt);
  const farTo = (at: readonly number[]): number => Math.hypot(at[0] - p.feet[0], at[at.length - 1] - p.feet[2]);
  const kept = (p.wayLooks ??= { turn: Math.floor(3 * s.next()), side: s.next() < 0.5 ? 1 : -1, seen: new Set<Shape>(), heads: new Set<string>(), held: new Set<string>(), log: [] });
  let was: Vec3 = [...p.feet];
  let heading: [number, number] | null = null;
  // How fast his feet go over the ground at this tick, in metres a second.
  let pace = 0;
  // Of a picture's look he climbs to (`underOf`): the place its camera stood at, while the look lasts.
  let climb: Vec3 | null = null;
  let mine: Vec3 | (() => Vec3) | null = null;
  // Of a look aside (at a trunk, at the water): the point, the trunk itself, the tick it began at, and whether it is one he turned to from a look cut short.
  let aside: { at: Vec3; own: Shape | null; from: number; second: boolean } | null = null;
  let own: Shape | null = null;
  let until = 0;
  let next = p.state.tick + ticksOf(between(n.wayLookFirstSeconds));
  const halfView = Math.atan(viewOf(p.world).halfWide);
  /**
   * What of his view the solids fill as he looks at a point, as a share of its width: those that stand over his
   * eyes and no further than the far end of wayTrunkFarM. Infinity where one of them fills more than
   * wayLookSolidMostShare01 of it, or where one other than `own` stands between him and the point.
   */
  const filled = (at: Vec3, own: Shape | null): number => {
    const head = p.state.walker.head.p;
    const toAt = Math.atan2(at[0] - head[0], at[2] - head[2]);
    const farAt = Math.hypot(at[0] - head[0], at[2] - head[2]);
    const spans: [number, number][] = [];
    for (const shape of p.solids()) {
      const [half, high] = shape.kind === 'box' ? [Math.max(shape.size[0], shape.size[2]) / 2, shape.size[1]] : [shape.radiusM, shape.heightM];
      if (shape.centre[1] + high / 2 < head[1]) continue;
      const d: [number, number] = [shape.centre[0] - head[0], shape.centre[2] - head[2]];
      const far = Math.hypot(d[0], d[1]);
      if (far - half > n.wayTrunkFarM[1]) continue;
      const wide = far <= half ? Math.PI : Math.asin(half / far);
      const turn = Math.atan2(d[0], d[1]) - toAt;
      const off = Math.atan2(Math.sin(turn), Math.cos(turn));
      const [lo, hi] = [Math.max(-halfView, off - wide), Math.min(halfView, off + wide)];
      if (hi <= lo) continue;
      if (hi - lo > n.wayLookSolidMostShare01 * 2 * halfView) return Infinity;
      if (shape !== own && lo < 0 && hi > 0 && far - half < farAt) return Infinity;
      spans.push([lo, hi]);
    }
    spans.sort((x, y) => x[0] - y[0]);
    let sum = 0;
    let end = -halfView;
    for (const [lo, hi] of spans) { if (hi > end) { sum += hi - Math.max(lo, end); end = hi; } }
    return sum / (2 * halfView);
  };
  // What stands tall to a side of the way ahead: the nearest he has not looked at yet that fills no more of his view than a look may, a little over his eyes.
  const tall = (h: [number, number]): Vec3 | null => {
    const head = p.state.walker.head.p;
    const [offLeast, offMost] = n.wayTrunkOffDeg;
    const [farLeast, farMost] = n.wayTrunkFarM;
    let best: Shape | null = null;
    let bestFar = Infinity;
    for (const shape of p.solids()) {
      if (kept.seen.has(shape)) continue;
      const [wide, high] = shape.kind === 'box' ? [Math.max(shape.size[0], shape.size[2]), shape.size[1]] : [2 * shape.radiusM, shape.heightM];
      if (high < n.wayTrunkTallTimes * wide || shape.centre[1] + high / 2 < head[1] + walk.eyeHeightM) continue;
      const d: [number, number] = [shape.centre[0] - head[0], shape.centre[2] - head[2]];
      const far = Math.hypot(d[0], d[1]);
      if (far - wide / 2 < farLeast || far > farMost || far >= bestFar) continue;
      // So far off that it fills no more of his view than a trunk may.
      if (Math.asin(wide / 2 / far) > n.wayTrunkMostShare01 * halfView) continue;
      // Ahead and to a side of the way he goes.
      const along = (d[0] * h[0] + d[1] * h[1]) / far;
      if (along > Math.cos((offLeast * Math.PI) / 180) || along < Math.cos((offMost * Math.PI) / 180)) continue;
      if (filled([shape.centre[0], head[1], shape.centre[2]], shape) === Infinity) continue;
      best = shape;
      bestFar = far;
    }
    if (best === null) return null;
    kept.seen.add(best);
    own = best;
    return [best.centre[0], head[1] + between(n.wayTrunkOverEyesM), best.centre[2]];
  };
  // The open water to a side of the way, some steps ahead: on the side he did not look to last, else on the other; of the places tried, the one where the least stands in his view.
  const water = (h: [number, number]): Vec3 | null => {
    const tried = ([least, most]: readonly [number, number]): number[] => [least, (least + most) / 2, most];
    for (const sideways of [kept.side, -kept.side]) {
      let best: Vec3 | null = null;
      let least = Infinity;
      for (const ahead of tried(n.wayWaterAheadM)) {
        for (const aside of tried(n.wayWaterAsideM)) {
          const [x, z] = [p.feet[0] + h[0] * ahead - h[1] * sideways * aside, p.feet[2] + h[1] * ahead + h[0] * sideways * aside];
          const y = p.openWaterAt(x, z);
          if (y === null) continue;
          const fills = filled([x, y, z], null);
          if (fills < least) { least = fills; best = [x, y, z]; }
        }
      }
      if (best !== null) { kept.side = -sideways; own = null; return best; }
    }
    return null;
  };
  // His footing: the floor some steps before his feet, as he goes.
  const footing = (): (() => Vec3) => {
    const ahead = between(n.wayFootingAheadM);
    return () => { const h = heading ?? [0, 0]; return [p.feet[0] + h[0] * ahead, p.feet[1], p.feet[2] + h[1] * ahead]; };
  };
  const end = (): void => {
    // His record of the look: the tick he lets it go at.
    const last = kept.log[kept.log.length - 1];
    if (mine !== null && last !== undefined && last.until < 0) last.until = p.state.tick;
    if (mine !== null && p.gaze === mine) p.gaze = null;
    mine = null;
    aside = null;
    climb = null;
    p.paceNow = 1;
    p.carryHigh = false;
  };
  // The carved heads that stand upright beside the causeway, as world/layout.json has them (the solids of the kind `statue` of the unit the note names, taller than they are wide), each with the unit of its area.
  const heads = carvedHeads(p.world).map((x) => ({ unit: 'causeway', centre: x.centre, size: x.size }));
  /**
   * The carved head he comes past next (the lead's note n2340, point 5: one look at a carved head as he passes it):
   * of those ahead of him in units where he has looked at none on the way, no further off than the far end of
   * wayTrunkFarM and not yet further off his way than the far end of wayTrunkOffDeg, the one that first stands as
   * far off his way as the middle of wayTrunkOffDeg. `untilM`: how far he has to go until it does, 0 or under where
   * it does now. He looks at the middle of its upper half. None where a near plain face would be in the look.
   */
  const carved = (h: [number, number]): { at: Vec3; unit: string; untilM: number } | null => {
    const [least, most] = n.wayTrunkOffDeg.map((deg) => (deg * Math.PI) / 180);
    let best: { at: Vec3; unit: string; untilM: number } | null = null;
    for (const head of heads) {
      if (kept.heads.has(head.unit)) continue;
      const d: [number, number] = [head.centre[0] - p.feet[0], head.centre[2] - p.feet[2]];
      const along = d[0] * h[0] + d[1] * h[1];
      const beside = Math.abs(d[0] * h[1] - d[1] * h[0]);
      if (along <= 0 || Math.hypot(d[0], d[1]) > n.wayTrunkFarM[1] || Math.atan2(beside, along) > most) continue;
      const untilM = along - beside / Math.tan((least + most) / 2);
      if (best !== null && untilM >= best.untilM) continue;
      const at: Vec3 = [head.centre[0], head.centre[1] + head.size[1] / 4, head.centre[2]];
      if (untilM <= 0 && filled(at, null) === Infinity) continue;
      best = { at, unit: head.unit, untilM };
    }
    return best;
  };
  // The thing he carries in both hands, as a thing to look at (the lead's note n2410, point 2): its middle, where it is at each tick; once in the take for each such thing.
  // It is due once he has carried it for as long as the longest look of a stop and the longest gap between two looks last, and not before: he looked at it as he took it up.
  const heldDue = (id: string, tick: number): boolean => !kept.held.has(id) && p.holding !== null && p.holding.id === id && (tick - p.holding.from) * p.dt >= n.lookSeconds[1] + n.wayLookGapSeconds[1];
  /**
   * The look at the thing he carries has its own place in time (the lead's note n2930, point 3 (5)): it begins once
   * it is due, where a look may begin at all, and waits for no turn among the looks at what stands tall, which go
   * on in their turn as before. As short as a look at his footing; begun only where the leg he walks is long
   * enough for the whole of it, so that no act at the leg's end cuts it short.
   */
  const beginHeld = (id: string, tick: number): void => {
    kept.held.add(id);
    const at = (): Vec3 => { const pose = handsOf(p).things[id]?.pose; return pose ? [pose.p[0], pose.p[1], pose.p[2]] : [p.feet[0], p.feet[1], p.feet[2]]; };
    mine = at;
    p.gaze = at;
    // For this one look he lifts it before his chest, into his view (performer.build.carryLowerM is taken off his hands until the look ends).
    p.carryHigh = true;
    aside = null;
    p.paceNow = between(n.wayLookFootingPaceTimes);
    until = tick + ticksOf(between(n.wayLookFootingSeconds));
    kept.log.push({ tick, until: -1, kind: 'held' });
  };
  /**
   * Begins the next look in turn that is there, from the kind `kept.turn` on; `second` where he turns to it from a
   * look cut short. While both of his hands carry one thing before his chest (the stone disc) he looks down at
   * nothing beside or below him (the lead's note n2410, point 1): the thing would fill his view, and the look would
   * show neither the water nor his footing. Then his looks in turn go to what stands tall alone; the one look at the
   * thing he carries itself, as short as a look at his footing (the same note, point 2), has its own time
   * (`beginHeld`).
   */
  const begin = (h: [number, number], tick: number, seconds: number, second: boolean): void => {
    const held = p.carried();
    for (let i = 0; i < 3 && mine === null; i += 1) {
      const kind = (kept.turn + i) % 3;
      if (held !== null && kind !== 0) continue;
      const at = kind === 0 ? tall(h) : kind === 1 ? water(h) : footing();
      if (at === null) continue;
      const short = typeof at === 'function';
      mine = at;
      p.gaze = at;
      aside = typeof at === 'function' ? null : { at, own, from: tick, second };
      p.paceNow = between(short ? n.wayLookFootingPaceTimes : n.wayLookAsidePaceTimes);
      until = tick + ticksOf(short ? between(n.wayLookFootingSeconds) : seconds);
      kept.log.push({ tick, until: -1, kind: kind === 0 ? 'trunk' : kind === 2 ? 'footing' : 'water' });
      kept.turn = kind + 1;
    }
  };
  /**
   * The look where the picture of the next place looks, where he has not made it standing at the stop it was taken
   * beside (`lookAhead`: he does not stand for it with one thing in both hands; the lead's note n3030, point 1:
   * "Nobody stands still holding a heavy stone"): he makes it walking, as he passes the place that picture was taken from, the thing carried low
   * (performer.build.carryLowerM; the same note, point 3: "hands and what they carry rest low"). Quality first (the
   * lead's notes n3040, point 3, and n3044: "take the worst place of your own area beside its approved picture and
   * mend that"): the picture of the gate was taken from the causeway's deck, and from there he had no look at the
   * temple's front at all, his eyes on the deck before his feet. His eyes go along the picture's own line of sight:
   * to what its camera looks at until he is by the camera's place, then to the point of that line as far before
   * him as that lay before the camera. As long as a longest look of a stop (performer.build.lookSeconds), slower
   * as at any look aside; it begins so that his head has come to it as he is by the place (aimEaseSeconds and
   * headSettleSeconds before it), and as the look at a carved head he passes it waits for no turn and no gap: it
   * has its place. Not where the leg he walks is too short for the whole of it, nor through a solid; and it is
   * owed no longer once he is past the place by more than he walks in such a look.
   */
  const picture = (h: [number, number], tick: number): boolean => {
    if (p.carried() === null) return false;
    const seconds = n.lookSeconds[1];
    const reach = walk.walkSpeedMps * seconds;
    for (let k = 0; k < p.owedViews.length; k += 1) {
      const { from, at: on, climbs } = p.owedViews[k];
      const d: [number, number] = [from[0] - p.feet[0], from[2] - p.feet[2]];
      const along = d[0] * h[0] + d[1] * h[1];
      if (Math.hypot(d[0], d[1]) > reach) { if (along < 0) { p.owedViews.splice(k, 1); k -= 1; } continue; }
      if (along > walk.walkSpeedMps * (n.aimEaseSeconds + n.headSettleSeconds)) continue;
      // Where he climbs to the height the picture was taken at, it waits until his eyes are no further under the camera's than a step is long (`underOf`).
      if (underOf(p, from)) continue;
      const far = apart(from, on);
      if (!(far > 0)) continue;
      const u: Vec3 = [(on[0] - from[0]) / far, (on[1] - from[1]) / far, (on[2] - from[2]) / far];
      const at = (): Vec3 => {
        const eyes = p.state.walker.head.p;
        const t = Math.max(0, (eyes[0] - from[0]) * u[0] + (eyes[1] - from[1]) * u[1] + (eyes[2] - from[2]) * u[2]) + far;
        return [from[0] + u[0] * t, from[1] + u[1] * t, from[2] + u[2] * t];
      };
      // The one he climbs to (`underOf`): the legs of a flight are short and he climbs them slower than he walks, so
      // what is left of the leg is read at his own pace, and it must hold his head's way to the look and a least
      // look; it lasts while his eyes pass the camera's height, from a step under it to a step over it, or to the leg's end.
      const left = climbs === true && pace > 0 ? (farTo(to) - standM) / pace : 0;
      if (climbs === true ? left < n.aimEaseSeconds + n.headSettleSeconds + n.lookSeconds[0] : farTo(to) - standM < walk.walkSpeedMps * (seconds + n.wayLookSeconds[0])) continue;
      if (!clearTo(p, at())) continue;
      p.owedViews.splice(k, 1);
      mine = at;
      p.gaze = at;
      aside = null;
      p.paceNow = between(n.wayLookAsidePaceTimes);
      until = climbs === true ? Infinity : tick + ticksOf(seconds);
      climb = climbs === true ? from : null;
      kept.log.push({ tick, until: -1, kind: 'picture' });
      return true;
    }
    return false;
  };
  const look = (): void => {
    const feet = p.feet;
    const moved = Math.hypot(feet[0] - was[0], feet[2] - was[2]);
    if (moved > p.n.arriveWithinM * p.dt) heading = [(feet[0] - was[0]) / moved, (feet[2] - was[2]) / moved];
    pace = moved / p.dt;
    was = [...feet];
    const tick = p.state.tick;
    if (mine !== null) {
      // A look aside is held to the end only while no near plain face comes into it (the lead's note n2340, point 4):
      // it is checked at every tick as it was where it began. Where one comes in before the look has lasted as long
      // as the shortest look does (the low end of wayLookFootingSeconds), he turns to the next thing in turn, once;
      // later than that the look ends early.
      const faced = aside !== null && filled(aside.at, aside.own) === Infinity;
      if (tick < until && p.gaze === mine && !faced && !(climb !== null && underOf(p, climb, -1))) return;
      const turns = faced && aside !== null && !aside.second && heading !== null && p.walking && (tick - aside.from) * p.dt < n.wayLookFootingSeconds[0];
      const left = (until - tick) * p.dt;
      end();
      if (turns && heading !== null && farTo(to) >= walk.walkSpeedMps * (left + n.wayLookSeconds[0])) {
        begin(heading, tick, left, true);
        if (mine !== null) return;
      }
      // After a look he goes on a little slower or faster than before it.
      p.paceNow = between(n.wayAfterLookPaceTimes);
      next = tick + ticksOf(between(n.wayLookGapSeconds));
      return;
    }
    if (p.gaze !== null || heading === null || !p.walking) return;
    // First the look he owes to the picture of the next place, as he passes where it was taken (`picture`).
    if (picture(heading, tick)) return;
    const head = carved(heading);
    if (head !== null && head.untilM <= 0) {
      // As he passes a carved head he looks at it, once in its unit: no shorter than the longest look beside the way, no longer than the longest look of a stop.
      const long = n.wayLookSeconds[1] + (n.lookSeconds[1] - n.wayLookSeconds[1]) * s.next();
      if (farTo(to) >= walk.walkSpeedMps * (long + n.wayLookSeconds[0])) {
        kept.heads.add(head.unit);
        kept.log.push({ tick, until: -1, kind: 'head' });
        mine = head.at;
        p.gaze = head.at;
        // On a near plain face it ends early; he does not turn from it to another thing.
        aside = { at: head.at, own: null, from: tick, second: true };
        p.paceNow = between(n.wayLookAsidePaceTimes);
        until = tick + ticksOf(long);
        return;
      }
    }
    if (tick < next) return;
    // He keeps his look for a carved head that comes beside him, on this leg and far enough before its end, before another look and the least gap after it would be over.
    // The thing he carries in both hands, once it is due: in its own time, before the looks in turn; and before he
    // keeps his look for a carved head, where the whole of this look and the least gap after it are over before
    // that head comes beside him.
    const held = p.carried();
    const heldNow = held !== null && heldDue(held, tick) && farTo(to) - standM >= walk.walkSpeedMps * (n.wayLookFootingSeconds[1] + n.wayLookSeconds[0]);
    if (held !== null && heldNow && (head === null || head.untilM >= walk.walkSpeedMps * (n.wayLookFootingSeconds[1] + n.wayLookGapSeconds[0]))) { beginHeld(held, tick); return; }
    if (head !== null && head.untilM < walk.walkSpeedMps * (n.wayLookSeconds[1] + n.wayLookGapSeconds[0]) && farTo(to) - head.untilM >= walk.walkSpeedMps * (n.lookSeconds[1] + n.wayLookSeconds[0])) return;
    if (held !== null && heldNow) { beginHeld(held, tick); return; }
    const seconds = between(n.wayLookSeconds);
    if (farTo(to) < walk.walkSpeedMps * (seconds + n.wayLookSeconds[0])) return;
    begin(heading, tick, seconds, false);
    // Where there is nothing to look at now (he carries a thing in both hands and nothing stands tall beside the way), he looks again after the gap between two looks.
    if (mine === null) {
      next = tick + ticksOf(between(n.wayLookGapSeconds));
      // Where the thing he carries comes due before that gap is over, the gap ends at the tick it is due: no look
      // was begun here, so the least gap since his last look is over already, and the look at the carried thing
      // waits for no turn (the lead's note n2930, point 3 (5)).
      if (held !== null && !kept.held.has(held) && p.holding !== null && p.holding.id === held) {
        let due = Math.max(tick, p.holding.from);
        while (!heldDue(held, due)) due += 1;
        if (due > tick) next = Math.min(next, due);
      }
    }
  };
  return { look, end };
}

/**
 * He comes to a thing along the way (the lead's ruling of Dec 3, 2026, 10:51 PM MT: after the cut and his looks he
 * goes on and does not turn back): the points of the way that lie before the thing, each nearer to it than the one
 * before and than he stands, and none inside it, are walked first and are behind him from then. Without this the way's
 * next point stays one he has come past on a straight line to the thing, and he walks back to it when he goes on.
 */
function alongTo(p: Performer, r: Route, shape: Shape, standM = 0): void {
  const gap = (at: readonly number[]): number => gapTo(shape, at[0], at[2]);
  let last = r.next - 1;
  let nearest = gap(p.feet);
  while (last + 1 < r.points.length && gap(r.points[last + 1]) > standM && gap(r.points[last + 1]) < nearest) { last += 1; nearest = gap(r.points[last]); }
  if (last < r.next) return;
  p.walk(r.points.slice(r.next, last + 1), { stop: false });
  r.goal = r.points[last];
  r.next = last + 1;
  // On the way to it he looks at what stands beside the way; near it, at the thing itself.
  const looks = p.gaze === null ? looksOnTheWay(p, shape.centre, standM) : null;
  p.until(() => { looks?.look(); return !p.walking; }, p.n.comeSeconds);
  looks?.end();
}

/**
 * True where the way goes on behind him as he stands before a thing: what he does to it done, he backs away from
 * it at once (addendum 008, rule 10: the cut webs) and waits for nothing.
 */
function backsAway(p: Performer, r: Route, shape: Shape): boolean {
  const on = r.points[r.next];
  if (!on) return false;
  return (on[0] - p.feet[0]) * (shape.centre[0] - p.feet[0]) + (on[2] - p.feet[2]) * (shape.centre[2] - p.feet[2]) < 0;
}

/** The place on the line of the way (its points joined, one to the next) nearest to a point, seen from above; null where the way has no stretch. */
function onTheWay(r: Route, at: readonly number[]): [number, number] | null {
  let best: [number, number] | null = null;
  let least = Infinity;
  for (let i = 1; i < r.points.length; i += 1) {
    const [a, b] = [r.points[i - 1], r.points[i]];
    const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
    const long = dx * dx + dz * dz;
    if (!(long > 0)) continue;
    const t = Math.min(1, Math.max(0, ((at[0] - a[0]) * dx + (at[2] - a[2]) * dz) / long));
    const foot: [number, number] = [a[0] + dx * t, a[2] + dz * t];
    const far = Math.hypot(at[0] - foot[0], at[2] - foot[1]);
    if (far < least) { least = far; best = foot; }
  }
  return best;
}

/**
 * The body that waits over what he comes to, in plain sight (addendum 008, rule 10: the spider up in the webs): where
 * it is, tick by tick, or null where none stands above his eyes over the thing.
 */
function waitsOver(p: Performer, shape: Shape): (() => Vec3) | null {
  const body = bodyShapes(p.state, p.world)[0];
  if (!body || body.centre[1] <= p.state.walker.head.p[1] || gapTo(shape, body.centre[0], body.centre[2]) > body.radiusM) return null;
  return () => bodyShapes(p.state, p.world)[0]?.centre ?? body.centre;
}

/**
 * He stands where he sees what waits over the thing (the lead's ruling of Dec 3, 2026, 6:38 AM MT): along the
 * thing's near side, as far to the side of the body as brings the whole of it, its ball as the creatures hand it
 * in, down into his view with his head raised (performer.build.headMaxPitchDeg and the frame's upper half), and
 * no further than the thing is wide.
 */
function standToSee(p: Performer, shape: Shape, over: () => Vec3): void {
  const b = over();
  const radiusM = bodyShapes(p.state, p.world)[0]?.radiusM ?? 0;
  // The highest he sees: his head raised as far as it goes, and the top edge of the frame above his look.
  const most = (p.n.headMaxPitchDeg * Math.PI) / 180 + Math.atan(viewOf(p.world).halfHigh);
  const high = b[1] - p.state.walker.head.p[1];
  // How far off he stands for the top of the ball to lie under that: found by steps, each nearer than the last.
  let need = high / Math.tan(most);
  for (let was = -Infinity; need - was > p.n.arriveWithinM; ) {
    was = need;
    need = high / Math.tan(most - Math.asin(Math.min(1, radiusM / Math.hypot(high, need))));
  }
  if (p.flatTo(b) >= need) return;
  const near = pointIn(p, shape, 0);
  const d = p.flatTo(near);
  if (!(d > 0)) return;
  const [nx, nz] = [(near[0] - p.feet[0]) / d, (near[2] - p.feet[2]) / d];
  let [tx, tz] = [-nz, nx];
  if ((p.feet[0] - b[0]) * tx + (p.feet[2] - b[2]) * tz < 0) [tx, tz] = [-tx, -tz];
  const along = (p.feet[0] - b[0]) * tx + (p.feet[2] - b[2]) * tz;
  const off = (p.feet[0] - b[0]) * nx + (p.feet[2] - b[2]) * nz;
  const half = shape.kind === 'box' ? Math.max(shape.size[0], shape.size[2]) / 2 : shape.radiusM;
  const room = half - p.world.sources.config.walk.bodyWidthM - ((b[0] - shape.centre[0]) * tx + (b[2] - shape.centre[2]) * tz);
  const want = Math.min(Math.sqrt(Math.max(0, need * need - off * off)), room);
  if (want <= along) return;
  p.gaze = over;
  p.walk([[p.feet[0] + tx * (want - along), p.feet[2] + tz * (want - along)]], { share: 0.5, look: false, back: true });
  p.arrive(p.n.comeSeconds);
}

/**
 * He backs away from what comes down, his look on it (the same ruling): back along the way that goes on behind
 * him, until it falls no more.
 */
function backsOff(p: Performer, r: Route, over: () => Vec3): void {
  const on = r.points[r.next];
  if (!on) return;
  // His eyes lead what falls by as long as his head takes to come round: where it will be, no lower than the floor.
  const leadSeconds = p.n.headSettleSeconds;
  let was = over();
  let lead: Vec3 = was;
  let tick = p.state.tick;
  let fell = false; let lies = false;
  p.gaze = () => {
    if (p.state.tick !== tick) {
      const now = over();
      if (now[1] < was[1]) fell = true; else if (fell) lies = true;
      const ahead = leadSeconds / ((p.state.tick - tick) * p.dt);
      lead = [now[0] + (now[0] - was[0]) * ahead, Math.max(p.feet[1], now[1] + (now[1] - was[1]) * ahead), now[2] + (now[2] - was[2]) * ahead];
      was = now;
      tick = p.state.tick;
    }
    return lead;
  };
  // It drops once he stands far enough from where it lands (addendum 008, rule 10): he goes on back up the hall as
  // the path has it, point after point for as long as each lies further from it, his look on it still, until it
  // has come down. The points he has passed are behind him when the way goes on.
  let last = r.next;
  while (last + 1 < r.points.length && apart(r.points[last + 1], was) > apart(r.points[last], was)) last += 1;
  const given = last + 1 - r.next;
  // He comes to the way from where he stands and never nearer to what waits over him than that: a point of the way
  // whose straight line from his feet leads in under it is left behind him, and he backs to the next.
  let first = r.next;
  const under = (to: Vec3): boolean => (to[0] - p.feet[0]) * (p.feet[0] - was[0]) + (to[2] - p.feet[2]) * (p.feet[2] - was[2]) < 0;
  while (first < last && under(r.points[first])) first += 1;
  p.walk(r.points.slice(first, last + 1), { look: false, back: true, stop: false });
  p.until(() => lies || !p.walking, p.n.wayOnSeconds);
  r.next += given - p.wayLeft;
  // He comes to a stand with his look on it, and only then turns to the way.
  halt(p);
}

/**
 * The blade goes in and the hand stays out (the lead's ruling of Dec 3, 2026, 6:38 AM MT): a place for the hand that
 * holds a tool, drawn back toward him until it stands half a hand's length clear of every solid thing, so that the
 * hand's own shape stands clear of what the tool touches.
 */
function handOut(p: Performer, at: Vec3): Vec3 {
  const short = handsBuild(p.world).handSizeM[2] / 2 + p.n.clearWorldM;
  const far = p.flatTo(at);
  if (!(far > 0)) return at;
  const [bx, bz] = [(p.feet[0] - at[0]) / far, (p.feet[2] - at[2]) / far];
  let q = at;
  for (let back = 0; back < far && p.gapAt(q) < short; back += p.n.clearWorldM) q = [q[0] + bx * p.n.clearWorldM, q[1], q[2] + bz * p.n.clearWorldM];
  return q;
}

/**
 * The bow of a way of the hand that holds a tool before a thing, to a place or back to its rest (null): toward him,
 * never into the thing, and up or down as the seed draws; no two alike.
 */
function bowToHim(p: Performer, hand: HandName, to: Vec3 | null, s: { next: () => number }): Vec3 {
  const from = p.handAt(hand);
  const end: Vec3 = to ?? [p.feet[0], from[1], p.feet[2]];
  const mid: Vec3 = [(from[0] + end[0]) / 2, 0, (from[2] + end[2]) / 2];
  const off = Math.hypot(p.feet[0] - mid[0], p.feet[2] - mid[2]);
  const far = apart(from, end) * p.n.reachBulge01 * (1 + p.n.reachVary01 * (2 * s.next() - 1));
  const lean = (0.25 + 0.5 * s.next()) * Math.PI * 0.5;
  const up = s.next() < 0.5 ? 1 : -1;
  const [hx, hz] = off > 0 ? [(p.feet[0] - mid[0]) / off, (p.feet[2] - mid[2]) / off] : [0, 0];
  return [hx * Math.sin(lean) * far, up * Math.cos(lean) * far, hz * Math.sin(lean) * far];
}

/**
 * Cuts with the blade where he may not come up to what is cut (the rope of a log, from the sill): from where he
 * stands, with the arm out, swings across it, each swing a curve of its own, until the table has the act.
 */
function cut(p: Performer, act: Input, done: () => boolean, from: { aheadM: number; dropM: number; look: Vec3 }): void {
  const found = (): Shape | null => reachAt(p.world, p.state).find((r) => r.verb === act.verb && r.thing === act.thing)?.shape ?? null;
  const shape = found();
  if (!shape) throw new Missed('the scene hands in nothing to reach for it');
  const blade = handsOf(p).blade?.hand;
  if (!blade) throw new Missed('no hand holds the blade');
  lookAt(p, from.look, 0.6);
  const s = p.stream('swing');
  const toward = headingOf(shape.centre[0] - p.feet[0], shape.centre[2] - p.feet[2]);
  const [fx, fz] = facing(toward);
  const [rx, rz] = facing(toward - 90);
  const half = p.n.swingLengthM / 2;
  const eye = p.state.walker.head.p[1];
  let side = blade === 'main' ? 1 : -1;
  // A swing: how far ahead of him the hand goes and how much further as the seed draws, and how far under his eyes
  // it begins and ends, and how much lower as the seed draws.
  const [aheadM, aheadMoreM, highM, lowM, lowerM] = [from.aheadM, 0.06, 0.1, from.dropM, 0.12];
  const point = (to: number): Vec3 => {
    const ahead = aheadM + aheadMoreM * s.next();
    const across = to * half * (0.85 + 0.3 * s.next());
    return handOut(p, [p.feet[0] + fx * ahead + rx * across, eye - (to > 0 ? highM : lowM) - lowerM * s.next(), p.feet[2] + fz * ahead + rz * across]);
  };
  const bowOf = (to: Vec3 | null): Vec3 => bowToHim(p, blade, to, s);
  // The hand is drawn back to the side it swings from, then each swing goes across and down, or back across and up.
  const first = point(side);
  p.reach(blade, first, { slow: 1.2, bow: bowOf(first) });
  p.settled(blade, 6);
  const swingMps = (p.world.sources.config.units as unknown as Record<string, { build?: { cut?: { swingMps?: number } } }>)[reachAt(p.world, p.state).find((r) => r.verb === act.verb && r.thing === act.thing)?.unit ?? '']?.build?.cut?.swingMps ?? handsBuild(p.world).swingMinSpeedMps;
  for (let i = 0; i < 12 && !done(); i += 1) {
    side = -side;
    const to = point(side);
    const far = apart(p.handAt(blade), to);
    // The fastest of a glide is 1.875 times its mean speed.
    p.reach(blade, to, { seconds: (1.875 * far) / (p.n.swingSpeedTimes * swingMps), settleSeconds: p.n.swingSettleSeconds, bow: bowOf(to) });
    p.settled(blade, 4);
    p.wait(0.25 + 0.3 * s.next());
  }
  if (!done()) throw new Missed('the swings did not cut it');
  p.reach(blade, null, { slow: 1.2, bow: bowOf(null) });
  p.wait(0.6);
  p.gaze = null;
}

/**
 * Cuts through the vines of a unit (`units.<unit>.build.cut`): he stands back from them (performer.build.curtainStandBackM) so far that the outer
 * third of the blade meets them, and swings through them, each swing a line of its own across their face. His
 * eyes go ahead to where the swing ends and stay on the place where the blade meets the vines; the blade is
 * turned in the hand so that it lies across his view, drawn back before a swing and through after it; the other
 * hand is drawn aside out of the blade's way and gives with each swing.
 */
function cutThrough(p: Performer, act: Input, done: () => boolean, away: boolean): void {
  const reach = reachAt(p.world, p.state).find((r) => r.verb === act.verb && r.thing === act.thing);
  if (!reach) throw new Missed('the scene hands in nothing to reach for it');
  const blade = handsOf(p).blade?.hand;
  if (!blade) throw new Missed('no hand holds the blade');
  const other: HandName = blade === 'main' ? 'other' : 'main';
  const build = (p.world.sources.config.units as unknown as Record<string, { build?: { cut?: { swingMps?: number; reachM?: number } } }>)[reach.unit]?.build?.cut;
  const hands = handsBuild(p.world);
  // The scene's shape is the vines grown by how far beyond them the blade still cuts: their own face lies that much further in.
  const grownM = build?.reachM ?? 0;
  const swingMps = build?.swingMps ?? hands.swingMinSpeedMps;
  // The blade from the hand: its tip, and where it meets the vines as it is deepest in them, a fifth of the blade short of the tip.
  const tipM = hands.macheteGripM[2] / 2 + hands.macheteBladeM[2];
  const meetM = tipM - hands.macheteBladeM[2] / 5;
  // He walks up to his stand before it and stops there: straight before the point of it nearest to him.
  const first = pointIn(p, reach.shape, 0);
  const off = p.flatTo(first);
  const stand = p.n.curtainStandBackM - grownM;
  if (off > stand) {
    p.walk([[first[0] + ((p.feet[0] - first[0]) / off) * stand, first[2] + ((p.feet[2] - first[2]) / off) * stand]], { share: 0.5 });
    p.arrive(p.n.comeSeconds);
  }
  const near = pointIn(p, reach.shape, 0);
  const toward = headingOf(near[0] - p.feet[0], near[2] - p.feet[2]);
  const [fx, fz] = facing(toward);
  const [rx, rz] = facing(toward - 90);
  const side = blade === 'main' ? 1 : -1;
  const eye = p.state.walker.head.p[1];
  const [x0, z0] = [p.feet[0], p.feet[2]];
  const faceM = p.flatTo(near) + grownM;
  const s = p.stream('swing');
  /** A point of the face: `x` to the blade's side of the point straight before him, `y` over his eyes. */
  const face = (x: number, y: number): Vec3 => [x0 + fx * faceM + rx * x * side, eye + y, z0 + fz * faceM + rz * x * side];
  /** Where the hand is as the middle of the blade's outer third meets a point of the face: to its own side of it, under it, as far out as the arm goes. */
  const hand = (x: number, y: number, backM: number): Vec3 => {
    const [xh, yh] = [x * 0.45 + 0.17, y - p.n.curtainHandUnderM];
    const short = Math.sqrt(Math.max(0, meetM * meetM - (x - xh) * (x - xh) - (y - yh) * (y - yh)));
    const ahead = Math.min(faceM - short, p.n.armReachM) - backM;
    return [x0 + fx * ahead + rx * xh * side, eye + yh, z0 + fz * ahead + rz * xh * side];
  };
  // At the ends of a swing the hand is drawn back from the vines, before it and more after it, so that the blade goes into them and comes out of them.
  const [drawM, throughM] = [0.1, 0.18];
  /** A swing of the list as the seed draws it: its ends a little off, its speed a little off. */
  const drawn = (i: number): PassRow => {
    const of = p.n.curtainPasses[i % p.n.curtainPasses.length];
    const off = (): number => 0.04 * (2 * s.next() - 1);
    return { from: [of.from[0] + off(), of.from[1] + off()], to: [of.to[0] + off(), of.to[1] + off()], bow: of.bow, times: of.times * (1 + 0.5 * p.n.reachVary01 * (2 * s.next() - 1)) };
  };
  const along = (w: PassRow, u: number): [number, number] => [w.from[0] + (w.to[0] - w.from[0]) * u, w.from[1] + (w.to[1] - w.from[1]) * u];
  /** Where his eyes rest through a pass: on the face of the vines over the middle of its line, a little to the hand's side, and so far down that the hand and the grip stay in his view to the end of it (the lead's note n2180, point 4), with the blade over them. */
  const eyesOn = (w: PassRow): Vec3 => {
    // Where the hand is lowest in the pass, with the end of the grip under it: that stands inside the lower edge of his view (performer.build.curtainEyesLowShare01 of the half view under its middle).
    const low = hand(...(w.to[1] < w.from[1] ? w.to : w.from), drawM);
    const down = Math.atan2(eye - low[1] + hands.macheteGripM[2] / 2, (low[0] - x0) * fx + (low[2] - z0) * fz) - p.n.curtainEyesLowShare01 * Math.atan(viewOf(p.world).halfHigh);
    return face(along(w, 0.5)[0] + p.n.curtainEyesAsideM, -Math.tan(down) * faceM);
  };
  /** Where the blade points at a share of a swing: behind the line's start before it, along the line through it, past its end after it. */
  const points = (w: PassRow, u: number): Vec3 => face(...along(w, -0.2 + 1.45 * u));
  /** The other hand: drawn aside and back out of the blade's way, and giving against each swing. */
  const aside = (x: number, y: number): Vec3 => [x0 + fx * (0.3 - 0.04 * Math.abs(x)) - rx * side * (0.34 + 0.05 * x), eye - 0.36 + 0.04 * y, z0 + fz * (0.3 - 0.04 * Math.abs(x)) - rz * side * (0.34 + 0.05 * x)];
  let next = drawn(0);
  p.gaze = eyesOn(next);
  p.reach(other, aside(0, 0), { slow: 1.1 });
  for (let i = 0; i < 12 && !done(); i += 1) {
    const w = next;
    // The blade is drawn back to where this swing begins, turned back behind its line.
    p.pointTo(blade, points(w, 0), 3 * p.n.swingSettleSeconds);
    const start = hand(...w.from, drawM);
    // Slower than a swing counts from: the fastest of a glide is 1.875 times its mean speed.
    p.reach(blade, start, i === 0 ? { slow: 1.2 } : { seconds: Math.max(0.16, (1.875 * apart(p.handAt(blade), start)) / (0.8 * swingMps)), settleSeconds: p.n.swingSettleSeconds });
    p.until(() => !p.handBusy(blade), 4);
    p.wait(i === 0 ? 0.25 : 0.1 + 0.2 * s.next());
    // The swing: the hand along its own bowed way, the blade turning through the line as it goes.
    const end = hand(...w.to, throughM);
    const far = apart(p.handAt(blade), end);
    // The fastest of a glide is 1.875 times its mean speed.
    const [bx, bz] = turned(rx * w.bow[0] * side + fx * (drawM + throughM + 0.05), rz * w.bow[0] * side + fz * (drawM + throughM + 0.05), -p.state.walker.rig.yawDeg);
    // No shorter than the hand may change its speed in (performer.build.smoothHandMps2): the fastest change of speed of a glide is under 6 times its way over its seconds squared (performer.build.curtainPassSmoothTimes), and the bowed way is longer than the straight one by no more than the bow.
    const seconds = Math.max((1.875 * far) / (p.n.swingSpeedTimes * swingMps * w.times), Math.sqrt((p.n.curtainPassSmoothTimes * (far + Math.hypot(bx, w.bow[1], bz))) / p.n.smoothHandMps2));
    const [from, ticks] = [p.state.tick, Math.max(2, Math.round(seconds / p.world.tickSeconds))];
    p.pointTo(blade, () => points(w, glide((p.state.tick - from) / ticks)), p.n.swingSettleSeconds);
    p.reach(blade, end, { seconds, settleSeconds: p.n.swingSettleSeconds, bow: [bx, w.bow[1], bz] });
    p.reach(other, aside(Math.sign(w.to[0] - w.from[0]), Math.sign(w.to[1] - w.from[1])), { seconds: 2 * seconds });
    p.until(() => !p.handBusy(blade), 4);
    if (away && done()) break;
    // The vines cut, no pass comes after this one: his eyes leave where it ended and go to the way ahead, through where they hung (the lead's note n2260, point 5).
    if (done()) { p.gaze = null; break; }
    // His eyes go ahead to where the next swing ends, while the blade comes to rest.
    next = drawn(i + 1);
    p.gaze = eyesOn(next);
    p.wait(0.04 + 0.1 * s.next());
  }
  if (!done()) throw new Missed('the swings did not cut it');
  p.pointTo(blade, null);
  p.reach(blade, null, { slow: 1.2 });
  p.reach(other, null, { slow: 1.3 });
  if (!away) p.wait(0.6);
  p.gaze = null;
}

/** The point of a shape nearest to the feet, `inM` further in, at a height the hand comes to. */
function pointIn(p: Performer, shape: Shape, inM: number): Vec3 {
  const [x, z] = [p.feet[0], p.feet[2]];
  let qx: number; let qz: number;
  if (shape.kind === 'round') {
    const d = Math.hypot(shape.centre[0] - x, shape.centre[2] - z) || 1;
    const far = Math.max(0, d - shape.radiusM);
    qx = x + ((shape.centre[0] - x) / d) * far; qz = z + ((shape.centre[2] - z) / d) * far;
  } else {
    qx = Math.min(shape.centre[0] + shape.size[0] / 2, Math.max(shape.centre[0] - shape.size[0] / 2, x));
    qz = Math.min(shape.centre[2] + shape.size[2] / 2, Math.max(shape.centre[2] - shape.size[2] / 2, z));
  }
  const d = Math.hypot(qx - x, qz - z) || 1;
  const half = (shape.kind === 'box' ? shape.size[1] : shape.heightM) / 2;
  const edge = Math.min(0.08, half / 2);
  const y = Math.min(shape.centre[1] + half - edge, Math.max(shape.centre[1] - half + edge, p.state.walker.head.p[1] - 0.3));
  return [qx + ((qx - x) / d) * inM, y, qz + ((qz - z) / d) * inM];
}

/** Comes toward a shape until the feet are `gapM` from it, slowly enough to stop there. */
function approach(p: Performer, shape: Shape, gapM: number, done: () => boolean): void {
  const gap = (): number => gapTo(shape, p.feet[0], p.feet[2]);
  if (gap() <= gapM) return;
  const share = APPROACH_SHARE;
  const speed = share * p.world.sources.config.walk.walkSpeedMps;
  const at = pointIn(p, shape, 0);
  p.gaze = at;
  p.walk([[at[0], at[2]]], { stop: false, share });
  p.until(() => done() || !p.walking || gap() <= gapM + (speed * speed) / (2 * p.n.brakeMps2), 40);
  halt(p);
}

/** The scene's shapes for an act as the state stands, the nearest to the feet first. */
function shapesFor(p: Performer, act: Input): SceneReach[] {
  return reachAt(p.world, p.state).filter((x) => x.verb === act.verb && x.thing === act.thing && x.by === 'scene').sort((a, b) => gapTo(a.shape, p.feet[0], p.feet[2]) - gapTo(b.shape, p.feet[0], p.feet[2]));
}

/**
 * While he stands and the hand at his left puts away what it holds, the hand at his right rests low with what it
 * carries (`askLow`, `lowTick`), where no look has asked it down already; true where this asked it. Standing, his
 * look rests on the place before him for as long as the putting away lasts, and what the other hand carries stood
 * up into it: at the stair's foot in the flooded room, where he puts the lantern away before he goes under, the
 * blade's tip stood a sixth of his frame's height over its lower edge, right of the middle, for more than a least
 * look, before the five faces of the far wall (MEASURED Dec 8, 2026, 4:42 PM MT: ticks 24,810 to 24,876, its top
 * 0.66 to 0.78 of the half frame under the middle; the lead's note n3030, point 3: "hands and what they carry rest
 * low; at most a tip shows at the frame's lower edge"). Quality first (the deputy's note n3048, point 2: "Take the
 * worst fault you can see in your part beside its picture, mend it").
 */
function lowBeside(c: Ctx, thing: string): boolean {
  const right = HAND_NAMES.find((hand) => hand !== c.p.leftHand);
  if (right === undefined || c.p.walking || holders(c.p, thing).includes(right)) return false;
  if (typeof handsOf(c.p).hands[right].holds !== 'string') return false;
  if (c.r.low !== null && c.r.low.until === null) return false;
  askLow(c.p, c.r, right);
  return true;
}

/** Takes an act of the hands that the outline does not name: the table allows it anywhere, and is told. */
function extra(c: Ctx, input: Input): void {
  const next = step(c.p.world.table, c.want, input);
  if (!next.ok) throw new Missed(`the table refuses \`${nameOf(input)}\`: ${next.why ?? ''}`);
  const asked = input.verb === STOW && lowBeside(c, input.thing as string);
  if (input.verb === STOW) stow(c.p, input.thing as string); else hold(c.p, input.thing as string);
  c.p.wait(0.4);
  // The hand at his right comes up again where this putting away asked it down (`lowBeside`).
  if (asked && c.r.low !== null && c.r.low.until === null) c.r.low.until = c.p.state.tick;
  if (c.p.state.walker.table.tools[input.thing as string] !== next.walker.tools[input.thing as string]) throw new Missed(`\`${nameOf(input)}\` did not come about`);
  c.want = next.walker;
}

/** The tool an act asks for is taken into its hand, where it rides. */
function inHand(c: Ctx, tool: string): HandName {
  if (holders(c.p, tool).length === 0) extra(c, { verb: HOLD, thing: tool });
  const hand = holders(c.p, tool)[0];
  if (!hand) throw new Missed(`no hand holds \`${tool}\``);
  return hand;
}

/** A hand is made free for a grip: the thing in the main hand goes where it rides. */
function freeHand(c: Ctx): HandName {
  const free = HAND_NAMES.find((h) => handsOf(c.p).hands[h].holds === null || handsOf(c.p).hands[h].holds === undefined);
  if (free) return free;
  const thing = HAND_NAMES.map((h) => handsOf(c.p).hands[h].holds).find((t) => typeof t === 'string' && handsOf(c.p).rides[t] !== undefined);
  if (typeof thing !== 'string') throw new Missed('no hand is free and nothing held rides anywhere');
  const hand = holders(c.p, thing)[0];
  extra(c, { verb: STOW, thing });
  return hand;
}

/**
 * The shape of the scene an act of the outline is done at. Where the scene hands in more than one for the one act
 * (the hall of roots: the thick roots at the near left and the thick roots at the right, over the murals; the
 * table takes one cut for both), he takes the one that hangs over the thing the next act of the outline is at
 * (world/layout.json, the stop of area 6: "Cut the hanging roots on the right"; the settled point SP8: "Cutting
 * them uncovers the murals"), and where none does, the nearest to his feet, as before. He went to the nearest,
 * the left ones, and the roots over the murals fell with no blade near them (MEASURED Dec 7, 2026, 11:39 AM MT).
 */
function thingFor(c: Ctx, act: Input, ahead: readonly Input[] | undefined = c.ahead): SceneReach | undefined {
  const all = shapesFor(c.p, act);
  if (all.length < 2) return all[0];
  const next = (ahead ?? []).find((a) => a.thing !== undefined);
  const over = next === undefined ? undefined : shapesFor(c.p, next)[0]?.shape;
  return (over === undefined ? undefined : all.find((x) => meet(x.shape, over))) ?? all[0];
}

/**
 * Where he stays after an act at a thing (performer.build.stays), the act and the stay are made from the stop the
 * layout's way has for them: the next point of the way with a stop, where it lies in the place the table stands
 * in, so that the table does not go on as he walks to it (world/layout.json, area 6: "Cut the hanging roots on the
 * right (6 s)" at 0, 0, -14.6; "Hold the lantern up to the murals (5 s)" at 0.8, 0, -16.0). The stop he stands by
 * is stood out first. He made the cut, the lighting and both stays, 40 s in all, from where the table first
 * turned, at the hall's mouth, 2.8 m from the painted wall and at a flat angle to it, with plain walls in his
 * frame (MEASURED Dec 7, 2026, 11:39 AM MT). Says whether he stands on such a stop now.
 */
function toActStop(c: Ctx, precise = false): boolean {
  const { p, r } = c;
  if (c.stays !== true || afterHim(p) !== null || aboard(p) !== null) return false;
  const here = p.state.walker.table.at;
  const places = p.world.ground.places.filter((x) => x.state === here).map((x) => x.shape);
  const within = (at: readonly number[]): boolean => places.some((s) => inside(s, at[0], at[2]));
  // From the point he was coming to, or has come to, on: the first stop he has not done an act from.
  const acted = (r.actedAt ??= []);
  const first = Math.max(0, r.next - 1);
  let stop = -1;
  for (let i = first; i < r.points.length && within(r.points[i]) && stop < 0; i += 1) if (r.stops[i] > 0 && !acted.includes(i)) stop = i;
  if (stop < 0) return false;
  // The stop he stands by is stood out before he leaves it for a further one.
  if (stop > first) standOut(p, r, first, false);
  const at = r.points[stop];
  // Passing by a stop is not arrival for a return to a narrow reading position.
  if (p.flatTo(at) > (precise ? p.n.arriveWithinM : p.n.passWithinM)) {
    p.gaze = null;
    p.walk(stop > first ? r.points.slice(r.next, stop + 1) : [at], { stop: true });
    r.goal = at;
    p.until(() => !p.walking, p.n.comeSeconds);
  }
  r.next = Math.max(r.next, stop + 1);
  acted.push(stop);
  halt(p);
  return true;
}

/** The table never moves at this act. Bring the light to the panel, then read it from the layout's stop. */
function lightMurals(c: Ctx, hand: HandName, shape: Shape, done: () => boolean): Vec3 {
  const { p, r } = c;
  const i = r.actedAt?.at(-1);
  const stop = i === undefined ? undefined : r.points[i];
  const other = HAND_NAMES.find((name) => name !== hand);
  if (!stop || !other || !p.feetStill || p.flatTo(stop) > p.n.arriveWithinM) throw new Missed('not at the reading stop');
  if (shape.kind !== 'box' || shape.turnYDeg !== 0) throw new Missed('the murals have no flat wall to approach');
  const centre = onFace(p, shape, 0, 0);
  const below = onFace(p, shape, 0.05, -0.2);
  if (apart(centre, below) <= p.n.arriveWithinM || !faceSeen(p, below) || !faceSeen(p, centre)) throw new Missed('no clear look at the murals');
  // Keep what the other hand holds hanging down while he comes close to the wall.
  p.gaze = below;
  // Let any earlier look finish before changing the depth, so the hand never jumps between two rests.
  if (r.low?.wet || r.low?.fight) throw new Missed('the other hand is busy at the murals');
  if (r.low?.until === null) r.low.until = p.state.tick;
  if (!p.until(() => r.low === null, p.n.headActSeconds)) throw new Missed('the previous look did not finish');
  const low: NonNullable<Route['low']> = { hand: other, from: p.state.tick, until: null, murals: true };
  r.low = low;
  p.wait(lowLeft(p, r));
  if (r.low?.hand !== other || r.low.until !== null) throw new Missed('the other hand is not lowered at the murals');
  const { arm, lanternBodyM } = handsBuild(p.world);
  const radius = Math.max(lanternBodyM[0], lanternBodyM[2]) / 2;
  const gap = p.n.standOffM - radius;
  if (!(gap > radius && p.flatTo(pointIn(p, shape, 0)) > gap)) throw new Missed('the reading stop leaves no step to the murals');
  const stepTo = (place: Vec3, back: boolean): void => {
    p.walk([place], { stop: true, share: 0.5, look: false, back });
    if (!p.arrive(p.n.comeSeconds)) throw new Missed('the step by the murals did not finish');
    halt(p);
    if (!p.feetStill || p.flatTo(place) > p.n.arriveWithinM) throw new Missed('he stopped short by the murals');
  };
  stepTo(pointIn(p, shape, -gap), false);
  // Reach beside his shoulder, not across his chest. Half the lantern radius overlaps the scene's reach.
  const body = handsOf(p).body;
  const shoulder = onBody(body, hand, [arm.shoulderToSideM, body.eyesUpM - arm.shoulderBelowEyesM, arm.shoulderBehindM]);
  const target = pointIn(p, shape, -radius / 2);
  const along = shape.size[0] < shape.size[2] ? 2 : 0;
  target[along] = shoulder[along];
  target[1] = shoulder[1];
  if (apart(shoulder, target) > p.n.armReachM || gapTo(shape, target[0], target[2]) >= radius) throw new Missed('the murals are beyond his arm');
  const s = p.stream('murals');
  p.reach(hand, target, { slow: 1.3, bow: bowToHim(p, hand, target, s) });
  // The scene reads the previous hands. Wait for its actual acceptance, not just the pose.
  const met = (): boolean => apart(p.handAt(hand), target) <= p.n.arriveWithinM && handsOf(p).light?.up === true && done();
  if (!p.settled(hand) || !p.until(met, p.n.headActSeconds)) throw new Missed('the lantern did not light the murals');
  p.reach(hand, null, { slow: 1.3, bow: bowToHim(p, hand, null, s) });
  if (!p.settled(hand)) throw new Missed('the lantern has not come back from the murals');
  p.gaze = centre;
  stepTo(stop, true);
  if (r.low !== low || low.until !== null) throw new Missed('the other hand left its rest at the wall');
  low.until = p.state.tick;
  if (!p.until(() => r.low === null, p.n.headActSeconds)) throw new Missed('the hand did not return before reading');
  return centre;
}

/** An act done with a tool in the hand at a thing of a scene: the blade swings into it, the light is held up to it. */
function withTool(c: Ctx, act: Input, tool: string, done: () => boolean): void {
  const p = c.p;
  const hand = inHand(c, tool);
  const found = thingFor(c, act);
  if (!found) throw new Missed('the scene hands in nothing to reach for it');
  // An act that leaves the table where it stands (the murals lit) is not done before he has come to the thing: the
  // table has "the act" from the first tick, and his coming ended on it at once.
  const stands = c.still === true;
  const panel = stands && found.unit === ROOTS && act.verb === 'light' && act.thing === 'murals';
  const atStop = toActStop(c, panel);
  let reading: Vec3 | undefined;
  if (panel) {
    if (!atStop || handsOf(p).light?.hand !== hand) throw new Missed('he needs the lantern at the reading stop');
    reading = lightMurals(c, hand, found.shape, done);
  }
  // The light is held up from the stop the layout has for it; the blade goes on to the thing.
  if (!atStop || handsOf(p).blade?.hand === hand) approach(p, found.shape, 0.5, stands ? () => false : done);
  const away = backsAway(p, c.r, found.shape);
  const over = waitsOver(p, found.shape);
  if (over) {
    const came: Vec3 = [p.feet[0], p.feet[1], p.feet[2]];
    const took = lanternUp(p, c.r, `over ${p.state.walker.table.at}`, p.n.lookSeconds[1]);
    standToSee(p, found.shape, over);
    lanternBack(p, c.r, took);
    // Then back to the line of the way, and the cut there (the lead's note n2930, point 3 (3): "He looks from the
    // side as now, then steps back to the path's line and cuts there; so both lines hold"): the nearest place of
    // the way's line to where he came to the thing, stepped to without turning from it, his look on what he cuts.
    const line = onTheWay(c.r, came);
    if (line !== null && p.flatTo(line) > p.n.arriveWithinM) {
      p.gaze = pointIn(p, found.shape, 0.1);
      p.walk([line], { share: 0.5, look: false, back: true });
      p.arrive(p.n.comeSeconds);
    }
  }
  const s = p.stream('tool');
  // A thing that stands after the act (the murals) is looked at in its middle; one that is cut, where the blade goes in.
  const at = reading ?? (stands ? onFace(p, found.shape, 0, 0) : pointIn(p, found.shape, 0.1));
  // What waits over it holds his look: he sees it strain as he cuts.
  lookAt(p, over ?? at, 0.6);
  if (handsOf(p).blade?.hand === hand) {
    for (let i = 0; i < 3 && !done(); i += 1) {
      // Drawn back to his own side and up, then across and into it.
      const [rx, rz] = facing(p.state.walker.rig.yawDeg - 90);
      const side = (hand === 'main' ? 1 : -1) * (0.3 + 0.1 * s.next());
      const back: Vec3 = [p.feet[0] + rx * side, p.state.walker.head.p[1] - 0.05 - 0.1 * s.next(), p.feet[2] + rz * side];
      p.reach(hand, back, { slow: 1.1, bow: bowToHim(p, hand, back, s) });
      p.settled(hand, 6);
      // The blade goes into it and the hand stays out.
      const to = handOut(p, pointIn(p, found.shape, 0.1 + 0.1 * i));
      p.reach(hand, to, { seconds: 0.3 + 0.1 * s.next(), settleSeconds: p.n.swingSettleSeconds, bow: bowToHim(p, hand, to, s) });
      p.settled(hand, 4);
      if (away && done()) break;
      p.wait(0.3 + 0.3 * s.next());
    }
  } else {
    // The light held up to a thing that stands (the murals), from the layout's stop: into the lower left of his
    // view and never across what he looks at (the lead's note n2500, point 1; `lanternUp`), his eyes on the middle
    // of the thing until the hand is down again. The hand went out toward the thing itself, and the fist with the
    // lantern stood over the lower third of the painted panel in the middle of his frame (SEEN Dec 7, 2026, 11:56 AM MT).
    const took = stands && atStop ? lanternUp(p, c.r, `light ${p.state.walker.table.at}`, p.n.lookSeconds[1]) : false;
    if (stands && atStop && c.r.up !== null) {
      p.gaze = at;
      lanternDown(p, c.r);
      lanternBack(p, c.r, took);
    } else {
      const up = pointIn(p, found.shape, 0.12);
      p.reach(hand, up, { slow: 1.7 });
      p.settled(hand, 8);
      lookAround(p, 2);
      lookAt(p, at, 1);
    }
  }
  if (!done()) throw new Missed('the tool came to it and the table does not have the act');
  p.reach(hand, null, { slow: 1.3, bow: bowToHim(p, hand, null, s) });
  if (over && away) backsOff(p, c.r, over);
  else if (!away) p.wait(0.7);
  p.gaze = null;
}

/** An act done by a hand that closes on a thing of a scene: he comes to it along the way, reaches, closes, pulls a little and lets go. */
/**
 * What a hand grips deep under the water he stands in is reached with the head under the surface: lowered to the
 * height the config has for a lowered head (engine.desktopLoweredHeadM), and held there until the grip is done.
 */
function headUnder(p: Performer, y: number): void {
  const surface = p.surfaceAt(p.feet[0], p.feet[2]);
  if (surface === null || surface - y <= p.n.armReachM / 2) return;
  const cfg = p.world.sources.config as unknown as { engine: { desktopLoweredHeadM: number }; walk: { eyeHeightM: number } };
  p.duckM = Math.max(p.duckM, cfg.walk.eyeHeightM - cfg.engine.desktopLoweredHeadM);
  p.until(() => p.state.walker.head.p[1] < surface, 4);
}

/**
 * How far outside the plan of a roof that stands lower than his standing eyes he stands where he stays over a
 * thing that lies low and reads it, in metres. The lead's ruling of Dec 9, 2026, 1:17 AM MT (the deputy's note
 * n3386, point 3): "the reading's stand at least 0.60 m west of the roof's edge (x -5.80 or further)"; "He stands
 * further in. A man does not read with his head in a lintel's line". The config has no key for it (named in the
 * report).
 */
export const READ_STAND_CLEAR_M = 0.6;

/**
 * How much further down than the most his head tilts (performer.build.headMaxPitchDeg) his look goes while he is
 * bent down over the thing he reads from the stand clear of a low roof (`readStand`), in degrees. The lead's word of
 * Dec 9, 2026, 3:05 AM MT (the deputy's note n3413, point 3 (ii)): "Lower his look while bent down, by the number
 * that sets it, by the least amount that brings the journal's middle back to the kept take's place in his frame
 * (mean y about -0.58)". From that stand the thing lies nearer under his eyes than from the end of the raised floor
 * (62 to 65 degrees under straight ahead, where it lay 54 to 61), and with his head at the most it tilts the thing
 * slid to his frame's lower edge. The config's key holds for every look of the take and is not changed here (it is
 * no file of this folder's); the config has no key for this amount (named in the report). MEASURED Dec 9, 2026,
 * 3:15 AM MT, by the frame's geometry on the take of the stand: 7.4 degrees bring the middle to a mean y of -0.580,
 * 7.5 to -0.576; the least half degree is taken.
 */
export const READ_LOOK_LOWER_DEG = 7.5;

/**
 * How far back toward his body the hand that carries the tool rests while his look is asked lower
 * (`READ_LOOK_LOWER_DEG`), in metres: asked with the lower look and taken back with it (`lowerLook`). The lead's word
 * of Dec 9, 2026, 3:43 AM MT (the deputy's note n3414, point 2): "while the lower look is asked, take the tool's hand
 * lower, nearer or turned (perform's choice, a named constant of its own, asked and taken back with the lower look)
 * until 0 of the 72 points stand in his frame at every tick from his bend to the reading's end". Nearer is taken:
 * lower would lift the hand at his left over it by as much (the same test's other half) and bring the hanging blade
 * toward the floor. With his look 7.5 degrees lower a tip of the tool stood at his frame's lower edge at 279 ticks
 * (up to y -0.95). MEASURED Dec 9, 2026, 3:48 AM MT, by the frame's geometry on that take: 0.020 m back takes every
 * point out at every one of those ticks; three times that is taken, for the drift of a hand at rest
 * (performer.build.idleHandM). The config has no key for it (named in the report).
 */
export const READ_HAND_NEARER_M = 0.06;

/** His look is asked lower over the thing he reads, or no longer: with it the hand that carries the tool rests nearer his body (n3413, n3414). */
function lowerLook(p: Performer, on: boolean): void {
  p.lowerLookDeg = on ? READ_LOOK_LOWER_DEG : 0;
  for (const hand of HAND_NAMES) p.nearer[hand] = on && hand !== p.leftHand ? READ_HAND_NEARER_M : 0;
}

/** The stand-off of a hand's grip: he comes to a thing his hand closes on until his feet are this far from it, in metres (`withGrip`). */
const GRIP_GAP_M = 0.42;

/** The share of the walk's speed he comes toward a shape at (`approach`); the stand he comes to rest at is measured by it (`plainTake`). */
const APPROACH_SHARE = 0.5;

/** The least and the most of a shape along x (`k` 0) or z (`k` 2), seen from above; a box that stands turned by its whole breadth. */
function spanOf(s: Shape, k: 0 | 2): [number, number] {
  const half = s.kind === 'round' ? s.radiusM : s.turnYDeg === 0 ? s.size[k] / 2 : Math.hypot(s.size[0], s.size[2]) / 2;
  return [s.centre[k] - half, s.centre[k] + half];
}

/**
 * Where he stands to read a thing that lies low on a raised floor by the edge of a low roof (the lead's rulings of
 * Dec 9, 2026, 1:17 AM and 1:32 AM MT; the deputy's notes n3386 and n3389: "Perform's stand: its pick, the cell
 * floor beside the slab at (-5.80, -1.00, -36.40), facing across the slab"). The journal lies on the raised slab
 * of the side room's cell, and the slab's end stands under the edge of the passage's roof, 1.5 m over the cell's
 * floor: he read it from the slab's end, his feet 0.007 m outside the roof's plan, where the walk lays a standing
 * head lower (the fault sideroom-1 of kit/FAULTS.md; src/walk/state.ts, `sunkOf`; MEASURED Dec 9, 2026, 1:31 AM
 * MT: his head laid lower by up to 0.354 m at 1,584 ticks of his stand there).
 *
 * All of it is read from the walk's ground, by code, and no place is written here:
 * - the roof: a ceiling of the ground that stands square, lower than his standing eyes with the room the eye
 *   needs under it (engine.cameraNearM, as the walk reads it), whose plan the near side of the thing lies outside
 *   of, nearer than this clear way and the grip's stand-off together, straight out from one edge of it;
 * - the raised floor: the highest square floor of the ground under the thing's middle that stands over the floor
 *   he comes on by more than a step's rise (performer.build.stepRiseM);
 * - the stand: `READ_STAND_CLEAR_M` out from that edge of the roof, on the floor he comes on, beside the raised
 *   floor on the side nearer to his feet, in the middle of what the nearest solid that stands there leaves free
 *   beside it (the doorway's jamb, 0.31 m from the slab's side; the solids asked are those that stand within half
 *   a body's width of his way from the roof's edge to the stand), no further from the thing than the grip's
 *   stand-off, and half a body's width (walk.bodyWidthM) or more from every solid, as the walk keeps him;
 * - `by`, his way to it: beside the raised floor the walk lets his feet no nearer to that solid than half a body's
 *   width, so the line he comes in on is the middle of what is left of the free breadth for his feet (0.11 m: he
 *   passes 0.055 m beside the slab's side, and does not step up on its corner and down again). On that line: first
 *   the place half a body's width before the raised floor's end, on the roof's side; then the place abreast the
 *   solid's far end, from where his feet are free to go over to the stand. He leaves by the same places (`backOut`).
 * Null where the ground has no such roof, raised floor or free breadth: then he comes to the thing as to any other.
 */
export function readStand(p: Performer, shape: Shape): { by: [number, number][]; at: [number, number] } | null {
  const cfg = p.world.sources.config as unknown as { engine: { cameraNearM: number }; walk: { eyeHeightM: number; bodyWidthM: number } };
  const feet = p.feet;
  const eyes = feet[1] + cfg.walk.eyeHeightM;
  const half = cfg.walk.bodyWidthM / 2;
  const square = (s: Shape): s is Extract<Shape, { kind: 'box' }> => s.kind === 'box' && s.turnYDeg === 0;
  const near = pointIn(p, shape, 0);
  const out = (s: Shape): number => gapTo(s, near[0], near[2]);
  const roof = p.roofs().filter(square)
    .filter((s) => bottomOf(s) > feet[1] && eyes - bottomOf(s) + cfg.engine.cameraNearM > 0 && out(s) > 0 && out(s) < READ_STAND_CLEAR_M + GRIP_GAP_M)
    .sort((a, b) => out(a) - out(b))[0];
  if (roof === undefined) return null;
  // Straight out from one edge of the roof's plan: along x or along z.
  const [rx, rz] = [spanOf(roof, 0), spanOf(roof, 2)];
  const d = [near[0] - Math.min(rx[1], Math.max(rx[0], near[0])), near[2] - Math.min(rz[1], Math.max(rz[0], near[2]))];
  if ((d[0] === 0) === (d[1] === 0)) return null;
  const a: 0 | 2 = d[0] !== 0 ? 0 : 2;
  const b: 0 | 2 = a === 0 ? 2 : 0;
  const away = Math.sign(a === 0 ? d[0] : d[1]);
  const edge = near[a] - (a === 0 ? d[0] : d[1]);
  const raised = p.world.ground.floors.map((f) => f.shape).filter(square)
    .filter((s) => inside(s, shape.centre[0], shape.centre[2]) && topOf(s) > feet[1] + p.n.stepRiseM && topOf(s) < eyes)
    .sort((x, y) => topOf(y) - topOf(x))[0];
  if (raised === undefined) return null;
  // The side of the raised floor nearer to his feet, and what the nearest solid beyond it leaves free.
  const [low, high] = spanOf(raised, b);
  const side = Math.abs(feet[b] - high) <= Math.abs(feet[b] - low) ? high : low;
  const beyond = side === high ? 1 : -1;
  // He comes to rest within performer.build.arriveWithinM of where he is sent: he is sent that much further out.
  const stand = edge + away * (READ_STAND_CLEAR_M + p.n.arriveWithinM);
  const [from, to] = [Math.min(edge, stand) - half, Math.max(edge, stand) + half];
  const stands = p.world.ground.solids.map((solid) => solid.shape).filter((s) => topOf(s) > feet[1] + p.n.stepRiseM && bottomOf(s) < eyes);
  let free = Infinity;
  let farEnd = stand;
  for (const s of stands) {
    const along = spanOf(s, a);
    if (along[1] <= from || along[0] >= to) continue;
    const across = spanOf(s, b);
    if (beyond * ((beyond > 0 ? across[1] : across[0]) - side) <= 0) continue;
    const leaves = beyond * ((beyond > 0 ? across[0] : across[1]) - side);
    if (leaves < free) { free = leaves; farEnd = away < 0 ? along[0] : along[1]; }
  }
  if (!(free > half) || free === Infinity) return null;
  const line = side + (beyond * free) / 2;
  const wayLine = side + (beyond * (free - half)) / 2;
  const end = away < 0 ? spanOf(raised, a)[1] : spanOf(raised, a)[0];
  const place = (along: number, across: number): [number, number] => (a === 0 ? [along, across] : [across, along]);
  const at = place(stand, line);
  const floor = floorAt(p.world.ground, at[0], at[1]);
  if (floor === null || Math.abs(floor - feet[1]) > p.n.stepRiseM || !(gapTo(shape, at[0], at[1]) > 0) || gapTo(shape, at[0], at[1]) > GRIP_GAP_M) return null;
  if (stands.some((s) => gapTo(s, at[0], at[1]) < half - p.n.arriveWithinM) || away * (stand - farEnd) <= 0) return null;
  return { by: [place(end, wayLine), place(farEnd, wayLine)], at };
}

/**
 * From a stand beside a raised floor that he took to read (`readStand`) he leaves by the places he came to it by,
 * the last first, along the same line, and walks on from the first of them: so that his feet go past the end of
 * the raised floor and not over its corner (the lead's ruling of Dec 9, 2026, 1:32 AM MT, the deputy's note
 * n3389, proof (g): "his feet clear of the lying lantern, the left jamb and the slab's edge on the way in, at the
 * stand and on the way out").
 */
function backOut(p: Performer, r: Route, run: boolean): void {
  const by = r.backBy;
  if (by === undefined) return;
  r.backBy = undefined;
  p.walk([...by].reverse(), { stop: false, onLine: true, run });
  p.until(() => !p.walking, p.n.wayOnSeconds);
}

/**
 * Where the hand takes the journal from a stand that `readStand` did not pick: the place has no low roof by the
 * thing (or no raised floor, or no free breadth beside it), and he came to the thing as to any other (`approach`).
 * The reading is the same there, with every check of its own (`besideBook`, `readInHand`); only the place the hand
 * closes at is another one: the thing's own grip point (`pointIn`, the point every other grip of the way closes
 * at), at the height the thing lies at, and not a height over his feet that holds for the stand beside the raised
 * floor alone (`BOOK_PICKUP_M`).
 *
 * It fails closed. The stand holds only where, by the ground and the state:
 * - his feet stand still;
 * - they stand outside the thing's plan and no further from it than the grip's stand-off (`GRIP_GAP_M`), the way
 *   `approach` brakes in and the way within which he comes to rest (performer.build.arriveWithinM);
 * - the grip point lies inside the thing's plan, not under his feet, and under his eyes as he is bent over it.
 * Where one of these does not hold the act is missed, before a hand is moved.
 */
function plainTake(p: Performer, shape: Shape, at: Vec3, duckM: number): Vec3 {
  const walk = p.world.sources.config.walk;
  const speed = APPROACH_SHARE * walk.walkSpeedMps;
  const gap = gapTo(shape, p.feet[0], p.feet[2]);
  const most = GRIP_GAP_M + (speed * speed) / (2 * p.n.brakeMps2) + p.n.arriveWithinM;
  const eyes = p.feet[1] + walk.eyeHeightM - duckM;
  if (!p.feetStill || !(gap > 0) || !(gap <= most)) throw new Missed('missing the place to read the journal: he does not stand at the grip\'s stand-off from it');
  if (!inside(shape, at[0], at[2]) || !(at[1] >= p.feet[1]) || !(at[1] < eyes)) throw new Missed('missing the place to read the journal: no grip point of it lies before his feet and under his eyes');
  return [at[0], at[1], at[2]];
}

// The lifted journal shares the old path through the cell, the stand, and all
// twelve looks. Change only the hands at the stand and the first bend. The
// normal lowered rest follows the eyes so far down that it can enter the stone.
const BOOK_DUCK_M = 0.64;
const BOOK_TOOL_M: Vec3 = [0.145, 0.287, -0.182];
const BOOK_FREE_M: Vec3 = [0.214, 0.382, -0.160];
const BOOK_PICKUP_M = 0.375;
const BOOK_LIFT_M = 0.43;
const BOOK_SIDE_DEG = 120;
interface BookRest { tool: HandName; guard: () => Vec3; rise?: number; stand?: [number, number] }

// Start the turn before the bend, not after both feet have stopped. With
// his eyes low, the normal deep rest takes both wrists beyond full extension.
function askForBook(p: Performer, r: Route, hand: HandName, book: boolean): void {
  askLow(p, r, hand);
  const low = r.low;
  if (!book || !low || low.book) return;
  if (low.hand !== hand || low.wet || low.fight) throw new Missed('no free tool rest beside the book');
  low.book = true;
  // From this tick the hand goes over from the rest it has to the rest beside the journal (`bookTurn`).
  low.bookFrom = p.state.tick;
  // A request that was already in force can have lost its aim to another act.
  // Ask for the aim once more; the reaches at the stand take it over afterwards.
  delete low.down;
}

/**
 * How much of the rest beside the journal the hand that is asked down has taken, 0 to 1: none before the reading
 * asks for it (`askForBook`) and none under the water, all of it once the ease of the lantern's hand
 * (`lanternLook.easeSeconds`) has passed since, eased between as the hand's way down is (`lowTick`). The look from
 * where the picture of the place was taken keeps the picture's rest (`viewFirst`); the rest beside the journal is
 * taken on his walk from there to the reading, so that he comes to his stand with it.
 */
function bookTurn(p: Performer, low: NonNullable<Route['low']>): number {
  if (low.book !== true || low.wet === true) return 0;
  const ease = Math.max(1, Math.round(lanternLookOf(p).easeSeconds / p.dt));
  const gone = (p.state.tick - (low.bookFrom ?? low.from)) / ease;
  return gone <= 0 ? 0 : gone >= 1 ? 1 : glide(gone);
}

function bookAim(p: Performer, hand: HandName, cap: number, space: number): Vec3 {
  const build = handsBuild(p.world);
  const tip = build.macheteGripM[2] / 2 + build.macheteBladeM[2];
  const at = p.handAt(hand);
  const drop = Math.min(tip, cap, Math.max(0, at[1] - p.feet[1] - space));
  const flat = Math.sqrt(Math.max(0, tip * tip - drop * drop));
  const [x, z] = facing(handsOf(p).body.yawDeg - BOOK_SIDE_DEG);
  return [at[0] + x * flat, at[1] - drop, at[2] + z * flat];
}

function restBoth(p: Performer): void {
  if (!p.until(() => HAND_NAMES.every((h) => !p.handBusy(h) && p.handSpeed(h) < 0.08), 6)) {
    throw new Missed('the two hands did not settle at the journal');
  }
}

function besideBook(c: Ctx, hand: HandName): void {
  const p = c.p, tool = HAND_NAMES.find((h) => h !== hand);
  if (c.bookRest || !tool || hand !== p.leftHand || !p.feetStill || handsOf(p).blade?.hand !== tool ||
      !p.state.walker.grip[tool] || c.r.low?.hand !== tool || c.r.low.until !== null ||
      !c.r.low.book || p.n.duckM < BOOK_DUCK_M) throw new Missed('no free reading hand beside a resting tool');
  // Down, and at the rest beside the journal whole: a walk into the reading shorter than the turn is waited out here.
  if (!p.until(() => c.r.low?.down === true && lowLeft(p, c.r) === 0 && bookTurn(p, c.r.low) === 1, p.n.headActSeconds)) {
    throw new Missed('tool was not down before the bend');
  }
  const eye = p.world.sources.config.walk.eyeHeightM - BOOK_DUCK_M;
  // The two reaches can ask for a target several times on one input. Take the
  // eyes' velocity just once. Lead the hand springs through the bend and rise.
  let stamp = p.state.tick, previous = handsOf(p).body.eyesUpM;
  let up = Math.max(0, previous - eye - p.n.breathM);
  const rest = (h: HandName, [x, y, z]: Vec3): Vec3 => {
    const b = handsOf(p).body;
    if (stamp !== p.state.tick) {
      const speed = (b.eyesUpM - previous) / ((p.state.tick - stamp) * p.dt);
      up = Math.max(0, b.eyesUpM - eye - p.n.breathM) + Math.max(-0.136, Math.min(0.136, speed * 0.08));
      previous = b.eyesUpM;
      stamp = p.state.tick;
    }
    return onBody(b, h, [x, y + up, z]);
  };
  const book: BookRest = { tool, guard: () => rest(hand, BOOK_FREE_M) };
  c.bookRest = book;
  let folded = false;
  p.pointTo(tool, () => {
    const low = folded && (book.rise === undefined || p.state.tick - book.rise < 17);
    const ahead = Math.min(0.13, Math.max(0, p.handSpeed(tool) - 0.01) * p.n.handSettleSeconds / 2);
    return bookAim(p, tool, !folded ? 0.40 : low ? 0.29 : 0.518, 0.06 + ahead);
  });
  p.reach(tool, () => rest(tool, BOOK_TOOL_M), { slow: 1.2, bow: [0, 0.050, 0] });
  p.reach(hand, book.guard, { slow: 1.2, bow: [0, 0.042, 0] });
  restBoth(p);
  folded = true;
  p.wait(4 * p.dt);
}

// Stand after the first look. The rest of his looks are still part of
// the reading, even though the turned page has gone back to the stone.
function standFromBook(c: Ctx): void {
  const book = c.bookRest, p = c.p;
  if (!book || book.rise !== undefined) return;
  p.duckM = 0;
  lowerLook(p, false);
  book.rise = p.state.tick;
  const high = p.world.sources.config.walk.eyeHeightM - p.n.breathM - p.n.clearWorldM;
  if (!p.until(() => handsOf(p).body.eyesUpM >= high, p.n.headActSeconds)) throw new Missed('still bent over the journal');
}

function afterReading(c: Ctx): void {
  const book = c.bookRest, p = c.p;
  if (!book || book.stand) return;
  standFromBook(c);
  if (!p.feetStill || handsOf(p).journal) throw new Missed('not standing free of the journal');
  book.stand = [p.feet[0], p.feet[2]];
}

// The stop can start a walk before the usual step back. A turn of the head
// is not a step, and leaving the room in the table can be several seconds late.
// Called after the observer, on the new feet. Start the reaches once, without
// waiting or ticking inside the tick. lowTick releases the aim on its next call.
function bookStep(c: Ctx): void {
  const book = c.bookRest, p = c.p;
  if (!book) return;
  const low = c.r.low;
  if (low?.hand !== book.tool || low.down !== true || low.until !== null) throw new Missed('the low hand ended during the reading');
  if (!book.stand || (p.feet[0] === book.stand[0] && p.feet[2] === book.stand[1])) return;
  low.until = p.state.tick;
  delete c.bookRest;
  p.reach(book.tool, null, { slow: 1.2 });
  p.reach(p.leftHand, null, { slow: 1.2 });
}

/** Only for the journal. The table accepts the pickup, not the completion of the page turn. */
function readInHand(p: Performer, hand: HandName): void {
  p.tick(); // grip takes effect on the next input; use that pickup, not the start of the reach.
  const held = handsOf(p).journal;
  if (!held || held.hand !== hand || held.startTick !== p.state.tick) throw new Missed('the journal never came into the reading hand');
  const { arm, journal, handSizeM } = handsBuild(p.world);
  // Put the supporting palm under its own shoulder, one grip-to-centre distance forward.
  const to = onBody(handsOf(p).body, hand, [arm.shoulderToSideM, BOOK_LIFT_M, -journal.depthM / 2 - journal.overhangM]);
  const bow = handSizeM[1] * (1 + p.n.reachVary01 * (2 * p.stream('grip').next() - 1));
  p.reach(hand, to, { slow: 1.3, bow: [0, bow, 0] });
  if (!p.settled(hand)) throw new Missed('the journal never settled for reading');
  // A single, uninterrupted long look AFTER the last leaf lands. Tick differences,
  // not calls of the predicate, measure the hold. A replacement grip cannot finish it.
  const need = Math.ceil(p.n.lookSeconds[1] / p.dt);
  let first: number | undefined;
  const read = p.until(() => {
    const now = handsOf(p).journal;
    if (now?.hand !== hand || now.startTick !== held.startTick || !p.state.walker.grip[hand] ||
        p.state.walker.table.at !== 'sideroom.read' || !p.feetStill) throw new Missed('the journal was lost before the warning was read');
    if (folioAt(now, p.state.tick, p.world).turn01 !== 1) { first = undefined; return false; }
    first ??= p.state.tick;
    return p.state.tick - first + 1 >= need;
  }, journal.readSeconds + journal.turnSeconds + p.n.lookSeconds[1]);
  if (!read) throw new Missed('the last page never stayed open for a full look');
}

function withGrip(c: Ctx, act: Input, done: () => boolean): void {
  const p = c.p;
  const r = c.r;
  const found = shapesFor(p, act)[0];
  if (!found) throw new Missed('the scene hands in nothing to reach for it');
  const gap = (at: readonly number[]): number => gapTo(found.shape, at[0], at[2]);
  // Along the way where a point of it lies nearer to the thing than he stands.
  let best = -1;
  for (let i = r.next; i < Math.min(r.points.length, r.next + 4); i += 1) if (gap(r.points[i]) < gap(p.feet) && (best < 0 || gap(r.points[i]) < gap(r.points[best]))) best = i;
  // Where he stays over the thing and reads it by the edge of a low roof he stands clear of that roof, beside the
  // raised floor it lies on (`readStand`; n3386, n3389): he comes there along the line beside the raised floor,
  // his eyes on the thing, and the way's points up to the nearest to the thing are behind him, as below.
  const stand = c.reads === true ? readStand(p, found.shape) : null;
  if (stand !== null) {
    if (best >= 0) r.next = best + 1;
    r.backBy = stand.by;
    p.gaze = pointIn(p, found.shape, 0);
    p.walk([...stand.by, stand.at], { stop: true, onLine: true, share: 0.5 });
    p.arrive(60);
    halt(p);
  } else if (best >= 0 && gap(p.feet) > 0.45) {
    p.walk(r.points.slice(r.next, best + 1), { share: 0.7 });
    r.next = best + 1;
    p.until(() => !p.walking || gap(p.feet) <= 0.5, 60);
    halt(p);
  }
  approach(p, found.shape, GRIP_GAP_M, done);
  const hand = freeHand(c);
  const at = pointIn(p, found.shape, 0.1);
  // A head that is under the water as he comes (the act before put it there) stays under until the grip is done.
  const under = p.duckM;
  const reading = act.verb === 'read' && act.thing === 'journal';
  // Where the ground gives no stand clear of a low roof (`readStand`: a place with no low roof by the thing) he
  // reads from where he came to it as to any other thing, if that stand holds (`plainTake`; missed where it does
  // not, before a hand is moved). He bends as far as the reading asks, and further where a reach to a thing that
  // lies as low asks it of him (`bendOf`).
  const bend = reading && stand === null ? Math.max(BOOK_DUCK_M, bendOf(p, at[1])) : BOOK_DUCK_M;
  const plain = reading && stand === null ? plainTake(p, found.shape, at, bend) : null;
  if (reading) { besideBook(c, hand); p.duckM = bend; }
  else bendFor(p, at[1]);
  p.duckM = Math.max(p.duckM, under);
  // Bent down over the thing he reads from that stand his look goes further down (`READ_LOOK_LOWER_DEG`; n3413),
  // until he rises from it at the end of his first look of the stay (`stay`).
  if (stand !== null) lowerLook(p, true);
  headUnder(p, at[1]);
  // With his eyes under the water his look stays on the thing itself through the pull, not on the point his hand
  // closes on (the lead's note n2440, point 2, fault 5): the middle between where the thing lay as he came and
  // where the scene has it at each tick, so that it stands in the middle of his view before and after it gives.
  const surface = p.surfaceAt(p.feet[0], p.feet[2]);
  const lay = found.shape.centre;
  // The pull: toward himself, with the weight of it.
  const d = p.flatTo(at) || 1;
  const drawn: Vec3 = [at[0] + ((p.feet[0] - at[0]) / d) * 0.12, at[1] + 0.03, at[2] + ((p.feet[2] - at[2]) / d) * 0.12];
  // Until the thing gives, the scene has it where it lay: his look then rests between where it lies and where his
  // hand will draw it (the pull's own way and length, from where it lies), so that the thing stands in the middle
  // of his view at the tick it gives as well, whatever tick he comes to it at (the lead's note n2620, point 2).
  const middle = (): Vec3 => {
    const now = (shapesFor(p, act)[0]?.shape ?? found.shape).centre;
    const to: readonly number[] = Math.hypot(now[0] - lay[0], now[1] - lay[1], now[2] - lay[2]) > 1e-6 ? now : [lay[0] + drawn[0] - at[0], lay[1], lay[2] + drawn[2] - at[2]];
    return [(lay[0] + to[0]) / 2, (lay[1] + to[1]) / 2, (lay[2] + to[2]) / 2];
  };
  lookAt(p, surface !== null && p.state.walker.head.p[1] < surface ? middle : at, 0.7);
  if (reading) {
    // Take the near edge to the left of the gaze, still inside the real grip shape.
    // From a stand `readStand` did not pick: the thing's own grip point, at the height it lies at (`plainTake`).
    const take: Vec3 = plain ?? [at[0] - handsBuild(p.world).arm.shoulderToSideM / 2, p.feet[1] + BOOK_PICKUP_M, at[2]];
    handTo(p, hand, take, p.n.clearWorldM, 1.2);
  } else handTo(p, hand, at, 0.07, 1.2);
  p.grip(hand, true);
  if (reading) readInHand(p, hand);
  else {
    p.wait(0.35);
    p.reach(hand, drawn, { slow: 2 });
    p.settled(hand, 6);
    p.wait(0.5 + 0.4 * p.stream('grip').next());
  }
  if (!done()) throw new Missed('the hand closed on it and the table does not have the act');
  // For his brief look after letting go, hold the midpoint measured while he still has the ring.
  // Otherwise his eyes follow it home and then aim where he guessed the first pull would end.
  if (p.gaze === middle) p.gaze = middle();
  p.grip(hand, false);
  p.wait(0.25);
  if (reading && handsOf(p).journal) throw new Missed('the journal stayed in the hand after release');
  if (!reading) p.duckM = under;
  if (reading && !c.bookRest) throw new Missed('no place for the hand after closing the journal');
  p.reach(hand, reading ? c.bookRest!.guard : null, { slow: 1.2 });
  p.wait(0.6);
  p.gaze = null;
}

/** The thing of two hands is carried to where it fits and let go there: both hands in front of it, at its middle. */
function fit(c: Ctx, act: Input, done: () => boolean): void {
  const p = c.p;
  const found = shapesFor(p, act)[0];
  const thing = act.thing as string;
  if (!found || found.shape.kind !== 'box') throw new Missed('the scene hands in nothing to fit it into');
  if (holders(p, thing).length < 2) throw new Missed(`both hands do not hold \`${thing}\``);
  approach(p, found.shape, 0.1, done);
  const mid = pointIn(p, found.shape, 0.2);
  const centre: Vec3 = [found.shape.centre[0], found.shape.centre[1], mid[2]];
  if (Math.abs(found.shape.centre[0] - p.feet[0]) > Math.abs(found.shape.centre[2] - p.feet[2])) { centre[0] = mid[0]; centre[2] = found.shape.centre[2]; }
  lookAt(p, centre, 0.6);
  const [rx, rz] = facing(p.state.walker.rig.yawDeg - 90);
  HAND_NAMES.forEach((hand, i) => {
    const side = hand === 'main' ? 0.15 : -0.15;
    p.reach(hand, [centre[0] + rx * side, centre[1] + 0.02 * i, centre[2] + rz * side], { slow: 1.6 + 0.2 * i });
    if (i === 0) p.wait(0.1);
  });
  for (const hand of HAND_NAMES) p.settled(hand, 8);
  p.wait(0.3);
  // Let go together: the thing is fitted when the hands that hold it open with their middle in its place.
  for (const hand of HAND_NAMES) p.grip(hand, false);
  p.wait(0.5);
  if (!done()) throw new Missed('the hands let go of it there and the table does not have it fitted');
  HAND_NAMES.forEach((hand, i) => { p.reach(hand, null, { slow: 1.2 + 0.3 * i }); p.wait(0.25); });
  p.wait(0.6);
}

/** Both hands grip the fitted thing at its rim and turn it: one goes up as the other goes down, until the table has it home. */
function turn(c: Ctx, act: Input, done: () => boolean): void {
  const p = c.p;
  const found = shapesFor(p, act)[0];
  if (!found || found.shape.kind !== 'box') throw new Missed('the scene hands in nothing to turn');
  approach(p, found.shape, 0.1, done);
  const mid = pointIn(p, found.shape, 0.2);
  const centre: Vec3 = [found.shape.centre[0], found.shape.centre[1], mid[2]];
  lookAt(p, centre, 0.5);
  const [rx] = facing(p.state.walker.rig.yawDeg - 90);
  const side = Math.sign(rx) || 1;
  const rim = 0.21;
  const home = unitBuild<GateBuild>(p.world.sources, GATE).disc.turnHomeDeg;
  const [from, to] = [-(home / 2 + 8), home / 2 + 8];
  let began = Number.POSITIVE_INFINITY;
  const seconds = 2.6;
  const angle = (): number => ((from + (to - from) * glide((p.state.tick - began) / (seconds / p.dt))) * Math.PI) / 180;
  const at = (hand: HandName) => (): Vec3 => {
    const a = (Number.isFinite(began) ? angle() : (from * Math.PI) / 180) + (hand === 'main' ? 0 : Math.PI);
    return [centre[0] + side * Math.cos(a) * rim, centre[1] + Math.sin(a) * rim, centre[2]];
  };
  HAND_NAMES.forEach((hand, i) => { p.reach(hand, at(hand), { slow: 1.3 + 0.25 * i }); if (i === 0) p.wait(0.15); });
  for (const hand of HAND_NAMES) p.settled(hand, 8);
  for (const hand of HAND_NAMES) { p.grip(hand, true); p.wait(0.09); }
  p.wait(0.3);
  began = p.state.tick;
  if (!p.until(done, seconds + 2)) throw new Missed('both hands turned it and the table does not have it home');
  p.wait(0.3);
  for (const hand of HAND_NAMES) { p.grip(hand, false); p.wait(0.12); }
  HAND_NAMES.forEach((hand, i) => { p.reach(hand, null, { slow: 1.2 + 0.3 * i }); p.wait(0.2); });
  // He watches the door roll aside before he walks on.
  lookAt(p, centre, 0.4);
  p.wait(unitBuild<GateBuild>(p.world.sources, GATE).doorRollSeconds);
  p.gaze = null;
}

/** The fight: he faces the creature from the fight's distance and swings the blade at it whenever the table lets a hit count. */
function hit(c: Ctx, act: Input, tool: string, done: () => boolean): void {
  const p = c.p;
  const body = () => bodyShapes(p.state, p.world).find((b) => b.verb === act.verb && b.thing === act.thing);
  const first = body();
  if (!first) throw new Missed('no body stands to be hit');
  const hand = inHand(c, tool);
  const n = spiderNumbers(p.world);
  const centre = (): Vec3 => body()?.centre ?? first.centre;
  p.gaze = afterHim(p) ?? centre;
  // He stands for the swing where the step back that the table reads (walk.stepLengthM) takes him a body's width
  // (walk.bodyWidthM) out of the reach of the strike that answers it: from there the whole strike lies in his view.
  // And no further off than his blade counts from at the end of his arm.
  const walks = p.world.sources.config.walk;
  const reachM = Math.min(n.hitReachM + first.radiusM + p.n.armReachM, Math.max(n.hitReachM + first.radiusM - 0.45, n.strikeReachM + walks.bodyWidthM - walks.stepLengthM));
  const s = p.stream('hit');
  let side = hand === 'main' ? 1 : -1;
  const end = p.state.tick + Math.round(120 / p.dt);
  const point = (to: number): Vec3 => {
    const yaw = headingOf(centre()[0] - p.feet[0], centre()[2] - p.feet[2]);
    const [fx, fz] = facing(yaw);
    const [rx, rz] = facing(yaw - 90);
    const ahead = 0.4 + 0.08 * s.next();
    const across = to * (p.n.swingLengthM / 2) * (0.85 + 0.3 * s.next());
    return [p.feet[0] + fx * ahead + rx * across, p.state.walker.head.p[1] - (to > 0 ? 0.12 : 0.6) - 0.1 * s.next(), p.feet[2] + fz * ahead + rz * across];
  };
  // The stand-off is short: the blade is drawn back while he steps in again to where it reaches. Over his last
  // steps in, where he comes from further off (the far stand of `standBack`): a hand's place is a place of the
  // world, and one given a long way before his stand would be left behind him as he goes.
  const drawnFromM = reachM + 2 * walks.stepLengthM;
  const draws = (): boolean => p.flatTo(centre()) <= drawnFromM;
  let drawn = draws();
  if (drawn) p.reach(hand, point(side), { slow: 0.8 });
  // He steps in to where the body stands, not to where its strike has thrown it for a moment: the strike is let
  // go past first, whatever tick of it he comes at (the lead's note n2620, point 2).
  const struck = (): boolean => (p.state.slots[SPIDER] as SpiderSlot | undefined)?.action === STRIKE;
  const stand = (offM: number): [number, number] => {
    const to = centre();
    const off = offM / p.flatTo(to);
    return [to[0] + (p.feet[0] - to[0]) * off, to[2] + (p.feet[2] - to[2]) * off];
  };
  // From the far stand (`standBack`) he comes on at it at once, and goes no nearer than its strike reaches and a
  // body's width (`walk.bodyWidthM`) until it stands off: the strike that answers his step back falls short
  // before him, and he goes in from there. Where it rears again before he is in, he goes in only if the rear
  // leaves him the time for his way, his hand's settling and a swing (a strike's time); else he keeps that
  // distance, going back to it if he must, until it stands off again.
  const safeM = n.strikeReachM + walks.bodyWidthM;
  if (p.flatTo(centre()) > safeM + walks.stepLengthM) {
    const slot = (): SpiderSlot | undefined => p.state.slots[SPIDER] as SpiderSlot | undefined;
    const needTicks = (): number => Math.ceil((Math.max(0, p.flatTo(centre()) - reachM) / walks.walkSpeedMps + p.n.handSettleSeconds) / p.dt) + n.strikeTicks;
    let stoodOff = false;
    let goesIn: SpiderAction | null = null;
    const mayGoIn = (): boolean => {
      const now = slot();
      if (now === undefined) return true;
      if (now.action === STANDS_OFF) { stoodOff = true; goesIn = null; return true; }
      if (now.action === STRIKE) { goesIn = null; return false; }
      if (now.action !== REAR) return true;
      if (goesIn === REAR) return true;
      if (stoodOff && n.rearTicks - (p.state.tick - now.since) > needTicks()) { goesIn = REAR; return true; }
      return false;
    };
    let goal = 0;
    const round = n.rearTicks + n.strikeTicks + n.standOffTicks;
    p.until(() => {
      if (done()) return true;
      const want = mayGoIn() ? reachM : safeM;
      if (want !== goal) {
        goal = want;
        const farM = p.flatTo(centre());
        if (want === reachM ? farM > reachM : Math.abs(farM - safeM) > walks.bodyWidthM / 2) p.walk([stand(want)], { stop: true, share: 1, look: false, back: farM < want });
      }
      if (!drawn && goal === reachM && draws()) { p.reach(hand, point(side), { slow: 0.8 }); drawn = true; }
      return goal === reachM && !p.walking;
    }, 3 * round * p.dt);
  }
  p.until(() => done() || !struck(), n.strikeTicks * p.dt + 1);
  if (p.flatTo(centre()) > reachM) {
    p.walk([stand(reachM)], { stop: true, share: 1, look: false });
    if (!drawn) { p.until(() => !p.walking || draws(), 30); p.reach(hand, point(side), { slow: 0.8 }); drawn = true; }
    p.until(() => !p.walking, 30);
  }
  if (!drawn) p.reach(hand, point(side), { slow: 0.8 });
  halt(p);
  p.settled(hand, 2);
  while (!done()) {
    if (p.state.tick >= end) throw new Missed('the swings did not count as the hit');
    if (!rowOf(p, act)) { p.tick(); continue; }
    side = -side;
    const to = point(side);
    p.reach(hand, to, { seconds: (1.875 * apart(p.handAt(hand), to)) / (p.n.swingSpeedTimes * n.hitSwingMps), settleSeconds: p.n.swingSettleSeconds });
    p.until(() => done() || (!p.handBusy(hand) && p.handSpeed(hand) < 0.1), 4);
    p.until(done, 0.5 + 0.4 * s.next());
  }
  // The swing that counted is swung out before the hand comes back: a hand is not turned round in the middle of a stroke.
  p.until(() => !p.handBusy(hand) && p.handSpeed(hand) < 0.1, 4);
  p.reach(hand, null, { slow: 1.3 });
  void handsRead;
}

/**
 * The swinging logs, passed in one go along the wall: he stands at the wall on the sill, watches the logs, and
 * sets off at the tick from which the line is clear all the way at his walking speed; he does not stop on it.
 */
/** He walks on along the wall until the table has the act, in step with the logs; a log that touches him ends it. */
function passing(c: Ctx, done: () => boolean): void {
  const p = c.p;
  const before = p.setBacks;
  const came = p.until(() => { c.pace?.(); return done() || p.setBacks > before; }, 40);
  if (p.setBacks > before) { c.pace = undefined; p.walk([]); throw new Missed('a log caught him on the line along the wall'); }
  if (!came) throw new Missed('he did not come past the logs');
}

function passLogs(c: Ctx, sill: readonly number[], done: () => boolean): void {
  const p = c.p;
  const run = logRunOf(p.world.sources);
  // A log whose rope was cut lies fallen on the axis and swings no more: the line along the wall goes round it.
  const down = slotOf<LogRunSlot>(p.state, LOGRUN).down;
  // The pace rises and falls with each step: its mean is what the line is timed by.
  const pacing = (p.world.sources.config as unknown as { performer: { build: { logPaceShare01?: number; logPaceGainPerM?: number } } }).performer.build;
  if (typeof pacing.logPaceShare01 !== 'number' || typeof pacing.logPaceGainPerM !== 'number') throw new Error('performer.build.logPaceShare01 and performer.build.logPaceGainPerM are missing from config/showcase.json');
  const plan = pacing.logPaceShare01;
  const gain = pacing.logPaceGainPerM;
  const walkMps = p.world.sources.config.walk.walkSpeedMps * plan * (1 - p.n.paceVary01 / 2);
  const body = p.world.sources.config.walk.bodyWidthM;
  const start: Vec3 = [run.line[0][0], sill[1], sill[2]];
  p.walk([[start[0], start[2]]], { share: 0.6 });
  p.until(() => !p.walking, 30);
  const mid = run.logs[Math.floor(run.logs.length / 2)].centre;
  lookAt(p, [mid[0], p.state.walker.head.p[1] - 0.1, mid[2]], 1.2);
  // He looks down the line he will walk, so that his body is turned to it before he sets off.
  p.gaze = [run.line[1][0], p.state.walker.head.p[1] - 0.2, run.line[1][1]];
  p.wait(1.6);
  const line: [number, number][] = [[start[0], start[2]], ...run.line];
  const total = line.slice(1).reduce((sum, at, i) => sum + Math.hypot(at[0] - line[i][0], at[1] - line[i][1]), 0);
  const at = (far: number): [number, number] => {
    let left = far;
    for (let i = 1; i < line.length; i += 1) {
      const leg = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
      if (left <= leg || i === line.length - 1) return [line[i - 1][0] + ((line[i][0] - line[i - 1][0]) * left) / leg, line[i - 1][1] + ((line[i][1] - line[i - 1][1]) * left) / leg];
      left -= leg;
    }
    return line[line.length - 1];
  };
  const ramp = walkMps / p.n.gainMps2;
  const farAt = (t: number): number => (t < ramp ? (p.n.gainMps2 * t * t) / 2 : (walkMps * ramp) / 2 + walkMps * (t - ramp));
  const clear = (from: number, slack: number): boolean => {
    for (let k = 0; ; k += 1) {
      const far = farAt(k * p.dt);
      if (far >= total) return true;
      const [x, z] = at(far);
      for (let i = 0; i < run.logs.length; i += 1) {
        const shape = logShape(run.logs[i], run.swing.spikeReachM, down.includes(i) ? 0 : swingAt(run.swing, i, (from + k) * p.dt));
        if (Math.abs(z - shape.centre[2]) <= shape.size[2] / 2 + body / 2 + slack && Math.abs(x - shape.centre[0]) <= shape.size[0] / 2 + body / 2 + slack) return false;
      }
    }
  };
  // The start in the middle of the longest run of clear starts within one swing.
  const period = Math.round(run.swing.seconds / p.dt);
  const now = p.state.tick + 1;
  let best = -1; let bestRun = 0;
  for (const slack of p.n.logSlacksM) {
    for (let d = 0; d < period; d += 1) {
      if (!clear(now + d, slack)) continue;
      let len = 1;
      while (len < period && clear(now + d + len, slack)) len += 1;
      if (len > bestRun) { bestRun = len; best = d + Math.floor(len / 2); }
      d += len;
    }
    if (best >= 0) break;
  }
  if (best < 0) throw new Missed('no start from the sill is clear of the logs along the wall');
  p.wait(best * p.dt);
  // He times his steps as a person does: where he is on the line is held to where the chosen start has him.
  const ask = { stop: false, share: plan, onLine: true };
  p.walk(run.line, ask);
  p.gaze = null;
  const t0 = p.state.tick;
  const farOf = (x: number, z: number): number => {
    let best = Number.POSITIVE_INFINITY; let far = 0; let sum = 0;
    for (let i = 1; i < line.length; i += 1) {
      const dx = line[i][0] - line[i - 1][0]; const dz = line[i][1] - line[i - 1][1];
      const leg = Math.hypot(dx, dz);
      const t = Math.min(1, Math.max(0, ((x - line[i - 1][0]) * dx + (z - line[i - 1][1]) * dz) / (leg * leg)));
      const gap = Math.hypot(x - line[i - 1][0] - dx * t, z - line[i - 1][1] - dz * t);
      if (gap < best) { best = gap; far = sum + leg * t; }
      sum += leg;
    }
    return far;
  };
  c.pace = (): void => { ask.share = Math.min(1, Math.max(plan / 2, plan + gain * (farAt((p.state.tick - t0) * p.dt) - farOf(p.feet[0], p.feet[2])))); };
  passing(c, done);
  // On along the way from the first point of it that lies past the logs.
  while (c.r.next < c.r.points.length && c.r.points[c.r.next][2] > run.farSideZ && c.r.points[c.r.next][2] <= sill[2]) c.r.next += 1;
}

/** True for an act at one of the logs that swing: the cut of a rope. */
function atLogs(p: Performer, act: Input): boolean {
  const parts = shapesFor(p, act).map((x) => x.part);
  return parts.length > 0 && act.thing !== undefined && parts.every((part) => logRunOf(p.world.sources).logs.some((l) => part.endsWith(l.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'))));
}

/** The set-backs of the logs as the table has them: one for each count of logs that still swing. */
const logRows = (p: Performer): ReturnType<typeof allSetBacks> => allSetBacks(p.world.table).filter((x) => logRunOf(p.world.sources).area.obstacles.some((o) => o.name === x.id));

/**
 * The rope of the nearest log is cut from the sill (kit/02-SUBJECT.md: a rope may still be cut, and a cut log
 * drops, stays down and is walked round): he stands just short of the line where the way beside the logs begins,
 * looks up to where the rope hangs, and swings the blade through it with the arm out. Then he watches the log fall.
 */
function cutRope(c: Ctx, act: Input, tool: string, done: () => boolean): void {
  const p = c.p;
  const row = logRows(p).find((x) => x.to === p.state.walker.table.at);
  const found = shapesFor(p, act)[0];
  if (!row || !found || found.shape.kind !== 'box') throw new Missed('the rope is cut from the sill, and the table or the scene has none here');
  inHand(c, tool);
  const shape = found.shape;
  // The place of the rope's reach nearest to the sill's point.
  const near: Vec3 = [
    Math.min(shape.centre[0] + shape.size[0] / 2, Math.max(shape.centre[0] - shape.size[0] / 2, row.point[0])), row.point[1],
    Math.min(shape.centre[2] + shape.size[2] / 2, Math.max(shape.centre[2] - shape.size[2] / 2, row.point[2])),
  ];
  const far = Math.hypot(near[0] - row.point[0], near[2] - row.point[2]) || 1;
  const [bx, bz] = [(row.point[0] - near[0]) / far, (row.point[2] - near[2]) / far];
  // As near to it as the sill goes: the way beside the logs begins where the place of its state does, and he stops
  // short of that by three times what he arrives within, so that his feet never leave the sill before the cut.
  const on = actsFrom(p.world.table, row.to).filter((a) => a.by === 'walker' && a.thing === undefined).map((a) => a.to);
  const beside = p.world.ground.places.filter((x) => on.includes(x.state)).map((x) => x.shape);
  const short = p.n.arriveWithinM * 3;
  let out = 0;
  while (out < far && !beside.some((x) => inside(x, row.point[0] - bx * (out + short), row.point[2] - bz * (out + short)))) out += p.n.arriveWithinM;
  out -= short;
  p.walk([[row.point[0] - bx * out, row.point[2] - bz * out]], { share: 0.6 });
  p.arrive(30);
  halt(p);
  const low = shape.centre[1] - shape.size[1] / 2;
  cut(p, act, done, { aheadM: p.n.armReachM - p.n.cutRopeShortOfReachM, dropM: p.n.cutRopeDropM, look: [near[0] - bx * 0.4, low + 0.5, near[2] - bz * 0.4] });
  // The log comes down: he watches it lie before he goes on.
  const down = slotOf<LogRunSlot>(p.state, LOGRUN).down;
  const log = logRunOf(p.world.sources).logs[down[down.length - 1] ?? 0];
  lookAt(p, [log.centre[0], row.point[1] + 0.3, log.centre[2]], 1.4);
  p.gaze = null;
}

/** One stop of the route where the performer takes more time at what stands there. */
interface Stay { from: string; act: string; looks: number }

/** The stops with more time, and how long a look there lasts beside a plain look: `performer.build`. */
function staysOf(p: Performer): { stays: Stay[]; times: number } {
  const build = (p.world.sources.config as unknown as { performer: { build: { stays?: Stay[]; stayLookTimes?: number } } }).performer.build;
  if (!Array.isArray(build.stays) || typeof build.stayLookTimes !== 'number') throw new Error('performer.build.stays and performer.build.stayLookTimes are missing from config/showcase.json');
  return { stays: build.stays, times: build.stayLookTimes };
}

/**
 * What lies under the water that his eyes are under (world/layout.json, the stop at the kerb of the flooded room:
 * "Head under: look into the pool, find the ring on the sunken head among fish and sunken statues"): the things of
 * the unit he stands in whose top lies under that water's surface, a point in the upper half of each, the furthest
 * first and the nearest last. None where his eyes are over the water.
 */
function sunken(p: Performer): Vec3[] {
  const w = p.state.walker;
  const eye = w.head.p;
  const surface = p.surfaceAt(p.feet[0], p.feet[2]);
  if (surface === null || eye[1] >= surface) return [];
  const unit = w.table.at.split('.')[0];
  const areas = p.world.sources.layout.areas as unknown as { unit?: string; solids?: { kind?: string; centre: number[]; size: number[] }[] }[];
  const things = areas.filter((a) => a.unit === unit).flatMap((a) => a.solids ?? [])
    .filter((s) => Array.isArray(s.centre) && Array.isArray(s.size) && ['statue', 'rock', 'prop', 'root'].includes(s.kind ?? ''))
    .filter((s) => (s.centre[1] as number) + (s.size[1] as number) / 2 < surface);
  const far = (s: { centre: number[] }): number => Math.hypot((s.centre[0] as number) - eye[0], (s.centre[2] as number) - eye[2]);
  return things.sort((a, b) => far(b) - far(a)).map((s): Vec3 => [s.centre[0] as number, (s.centre[1] as number) + (s.size[1] as number) / 4, s.centre[2] as number]);
}

/**
 * Where he puts his head under, when the picture of the place was taken under its water (quality first, the lead's
 * notes n3040 of Dec 5, 2026, point 3, and n3045, point 1: "take the worst fault you can see in your part beside
 * its approved picture, mend it"; the lead's note of Dec 6, 2026, 10:07 PM MT: "the part that looks furthest from
 * it first"). Beside the picture of the pool his first look under the water stood a step to the right of the
 * picture's camera, at the kerb, the ring before his face: the picture has the ring at its right edge and the
 * fallen heads across its middle. Where world/layout.json has a picture's camera for an area of the unit he
 * stands in that lies under the surface of the water at its own place, no further over the ground from the point
 * of the way he would go under at than a step and an arm's reach (walk.stepLengthM, performer.build.armReachM),
 * on a floor as deep as that point's: the place under that camera, what the picture looks at, and the point of
 * the way with its place in the way's list. Null else.
 */
/** `down`: the tick at which his head set out down, once it has (`headAct`). */
interface UnderView { place: Vec3; to: Vec3; kerb: Vec3; last: number; down?: number }

/** The angle between the way his head looks and the way a point lies from his eyes, in degrees. */
function offLookDeg(p: Performer, at: Vec3): number {
  const head = p.state.walker.head;
  const [x, y, z, w] = head.q;
  const f = [-2 * (x * z + w * y), -2 * (y * z - w * x), -(1 - 2 * (x * x + y * y))];
  const d = [at[0] - head.p[0], at[1] - head.p[1], at[2] - head.p[2]];
  const far = Math.hypot(d[0], d[1], d[2]);
  if (!(far > 0)) return 0;
  return (Math.acos(Math.max(-1, Math.min(1, (f[0] * d[0] + f[1] * d[1] + f[2] * d[2]) / far))) * 180) / Math.PI;
}
function underViewOf(p: Performer, kerb: Vec3, last: number): UnderView | null {
  const unit = p.state.walker.table.at.split('.')[0];
  const areas = p.world.sources.layout.areas as unknown as { unit?: string; cameras?: { p?: number[]; look_at?: number[] }[] }[];
  const reach = p.world.sources.config.walk.stepLengthM + p.n.armReachM;
  const floor = floorAt(p.world.ground, kerb[0], kerb[2]);
  for (const area of areas) if (area.unit === unit) for (const camera of area.cameras ?? []) {
    if (!Array.isArray(camera.p) || camera.p.length !== 3 || !Array.isArray(camera.look_at) || camera.look_at.length !== 3) continue;
    const [x, y, z] = camera.p as [number, number, number];
    const surface = p.surfaceAt(x, z);
    if (surface === null || y >= surface) continue;
    if (Math.hypot(x - kerb[0], z - kerb[2]) > reach) continue;
    if (floor === null || floorAt(p.world.ground, x, z) !== floor) continue;
    return { place: [x, floor, z], to: [camera.look_at[0] as number, camera.look_at[1] as number, camera.look_at[2] as number], kerb, last };
  }
  return null;
}

/**
 * The seconds the layout plans for the stop of the way that lies nearest to his feet in the unit he stands in
 * (`stop_s`), or nearest to the place given; 0 where that unit has no stop.
 */
function stopSecondsHere(p: Performer, at: Vec3 | null = null): number {
  const unit = p.state.walker.table.at.split('.')[0];
  const areas = p.world.sources.layout.areas as unknown as { unit?: string; path?: { p: number[]; stop_s?: number }[] }[];
  let best: { far: number; seconds: number } | null = null;
  for (const a of areas) if (a.unit === unit) for (const point of a.path ?? []) {
    if (!((point.stop_s ?? 0) > 0)) continue;
    const far = Math.hypot(point.p[0] - (at ?? p.feet)[0], point.p[point.p.length - 1] - (at ?? p.feet)[2]);
    if (best === null || far < best.far) best = { far, seconds: point.stop_s as number };
  }
  return best?.seconds ?? 0;
}

/**
 * A place on the face a standing thing turns to him: `f` of the half of its long side from its middle (-1 to 1),
 * `g` of its half height over its middle. A thing that is no box that stands square, and so has no long side, gives
 * the nearest place of it, as `pointIn` does.
 */
function onFace(p: Performer, shape: Shape, f: number, g: number): Vec3 {
  const near = pointIn(p, shape, 0.1);
  if (shape.kind !== 'box' || shape.turnYDeg !== 0) return near;
  const y = shape.centre[1] + (g * shape.size[1]) / 2;
  return shape.size[2] >= shape.size[0] ? [near[0], y, shape.centre[2] + (f * shape.size[2]) / 2] : [shape.centre[0] + (f * shape.size[0]) / 2, y, near[2]];
}

/**
 * Whether nothing of the still world stands on the line from his eyes to a place on a thing's face: read every
 * twentieth of a metre, up to the place itself (it lies a tenth of a metre before the thing's own solid). The
 * reading stopped 0.12 m short of the place, and a place 1 cm past the far side of a pier passed: the pier stood
 * in the middle of his frame (SEEN Dec 7, 2026, 12:33 PM MT, tick 18,100).
 */
function faceSeen(p: Performer, to: Vec3): boolean {
  const from = p.state.walker.head.p;
  const far = apart(from, to);
  for (let d = p.world.sources.config.walk.bodyWidthM; d <= far; d += 0.05) {
    const k = d / far;
    const q: Vec3 = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
    if (p.world.ground.solids.some((solid) => clearOf(solid.shape, q) < 0.02)) return false;
  }
  return true;
}

/**
 * The most of his frame's height a thing stands in at his look from close by, where a picture was taken close to
 * it: the lead's word of 9:52 AM MT, Dec 8, 2026 (the deputy's note n3099: "BUILD the bend, 0.33 to 0.42 of frame
 * height, and no step past 0.42 without the lead's word"). The config has no key for it (named in the report).
 */
export const CLOSE_SHARE_MOST = 0.42;

/**
 * The height of the eyes of the picture taken close to a thing: of the cameras of the unit he stands in
 * (world/layout.json, `cameras`), the one nearest to the thing's middle, where it stands nearer to it than his own
 * eyes do. Null where the unit has no such picture.
 */
function closeViewOf(p: Performer, shape: Shape): { eyeY: number } | null {
  const unit = p.state.walker.table.at.split('.')[0];
  const areas = p.world.sources.layout.areas as unknown as { unit?: string; cameras?: { p?: number[] }[] }[];
  let best: { eyeY: number; far: number } | null = null;
  for (const area of areas) if (area.unit === unit) for (const camera of area.cameras ?? []) {
    if (!Array.isArray(camera.p) || camera.p.length !== 3) continue;
    const far = apart(camera.p as unknown as Vec3, shape.centre);
    if (best === null || far < best.far) best = { eyeY: camera.p[1] as number, far };
  }
  return best !== null && best.far < apart(p.state.walker.head.p, shape.centre) ? { eyeY: best.eyeY } : null;
}

/** The smallest box of the unit he stands in that a place lies within (world/layout.json, `solids`): the thing that stands there, as the layout has it. */
function boxAbout(p: Performer, at: Vec3): Shape | undefined {
  const unit = p.state.walker.table.at.split('.')[0];
  const areas = p.world.sources.layout.areas as unknown as { unit?: string; solids?: { shape?: string; centre?: number[]; size?: number[]; turn_y_deg?: number }[] }[];
  let best: { centre: number[]; size: number[] } | null = null;
  for (const area of areas) if (area.unit === unit) for (const solid of area.solids ?? []) {
    const { centre, size } = solid;
    if (solid.shape !== 'box' || (solid.turn_y_deg ?? 0) !== 0 || !Array.isArray(centre) || centre.length !== 3 || !Array.isArray(size) || size.length !== 3) continue;
    if (![0, 1, 2].every((k) => Math.abs(at[k] - centre[k]) <= size[k] / 2)) continue;
    if (best === null || size[0] * size[1] * size[2] < best.size[0] * best.size[1] * best.size[2]) best = { centre, size };
  }
  return best === null ? undefined : { kind: 'box', centre: [best.centre[0], best.centre[1], best.centre[2]], size: [best.size[0], best.size[1], best.size[2]], turnYDeg: 0 };
}

/**
 * How much of his frame's height a standing thing takes, from its foot to its top on its middle line, seen from
 * `eye` with the look going to `at`, tipped up by `tip` (radians): as a flat frame shows it.
 */
function highIn(p: Performer, shape: Shape, eye: Vec3, at: Vec3, tip: number): number {
  const flat = Math.hypot(at[0] - eye[0], at[2] - eye[2]) || 1;
  const pitch = Math.atan2(at[1] - eye[1], flat) + tip;
  const [hx, hz] = [(at[0] - eye[0]) / flat, (at[2] - eye[2]) / flat];
  const ahead = [hx * Math.cos(pitch), Math.sin(pitch), hz * Math.cos(pitch)];
  const up = [-hx * Math.sin(pitch), Math.cos(pitch), -hz * Math.sin(pitch)];
  const half = (shape.kind === 'box' ? shape.size[1] : shape.heightM) / 2;
  const y = (h: number): number => {
    const d = [shape.centre[0] - eye[0], shape.centre[1] + h - eye[1], shape.centre[2] - eye[2]];
    return (d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) / Math.max(1e-6, d[0] * ahead[0] + d[1] * ahead[1] + d[2] * ahead[2]);
  };
  return (y(half) - y(-half)) / (2 * viewOf(p.world).halfHigh);
}

/**
 * How far he bends his head down for a look from close by at a thing a picture was taken close to: down to the
 * height of that picture's eyes, as at a look from a picture's place (`viewFirst`), no further than a head goes
 * (engine.desktopLoweredHeadM), and no further than leaves the thing within `CLOSE_SHARE_MOST` of his frame's
 * height, however his head drifts about its aim (performer.build.idleHeadDeg) and rises and falls with his breath
 * (performer.build.breathM).
 */
function closeLowerM(p: Performer, shape: Shape, at: Vec3, eyeY: number): number {
  const cfg = p.world.sources.config as unknown as { engine: { desktopLoweredHeadM: number }; walk: { eyeHeightM: number } };
  const most = Math.min(Math.max(0, p.feet[1] + cfg.walk.eyeHeightM - eyeY), cfg.walk.eyeHeightM - cfg.engine.desktopLoweredHeadM);
  const head = p.state.walker.head.p;
  const drift = (p.n.idleHeadDeg * Math.PI) / 180;
  // His eyes rise and fall with his breath (performer.build.breathM) as he holds the look: the share is the most of
  // both ends of it and of its middle. (Left out until Dec 9, 2026, the share came to rest at 0.4199 to 0.4200 of the
  // frame's height on the takes kept, and at 0.4201, a step past what the lead allows, on a take whose way to the
  // thing lay some mm aside: MEASURED 2:15 AM MT on the take with the reading's stand moved, n3386.)
  const share = (lower: number): number => Math.max(...[-p.n.breathM, 0, p.n.breathM].flatMap((breath) => [-drift, 0, drift].map((tip) => highIn(p, shape, [head[0], p.feet[1] + cfg.walk.eyeHeightM - lower + breath, head[2]], at, tip))));
  if (share(most) <= CLOSE_SHARE_MOST) return most;
  let [low, high] = [0, most];
  for (let k = 0; k < 24; k += 1) { const mid = (low + high) / 2; if (share(mid) <= CLOSE_SHARE_MOST) low = mid; else high = mid; }
  return low;
}

/**
 * More time at what already stands (kit/03-METHOD.md, The performer, the named fallback of the length of the
 * play): he stands and looks, at the thing and about him by turns, each look as far and as long as the seed
 * draws. He is not slowed, nothing is added, and the pause is never frozen: the head, the breath and the hands go on.
 */
function stay(c: Ctx, looks: number, times: number, shape: SceneReach['shape'] | undefined, reads = false): void {
  const p = c.p;
  settle(p, c.r);
  const sunk = shape === undefined ? sunken(p) : [];
  if (sunk.length > 0) {
    // Under the water he does not linger (the lead's note n2440 of Dec 4, 2026, 10:24 AM MT, point 2, faults 1 and
    // 2): each look is the shortest look (performer.build.lookSeconds), at a thing that lies sunken in the pool, and
    // there are as many as the seconds the layout plans for the stop hold beside one longest look, which is left
    // for the look the grip itself gives the thing. The furthest thing first; then the nearest ones, the nearest
    // of all (the ring) last.
    const [least, most] = p.n.lookSeconds;
    // Where he went under a step from the point at the kerb (`underViewOf`), the stop is that point's.
    const view = c.r.under ?? null;
    const count = Math.min(looks, sunk.length, Math.max(1, Math.floor((stopSecondsHere(p, view?.kerb ?? null) - most) / least)));
    c.r.under = null;
    if (view !== null && p.flatTo(view.place) <= p.n.passWithinM && count > 2) {
      // Where he went under at the place the picture of the pool was taken from (`underViewOf`): his first look
      // is the picture's own, at what it looks at, the shortest look; then he wades the step to the point at the
      // kerb, his eyes on the furthest sunken thing; and at the kerb the nearest ones, the ring last, as before.
      // The picture's look and the wade take the place of as many looks as they last, so that he is under no longer.
      // The picture's look begins once his head rests (the deputy's note n3048 of Dec 7, 2026, point 2: "Take the
      // worst fault you can see in your part beside its picture, mend it"): it began as the table had his head
      // under, while the head still sank and his look still came round to the picture's line as his eyes went
      // down, so that he looked as the picture looks for a third of a second of the look's 1.1 and was off to
      // the kerb (MEASURED Dec 8, 2026, 9:19 AM MT: his eyes still and his look on the picture's line at 23 ticks,
      // 25,099 to 25,121). He waits until the head has come down (the time a lowered head takes to rest, from
      // the tick it set out) and his look rests on what the picture looks at, a shortest look at most; then the
      // shortest look.
      p.gaze = view.to;
      const began = p.state.tick;
      const rests = (view.down ?? began) + Math.ceil((p.n.headSettleSeconds * DUCK_SETTLE_TIMES) / p.dt);
      p.until(() => p.state.tick >= rests && offLookDeg(p, view.to) <= p.n.idleHeadDeg, least);
      p.wait(least);
      p.gaze = sunk[0] as Vec3;
      c.r.goal = view.kerb;
      p.walk([view.kerb], { stop: true, look: false });
      c.r.next = Math.max(c.r.next, view.last + 1);
      p.arrive(p.n.comeSeconds);
      halt(p);
      // He is under no longer for it: the wait, the picture's look and the wade come out of the time of his
      // looks (`count` shortest looks from the tick the first began). The whole looks that are left go to the
      // nearest things at the kerb, the ring last, after what is left over of a look, his eyes still on the
      // furthest thing; where no whole look is left, what is left over goes to the nearest of all, the ring,
      // which the grip looks at next.
      const each = Math.round(least / p.dt);
      const left = count * each - (p.state.tick - began);
      const whole = Math.max(0, Math.floor(left / each));
      const over = Math.max(0, left - whole * each);
      const near = sunken(p);
      if (whole === 0 && near.length > 0) p.gaze = near[near.length - 1] as Vec3;
      if (over > 0) p.wait(over * p.dt);
      if (whole > 0) for (const at of near.slice(near.length - Math.min(whole, near.length))) { p.gaze = at; p.wait(least); }
      return;
    }
    const seen = count <= 1 ? sunk.slice(-1) : count >= sunk.length ? sunk : [sunk[0] as Vec3, ...sunk.slice(sunk.length - (count - 1))];
    for (const at of seen) { p.gaze = at; p.wait(least); }
    return;
  }
  let took = false;
  // The thing he stays at, where a picture was taken close to it (the idol, the roots cut; references/approved,
  // the picture of the idol, close): he steps up to it as near as the place lets him and bends to it, so that it
  // stands larger in his frame than from where the cut left him, and no larger than `CLOSE_SHARE_MOST`. At a
  // metre from it, standing, it took a third of his frame's height where the picture has it at more than half
  // (MEASURED Dec 8, 2026, 8:46 AM MT, tick 33,300: 0.332; the picture's camera of the layout: 0.568).
  // The thing itself: the first thing of the acts ahead that lies in the world to be taken (a thing of the
  // table's that no hand holds and that rides nowhere on him), where it lies by him: no further from his feet than
  // a step and an arm's reach (as `underViewOf` reads it). Its box is the layout's: the smallest box of the unit
  // he stands in that its grip lies within (world/layout.json, `solids`).
  const lying = shape === undefined ? undefined : (c.ahead ?? []).find((a) => a.thing !== undefined && p.world.table.tools.some((t) => t.id === a.thing) && holders(p, a.thing).length === 0 && handsOf(p).rides[a.thing] === undefined && handsOf(p).things[a.thing]?.pose !== undefined)?.thing;
  const grip = lying === undefined ? null : gripOf(p, lying);
  const nearby = grip === null || p.flatTo(grip) > p.world.sources.config.walk.stepLengthM + p.n.armReachM ? undefined : boxAbout(p, grip);
  const close = nearby === undefined ? null : closeViewOf(p, nearby);
  // He steps up to it as he does to take it (`pickUp`): to where it is an arm's stand-off from him, or as near as the place lets him.
  if (close !== null && grip !== null && p.flatTo(grip) > p.n.standOffM) {
    p.gaze = grip;
    p.walk([[grip[0] + ((p.feet[0] - grip[0]) / p.flatTo(grip)) * p.n.standOffM, grip[2] + ((p.feet[2] - grip[2]) / p.flatTo(grip)) * p.n.standOffM]]);
    p.arrive(p.n.comeSeconds);
  }
  // A thing that still stands after the act (`still`: the murals, lit) and has a long side: his looks at it go along
  // it, to one side of its middle and to the other, as far as the seed draws and no further than his eyes see it
  // free (a pier of the hall stands before the murals' near end). Its middle he has looked at as he lit it.
  // Every look went to the one place of it nearest his feet, a third of a metre under his eyes, so that the same
  // metre of the painted wall stood in his frame six times and its upper band never (MEASURED Dec 7, 2026, 11:49 AM MT).
  // After an act that took its thing from over another (`bared`: the roots cut from over the murals) his looks go
  // the same way to what it laid bare, the first to its middle where his eyes see it free: his first look after the
  // cut went to the nearest place of where the roots had hung, a pier of the hall and bare courses a metre from his
  // eyes (SEEN Dec 7, 2026, 12:05 PM MT, tick 16,300).
  const face = c.still === true ? shape : c.bared;
  const wide = face !== undefined;
  // A place of the face is free for a look where his eyes see it and the face a body's width to either side of it:
  // a look at a place just clear of the pier had the pier over the right 40 % of his frame (SEEN at tick 17,560).
  const halfLong = face !== undefined && face.kind === 'box' ? Math.max(face.size[0], face.size[2]) / 2 : 1;
  const beside = p.world.sources.config.walk.bodyWidthM / halfLong;
  const free = (f: number, g: number): boolean => face !== undefined && [f - beside, f, f + beside].every((x) => faceSeen(p, onFace(p, face, Math.max(-1, Math.min(1, x)), g)));
  let side = wide && p.stream('along').next() < 0.5 ? 1 : -1;
  // The places of the face open to a look, read once from where he stands: every tenth of its half length to
  // either side of its middle that is free, as far as the strip he looks at lies within the face. Each is looked at
  // once, and none next to the one before: drawn anew and halved toward the middle until free, three of his seven
  // looks at the murals rested within 6 cm of one another, in what the pier leaves free of their near side
  // (MEASURED Dec 7, 2026, 12:43 PM MT; SEEN 12:58 PM MT).
  const open: number[] = [];
  if (wide) for (let k = 1; k * 0.1 <= 1 - 2 * beside; k += 1) for (const to of [k * 0.1, -k * 0.1]) if (free(to, 0)) open.push(to);
  // Its middle he has looked at as he lit it.
  let last: number | null = c.still === true ? 0 : null;
  for (let i = 0; i < looks; i += 1) {
    if (shape !== undefined && i % 2 === 0) {
      let at = pointIn(p, shape, 0.1);
      if (wide) {
        const s = p.stream('along');
        let f = side * (0.25 + 0.6 * s.next());
        const g = 0.5 * (s.next() - 0.5);
        side = -side;
        const was = last;
        const apartFromLast = open.filter((x) => was === null || Math.abs(x - was) > 0.15);
        const from = apartFromLast.length > 0 ? apartFromLast : open;
        if (c.still !== true && i === 0 && free(0, 0)) f = 0;
        else if (from.length > 0) {
          f = from[Math.min(from.length - 1, Math.floor(s.next() * from.length))];
          open.splice(open.indexOf(f), 1);
        } else for (let n = 0; n < 3 && !free(f, g); n += 1) f /= 2;
        last = f;
        at = onFace(p, face, f, g);
      }
      // The first look, the lantern up (n2610, point 2): he bends to a thing that lies low, as he does to reach it
      // (the journal on its slab), and his look stays on it until the hand is down again.
      // Not while he reads (the lead's note n2930, point 3 (1)): over a thing that lies low and that his hands take
      // without a tool the hand at his left stays down, the lantern where he carries it, so that it does not stand
      // over what the picture of the place shows beside the slab. At his other stays the raise holds.
      if (i === 0) { if (!reads) took = lanternUp(p, c.r, `stay ${p.state.walker.table.at}`, p.n.lookSeconds[1] * times); if (!c.bookRest) bendFor(p, at[1]); }
      // A look at the thing itself that goes down to it, lower than his look on his way
      // (performer.build.walkLookDownDeg): the hand at his right goes down for it and the blade hangs (`lowTick`),
      // as at his looks about him that go down to a thing (below) and at a picture's look (n3030, point 3: "hands
      // and what they carry rest low; at most a tip shows at the frame's lower edge"), and stays down until he
      // turns from the thing: at the idol, the roots cut, the hand stood in the lower right of his view and the
      // whole blade from there to the middle of it, its tip at the idol, at each of his five looks at it (MEASURED
      // and SEEN Dec 8, 2026, 3:51 AM MT, tick 33,300).
      const eye = p.state.walker.head.p;
      const steep = Math.atan2(eye[1] - at[1], Math.hypot(at[0] - eye[0], at[2] - eye[2])) > (p.n.walkLookDownDeg * Math.PI) / 180;
      const rightHand = HAND_NAMES.find((hand) => hand !== p.leftHand);
      if (steep && rightHand !== undefined) askLow(p, c.r, rightHand);
      // The look from close by: his head goes down to the picture's height and stays there while he stays; with
      // his head lowered his hands stand higher in his view, so the hand at his right rests low (`viewFirst`).
      if (close !== null && nearby !== undefined) { at = [nearby.centre[0], nearby.centre[1], nearby.centre[2]]; p.duckM = closeLowerM(p, nearby, at, close.eyeY); if (rightHand !== undefined) askLow(p, c.r, rightHand); }
      lookAt(p, at, times);
      if (i === 0) { lanternDown(p, c.r); if (close === null) p.duckM = 0; lowerLook(p, false); }
      if (i === 0 && c.bookRest) standFromBook(c);
    }
    else {
      const [least, most] = p.n.lookSeconds;
      // A look about him that goes down to a thing of the place (./route.ts, `thingAside`): his hands and what they
      // carry rest low for it, as at a picture's look (n3030, point 3), so that the blade does not stand before the
      // thing (MEASURED Dec 7, 2026, 5:48 PM MT, tick 3,900: the blade up to a third of his frame's height before
      // the break of the boardwalk); the hand comes up as the look ends, where this look asked it down.
      const thing = thingAside(p);
      const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
      const down = thing !== null && thing.centre[1] < p.state.walker.head.p[1] && right !== undefined && c.r.low === null;
      if (down) c.r.low = { hand: right, from: p.state.tick, until: null };
      lookAround(p, 1);
      p.wait((least + (most - least) * p.stream('stay').next()) * (times - 1));
      if (down && c.r.low !== null && c.r.low.until === null) c.r.low.until = p.state.tick;
    }
  }
  // The hand at his right comes up again as he turns from it.
  // The hand stays down where what it holds is put away next (`goesAwayNext`).
  if (!c.bookRest && c.r.low !== null && c.r.low.until === null && !goesAwayNext(c)) c.r.low.until = p.state.tick;
  // He rises from the look from close by as he turns from the thing.
  if (close !== null) p.duckM = 0;
  lanternBack(p, c.r, took);
}

/**
 * How far before the spider's body he stands as it rears, seen from above, so that it is as wide in his frame as
 * in the picture of the spider (the deputy's note n3049 of Dec 7, 2026: "the spider is too near to read; stand
 * back so its span reads as in `S08`"): `picturedStandM` (src/perform/view.ts), from that picture's camera in
 * world/layout.json and from the spider as it is drawn reared; and no further than the light of the lantern, held
 * as `fightLight` holds it, reaches the reared body from (`creatures.spider.build.lightReachM` and the body's
 * ball), a body's width (`walk.bodyWidthM`) kept in hand. Null where the layout has no such camera.
 */
function fightFarM(p: Performer): number | null {
  const n = spiderNumbers(p.world);
  const config = p.world.sources.config as unknown as { walk: { eyeHeightM: number; bodyWidthM: number } };
  const asPictured = picturedStandM(p.world);
  if (asPictured === null) return null;
  // The light: from where the lantern hangs as he holds it, to the middle of the body as it stands reared at its place.
  const reared = standing(p.world, REAR, 0, { p: n.fight, yawDeg: n.upHallDeg }, n.travelM);
  const ball = spiderShapes(reared, n.rearTicks - 1, p.world).find((b) => b.verb === n.light.verb && b.thing === n.light.thing);
  if (!ball) return asPictured;
  const [, belowM, aheadM] = fightLight(p);
  const highM = config.walk.eyeHeightM - belowM - handsBuild(p.world).lanternBodyM[1] / 2;
  const reachM = n.lightReachM + ball.radiusM - config.walk.bodyWidthM;
  const flatM = Math.sqrt(Math.max(0, reachM * reachM - (highM - (ball.centre[1] - n.fight[1])) ** 2));
  const lit = flatM + aheadM - Math.hypot(ball.centre[0] - n.fight[0], ball.centre[2] - n.fight[2]);
  return Math.max(n.fightGapM, Math.min(asPictured, lit));
}

/**
 * Before the lantern's act he takes his stand, going backward, his eyes on the spider (the deputy's note n3049 of
 * Dec 7, 2026).
 *
 * Where he has walked into the state going back and the table has no place yet to count his step from
 * (`WalkerPart.stoodAt`: none until he stands), he goes on back up the hall, the lantern low, to where its span
 * reads as in the picture of the spider (`fightFarM` before its place, on the line from its place to his in the
 * layout). The spider comes no further than its place; where it rears and strikes as he goes, the strike falls
 * short of him. True is given back for that stand.
 *
 * Where the table has such a place (he stood for a hit there), he goes back from it by less than the step the
 * table reads: half a body's width (`walk.bodyWidthM`) short of `walk.stepLengthM`. False is given back.
 */
function standBack(p: Performer, back: readonly [number, number], done: () => boolean): boolean {
  const n = spiderNumbers(p.world);
  const walks = p.world.sources.config.walk;
  const mark = p.state.walker.stoodAt;
  const far = mark === undefined ? fightFarM(p) : null;
  if (far !== null) {
    // From where it stands: from its place while it still comes after him (it comes no further), and from where
    // it has stopped to rear once it has (it rears where it is the fight's distance from him, and comes no more).
    const slot = (): SpiderSlot | undefined => p.state.slots[SPIDER] as SpiderSlot | undefined;
    const stand = (from: Vec3): [number, number] => [from[0] + back[0] * far, from[2] + back[1] * far];
    const behind = (to: readonly [number, number]): boolean => (to[0] - p.feet[0]) * back[0] + (to[1] - p.feet[2]) * back[1] > 0;
    let comes = slot()?.action === COMES;
    let to = stand(comes ? n.fight : slot()?.body.p ?? n.fight);
    if (behind(to)) p.walk([to], { stop: true, share: 1, look: false, back: true });
    p.until(() => {
      if (done()) return true;
      if (comes && slot()?.action !== COMES) {
        comes = false;
        to = stand(slot()?.body.p ?? n.fight);
        if (behind(to)) p.walk([to], { stop: true, share: 1, look: false, back: true });
        else p.walk([]);
      }
      return !comes && !p.walking;
    }, p.n.wayOnSeconds);
    halt(p);
    return true;
  }
  const from = mark ?? p.feet;
  const leftM = walks.stepLengthM - walks.bodyWidthM / 2 - ((p.feet[0] - from[0]) * back[0] + (p.feet[2] - from[2]) * back[1]);
  // He does not wait to stand there: the lantern's act (`lightHeld`) takes its tick from the rear, not from his feet.
  if (leftM > 0) p.walk([[p.feet[0] + back[0] * leftM, p.feet[2] + back[1] * leftM]], { stop: true, share: 1, look: false, back: true });
  return false;
}

/**
 * A step of the feet that the table reads as an act (types.ts, ActRow.step): he steps back from what he faces
 * without turning from it, the ground of one step and a little more, against the way the set-back of the
 * state faces (world/layout.json), as the walk measures it. Before it, the lantern's act: he takes his stand
 * (`standBack`) and holds the lantern up to the spider as it rears (`lightHeld`). Where that stand is the far
 * one, he comes on at it again in the hit that follows (`hit`), as it rears and strikes short of him.
 */
function stepBack(c: Ctx, row: ActRow, done: () => boolean): void {
  const p = c.p;
  const setBack = allSetBacks(p.world.table).find((x) => x.obstacle.includes(row.from));
  const faces = p.world.sources.layout.areas.flatMap((a) => a.obstacles).find((o) => o.name === setBack?.id)?.faces;
  const yaw = faces && Math.hypot(faces[0], faces[2]) > 0 ? headingOf(faces[0], faces[2]) : p.state.walker.rig.yawDeg;
  const [fx, fz] = facing(yaw);
  const stepM = p.world.sources.config.walk.stepLengthM;
  const body = bodyShapes(p.state, p.world)[0];
  if (body) p.gaze = afterHim(p) ?? body.centre;
  const far = standBack(p, [-fx, -fz], done);
  if (done()) return;
  if (body) p.gaze = afterHim(p, far ? 0 : stepM) ?? body.centre;
  // First the lantern, held up to it as it rears; then the step back.
  lightHeld(p, c.r, done, !far);
  for (let i = 0; i < p.n.stepBackMostSteps && !done(); i += 1) {
    const length = stepM * (p.n.stepBackStepTimes[0] + p.n.stepBackStepTimes[1] * p.stream('step').next());
    p.walk([[p.feet[0] - fx * length, p.feet[2] - fz * length]], { share: 1, look: false, back: true });
    p.until(() => done() || !p.walking, 8);
  }
  halt(p);
  if (!p.until(done, 2)) throw new Missed('he stepped back and the table does not have the step');
}

/**
 * An act that the table reads from the head against the water he stands in (types.ts, ActRow.head). Under: he
 * wades on along the way to where the water stands over his eyes as he lowers them, and puts his head under,
 * down to the height the config has for a lowered head (engine.desktopLoweredHeadM). Up: he raises it again.
 */
function headAct(c: Ctx, row: ActRow, done: () => boolean): void {
  const p = c.p;
  const cfg = p.world.sources.config as unknown as { engine: { desktopLoweredHeadM: number }; walk: { eyeHeightM: number } };
  if (row.head === 'up') {
    p.duckM = 0;
    if (!p.until(done, p.n.headActSeconds)) throw new Missed('he raised his head and the table does not have it');
    return;
  }
  // Deep enough where the water stands over the eyes of a head lowered by performer.build.duckM: lowered all the way, they are well under.
  const need = cfg.walk.eyeHeightM - p.n.duckM;
  const from = p.state.walker.table.at;
  const left = (): boolean => p.state.walker.table.at !== from;
  // He goes under where the way has him stand for what the hands do next under the water (world/layout.json: the point at
  // the kerb): the point of the way that lies nearest to what the scene hands in for that act, in the state this one leads to.
  const then = c.after;
  const shape = then?.thing === undefined ? undefined
    : reachAt(p.world, { ...p.state, walker: { ...p.state.walker, table: { ...p.state.walker.table, at: row.to } } }).find((x) => x.verb === then.verb && x.thing === then.thing)?.shape;
  let last = Math.min(c.r.next, c.r.points.length - 1);
  if (shape !== undefined) for (let i = c.r.next; i < c.r.points.length; i += 1) if (gapTo(shape, c.r.points[i][0], c.r.points[i][2]) < gapTo(shape, c.r.points[last][0], c.r.points[last][2])) last = i;
  // Where the picture of the place was taken under its water a step from that point, he goes under there, and
  // the point at the kerb stays before him (`underViewOf`; `stay` wades him to it after the picture's look).
  const view = c.r.next < c.r.points.length ? underViewOf(p, c.r.points[last] as Vec3, last) : null;
  c.r.under = view;
  if (view !== null) {
    c.r.goal = view.place;
    p.walk([...c.r.points.slice(c.r.next, last), view.place], { stop: true });
    c.r.next = last;
    p.until(() => left() || !p.walking, p.n.comeSeconds);
  }
  else if (c.r.next < c.r.points.length) {
    c.r.goal = c.r.points[last];
    p.walk(c.r.points.slice(c.r.next, last + 1), { stop: true });
    c.r.next = last + 1;
    p.until(() => left() || !p.walking, p.n.comeSeconds);
  }
  if (!left() && p.state.walker.depthM < need) { c.r.under = null; onward(p, c.r, () => p.state.walker.depthM >= need || left(), false, p.n.comeSeconds); }
  if (left()) throw new Missed('the way led out of the state before the water stood deep enough to put the head under');
  halt(p);
  // He turns to the pool as the picture looks at it before his head goes down, so that his eyes go under looking so.
  const under = c.r.under ?? null;
  if (under !== null) { p.gaze = under.to; p.until(() => left() || offLookDeg(p, under.to) <= p.n.idleHeadDeg, p.n.comeSeconds); under.down = p.state.tick; }
  p.duckM = cfg.walk.eyeHeightM - cfg.engine.desktopLoweredHeadM;
  if (!p.until(done, p.n.headActSeconds)) throw new Missed('he put his head under the water and the table does not have it');
}

/**
 * Where the first act of the way after setting a thing down is a cut of a scene's shape, he goes to his stand before that shape first
 * and sets the thing down there: it lies at his feet while he cuts, and he neither walks back for it nor turns his
 * back to the way (walk_builder's place 2, note n2610, point 5). Where the next act is no such cut nothing is done.
 */
function toCutStand(c: Ctx): void {
  const { p, r } = c;
  // The first act ahead that is none of the hands' own (taking the tool up comes between).
  const then = (c.ahead ?? []).find((a) => !(HAND_VERBS as readonly string[]).includes(a.verb));
  if (then?.thing === undefined) return;
  const found = shapesFor(p, then)[0];
  if (!found) return;
  const units = p.world.sources.config.units as unknown as Record<string, { build?: { cut?: { verb?: string; thing?: string; reachM?: number } } }>;
  const near = units[found.unit]?.build?.cut;
  if (!near || near.verb !== then.verb || near.thing !== then.thing) return;
  const stand = p.n.curtainStandBackM - (near.reachM ?? 0);
  alongTo(p, r, found.shape, stand);
  const first = pointIn(p, found.shape, 0);
  const off = p.flatTo(first);
  if (off > stand) {
    p.walk([[first[0] + ((p.feet[0] - first[0]) / off) * stand, first[2] + ((p.feet[2] - first[2]) / off) * stand]], { share: 0.5 });
    p.arrive(p.n.comeSeconds);
  }
}

/**
 * The thing of two hands that lies set down while this act is played and that the outline has him take up again
 * right after it, with nothing but acts of the hands between (the tool put away): its id; null else. After such an
 * act he does not stay with the tool in his hand and the thing on the ground (the lead's note n3030 of Dec 5, 2026,
 * 11:45 AM MT, point 1: "With empty hands he looks at the way he opened, a breath, then takes the disc up and
 * walks at once. Nobody stands still holding a heavy stone").
 */
function opensFor(p: Performer, ahead: readonly Input[]): string | null {
  const then = ahead.find((a) => a.verb !== STOW && a.verb !== HOLD);
  if (then === undefined || then.verb !== HAND_VERBS[3] || then.thing === undefined) return null;
  const tool = p.world.table.tools.find((t) => t.id === then.thing);
  return tool !== undefined && tool.hands > 1 && holders(p, then.thing).length === 0 ? then.thing : null;
}

/**
 * The door of the place he stands in through which his way goes on (world/layout.json, `doors` of the area: one
 * that leads from this unit to another and has a height), null where the place has none.
 */
function doorOnOf(p: Performer): { at: Vec3; width: number; height: number; min: number[]; max: number[] } | null {
  type Laid = { bounds?: { min?: number[]; max?: number[] }; doors?: { p?: number[] | null; width?: number | null; height?: number | null; from_unit?: string; to_unit?: string }[] };
  const unit = p.state.walker.table.at.split('.')[0];
  const area = p.world.sources.layout.areas.find((a) => a.unit === unit) as unknown as Laid | undefined;
  const door = (area?.doors ?? []).find((d) => d.from_unit === unit && d.to_unit !== unit && Array.isArray(d.p) && d.p.length === 3 && typeof d.width === 'number' && typeof d.height === 'number' && d.height > 0);
  const [min, max] = [area?.bounds?.min, area?.bounds?.max];
  if (door === undefined || !Array.isArray(door.p) || typeof door.width !== 'number' || typeof door.height !== 'number' || !Array.isArray(min) || !Array.isArray(max)) return null;
  return { at: [door.p[0], door.p[1], door.p[2]], width: door.width, height: door.height, min, max };
}

/**
 * Before the breath at a way he opened that goes on through a door of the place (`doorOnOf`): he steps back from
 * it with empty hands, his eyes on its middle, as far as it takes for the door's whole opening, its width and its
 * height, to stand in his frame at a look at its middle (the frame of `viewOf`) with half his body's width
 * (walk.bodyWidthM) of room about it, and no further than the bounds of the place reach behind him. From there
 * he breathes, walks back to the thing he set down, takes it up and walks at once (the lead's note n3043 of Dec 5,
 * 2026, Ask B: "he steps back with empty hands, sees the door whole, breathes, walks back to the disc, takes it up
 * and walks at once"; the line of n2930, point 3 (5), on his feet "holds for the cut alone"). Quality first (the lead's note n3040, point 3: "work first on what in your frames is furthest from
 * the approved picture"): beside the picture of the gate his breath showed the round door's ring alone, from an
 * arm's length; the picture shows the door whole in the temple's front.
 */
function backFromDoor(p: Performer): Vec3 | null {
  const door = doorOnOf(p);
  if (door === null) return null;
  const view = viewOf(p.world);
  const eyes = p.state.walker.head.p;
  const [far, farEyes] = [Math.hypot(p.feet[0] - door.at[0], p.feet[2] - door.at[2]), Math.hypot(eyes[0] - door.at[0], eyes[2] - door.at[2])];
  // How far his eyes must stand from it for its half width and its half height, each with that room, to fill no
  // more than the half frame.
  const room = p.world.sources.config.walk.bodyWidthM / 2;
  const need = Math.max((door.width / 2 + room) / view.halfWide, (door.height / 2 + room) / view.halfHigh);
  if (!(far > 0) || farEyes >= need) return door.at;
  const [ux, uz] = [(p.feet[0] - door.at[0]) / far, (p.feet[2] - door.at[2]) / far];
  // His feet as far behind his eyes as they stand now; inside the bounds of the place.
  const to = far + (need - farEyes);
  const [x, z] = [Math.min(door.max[0], Math.max(door.min[0], door.at[0] + ux * to)), Math.min(door.max[2], Math.max(door.min[2], door.at[2] + uz * to))];
  p.gaze = door.at;
  p.walk([[x, z]], { share: 0.5, look: false, back: true });
  p.until(() => !p.walking, p.n.comeSeconds);
  halt(p);
  return door.at;
}

/**
 * With empty hands he looks along the way he opened, flat, for one breath (performer.build.breathSeconds); his
 * feet stand. Where the way goes on through a door of the place he steps back from it first and looks at its
 * middle (`backFromDoor`).
 */
function breathAtTheWay(c: Ctx): void {
  const { p, r } = c;
  settle(p, r);
  const door = backFromDoor(p);
  const on = r.points[r.next];
  if (door !== null) p.gaze = door;
  else if (on !== undefined) p.gaze = [on[0], p.state.walker.head.p[1], on[2]];
  p.wait(p.n.breathSeconds);
  p.gaze = null;
}

/** Plays one act of the route. `done` says whether the table has it. */
function play(c: Ctx, act: Input, done: () => boolean, run: boolean, goesOn: boolean): void {
  const { p, r } = c;
  if (act.thing === undefined) {
    const at = p.state.walker.table.at;
    const sill = logRows(p).find((x) => x.to === at);
    if (sill) { passLogs(c, sill.point, done); return; }
    if (logRows(p).some((x) => x.obstacle.includes(at))) { passing(c, done); c.pace = undefined; return; }
    const stepRow = rowOf(p, act);
    if (stepRow?.step !== undefined) { stepBack(c, stepRow, done); return; }
    if (stepRow?.head !== undefined) { headAct(c, stepRow, done); return; }
    go(p, r, act, run, goesOn);
    return;
  }
  const thing = act.thing;
  const row = rowOf(p, act);
  const tool = row?.needs?.inHand?.[0];
  if (bodyShapes(p.state, p.world).some((b) => b.verb === act.verb && b.thing === thing) && tool !== undefined) { hit(c, act, tool, done); return; }
  const gap = unitBuild<GateBuild>(p.world.sources, GATE).shut;
  if (gap.verb === act.verb && gap.thing === thing) { squeeze(c, done, run); return; }
  settle(p, r);
  // What the table already has is not played again; an act that leaves the table as it stands (`still`: the murals
  // lit) is not one of those: the table "has" it before he has lifted a hand, and he passed it over.
  if (done() && c.still !== true) return;
  if (tool !== undefined && atLogs(p, act)) { cutRope(c, act, tool, done); return; }
  if (act.verb === 'take' && p.state.walker.table.tools[thing] === 'found') {
    // Where the thing lies by a stop beside which the picture of the next place was taken: the look where that
    // picture looks first (`lookAhead`; the lead's note n3040: "before he bends for the disc"), where he has not made it.
    // The thing lies by that stop, or he stands by it: he comes to the stop, his hand going down as he comes, and looks.
    const near = stopNearM(p.world, p.n);
    const lies = gripOf(p, thing);
    const by = r.points.findIndex((at, k) => aheadDue(p, r, k) && (p.flatTo(at) <= near || Math.hypot(lies[0] - at[0], lies[2] - at[2]) <= near));
    if (by >= 0) {
      const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
      if (right !== undefined && r.low === null) r.low = { hand: right, from: p.state.tick, until: null };
      lookFromUnder(p, r, by, run);
      if (p.flatTo(r.points[by]) > p.n.passWithinM) { p.walk([r.points[by]], { stop: true, run }); p.until(() => !p.walking, p.n.comeSeconds); }
      halt(p);
      lookAhead(p, r, by);
    }
    pickUp(p, thing);
    return;
  }
  // A hand that stayed down for it (`goesAwayNext`) is let go as it sets out to where the thing rides.
  if (act.verb === STOW) { if (r.low !== null && r.low.until === null && r.low.fight !== true && r.low.wet !== true && holders(p, thing).includes(r.low.hand)) r.low.until = p.state.tick; const asked = lowBeside(c, thing); const on = takesNext(c, thing); if (on) keepLow(p, r); stow(p, thing, { rest: !on }); if (asked && r.low !== null && r.low.until === null) r.low.until = p.state.tick; return; }
  if (act.verb === HOLD) { hold(p, thing); return; }
  if (act.verb === HAND_VERBS[2]) { toCutStand(c); setDown(p, thing); return; }
  if (act.verb === HAND_VERBS[3]) {
    // The way he opened, looked at with empty hands for a breath (performer.build.breathSeconds) before he takes up
    // again what he set down to open it (the lead's note n3030, point 1; `opensFor`).
    if (c.opened === thing) { c.opened = undefined; breathAtTheWay(c); }
    pickUp(p, thing);
    return;
  }
  const found = shapesFor(p, act)[0];
  if (!found) { onward(p, r, done, run); return; }
  const units = p.world.sources.config.units as unknown as Record<string, { build?: { cut?: { verb?: string; thing?: string; reachM?: number } } }>;
  const near = units[found.unit]?.build?.cut;
  if (near && near.verb === act.verb && near.thing === thing && handsOf(p).blade) { alongTo(p, r, found.shape, p.n.curtainStandBackM - (near.reachM ?? 0)); cutThrough(p, act, done, backsAway(p, r, found.shape)); return; }
  const disc = discRows(p.world);
  if (disc.fit.verb === act.verb && disc.fit.thing === thing) { fit(c, act, done); return; }
  if (disc.turn.verb === act.verb && disc.turn.thing === thing) { turn(c, act, done); return; }
  if (tool !== undefined) { withTool(c, act, tool, done); return; }
  withGrip(c, act, done);
}

/** The whole route. Gives back how far it came. */
export function wholeRoute(p: Performer): Told {
  const acts = routeActs(p);
  const table = p.world.table;
  const same = (w: Walker): boolean => p.state.walker.table.at === w.at && Object.keys(w.tools).every((t) => p.state.walker.table.tools[t] === w.tools[t]);
  // The table's walker, stepped along the outline beside the real one: after each act the two must stand alike.
  const way = wayPoints(p);
  const c: Ctx = { p, r: { ...way, framed: way.stops.map(() => false), aheadSeen: way.stops.map(() => false), passed: way.stops.map(() => false), looked: way.stops.map(() => false), held: way.stops.map(() => 0), hands: false, feetWas: null, next: 0, goal: null, up: null, upAt: [], light: null, low: null, roof: 0, roofBase: 0, roofSet: 0, roofFeet: null, roofAlong: null }, want: startWalk(table, p.state.seed).walker };
  // The looks where the picture of a next place looks, each owed until he has made it standing at its stop (`lookAhead`).
  p.owedViews = way.aheads.flatMap((at, k) => { const from = way.aheadFroms[k]; return at === null || from === null ? [] : [{ from, at }]; });
  // The lantern taken from where it rides for a look, and put back: acts of the hands the outline does not name.
  const lightThing = handsBuild(p.world).lightThing;
  c.r.light = {
    take: () => {
      const slot = handsOf(p);
      if (slot.things[lightThing]?.place !== 'rides' || c.want.tools[lightThing] === undefined || typeof slot.hands[handFor(p, lightThing)].holds === 'string') return false;
      extra(c, { verb: HOLD, thing: lightThing });
      return true;
    },
    stow: () => extra(c, { verb: STOW, thing: lightThing }),
  };
  p.each = () => { counts(p, c.r); lanternTick(p, c.r); backLookTick(p, c.r); lowTick(p, c.r); bookStep(c); roofTick(p, c.r); };
  let n = 0;
  // A take that begins later begins with what its hands hold held.
  for (const hand of HAND_NAMES) if (typeof handsOf(p).hands[hand].holds === 'string') p.grip(hand, true);
  if (same(c.want)) landingClip(p);
  // What is already played: the landing clip, or what a take that begins later starts with.
  while (n < acts.length && !same(c.want)) { const next = step(table, c.want, acts[n]); if (next.ok) c.want = next.walker; n += 1; }
  const stops = (): StopHeld[] => c.r.stops.flatMap((seconds, i) => (seconds > 0 ? [{ at: c.r.points[i], seconds, heldSeconds: stoodBy(p, c.r, i) }] : []));
  if (!same(c.want)) return { acts: 0, of: acts.length, endedIn: p.state.walker.table.at, stoppedAt: nameOf(acts[0]), why: 'the walk does not stand on the outline', passedOver: [], stops: stops() };
  const r = c.r;
  let nearest = 0;
  r.points.forEach((at, i) => { if (apart(at, p.feet) < apart(r.points[nearest], p.feet)) nearest = i; });
  r.next = nearest + 1;
  let stoppedAt: string | null = null;
  let why: string | null = null;
  const lingers = staysOf(p);
  const passedOver: string[] = [];
  for (; n < acts.length; n += 1) {
    const act = acts[n];
    try {
      // A tool the act asks for in a hand, put away for a grip before, is taken up again first.
      const asked = actsFrom(table, c.want.at).find((a) => a.by === 'walker' && a.verb === act.verb && a.thing === act.thing)?.needs?.inHand ?? [];
      for (const tool of asked) if (c.want.tools[tool] !== undefined && holders(p, tool).length === 0 && handsOf(p).rides[tool] !== undefined && bodyShapes(p.state, p.world).every((b) => b.thing !== act.thing)) { settle(p, c.r); extra(c, { verb: HOLD, thing: tool }); }
      const next = step(table, c.want, act);
      // An act of the fight that the outline has for a creature that may be down by then is passed over.
      if (!next.ok && act.ifHere) { passedOver.push(`${nameOf(act)} (the table has no such act there by then)`); continue; }
      if (!next.ok) throw new Missed(`the table refuses it on the outline: ${next.why ?? ''}`);
      // A step from the murals to the murals leaves the table and tools unchanged even before the act.
      const murals = c.want.at === 'roots.murals' && act.verb === 'light' && act.thing === 'murals';
      const fromEvent = p.events.length;
      const done = (): boolean => {
        const now = step(table, c.want, act);
        if (!now.ok || !same(now.walker)) return false;
        if (!murals) return true;
        return slotOf<RootsSlot>(p.state, ROOTS).lit === true && p.events.slice(fromEvent).some((e) =>
          e.kind === 'table' && e.act === 'roots.murals:light:murals' && e.event.kind === 'beat' &&
          e.event.creature === 'insects' && e.event.does === -1);
      };
      const after = acts[n + 1];
      const linger = lingers.stays.find((x) => x.from === c.want.at && x.act === nameOf(act));
      const row = rowOf(p, act);
      c.after = after;
      c.ahead = acts.slice(n + 1);
      c.stays = linger !== undefined;
      // An act at a thing that leaves the table as it stands: the same place, the same tools, nothing else changed.
      c.still = act.thing !== undefined && JSON.stringify(next.walker) === JSON.stringify(c.want);
      const seen = linger !== undefined && act.thing !== undefined ? thingFor(c, act)?.shape : undefined;
      // What the act lays bare: the thing of the next act at a thing, where the thing of this act stands over it and
      // the act takes it away (the roots cut from over the murals).
      const under = c.still || seen === undefined ? undefined : c.ahead?.find((a) => a.thing !== undefined);
      const bared = under === undefined ? undefined : shapesFor(p, under)[0]?.shape;
      c.bared = bared !== undefined && seen !== undefined && meet(seen, bared) ? bared : undefined;
      // First the look from where the picture of the place was taken, where the way has such a point in the area he is in.
      const book = act.verb === 'read' && act.thing === 'journal';
      viewFirst(p, c.r);
      // Where he stays over a thing that lies low and that his hands take without a tool (the journal on its slab), the
      // hand at his right goes lower as he comes to it, out of its way, until he turns from it (n2650, point 2).
      const right = HAND_NAMES.find((hand) => hand !== p.leftHand);
      const reads = seen !== undefined && (row?.needs?.inHand ?? []).length === 0 && pointIn(p, seen, 0.1)[1] - p.feet[1] < p.n.bendBelowM;
      if (book && reads && right !== undefined) askForBook(p, c.r, right, true);
      else if (reads && right !== undefined && c.r.low === null) c.r.low = { hand: right, from: p.state.tick, until: null };
      c.reads = reads;
      c.r.hands = act.thing !== undefined;
      play(c, act, done, act.verb === 'run', after !== undefined && after.thing === undefined);
      // A change that an act of the hands sets off and that takes its time (the far door's sinking) is watched to its end before he goes on.
      const lasts = row !== undefined && act.thing !== undefined ? changeTicks(p.world, row.id) : null;
      if (lasts !== null && p.until(done, 3)) { const on = c.r.points[c.r.next]; if (on) p.gaze = [on[0], p.state.walker.head.p[1], on[2]]; p.wait(lasts * p.dt); p.gaze = null; }
      if (!p.until(done, 3)) throw new Missed(`the table stands in \`${p.state.walker.table.at}\`, not in \`${next.walker.at}\`, or a thing is not where the act leaves it`);
      c.want = step(table, c.want, act).walker;
      // Where a thing of two hands waits on the ground to be taken up again he does not stay here: the look at the
      // way he opened comes with empty hands, before he takes it up (n3030, point 1; `opensFor`, `breathAtTheWay`).
      const waits = opensFor(p, acts.slice(n + 1));
      if (waits !== null) c.opened = waits;
      else if (linger !== undefined) stay(c, linger.looks, lingers.times, seen, reads);
      if (c.bookRest) afterReading(c);
      lowerLook(p, false);
      if (!c.bookRest && c.r.low !== null && c.r.low.until === null && !goesAwayNext(c)) c.r.low.until = p.state.tick;
      c.r.hands = false;
    } catch (fault) {
      if (!(fault instanceof Missed)) throw fault;
      stoppedAt = nameOf(act);
      why = `${fault.message} (tick ${p.state.tick}, in \`${p.state.walker.table.at}\`)`;
      break;
    }
    if (p.setBacks > 0) { stoppedAt = nameOf(act); why = `a set-back took the walker (tick ${p.state.tick})`; break; }
  }
  halt(p);
  // The last look back lasts the stop's seconds while the boat carries him on; then he rides on, looking back, until
  // the world has given every cue it owes the route (the wave has passed the boat) or the boat rests. The take ends there.
  const back = stoppedAt === null && aboard(p) !== null ? lastLook(p) : null;
  if (back) { p.gaze = lookBackWithGlance(p, back.at); p.wait(back.seconds); ridesOn(p); }
  else { if (stoppedAt === null) lookAround(p, 2); p.wait(1); }
  // A whole take ends on an even count of ticks: where it would be odd, he holds still one tick more.
  if (p.inputs.length % 2 !== 0) p.wait(p.dt);
  return { acts: n, of: acts.length, endedIn: p.state.walker.table.at, stoppedAt, why, passedOver, stops: stops() };
}
