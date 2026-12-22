// The test of the first whole take (kit/08-BUILD-ORDER.md, Phase 2, step 6; kit/03-METHOD.md, The performer,
// The length of the play). The whole route is played once, through the walk's own code: every act of the
// outline is played, the take ends where the table ends, no set-back takes the walker at the logs or anywhere
// else. Its length is read from its inputs and said against walk.minPlayMinutes: whether a take under that
// stands is the lead's ruling (his note of Dec 3, 2026, 6:01 AM MT), so the test says SHORT and does not fail on it.
// The same seed gives the same whole take, byte for byte. He has each thing in view as he takes it, and the spider
// as it begins to drop (the lead's rulings of Dec 3, 2026, 6:38 AM MT; ./view.ts). Of the checks that need no eyes, one is held here for the whole take: he presses against nothing. The others
// are held at every tick for the landing take (perform.test.ts); for the whole take they are not all clean yet.
// He goes through the gap of the round door on its line and slides along nothing (the lead's ruling of Dec 3, 2026, 9:00 AM MT),
// and comes to it clear of the end of the wall before it (the lead's note of Dec 3, 2026, 10:12 AM MT). A whole take ends on an even count of ticks.
// While the spider waits up in the strained webs he has it in view (kit/addenda/008, rule 10: in plain sight), and he stands on the boat as it carries him off.
// Through each strike of the spider its body and its eyes stay in his frame (the lead's note of Dec 3, 2026, 10:04 AM MT).
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { ALLIGATOR, alligatorNumbers, noseOf, shows, type AlligatorSlot } from '../creatures/alligator/rig.ts';
import { SPIDER, spiderNumbers, spiderPose, type SpiderSlot } from '../creatures/spider/rig.ts';
import { HANDS, HAND_NAMES, buildOf as handsBuildOf } from '../hands/numbers.ts';
import { bladeEnds, sizeOf } from '../hands/places.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { folioAt, tuckJournal } from '../hands/slot.ts';
import { bendOf, shoulderOf } from '../hands/rig.ts';
import { quatTimes } from '../walk/geometry.ts';
import { boarding } from '../scenes/escape/system.ts';
import { gapPoint, shutRows } from '../scenes/gate/system.ts';
import { reachAt } from '../scenes/reach.ts';
import { UNIT as ROOTS, type RootsSlot } from '../scenes/roots/system.ts';
import { drawing as hallDrawing, orderPart } from '../scenes/roots/draw.ts';
import { turnOf } from '../capture/hand-rest.ts';
import { type Words, wordsForEyes } from '../core/draw.ts';
import { facing as lineFacing } from '../core/letters.ts';
import { lineLengthM } from '../core/words-length.ts';
import { letterHeightOf } from '../hands/numbers.ts';
import type { Pose, Vec3, WorldState } from '../walk/contract.ts';
import { bottomOf, inside, topOf, turnedBy } from '../walk/geometry.ts';
import { gapTo } from '../walk/geometry.ts';
import { TAKE_FORMAT } from '../walk/play.ts';
import { movingOf } from '../walk/state.ts';
import { MAIN_HAND_SIDE } from '../capture/hand-side.ts';
import { bodyWatch, motionWatch, skinWatch, touchWatch, type SkinRow } from './checks.ts';
import { buildOf } from './numbers.ts';
import { clearOf } from './performer.ts';
import { skinRowsOf, worldOf } from './perform-node.ts';
import { perform, type Performed } from './take.ts';
import { asideSpanFaults, carriedLowFaults, carryFaults, carryWatch, downFaults, fightLookFaults, fightStandFaults, framed, headLookFaults, headLooks, heldTimeFaults, inFrame, passFaults, passWatch, pitchOf, retakeFaults, viewWatch, waitFaults, waitSight, wayFaults, waySpanFaults, wayWatch, viewOf } from './view.ts';
import { stayFaults, stayWatch } from './stay.ts';
import { backShotsOf, CLOSE_SHARE_MOST, middleOf, owedLater, stopNearM, type LaterRow } from './whole.ts';
import { READ_STAND_CLEAR_M } from './whole.ts';
import { restedOn, stillThings, type Thing } from './route.ts';

const root = resolve(import.meta.dirname, '..', '..');
const world = worldOf(root);
const n = buildOf(world);
const watch = motionWatch(world);
const view = viewWatch(world);
const touch = touchWatch(world);
/** The skins of the dressed creatures against his body, by the creatures' own measure, where this tree has it. */
const skin = skinWatch(skinRowsOf(world, root));
/** The hands against his own body: the ticks a hand's own point lies inside the walk's column, by run. A measure. */
const body = bodyWatch(world);
/** The passes of the blade through the vines that are cut: where he stood at each, and the hand and the grip of the tool in his frame at its ticks. */
const cuts = passWatch(world);
/** His looks beside the way as he walks: the runs of ticks his head is turned off the way his feet go. */
const ways = wayWatch(world);
/** The thing he carries in both hands: the spans of ticks he carries it, and the ticks at which the middle of his view lies on its face. */
const carry = carryWatch(world);
let run: Performed;
/**
 * No limit by the clock on the wall for a play of the take (the lead's note of Dec 3, 2026, 11:18 AM MT: a red by time
 * alone is no finding). A play is one call that returns: the runner's clock cannot stop it, it can only call a play
 * that ended well red for having been slow on a busy machine. What ends a play that goes wrong is its own count of
 * ticks: every wait of the performer ends by the fixed clock (performer.build.comeSeconds, wayOnSeconds,
 * headActSeconds) and names where it stopped.
 */
const NO_CLOCK = 0;
/** The gap of the round door at its last: its middle, a point half a body's width inside it on the way through, and how he stood to that line while in it. */
const gapMiddle = gapPoint(world.sources, 0);
const gapInside = gapPoint(world.sources, world.sources.config.walk.bodyWidthM / 2);
const inGap = { ticks: 0, mostOffM: 0 };
/** Coming to the gap: where he stops before it, a body's width from its middle, and how he stood to the line that comes in to that point from a body's width back and a body's width out, over the last body's width of his way to it. */
const gapBefore = gapPoint(world.sources, world.sources.config.walk.bodyWidthM);
const toGap = { ticks: 0, mostOffM: 0, came: false, side: 0 };
/** On the boat as it is carried off: the ticks he is on its floor, how far from its middle he stands at the last, and the ticks his inputs ask a step after he has come to stand there. */
const onBoat = { ticks: 0, lastOffM: Infinity, stood: false, stepsAfter: 0, at: null as number[] | null, movedM: Infinity };
/** The rows of the table's mechanisms whose cues the walk leaves to the unit's own system, given when the change comes (src/walk/types.ts, `cuesLater`): none where the table marks none. */
const laterRows = world.table.areas.flatMap((a) => a.mechanisms as LaterRow[]).filter((row) => row.cuesLater === true);
/**
 * The stops the layout gives the walker on the way in (`stop_s` at a point of an area's path, every area of the
 * table but its last, which is the way out), each with the ticks his feet stand by its point while the table
 * stands in none of the last area's states, as the states of the take give them: by, as the performer has it,
 * is within a reach and a stand-off of the point, with the body's width.
 */
const wayOut = new Set(world.table.areas[world.table.areas.length - 1].states.map((row) => row.id));
const stopsIn = world.table.areas.slice(0, -1).flatMap((area) => (world.sources.layout.areas.find((a) => a.unit === area.unit)?.path ?? [])
  .map((point) => ({ area: area.area, unit: area.unit, at: point.p, seconds: (point as { stop_s?: number }).stop_s ?? 0, words: (point as { note?: string }).note ?? '', byTicks: 0, lookTicks: 0, firstTicks: 0, upLast: -1 }))
  .filter((stop) => stop.seconds > 0));
const stopNear = stopNearM(world, n);
/**
 * What the words of a stop have him look up at, read here from world/layout.json on its own: the solid that stands
 * highest in the stop's own area, where the words of the stop name its kind ("Look up at the tree"); its top.
 */
const lookedUpAt = (stop: { unit: string; words: string }): Vec3 | null => {
  const solids = ((world.sources.layout.areas.find((a) => a.unit === stop.unit) as unknown as { solids?: { kind?: string; centre: number[]; size: number[] }[] } | undefined)?.solids ?? []);
  const top = (solid: { centre: number[]; size: number[] }): number => solid.centre[1] + solid.size[1] / 2;
  const highest = solids.reduce<{ kind?: string; centre: number[]; size: number[] } | null>((a, b) => (a === null || top(b) > top(a) ? b : a), null);
  return highest !== null && highest.kind !== undefined && stop.words.toLowerCase().split(/[^a-z]+/).includes(highest.kind) ? [highest.centre[0], top(highest), highest.centre[2]] : null;
};
/**
 * What he looks at first at such a stop, before his head goes up (the lead's note n2610 of Dec 4, 2026, 6:51 PM MT,
 * point 1), read here from world/layout.json on its own: where the stop's own area has a picture's camera
 * (`cameras`), the point of that camera's line of sight, from `p` through `look_at`, that lies as far from the
 * camera over the ground as the solid the words name (in the heart: the foot of the tree and the idol, as the
 * picture frames them).
 */
const firstSeenAt = (stop: { unit: string; words: string }): Vec3 | null => {
  const top = lookedUpAt(stop);
  const camera = ((world.sources.layout.areas.find((a) => a.unit === stop.unit) as unknown as { cameras?: { p?: number[]; look_at?: number[] }[] } | undefined)?.cameras ?? [])[0];
  if (top === null || camera?.p === undefined || camera.look_at === undefined) return null;
  const [from, to] = [camera.p, camera.look_at];
  const k = Math.hypot(top[0] - from[0], top[2] - from[2]) / Math.hypot(to[0] - from[0], to[2] - from[2]);
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
};
/**
 * What such a stop holds against him, one line for each (n2610, point 1): the first sight stands in the middle half
 * of the frame drawn from his head for no less than a longest look (performer.build.lookSeconds) before his head
 * goes up, and his head is then up at the top for no less than the stop's seconds.
 */
function firstSightFaults(stops: { at: number[]; seconds: number; lookTicks: number; firstTicks: number; first: Vec3 | null }[], dt: number): string[] {
  const out: string[] = [];
  for (const stop of stops) {
    if (stop.first !== null && stop.firstTicks * dt < n.lookSeconds[1]) out.push(`at the stop [${stop.at.join(', ')}] what the picture of the place frames stands in the middle of his view for ${(stop.firstTicks * dt).toFixed(1)} s before his head goes up: not ${n.lookSeconds[1]} s (performer.build.lookSeconds, the longest look)`);
    if (stop.lookTicks * dt < stop.seconds) out.push(`at the stop [${stop.at.join(', ')}] his head is up at the top for ${(stop.lookTicks * dt).toFixed(1)} s of ${stop.seconds} s`);
  }
  return out;
}
/**
 * Whether a head looks up at such a top: the point of the line that stands under the top, as far up it as a head
 * tilts (performer.build.headMaxPitchDeg) and no further than the top, lies in the middle half of the frame drawn
 * from the head.
 */
const looksUpAt = (head: Pose, top: Vec3): boolean => {
  const flat = Math.hypot(top[0] - head.p[0], top[2] - head.p[2]);
  const up = Math.min(top[1] - head.p[1], Math.tan((n.headMaxPitchDeg * Math.PI) / 180) * flat);
  return inFrame(framed(world, head, [top[0], head.p[1] + up, top[2]]), 1 / 2);
};
/**
 * The last look back (world/layout.json, the last stop of the last area's path), read here on its own: its seconds,
 * and what its words name: the top of the highest solid of the layout of a kind they name ("the crown of the
 * tree"), as far down as the layout has the temple settled by then. And the ticks, in the last state of the table,
 * at which that point stands in the frame drawn from his head.
 */
const lookBack = (() => {
  const areas = world.sources.layout.areas as unknown as { unit: string; path?: { stop_s?: number; note?: string }[]; solids?: { kind?: string; centre: number[]; size: number[] }[]; water?: { temple_goes_down?: { settled_m?: number } } }[];
  const last = areas.find((a) => a.unit === world.table.areas[world.table.areas.length - 1].unit);
  const stop = [...(last?.path ?? [])].reverse().find((point) => (point.stop_s ?? 0) > 0);
  const words = (stop?.note ?? '').toLowerCase().split(/[^a-z]+/);
  let top: Vec3 | null = null;
  for (const a of areas) for (const solid of a.solids ?? []) {
    const y = solid.centre[1] + solid.size[1] / 2;
    if (solid.kind !== undefined && words.includes(solid.kind) && (top === null || y > top[1])) top = [solid.centre[0], y, solid.centre[2]];
  }
  const down = last?.water?.temple_goes_down?.settled_m;
  return { seconds: stop?.stop_s ?? 0, at: top === null || down === undefined ? null : ([top[0], top[1] - down, top[2]] as Vec3), ticks: 0, lastState: '' };
})();
/**
 * The ride in (addendum 009, rule 6), as the states of the take give it: the ticks, from the first on and without a
 * break, in which the floor under his feet lay elsewhere after the tick than before it; how far it carried him in
 * them; in how many of them his inputs asked a step; and whether the table left the state the take begins in.
 */
const rideIn = { over: false, first: '', ticks: 0, movedM: 0, steps: 0, left: false };
/** How long the line is that the layout has a solid of the first area come in along, read here loosely; 0 where it has none. */
const lineInM = (() => {
  const solids = ((world.sources.layout.areas.find((a) => a.unit === world.table.areas[0].unit) as unknown as { solids?: { line_in?: number[][] }[] } | undefined)?.solids ?? []);
  const line = solids.find((solid) => (solid.line_in?.length ?? 0) > 1)?.line_in;
  return line === undefined ? 0 : Math.hypot(line[line.length - 1][0] - line[0][0], line[line.length - 1][2] - line[0][2]);
})();
/** Where each hand stood at each tick of the way in, as the states of the take have them: the tick, then the main hand's point and the other's. */
const handsIn: number[] = [];

/** The lead's note n2440 of Dec 4, 2026, 10:24 AM MT, point 2, in its own numbers: "bring his time under the water from 20.5 s to 12 s at most"; "under the water no head turn faster than half of today's fastest (207 degrees a second)". */
const UNDER_MOST_S = 12;
const UNDER_TURN_MOST_DPS = 207 / 2;
/**
 * The watch of his head under the water on the way in (the lead's note n2440, point 2: the stop at the kerb of the
 * flooded room). At each tick his eyes are under the water he stands in: which sunken things of the unit (the
 * solids of world/layout.json of the kinds statue, rock, prop and root whose top lies under that water) stand in
 * the frame drawn from his head, which of them stand within its middle third (the nearest to him first), how fast
 * his head turns, and, while a hand of his that closed under the water is closed, where the thing it closed on
 * stands in the frame: where the scene has it as the hand closes, and where the scene has it at that tick. And,
 * where a picture of the unit was taken under that water (world/layout.json, the unit's cameras), how far his
 * eyes are from where it was taken, whether what it looks at stands within the middle third of his view, and how
 * many degrees off the way his head looks it lies from his eyes.
 */
function poolWatch(of: typeof world) {
  type Row = { tick: number; at: string; seen: string[]; mid: string[]; dps: number; pull: { lay: boolean; now: boolean } | null; view: { far: number; mid: boolean; off: number } | null };
  const rows: Row[] = [];
  const areas = of.sources.layout.areas as unknown as { unit?: string; cameras?: { p?: number[]; look_at?: number[] }[]; solids?: { name?: string; kind?: string; centre: number[]; size: number[] }[] }[];
  const third = (f: ReturnType<typeof framed>): boolean => f.ahead && Math.abs(f.x) <= 1 / 3 && Math.abs(f.y) <= 1 / 3;
  let before: number[] | null = null;
  let gripped: { verb: string; thing: string; lay: Vec3 } | null = null;
  // The hand that closed while his eyes were under, and whether each hand was closed at the tick before.
  let closed: 'main' | 'other' | null = null;
  const held = { main: false, other: false };
  // Where the scene had each thing a hand can reach as his eyes went under: before any of them gave.
  const lay = new Map<string, Vec3>();
  const firstThird = new Map<string, number>();
  let furthest: { name: string; far: number } | null = null;
  return {
    rows, firstThird,
    get furthest() { return furthest?.name ?? null; },
    get gripped() { return gripped?.thing ?? null; },
    under: (state: WorldState): boolean => !wayOut.has(state.walker.table.at) && state.walker.waterYM !== null && state.walker.waterYM !== undefined && state.walker.head.p[1] < state.walker.waterYM,
    see(_was: WorldState, inputs: { grip: Record<'main' | 'other', boolean> } | null, state: WorldState): void {
      const w = state.walker;
      const [qx, qy, qz, qw] = w.head.q;
      const ahead = [-2 * (qx * qz + qw * qy), -2 * (qy * qz - qw * qx), -(1 - 2 * (qx * qx + qy * qy))];
      const was = before;
      before = ahead;
      const grip = inputs?.grip ?? { main: false, other: false };
      const under = this.under(state);
      for (const name of ['main', 'other'] as const) {
        if (under && closed === null && grip[name] && !held[name]) closed = name;
        if (closed === name && !grip[name]) closed = null;
        held[name] = grip[name];
      }
      if (!under) return;
      const unit = w.table.at.split('.')[0];
      const things = areas.filter((a) => a.unit === unit).flatMap((a) => a.solids ?? []).filter((solid) => ['statue', 'rock', 'prop', 'root'].includes(solid.kind ?? '') && solid.centre[1] + solid.size[1] / 2 < (w.waterYM as number));
      const seen: string[] = [];
      const mid: { name: string; far: number }[] = [];
      for (const thing of things) {
        const name = thing.name ?? '';
        const f = framed(of, w.head, thing.centre as unknown as Vec3);
        const far = Math.hypot(thing.centre[0] - w.head.p[0], thing.centre[2] - w.head.p[2]);
        if (rows.length === 0 && (furthest === null || far > furthest.far)) furthest = { name, far };
        if (!inFrame(f)) continue;
        seen.push(name);
        if (!third(f)) continue;
        mid.push({ name, far });
        if (!firstThird.has(name)) firstThird.set(name, state.tick);
      }
      const dot = was === null ? 1 : Math.max(-1, Math.min(1, ahead[0] * was[0] + ahead[1] * was[1] + ahead[2] * was[2]));
      if (rows.length === 0) for (const one of reachAt(of, state)) if (one.by === 'scene') lay.set(`${one.verb} ${one.thing}`, [one.shape.centre[0], one.shape.centre[1], one.shape.centre[2]]);
      let pull: Row['pull'] = null;
      const hand = closed;
      if (hand !== null) {
        const reach = reachAt(of, state).filter((one) => one.by === 'scene');
        if (gripped === null) {
          const gap = (one: (typeof reach)[number]): number => Math.hypot(one.shape.centre[0] - w.hands[hand].p[0], one.shape.centre[1] - w.hands[hand].p[1], one.shape.centre[2] - w.hands[hand].p[2]);
          const one = [...reach].sort((a, b) => gap(a) - gap(b))[0];
          if (one !== undefined) gripped = { verb: one.verb, thing: one.thing, lay: lay.get(`${one.verb} ${one.thing}`) ?? [one.shape.centre[0], one.shape.centre[1], one.shape.centre[2]] };
        }
        if (gripped !== null) {
          const its = gripped;
          const now = reach.find((one) => one.verb === its.verb && one.thing === its.thing)?.shape.centre ?? its.lay;
          pull = { lay: third(framed(of, w.head, its.lay)), now: third(framed(of, w.head, [now[0], now[1], now[2]])) };
        }
      }
      // The picture taken under this water: the camera of the unit that lies under its surface.
      const shot = areas.filter((a) => a.unit === unit).flatMap((a) => a.cameras ?? []).find((one) => one.p?.length === 3 && one.look_at?.length === 3 && one.p[1] < (w.waterYM as number));
      const toIt = shot === undefined ? [0, 0, 0] : [(shot.look_at as number[])[0] - w.head.p[0], (shot.look_at as number[])[1] - w.head.p[1], (shot.look_at as number[])[2] - w.head.p[2]];
      const offIt = (Math.acos(Math.max(-1, Math.min(1, (ahead[0] * toIt[0] + ahead[1] * toIt[1] + ahead[2] * toIt[2]) / Math.max(1e-9, Math.hypot(toIt[0], toIt[1], toIt[2]))))) * 180) / Math.PI;
      const view = shot === undefined ? null : { far: Math.hypot(w.head.p[0] - (shot.p as number[])[0], w.head.p[1] - (shot.p as number[])[1], w.head.p[2] - (shot.p as number[])[2]), mid: third(framed(of, w.head, shot.look_at as unknown as Vec3)), off: offIt };
      rows.push({ tick: state.tick, at: w.table.at, seen, mid: mid.sort((a, b) => a.far - b.far).map((one) => one.name), dps: (Math.acos(dot) * 180) / Math.PI / of.tickSeconds, pull, view });
    },
  };
}
/** What each second under the water shows, in words: what stood within the middle third of his view for half of it or more (the nearest to him first), and what else stood in his view in it. */
function poolSeconds(of: typeof world, watch: ReturnType<typeof poolWatch>): string[] {
  const per = Math.round(1 / of.tickSeconds);
  const out: string[] = [];
  for (let i = 0; i < watch.rows.length; i += per) {
    const part = watch.rows.slice(i, i + per);
    const count = new Map<string, number>();
    for (const row of part) for (const name of row.mid) count.set(name, (count.get(name) ?? 0) + 1);
    const mid = [...count.entries()].filter((one) => one[1] * 2 >= part.length).map((one) => one[0]);
    const else_ = [...new Set(part.flatMap((row) => row.seen))].filter((name) => !mid.includes(name));
    out.push(`second ${i / per + 1} (ticks ${part[0].tick} to ${part[part.length - 1].tick}${part.some((row) => row.pull !== null) ? ', his hand closed on the thing' : ''}): in the middle third of his view, ${mid.join(' | ') || 'no sunken thing (his head is turning)'}; else in his view, ${else_.join(' | ') || 'no other'}`);
  }
  return out;
}
/** What the watch of his head under the water holds against him, one line for each. */
function poolFaults(of: typeof world, watch: Pick<ReturnType<typeof poolWatch>, 'rows' | 'firstThird' | 'furthest' | 'gripped'>): string[] {
  const rows = watch.rows;
  const out: string[] = [];
  if (rows.length === 0) return ['his eyes are never under the water on the way in'];
  const seconds = rows.length * of.tickSeconds;
  if (seconds > UNDER_MOST_S) out.push(`his eyes are under the water for ${seconds.toFixed(1)} s from tick ${rows[0].tick}: over ${UNDER_MOST_S} s`);
  const per = Math.round(1 / of.tickSeconds);
  for (let i = 0; i + per <= rows.length; i += per) {
    const blank = rows.slice(i, i + per).filter((row) => row.seen.length === 0).length;
    if (blank * 2 > per) out.push(`second ${i / per + 1} under the water (from tick ${rows[i].tick}) shows no sunken thing at ${blank} of its ${per} ticks`);
  }
  const pull = rows.filter((row) => row.pull !== null);
  const far = watch.furthest === null ? undefined : watch.firstThird.get(watch.furthest);
  if (pull.length === 0) out.push('no hand of his closes on a thing under the water');
  else if (far === undefined || far >= pull[0].tick) out.push(`the furthest sunken thing (${watch.furthest}) does not stand in the middle third of his view before his hand closes at tick ${pull[0].tick}`);
  const fast = rows.filter((row) => row.dps > UNDER_TURN_MOST_DPS);
  const most = rows.reduce((a, b) => (b.dps > a.dps ? b : a));
  if (fast.length > 0) out.push(`his head turns ${most.dps.toFixed(1)} degrees a second at tick ${most.tick} under the water: over ${UNDER_TURN_MOST_DPS}, at ${fast.length} ticks`);
  const off = pull.filter((row) => row.pull !== null && !(row.pull.lay && row.pull.now));
  if (off.length > 0) out.push(`through the pull (ticks ${pull[0].tick} to ${pull[pull.length - 1].tick}) what his hand closed on (${watch.gripped}) stands outside the middle third of his view at ${off.length} of ${pull.length} ticks, first at ${off[0].tick}`);
  return out;
}
/**
 * The look of the picture taken under the water (references/approved, the unit's camera under its surface): the
 * longest run of ticks at which his eyes are within performer.build.passWithinM of where it was taken from and
 * what it looks at stands within the middle third of his view, and what that run holds against him.
 */
function poolViewRun(rows: ReturnType<typeof poolWatch>['rows']): { from: number; ticks: number } | null {
  let best: { from: number; ticks: number } | null = null;
  let run: { from: number; ticks: number } | null = null;
  for (const row of rows) {
    if (row.view !== null && row.view.far <= n.passWithinM && row.view.mid) {
      run = run === null ? { from: row.tick, ticks: 1 } : { from: run.from, ticks: run.ticks + 1 };
      if (best === null || run.ticks > best.ticks) best = run;
    }
    else run = null;
  }
  return best;
}
function poolViewFaults(of: typeof world, rows: ReturnType<typeof poolWatch>['rows']): string[] {
  if (rows.length === 0) return ['his eyes are never under the water on the way in'];
  if (!rows.some((row) => row.view !== null)) return ['no picture of the unit was taken under the water he stands in'];
  const run = poolViewRun(rows);
  const seconds = (run?.ticks ?? 0) * of.tickSeconds;
  const out: string[] = [];
  if (seconds < n.lookSeconds[0]) out.push(`under the water his eyes are within ${n.passWithinM} m of where the picture of the place was taken from, with what it looks at in the middle third of his view, for ${seconds.toFixed(2)} s: not a shortest look (${n.lookSeconds[0]} s)`);
  else if (run !== null && (run.from - rows[0].tick) * of.tickSeconds > n.lookSeconds[0]) out.push(`the look of the picture taken under the water is not his first look there: it begins ${((run.from - rows[0].tick) * of.tickSeconds).toFixed(2)} s after his eyes went under`);
  return out;
}
/**
 * The picture's look under the water, held (the deputy's note n3048 of Dec 7, 2026, point 2: the worst fault beside
 * its picture): the longest run of ticks at which his eyes are within performer.build.passWithinM of where the
 * picture was taken from and his look rests on what it looks at, no further off it than his head drifts about its
 * aim (performer.build.idleHeadDeg), and what that run holds against him. His look came onto it while his head
 * still sank, and left it for the kerb a third of a second after it had (MEASURED Dec 8, 2026, 9:19 AM MT).
 */
function poolHeldRun(rows: ReturnType<typeof poolWatch>['rows']): { from: number; ticks: number } | null {
  let best: { from: number; ticks: number } | null = null;
  let run: { from: number; ticks: number } | null = null;
  for (const row of rows) {
    if (row.view !== null && row.view.far <= n.passWithinM && row.view.off <= n.idleHeadDeg) {
      run = run === null ? { from: row.tick, ticks: 1 } : { from: run.from, ticks: run.ticks + 1 };
      if (best === null || run.ticks > best.ticks) best = run;
    }
    else run = null;
  }
  return best;
}
function poolHeldFaults(of: typeof world, rows: ReturnType<typeof poolWatch>['rows']): string[] {
  if (!rows.some((row) => row.view !== null)) return ['no picture of the unit was taken under the water he stands in'];
  const run = poolHeldRun(rows);
  const least = Math.round(n.lookSeconds[0] / of.tickSeconds);
  return (run?.ticks ?? 0) < least ? [`under the water his look rests on what the picture of the place looks at (within ${n.idleHeadDeg} degrees of it, his eyes within ${n.passWithinM} m of where it was taken from) at ${run?.ticks ?? 0} ticks on end: not a shortest look (${least} ticks)`] : [];
}
const pool = poolWatch(world);

/**
 * The watch of his look back on the way out (src/perform/whole.ts, `backLookTick`; references/approved, the
 * picture of the escape inside). At each tick he is in a unit one of whose pictures is owed a look back
 * (`backShotsOf`: taken beside his way, looking against it), for each such picture: how far his feet are from
 * where it was taken, over the ground; whether what it looks at (the end of its line of sight in its own area;
 * where it has none, the line laid through his eyes) stands within the middle third of his frame; and how far his
 * feet went since the tick before.
 */
function backWatch(of: typeof world) {
  type Row = { tick: number; unit: string; shot: number; far: number; mid: boolean; went: number };
  const rows: Row[] = [];
  let feetWas: readonly number[] | null = null;
  return {
    rows,
    see(_was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      const went = feetWas === null ? 0 : Math.hypot(w.feet[0] - feetWas[0], w.feet[2] - feetWas[2]);
      feetWas = [w.feet[0], w.feet[1], w.feet[2]];
      const unit = w.table.at.split('.')[0];
      backShotsOf(of, unit).forEach((shot, k) => {
        const f = framed(of, w.head, shot.end ?? [w.head.p[0] + shot.line[0], w.head.p[1] + shot.line[1], w.head.p[2] + shot.line[2]]);
        rows.push({ tick: state.tick, unit, shot: k, far: Math.hypot(w.feet[0] - shot.p[0], w.feet[2] - shot.p[2]), mid: f.ahead && Math.abs(f.x) <= 1 / 3 && Math.abs(f.y) <= 1 / 3, went });
      });
    },
  };
}
type BackRow = ReturnType<typeof backWatch>['rows'][number];
/**
 * For each picture of each unit: the longest run of ticks, one after the other, at which what it looks at stands in the
 * middle third of his frame and in which his feet come within a step (walk.stepLengthM) of where it was taken
 * (his look back from the boat, far from that place, is another look and no part of it).
 */
function backRuns(of: typeof world, rows: readonly BackRow[]): { unit: string; shot: number; rows: BackRow[] }[] {
  const out: { unit: string; shot: number; rows: BackRow[] }[] = [];
  const step = of.sources.config.walk.stepLengthM;
  const keys = [...new Set(rows.map((row) => `${row.unit} ${row.shot}`))];
  for (const key of keys) {
    const its = rows.filter((row) => `${row.unit} ${row.shot}` === key);
    const runs: BackRow[][] = [];
    for (const row of its) {
      const run = runs[runs.length - 1];
      if (!row.mid) { if (run === undefined || run.length > 0) runs.push([]); continue; }
      if (run !== undefined && (run.length === 0 || row.tick === run[run.length - 1].tick + 1)) run.push(row);
      else runs.push([row]);
    }
    const best = runs.filter((run) => run.some((row) => row.far <= step)).reduce((a, b) => (b.length > a.length ? b : a), [] as BackRow[]);
    out.push({ unit: its[0].unit, shot: its[0].shot, rows: best });
  }
  return out;
}
/** What the watch of his look back holds against him, one line for each. */
function backFaults(of: typeof world, rows: readonly BackRow[]): string[] {
  if (rows.length === 0) return ['no picture of the way out is owed a look back'];
  const out: string[] = [];
  for (const run of backRuns(of, rows)) {
    const seconds = run.rows.length * of.tickSeconds;
    if (seconds < n.lookSeconds[0]) { out.push(`in \`${run.unit}\` what the picture taken beside his way, looking back along it, looks at stands in the middle third of his frame, as he goes by where it was taken, for ${seconds.toFixed(2)} s on end at the most: not a shortest look (${n.lookSeconds[0]} s)`); continue; }
    const stood = run.rows.filter((row) => row.went <= n.arriveWithinM * of.tickSeconds);
    if (stood.length > 0) out.push(`in \`${run.unit}\` he stands still for his look back at ${stood.length} of its ${run.rows.length} ticks, first at tick ${stood[0].tick}: what catches a walker who stops there is the water`);
  }
  return out;
}
const back = backWatch(world);

/**
 * The watch of his look from close by at a thing a picture was taken close to (src/perform/whole.ts, `closeViewOf`,
 * `closeLowerM`; references/approved, the picture of the idol, close; the deputy's note n3099 of Dec 8, 2026,
 * 9:53 AM MT: "BUILD the bend, 0.33 to 0.42 of frame height, and no step past 0.42 without the lead's word"). At
 * each tick a thing of the table's lies where it first lay in the world, within a step and an arm's reach
 * (walk.stepLengthM, performer.build.armReachM) of where a picture of the unit he is in was taken from, nearer to
 * that place than his eyes are to it: how much of his frame's height the thing takes, from the foot to the top
 * of the layout's box for it (the smallest box of the unit that it lies within) on its middle line, how many
 * degrees off the way his head looks its middle lies, and how far his eyes are from it.
 */
function closeWatch(of: typeof world) {
  type Row = { tick: number; thing: string; share: number; off: number; far: number };
  const rows: Row[] = [];
  const areas = of.sources.layout.areas as unknown as { unit?: string; cameras?: { p?: number[] }[]; solids?: { shape?: string; turn_y_deg?: number; centre?: number[]; size?: number[] }[] }[];
  const reach = of.sources.config.walk.stepLengthM + n.armReachM;
  const lay = new Map<string, Vec3>();
  return {
    rows,
    see(_was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      const unit = w.table.at.split('.')[0];
      const hands = state.slots[HANDS] as HandsSlot | undefined;
      for (const tool of of.table.tools) {
        const at = hands?.things[tool.id]?.pose?.p;
        if (at === undefined) continue;
        if (!lay.has(tool.id)) lay.set(tool.id, [at[0], at[1], at[2]]);
        const first = lay.get(tool.id) as Vec3;
        if (Math.hypot(at[0] - first[0], at[1] - first[1], at[2] - first[2]) > 1e-6) continue;
        const here = areas.filter((area) => area.unit === unit);
        const boxes = here.flatMap((area) => area.solids ?? []).filter((solid) => solid.shape === 'box' && (solid.turn_y_deg ?? 0) === 0 && Array.isArray(solid.centre) && Array.isArray(solid.size) && [0, 1, 2].every((k) => Math.abs(at[k] - (solid.centre as number[])[k]) <= (solid.size as number[])[k] / 2));
        const box = boxes.sort((a, b) => (a.size as number[]).reduce((v, x) => v * x, 1) - (b.size as number[]).reduce((v, x) => v * x, 1))[0];
        if (box === undefined) continue;
        const [c, size] = [box.centre as number[], box.size as number[]];
        const mid: Vec3 = [c[0], c[1], c[2]];
        const far = Math.hypot(w.head.p[0] - c[0], w.head.p[1] - c[1], w.head.p[2] - c[2]);
        const taken = here.flatMap((area) => area.cameras ?? []).some((camera) => Array.isArray(camera.p) && camera.p.length === 3 && Math.hypot(camera.p[0] - c[0], camera.p[1] - c[1], camera.p[2] - c[2]) <= Math.min(reach, far));
        if (!taken || Math.hypot(w.feet[0] - c[0], w.feet[2] - c[2]) > reach) continue;
        const [top, foot] = [framed(of, w.head, [c[0], c[1] + size[1] / 2, c[2]]), framed(of, w.head, [c[0], c[1] - size[1] / 2, c[2]])];
        if (!top.ahead || !foot.ahead) continue;
        const [qx, qy, qz, qw] = w.head.q;
        const ahead = [-2 * (qx * qz + qw * qy), -2 * (qy * qz - qw * qx), -(1 - 2 * (qx * qx + qy * qy))];
        const off = (Math.acos(Math.max(-1, Math.min(1, (ahead[0] * (mid[0] - w.head.p[0]) + ahead[1] * (mid[1] - w.head.p[1]) + ahead[2] * (mid[2] - w.head.p[2])) / far))) * 180) / Math.PI;
        rows.push({ tick: state.tick, thing: tool.id, share: (top.y - foot.y) / 2, off, far });
      }
    },
  };
}
/** As near the most as counts for it: half a hundredth, as the lead's word gives the share to two places. */
const CLOSE_NEAR = 0.005;
/** The longest run of ticks at which his look rests on the thing (no further off its middle than his head drifts about its aim, performer.build.idleHeadDeg) and it takes the most of his frame's height the lead allows, to two places. */
function closeHeldRun(rows: ReturnType<typeof closeWatch>['rows']): { from: number; ticks: number } | null {
  let best: { from: number; ticks: number } | null = null;
  let run: { from: number; ticks: number; last: number } | null = null;
  for (const row of rows) {
    if (row.off <= n.idleHeadDeg && row.share >= CLOSE_SHARE_MOST - CLOSE_NEAR) {
      run = run === null || row.tick !== run.last + 1 ? { from: row.tick, ticks: 1, last: row.tick } : { from: run.from, ticks: run.ticks + 1, last: row.tick };
      if (best === null || run.ticks > best.ticks) best = { from: run.from, ticks: run.ticks };
    }
    else run = null;
  }
  return best;
}
function closeFaults(of: typeof world, rows: ReturnType<typeof closeWatch>['rows']): string[] {
  if (rows.length === 0) return ['no thing of the table lies where a picture of its unit was taken close to it, with him standing by it'];
  const out: string[] = [];
  const run = closeHeldRun(rows);
  const least = Math.round(n.lookSeconds[0] / of.tickSeconds);
  if ((run?.ticks ?? 0) < least) out.push(`his look rests on the thing a picture was taken close to (within ${n.idleHeadDeg} degrees of its middle) with it ${(CLOSE_SHARE_MOST - CLOSE_NEAR).toFixed(3)} of his frame's height or more at ${run?.ticks ?? 0} ticks on end: not a shortest look (${least} ticks)`);
  const past = rows.filter((row) => row.off <= n.idleHeadDeg && row.share > CLOSE_SHARE_MOST);
  if (past.length > 0) out.push(`at ${past.length} ticks his look rests on the thing and it takes more than ${CLOSE_SHARE_MOST} of his frame's height (the most ${Math.max(...past.map((row) => row.share)).toFixed(4)}, at tick ${past.reduce((a, b) => (b.share > a.share ? b : a)).tick}): a step past what the lead allows`);
  return out;
}
const closeBy = closeWatch(world);

/** The lead's note n2450 of Dec 4, 2026, 11:46 AM MT, point 3, in its own numbers: "it stands in the middle third of his view for 30 ticks at least before it goes under"; "His turn stays under 103.5 degrees a second". */
const GLANCE_LEAST_TICKS = 30;
const GLANCE_TURN_UNDER_DPS = 103.5;
/**
 * The watch of his glance from the boat (the lead's note n2450, point 3; addendum 009, rule 9: the two make off).
 * In the states in which the boat carries him, from the first tick at which an alligator of the state has left its
 * rest along its line and still shows: the nearer of those to his eyes at that tick is the one watched. At each
 * tick from then to the end: whether it still makes off (it shows), whether it has begun to go under (it lies
 * deeper than at its rest), whether the middle of its body stands within the middle third of the frame drawn from
 * his head, whether the line from his eyes to that middle is clear of every solid of the world (a look at a trunk
 * with the animal behind it is no look at the animal), which of the things he holds lie across that line (the
 * lead's note n2485 of Dec 4, 2026, point 1: the thing he carries is no solid of the world, and stands between his
 * eyes and the animal unless the hand that carries is lowered; a thing is its block as the hands have it, turned
 * as it lies), how fast his head turns, and whether what the last stop names stands in his frame.
 */
/** Whether the straight line from `a` to `b` passes through a block: its middle and its turn (`pose`), and half its size each way. */
function crossesBlock(a: Vec3, b: Vec3, pose: Pose, half: Vec3): boolean {
  const back: [number, number, number, number] = [-pose.q[0], -pose.q[1], -pose.q[2], pose.q[3]];
  const o = turnedBy([a[0] - pose.p[0], a[1] - pose.p[1], a[2] - pose.p[2]], back);
  const d = turnedBy([b[0] - a[0], b[1] - a[1], b[2] - a[2]], back);
  let [from, to] = [0, 1];
  for (let i = 0; i < 3; i += 1) {
    if (Math.abs(d[i]) < 1e-12) { if (Math.abs(o[i]) > half[i]) return false; continue; }
    const [u, v] = [(-half[i] - o[i]) / d[i], (half[i] - o[i]) / d[i]];
    from = Math.max(from, Math.min(u, v));
    to = Math.min(to, Math.max(u, v));
    if (from > to) return false;
  }
  return true;
}
function glanceWatch(of: typeof world) {
  type Row = { tick: number; shows: boolean; sinks: boolean; mid: boolean; clear: boolean; across: string[]; over: string[]; dps: number; back: boolean };
  const rows: Row[] = [];
  const numbers = alligatorNumbers(of);
  const carried = boarding(of.sources, of.table).carried;
  const halves = new Map(of.table.tools.map((tool) => [tool.id, sizeOf(of, tool).map((v) => v / 2) as Vec3]));
  let before: number[] | null = null;
  let nearer = -1;
  let restDeepM = 0;
  return {
    rows,
    get line() { return nearer; },
    see(_was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      const [qx, qy, qz, qw] = w.head.q;
      const ahead = [-2 * (qx * qz + qw * qy), -2 * (qy * qz - qw * qx), -(1 - 2 * (qx * qx + qy * qy))];
      const was = before;
      before = ahead;
      if (!carried.includes(w.table.at)) return;
      const animals = (state.slots[ALLIGATOR] as AlligatorSlot | undefined)?.animals ?? [];
      if (nearer < 0) {
        animals.forEach((animal, k) => {
          if (!(animal.alongM > 0) || !shows(animal, numbers)) return;
          const far = (one: typeof animal): number => Math.hypot(...noseOf(one, numbers).map((v, i) => v - w.head.p[i]));
          if (nearer < 0 || far(animal) < far(animals[nearer])) nearer = k;
        });
        if (nearer < 0) return;
        restDeepM = Math.min(...animals.map((animal) => animal.deepM));
      }
      const animal = animals[nearer];
      const middle = animal === undefined ? null : middleOf(animal, numbers);
      const f = middle === null ? null : framed(of, w.head, middle);
      // The solids across the line from his eyes to the middle of its body, a point each three centimetres.
      const across = new Set<string>();
      if (middle !== null && animal !== undefined && shows(animal, numbers)) {
        const solids = [...of.ground.solids, ...movingOf(of, state).flatMap((m) => m.moving.shapes.filter((shape) => shape.solid))];
        const steps = Math.ceil(Math.hypot(...middle.map((v, i) => v - w.head.p[i])) / 0.03);
        for (let j = 1; j < steps; j += 1) {
          const at = middle.map((v, i) => w.head.p[i] + ((v - w.head.p[i]) * j) / steps);
          for (const solid of solids) if (inside(solid.shape, at[0], at[2]) && at[1] >= bottomOf(solid.shape) && at[1] <= topOf(solid.shape)) across.add(solid.id);
        }
      }
      // The things in his hands across that same line.
      const over: string[] = [];
      const hands = state.slots[HANDS] as HandsSlot | undefined;
      if (middle !== null && hands !== undefined) {
        for (const name of HAND_NAMES) {
          const id = hands.hands[name].holds;
          const half = id === null ? undefined : halves.get(id);
          const pose = id === null ? null : hands.things[id]?.pose ?? null;
          if (id !== null && half !== undefined && pose !== null && crossesBlock(w.head.p, middle, pose, half)) over.push(id);
        }
      }
      const dot = was === null ? 1 : Math.max(-1, Math.min(1, ahead[0] * was[0] + ahead[1] * was[1] + ahead[2] * was[2]));
      rows.push({
        tick: state.tick,
        shows: animal !== undefined && shows(animal, numbers),
        sinks: animal !== undefined && animal.deepM > restDeepM,
        mid: f !== null && f.ahead && Math.abs(f.x) <= 1 / 3 && Math.abs(f.y) <= 1 / 3,
        clear: across.size === 0,
        across: [...across],
        over,
        dps: (Math.acos(dot) * 180) / Math.PI / of.tickSeconds,
        back: lookBack.at !== null && inFrame(framed(of, w.head, lookBack.at)),
      });
    },
  };
}
/** What the watch of his glance holds against him, one line for each. */
function glanceFaults(watch: ReturnType<typeof glanceWatch>): string[] {
  const rows = watch.rows;
  if (rows.length === 0) return ['no alligator makes off while the boat carries him'];
  const out: string[] = [];
  const off = rows.filter((row) => row.shows);
  const mid = off.filter((row) => row.mid && row.clear);
  if (mid.length < GLANCE_LEAST_TICKS) out.push(`the nearer of the two stands in the middle third of his view, with nothing between, at ${mid.length} of the ${off.length} ticks it makes off (from tick ${rows[0].tick}): under ${GLANCE_LEAST_TICKS}; in the middle third at ${off.filter((row) => row.mid).length}, behind ${[...new Set(off.filter((row) => row.mid).flatMap((row) => row.across))].join(', ') || 'nothing'}`);
  // The thing he carries (note n2485, point 1): at none of the ticks at which the middle stands in his view with no
  // solid between, before the animal begins to go under, does a thing in his hand lie across the line to it.
  const seen = mid.filter((row) => !row.sinks);
  const covered = seen.filter((row) => row.over.length > 0);
  if (covered.length > 0) out.push(`a thing he carries (${[...new Set(covered.flatMap((row) => row.over))].join(', ')}) lies over the middle of its body at ${covered.length} of the ${seen.length} ticks at which that middle stands in the middle third of his view with no solid between, before it begins to go under`);
  // The glance ends as the animal begins to go under (note n2485, point 2): he does not look on as it sinks.
  const sinking = off.filter((row) => row.sinks);
  const on = sinking.filter((row) => row.mid);
  if (!(on.length < GLANCE_LEAST_TICKS)) out.push(`he looks on as it goes under: the middle of its body stands in the middle third of his view at ${on.length} of the ${sinking.length} ticks from the one at which it begins to go under (tick ${sinking[0]?.tick}) until it is under: not under ${GLANCE_LEAST_TICKS}`);
  const most = rows.reduce((a, b) => (b.dps > a.dps ? b : a));
  const fast = rows.filter((row) => !(row.dps < GLANCE_TURN_UNDER_DPS));
  if (fast.length > 0) out.push(`his head turns ${most.dps.toFixed(1)} degrees a second at tick ${most.tick}: not under ${GLANCE_TURN_UNDER_DPS}, at ${fast.length} ticks`);
  const after = rows.filter((row) => !row.shows);
  if (after.length === 0) out.push('the take ends before the nearer of the two is under');
  else if (!rows[rows.length - 1].back || after.filter((row) => row.back).length < GLANCE_LEAST_TICKS) out.push(`once it is under (tick ${after[0].tick}) he does not look back: what the last stop names stands in his view at ${after.filter((row) => row.back).length} of the ${after.length} ticks that follow${rows[rows.length - 1].back ? '' : ', and not at the last'}`);
  return out;
}
const glance = glanceWatch(world);
/**
 * The watch of an alligator that comes up where he stands (config/showcase.json, the big alligator: "its eyes shine
 * once more in the crossing, off to one side"). Before the boat carries him: each tick at which an alligator of the
 * state shows on the water and glides nearer to him along its line (it is further along it than at the tick before,
 * and its nose nearer to his feet), no further from his feet than the fog of the place he stands in reaches, while
 * his feet stand where they stood at the tick before: one that glides away from him far off, as the one whose wake
 * crosses the water at the landing does, is no row. With it: the state the table stands at, and whether the animal's nose stands within the middle
 * third of the frame drawn from his head.
 */
function comesUpWatch(of: typeof world) {
  type Row = { tick: number; at: string; mid: boolean };
  const rows: Row[] = [];
  const numbers = alligatorNumbers(of);
  const carried = boarding(of.sources, of.table).carried;
  const areas = of.sources.layout.areas as unknown as { bounds?: { min: number[]; max: number[] }; fog_end_m?: number }[];
  const along = new Map<number, number>();
  const off = new Map<number, number>();
  return {
    rows,
    see(was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      const fog = areas.find((a) => a.bounds !== undefined && a.fog_end_m !== undefined && w.feet[0] >= a.bounds.min[0] && w.feet[0] <= a.bounds.max[0] && w.feet[2] >= a.bounds.min[2] && w.feet[2] <= a.bounds.max[2])?.fog_end_m;
      const stands = was.walker.feet[0] === w.feet[0] && was.walker.feet[2] === w.feet[2];
      ((state.slots[ALLIGATOR] as AlligatorSlot | undefined)?.animals ?? []).forEach((animal, k) => {
        const [before, farBefore] = [along.get(k), off.get(k)];
        const nose = noseOf(animal, numbers);
        const far = Math.hypot(nose[0] - w.feet[0], nose[2] - w.feet[2]);
        along.set(k, animal.alongM);
        off.set(k, far);
        if (carried.includes(w.table.at) || fog === undefined || !stands || before === undefined || farBefore === undefined || !(animal.alongM > before) || !(far < farBefore) || !shows(animal, numbers) || far > fog) return;
        const f = framed(of, w.head, nose);
        rows.push({ tick: state.tick, at: w.table.at, mid: inFrame(f) && Math.abs(f.x) <= 1 / 3 && Math.abs(f.y) <= 1 / 3 });
      });
    },
  };
}
/**
 * What that watch holds against him, one line for each state of the table: where an alligator glides nearer on the
 * water while he stands, for twice a least look or longer (performer.build.lookSeconds, the first), its nose stands
 * in the middle third of his view for a least look at the least. A walker who stands with his back to it sees
 * nothing of it, and nor does the one who watches through his eyes.
 */
function comesUpFaults(rows: { tick: number; at: string; mid: boolean }[]): string[] {
  const least = Math.round(n.lookSeconds[0] / world.tickSeconds);
  const out: string[] = [];
  const long = [...new Set(rows.map((row) => row.at))].filter((at) => rows.filter((row) => row.at === at).length >= 2 * least);
  if (long.length === 0) out.push('no alligator glides nearer on the water of a place he stands in for twice a least look');
  for (const at of long) {
    const its = rows.filter((row) => row.at === at);
    const mid = its.filter((row) => row.mid);
    if (mid.length < least) out.push(`at \`${at}\` an alligator glides nearer on the water, within the fog's reach, at ${its.length} ticks at which he stands, from tick ${its[0].tick}, and its nose stands in the middle third of his view at ${mid.length} of them: under the ${least} ticks of a least look`);
  }
  return out;
}
const comesUp = comesUpWatch(world);
/**
 * The watch of a picture he climbs to (world/layout.json, read here on its own): a picture of an area that was taken
 * inside the area before it, seen from above, from a place more than a step (walk.stepLengthM) over where his eyes
 * stand at the stop of that area nearest to it. The picture of the causeway steps is one: taken over the crossing's
 * water, 1.5 m over his eyes in the shallows. His eyes come to that camera's height only on his way up past it. A
 * row for each tick at which his feet move the way the picture looks, his eyes stand before the camera along its
 * line of sight, no further than what it looks at, and no further under or over the camera's height than a step:
 * whether the point of that line as far before him as `look_at` lay before the camera stands in the middle quarter
 * of the frame drawn from his head; how far his eyes stand beside that line over the ground (`offM`), and how far
 * under or over the camera's height (`upM`).
 */
function climbLookWatch(of: typeof world) {
  type Shot = { p: number[]; look_at: number[] };
  type Area = { unit?: string; bounds?: { min: number[]; max: number[] }; cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[]; stop_s?: number }[] };
  const walk = of.sources.config.walk;
  const areas = of.table.areas.map((area) => (of.sources.layout.areas as unknown as Area[]).find((a) => a.unit === area.unit));
  const shots: Shot[] = [];
  for (let k = 1; k < areas.length; k += 1) {
    const [before, here] = [areas[k - 1], areas[k]];
    const shot = (here?.cameras ?? []).find((c): c is Shot => Array.isArray(c.p) && Array.isArray(c.look_at));
    const stops = (before?.path ?? []).filter((point) => (point.stop_s ?? 0) > 0);
    if (shot === undefined || before?.bounds === undefined || stops.length === 0) continue;
    const [min, max] = [before.bounds.min, before.bounds.max];
    if (shot.p[0] < min[0] || shot.p[0] > max[0] || shot.p[2] < min[2] || shot.p[2] > max[2]) continue;
    const far = (point: { p: number[] }): number => Math.hypot(point.p[0] - shot.p[0], point.p[2] - shot.p[2]);
    const nearest = stops.reduce((x, y) => (far(y) < far(x) ? y : x));
    if (shot.p[1] - (nearest.p[1] + walk.eyeHeightM) > walk.stepLengthM) shots.push(shot);
  }
  const rows: { tick: number; shot: number; mid: boolean; offM: number; upM: number }[] = [];
  return {
    shots,
    rows,
    see(was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      const moved = [w.feet[0] - was.walker.feet[0], w.feet[2] - was.walker.feet[2]];
      shots.forEach((shot, k) => {
        const far = Math.hypot(shot.look_at[0] - shot.p[0], shot.look_at[1] - shot.p[1], shot.look_at[2] - shot.p[2]);
        const u = [(shot.look_at[0] - shot.p[0]) / far, (shot.look_at[1] - shot.p[1]) / far, (shot.look_at[2] - shot.p[2]) / far];
        const t = (w.head.p[0] - shot.p[0]) * u[0] + (w.head.p[1] - shot.p[1]) * u[1] + (w.head.p[2] - shot.p[2]) * u[2];
        if (!(moved[0] * u[0] + moved[1] * u[2] > 0) || !(t > 0) || t > far || Math.abs(w.head.p[1] - shot.p[1]) > walk.stepLengthM) return;
        const at: Vec3 = [shot.p[0] + u[0] * (t + far), shot.p[1] + u[1] * (t + far), shot.p[2] + u[2] * (t + far)];
        const flat = Math.hypot(u[0], u[2]);
        const offM = flat > 0 ? Math.abs((w.head.p[0] - shot.p[0]) * u[2] - (w.head.p[2] - shot.p[2]) * u[0]) / flat : 0;
        rows.push({ tick: state.tick, shot: k, mid: inFrame(framed(of, w.head, at), 3 / 4), offM, upM: Math.abs(w.head.p[1] - shot.p[1]) });
      });
    },
  };
}
/**
 * What that watch holds against him, one line for each such picture: on his way up past the height it was taken at,
 * for a least look or longer (performer.build.lookSeconds, the first), the picture's line of sight stands in the
 * middle quarter of his view at more than half of those ticks. A walker whose eyes stay on the steps before his feet
 * comes past the one place his eyes are as high as the picture's camera and never looks where it looks. And at the
 * tick of that look at which his eyes stand nearest the height the picture was taken at, they stand no further
 * beside the picture's line of sight, over the ground, than half his own width (walk.bodyWidthM): a walker who
 * climbs slantwise, beside the middle of the way the picture looks along, sees that way run aslant through his
 * view (the deputy's picture note of Dec 7, 2026, 11:16 PM MT: "the way runs off to the left of the frame where
 * the picture has it centred on the door").
 */
function climbLookFaults(watch: { shots: unknown[]; rows: { tick: number; shot: number; mid: boolean; offM: number; upM: number }[] }): string[] {
  const least = Math.round(n.lookSeconds[0] / world.tickSeconds);
  const out: string[] = [];
  if (watch.shots.length === 0) out.push('world/layout.json has no picture taken from more than a step over his eyes at the stop beside it');
  watch.shots.forEach((_shot, k) => {
    const its = watch.rows.filter((row) => row.shot === k);
    const mid = its.filter((row) => row.mid);
    if (its.length < least) out.push(`picture ${k} of those he climbs to: his eyes pass the height it was taken at, before its camera and going its way, at ${its.length} ticks: under the ${least} ticks of a least look`);
    else if (!(mid.length > its.length / 2)) out.push(`picture ${k} of those he climbs to: his eyes pass the height it was taken at at ${its.length} ticks from tick ${its[0].tick}, and the picture's line of sight stands in the middle quarter of his view at ${mid.length} of them: not at more than half`);
    else {
      const high = mid.reduce((x, y) => (y.upM < x.upM ? y : x));
      const half = world.sources.config.walk.bodyWidthM / 2;
      if (high.offM > half) out.push(`picture ${k} of those he climbs to: at tick ${high.tick}, his eyes ${high.upM.toFixed(2)} m from the height it was taken at, they stand ${high.offM.toFixed(2)} m beside the picture's line of sight over the ground: more than half his own width (${half.toFixed(2)} m), so the way it looks along runs aslant through his view`);
    }
  });
  return out;
}
const climbLook = climbLookWatch(world);
/**
 * The watch of a picture taken beside a stop and off his way (world/layout.json, read here on its own): a picture of
 * an area that was taken inside the area before it, seen from above, from a place within the nearness of that
 * area's stop nearest to it (`stopNearM`), further from that stop than he passes a point of his way
 * (performer.build.passWithinM), and which the layout's way on from that stop to the next stop does not pass that
 * near either. The
 * picture of the causeway steps is one: taken 1.42 m to the left of the stop at which he finds the disc. A row for
 * each tick at which his feet stand in that area, no further from the picture's place over the ground than twice
 * the stop is, and what the picture looks at stands in the middle quarter of the frame drawn from his head: how far
 * his feet stand from the picture's place over the ground.
 */
function asideLookWatch(of: typeof world) {
  type Shot = { p: number[]; look_at: number[]; unit: string; stopM: number };
  type Area = { unit?: string; bounds?: { min: number[]; max: number[] }; cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[]; stop_s?: number }[] };
  const areas = of.table.areas.map((area) => (of.sources.layout.areas as unknown as Area[]).find((a) => a.unit === area.unit));
  const near = stopNearM(of, n);
  const shots: Shot[] = [];
  for (let k = 1; k < areas.length; k += 1) {
    const [before, here] = [areas[k - 1], areas[k]];
    const shot = (here?.cameras ?? []).find((c): c is { p: number[]; look_at: number[] } => Array.isArray(c.p) && Array.isArray(c.look_at));
    const stops = (before?.path ?? []).filter((point) => (point.stop_s ?? 0) > 0);
    if (shot === undefined || before?.bounds === undefined || before.unit === undefined || stops.length === 0) continue;
    const [min, max] = [before.bounds.min, before.bounds.max];
    if (shot.p[0] < min[0] || shot.p[0] > max[0] || shot.p[2] < min[2] || shot.p[2] > max[2]) continue;
    const far = (point: { p: number[] }): number => Math.hypot(point.p[0] - shot.p[0], point.p[2] - shot.p[2]);
    const nearest = stops.reduce((x, y) => (far(y) < far(x) ? y : x));
    if (!(far(nearest) > n.passWithinM) || far(nearest) > near) continue;
    // The layout's way on from that stop as far as the next stop: the rest of that area's path, and the picture's own area's path to its first stop.
    const rest = [...(before.path ?? []).slice((before.path ?? []).indexOf(nearest) + 1), ...(here?.path ?? [])];
    const next = rest.findIndex((point) => (point.stop_s ?? 0) > 0);
    const on = [nearest, ...(next < 0 ? rest : rest.slice(0, next + 1))].map((point) => point.p);
    let passes = false;
    for (let j = 0; j + 1 < on.length; j += 1) {
      const [a, b] = [on[j], on[j + 1]];
      const long = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
      const t = long > 0 ? Math.min(1, Math.max(0, ((shot.p[0] - a[0]) * (b[0] - a[0]) + (shot.p[2] - a[2]) * (b[2] - a[2])) / long)) : 0;
      if (Math.hypot(a[0] + (b[0] - a[0]) * t - shot.p[0], a[2] + (b[2] - a[2]) * t - shot.p[2]) <= n.passWithinM) passes = true;
    }
    if (!passes) shots.push({ p: shot.p, look_at: shot.look_at, unit: before.unit, stopM: far(nearest) });
  }
  const rows: { tick: number; shot: number; offM: number }[] = [];
  return {
    shots,
    rows,
    see(was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      if (w.feet[0] !== was.walker.feet[0] || w.feet[2] !== was.walker.feet[2]) return;
      shots.forEach((shot, k) => {
        const offM = Math.hypot(w.feet[0] - shot.p[0], w.feet[2] - shot.p[2]);
        if (w.table.at.split('.')[0] !== shot.unit || offM > 2 * shot.stopM) return;
        if (inFrame(framed(of, w.head, shot.look_at as Vec3), 3 / 4)) rows.push({ tick: state.tick, shot: k, offM });
      });
    },
  };
}
/**
 * What that watch holds against him, one line for each such picture: of his standing looks at what the picture
 * looks at, each a least look long or longer (performer.build.lookSeconds, the first; ticks one after the other),
 * one is made with his feet no further from under the picture's place than he passes a point of his way
 * (performer.build.passWithinM). A performer who makes the look from the stop sees what the picture looks at from
 * the side: of the two great heads that frame the picture of the causeway steps, a third of one is in his frame.
 */
function asideLookFaults(watch: { shots: { stopM: number }[]; rows: { tick: number; shot: number; offM: number }[] }): string[] {
  const least = Math.round(n.lookSeconds[0] / world.tickSeconds);
  const out: string[] = [];
  if (watch.shots.length === 0) out.push('world/layout.json has no picture taken beside a stop and off his way');
  watch.shots.forEach((shot, k) => {
    const its = watch.rows.filter((row) => row.shot === k);
    // His looks: the runs of ticks, one after the other, that are a least look long; of each, the furthest his feet stand from under the picture's place.
    const looks: { from: number; to: number; mostM: number }[] = [];
    for (let j = 0, from = 0; j < its.length; j += 1) {
      if (j > 0 && its[j].tick !== its[j - 1].tick + 1) from = j;
      if (j - from + 1 >= least && (j + 1 === its.length || its[j + 1].tick !== its[j].tick + 1)) looks.push({ from: its[from].tick, to: its[j].tick, mostM: its.slice(from, j + 1).reduce((far, row) => Math.max(far, row.offM), 0) });
    }
    const best = looks.reduce<(typeof looks)[number] | null>((a, b) => (a === null || b.mostM < a.mostM ? b : a), null);
    if (best === null) out.push(`picture ${k} of those taken beside a stop and off his way: he makes no standing look of ${least} ticks or more at what it looks at (${its.length} such ticks in all)`);
    else if (best.mostM > n.passWithinM) out.push(`picture ${k} of those taken beside a stop and off his way: at the nearest of his ${looks.length} standing look(s) at what it looks at (ticks ${best.from} to ${best.to}) his feet stand ${best.mostM.toFixed(2)} m from under the place it was taken from, not within ${n.passWithinM} m of it: the stop is ${shot.stopM.toFixed(2)} m from that place`);
  });
  return out;
}
const asideLook = asideLookWatch(world);
/**
 * His looks on the boat (the lead's notes n2620 of Dec 4, 2026, point 3, and n2750, ruling b: "The rest only. S01's
 * look is owed at the boat's rest; the take's start keeps its look ahead along the boat's way"). The way the picture
 * of the first area looks is read here from world/layout.json on its own (from the `p` of the area's camera to its
 * `look_at`), carried from his own eyes; the boat's way is read from the walk alone: the way his feet are carried
 * from one tick to the next, flat, from his own eyes. The watch counts, before his first step: while the boat
 * carries him, the first unbroken run of ticks at which the boat's way stands in the middle quarter of the frame
 * drawn from his head (`ahead`, with its first tick), and the longest unbroken run at which the picture's line
 * stands there (`ticks`, with its first tick); and once the boat lies still (his feet where they were the tick
 * before), all the ticks at which the picture's line stands there, with the first of them.
 */
function boatLookWatch(of: typeof world) {
  const shot = ((of.sources.layout.areas.find((a) => a.unit === of.table.areas[0].unit) as unknown as { cameras?: { p?: number[]; look_at?: number[] }[] } | undefined)?.cameras ?? [])[0];
  const along = shot?.p !== undefined && shot.look_at !== undefined ? ([shot.look_at[0] - shot.p[0], shot.look_at[1] - shot.p[1], shot.look_at[2] - shot.p[2]] as Vec3) : null;
  let over = false;
  let run = 0;
  let from = -1;
  const watch = {
    along,
    ahead: 0,
    aheadFirst: -1,
    ticks: 0,
    first: -1,
    restAt: -1,
    rest: 0,
    restFirst: -1,
    stepped: false,
    see(was: WorldState, inputs: { move: { forward: number; right: number } }, state: WorldState): void {
      if (inputs.move.forward !== 0 || inputs.move.right !== 0) watch.stepped = true;
      if (watch.stepped || along === null) return;
      const h = state.walker.head.p;
      const mid = inFrame(framed(of, state.walker.head, [h[0] + along[0], h[1] + along[1], h[2] + along[2]]), 3 / 4);
      const f = state.walker.feet;
      const g = was.walker.feet;
      if (watch.restAt < 0 && f[0] === g[0] && f[2] === g[2]) watch.restAt = state.tick;
      if (watch.restAt < 0) {
        const way: Vec3 = [f[0] - g[0], 0, f[2] - g[2]];
        const far = Math.hypot(way[0], way[2]);
        const on = far > 0 && inFrame(framed(of, state.walker.head, [h[0] + way[0] / far, h[1], h[2] + way[2] / far]), 3 / 4);
        if (on && !over) { watch.ahead += 1; if (watch.aheadFirst < 0) watch.aheadFirst = state.tick; }
        else if (watch.aheadFirst >= 0) over = true;
        if (mid) { if (run === 0) from = state.tick; run += 1; if (run > watch.ticks) { watch.ticks = run; watch.first = from; } }
        else run = 0;
      } else if (mid) {
        watch.rest += 1;
        if (watch.restFirst < 0) watch.restFirst = state.tick;
      }
    },
  };
  return watch;
}
/** What that watch holds against him. Where the boat lies still from the start, the start is its rest. */
function boatLookFaults(watch: Pick<ReturnType<typeof boatLookWatch>, 'along' | 'ahead' | 'aheadFirst' | 'ticks' | 'first' | 'restAt' | 'rest' | 'restFirst'>, tickSeconds: number): string[] {
  if (watch.along === null) return ['world/layout.json has no camera for the first area'];
  const out: string[] = [];
  const by = n.aimEaseSeconds + n.headSettleSeconds;
  if (watch.restAt < 0 || watch.restAt > 2) {
    if (watch.aheadFirst < 0 || watch.aheadFirst * tickSeconds > by) out.push(`at the take's start his look is not ahead along the boat's way: that way stands in the middle of his view at ${watch.aheadFirst < 0 ? 'no tick' : `${(watch.aheadFirst * tickSeconds).toFixed(1)} s`} first, not within ${by.toFixed(1)} s of the start (performer.build.aimEaseSeconds and headSettleSeconds)`);
    if (watch.ahead * tickSeconds < by) out.push(`at the take's start the boat's way stands in the middle of his view for ${(watch.ahead * tickSeconds).toFixed(2)} s (${watch.ahead} ticks): his look ahead is not held for ${by.toFixed(1)} s, the ease and the settling of his head (performer.build.aimEaseSeconds and headSettleSeconds)`);
    if (watch.ticks * tickSeconds >= n.lookSeconds[0]) out.push(`as the boat carries him in, the way the picture of the place looks stands in the middle of his view for ${(watch.ticks * tickSeconds).toFixed(1)} s from tick ${watch.first}: a look of its own (performer.build.lookSeconds, the shortest look, ${n.lookSeconds[0]} s), and that look is owed where the boat lies still only (the lead's note n2750, b)`);
  }
  if (watch.restAt < 0) return [...out, 'the boat does not lie still before his first step'];
  if (watch.rest * tickSeconds < n.lookSeconds[1]) out.push(`where the boat lies still the way the picture of the place looks stands in the middle of his view for ${(watch.rest * tickSeconds).toFixed(1)} s before his first step: not ${n.lookSeconds[1]} s (performer.build.lookSeconds, the longest look)`);
  if (watch.restFirst < 0 || (watch.restFirst - watch.restAt) * tickSeconds > n.lookSeconds[1]) out.push(`the look of the picture of the place is not his first look where the boat lies still: it comes ${watch.restFirst < 0 ? 'at no tick' : `${((watch.restFirst - watch.restAt) * tickSeconds).toFixed(1)} s after`}, not within ${n.lookSeconds[1]} s (a longest look)`);
  return out;
}
const boatLook = boatLookWatch(world);
/**
 * The fight (the lead's note n2620 of Dec 4, 2026, point 2), from what the walk told of a take (its events): how
 * often the table had the lantern's act, the hits, whether the last of them was the one that fells the spider,
 * whether the table came to where it lies fallen, and the set-backs. The names are the spider's own
 * (src/creatures/spider/rig.ts, from the config and the table).
 */
const LIGHT_ACTS_LEAST = 3;
const LATE_TICKS = 80;
function fightOf(of: typeof world, events: readonly unknown[], setBacks: number) {
  const k = spiderNumbers(of);
  const table = (events as { kind: string; act?: string; event?: { kind: string; creature?: string; hits?: number; of?: number; to?: string } }[]).filter((e) => e.kind === 'table');
  const hits = table.filter((e) => e.event?.kind === 'hit' && e.event.creature === SPIDER).map((e) => e.event as { hits: number; of: number });
  return { lights: table.filter((e) => e.act === k.light.act).length, hits: hits.length, of: hits[hits.length - 1]?.of ?? -1, last: hits[hits.length - 1]?.hits ?? -1, fallen: table.some((e) => e.event?.kind === 'moved' && e.event.to === k.states.fallen), setBacks };
}
/** What is held against a fight. */
function fightFaults(fight: ReturnType<typeof fightOf>): string[] {
  const out: string[] = [];
  if (fight.lights < LIGHT_ACTS_LEAST) out.push(`the table has the lantern's act of the fight ${fight.lights} times: not ${LIGHT_ACTS_LEAST} or more`);
  if (fight.hits < 1 || fight.hits !== fight.of || fight.last !== fight.of) out.push(`the fight has ${fight.hits} hits, the last the ${fight.last} of ${fight.of}: not every hit of the fight, once`);
  if (!fight.fallen) out.push('the table does not come to where the spider lies fallen');
  if (fight.setBacks > 0) out.push(`${fight.setBacks} set-backs took him`);
  return out;
}
/** A second performance as far as the end of the fight; `late` has him stand so many ticks more before his first step, and `made` may break him. Gives the fight back. */
function fightAgain(of: typeof world, late: number, made: ((performer: Performed['performer']) => void) | null = null): ReturnType<typeof fightOf> {
  class Enough extends Error {}
  const k = spiderNumbers(of);
  let his: Performed['performer'] | null = null;
  let since = -1;
  try {
    perform(of, n.wholeTake, of.sources.config.seed, (_was, _inputs, state) => {
      const at = state.walker.table.at;
      if (at === k.states.fallen && since < 0) since = state.tick;
      if ((since >= 0 && at !== k.states.fallen) || state.tick > since + 600 && since >= 0) throw new Enough();
    }, (performer) => {
      his = performer;
      const walk = performer.walk.bind(performer);
      let waited = late <= 0;
      performer.walk = (...args: Parameters<typeof walk>): void => { if (!waited) { waited = true; performer.wait(late * performer.dt); } walk(...args); };
      made?.(performer);
    });
  } catch (e) {
    if (!(e instanceof Enough)) throw e;
  }
  const him = his as Performed['performer'] | null;
  return fightOf(of, him?.events ?? [], him?.setBacks ?? 0);
}

/**
 * The lantern at his looks (the lead's note n2500 of Dec 4, 2026, 2:38 PM MT, point 1): in the areas that
 * `performer.build.lanternLook` names he raises the lantern into the lower left of his view where he stops to look,
 * 2 to 4 seconds each, never across the thing he looks at, the wrist turned no further than the hold of
 * hands.build.lanternHoldTurnDeg. The watch keeps, for each tick of those areas at which a hand holds the light:
 * where the light's block stands in the frame drawn from his head (from the state, as the hands have the light:
 * three points along its own upright, its top, its middle and its foot; it stands in the lower left where one of
 * them is inside the frame, left of the frame's middle and below it), whether the block lies across the line of his look (from his eyes straight ahead, as far as
 * `LANTERN_LOOK_M`), how far the hand that holds it is turned from the flat, and the share of the raise the performer
 * has that hand at. A raise is a run of ticks, one after the other, at which that share is over 0: which ticks are
 * a raise is his own word; where the lantern stands at them is measured. (The light also passes through a corner
 * of his view where he looks down with the hand at its rest: that is no raise, and is counted apart.)
 */
const LANTERN_SECONDS: [number, number] = [2, 4];
const LANTERN_LOOK_M = 30;
function lanternWatch(of: typeof world) {
  type Row = { tick: number; unit: string; at: string; share: number; seen: boolean; low: boolean; across: boolean; turnDeg: number; x: number; y: number; head: Pose; far: Vec3; feet: [number, number] };
  const rows: Row[] = [];
  const key = (of.sources.config as unknown as { performer: { build: { lanternLook?: { units?: string[] } } } }).performer.build.lanternLook;
  const units = key?.units ?? [];
  const hb = handsBuildOf(of);
  const tool = of.table.tools.find((one) => one.id === hb.lightThing);
  const half = tool === undefined ? null : (sizeOf(of, tool).map((v) => v / 2) as Vec3);
  const watch = {
    rows,
    units,
    turnMostDeg: hb.lanternHoldTurnDeg,
    /** The performer whose take is watched: set as he is made. */
    performer: null as { raised: Record<'main' | 'other', number> } | null,
    see(_was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      const unit = w.table.at.split('.')[0];
      const hands = state.slots[HANDS] as HandsSlot | undefined;
      const light = hands?.light ?? null;
      const pose = hands?.things[hb.lightThing]?.pose ?? null;
      if (!units.includes(unit) || hands === undefined || light === null || pose === null || half === null) return;
      const [qx, qy, qz, qw] = w.head.q;
      const ahead: Vec3 = [-2 * (qx * qz + qw * qy), -2 * (qy * qz - qw * qx), -(1 - 2 * (qx * qx + qy * qy))];
      const far: Vec3 = [w.head.p[0] + ahead[0] * LANTERN_LOOK_M, w.head.p[1] + ahead[1] * LANTERN_LOOK_M, w.head.p[2] + ahead[2] * LANTERN_LOOK_M];
      const f = framed(of, w.head, pose.p);
      // Three points of the lantern along its own upright: its top, its middle and its foot.
      const rise = turnedBy([0, half[1], 0], pose.q);
      const parts = [-1, 0, 1].map((k) => framed(of, w.head, [pose.p[0] + k * rise[0], pose.p[1] + k * rise[1], pose.p[2] + k * rise[2]]));
      const up = turnedBy([0, 1, 0], hands.hands[light.hand].pose.q);
      rows.push({
        tick: state.tick,
        unit,
        at: w.table.at,
        share: watch.performer?.raised[light.hand] ?? 0,
        seen: inFrame(f),
        low: parts.some((part) => inFrame(part) && part.x < 0 && part.y < 0),
        across: crossesBlock(w.head.p, far, pose, half),
        turnDeg: (Math.acos(Math.max(-1, Math.min(1, up[1]))) * 180) / Math.PI,
        x: f.x,
        y: f.y,
        head: { p: [...w.head.p] as Vec3, q: [...w.head.q] as Pose['q'] },
        far,
        feet: [w.feet[0], w.feet[2]],
      });
    },
  };
  return watch;
}
/** The raises of the watch: each with its first tick, its ticks, its area and state, the ticks at which the lantern stands in the lower left of his view, those at which it lies across the line of his look, the most its hand is turned, and where it stands in the frame at the raise's height. */
function lanternRaises(watch: ReturnType<typeof lanternWatch>) {
  const raises: { from: number; ticks: number; unit: string; at: string; low: number; across: number; turnDeg: number; most: number; x: number; y: number; full: number; away: number; rows: (typeof watch.rows)[number][] }[] = [];
  let last = -2;
  // A raise in the fight is the lantern's act of the fight (the lead's note n2620, point 2): it lasts as long as the
  // spider's rear leaves him, and the fight's own test holds it. It is no raise at a stop to look.
  const fight = spiderNumbers(world).states;
  for (const row of watch.rows) {
    if (!(row.share > 0) || row.at === fight.rears || row.at === fight.opening) continue;
    let raise = raises[raises.length - 1];
    if (raise === undefined || row.tick !== last + 1) { raise = { from: row.tick, ticks: 0, unit: row.unit, at: row.at, low: 0, across: 0, turnDeg: 0, most: 0, x: row.x, y: row.y, full: 0, away: 0, rows: [] }; raises.push(raise); }
    raise.rows.push(row);
    raise.ticks += 1;
    raise.low += row.low ? 1 : 0;
    raise.across += row.across ? 1 : 0;
    raise.turnDeg = Math.max(raise.turnDeg, row.turnDeg);
    if (row.share >= raise.most) [raise.most, raise.x, raise.y] = [row.share, row.x, row.y];
    last = row.tick;
  }
  // While the lantern is fully up and his feet stand, his look stays on what he raised it for (the lead's note
  // n2610, point 2): the point his look went to as the lantern came fully up stays in the middle half of the frame
  // drawn from his head. (Where he steps aside under a thing over him, his look turns with his way round it.)
  for (const raise of raises) {
    const full = raise.rows.filter((row, k) => row.share >= raise.most && k > 0 && Math.hypot(row.feet[0] - raise.rows[k - 1].feet[0], row.feet[1] - raise.rows[k - 1].feet[1]) < 1e-3);
    raise.full = full.length;
    raise.away = full.filter((row) => !inFrame(framed(world, row.head, full[0].far), 1 / 2)).length;
  }
  return raises;
}
/** What the watch of the lantern holds against him, one line for each. */
function lanternFaults(watch: ReturnType<typeof lanternWatch>, tickSeconds: number, readsIn: string[] = []): string[] {
  const out: string[] = [];
  if (watch.units.length === 0) return ['performer.build.lanternLook names no area'];
  const raises = lanternRaises(watch);
  const good = (seconds: number): boolean => seconds >= LANTERN_SECONDS[0] && seconds <= LANTERN_SECONDS[1];
  for (const unit of watch.units) {
    const here = raises.filter((raise) => raise.unit === unit);
    // Where his stop to look is a reading the hand at his left stays down (the lead's note n2930, point 3 (1)): no raise is asked there.
    if (here.length === 0 && !readsIn.includes(unit)) out.push(`in \`${unit}\` he raises the lantern at no stop to look`);
  }
  for (const raise of raises) {
    const seconds = raise.low * tickSeconds;
    if (!good(seconds)) out.push(`at the raise from tick ${raise.from} (\`${raise.at}\`, ${raise.ticks} ticks) the lantern stands in the lower left of his view for ${seconds.toFixed(2)} s: not ${LANTERN_SECONDS[0]} to ${LANTERN_SECONDS[1]} s`);
    if (raise.across > 0) out.push(`at the raise from tick ${raise.from} (\`${raise.at}\`) the lantern lies across the line of his look at ${raise.across} of its ${raise.ticks} ticks`);
    if (raise.away > 0) out.push(`at the raise from tick ${raise.from} (\`${raise.at}\`) his look leaves what he raised the lantern for at ${raise.away} of the ${raise.full} ticks it is fully up and his feet stand`);
    if (raise.turnDeg > watch.turnMostDeg) out.push(`at the raise from tick ${raise.from} (\`${raise.at}\`) the hand that holds the lantern is turned ${raise.turnDeg.toFixed(1)} degrees from the flat: over hands.build.lanternHoldTurnDeg (${watch.turnMostDeg})`);
  }
  return out;
}
const lantern = lanternWatch(world);
/** The acts he stays after: which thing his blade goes into, where he stands for the act and the stay, and where his looks at the thing rest (./stay.ts). */
const stays = stayWatch(world);

/**
 * The lantern at rest until his look up is done (the lead's note n2650 of Dec 4, 2026, 8:52 PM MT, point 3: "From
 * the heart's doorway until his look up at the crown is done, the lantern is at rest"): at a stop whose first look
 * is the picture's, no tick of its area up to the last tick his head is up at the stop has the hand that holds the
 * lantern raised by any share. One line for each stop that has such a tick.
 */
function restFaults(stops: { at: number[]; unit: string; upLast: number; first: Vec3 | null }[], rows: { tick: number; unit: string; share: number }[]): string[] {
  const out: string[] = [];
  for (const stop of stops) {
    if (stop.first === null) continue;
    if (stop.upLast < 0) { out.push(`at the stop [${stop.at.join(', ')}] his head is never up at what the words name`); continue; }
    const up = rows.filter((row) => row.unit === stop.unit && row.tick <= stop.upLast && row.share > 0);
    if (up.length > 0) out.push(`at the stop [${stop.at.join(', ')}] the lantern is raised at ${up.length} ticks (the first ${up[0].tick}) before his look up is done (tick ${stop.upLast}): not at rest`);
  }
  return out;
}

/**
 * The look from where the picture of a place was taken, and the hand at his right while he reads (the lead's note
 * n2650, point 2: "At the top of the steps he stops and looks where S11's camera looks: the slab with the journal,
 * the skeleton, the bedroll and the lying lantern in his view, as long as his other first looks. Then he steps in.
 * ... While he reads, the right hand lower, out of the slab's way"). Read here from world/layout.json on its own:
 * an area with a picture's camera, none of whose stops sends his look up, and the first point of its way that has
 * no stop of its own and lies within performer.build.passWithinM over the ground of that camera; the things are the
 * solids of the area whose names hold the words of the note. `looks`: the ticks at which his feet stand still by
 * that point in the state he came into the area in, and which of the things stand in his frame. `reads`: the ticks
 * in that area at which his feet stand still, the thing of the area that can be moved (the journal) is in his frame
 * and his head is tilted down as far as it tilts but one degree: his head and the hand at his right.
 */
const PICTURED_WORDS = ['slab', 'journal', 'skeleton', 'bedroll', 'lantern'];
function picturedWatch(of: typeof world) {
  type Area = { unit?: string; cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[]; stop_s?: number; note?: string }[]; solids?: { name: string; kind?: string; shape?: string; centre: number[]; size?: number[]; turn_y_deg?: number; moves?: boolean }[] };
  const places = of.table.areas.slice(0, -1).flatMap((area) => {
    const found = of.sources.layout.areas.find((a) => a.unit === area.unit) as unknown as Area | undefined;
    const camera = found?.cameras?.[0];
    const path = found?.path ?? [];
    if (found === undefined || camera?.p === undefined || path.some((point) => (point.stop_s ?? 0) > 0 && lookedUpAt({ unit: area.unit, words: point.note ?? '' }) !== null)) return [];
    const from = camera.p;
    const point = path.find((one) => !((one.stop_s ?? 0) > 0) && Math.hypot(one.p[0] - from[0], one.p[2] - from[2]) <= n.passWithinM);
    if (point === undefined) return [];
    const things = PICTURED_WORDS.flatMap((word) => (found.solids ?? []).filter((solid) => solid.name.toLowerCase().split(/[^a-z]+/).includes(word)).map((solid) => ({ name: solid.name, at: solid.centre as Vec3 })));
    const moved = (found.solids ?? []).find((solid) => solid.moves === true)?.centre as Vec3 | undefined;
    // The solids of the area a head can stand inside: its boxes that stand still and are neither water nor a void.
    const blocks = (found.solids ?? []).filter((solid) => solid.shape === 'box' && solid.moves !== true && solid.kind !== 'water' && solid.kind !== 'void' && Array.isArray(solid.size)).map((solid) => ({ name: solid.name, centre: solid.centre as Vec3, size: solid.size as Vec3, turnDeg: solid.turn_y_deg ?? 0 }));
    return [{ unit: area.unit, at: point.p, things: things.filter((thing, k) => things.findIndex((other) => other.name === thing.name) === k), moved, blocks }];
  });
  const looks: { tick: number; unit: string; seen: boolean[]; eye: Vec3; feetY: number; head: Pose; left: Pose; leftEmpty: boolean }[] = [];
  const reads: { tick: number; unit: string; head: Pose; hand: Vec3; blade: { from: Vec3; tip: Vec3 }; feetY: number }[] = [];
  // Every tick of the area: his head, the hand at his right, the height of each hand over his feet, whether his feet stand, and whether his head is bent down as far as it goes (within a degree).
  const carried: { tick: number; unit: string; still: boolean; bent: boolean; head: Pose; hand: Pose; rightUp: number; leftUp: number }[] = [];
  // Every tick of the area at which his head stands, on the plan, under a box of it that begins over his feet: a roof.
  const under: { tick: number; unit: string; eye: Vec3; feetY: number }[] = [];
  const came: Record<string, string> = {};
  const tiltDeg: number | undefined = n.headMaxPitchDeg;
  // Every tick of the whole take at which his head is tilted down as far as it tilts but one degree, or further: the tick, the state and the tilt in degrees.
  const tilts: { tick: number; at: string; downDeg: number }[] = [];
  return {
    places, looks, reads, under, carried,
    tilts,
    /** The hand at his right (src/capture/hand-side.ts). */
    right: (MAIN_HAND_SIDE === 'right' ? 'main' : 'other') as 'main' | 'other',
    /** The hand at his left. */
    left: (MAIN_HAND_SIDE === 'right' ? 'other' : 'main') as 'main' | 'other',
    see(was: WorldState, state: WorldState): void {
      const w = state.walker;
      const unit = w.table.at.split('.')[0];
      const place = places.find((one) => one.unit === unit);
      const tilted = (-Math.asin(Math.max(-1, Math.min(1, -2 * (w.head.q[1] * w.head.q[2] - w.head.q[3] * w.head.q[0])))) * 180) / Math.PI;
      if (typeof tiltDeg === 'number' && tilted >= tiltDeg - 1) tilts.push({ tick: state.tick, at: w.table.at, downDeg: tilted });
      if (place === undefined) return;
      if (came[unit] === undefined) came[unit] = w.table.at;
      if (place.blocks.some((block) => {
        if (block.centre[1] - block.size[1] / 2 <= w.feet[1]) return false;
        const [dx, dz] = [w.head.p[0] - block.centre[0], w.head.p[2] - block.centre[2]];
        const turn = (block.turnDeg * Math.PI) / 180;
        return Math.abs(dx * Math.cos(turn) - dz * Math.sin(turn)) <= block.size[0] / 2 && Math.abs(dx * Math.sin(turn) + dz * Math.cos(turn)) <= block.size[2] / 2;
      })) under.push({ tick: state.tick, unit, eye: [...w.head.p] as Vec3, feetY: w.feet[1] });
      const still = was.walker.feet[0] === w.feet[0] && was.walker.feet[2] === w.feet[2];
      const [hx, hy, hz, hw] = w.head.q;
      const bent = typeof tiltDeg === 'number' && (-Math.asin(Math.max(-1, Math.min(1, -2 * (hy * hz - hw * hx)))) * 180) / Math.PI >= tiltDeg - 1;
      carried.push({ tick: state.tick, unit, still, bent, head: { p: [...w.head.p] as Vec3, q: [...w.head.q] as Pose['q'] }, hand: { p: [...w.hands[this.right].p] as Vec3, q: [...w.hands[this.right].q] as Pose['q'] }, rightUp: w.hands[this.right].p[1] - w.feet[1], leftUp: w.hands[this.left].p[1] - w.feet[1] });
      if (!still) return;
      if (w.table.at === came[unit] && Math.hypot(w.feet[0] - place.at[0], w.feet[2] - place.at[2]) <= stopNear) looks.push({ tick: state.tick, unit, seen: place.things.map((thing) => inFrame(framed(of, w.head, thing.at))), eye: [...w.head.p] as Vec3, feetY: w.feet[1], head: { p: [...w.head.p] as Vec3, q: [...w.head.q] as Pose['q'] }, left: { p: [...w.hands[this.left].p] as Vec3, q: [...w.hands[this.left].q] as Pose['q'] }, leftEmpty: ((state.slots[HANDS] as HandsSlot | undefined)?.hands[this.left].holds ?? null) === null });
      const [qx, qy, qz, qw] = w.head.q;
      const downDeg = (-Math.asin(Math.max(-1, Math.min(1, -2 * (qy * qz - qw * qx)))) * 180) / Math.PI;
      if (place.moved !== undefined && typeof tiltDeg === 'number' && downDeg >= tiltDeg - 1 && inFrame(framed(of, w.head, place.moved))) reads.push({ tick: state.tick, unit, head: { p: [...w.head.p] as Vec3, q: [...w.head.q] as Pose['q'] }, hand: [...w.hands[this.right].p] as Vec3, blade: bladeEnds(of, w.hands[this.right]), feetY: w.feet[1] });
    },
  };
}
const pictured = picturedWatch(world);
/**
 * The ticks of the looks that stand for an approved picture's view (the lead's note n3030 of Dec 5, 2026, 11:45 AM
 * MT, point 3: "At a look that stands for an approved picture's view, hands and what they carry rest low; at most a
 * tip shows at the frame's lower edge"): the ticks he stands at the place a picture was taken from, before his head
 * is bent down as far as it goes, and the ticks at a stop at which what the picture of the place frames stands in
 * the middle of his view, before his look up. With each: his head, both hands, whether the right one holds a thing,
 * and whether his feet stand: the look that stands for the picture's view is the one he makes standing (`still`);
 * the ticks of his walk up to the stop are kept beside it, for the pose his hand has without the lowering.
 */
const lowLooks: { tick: number; where: string; still: boolean; head: Pose; right: Pose; left: Pose; holds: boolean }[] = [];
function lowSee(state: WorldState, where: string, still: boolean, into: typeof lowLooks = lowLooks): void {
  const w = state.walker;
  const hands = state.slots[HANDS] as HandsSlot | undefined;
  const copy = (pose: Pose): Pose => ({ p: [...pose.p] as Vec3, q: [...pose.q] as Pose['q'] });
  into.push({ tick: state.tick, where, still, head: copy(w.head), right: copy(w.hands[pictured.right]), left: copy(w.hands[pictured.left]), holds: (hands?.hands[pictured.right].holds ?? null) !== null });
}
/** The stops at which he has stood for the picture's look, and those he has walked on from after it: the look is his first stand with what the picture frames in the middle of his view; a tick after he walked on from it is not the look's. */
const lowStood = new Set<object>();
const lowLeft = new Set<object>();
const stopWhere = (stop: { at: number[]; unit: string }): string => `at the stop [${stop.at.join(', ')}] of \`${stop.unit}\``;
/**
 * What the picture's look at a stop holds against where his eyes stand (the lead's note n3030, point 4: the look
 * that stood farthest from its picture's camera), one line for each stop whose first look is the picture's and
 * whose area's way has a point before it at which his standing eyes are below the camera's height while they are
 * above it at the stop: at the ticks of that look his eyes stand less than half as far from the camera's height
 * as they stand at the stop itself. He makes the look on his climb, where his eyes pass that height.
 */
function eyeFaults(stops: { at: number[]; unit: string; words: string }[], rows: typeof lowLooks): string[] {
  const out: string[] = [];
  const eyeM = world.sources.config.walk.eyeHeightM;
  for (const stop of stops) {
    const area = world.sources.layout.areas.find((a) => a.unit === stop.unit) as unknown as { cameras?: { p?: number[] }[]; path?: { p: number[] }[] } | undefined;
    const camY = area?.cameras?.[0]?.p?.[1];
    if (firstSeenAt(stop) === null || camY === undefined) continue;
    const before = (area?.path ?? []).slice(0, (area?.path ?? []).findIndex((point) => point.p.every((v, k) => v === stop.at[k])));
    const atStop = stop.at[1] + eyeM - camY;
    if (!(atStop > 0) || !before.some((point) => point.p[1] + eyeM < camY)) continue;
    const its = rows.filter((row) => row.where === stopWhere(stop) && row.still);
    const most = its.reduce((gap, row) => Math.max(gap, Math.abs(row.head.p[1] - camY)), 0);
    if (its.length === 0) out.push(`${stopWhere(stop)} he makes no standing look at what the picture of the place frames`);
    else if (!(most < atStop / 2)) out.push(`${stopWhere(stop)} his eyes stand ${most.toFixed(2)} m from the height of the picture's camera (${camY} m) at the look that stands for its view: not under half of the ${atStop.toFixed(2)} m they stand over it at the stop itself, though his way climbs past that height`);
  }
  return out;
}
/** A hand's middle and the ends of its fingers. */
function handEnds(hand: Pose): Vec3[] {
  const reach = handsBuildOf(world).handSizeM[2] / 2;
  const along = turnedBy([0, 0, -1], hand.q);
  return [hand.p, [hand.p[0] + along[0] * reach, hand.p[1] + along[1] * reach, hand.p[2] + along[2] * reach]];
}
/**
 * What the looks that stand for a picture's view hold against his hands, one line for each place: at no more than
 * a tenth of the ticks of such a look at which his feet stand (the hand comes down as he comes to stand, and the
 * look begins once it is down) does a hand of his (its middle, the ends of its fingers) or what the right one
 * carries (the points of `toolPoints`) stand in his frame above the lowest tenth of the frame's height.
 */
/**
 * His look under the water (the lead's notes n3040 of Dec 5, 2026, point 3: quality first, and n3030, point 3): the
 * ticks his eyes are under the water he stands in on the way in (`poolWatch`, `under`), from the first of them
 * until the table stands at another step than it stood at then: after that a hand of his reaches for what lies
 * in the pool, and a hand at its work is no hand at rest. Each such tick is a row of `lowLooks`, so that
 * `lowFaults` holds it as it holds every look that stands for a picture's view. The ticks before them at which he
 * stands in that water with his eyes over it are rows of his way up to that look (the broken copy that holds the
 * tool as he held it on his way up reads them).
 */
const UNDER_WHERE = 'under the water he stands in, until the table\'s next step';
function underLowWatch(into: typeof lowLooks = lowLooks): (state: WorldState, under: boolean) => void {
  let step: string | null = null;
  // His way up to that look: the ticks since he last stepped into water, kept once his eyes go under it.
  let wade: typeof lowLooks = [];
  return (state, under) => {
    if (!under) {
      if (step !== null || wayOut.has(state.walker.table.at)) return;
      if (state.walker.waterYM === null || state.walker.waterYM === undefined) wade = [];
      else lowSee(state, UNDER_WHERE, false, wade);
      return;
    }
    if (step === null) into.push(...wade);
    step ??= state.walker.table.at;
    if (state.walker.table.at === step) lowSee(state, UNDER_WHERE, true, into);
  };
}
const underLow = underLowWatch();
function lowFaults(all: typeof lowLooks): string[] {
  const out: string[] = [];
  const rows = all.filter((row) => row.still);
  if (rows.length === 0) out.push('no look of the take stands for a picture\'s view');
  for (const where of [...new Set(rows.map((row) => row.where))]) {
    const its = rows.filter((row) => row.where === where);
    const high = its.filter((row) => [...handEnds(row.left), ...handEnds(row.right), ...(row.holds ? toolPoints(row.right) : [])].some((at) => { const f = framed(world, row.head, at); return inFrame(f) && f.y > -1 + 2 / 10; }));
    if (high.length > its.length / 10) out.push(`at the look that stands for the picture's view ${where} a hand of his, or what it carries, stands in his frame above the lowest tenth of its height at ${high.length} of the ${its.length} ticks, first at tick ${high[0].tick}: over a tenth, so it does not rest low`);
  }
  return out;
}
/**
 * His look down at an alligator that shows itself on the water under him (the lead's note n3030 of Dec 5, 2026,
 * point 3: "hands and what they carry rest low; at most a tip shows at the frame's lower edge"; in the frame of
 * tick 4,880 of the take of 12:04 AM MT, Dec 8, the hand at his right stood right of the middle of his view and the
 * blade half way up to its upper edge, over the water the animal swam in). A row for each tick at which he stands,
 * his head is lowered further than on his way (performer.build.walkLookDownDeg and the idle drift of his head,
 * performer.build.idleHeadDeg), the hand at his right holds a thing, and the nose of an alligator that shows stands
 * in the middle third of his view: his head and both hands, as the looks that stand for a picture's view are kept.
 */
function shownLowWatch(of: typeof world) {
  const rows: typeof lowLooks = [];
  const numbers = alligatorNumbers(of);
  const lowest = -(n.walkLookDownDeg + n.idleHeadDeg);
  return {
    rows,
    see(was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      if (was.walker.feet[0] !== w.feet[0] || was.walker.feet[2] !== w.feet[2] || !(pitchOf(w.head) < lowest)) return;
      if (((state.slots[HANDS] as HandsSlot | undefined)?.hands[pictured.right].holds ?? null) === null) return;
      const mid = ((state.slots[ALLIGATOR] as AlligatorSlot | undefined)?.animals ?? []).some((animal) => {
        if (!shows(animal, numbers)) return false;
        const f = framed(of, w.head, noseOf(animal, numbers));
        return inFrame(f) && Math.abs(f.x) <= 1 / 3 && Math.abs(f.y) <= 1 / 3;
      });
      if (mid) lowSee(state, w.table.at, true, rows);
    },
  };
}
/**
 * What that watch holds against him, one line for each such look (ticks one after the other) that lasts two least
 * looks or longer (performer.build.lookSeconds, the first): from a least look after its first tick, the time a hand
 * has to go down, no point of the hand at his right and none of what it carries stands in his frame above the
 * lowest tenth of its height. A take with no such look at all is named too. The hand at his left is not judged
 * here: the lantern hangs from it at his lower left (the lead's note n2500, point 1).
 */
function shownLowFaults(rows: typeof lowLooks): string[] {
  const least = Math.round(n.lookSeconds[0] / world.tickSeconds);
  const out: string[] = [];
  let looks = 0;
  for (let j = 0, from = 0; j < rows.length; j += 1) {
    if (j > 0 && rows[j].tick !== rows[j - 1].tick + 1) from = j;
    if (j + 1 < rows.length && rows[j + 1].tick === rows[j].tick + 1) continue;
    if (j - from + 1 < 2 * least) continue;
    looks += 1;
    const judged = rows.slice(from + least, j + 1);
    const high = judged.filter((row) => [...handEnds(row.right), ...toolPoints(row.right)].some((at) => { const f = framed(world, row.head, at); return inFrame(f) && f.y > -1 + 2 / 10; }));
    if (high.length > 0) out.push(`at his look down at the alligator that shows itself, ticks ${rows[from].tick} to ${rows[j].tick} (\`${rows[from].where}\`), the hand at his right, or what it carries, stands in his frame above the lowest tenth of its height at ${high.length} of the ${judged.length} ticks judged, first at tick ${high[0].tick}: it does not rest low`);
  }
  if (looks === 0) out.push(`at no look of ${2 * least} ticks or more does he stand, a thing in the hand at his right, and look down at an alligator that shows itself (${rows.length} such ticks in all)`);
  return out;
}
const shownLow = shownLowWatch(world);
/**
 * Two more of his looks down from a stand, his look so far down that the flat lies over the upper edge of his frame
 * (the lead's note n3030, point 3: "hands and what they carry rest low; at most a tip shows at the frame's lower
 * edge"; MEASURED over the whole take Dec 8, 2026, 3:49 AM MT). `foot`: at a stop of the way in whose point lies a
 * step's length (walk.stepLengthM) or more below the point before it, and further below it than ahead of it (the
 * foot of a climb down), he looks down at the water before his feet: at ticks 5,460 to 5,570 the hand at his right
 * stood right of the middle of his view and the blade from there up over its middle. `taken`: at the step of the
 * table at which a hand of his last comes to hold a thing on his way in (the idol), a thing in each hand, he looks
 * down at it by turns with his looks about him: at each of five such looks the hand stood in the lower right of his
 * view and the whole blade from there to its middle, its tip at the idol (SEEN at tick 33,300). `away`: after the
 * last of those looks, until the hand at his right lets go of what it holds to put it away, the lantern back at
 * his belt and the hand at his left empty, he stands looking down at the thing still: the hand came up from its
 * low rest for that second and the whole blade stood from the lower right of his view to its middle again, its
 * tip beside the idol, before it was put away (MEASURED Dec 8, 2026, 7:06 AM MT: ticks 33,905 to 33,980; SEEN at
 * tick 33,940). A row for each
 * tick at which he stands, his head is lowered further than half the height of his frame (or, bent to a thing a
 * picture was taken close to, his look rests on that thing: `closeWatch`), his eyes are over the
 * water and the hand at his right holds a thing: his head and both hands, as at the looks for a picture's view.
 */
function downLowWatch(of: typeof world) {
  const halfDeg = (Math.atan(viewOf(of).halfHigh) * 180) / Math.PI;
  const step = of.sources.config.walk.stepLengthM;
  const points = of.table.areas.slice(0, -1).flatMap((area) => of.sources.layout.areas.find((a) => a.unit === area.unit)?.path ?? []);
  const feet = points.filter((point, i) => {
    const before = points[i - 1];
    if (before === undefined || !(((point as { stop_s?: number }).stop_s ?? 0) > 0)) return false;
    const fall = before.p[1] - point.p[1];
    return fall >= step && fall > Math.hypot(point.p[0] - before.p[0], point.p[2] - before.p[2]);
  });
  const foot: typeof lowLooks = [];
  const both: typeof lowLooks = [];
  const alone: typeof lowLooks = [];
  const bare: typeof lowLooks = [];
  const free: typeof lowLooks = [];
  const held: Record<string, string | null> = {};
  const last = { step: null as string | null, tick: 0 };
  // Its own watch of the thing a picture was taken close to: a copy of the take run for this watch alone is judged by its own ticks.
  const close = closeWatch(of);
  return {
    foot,
    last,
    /** The rows at the step of the table at which a hand of his last came to hold a thing on his way in. */
    taken: (): typeof lowLooks => both.filter((row) => row.where === last.step),
    /** The rows at that step after the last of those, the hand at his left empty: until what the hand at his right holds is put away. */
    away: (): typeof lowLooks => { const from = both.filter((row) => row.where === last.step).pop()?.tick ?? Infinity; return alone.filter((row) => row.where === last.step && row.tick > from); },
    /** The rows at that step after the hand at his right has put away what it held, until a hand of his holds the thing he takes there. */
    empty: (): typeof lowLooks => { const from = alone.filter((row) => row.where === last.step).pop()?.tick ?? Infinity; return bare.filter((row) => row.where === last.step && row.tick > from && row.tick < last.tick); },
    /**
     * The rows after the hand at his right has put away what it held at that step, the hand at his left empty, until
     * a longest look (performer.build.lookSeconds, the second) after he has taken the thing: his look down at the
     * thing he takes and at it in his hand.
     */
    left: (): typeof lowLooks => { const from = alone.filter((row) => row.where === last.step).pop()?.tick ?? Infinity; return free.filter((row) => row.tick > from && row.tick <= last.tick + Math.round(n.lookSeconds[1] / of.tickSeconds)); },
    see(was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      const hands = (state.slots[HANDS] as HandsSlot | undefined)?.hands;
      if (hands === undefined) return;
      for (const hand of HAND_NAMES) {
        const holds = hands[hand].holds ?? null;
        if (holds !== null && holds !== (held[hand] ?? null) && !wayOut.has(was.walker.table.at)) { last.step = was.walker.table.at; last.tick = state.tick; }
        held[hand] = holds;
      }
      // His look from close by at a thing a picture was taken close to counts with them: his head is bent to it, so
      // the look itself does not go down (`closeWatch`; the deputy's note n3099 of Dec 8, 2026, 9:53 AM MT).
      close.see(was, _inputs, state);
      const near = close.rows[close.rows.length - 1];
      const bent = near !== undefined && near.tick === state.tick && near.off <= n.idleHeadDeg;
      if (was.walker.feet[0] !== w.feet[0] || was.walker.feet[2] !== w.feet[2] || !(pitchOf(w.head) < -halfDeg || bent)) return;
      if (typeof w.waterYM === 'number' && w.head.p[1] <= w.waterYM) return;
      if ((hands[pictured.left].holds ?? null) === null) lowSee(state, w.table.at, true, free);
      if ((hands[pictured.right].holds ?? null) === null) { lowSee(state, w.table.at, true, bare); return; }
      const at = feet.find((point) => Math.hypot(point.p[0] - w.feet[0], point.p[2] - w.feet[2]) <= n.passWithinM);
      if (at !== undefined) lowSee(state, `the foot of the climb down to [${at.p.join(', ')}]`, true, foot);
      if ((hands[pictured.left].holds ?? null) !== null) lowSee(state, w.table.at, true, both); else lowSee(state, w.table.at, true, alone);
    },
  };
}
/**
 * What that watch holds against him, one line for each such look (ticks one after the other) that lasts a least
 * look or longer (performer.build.lookSeconds, the first): from the time a hand takes to go down (the ease of the
 * lantern's hand, units.<unit>.build.lanternLook.easeSeconds, the longest of them) after its first tick to a
 * least look after it, no point of the hand at his right and none of what it carries stands in his frame above
 * the lowest tenth of its height. A take with no such look at all is named too.
 */
function downLowFaults(rows: typeof lowLooks, what: string): string[] {
  const least = Math.round(n.lookSeconds[0] / world.tickSeconds);
  const eases = Object.values(world.sources.config.units as unknown as Record<string, { build?: { lanternLook?: { easeSeconds?: number } } }>).map((unit) => unit.build?.lanternLook?.easeSeconds ?? 0);
  const ease = Math.round(Math.max(0, ...eases) / world.tickSeconds);
  const out: string[] = [];
  let looks = 0;
  for (let j = 0, from = 0; j < rows.length; j += 1) {
    if (j > 0 && rows[j].tick !== rows[j - 1].tick + 1) from = j;
    if (j + 1 < rows.length && rows[j + 1].tick === rows[j].tick + 1) continue;
    if (j - from + 1 < least || ease >= least) continue;
    looks += 1;
    const judged = rows.slice(from + ease, from + least);
    const high = judged.filter((row) => [...handEnds(row.right), ...toolPoints(row.right)].some((at) => { const f = framed(world, row.head, at); return inFrame(f) && f.y > -1 + 2 / 10; }));
    if (high.length > 0) out.push(`at his look down at ${what}, ticks ${rows[from].tick} to ${rows[j].tick} (\`${rows[from].where}\`), the hand at his right, or what it carries, stands in his frame above the lowest tenth of its height at ${high.length} of the ${judged.length} ticks judged, first at tick ${high[0].tick}: it does not rest low`);
  }
  if (looks === 0) out.push(`at no look of ${least} ticks or more does he stand, a thing in the hand at his right, and look down at ${what} (${rows.length} such ticks in all)`);
  return out;
}
/**
 * What the watch holds against him after his last look down at the thing he takes last on his way in, a thing in
 * each hand, until what the hand at his right holds is put away (`away`): at none of those ticks does a point of
 * that hand or of what it carries stand in his frame above the lowest tenth of its height (the hand goes from its
 * low rest to where the thing rides, not up between). A take with no such tick is named too.
 */
function awayFaults(rows: typeof lowLooks): string[] {
  if (rows.length === 0) return ['at no tick does he stand looking down at the thing he takes last on his way in, the hand at his left empty again and a thing still in the hand at his right'];
  const high = rows.filter((row) => [...handEnds(row.right), ...toolPoints(row.right)].some((at) => { const f = framed(world, row.head, at); return inFrame(f) && f.y > -1 + 2 / 10; }));
  if (high.length === 0) return [];
  return [`before he puts away what the hand at his right holds, ticks ${rows[0].tick} to ${rows[rows.length - 1].tick} (\`${rows[0].where}\`), still looking down at the thing he takes, that hand, or what it carries, stands in his frame above the lowest tenth of its height at ${high.length} of the ${rows.length} ticks, first at tick ${high[0].tick}: it comes up between its low rest and where the thing rides`];
}
/**
 * What the watch holds against him from the tick after the hand at his right has put away what it held to the tick
 * before a hand of his holds the thing he takes last on his way in (`empty`), still looking down at it: a point of
 * that hand stands in his frame above the lowest tenth of its height at fewer ticks than a least look lasts
 * (performer.build.lookSeconds, the first). It comes into his view on its way to the thing; it does not come up to
 * its rest first and lie across the lower edge of his look (SEEN at tick 34,100 and MEASURED Dec 8, 2026, 12:34 PM
 * MT: at its rest from tick 34,090 to 34,130, then on to the idol). A take with no such tick is named too.
 */
function emptyFaults(rows: typeof lowLooks): string[] {
  if (rows.length === 0) return ['at no tick does he stand looking down at the thing he takes last on his way in, the hand at his right empty, before he takes it'];
  const least = Math.round(n.lookSeconds[0] / world.tickSeconds);
  const high = rows.filter((row) => handEnds(row.right).some((at) => { const f = framed(world, row.head, at); return inFrame(f) && f.y > -1 + 2 / 10; }));
  if (high.length < least) return [];
  return [`after it has put away what it held, ticks ${rows[0].tick} to ${rows[rows.length - 1].tick} (\`${rows[0].where}\`), still looking down at the thing he takes, the hand at his right stands empty in his frame above the lowest tenth of its height at ${high.length} of the ${rows.length} ticks (a least look lasts ${least}), first at tick ${high[0].tick}: it comes up to its rest between where the thing rides and the thing it takes`];
}
/**
 * What the watch holds against the hand at his left from the tick after the hand at his right has put away what it
 * held, at the thing he takes last on his way in, until a longest look after he has taken it (`left`), he standing
 * and looking down, that hand empty: a point of it stands in his frame above the lowest tenth of its height at
 * fewer ticks than a least look lasts (performer.build.lookSeconds, the first). It stays low, where it went down
 * with the other; it does not come up to its rest and lay its fingers into the lower left corner of his look
 * (MEASURED Dec 8, 2026, 6:11 PM MT: ticks 34,031 to 34,315, above the lowest tenth at 208 of them). A take with no
 * such tick is named too.
 */
function leftLowFaults(rows: typeof lowLooks): string[] {
  if (rows.length === 0) return ['at no tick does he stand looking down at the thing he takes last on his way in, the hand at his left empty, after the hand at his right has put away what it held'];
  const least = Math.round(n.lookSeconds[0] / world.tickSeconds);
  const high = rows.filter((row) => handEnds(row.left).some((at) => { const f = framed(world, row.head, at); return inFrame(f) && f.y > -1 + 2 / 10; }));
  if (high.length < least) return [];
  return [`after the hand at his right has put away what it held, ticks ${rows[0].tick} to ${rows[rows.length - 1].tick}, still looking down at the thing he takes, the hand at his left stands empty in his frame above the lowest tenth of its height at ${high.length} of the ${rows.length} ticks (a least look lasts ${least}), first at tick ${high[0].tick}: it comes up to its rest and lies in the corner of his look`];
}
/**
 * Every tick at which he stands, his eyes over the water and a thing in the hand at his right: his head and his
 * hands (`rows`); and each of those ticks at which the hand at his left has let go of what it held (`lets`): the
 * thing is put away where it rides, he standing. At the stair's foot in the flooded room he puts the lantern away
 * so before he goes under, his look resting on the room before him, and the blade's tip stood a sixth of his
 * frame's height over its lower edge, right of the middle, for as long (MEASURED Dec 8, 2026, 4:42 PM MT: ticks
 * 24,810 to 24,876).
 */
function besideWatch() {
  const rows: typeof lowLooks = [];
  const lets: number[] = [];
  let held: string | null = null;
  return {
    rows,
    lets,
    see(was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      const hands = (state.slots[HANDS] as HandsSlot | undefined)?.hands;
      if (hands === undefined) return;
      const left = hands[pictured.left].holds ?? null;
      const freed = held !== null && left === null;
      held = left;
      if (was.walker.feet[0] !== w.feet[0] || was.walker.feet[2] !== w.feet[2]) return;
      if (typeof w.waterYM === 'number' && w.head.p[1] <= w.waterYM) return;
      if ((hands[pictured.right].holds ?? null) === null) return;
      lowSee(state, w.table.at, true, rows);
      if (freed) lets.push(state.tick);
    },
  };
}
/**
 * The ticks on end at which he stood, a thing in the hand at his right, about the tick `at` at which the other hand
 * let go (`besideWatch`), no further from it than a longest look lasts (performer.build.lookSeconds, the second):
 * the putting away itself and the wait after it, not the whole of a long stand at a place of work.
 */
function besideSpan(rows: typeof lowLooks, at: number): typeof lowLooks {
  const k = rows.findIndex((row) => row.tick === at);
  if (k < 0) return [];
  const far = Math.round(n.lookSeconds[1] / world.tickSeconds);
  let [from, to] = [k, k];
  while (from > 0 && rows[from - 1].tick === rows[from].tick - 1 && at - rows[from - 1].tick <= far) from -= 1;
  while (to + 1 < rows.length && rows[to + 1].tick === rows[to].tick + 1 && rows[to + 1].tick - at <= far) to += 1;
  return rows.slice(from, to + 1);
}
/** The rows of a span at which the hand at his right, or what it carries, stands in his frame above the lowest tenth of its height. */
function besideHigh(span: typeof lowLooks): typeof lowLooks {
  return span.filter((row) => [...handEnds(row.right), ...toolPoints(row.right)].some((at) => { const f = framed(world, row.head, at); return inFrame(f) && f.y > -1 + 2 / 10; }));
}
/**
 * What the watch holds against him where he stands and the hand at his left puts away what it holds, a thing in
 * the hand at his right (`besideWatch`): through the ticks on end he stands there, the hand at his right, or what
 * it carries, stands in his frame above the lowest tenth of its height at fewer ticks than a least look lasts
 * (performer.build.lookSeconds, the first): it goes down as the other hand sets out and stays down until the thing
 * rides (the lead's note n3030, point 3: "hands and what they carry rest low; at most a tip shows at the frame's
 * lower edge"). A take with no such tick is named too.
 */
function besideFaults(rows: typeof lowLooks, lets: readonly number[]): string[] {
  if (lets.length === 0) return ['at no tick does he stand, a thing in the hand at his right, and put away what the hand at his left holds'];
  const least = Math.round(n.lookSeconds[0] / world.tickSeconds);
  const out: string[] = [];
  for (const at of lets) {
    const span = besideSpan(rows, at);
    const high = besideHigh(span);
    if (high.length >= least) out.push(`as he stands and the hand at his left puts away what it holds (tick ${at}, \`${span[0].where}\`; watched from tick ${span[0].tick} to ${span[span.length - 1].tick}), the hand at his right, or what it carries, stands in his frame above the lowest tenth of its height at ${high.length} of the ${span.length} ticks (a least look lasts ${least}), first at tick ${high[0].tick}: it does not rest low beside the putting away`);
  }
  return out;
}
const beside = besideWatch();

/**
 * The low roofs and where he stands (the lead's rulings of Dec 9, 2026, 1:17 AM and 1:32 AM MT; the deputy's notes
 * n3386 and n3389): at every tick at which his feet stand still, the amount by which the walk lays his head lower
 * for a roof (WalkerPart.sunkM), how far outside the plan of the nearest roof that stands lower than his standing
 * eyes there his feet stand, the top of the floor under them, and whether the table went to another state there.
 * All of it from the walk's ground and the state, by code.
 */
function lowRoofWatch(of: typeof world) {
  type Row = { tick: number; at: string; sunkM: number; outM: number; roof: string; floorOverM: number; moved: boolean };
  const rows: Row[] = [];
  const cfg = of.sources.config as unknown as { engine: { cameraNearM: number }; walk: { eyeHeightM: number } };
  return {
    rows,
    see(was: WorldState, _inputs: unknown, state: WorldState): void {
      const w = state.walker;
      if (was.walker.feet[0] !== w.feet[0] || was.walker.feet[1] !== w.feet[1] || was.walker.feet[2] !== w.feet[2]) return;
      const eyes = w.feet[1] + cfg.walk.eyeHeightM;
      let [outM, roof] = [Infinity, ''];
      for (const c of of.ground.ceilings ?? []) {
        const under = bottomOf(c.shape);
        if (!(under > w.feet[1]) || !(eyes - under + cfg.engine.cameraNearM > 0)) continue;
        const out = gapTo(c.shape, w.feet[0], w.feet[2]);
        if (out < outM) [outM, roof] = [out, c.id];
      }
      // The lowest floor of the ground that lies under his feet's place: over it by more than a step's rise he stands on a raised one.
      const tops = of.ground.floors.filter((f) => inside(f.shape, w.feet[0], w.feet[2])).map((f) => topOf(f.shape));
      const floorOverM = tops.length === 0 ? 0 : w.feet[1] - Math.min(...tops);
      rows.push({ tick: state.tick, at: w.table.at, sunkM: w.sunkM ?? 0, outM, roof, floorOverM, moved: was.walker.table.at !== w.table.at });
    },
  };
}
/** The ticks on end of `rows` (`lowRoofWatch`), each run with its rows. */
function lowRoofRuns<Row extends { tick: number }>(rows: readonly Row[]): Row[][] {
  const runs: Row[][] = [];
  for (const row of rows) {
    const last = runs[runs.length - 1];
    if (last !== undefined && last[last.length - 1].tick === row.tick - 1) last.push(row);
    else runs.push([row]);
  }
  return runs;
}
/**
 * What is wrong with where he stands by the low roofs (`lowRoofWatch`):
 * - a tick at which his feet stand still and the walk lays his head lower for a roof: he stands with his head in
 *   a roof's line (the lead: "A man does not read with his head in a lintel's line");
 * - a stand of his feet through which the table goes to another state (an act done standing: the reading), by the
 *   edge of a roof lower than his standing eyes: outside its plan by less than `READ_STAND_CLEAR_M` ("the reading's
 *   stand at least 0.60 m west of the roof's edge"), or on a floor raised over the floor of the place by more than
 *   a step's rise ("the cell floor beside the slab").
 */
function lowRoofFaults(rows: ReturnType<typeof lowRoofWatch>['rows']): string[] {
  const faults: string[] = [];
  const sunk = rows.filter((row) => row.sunkM > 0);
  if (sunk.length > 0) {
    const most = sunk.reduce((a, b) => (b.sunkM > a.sunkM ? b : a));
    faults.push(`his feet stand still and the walk lays his head lower for a roof at ${sunk.length} ticks, ${sunk[0].tick} to ${sunk[sunk.length - 1].tick}, by ${most.sunkM.toFixed(3)} m at the most (tick ${most.tick}, \`${most.at}\`): he stands with his head in a roof's line`);
  }
  for (const run of lowRoofRuns(rows)) {
    if (!run.some((row) => row.moved)) continue;
    const least = run.reduce((a, b) => (b.outM < a.outM ? b : a));
    if (!(least.outM > 0) || least.outM === Infinity) continue;
    const said = `the stand of ticks ${run[0].tick} to ${run[run.length - 1].tick} (${run.length}), through which the table goes to \`${run[run.length - 1].at}\`, by the edge of \`${least.roof}\``;
    if (least.outM < READ_STAND_CLEAR_M) faults.push(`${said}: his feet stand ${least.outM.toFixed(3)} m outside the roof's plan, less than ${READ_STAND_CLEAR_M} m`);
    const high = run.reduce((a, b) => (b.floorOverM > a.floorOverM ? b : a));
    if (least.outM < READ_STAND_CLEAR_M + n.passWithinM && high.floorOverM > n.stepRiseM) faults.push(`${said}: his feet stand ${high.floorOverM.toFixed(3)} m over the floor of the place, on a raised floor, ${least.outM.toFixed(3)} m outside the roof's plan`);
  }
  return faults;
}
const lowRoofs = lowRoofWatch(world);
const WATER_AT_FOOT = 'the water at the foot of a climb down';
const THING_TAKEN = 'the thing he takes last on his way in';
const downLow = downLowWatch(world);
/**
 * Every tick from the one at which the thing both of his hands carry is out of them (`carry.downs`) to a breath
 * and a look after both hold it again: whether a hand holds a thing, his feet and his head (the lead's note n3030,
 * point 1: "With empty hands he looks at the way he opened, a breath, then takes the disc up and walks at once.
 * Nobody stands still holding a heavy stone").
 */
const afterCut: { tick: number; held: boolean; feet: Vec3; head: Pose }[] = [];
function afterCutSee(state: WorldState): void {
  const down = carry.downs[carry.downs.length - 1];
  if (down === undefined || (down.to >= 0 && (state.tick - down.to) * world.tickSeconds > n.breathSeconds + n.lookSeconds[1])) return;
  const hands = state.slots[HANDS] as HandsSlot | undefined;
  const w = state.walker;
  afterCut.push({ tick: state.tick, held: HAND_NAMES.some((name) => (hands?.hands[name].holds ?? null) !== null), feet: [...w.feet] as Vec3, head: { p: [...w.head.p] as Vec3, q: [...w.head.q] as Pose['q'] } });
}
/** What the watch of the ticks after a cut measures for one time the thing lay down: the ticks, and the seconds. */
function afterCutOf(one: (typeof carry.downs)[number], states: typeof carry.states, rows: typeof afterCut, dt: number) {
  const first = states.filter((state) => state.tick <= one.from).pop()?.at;
  // The cut's end: the first tick, while it lies, at which the table stands in another state than when it went down.
  const cut = states.find((state) => state.tick > one.from && (one.to < 0 || state.tick <= one.to) && state.at !== first)?.tick ?? -1;
  const lying = rows.filter((row) => row.tick >= cut && (one.to < 0 || row.tick < one.to));
  // The tool is away from the first tick after the cut at which no hand holds a thing.
  const away = cut < 0 ? -1 : lying.find((row) => !row.held)?.tick ?? -1;
  const taken = rows.find((row) => row.tick === one.to);
  // The way he opened: where his feet stand a breath after he took the thing up again, at the height of his eyes.
  const on = rows.filter((row) => one.to >= 0 && row.tick > one.to && (row.tick - one.to) * dt <= n.breathSeconds).pop();
  let look = 0;
  let before: (typeof rows)[number] | undefined;
  for (const row of rows) {
    if (away >= 0 && on !== undefined && row.tick >= away && row.tick < one.to && before !== undefined && before.feet[0] === row.feet[0] && before.feet[2] === row.feet[2] && !row.held && inFrame(framed(world, row.head, [on.feet[0], row.head.p[1], on.feet[2]]), 1 / 2)) look += 1;
    before = row;
  }
  const leaves = taken === undefined ? -1 : rows.find((row) => row.tick > one.to && Math.hypot(row.feet[0] - taken.feet[0], row.feet[2] - taken.feet[2]) > world.sources.config.walk.stepLengthM)?.tick ?? -1;
  return { cut, away, look, leaves, toolSeconds: away < 0 ? Infinity : (away - cut) * dt, lookSeconds: look * dt, leaveSeconds: leaves < 0 ? Infinity : (leaves - one.to) * dt };
}
/**
 * What is wrong after a cut for which he set down the thing both of his hands carry (n3030, point 1), in words, one
 * time it lay down after the other: the tool is out of his hands within a breath (performer.build.breathSeconds) of
 * the cut's end, so that he makes no stay with it in his hand; then, his feet still and both hands empty, the way he
 * opened stands in the middle half of his frame for a longest look at the least (performer.build.lookSeconds); and
 * once both hands hold the thing again his feet are a step (walk.stepLengthM) away within a breath: he walks at once.
 */
function afterCutFaults(downs: typeof carry.downs, states: typeof carry.states, rows: typeof afterCut, dt: number): string[] {
  const out: string[] = [];
  for (const one of downs.filter((d) => d.to >= 0)) {
    const m = afterCutOf(one, states, rows, dt);
    if (m.cut < 0) continue;
    if (!(m.toolSeconds <= n.breathSeconds)) out.push(`after the cut that ends at tick ${m.cut}, with \`${one.thing}\` on the ground, a hand of his still holds a thing for ${m.toolSeconds.toFixed(2)} s: over a breath (${n.breathSeconds} s), so he stays with the tool in his hand`);
    if (!(m.lookSeconds >= n.lookSeconds[1])) out.push(`after the cut that ends at tick ${m.cut} the way he opened stands in the middle of his frame, his feet still and both hands empty, for ${m.lookSeconds.toFixed(2)} s before he takes \`${one.thing}\` up at tick ${one.to}: under a longest look (${n.lookSeconds[1]} s)`);
    if (!(m.leaveSeconds <= n.breathSeconds)) out.push(`with \`${one.thing}\` in both hands again at tick ${one.to} his feet are not a step away within a breath (${n.breathSeconds} s): he stands still holding it`);
  }
  return out;
}
/**
 * The way in, as world/layout.json has it: the points of the paths of the areas before the last, one after the
 * other, each with its stop's seconds; and the stops among them that are the foot of a climb down (the point lies a
 * step's length, walk.stepLengthM, or more below the point before it, and further below it than ahead of it: a climb,
 * not a stair; the crossing's first stop).
 */
const wayIn = world.table.areas.slice(0, -1).flatMap((area) => (world.sources.layout.areas.find((a) => a.unit === area.unit)?.path ?? []).map((point) => ({ unit: area.unit, at: point.p as number[], seconds: (point as { stop_s?: number }).stop_s ?? 0 })));
const feetOfClimbs = wayIn.flatMap((point, i) => {
  if (i === 0 || i + 1 >= wayIn.length || !(point.seconds > 0)) return [];
  const before = wayIn[i - 1].at;
  const fall = before[1] - point.at[1];
  return fall >= world.sources.config.walk.stepLengthM && fall > Math.hypot(point.at[0] - before[0], point.at[2] - before[2]) ? [{ ...point, on: wayIn[i + 1].at }] : [];
});
/** His ticks by the foot of each climb down: how high his feet stand over it, whether they stand still, how far down his head is tilted (degrees), and whether the next point of the way, at the height of his eyes, stands in the middle half of his view. */
const footRows: { foot: number; tick: number; up: number; still: boolean; downDeg: number; across: boolean }[] = [];
function footSee(was: WorldState, state: WorldState): void {
  if (wayOut.has(state.walker.table.at)) return;
  const w = state.walker;
  feetOfClimbs.forEach((foot, k) => {
    if (Math.hypot(w.feet[0] - foot.at[0], w.feet[2] - foot.at[2]) > stopNear) return;
    const [qx, qy, qz, qw] = w.head.q;
    const downDeg = (-Math.asin(Math.max(-1, Math.min(1, -2 * (qy * qz - qw * qx)))) * 180) / Math.PI;
    footRows.push({ foot: k, tick: state.tick, up: w.feet[1] - foot.at[1], still: was.walker.feet[0] === w.feet[0] && was.walker.feet[2] === w.feet[2], downDeg, across: inFrame(framed(world, w.head, [foot.on[0], w.head.p[1], foot.on[2]]), 1 / 2) });
  });
}
/**
 * What the foot of a climb down holds against him, one line for each fault (the lead's note n2930, point 3 (4)): he
 * stands there, his feet still and no higher over the point than a step, for the stop's seconds; in that stand his
 * look goes down, half as far as a head tilts at the least; and after it across, the next point of the way in the
 * middle half of his view.
 */
function footFaults(rows: typeof footRows, dt: number): string[] {
  const out: string[] = [];
  const stepM = world.sources.config.walk.stepLengthM;
  feetOfClimbs.forEach((foot, k) => {
    const stand = rows.filter((row) => row.foot === k && row.still && Math.abs(row.up) < stepM);
    // The stop's seconds, less the one tick at which his feet come to rest (a tick is still once his feet stood the tick before it too).
    if ((stand.length + 1) * dt < foot.seconds) { out.push(`at the foot of the climb down, [${foot.at.join(', ')}] of \`${foot.unit}\`, he stands ${(stand.length * dt).toFixed(1)} s with his feet at its height: not ${foot.seconds} s`); return; }
    const down = stand.filter((row) => typeof n.headMaxPitchDeg === 'number' && row.downDeg >= n.headMaxPitchDeg / 2);
    if (down.length * dt < n.lookSeconds[0]) { out.push(`at the foot of the climb down, [${foot.at.join(', ')}] of \`${foot.unit}\`, his look is down at the water for ${(down.length * dt).toFixed(1)} s of his stand: not a shortest look (${n.lookSeconds[0]} s)`); return; }
    const after = stand.filter((row) => row.tick > down[down.length - 1].tick && row.across);
    if (after.length * dt < n.lookSeconds[0]) out.push(`at the foot of the climb down, [${foot.at.join(', ')}] of \`${foot.unit}\`, his look is across, along the way, for ${(after.length * dt).toFixed(1)} s after his look down: not a shortest look (${n.lookSeconds[0]} s)`);
  });
  return out;
}
/**
 * His ticks in the area of the spider before the webs strain (before the spider first waits over him): how far his
 * feet stand from the line of the way in (its points joined), and whether the spider's body stands in his frame.
 */
const websRows: { tick: number; off: number; seen: boolean }[] = [];
const webs = { strained: -1, area: (world.sources.config.creatures[SPIDER] as { area?: string }).area };
function offTheWay(at: readonly number[]): number {
  let least = Infinity;
  for (let i = 1; i < wayIn.length; i += 1) {
    const [a, b] = [wayIn[i - 1].at, wayIn[i].at];
    const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
    const long = dx * dx + dz * dz;
    if (!(long > 0)) continue;
    const t = Math.min(1, Math.max(0, ((at[0] - a[0]) * dx + (at[2] - a[2]) * dz) / long));
    least = Math.min(least, Math.hypot(at[0] - a[0] - dx * t, at[2] - a[2] - dz * t));
  }
  return least;
}
/** The things of the places that stand still, and the ticks at which the middle of one stands in the middle half of his frame, his feet still. */
const thingsStill = stillThings(world);
const thingRows: { tick: number; thing: number }[] = [];
function thingsSee(was: WorldState, state: WorldState): void {
  if (was.walker.feet[0] !== state.walker.feet[0] || was.walker.feet[2] !== state.walker.feet[2]) return;
  for (let k = 0; k < thingsStill.length; k += 1) if (inFrame(framed(world, state.walker.head, thingsStill[k].centre), 1 / 2)) thingRows.push({ tick: state.tick, thing: k });
}
/**
 * What his looks about him owe the things of the places, one line for each fault (the deputy's note n3048, point 2:
 * the worst fault beside its picture; picture 11 has the skeleton of the side room, his look about him there lay on
 * its wall): a look about him rests on a thing of a place at least once in the take, and each thing such a look
 * went to stands with its middle in the middle half of his frame, his feet still, for half a shortest look at the
 * least.
 */
function thingFaults(rested: readonly Thing[], rows: typeof thingRows, dt: number): string[] {
  const out: string[] = [];
  if (rested.length === 0) out.push('no look about him rests on a thing of a place');
  for (const thing of rested) {
    const k = thingsStill.indexOf(thing);
    const ticks = rows.filter((row) => row.thing === k).length;
    if (!(ticks * dt >= n.lookSeconds[0] / 2)) out.push(`his look about him went to \`${thing.name ?? k}\` and its middle stands in the middle half of his frame, his feet still, for ${(ticks * dt).toFixed(2)} s: under half a shortest look (${(n.lookSeconds[0] / 2).toFixed(2)} s)`);
  }
  return out;
}
function websSee(state: WorldState): void {
  const spider = state.slots[SPIDER] as SpiderSlot | undefined;
  if (spider === undefined || webs.strained >= 0) return;
  if (spider.waits) { webs.strained = state.tick; }
  const area = world.table.areas.find((one) => one.states.some((row) => row.id === state.walker.table.at));
  if (area?.area !== webs.area && area?.unit !== webs.area) return;
  websRows.push({ tick: state.tick, off: offTheWay(state.walker.feet), seen: inFrame(framed(world, state.walker.head, spiderPose(spider, state.tick, world).p)) });
}
/**
 * What the webs hold against him, one line for each fault (the lead's note n2930, point 3 (3)): before the webs
 * strain he stands aside of the way's line by a body's width (walk.bodyWidthM) or more with the spider's body in
 * his frame, for a shortest look at the least; and at the tick they strain (his cut) his feet stand on the line,
 * within half a body's width.
 */
function websFaults(rows: typeof websRows, strained: number, dt: number): string[] {
  const out: string[] = [];
  const wide = world.sources.config.walk.bodyWidthM;
  if (strained < 0 || rows.length === 0) return ['the webs never strain while he is in the area of the spider'];
  const aside = rows.filter((row) => row.off >= wide && row.seen);
  if (aside.length * dt < n.lookSeconds[0]) out.push(`before the webs strain he stands aside of the way's line with the spider's body in his frame for ${(aside.length * dt).toFixed(1)} s: not a shortest look (${n.lookSeconds[0]} s), so he does not look at it from the side`);
  const last = rows[rows.length - 1];
  if (last.off > wide / 2) out.push(`at the tick the webs strain (${strained}) his feet stand ${last.off.toFixed(2)} m from the way's line: over half a body's width (${(wide / 2).toFixed(2)} m), so he does not cut on the line`);
  return out;
}
/** The solid of a place his eyes stand inside, by name; null where they stand in the open. */
function insideOf(place: (typeof pictured.places)[number], eye: Vec3): string | null {
  for (const block of place.blocks) {
    const [dx, dz] = [eye[0] - block.centre[0], eye[2] - block.centre[2]];
    const turn = (block.turnDeg * Math.PI) / 180;
    const [lx, lz] = [dx * Math.cos(turn) - dz * Math.sin(turn), dx * Math.sin(turn) + dz * Math.cos(turn)];
    if (Math.abs(lx) <= block.size[0] / 2 && Math.abs(eye[1] - block.centre[1]) <= block.size[1] / 2 && Math.abs(lz) <= block.size[2] / 2) return block.name;
  }
  return null;
}
/** What the roofs of a pictured place hold against him, one line for each place: his eyes inside a solid at a tick he is under a roof of it, walking or standing. */
function roofFaults(places: typeof pictured.places, under: typeof pictured.under): string[] {
  const out: string[] = [];
  for (const place of places) {
    const rows = under.filter((row) => row.unit === place.unit);
    const inside = rows.filter((row) => insideOf(place, row.eye) !== null);
    if (inside.length > 0) out.push(`in \`${place.unit}\` his eyes stand inside the solid "${insideOf(place, inside[0].eye)}" at ${inside.length} of the ${rows.length} ticks he is under a roof of the area (the first ${inside[0].tick}): a head goes under a roof, not through it`);
  }
  return out;
}
/** What the look from the picture's place holds against him, one line for each: every thing of the note in his frame at once for no less than a longest look, as long as his other first looks. */
function picturedFaults(places: typeof pictured.places, looks: typeof pictured.looks, dt: number): string[] {
  const out: string[] = [];
  for (const place of places) {
    const rows = looks.filter((row) => row.unit === place.unit);
    // A head that stands inside a solid sees nothing of the place, whatever lies along its look.
    const inside = rows.filter((row) => insideOf(place, row.eye) !== null);
    if (inside.length > 0) out.push(`by the point [${place.at.join(', ')}] of \`${place.unit}\` his eyes stand inside the solid "${insideOf(place, inside[0].eye)}" at ${inside.length} ticks (the first ${inside[0].tick}): he sees nothing of the place from there`);
    const all = rows.filter((row) => insideOf(place, row.eye) === null && row.seen.every((seen) => seen)).length;
    if (place.things.length < PICTURED_WORDS.length - 1) out.push(`the area \`${place.unit}\` has ${place.things.length} of the things of the note in world/layout.json`);
    if (all * dt < n.lookSeconds[1]) {
      const lacks = place.things.filter((_thing, k) => rows.filter((row) => insideOf(place, row.eye) === null && row.seen[k]).length * dt < n.lookSeconds[1]).map((thing) => thing.name);
      out.push(`by the point [${place.at.join(', ')}] of \`${place.unit}\` he stands with every thing of the picture in his frame for ${(all * dt).toFixed(1)} s: not ${n.lookSeconds[1]} s (performer.build.lookSeconds, the longest look)${lacks.length > 0 ? `; not in his frame that long: ${lacks.join(', ')}` : ''}`);
    }
  }
  return out;
}
/** True where the hand at his left stands in the frame drawn from his head at a row of the look from a picture's place: its middle, or the ends of its fingers (half the hand's length on, hands.build.handSizeM). */
function leftSeen(row: (typeof pictured.looks)[number]): boolean {
  const reach = handsBuildOf(world).handSizeM[2] / 2;
  const along = turnedBy([0, 0, -1], row.left.q);
  return inFrame(framed(world, row.head, row.left.p)) || inFrame(framed(world, row.head, [row.left.p[0] + along[0] * reach, row.left.p[1] + along[1] * reach, row.left.p[2] + along[2] * reach]));
}
/** True where the head of a row of the look from a picture's place is bent down as far as it goes (performer.build.headMaxPitchDeg, within a degree): there the look is over and he bends to what he reads. */
function bentDown(row: (typeof pictured.looks)[number]): boolean {
  const [qx, qy, qz, qw] = row.head.q;
  const downDeg = (-Math.asin(Math.max(-1, Math.min(1, -2 * (qy * qz - qw * qx)))) * 180) / Math.PI;
  return typeof n.headMaxPitchDeg === 'number' && downDeg >= n.headMaxPitchDeg - 1;
}
/** What the look from a picture's place holds against the hand at his left, one line for each place: where the hand holds nothing it stands in his frame at no more than a tenth of the look's ticks. The look's ticks are those before his head is bent down as far as it goes. */
function leftFaults(places: typeof pictured.places, looks: typeof pictured.looks): string[] {
  const out: string[] = [];
  for (const place of places) {
    const rows = looks.filter((row) => row.unit === place.unit && row.leftEmpty && !bentDown(row));
    const inView = rows.filter(leftSeen).length;
    if (rows.length > 0 && inView > rows.length / 10) out.push(`by the point [${place.at.join(', ')}] of \`${place.unit}\` the hand at his left, which holds nothing, stands in his frame at ${inView} of the ${rows.length} ticks of the look: over a tenth, so it lies over the lower left of what the picture shows`);
  }
  return out;
}
/** True where the blade of a row of the reading stands in the frame drawn from his head: where it leaves the grip, its middle or its tip. */
function bladeSeen(row: (typeof pictured.reads)[number]): boolean {
  return [0, 0.5, 1].some((u) => inFrame(framed(world, row.head, [0, 1, 2].map((i) => row.blade.from[i] + (row.blade.tip[i] - row.blade.from[i]) * u) as Vec3)));
}
/**
 * What the reading holds against him, one line for each place: he reads for a longest look at least; the hand at his
 * right stands in his frame at no more than a tenth of those ticks (its way down and up), and so does the blade in
 * it; and the blade's tip stands at no tick lower than his feet (it hangs over the floor, not in it).
 */
function readFaults(places: typeof pictured.places, reads: typeof pictured.reads, dt: number): string[] {
  const out: string[] = [];
  for (const place of places) {
    const rows = reads.filter((row) => row.unit === place.unit);
    const inView = rows.filter((row) => inFrame(framed(world, row.head, row.hand))).length;
    const blade = rows.filter(bladeSeen).length;
    const under = rows.filter((row) => row.blade.tip[1] < row.feetY);
    if (rows.length * dt < n.lookSeconds[1]) { out.push(`in \`${place.unit}\` he reads, bent over the thing, for ${(rows.length * dt).toFixed(1)} s: not ${n.lookSeconds[1]} s`); continue; }
    if (inView > rows.length / 10) out.push(`in \`${place.unit}\` the hand at his right stands in his frame at ${inView} of the ${rows.length} ticks he reads: over a tenth, so it is not out of the way`);
    if (blade > rows.length / 10) out.push(`in \`${place.unit}\` the blade in the hand at his right stands in his frame at ${blade} of the ${rows.length} ticks he reads: over a tenth, so it lies over what he reads`);
    if (under.length > 0) out.push(`in \`${place.unit}\` the blade's tip stands lower than his feet at ${under.length} of the ${rows.length} ticks he reads, first at tick ${under[0].tick}: it hangs in the floor`);
  }
  return out;
}

/**
 * The tool in a hand, as points: the four long edges of the grip's box about the hand and of the blade's box beyond
 * it (hands.build.macheteGripM and macheteBladeM, as src/hands/places.ts lays them along the hand), nine places on each.
 */
function toolPoints(hand: Pose): Vec3[] {
  const build = (world.sources.config.hands as unknown as { build: { macheteGripM: number[]; macheteBladeM: number[] } }).build;
  const a = build.macheteGripM[2] / 2;
  const boxes: [number, number, number, number][] = [[-a, a, build.macheteGripM[0] / 2, build.macheteGripM[1] / 2], [a, a + build.macheteBladeM[2], build.macheteBladeM[0] / 2, build.macheteBladeM[1] / 2]];
  const out: Vec3[] = [];
  for (const [from, to, halfX, halfY] of boxes) for (let k = 0; k <= 8; k += 1) for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const d = turnedBy([sx * halfX, sy * halfY, -(from + ((to - from) * k) / 8)], hand.q);
    out.push([hand.p[0] + d[0], hand.p[1] + d[1], hand.p[2] + d[2]]);
  }
  return out;
}
/**
 * The ticks of a place from the start of his bend (the first tick his feet stand by the thing he reads) to the end of
 * the reading: the last tick, before his feet leave that stand, at which his head is bent down as far as it goes (he
 * looks at the thing again between his looks about the room, and the reading ends with the last of those looks).
 */
function readSpan(place: (typeof pictured.places)[number], reads: typeof pictured.reads, carried: typeof pictured.carried): typeof pictured.carried {
  const first = reads.find((row) => row.unit === place.unit)?.tick;
  if (first === undefined) return [];
  const here = carried.filter((row) => row.unit === place.unit);
  const came = here.filter((row) => row.tick < first && !row.still).reduce((most, row) => Math.max(most, row.tick), -1);
  const left = here.find((row) => row.tick > first && !row.still)?.tick ?? Infinity;
  const last = here.filter((row) => row.tick < left && row.bent).reduce((most, row) => Math.max(most, row.tick), first);
  return here.filter((row) => row.tick > came && row.tick <= last);
}
/**
 * What the reading holds against what he carries, one line for each place (the lead's note n2930, point 3 (1) and
 * (2)): from the start of his bend to the end of the reading no part of the tool in the hand at his right stands in
 * the frame drawn from his head, and the hand at his left is at no tick higher over his feet than the hand at his
 * right by more than a hand's length (it stays down; the lantern is not raised).
 */
function carriedFaults(places: typeof pictured.places, reads: typeof pictured.reads, carried: typeof pictured.carried): string[] {
  const out: string[] = [];
  const handM = (world.sources.config.hands as unknown as { build: { handSizeM: number[] } }).build.handSizeM[2];
  for (const place of places) {
    const span = readSpan(place, reads, carried);
    if (span.length === 0) { out.push(`in \`${place.unit}\` he never reads: no tick has his head bent over the thing as far as it goes`); continue; }
    const seen = span.filter((row) => toolPoints(row.hand).some((at) => inFrame(framed(world, row.head, at))));
    if (seen.length > 0) out.push(`in \`${place.unit}\` the tool in the hand at his right stands in his frame at ${seen.length} of the ${span.length} ticks from the start of his bend (tick ${span[0].tick}) to the end of the reading (tick ${span[span.length - 1].tick}), first at tick ${seen[0].tick}: it is not out of the frame`);
    const up = span.filter((row) => row.leftUp > row.rightUp + handM);
    if (up.length > 0) out.push(`in \`${place.unit}\` the hand at his left stands more than a hand's length over the hand at his right at ${up.length} of the ${span.length} ticks from the start of his bend to the end of the reading, first at tick ${up[0].tick}: it does not stay down while he reads`);
  }
  return out;
}

/**
 * What the most his head tilts holds against him, one line for each run of ticks on end (the lead's word of Dec 9,
 * 2026, 3:43 AM MT; the deputy's note n3414, point 3: "outside the side room's bend and reading, his head never
 * tilts further down than headMaxPitchDeg"): his look goes lower than performer.build.headMaxPitchDeg only between
 * the start of his bend and the end of the reading of a place he reads in (`readSpan`; src/perform/whole.ts,
 * `READ_LOOK_LOWER_DEG`). The numbers of the take are rounded (performer.build.roundTo): four parts of that
 * rounding, as an angle, are no fault.
 */
function tiltFaults(tilts: typeof pictured.tilts, spans: { from: number; to: number }[]): string[] {
  const slack = ((4 / n.roundTo) * 180) / Math.PI;
  const over = tilts.filter((row) => row.downDeg > n.headMaxPitchDeg + slack && !spans.some((span) => row.tick >= span.from && row.tick <= span.to));
  const runs: (typeof over)[] = [];
  for (const row of over) { const last = runs[runs.length - 1]; if (last !== undefined && last[last.length - 1].tick === row.tick - 1) last.push(row); else runs.push([row]); }
  return runs.map((run) => `from tick ${run[0].tick} to tick ${run[run.length - 1].tick} (${run.length} ticks, in \`${run[0].at}\`) his head tilts down by up to ${run.reduce((most, row) => Math.max(most, row.downDeg), 0).toFixed(2)} degrees, further than performer.build.headMaxPitchDeg (${n.headMaxPitchDeg}), outside the bend and the reading of a place he reads in`);
}
/** The ticks from the start of his bend to the end of the reading, for each place he reads in (`readSpan`). */
function readSpans(): { from: number; to: number }[] {
  return pictured.places.map((place) => readSpan(place, pictured.reads, pictured.carried)).filter((span) => span.length > 0).map((span) => ({ from: span[0].tick, to: span[span.length - 1].tick }));
}

/**
 * The stops beside which the picture of the NEXT place of the way was taken, read here from world/layout.json on
 * its own (the lead's note n3040 of Dec 5, 2026, 1:16 PM MT: "Ask 1 (a look up the flight before he bends for the
 * disc, 4 s): yes"): the first camera of the next area stands within this area's bounds, seen from above, and no
 * other stop of this area's way lies nearer to it. With each: where that camera looks. And the stops beside which
 * the picture of the area ITSELF was taken, where its camera looks flat or up (`own`, below; quality first, the
 * lead's notes n3040, point 3, and n3045, point 1): `next` is then the stop's own unit.
 */
const aheadStops = stopsIn.flatMap((stop) => {
  type Laid = { bounds?: { min?: number[]; max?: number[] }; cameras?: { p?: number[]; look_at?: number[] }[] } | undefined;
  const laid = (unit: string | undefined): Laid => world.sources.layout.areas.find((a) => a.unit === unit) as unknown as Laid;
  const next = world.table.areas[world.table.areas.findIndex((a) => a.unit === stop.unit) + 1]?.unit;
  const [min, max, from, to] = [laid(stop.unit)?.bounds?.min, laid(stop.unit)?.bounds?.max, laid(next)?.cameras?.[0]?.p, laid(next)?.cameras?.[0]?.look_at];
  // The area's own picture, where its camera stands within the area's own bounds and looks flat or up: the stop
  // of the area's own way nearest that camera; what it looks at is the end of the camera's line of sight in its
  // own area: the last point of the line, read at every width of a body from the camera on, that is clear of
  // every solid of the still world by half a width and lies within the area's bounds.
  const own = (): { stop: typeof stop; next: string; from: Vec3; to: Vec3; own: boolean; late: boolean }[] => {
    const [at, on] = [laid(stop.unit)?.cameras?.[0]?.p, laid(stop.unit)?.cameras?.[0]?.look_at];
    if (min === undefined || max === undefined || at === undefined || on === undefined) return [];
    if (at[0] < min[0] || at[0] > max[0] || at[2] < min[2] || at[2] > max[2] || on[1] < at[1]) return [];
    const off = (one: { at: number[] }): number => Math.hypot(one.at[0] - at[0], one.at[2] - at[2]);
    if (stopsIn.some((one) => one.unit === stop.unit && off(one) < off(stop))) return [];
    const [by, span] = [world.sources.config.walk.bodyWidthM, Math.hypot(on[0] - at[0], on[1] - at[1], on[2] - at[2])];
    let end: Vec3 | null = null;
    for (let d = by; span > 0; d += by) {
      const q: Vec3 = [at[0] + ((on[0] - at[0]) * d) / span, at[1] + ((on[1] - at[1]) * d) / span, at[2] + ((on[2] - at[2]) * d) / span];
      if (q.some((x, k) => x < min[k] || x > max[k]) || world.ground.solids.some((solid) => clearOf(solid.shape, q) < by / 2)) break;
      end = q;
    }
    if (end === null) return [];
    // Owed only where his look on the way (performer.build.walkLookDownDeg under the flat) does not hold that end in
    // the middle half of his frame's height as he stands on the stop, his head toward it.
    const up = Math.atan2(end[1] - (stop.at[1] + world.sources.config.walk.eyeHeightM), Math.hypot(end[0] - stop.at[0], end[2] - stop.at[2]));
    if (Math.abs(Math.tan(up + (n.walkLookDownDeg * Math.PI) / 180)) <= viewOf(world).halfHigh / 2) return [];
    return [{ stop, next: stop.unit, from: [at[0], at[1], at[2]] as Vec3, to: end, own: true, late: false }];
  };
  // The picture of the next place, taken inside that place over where his eyes do not come up to (`late`, below;
  // quality first, the lead's notes n3040, point 3, and n3045, point 1): its camera stands within the next area's
  // own bounds, higher than his standing eyes (walk.eyeHeightM) are at the nearest place of that area's own way;
  // this is the last stop of this area's way, it stands behind that camera on its line of sight, no further from
  // the line over the ground than a step (walk.stepLengthM), and his standing eyes are here less than half as far
  // from the camera's height as on the next area's way. What he looks at: what the camera looks at, moved as far as
  // his standing eyes here lie from the camera.
  const over = (): { stop: typeof stop; next: string; from: Vec3; to: Vec3; own: boolean; late: boolean }[] => {
    const there = world.sources.layout.areas.find((a) => a.unit === next) as unknown as { bounds?: { min?: number[]; max?: number[] }; path?: { p: number[] }[] } | undefined;
    const [lo, hi, way] = [there?.bounds?.min, there?.bounds?.max, there?.path ?? []];
    if (next === undefined || from === undefined || to === undefined || lo === undefined || hi === undefined) return [];
    if (from[0] < lo[0] || from[0] > hi[0] || from[2] < lo[2] || from[2] > hi[2]) return [];
    const mine = stopsIn.filter((one) => one.unit === stop.unit);
    if (mine[mine.length - 1] !== stop) return [];
    let near: { far: number; y: number } | null = null;
    for (let k = 0; k + 1 < way.length; k += 1) {
      const [a, b] = [way[k].p, way[k + 1].p];
      const long = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
      if (!(long > 0)) continue;
      const share = Math.min(1, Math.max(0, ((from[0] - a[0]) * (b[0] - a[0]) + (from[2] - a[2]) * (b[2] - a[2])) / long));
      const far = Math.hypot(a[0] + (b[0] - a[0]) * share - from[0], a[2] + (b[2] - a[2]) * share - from[2]);
      if (near === null || far < near.far) near = { far, y: a[1] + (b[1] - a[1]) * share };
    }
    const walk = world.sources.config.walk;
    const eyes = stop.at[1] + walk.eyeHeightM;
    if (near === null || !(from[1] > near.y + walk.eyeHeightM) || !(Math.abs(eyes - from[1]) < (from[1] - near.y - walk.eyeHeightM) / 2)) return [];
    const flat = Math.hypot(to[0] - from[0], to[2] - from[2]);
    if (!(flat > 0)) return [];
    const [ux, uz] = [(to[0] - from[0]) / flat, (to[2] - from[2]) / flat];
    if (!((from[0] - stop.at[0]) * ux + (from[2] - stop.at[2]) * uz > 0) || Math.abs((from[0] - stop.at[0]) * -uz + (from[2] - stop.at[2]) * ux) > walk.stepLengthM) return [];
    return [{ stop, next, from: [from[0], from[1], from[2]] as Vec3, to: [to[0] + stop.at[0] - from[0], to[1] + eyes - from[1], to[2] + stop.at[2] - from[2]] as Vec3, own: false, late: true }];
  };
  const elseOf = (): ReturnType<typeof own> => { const first = over(); return first.length > 0 ? first : own(); };
  if (next === undefined || min === undefined || max === undefined || from === undefined || to === undefined) return elseOf();
  if (from[0] < min[0] || from[0] > max[0] || from[2] < min[2] || from[2] > max[2]) return elseOf();
  const far = (one: { at: number[] }): number => Math.hypot(one.at[0] - from[0], one.at[2] - from[2]);
  if (stopsIn.some((one) => one.unit === stop.unit && far(one) < far(stop))) return elseOf();
  return [{ stop, next, from: [from[0], from[1], from[2]] as Vec3, to: [to[0], to[1], to[2]] as Vec3, own: false, late: false }];
});
/**
 * The places at which the way passes where the picture of its own area was taken, read here from world/layout.json
 * on its own (quality first, the lead's notes n3040 of Dec 5, 2026, point 3, and n3045, point 1: "take the worst
 * fault you can see in your part beside its approved picture, mend it"): the first camera of an area stands within
 * the area's own bounds, seen from above, and looks down; no point of the area's way lies within
 * performer.build.passWithinM of it over the ground; the nearest place of the way to it lies between two of the
 * way's points, no further from the camera than a step (walk.stepLengthM); and the camera stood no higher than his
 * standing eyes are there (walk.eyeHeightM). With each: that place of the way (`foot`), the camera's height, and
 * what he looks at: the point the camera looks at, moved over the ground as far as the place lies from the camera.
 */
const passPlaces = world.table.areas.slice(0, -1).flatMap((area) => {
  const laid = world.sources.layout.areas.find((a) => a.unit === area.unit) as unknown as { bounds?: { min?: number[]; max?: number[] }; cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[] }[] } | undefined;
  const [min, max, from, to, path] = [laid?.bounds?.min, laid?.bounds?.max, laid?.cameras?.[0]?.p, laid?.cameras?.[0]?.look_at, laid?.path ?? []];
  if (min === undefined || max === undefined || from === undefined || to === undefined) return [];
  if (from[0] < min[0] || from[0] > max[0] || from[2] < min[2] || from[2] > max[2] || !(to[1] < from[1])) return [];
  if (path.some((point) => Math.hypot(point.p[0] - from[0], point.p[2] - from[2]) <= n.passWithinM)) return [];
  let best: { foot: Vec3; share: number; far: number } | null = null;
  for (let k = 0; k + 1 < path.length; k += 1) {
    const [a, b] = [path[k].p, path[k + 1].p];
    const long = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
    if (!(long > 0)) continue;
    const share = Math.min(1, Math.max(0, ((from[0] - a[0]) * (b[0] - a[0]) + (from[2] - a[2]) * (b[2] - a[2])) / long));
    const foot: Vec3 = [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share];
    const far = Math.hypot(foot[0] - from[0], foot[2] - from[2]);
    if (best === null || far < best.far) best = { foot, share, far };
  }
  const walk = world.sources.config.walk;
  if (best === null || !(best.share > 0) || !(best.share < 1) || best.far > walk.stepLengthM || from[1] > best.foot[1] + walk.eyeHeightM) return [];
  return [{ unit: area.unit, foot: best.foot, camY: from[1], to: [to[0] + best.foot[0] - from[0], to[1], to[2] + best.foot[2] - from[2]] as Vec3 }];
});
/** Every tick his feet stand still on such a place (performer.build.passWithinM), in its area: whether what the picture looks at from there stands in the middle half of his frame, and where his eyes stand. */
const passRows: { tick: number; at: number; middle: boolean; eyeY: number; feetY: number }[] = [];
const passWhere = (one: (typeof passPlaces)[number]): string => `where the way passes the place the picture of \`${one.unit}\` was taken from, [${one.foot.map((v) => Number(v.toFixed(2))).join(', ')}]`;
function passSee(was: WorldState, state: WorldState): void {
  const w = state.walker;
  if (was.walker.feet[0] !== w.feet[0] || was.walker.feet[2] !== w.feet[2]) return;
  passPlaces.forEach((one, at) => {
    if (w.table.at.split('.')[0] !== one.unit || Math.hypot(w.feet[0] - one.foot[0], w.feet[2] - one.foot[2]) > n.passWithinM) return;
    const middle = inFrame(framed(world, w.head, one.to), 1 / 2);
    passRows.push({ tick: state.tick, at, middle, eyeY: w.head.p[1], feetY: w.feet[1] });
    // The look stands for the picture's view: his hands and what they carry rest low at it (`lowFaults`).
    if (middle) lowSee(state, passWhere(one), true);
  });
}
/**
 * What that look holds, one line for each such place: he stands on it with what the picture looks at from there in
 * the middle half of his frame for no less than a longest look (performer.build.lookSeconds), and at those ticks
 * his eyes stand less than half as far from the height the camera stood at as his standing eyes would there.
 */
function passLookFaults(places: typeof passPlaces, rows: typeof passRows, dt: number): string[] {
  const out: string[] = [];
  places.forEach((one, at) => {
    const its = rows.filter((row) => row.at === at && row.middle);
    if (its.length * dt < n.lookSeconds[1]) { out.push(`${passWhere(one)}: he stands there with what the picture looks at in the middle of his frame for ${(its.length * dt).toFixed(1)} s, not for a longest look (${n.lookSeconds[1]} s)`); return; }
    const standing = Math.abs(one.foot[1] + world.sources.config.walk.eyeHeightM - one.camY);
    const most = its.reduce((gap, row) => Math.max(gap, Math.abs(row.eyeY - one.camY)), 0);
    if (standing > 0 && !(most < standing / 2)) out.push(`${passWhere(one)}: at his look his eyes stand ${most.toFixed(2)} m from the height the picture's camera stood at, not less than half of what they stand from it at his full height (${standing.toFixed(2)} m)`);
  });
  return out;
}
/**
 * The places at which the way comes DOWN past the height the picture of its own area was taken at, read here from
 * world/layout.json on its own (quality first, the lead's notes n3040 of Dec 5, 2026, point 3, and n3045, point 1:
 * "take the worst fault you can see in your part beside its approved picture, mend it"): the first camera of an
 * area stands within the area's own bounds, seen from above, and looks down; it stands higher than his standing
 * eyes (walk.eyeHeightM) are at the nearest place of the area's way; the words of no stop of the area send his look
 * up (`lookedUpAt`: there the picture's look is his first at that stop); and on one stretch of the area's way his standing
 * eyes go from over the camera's height to under it, at a place behind the camera on its line of sight and no
 * further from that line over the ground than a step (walk.stepLengthM). With each: that place of the way's line
 * (`foot`), the camera, the way the camera looks (`line`), and how far his standing eyes are from the camera's
 * height at the nearest place of the way (`under`).
 */
const downPlaces = world.table.areas.slice(0, -1).flatMap((area) => {
  const laid = world.sources.layout.areas.find((a) => a.unit === area.unit) as unknown as { bounds?: { min?: number[]; max?: number[] }; cameras?: { p?: number[]; look_at?: number[] }[]; path?: { p: number[] }[] } | undefined;
  const [min, max, from, to, path] = [laid?.bounds?.min, laid?.bounds?.max, laid?.cameras?.[0]?.p, laid?.cameras?.[0]?.look_at, laid?.path ?? []];
  if (min === undefined || max === undefined || from === undefined || to === undefined) return [];
  if (from[0] < min[0] || from[0] > max[0] || from[2] < min[2] || from[2] > max[2] || !(to[1] < from[1])) return [];
  if (stopsIn.some((one) => one.unit === area.unit && lookedUpAt(one) !== null)) return [];
  const walk = world.sources.config.walk;
  let near: { far: number; y: number } | null = null;
  for (let k = 0; k + 1 < path.length; k += 1) {
    const [a, b] = [path[k].p, path[k + 1].p];
    const long = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
    if (!(long > 0)) continue;
    const share = Math.min(1, Math.max(0, ((from[0] - a[0]) * (b[0] - a[0]) + (from[2] - a[2]) * (b[2] - a[2])) / long));
    const far = Math.hypot(a[0] + (b[0] - a[0]) * share - from[0], a[2] + (b[2] - a[2]) * share - from[2]);
    if (near === null || far < near.far) near = { far, y: a[1] + (b[1] - a[1]) * share };
  }
  if (near === null || !(from[1] > near.y + walk.eyeHeightM)) return [];
  const flat = Math.hypot(to[0] - from[0], to[2] - from[2]);
  if (!(flat > 0)) return [];
  const [ux, uz] = [(to[0] - from[0]) / flat, (to[2] - from[2]) / flat];
  const under = from[1] - near.y - walk.eyeHeightM;
  return path.slice(0, -1).flatMap((point, k) => {
    const [a, b] = [point.p, path[k + 1].p];
    if (!(a[1] + walk.eyeHeightM > from[1]) || !(from[1] > b[1] + walk.eyeHeightM)) return [];
    const share = (a[1] + walk.eyeHeightM - from[1]) / (a[1] - b[1]);
    const foot: Vec3 = [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share];
    const behind = (from[0] - foot[0]) * ux + (from[2] - foot[2]) * uz;
    const aside = Math.abs((from[0] - foot[0]) * -uz + (from[2] - foot[2]) * ux);
    if (!(behind > 0) || aside > walk.stepLengthM) return [];
    return [{ unit: area.unit, foot, camY: from[1], line: [to[0] - from[0], to[1] - from[1], to[2] - from[2]] as Vec3, under, min, max }];
  });
});
/** Every tick his feet stand still within a step (walk.stepLengthM) of such a place, within the area's bounds, before he has stood at a stop of the area: whether the way the picture looks, laid through his eyes, stands in the middle half of his frame, and where his eyes stand. */
const downRows: { tick: number; at: number; middle: boolean; eyeY: number }[] = [];
const downWhere = (one: (typeof downPlaces)[number]): string => `where the way comes down past the height the picture of \`${one.unit}\` was taken at, [${one.foot.map((v) => Number(v.toFixed(2))).join(', ')}]`;
function downSee(was: WorldState, state: WorldState): void {
  const w = state.walker;
  if (was.walker.feet[0] !== w.feet[0] || was.walker.feet[2] !== w.feet[2]) return;
  downPlaces.forEach((one, at) => {
    if (w.feet[0] < one.min[0] || w.feet[0] > one.max[0] || w.feet[2] < one.min[2] || w.feet[2] > one.max[2]) return;
    if (Math.hypot(w.feet[0] - one.foot[0], w.feet[2] - one.foot[2]) > world.sources.config.walk.stepLengthM) return;
    const middle = inFrame(framed(world, w.head, [w.head.p[0] + one.line[0], w.head.p[1] + one.line[1], w.head.p[2] + one.line[2]]), 1 / 2);
    downRows.push({ tick: state.tick, at, middle, eyeY: w.head.p[1] });
    // The look stands for the picture's view: his hands and what they carry rest low at it (`lowFaults`).
    if (middle) lowSee(state, downWhere(one), true);
  });
}
/**
 * What that look holds, one line for each such place: he stands there with the way the picture looks in the middle
 * half of his frame for no less than a longest look (performer.build.lookSeconds) on end, and at those ticks his
 * eyes stand less than half as far from the height the camera stood at as his standing eyes do at the nearest
 * place of the area's way.
 */
function downLookFaults(places: typeof downPlaces, rows: typeof downRows, dt: number): string[] {
  const out: string[] = [];
  places.forEach((one, at) => {
    const its = rows.filter((row) => row.at === at && row.middle);
    let [most, run, last] = [0, 0, -2];
    for (const row of its) { run = row.tick === last + 1 ? run + 1 : 1; last = row.tick; most = Math.max(most, run); }
    if (most * dt < n.lookSeconds[1]) { out.push(`${downWhere(one)}: he stands there with the way the picture looks in the middle of his frame for ${(most * dt).toFixed(1)} s on end at the most, not for a longest look (${n.lookSeconds[1]} s)`); return; }
    const gap = its.reduce((far, row) => Math.max(far, Math.abs(row.eyeY - one.camY)), 0);
    if (!(gap < one.under / 2)) out.push(`${downWhere(one)}: at his look his eyes stand ${gap.toFixed(2)} m from the height the picture's camera stood at, not less than half of what his standing eyes stand under it where he wades (${one.under.toFixed(2)} m)`);
  });
  return out;
}
/**
 * Every tick his feet stand by such a stop: whether what that picture looks at stands in the middle half of his
 * frame, how many things he has taken up by then, his head; and, at the first of them, whether one thing lies in
 * both of his hands and whether a solid stands between his eyes and what the picture looks at (read at every width
 * of his body along the line, a solid within half a width of a reading shuts it): at such a stop the look is not his.
 */
const aheadRows: { tick: number; at: number; middle: boolean; taken: number; both: boolean; shut: boolean; head: Pose }[] = [];
function aheadSee(was: WorldState, state: WorldState): void {
  const w = state.walker;
  if (was.walker.feet[0] !== w.feet[0] || was.walker.feet[2] !== w.feet[2]) return;
  aheadStops.forEach((one, at) => {
    // The area's own picture: he comes to stand on the stop itself for it (performer.build.passWithinM), whatever he
    // has taken up by it before, and what he is still to cut on his way (things of that picture) does not shut it.
    if (Math.hypot(w.feet[0] - one.stop.at[0], w.feet[2] - one.stop.at[2]) > (one.own ? n.passWithinM : stopNear)) return;
    const first = aheadRows.find((row) => row.at === at);
    let [both, shut] = [first?.both ?? false, first?.shut ?? false];
    if (first === undefined) {
      const held = HAND_NAMES.map((name) => (state.slots[HANDS] as HandsSlot | undefined)?.hands[name].holds ?? null);
      both = held[0] !== null && held.every((id) => id === held[0]);
      const solids = [...world.ground.solids.map((solid) => solid.shape), ...(one.own ? [] : movingOf(world, state).flatMap((m) => m.moving.shapes.filter((shape) => shape.solid).map((shape) => shape.shape)))];
      const [by, far] = [world.sources.config.walk.bodyWidthM, Math.hypot(one.to[0] - w.head.p[0], one.to[1] - w.head.p[1], one.to[2] - w.head.p[2])];
      for (let d = by; d < far && !shut; d += by) shut = solids.some((shape) => clearOf(shape, [w.head.p[0] + ((one.to[0] - w.head.p[0]) * d) / far, w.head.p[1] + ((one.to[1] - w.head.p[1]) * d) / far, w.head.p[2] + ((one.to[2] - w.head.p[2]) * d) / far]) < by / 2);
    }
    const middle = inFrame(framed(world, w.head, one.to), 1 / 2);
    const taken = view.pickUps.length;
    aheadRows.push({ tick: state.tick, at, middle, taken, both, shut, head: { p: [...w.head.p] as Vec3, q: [...w.head.q] as Pose['q'] } });
    // The look stands for the next picture's view: his hands and what they carry rest low at it (`lowFaults`).
    if (middle && !both && (one.late || (!shut && (one.own || taken === (first?.taken ?? taken))))) lowSee(state, `where the picture of \`${one.next}\` looks, ${stopWhere(one.stop)}`, true);
  });
}
/**
 * Every tick he walks with one thing in both hands no further over the ground from the place the picture of a next
 * place was taken from than he walks in a longest look of a stop (performer.build.lookSeconds, walk.walkSpeedMps):
 * whether the picture's line of sight stands in the middle tenth of his frame (at his look on the way, performer.build.walkLookDownDeg
 * under the flat, it stands above that tenth). Read here on its own: what the
 * camera looks at until his eyes are by the camera's place along that line, then the point of the line as far
 * before him as that lay before the camera.
 */
const aheadWalkRows: { tick: number; at: number; middle: boolean; shut: boolean; thing: string; pitchDeg: number; z: number }[] = [];
function aheadWalkSee(was: WorldState, state: WorldState): void {
  const w = state.walker;
  if (was.walker.feet[0] === w.feet[0] && was.walker.feet[2] === w.feet[2]) return;
  const held = HAND_NAMES.map((name) => (state.slots[HANDS] as HandsSlot | undefined)?.hands[name].holds ?? null);
  const thing = held[0];
  if (thing === null || !held.every((id) => id === thing)) return;
  const reach = world.sources.config.walk.walkSpeedMps * n.lookSeconds[1];
  aheadStops.forEach((one, at) => {
    if (Math.hypot(w.feet[0] - one.from[0], w.feet[2] - one.from[2]) > reach) return;
    const far = Math.hypot(one.to[0] - one.from[0], one.to[1] - one.from[1], one.to[2] - one.from[2]);
    const u = [(one.to[0] - one.from[0]) / far, (one.to[1] - one.from[1]) / far, (one.to[2] - one.from[2]) / far];
    const t = Math.max(0, (w.head.p[0] - one.from[0]) * u[0] + (w.head.p[1] - one.from[1]) * u[1] + (w.head.p[2] - one.from[2]) * u[2]) + far;
    const on: Vec3 = [one.from[0] + u[0] * t, one.from[1] + u[1] * t, one.from[2] + u[2] * t];
    const [x, y, z, ww] = w.head.q;
    // A solid between his eyes and what the picture looks at (a shut door before a camera that stands behind it):
    // read as at the stop (`aheadSee`); at such a tick the look is not his.
    const solids = [...world.ground.solids.map((solid) => solid.shape), ...movingOf(world, state).flatMap((m) => m.moving.shapes.filter((shape) => shape.solid).map((shape) => shape.shape))];
    const [by, span] = [world.sources.config.walk.bodyWidthM, Math.hypot(one.to[0] - w.head.p[0], one.to[1] - w.head.p[1], one.to[2] - w.head.p[2])];
    let shut = false;
    for (let d = by; d < span && !shut; d += by) shut = solids.some((shape) => clearOf(shape, [w.head.p[0] + ((one.to[0] - w.head.p[0]) * d) / span, w.head.p[1] + ((one.to[1] - w.head.p[1]) * d) / span, w.head.p[2] + ((one.to[2] - w.head.p[2]) * d) / span]) < by / 2);
    aheadWalkRows.push({ tick: state.tick, at, middle: inFrame(framed(world, w.head, on), 9 / 10), shut, thing, pitchDeg: (Math.asin(Math.max(-1, Math.min(1, -(2 * (y * z - ww * x))))) * 180) / Math.PI, z: w.feet[2] });
  });
}
/**
 * What the look he owes to the picture of a next place holds, one line for each stop of `aheadStops` he came to
 * with one thing in both hands (no look standing: the lead's note n3030, point 1) and past whose picture's place
 * he then walks with it, nothing solid between his eyes and what the picture looks at (a camera behind a door
 * that is still shut owes him nothing): as he passes that place, the picture's line of sight stands in the middle
 * tenth of his frame for no shorter than the shortest look beside the way lasts (performer.build.wayLookSeconds) on end.
 */
function aheadWalkFaults(stops: typeof aheadStops, stood: typeof aheadRows, rows: typeof aheadWalkRows): string[] {
  const out: string[] = [];
  let passed = 0;
  stops.forEach((one, at) => {
    const first = stood.find((row) => row.at === at);
    const its = rows.filter((row) => row.at === at && !row.shut);
    if (first === undefined || !first.both || its.length === 0) return;
    passed += 1;
    let [run, best] = [0, 0];
    its.forEach((row, k) => { run = row.middle ? (k > 0 && its[k - 1].middle && its[k - 1].tick === row.tick - 1 ? run + 1 : 1) : 0; best = Math.max(best, run); });
    const need = Math.round(n.wayLookSeconds[0] / world.tickSeconds);
    if (best < need) out.push(`as he walks past the place the picture of \`${one.next}\` was taken from with \`${its[0].thing}\` in both hands, what that picture looks at stands in the middle tenth of his frame for ${best} ticks on end at the most: under the ${need} of a shortest look beside the way, so he passes it without the look he owes`);
  });
  if (passed === 0) out.push('he walks past no place the picture of a next place was taken from with one thing in both hands after a stop he came to so');
  return out;
}
/**
 * What the look where the next picture looks holds, one line for each stop of `aheadStops` he comes to with no
 * thing in both hands and with nothing solid before what the picture looks at: before he takes a thing up there,
 * his feet still, what that picture looks at stands in the middle half of his frame for a longest look
 * (performer.build.lookSeconds) at the least. And at a stop beside which the picture of the area itself was taken
 * looking up (`own`): he comes to stand on the stop, and where that picture's line of sight ends stands in the
 * middle half of his frame for a longest look, whatever he has taken up there before.
 */
function aheadFaults(stops: typeof aheadStops, rows: typeof aheadRows): string[] {
  const out: string[] = [];
  let free = 0;
  stops.forEach((one, at) => {
    const its = rows.filter((row) => row.at === at);
    const need = Math.round(n.lookSeconds[1] / world.tickSeconds);
    // The area's own picture: he is owed on the stop itself, and looks there for a longest look, his feet still.
    if (one.own) {
      const seen = its.filter((row) => row.middle).length;
      if (its.length === 0) out.push(`${stopWhere(one.stop)}, beside which the picture of its own place \`${one.next}\` was taken looking up: he never comes to stand on the stop, so that picture has no look of his`);
      else if (!its[0].both && !its[0].shut && seen < need) out.push(`${stopWhere(one.stop)}, beside which the picture of its own place \`${one.next}\` was taken looking up, where that picture's line of sight ends stands in the middle half of his frame at ${seen} of the ticks he stands on the stop: under the ${need} of a longest look`);
      return;
    }
    // The picture of the next place taken over where his eyes do not come up to: the look is made last at the stop,
    // for a longest look on end, whatever stood before it as he came.
    if (one.late) {
      if (its.length === 0) { out.push(`${stopWhere(one.stop)}, the last stop before \`${one.next}\`, whose picture was taken over a place his eyes do not come up to: he never stands there`); return; }
      if (its[0].both) return;
      let [run, most] = [0, 0];
      its.forEach((row, k) => { run = row.middle ? (k > 0 && its[k - 1].tick === row.tick - 1 && its[k - 1].middle ? run + 1 : 1) : 0; most = Math.max(most, run); });
      if (most < need) out.push(`${stopWhere(one.stop)}, the last stop before \`${one.next}\`, whose picture was taken over a place his eyes do not come up to: that picture's line of sight, laid through his eyes, stands in the middle half of his frame for ${most} ticks on end at the most as he stands there: under the ${need} of a longest look`);
      return;
    }
    if (its.length === 0 || its[0].both || its[0].shut) return;
    free += 1;
    const looks = its.filter((row) => row.middle && row.taken === its[0].taken);
    if (looks.length < need) out.push(`${stopWhere(one.stop)}, beside which the picture of \`${one.next}\` was taken, what that picture looks at stands in the middle half of his frame at ${looks.length} of the ticks he stands there before he takes a thing up: under the ${need} of a longest look, so he bends for it without a look ahead`);
  });
  if (free === 0) out.push('he comes to no stop beside which the picture of the next place was taken with a hand free and the view open');
  return out;
}
/**
 * The door of a unit through which the way goes on, read here from world/layout.json on its own (`doors` of the
 * area: from this unit to another, with a height): its middle, and the four ends of its opening: the two ends of
 * its width at the height of its middle, across the last stretch of the area's way, and the two ends of its height.
 */
function doorOnOf(unit: string): { at: Vec3; ends: Vec3[]; stop: Vec3 } | null {
  type Laid = { path?: { p: number[] }[]; doors?: { p?: number[] | null; width?: number | null; height?: number | null; from_unit?: string; to_unit?: string }[] };
  const area = world.sources.layout.areas.find((a) => a.unit === unit) as unknown as Laid | undefined;
  const door = (area?.doors ?? []).find((d) => d.from_unit === unit && d.to_unit !== unit && Array.isArray(d.p) && typeof d.width === 'number' && typeof d.height === 'number' && d.height > 0);
  const path = area?.path ?? [];
  if (door === undefined || !Array.isArray(door.p) || typeof door.width !== 'number' || typeof door.height !== 'number' || path.length < 2) return null;
  const [a, b] = [path[path.length - 2].p, path[path.length - 1].p];
  const far = Math.hypot(b[0] - a[0], b[2] - a[2]);
  if (!(far > 0)) return null;
  const [px, pz] = [(b[2] - a[2]) / far, -(b[0] - a[0]) / far];
  const [c, w, h] = [door.p, door.width / 2, door.height / 2];
  return { at: [c[0], c[1], c[2]], ends: [[c[0] + px * w, c[1], c[2] + pz * w], [c[0] - px * w, c[1], c[2] - pz * w], [c[0], c[1] + h, c[2]], [c[0], c[1] - h, c[2]]], stop: [a[0], a[1] + world.sources.config.walk.eyeHeightM, a[2]] };
}
/**
 * What the breath after a cut holds against the door the way goes on through (quality first, the lead's note
 * n3040, point 3; beside the picture of the gate his breath showed the round door's ring alone), one line for
 * each time the thing of two hands lay down in a unit that has such a door: after the tool is out of his hands
 * and before he takes the thing up, his feet still and both hands empty, the door's whole opening (the four ends
 * of `doorOnOf`) stands in his frame for a longest look at the least (performer.build.lookSeconds); and between
 * the cut's end and the tick he takes the thing up his feet move at no tick at which a hand of his holds a thing
 * (the lead's note n3043, Ask B: "he steps back with empty hands, sees the door whole, breathes").
 */
function doorFaults(downs: typeof carry.downs, states: typeof carry.states, rows: typeof afterCut, dt: number): string[] {
  const out: string[] = [];
  let doors = 0;
  for (const one of downs.filter((d) => d.to >= 0)) {
    const unit = (states.filter((state) => state.tick <= one.from).pop()?.at ?? '').split('.')[0];
    const door = doorOnOf(unit);
    if (door === null) continue;
    doors += 1;
    const whole = doorLook(one, door, states, rows, dt);
    if (!(whole.ticks * dt >= n.lookSeconds[1])) out.push(`after \`${one.thing}\` lay down in \`${unit}\` (tick ${one.from}) the whole opening of the door his way goes on through stands in his frame, his feet still and his hands empty, for ${(whole.ticks * dt).toFixed(2)} s before he takes it up: under a longest look (${n.lookSeconds[1]} s), so he breathes too near the door to see it whole`);
    const m = afterCutOf(one, states, rows, dt);
    let armed = 0;
    let before: (typeof rows)[number] | undefined;
    for (const row of rows) {
      if (m.cut >= 0 && row.tick > m.cut && row.tick < one.to && before !== undefined && row.held && (before.feet[0] !== row.feet[0] || before.feet[2] !== row.feet[2])) armed += 1;
      before = row;
    }
    if (armed > 0) out.push(`after the cut that ends at tick ${m.cut} in \`${unit}\` his feet move at ${armed} ticks at which a hand of his holds a thing, before he takes \`${one.thing}\` up: he does not step back with empty hands`);
  }
  if (doors === 0) out.push('no thing of two hands lay down in a unit whose way goes on through a door');
  return out;
}
/** The ticks of that look, and how far his eyes stand from the door's middle over the ground at the middle one. */
function doorLook(one: (typeof carry.downs)[number], door: { at: Vec3; ends: Vec3[] }, states: typeof carry.states, rows: typeof afterCut, dt: number): { ticks: number; farM: number } {
  const m = afterCutOf(one, states, rows, dt);
  const its: typeof afterCut = [];
  let before: (typeof rows)[number] | undefined;
  for (const row of rows) {
    if (m.away >= 0 && row.tick >= m.away && row.tick < one.to && before !== undefined && before.feet[0] === row.feet[0] && before.feet[2] === row.feet[2] && !row.held && door.ends.every((at) => inFrame(framed(world, row.head, at)))) its.push(row);
    before = row;
  }
  const mid = its[Math.floor(its.length / 2)];
  return { ticks: its.length, farM: mid === undefined ? NaN : Math.hypot(mid.head.p[0] - door.at[0], mid.head.p[2] - door.at[2]) };
}

// Do not infer this self-loop from the table state, the pose, the duration, or the later ring pulls.
const muralChanges: { tick: number; from: string; to: string; up: boolean; before: RootsSlot; reach: number; bend: number; held: HandsSlot; incoming: WorldState }[] = [];
const muralReading: { tick: number; part: RootsSlot; head: Pose }[] = [];
let beforeMural: { tick: number; part: RootsSlot } | undefined;
const orderAt = (part: RootsSlot, tick: number) => hallDrawing.draw(part, tick, world).flatMap((thing) =>
  thing.is === 'words' && thing.id === orderPart.part ? [thing] : []);

// The middle of a long line can be in view without the first or last turn. Size the original line for
// these eyes each tick. A capital past each end and two above and below the middle allow for descenders
// and shadow (this line's present sheet: 1648/96 by 168/96 capitals either side of the middle).
// A test of framing, not a claim about occlusion or the contrast of the drawn letters.
function wholeOrder(head: Pose, original: Words): boolean {
  if (!inFrame(framed(world, head, original.at), 1 / 2)) return false;
  const want = world.sources.config.messages.readDistanceM;
  const distance = Math.hypot(...original.at.map((v, k) => v - head.p[k]));
  if (!Number.isFinite(distance) || original.capNearM !== want || original.letterHeightM !== letterHeightOf(world) ||
      Math.abs(distance - want) > n.arriveWithinM + n.breathM) return false;
  const { at, text, letterHeightM: h } = wordsForEyes(original, head.p);
  const { right, up } = lineFacing(at, head.p);
  const half = lineLengthM(text, h) / 2 + h;
  for (const end of [-half, half]) for (const edge of [-2 * h, 2 * h]) {
    const corner = at.map((v, k) => v + right[k] * end + up[k] * edge) as Vec3;
    if (!inFrame(framed(world, head, corner))) return false;
  }
  return true;
}


// Observe the one real take at the grip, during every page sample, and on release.
// A room label by itself is not a grip. Its value remains unchanged even after P08.
interface JournalSample {
  tick: number; start: number; held: boolean; stationary: boolean; correct: boolean;
  turn: number; palm: boolean; idol: boolean; clear: boolean; inReach: boolean;
  where: Vec3; offset: Vec3; back: Pose['q']; tilt: Pose['q'];
}
const journalSamples: JournalSample[] = [];
function watchJournal(was: WorldState, state: WorldState): void {
  const before = (was.slots[HANDS] as HandsSlot | undefined)?.journal;
  const slot = state.slots[HANDS] as HandsSlot | undefined;
  const grip = slot?.journal;
  const current = grip ?? before;
  if (!current || !slot) return;
  const w = state.walker, hand = current.hand;
  const build = handsBuildOf(world);
  const stationary = w.feet.every((v, i) => v === was.walker.feet[i]);
  const correct = w.table.at === 'sideroom.read' && hand === pictured.left &&
    w.grip[hand] === !!grip && slot.hands[hand].holds === null && w.grip[pictured.right] &&
    slot.blade?.hand === pictured.right && slot.hands[pictured.right].holds === build.bladeThing;
  const turn = grip ? folioAt(grip, state.tick, world).turn01 : 0;
  const carried = tuckJournal(world, slot, turn);
  const palm = carried.hands[hand].pose;
  const delta = quatTimes(palm.q, current.back), spread = quatTimes(delta, current.tilt);
  const offset = turnedBy(current.offset, delta), up = turnedBy([0, 1, 0], spread);
  // Conservative projection of the two print bounds. This is not proof that
  // the renderer emitted either silhouette or that the ink is unobstructed.
  // Both heights enclose the resting leaf. Account for the DRAWN palm and the original grip's rotation.
  const insidePrint = (xs: number[], zs: number[]): boolean => {
    for (const x of xs) for (const z of zs) for (const y of [0.038, 0.054]) {
      const local = turnedBy([x, y + build.journal.inkLiftM, z], spread);
      const at = palm.p.map((v, i) => v + offset[i] + local[i]) as Vec3;
      const forward = turnedBy([0, 0, -1], w.head.q);
      const depth = forward.reduce((s, v, i) => s + v * (at[i] - w.head.p[i]), 0);
      const near = (world.sources.config.engine as unknown as { cameraNearM: number }).cameraNearM;
      if (!(depth > near) || !inFrame(framed(world, w.head, at)) ||
          !(up.reduce((s, v, i) => s + v * (w.head.p[i] - at[i]), 0) > 0)) return false;
    }
    return true;
  };
  const other = carried.hands[pictured.right].pose;
  const clear = !toolPoints(other).some((v) => inFrame(framed(world, w.head, v))) &&
    palm.p[1] <= other.p[1] + build.handSizeM[2] && (slot.blade?.tip[1] ?? -Infinity) > w.feet[1];
  const inReach = HAND_NAMES.every((h) => {
    const shoulder = shoulderOf(world, carried, h), at = carried.hands[h].pose.p;
    return Math.hypot(...at.map((v, k) => v - shoulder[k])) <= n.armReachM && bendOf(world, carried, h) > 0;
  });
  journalSamples.push({ tick: state.tick, start: current.startTick, held: !!grip, stationary, correct, turn,
    where: [...w.hands[hand].p], offset: [...current.offset], back: [...current.back], tilt: [...current.tilt],
    palm: insidePrint([0.060, 0.141], [-0.108, 0.005]), idol: insidePrint([0.086, 0.130], [0.027, 0.095]), clear, inReach });
}
function journalFault(rows: JournalSample[]): string | null {
  const start = rows[0]?.tick;
  if (rows.length < 2 || rows[0].turn !== 0) return 'pickup';
  const first = rows[0], { readSeconds, turnSeconds } = handsBuildOf(world).journal;
  const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => Number.isFinite(x) && x === b[i]);
  let open = 0;
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (row.tick !== start + i || row.start !== start || !row.correct || row.held !== (i < rows.length - 1)) return 'grip';
    if (!same(row.offset, first.offset) || !same(row.back, first.back) || !same(row.tilt, first.tilt)) return 'grip';
    if (!row.stationary) return 'moved';
    if (!row.clear) return 'tool';
    if (!row.inReach) return 'arm';
    if (!row.held) break;
    const u = Math.max(0, Math.min(1, (i * world.tickSeconds - readSeconds) / turnSeconds));
    const expected = 3 * u ** 2 - 2 * u ** 3;
    if (row.turn !== 1 && open > 0) return 'interrupted';
    if (!(Math.abs(row.turn - expected) < 1e-10) || row.turn < 0 || row.turn > 1 ||
        (row.turn === 1) !== (u === 1)) return 'turn';
    if (row.turn !== 1) {
      continue;
    }
    if (!(Math.hypot(...row.where.map((x, k) => x - first.where[k])) > 0.08) || !(row.where[1] - first.where[1] > 0.03)) return 'lift';
    if (!row.palm || !row.idol) return 'warning';
    open += 1;
  }
  return open >= Math.ceil(n.lookSeconds[1] / world.tickSeconds) ? null : 'early close';
}

// A separate record starting with the actual close, through the first step.
// Do not extend the grip, count a room event as motion, or skip a missing tick.
interface FromBook {
  tick: number; x: number; z: number; eyes: number; clear: boolean;
  right: number; left: number; rightBend: number; leftBend: number;
}
const fromBook: FromBook[] = [];
function movedFromBook(a: FromBook, b: FromBook): boolean {
  return a.x !== b.x || a.z !== b.z;
}
function watchFromBook(state: WorldState): void {
  const close = journalSamples[journalSamples.length - 1];
  if (!close || close.held || (fromBook.length && movedFromBook(fromBook[0], fromBook[fromBook.length - 1]))) return;
  const slot = state.slots[HANDS] as HandsSlot | undefined;
  if (!slot) return;
  const w = state.walker, { right, left } = pictured, build = handsBuildOf(world);
  const tool = slot.hands[right], free = slot.hands[left];
  const reach = (h: keyof HandsSlot['hands']): number => {
    const shoulder = shoulderOf(world, slot, h);
    return Math.hypot(...slot.hands[h].pose.p.map((v, k) => v - shoulder[k]));
  };
  const clear = !slot.journal && !w.grip[left] && free.holds === null && w.grip[right] &&
    tool.holds === build.bladeThing && slot.blade?.hand === right && slot.blade.tip[1] > w.feet[1] &&
    free.pose.p[1] <= tool.pose.p[1] + build.handSizeM[2] &&
    !toolPoints(tool.pose).some((v) => inFrame(framed(world, w.head, v)));
  fromBook.push({ tick: state.tick, x: w.feet[0], z: w.feet[2], eyes: w.head.p[1] - w.feet[1], clear,
    right: reach(right), left: reach(left), rightBend: bendOf(world, slot, right), leftBend: bendOf(world, slot, left) });
}
function departureFault(rows: FromBook[], close: number): string | null {
  if (rows.length < 2 || rows[0].tick !== close) return 'close';
  const high = world.sources.config.walk.eyeHeightM - n.breathM - n.clearWorldM;
  if (!(rows[0].eyes < high - 0.3)) return 'bend';
  let stood = false;
  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i], last = i === rows.length - 1;
    if (r.tick !== close + i || ![r.x, r.z, r.eyes].every(Number.isFinite)) return 'gap';
    if (movedFromBook(rows[0], r) !== last) return 'step';
    if (!r.clear) return 'tool';
    if (![r.right, r.left].every((d) => d > 0 && d <= n.armReachM) ||
        ![r.rightBend, r.leftBend].every((b) => Number.isFinite(b) && b > 0)) return 'arm';
    if (!last && r.eyes >= high) stood = true;
  }
  return stood && rows[rows.length - 1].eyes >= high - n.clearWorldM ? null : 'rise';
}

// Cover the approach too. Use the standing interval of the existing read
// test rather than the later pickup or the entry event for the whole room.
interface ToBook {
  tick: number; reach: boolean; clear: boolean; from: Vec3; tip: Vec3; floor: number;
}
const toBook: ToBook[] = [];
function watchApproach(state: WorldState): void {
  const w = state.walker;
  if (w.table.at !== 'sideroom.cell' || journalSamples.length) return;
  const slot = state.slots[HANDS] as HandsSlot | undefined;
  if (!slot || !slot.blade) return;
  const { left, right } = pictured;
  const reach = HAND_NAMES.every((h) => {
    const shoulder = shoulderOf(world, slot, h), at = slot.hands[h].pose.p;
    return Math.hypot(...at.map((v, k) => v - shoulder[k])) <= n.armReachM && bendOf(world, slot, h) > 0;
  });
  const clear = !w.grip[left] && !slot.journal && w.grip[right] &&
    slot.hands[left].holds === null && slot.blade.hand === right &&
    !toolPoints(slot.hands[right].pose).some((v) => inFrame(framed(world, w.head, v)));
  const { from, tip } = bladeEnds(world, slot.hands[right].pose);
  toBook.push({ tick: state.tick, reach, clear, from: [...from], tip: [...tip], floor: w.feet[1] });
}
function approachFault(rows: ToBook[], first: number, pickup: number, top: number, front: number): string | null {
  if (rows.length === 0 || first >= pickup || rows.length !== pickup - first) return 'span';
  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i];
    if (r.tick !== first + i) return 'gap';
    if (!r.reach) return 'reach';
    if (!r.clear) return 'tool';
    const ends = [r.from, r.tip];
    if (!ends.every((p) => p.every(Number.isFinite) && p[1] > r.floor)) return 'floor';
    // Require a common separating plane for the whole centre line. Endpoints
    // separately outside two different faces can still straddle the stone.
    if (!(ends.every((p) => p[1] > top) || ends.every((p) => p[2] > front) ||
          ends.every((p) => p[1] + p[2] > top + front))) return 'stone';
  }
  return null;
}

beforeAll(() => {
  const halfM = Math.hypot(gapInside[0] - gapMiddle[0], gapInside[2] - gapMiddle[2]);
  const [ux, uz] = [(gapInside[0] - gapMiddle[0]) / halfM, (gapInside[2] - gapMiddle[2]) / halfM];
  const atGap = shutRows(world).follows;
  const carried = boarding(world.sources, world.table).carried;
  run = perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
    const oldHall = was.slots[ROOTS] as RootsSlot | undefined;
    const hall = state.slots[ROOTS] as RootsSlot | undefined;
    if (oldHall && !oldHall.lit && hall?.lit) {
      // report() reads the PREVIOUS hands. Events for this step are appended after this callback.
      const held = was.slots[HANDS] as HandsSlot;
      const light = held.light;
      const a = light && shoulderOf(world, held, light.hand);
      const b = light && held.hands[light.hand].pose.p;
      const reach = a && b ? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) : Infinity;
      const bend = light ? bendOf(world, held, light.hand) : 0;
      muralChanges.push({ tick: state.tick, from: was.walker.table.at, to: state.walker.table.at, up: light?.up === true, before: oldHall, reach, bend, held, incoming: was });
    }
    if (hall?.at === 'roots.murals' && state.walker.table.at === hall.at) {
      const point = stays.stands.find((s) => s.id === 'roots.murals:light:murals')?.stop;
      const light = (state.slots[HANDS] as HandsSlot | undefined)?.light;
      const feet = state.walker.feet;
      const still = feet[0] === was.walker.feet[0] && feet[2] === was.walker.feet[2];
      if (point && still && Math.hypot(feet[0] - point[0], feet[2] - point[2]) <= n.arriveWithinM) {
        if (!hall.lit) beforeMural ??= { tick: state.tick, part: hall };
        else if (light?.up && (lantern.performer?.raised[light.hand] ?? 0) > 0.5) {
          muralReading.push({ tick: state.tick, part: hall, head: state.walker.head });
        }
      }
    }
    watchJournal(was, state);
    watchFromBook(state);
    watchApproach(state);
    back.see(was, inputs, state);
    closeBy.see(was, inputs, state);
    { const him = lantern.performer as { gaze: Vec3 | (() => Vec3) | null; raised: Record<'main' | 'other', number> } | null; const gaze = him?.gaze ?? null; stays.see(was, inputs, state, typeof gaze === 'function' ? gaze() : gaze, him === null ? 0 : Math.max(him.raised.main, him.raised.other)); }
    watch.see(was, inputs, state); view.see(was, inputs, state); touch.see(was, inputs, state); skin.see(was, inputs, state); body.see(was, inputs, state); cuts.see(was, inputs, state); ways.see(was, inputs, state); carry.see(was, inputs, state); pool.see(was, inputs, state); glance.see(was, inputs, state); comesUp.see(was, inputs, state); shownLow.see(was, inputs, state); downLow.see(was, inputs, state); climbLook.see(was, inputs, state); asideLook.see(was, inputs, state); boatLook.see(was, inputs, state); lantern.see(was, inputs, state);
    if (!rideIn.over) {
      if (rideIn.first === '') rideIn.first = was.walker.table.at;
      const under = (at: typeof state) => movingOf(world, at).flatMap((m) => m.moving.floors).find((f) => inside(f.shape, at.walker.feet[0], at.walker.feet[2]))?.shape.centre;
      const [before, after] = [under(was), under(state)];
      const movedM = before === undefined || after === undefined ? 0 : Math.hypot(after[0] - before[0], after[2] - before[2]);
      if (movedM === 0) rideIn.over = true;
      else {
        rideIn.ticks += 1;
        rideIn.movedM += movedM;
        if (inputs.move.forward !== 0 || inputs.move.right !== 0) rideIn.steps += 1;
        if (state.walker.table.at !== rideIn.first) rideIn.left = true;
      }
    }
    pictured.see(was, state);
    { const row = pictured.looks[pictured.looks.length - 1]; if (row !== undefined && row.tick === state.tick && !bentDown(row)) lowSee(state, `from the picture's place in \`${row.unit}\``, true); }
    afterCutSee(state);
    beside.see(was, inputs, state);
    lowRoofs.see(was, inputs, state);
    aheadSee(was, state);
    passSee(was, state);
    downSee(was, state);
    underLow(state, pool.under(state));
    aheadWalkSee(was, state);
    footSee(was, state);
    websSee(state);
    thingsSee(was, state);
    if (!wayOut.has(state.walker.table.at)) handsIn.push(state.tick, ...state.walker.hands.main.p, ...state.walker.hands.other.p);
    if (!wayOut.has(state.walker.table.at)) for (const stop of stopsIn) if (Math.hypot(state.walker.feet[0] - stop.at[0], state.walker.feet[2] - stop.at[2]) <= stopNear) {
      stop.byTicks += 1;
      const top = lookedUpAt(stop);
      if (top !== null && looksUpAt(state.walker.head, top)) { stop.lookTicks += 1; stop.upLast = state.tick; }
      else if (top !== null && stop.lookTicks === 0) { const first = firstSeenAt(stop); if (first !== null && inFrame(framed(world, state.walker.head, first), 1 / 2)) { stop.firstTicks += 1; const stands = was.walker.feet[0] === state.walker.feet[0] && was.walker.feet[2] === state.walker.feet[2]; if (!stands && lowStood.has(stop)) lowLeft.add(stop); if (stands && !lowLeft.has(stop)) lowStood.add(stop); lowSee(state, stopWhere(stop), stands && !lowLeft.has(stop)); } }
    }
    if (state.walker.table.at !== lookBack.lastState) { lookBack.lastState = state.walker.table.at; lookBack.ticks = 0; }
    if (lookBack.at !== null && inFrame(framed(world, state.walker.head, lookBack.at))) lookBack.ticks += 1;
    if (carried.includes(state.walker.table.at)) {
      const floor = movingOf(world, state).flatMap((m) => m.moving.floors).find((f) => inside(f.shape, state.walker.feet[0], state.walker.feet[2]));
      if (floor) {
        onBoat.ticks += 1;
        onBoat.movedM = onBoat.at === null ? Infinity : Math.hypot(floor.shape.centre[0] - onBoat.at[0], floor.shape.centre[2] - onBoat.at[1]);
        onBoat.at = [floor.shape.centre[0], floor.shape.centre[2]];
        onBoat.lastOffM = Math.hypot(state.walker.feet[0] - floor.shape.centre[0], state.walker.feet[2] - floor.shape.centre[2]);
        const steps = inputs.move.forward !== 0 || inputs.move.right !== 0;
        if (onBoat.stood && steps) onBoat.stepsAfter += 1;
        if (onBoat.lastOffM <= n.arriveWithinM && !steps) onBoat.stood = true;
      }
    }
    if (state.walker.table.at !== atGap) return;
    const [bx, bz] = [state.walker.feet[0] - gapBefore[0], state.walker.feet[2] - gapBefore[2]];
    // The side of the gap's line he comes from, as he stands when the gap is first before him.
    if (toGap.side === 0) toGap.side = bx * uz - bz * ux < 0 ? -1 : 1;
    if (!toGap.came && Math.hypot(bx, bz) <= world.sources.config.walk.bodyWidthM) {
      const [ex, ez] = [(toGap.side * uz + ux) * Math.SQRT1_2, (-toGap.side * ux + uz) * Math.SQRT1_2];
      toGap.ticks += 1;
      toGap.mostOffM = Math.max(toGap.mostOffM, Math.abs(bx * ez - bz * ex));
      if (Math.hypot(bx, bz) <= n.arriveWithinM) toGap.came = true;
    }
    const [dx, dz] = [state.walker.feet[0] - gapMiddle[0], state.walker.feet[2] - gapMiddle[2]];
    if (Math.abs(dx * ux + dz * uz) > halfM) return;
    inGap.ticks += 1;
    inGap.mostOffM = Math.max(inGap.mostOffM, Math.abs(dx * uz - dz * ux));
  }, (performer) => { lantern.performer = performer; });
  touch.end();
  body.end();
}, NO_CLOCK);

describe('the first whole take', () => {
  it('lights the uncovered murals with a raised lantern before leaving, without moving the table', () => {
    expect(muralChanges).toHaveLength(1);
    const change = muralChanges[0];
    expect([change.from, change.to, change.up]).toEqual(['roots.murals', 'roots.murals', true]);
    expect(change.reach).toBeLessThanOrEqual(n.armReachM);
    expect(change.bend).toBeGreaterThan(0);
    // Check the SAME incoming pair: the other hand keeps its own grip and hangs without a swing.
    const { held } = change;
    const blade = held.blade;
    expect(blade).not.toBeNull();
    if (!blade) throw new Error('the carried tool is missing at the murals');
    expect(blade.hand).not.toBe(held.light?.hand);
    expect(blade.swings).toBe(false);
    expect(blade.tip[1]).toBeLessThan(blade.from[1]);
    expect(blade.tip[1]).toBeGreaterThan(held.body.feet[1]);
    const shoulder = shoulderOf(world, held, blade.hand);
    const grip = held.hands[blade.hand].pose.p;
    expect(Math.hypot(...grip.map((v, k) => v - shoulder[k]))).toBeLessThanOrEqual(n.armReachM);
    expect(bendOf(world, held, blade.hand)).toBeGreaterThan(0);
    const events = run.performer.events.filter((e) => e.kind === 'table' && e.act === 'roots.murals:light:murals');
    const beats = events.filter((e) => e.kind === 'table' && e.event.kind === 'beat' && e.event.creature === 'insects' && e.event.does === -1);
    expect(beats.map((e) => e.tick)).toEqual([change.tick]);
    const light = held.light;
    if (!light?.up) throw new Error('no raised lantern at the first contact');
    const size = handsBuildOf(world).lanternBodyM;
    const radius = Math.max(size[0], size[2]) / 2;
    const panel = reachAt(world, change.incoming).find((r) =>
      r.unit === ROOTS && r.verb === 'light' && r.thing === 'murals');
    if (!panel) throw new Error('the murals were not reachable on the incoming tick');
    expect(gapTo(panel.shape, light.at[0], light.at[2])).toBeLessThanOrEqual(radius);
    expect(light.at[1] + size[1] / 2).toBeGreaterThanOrEqual(bottomOf(panel.shape));
    expect(light.at[1] - size[1] / 2).toBeLessThanOrEqual(topOf(panel.shape));
    expect(events.some((e) => e.kind === 'table' && e.event.kind === 'moved')).toBe(false);
    expect((run.performer.state.slots[ROOTS] as RootsSlot).lit).toBe(true);
  });

  it('offers the ring order only after contact, back on the reading stop with the lantern raised', () => {
    expect(muralChanges).toHaveLength(1);
    const change = muralChanges[0];
    expect(beforeMural).toBeDefined();
    expect(beforeMural!.tick).toBeLessThan(change.tick);
    expect(orderAt(beforeMural!.part, beforeMural!.tick)).toEqual([]);
    expect(change.before.at).toBe('roots.murals');
    expect(orderAt(change.before, change.tick - 1)).toEqual([]);
    // The stand-in line checked by roots/lit.test.ts, this time from the real take, not a preset.
    const expected = '1 under, 2 right wall far, 3 back right, 4 back left';
    let last = -1; let streak = 0; let longest = 0;
    for (const read of muralReading) {
      const words = orderAt(read.part, read.tick);
      if (words.length !== 1 || words[0].text !== expected || read.tick <= change.tick ||
          !wholeOrder(read.head, words[0])) continue;
      streak = read.tick === last + 1 ? streak + 1 : 1;
      longest = Math.max(longest, streak);
      last = read.tick;
    }
    expect(longest * world.tickSeconds).toBeGreaterThanOrEqual(n.lookSeconds[0]);
    // A genuine clue must precede the normal departure, thin roots and the web.
    // Do not impose the tick numbers of the old, unlit recording.
    let previous = last;
    for (const [act, to] of [['roots.murals:walk', 'roots.thin'], ['roots.thin:cut:thin roots', 'roots.webs'], ['roots.webs:cut:webs', 'roots.cutWebs']]) {
      const steps = run.played.events.filter((e) => e.kind === 'table' && e.act === act &&
        e.event.kind === 'moved' && e.event.to === to);
      expect(steps).toHaveLength(1);
      expect(steps[0].tick).toBeGreaterThan(previous);
      previous = steps[0].tick;
    }
  });

  it('rejects losing either end of the order even if its middle still passes', () => {
    expect(muralReading.length).toBeGreaterThan(0);
    const read = muralReading[Math.floor(muralReading.length / 2)];
    const words = orderAt(read.part, read.tick);
    expect(words).toHaveLength(1);
    const line = words[0];
    const p = read.head.p;
    const [x, y, z] = line.at.map((v, i) => v - p[i]);
    const deg = 180 / Math.PI;
    const yaw = deg * Math.atan2(-x, -z);
    const pitch = deg * Math.atan2(y, Math.hypot(x, z));
    const turn = deg * Math.atan(viewOf(world).halfWide) / 2;
    const scaled = wordsForEyes(line, p);
    const { right } = lineFacing(scaled.at, p);
    const half = lineLengthM(scaled.text, scaled.letterHeightM) / 2;
    const end = (sign: number) => scaled.at.map((v, k) => v + sign * half * right[k]) as Vec3;
    expect(wholeOrder({ p, q: turnOf(yaw, pitch) }, line)).toBe(true);
    for (const side of [-1, 1]) {
      const head = { p, q: turnOf(yaw + side * turn, pitch) };
      expect(inFrame(framed(world, head, line.at), 1 / 2)).toBe(true);
      // Prove the expected end actually crosses the edge, not just the shadow allowance.
      const lost = framed(world, head, end(side));
      expect(lost.ahead).toBe(true);
      expect(Math.abs(lost.y)).toBeLessThan(1);
      expect(side * lost.x).toBeGreaterThan(1);
      expect(inFrame(framed(world, head, end(-side)))).toBe(true);
      expect(wholeOrder(head, line)).toBe(false);
    }
  });

  it('keeps both warning bounds in frame for a full look after the turn and closes before walking', () => {
    const { readSeconds, turnSeconds } = handsBuildOf(world).journal;
    expect([readSeconds, turnSeconds]).toEqual([1.2, 1.4]);
    expect(journalFault(journalSamples)).toBeNull();
    const start = journalSamples[0].tick, close = journalSamples[journalSamples.length - 1].tick;
    const events = run.played.events;
    expect(events.filter((e) => e.kind === 'table' && e.act === 'sideroom.cell:read:journal' &&
      e.event.kind === 'moved' && e.event.to === 'sideroom.read').map((e) => e.tick)).toEqual([start]);
    expect(events.filter((e) => e.kind === 'table' && e.act === 'free:close:journal' &&
      e.event.kind === 'free' && e.event.cues.includes('P08')).map((e) => e.tick)).toEqual([close]);
    expect(events.filter((e) => e.kind === 'cue' && e.from === 'free:close:journal' && e.cue === 'P08').map((e) => e.tick)).toEqual([close]);
    const leave = events.find((e) => e.kind === 'table' && e.event.kind === 'moved' && e.event.from === 'sideroom.read');
    expect(leave?.tick ?? -1).toBeGreaterThan(close);
  });

  it('rejects early release in the read state, a short look, a missing tick, movement, a changed grip or a clipped warning', () => {
    const rows = journalSamples, at = rows.findIndex((r) => r.turn === 1);
    expect(at).toBeGreaterThan(0);
    const broken = (change: Partial<JournalSample>) => rows.map((r, i) => i === at ? { ...r, ...change } : r);
    const close = (i: number) => [...rows.slice(0, i), { ...rows[rows.length - 1], tick: rows[i].tick }];
    expect(journalFault(close(at - 1))).toBe('early close');
    expect(journalFault(close(at + Math.ceil(n.lookSeconds[1] / world.tickSeconds) - 1))).toBe('early close');
    expect(journalFault(rows.filter((_, i) => i !== at))).toBe('grip');
    expect(journalFault(broken({ start: rows[at].tick }))).toBe('grip');
    expect(journalFault(broken({ stationary: false }))).toBe('moved');
    expect(journalFault(broken({ clear: false }))).toBe('tool');
    expect(journalFault(broken({ palm: false }))).toBe('warning');
    expect(journalFault(broken({ idol: false }))).toBe('warning');
    expect(journalFault(broken({ inReach: false }))).toBe('arm');
    expect(journalFault(rows.map((r, i) => i === 0 ? { ...r, inReach: false } : r))).toBe('arm');
    expect(journalFault(rows.map((r, i) => i === at + 1 ? { ...r, turn: 0 } : r))).toBe('interrupted');
    const last = rows.length - 1;
    const change = (index: number, edit: Partial<JournalSample>) =>
      rows.map((r, i) => i === index ? { ...r, ...edit } : r);
    expect(journalFault(change(last, { inReach: false }))).toBe('arm');
    expect(journalFault(change(last, { clear: false }))).toBe('tool');
    expect(journalFault(change(at - 1, { turn: 1 }))).toBe('turn');
    expect(journalFault(change(at - 1, { turn: rows[at - 2].turn }))).toBe('turn');
    expect(journalFault(change(1, { turn: 0.01 }))).toBe('turn');
    expect(journalFault(change(at - 1, { turn: NaN }))).toBe('turn');
    // Mutate measured coordinates, not a pass flag. A frozen palm cannot lift
    // the warning into view by simply advancing the clock, even for a full look.
    const frozen = rows.map((r) => ({ ...r, where: rows[0].where }));
    expect(journalFault(frozen)).toBe('lift');
    expect(journalFault(broken({ where: rows[0].where }))).toBe('lift');
    const [x, y, z] = rows[0].where;
    expect(journalFault(broken({ where: [x + 0.1, y + 0.001, z] }))).toBe('lift');
    expect(journalFault(broken({ where: [x, y + 0.05, z] }))).toBe('lift');
    const { offset, back, tilt } = rows[at];
    expect(journalFault(broken({ offset: [offset[0] + 0.01, offset[1], offset[2]] }))).toBe('grip');
    expect(journalFault(broken({ back: [back[0], back[1], back[2], back[3] - 0.01] }))).toBe('grip');
    expect(journalFault(broken({ tilt: [tilt[0] + 0.01, tilt[1], tilt[2], tilt[3]] }))).toBe('grip');
    expect(journalFault(change(last, { offset: [NaN, 0, 0] }))).toBe('grip');
  });

  it('stands up after closing, keeping the tool clear and both elbows bent until his first step', () => {
    const close = journalSamples[journalSamples.length - 1].tick;
    expect(departureFault(fromBook, close)).toBeNull();
    const change = (index: number, edit: Partial<FromBook>) =>
      fromBook.map((r, i) => i === index ? { ...r, ...edit } : r);
    const end = fromBook.length - 1;
    const leave = run.played.events.find((e) => e.kind === 'table' && e.event.kind === 'moved' && e.event.from === 'sideroom.read');
    expect(fromBook[end].tick).toBeLessThanOrEqual(leave?.tick ?? -1);
    expect(departureFault(fromBook.slice(1), close)).toBe('close');
    expect(departureFault(fromBook.slice(0, end), close)).toBe('step');
    expect(departureFault(change(1, { tick: close + 2 }), close)).toBe('gap');
    expect(departureFault(change(1, { z: fromBook[0].z + 0.001 }), close)).toBe('step');
    expect(departureFault(change(end, { x: NaN }), close)).toBe('gap');
    expect(departureFault(change(end, { clear: false }), close)).toBe('tool');
    expect(departureFault(change(1, { right: n.armReachM + 0.001 }), close)).toBe('arm');
    expect(departureFault(change(end, { left: n.armReachM + 0.001 }), close)).toBe('arm');
    expect(departureFault(change(1, { rightBend: 0 }), close)).toBe('arm');
    expect(departureFault(change(end, { leftBend: 0 }), close)).toBe('arm');
    expect(departureFault(change(0, { eyes: world.sources.config.walk.eyeHeightM }), close)).toBe('bend');
    expect(departureFault(fromBook.map((r) => ({ ...r, eyes: fromBook[0].eyes })), close)).toBe('rise');
  });

  it('has both elbows bent and the tool clear from the first stationary input before taking the book', () => {
    const room = pictured.places.find((p) => p.unit === 'sideroom');
    const slab = room?.blocks.find((b) => b.name === 'Raised slab');
    if (!room || !slab || slab.turnDeg !== 0) throw new Error('missing the box at the book');
    const start = readSpan(room, pictured.reads, pictured.carried)[0].tick;
    const take = journalSamples[0].tick;
    const rows = toBook.filter((r) => r.tick >= start && r.tick < take);
    const top = slab.centre[1] + slab.size[1] / 2, front = slab.centre[2] + slab.size[2] / 2;
    const fault = (a: ToBook[]) => approachFault(a, start, take, top, front);
    expect(fault(rows)).toBeNull();
    const changed = (edit: Partial<ToBook>) => [{ ...rows[0], ...edit }, ...rows.slice(1)];
    expect(fault(rows.slice(1))).toBe('span');
    expect(fault(changed({ tick: start + 1 }))).toBe('gap');
    expect(fault(changed({ reach: false }))).toBe('reach');
    expect(fault(changed({ clear: false }))).toBe('tool');
    expect(fault(changed({ tip: [0, rows[0].floor, 0] }))).toBe('floor');
    const x = slab.centre[0];
    expect(fault(changed({ from: [x, top + 0.01, front - 0.08], tip: [x, top - 0.08, front + 0.01] }))).toBe('stone');
  });

  it('plays every act of the outline, from the first area to the end of the table', () => {
    expect(run.take.format).toBe(TAKE_FORMAT);
    expect(run.told?.why ?? null).toBeNull();
    expect(run.told?.acts).toBe(run.told?.of);
    expect(run.told?.of).toBeGreaterThan(0);
    // No act of the outline is passed over: the rope of a log is cut from the sill, and the logs that still swing are passed in one go.
    expect(run.told?.passedOver).toEqual([]);
    expect(run.told?.endedIn).toBe(world.table.last);
    expect(run.performer.state.walker.table.at).toBe(world.table.last);
  });

  it('passes the logs and everything else without a set-back, and the table refuses nothing', () => {
    expect(run.performer.setBacks).toBe(0);
    expect(run.performer.events.filter((e) => e.kind === 'setBack')).toEqual([]);
    expect(run.performer.events.filter((e) => e.kind === 'refused')).toEqual([]);
  });

  it('is the same take, byte for byte, for the same seed', () => {
    const again = perform(world, n.wholeTake);
    expect(JSON.stringify(again.take)).toBe(JSON.stringify(run.take));
    expect(JSON.stringify(again.list)).toBe(JSON.stringify(run.list));
  }, NO_CLOCK);

  it('has its length read from its inputs, and says whether it is short of walk.minPlayMinutes', () => {
    const minutes = run.performer.seconds / 60;
    const least = Number(world.sources.config.walk.minPlayMinutes);
    expect(run.performer.seconds).toBeCloseTo(run.performer.inputs.length * world.tickSeconds, 6);
    expect(watch.measures.ticks).toBe(run.performer.inputs.length);
    expect(minutes).toBeGreaterThan(0);
    console.info(`the whole take: ${run.performer.inputs.length} ticks, ${minutes.toFixed(2)} min; walk.minPlayMinutes is ${least}: ${minutes >= least ? 'not short' : 'SHORT'}.`);
  });

  it('ends on an even count of ticks: where the play would end on an odd one, he holds still one tick more', () => {
    expect(run.performer.inputs.length % 2).toBe(0);
  });

  it('holds the stops the layout gives the walker on the way in: by his own count he holds each as long as the layout says, and none of the layout\'s is left out', () => {
    const held = run.told?.stops ?? [];
    for (const stop of held) console.log(`a stop of the way at [${stop.at.join(', ')}]: ${stop.seconds} s in the layout, ${stop.heldSeconds.toFixed(1)} s held.`);
    expect(stopsIn.length).toBeGreaterThan(0);
    expect(held.map((stop) => [stop.at, stop.seconds])).toEqual(stopsIn.map((stop) => [stop.at, stop.seconds]));
    expect(held.filter((stop) => stop.heldSeconds < stop.seconds)).toEqual([]);
  });

  it('stays by each stop of the way in as long as the layout says: his feet stand by its point, as the states of the take have them, for no less than its seconds (the stops of the area where the spider is fought are held by the fight, wherever it takes him, and are not counted here)', () => {
    const fought = (world.sources.config.creatures[SPIDER] as { area?: string }).area;
    const dt = run.performer.dt;
    const short = stopsIn.filter((stop) => stop.area !== fought && stop.byTicks * dt < stop.seconds);
    expect(stopsIn.some((stop) => stop.area !== fought)).toBe(true);
    expect(short.map((stop) => `[${stop.at.join(', ')}]: ${(stop.byTicks * dt).toFixed(1)} s of ${stop.seconds} s`)).toEqual([]);
  });

  it('looks first at what the picture of the place frames, then up at what the words of a stop name (the lead\'s note n2610, point 1): where the words name the kind of the solid that stands highest in the stop\'s own area (the heart\'s tree), he first has in the middle half of his view where the area\'s picture looks at it (the foot of the tree and the idol), for no less than a longest look (performer.build.lookSeconds); then his head is turned up to its top, as far as a head tilts, for no less than the stop\'s seconds, while his feet stand by its point', () => {
    const named = stopsIn.flatMap((stop) => { const top = lookedUpAt(stop); return top === null ? [] : [{ ...stop, top, first: firstSeenAt(stop) }]; });
    const dt = run.performer.dt;
    for (const stop of named) console.log(`the stop of the way at [${stop.at.join(', ')}] (${stop.seconds} s): first [${(stop.first ?? []).map((v) => v.toFixed(2)).join(', ')}] is in the middle of his view for ${(stop.firstTicks * dt).toFixed(1)} s; then his head is up at [${stop.top.map((v) => v.toFixed(2)).join(', ')}] for ${(stop.lookTicks * dt).toFixed(1)} s of the ${(stop.byTicks * dt).toFixed(1)} s he is by it.`);
    expect(named.length).toBeGreaterThan(0);
    expect(named.filter((stop) => stop.first !== null).length).toBeGreaterThan(0);
    expect(firstSightFaults(named, dt)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer whose head goes up at once, with no tick of the first sight before it, is named at the stop; and one whose head is up for less than the stop\'s seconds is named', () => {
    const named = stopsIn.flatMap((stop) => { const top = lookedUpAt(stop); return top === null ? [] : [{ ...stop, top, first: firstSeenAt(stop) }]; });
    const dt = run.performer.dt;
    const atOnce = firstSightFaults(named.map((stop) => ({ ...stop, firstTicks: 0 })), dt);
    const short = firstSightFaults(named.map((stop) => ({ ...stop, lookTicks: Math.round(stop.seconds / dt) - 1 })), dt);
    console.info(`the whole take, broken: ${[...atOnce, ...short].join('; ')}`);
    expect(atOnce.some((line) => line.includes('before his head goes up: not'))).toBe(true);
    expect(short.some((line) => line.includes('his head is up at the top for'))).toBe(true);
  });

  it('keeps the lantern at rest from the doorway until his look up is done, where the first look is the picture\'s (the lead\'s note n2650, point 3): at such a stop no tick of its area, up to the last tick his head is up at the stop, has the hand that holds the lantern raised', () => {
    const named = stopsIn.flatMap((stop) => { const top = lookedUpAt(stop); return top === null ? [] : [{ ...stop, top, first: firstSeenAt(stop) }]; });
    for (const stop of named) console.log(`the stop of the way at [${stop.at.join(', ')}] in \`${stop.unit}\`: his look up is done at tick ${stop.upLast}; the lantern is in a hand at ${lantern.rows.filter((row) => row.unit === stop.unit && row.tick <= stop.upLast).length} ticks of the area before that, raised at ${lantern.rows.filter((row) => row.unit === stop.unit && row.tick <= stop.upLast && row.share > 0).length}`);
    expect(named.filter((stop) => stop.first !== null).length).toBeGreaterThan(0);
    expect(restFaults(named, lantern.rows)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who has the lantern up at one tick before his look up is done is named at the stop', () => {
    const named = stopsIn.flatMap((stop) => { const top = lookedUpAt(stop); return top === null ? [] : [{ ...stop, top, first: firstSeenAt(stop) }]; });
    const stop = named.find((one) => one.first !== null);
    expect(stop).toBeDefined();
    if (stop === undefined) return;
    const broken = restFaults(named, [...lantern.rows.map((row) => ({ tick: row.tick, unit: row.unit, share: row.share })), { tick: stop.upLast - 1, unit: stop.unit, share: 1 }]);
    console.info(`the whole take, broken: ${broken.join('; ')}`);
    expect(broken.some((line) => line.includes('before his look up is done'))).toBe(true);
  });

  it('looks from where the picture of the place was taken before he steps in (the lead\'s note n2650, point 2): by the point of the way from which the picture of an area was taken (the top of the side room\'s steps) he stands, in the state he came into the area in, with every thing of the note (the slab, the journal, the skeleton, the bedroll, the lying lantern) in his frame at once for no less than a longest look (performer.build.lookSeconds), his eyes inside no solid of the place', () => {
    const dt = run.performer.dt;
    for (const place of pictured.places) {
      const rows = pictured.looks.filter((row) => row.unit === place.unit);
      console.log(`the look from the picture's place in \`${place.unit}\`, the point [${place.at.join(', ')}]: he stands by it at ${rows.length} ticks from tick ${rows[0]?.tick ?? -1}; his eyes ${rows.length > 0 ? (rows[Math.floor(rows.length / 2)].eye[1] - rows[Math.floor(rows.length / 2)].feetY).toFixed(2) : '?'} m over his feet, inside a solid at ${rows.filter((row) => insideOf(place, row.eye) !== null).length} ticks; every thing in his frame at ${rows.filter((row) => row.seen.every((seen) => seen)).length} ticks (${(rows.filter((row) => row.seen.every((seen) => seen)).length * dt).toFixed(1)} s); ${place.things.map((thing, k) => `${thing.name}: ${rows.filter((row) => row.seen[k]).length}`).join('; ')}`);
    }
    expect(pictured.places.length).toBeGreaterThan(0);
    expect(picturedFaults(pictured.places, pictured.looks, dt)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who walks in without the look is named at the point, one who never has one of the things in his frame is named with that thing, and one who stands there at his full height (walk.eyeHeightM) is named with the solid his eyes stand in', () => {
    const dt = run.performer.dt;
    const none = picturedFaults(pictured.places, [], dt);
    const lacking = picturedFaults(pictured.places, pictured.looks.map((row) => ({ ...row, seen: row.seen.map((seen, k) => (k === 0 ? false : seen)) })), dt);
    const tall = picturedFaults(pictured.places, pictured.looks.map((row) => ({ ...row, eye: [row.eye[0], row.feetY + world.sources.config.walk.eyeHeightM, row.eye[2]] as Vec3 })), dt);
    console.info(`the whole take, broken: ${[...none, ...lacking, ...tall].join('; ')}`);
    expect(tall.some((line) => line.includes('his eyes stand inside the solid'))).toBe(true);
    expect(none.some((line) => line.includes('for 0.0 s'))).toBe(true);
    expect(lacking.some((line) => line.includes('not in his frame that long') && line.includes(pictured.places[0].things[0].name))).toBe(true);
  });

  it('lowers his head under a roof that stands lower than it, on his way in and on his way out: at every tick his head stands under a roof of an area with a picture\'s place (the roofed passage to the side room, 1.5 m over its landing), walking or standing, his eyes stand inside no solid of the area', () => {
    for (const place of pictured.places) {
      const rows = pictured.under.filter((row) => row.unit === place.unit);
      const least = rows.reduce((low, row) => Math.min(low, row.eye[1] - row.feetY), Infinity);
      console.log(`the roofs of \`${place.unit}\`: his head stands under one at ${rows.length} ticks, from tick ${rows[0]?.tick ?? -1} to tick ${rows[rows.length - 1]?.tick ?? -1}; his eyes ${Number.isFinite(least) ? least.toFixed(2) : '?'} m over his feet at the least, inside a solid at ${rows.filter((row) => insideOf(place, row.eye) !== null).length} of them`);
    }
    expect(pictured.under.length).toBeGreaterThan(0);
    expect(roofFaults(pictured.places, pictured.under)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who goes under those roofs at his full height (walk.eyeHeightM) is named with the solid his eyes stand in', () => {
    const tall = roofFaults(pictured.places, pictured.under.map((row) => ({ ...row, eye: [row.eye[0], row.feetY + world.sources.config.walk.eyeHeightM, row.eye[2]] as Vec3 })));
    console.info(`the whole take, broken: ${tall.join('; ')}`);
    expect(tall.some((line) => line.includes('his eyes stand inside the solid') && pictured.places.some((place) => place.blocks.some((block) => line.includes(`"${block.name}"`))))).toBe(true);
  });

  it('rests his hands and what they carry low at every look that stands for an approved picture\'s view (the lead\'s note n3030 of Dec 5, 2026, 11:45 AM MT, point 3): at the ticks he stands where a picture was taken from, before his head is bent down as far as it goes, and at the ticks his feet stand at a stop with what the picture of the place frames in the middle of his view, no hand and no point of what the right one carries stands in his frame above the lowest tenth of its height at more than a tenth of them (the hand comes down as he comes to stand)', () => {
    for (const where of [...new Set(lowLooks.map((row) => row.where))]) {
      const its = lowLooks.filter((row) => row.where === where && row.still);
      if (its.length === 0) continue;
      const top = its.reduce((most, row) => Math.max(most, ...[...handEnds(row.left), ...handEnds(row.right), ...(row.holds ? toolPoints(row.right) : [])].map((at) => framed(world, row.head, at)).filter((f) => inFrame(f)).map((f) => f.y)), -Infinity);
      console.log(`the look that stands for the picture's view ${where}: ${its.length} ticks (${its[0].tick} to ${its[its.length - 1].tick}), the right hand ${its.some((row) => row.holds) ? 'holds a thing' : 'holds nothing'}; the highest point of a hand or of what it carries in his frame stands at y ${Number.isFinite(top) ? top.toFixed(2) : 'none in the frame'} (-1 is the lower edge, -0.8 the top of its lowest tenth)`);
    }
    expect(new Set(lowLooks.filter((row) => row.still).map((row) => row.where)).size).toBeGreaterThan(1);
    expect(lowLooks.some((row) => row.still && row.holds)).toBe(true);
    expect(lowFaults(lowLooks)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer whose right hand stands at the height it has without the lowering (performer.build.readCarryLowerM more) at the look from a picture\'s place is named, one who holds the tool before his eyes at a stop\'s look as he held it on his walk up to it (at the tick of that walk at which it stood highest in his frame) is named, and a take without such a look is named', () => {
    const up = n.readCarryLowerM;
    const raised = lowFaults(lowLooks.map((row) => ({ ...row, right: { p: [row.right.p[0], row.right.p[1] + up, row.right.p[2]] as Vec3, q: row.right.q } })));
    // As on his walk up: the right hand where it stood before his eyes, in his head's own frame, and turned as it was, at the tick of that walk at which what it carries stood highest in his frame.
    const topOf = (row: (typeof lowLooks)[number]): number => Math.max(-Infinity, ...toolPoints(row.right).map((at) => framed(world, row.head, at)).filter((f) => inFrame(f)).map((f) => f.y));
    type Q = Pose['q'];
    const mul = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
    const walked = lowFaults(lowLooks.map((row) => {
      const before = lowLooks.filter((one) => one.where === row.where && !one.still && one.tick < row.tick).reduce<(typeof lowLooks)[number] | undefined>((best, one) => (best === undefined || topOf(one) > topOf(best) ? one : best), undefined);
      if (before === undefined || !row.still) return row;
      const back: Q = [-before.head.q[0], -before.head.q[1], -before.head.q[2], before.head.q[3]];
      const own = turnedBy([before.right.p[0] - before.head.p[0], before.right.p[1] - before.head.p[1], before.right.p[2] - before.head.p[2]], back);
      const out = turnedBy(own, row.head.q);
      return { ...row, right: { p: [row.head.p[0] + out[0], row.head.p[1] + out[1], row.head.p[2] + out[2]] as Vec3, q: mul(row.head.q, mul(back, before.right.q)) } };
    }));
    console.info(`the whole take, broken: ${raised.join('; ')}; ${walked.join('; ')}`);
    expect(raised.some((line) => line.includes('it does not rest low') && line.includes('from the picture\'s place'))).toBe(true);
    expect(walked.some((line) => line.includes('it does not rest low') && line.includes('at the stop ['))).toBe(true);
    // And under the water: as he held it as he waded up to the kerb (the lead's note n3040, point 3).
    expect(walked.some((line) => line.includes('it does not rest low') && line.includes(UNDER_WHERE))).toBe(true);
    expect(lowFaults([])).toEqual(['no look of the take stands for a picture\'s view']);
  });

  it('makes the picture\'s look at a stop from where his eyes pass the height the picture\'s camera stood at, on his climb to it (the lead\'s note n3030, point 4): at the ticks of that look his eyes stand less than half as far from the camera\'s height as they stand at the stop itself', () => {
    for (const stop of stopsIn.filter((one) => firstSeenAt(one) !== null)) {
      const its = lowLooks.filter((row) => row.where === stopWhere(stop) && row.still);
      const camera = (world.sources.layout.areas.find((a) => a.unit === stop.unit) as unknown as { cameras?: { p?: number[] }[] } | undefined)?.cameras?.[0]?.p ?? [];
      const mid = its[Math.floor(its.length / 2)];
      console.log(`the picture's look ${stopWhere(stop)}: ${its.length} ticks (${its[0]?.tick} to ${its[its.length - 1]?.tick}); his eyes at [${mid?.head.p.map((v) => v.toFixed(2)).join(', ')}], the picture's camera at [${camera.join(', ')}]: ${mid === undefined ? 'no look' : `${Math.hypot(mid.head.p[0] - camera[0], mid.head.p[1] - camera[1], mid.head.p[2] - camera[2]).toFixed(2)} m apart, ${(mid.head.p[1] - camera[1]).toFixed(2)} m in height`}; at the stop itself his eyes would stand at ${(stop.at[1] + world.sources.config.walk.eyeHeightM).toFixed(2)} m`);
    }
    expect(stopsIn.some((one) => firstSeenAt(one) !== null)).toBe(true);
    expect(eyeFaults(stopsIn, lowLooks)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who makes that look standing at the stop, his eyes at their standing height over it, is named, and one who makes no standing look is named', () => {
    const eyeM = world.sources.config.walk.eyeHeightM;
    const atStop = eyeFaults(stopsIn, lowLooks.map((row) => { const stop = stopsIn.find((one) => stopWhere(one) === row.where); return stop === undefined ? row : { ...row, head: { p: [stop.at[0], stop.at[1] + eyeM, stop.at[2]] as Vec3, q: row.head.q } }; }));
    const none = eyeFaults(stopsIn, lowLooks.map((row) => ({ ...row, still: false })));
    console.info(`the whole take, broken: ${atStop.join('; ')}; ${none.join('; ')}`);
    expect(atStop.some((line) => line.includes('though his way climbs past that height'))).toBe(true);
    expect(none.some((line) => line.includes('he makes no standing look at what the picture of the place frames'))).toBe(true);
  });

  it('makes no stay with the tool in his hand after a cut for which he set down the thing both of his hands carry (the lead\'s note n3030, point 1): the tool is out of his hands within performer.build.breathSeconds of the cut\'s end; then, his feet still and both hands empty, the way he opened stands in the middle half of his frame for a longest look at the least; and once both hands hold the thing again his feet are a step away within a breath', () => {
    const dt = run.performer.dt;
    for (const one of carry.downs.filter((d) => d.to >= 0)) {
      const m = afterCutOf(one, carry.states, afterCut, dt);
      console.log(`the whole take: \`${one.thing}\` on the ground from tick ${one.from}; the cut ends at tick ${m.cut}; no hand holds a thing from tick ${m.away} (${m.toolSeconds.toFixed(2)} s after it); the way he opened in the middle of his frame, feet still and hands empty, for ${m.lookSeconds.toFixed(2)} s; both hands hold it again at tick ${one.to} (${((one.to - m.cut) * dt).toFixed(2)} s after the cut's end); his feet a step away at tick ${m.leaves} (${m.leaveSeconds.toFixed(2)} s after that)`);
    }
    expect(carry.downs.filter((d) => d.to >= 0).length).toBeGreaterThan(0);
    expect(afterCutFaults(carry.downs, carry.states, afterCut, dt)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who keeps the tool in his hand until he takes the thing up is named for his stay and for the look he lacks, and one whose feet stand where he took it up is named for standing still with it', () => {
    const dt = run.performer.dt;
    const spans = carry.downs.filter((d) => d.to >= 0);
    const inSpan = (tick: number): boolean => spans.some((d) => tick >= d.from && tick < d.to);
    const armed = afterCutFaults(carry.downs, carry.states, afterCut.map((row) => (inSpan(row.tick) ? { ...row, held: true } : row)), dt);
    const rooted = afterCutFaults(carry.downs, carry.states, afterCut.map((row) => { const d = spans.find((one) => row.tick > one.to && afterCut.some((r) => r.tick === one.to) && (row.tick - one.to) * dt <= n.breathSeconds + n.lookSeconds[1]); const at = d === undefined ? undefined : afterCut.find((r) => r.tick === d.to); return at === undefined ? row : { ...row, feet: at.feet }; }), dt);
    console.info(`the whole take, broken: ${armed.join('; ')}; ${rooted.join('; ')}`);
    expect(armed.some((line) => line.includes('so he stays with the tool in his hand'))).toBe(true);
    expect(armed.some((line) => line.includes('under a longest look'))).toBe(true);
    expect(rooted.some((line) => line.includes('he stands still holding it'))).toBe(true);
  });

  it('steps back from the door his way goes on through before the breath at the way he opened, so that he sees it whole (quality first, the lead\'s note n3040, point 3): after the tool is out of his hands and before he takes the thing up, his feet still and both hands empty, the door\'s whole opening, its width and its height, stands in his frame for a longest look at the least', () => {
    const dt = run.performer.dt;
    for (const one of carry.downs.filter((d) => d.to >= 0)) {
      const unit = (carry.states.filter((state) => state.tick <= one.from).pop()?.at ?? '').split('.')[0];
      const door = doorOnOf(unit);
      if (door === null) { console.log(`the whole take: \`${one.thing}\` lay down in \`${unit}\` at tick ${one.from}: no door of the layout leads on from there, no step back`); continue; }
      const look = doorLook(one, door, carry.states, afterCut, dt);
      console.log(`the whole take: \`${one.thing}\` lay down in \`${unit}\` at tick ${one.from}: the whole opening of the door at [${door.at.join(', ')}] in his frame, feet still and hands empty, for ${(look.ticks * dt).toFixed(2)} s before he takes it up at tick ${one.to}; his eyes ${look.farM.toFixed(2)} m from the door's middle over the ground`);
    }
    expect(doorFaults(carry.downs, carry.states, afterCut, dt)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who breathes where he cut, his eyes over the last stop before the door, is named: too near to see it whole; one who holds a thing in a hand all the while it lies is named: he does not step back with empty hands; and a take in which nothing lay down before a door is named', () => {
    const dt = run.performer.dt;
    const near = doorFaults(carry.downs, carry.states, afterCut.map((row) => { const unit = (carry.states.filter((state) => state.tick <= row.tick).pop()?.at ?? '').split('.')[0]; const door = doorOnOf(unit); return door === null ? row : { ...row, head: { p: door.stop, q: row.head.q } }; }), dt);
    const none = doorFaults([], carry.states, afterCut, dt);
    const armed = doorFaults(carry.downs, carry.states, afterCut.map((row) => ({ ...row, held: true })), dt);
    console.info(`the whole take, broken: ${near.join('; ')}; ${armed.join('; ')}; ${none.join('; ')}`);
    expect(armed.some((line) => line.includes('he does not step back with empty hands'))).toBe(true);
    expect(near.some((line) => line.includes('so he breathes too near the door to see it whole'))).toBe(true);
    expect(none).toEqual(['no thing of two hands lay down in a unit whose way goes on through a door']);
  });

  it('looks where the picture of the next place looks before he bends for what lies at the stop that picture was taken beside (the lead\'s note n3040: "a look up the flight before he bends for the disc"): his feet still, what that picture looks at stands in the middle half of his frame for a longest look before he takes a thing up there; not while one thing lies in both hands, nor through a solid', () => {
    aheadStops.forEach((one, at) => {
      const its = aheadRows.filter((row) => row.at === at);
      const looks = its.filter((row) => row.middle && (one.own || row.taken === its[0]?.taken));
      const mid = looks[Math.floor(looks.length / 2)];
      console.log(`the whole take: ${stopWhere(one.stop)}, beside which the picture of \`${one.next}\` was taken (camera [${one.from.join(', ')}], looking at [${one.to.join(', ')}]): ${its.length === 0 ? 'he never stands there' : its[0].both ? 'one thing lies in both of his hands as he comes to it: no look' : its[0].shut ? 'a solid stands before what the picture looks at as he comes to it: no look' : `what the picture looks at in the middle half of his frame, feet still, for ${(looks.length * world.tickSeconds).toFixed(2)} s (ticks ${looks[0]?.tick} to ${looks[looks.length - 1]?.tick}) before he takes a thing up; his eyes at [${mid?.head.p.map((v) => v.toFixed(2)).join(', ')}], ${mid === undefined ? '?' : Math.hypot(mid.head.p[0] - one.from[0], mid.head.p[1] - one.from[1], mid.head.p[2] - one.from[2]).toFixed(2)} m from the picture's camera`}`);
    });
    expect(aheadStops.length).toBeGreaterThan(0);
    expect(aheadFaults(aheadStops, aheadRows)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who never has what the next picture looks at in the middle of his frame is named, one who has it there only after he took the thing up is named, and one who comes to every such stop with both hands full is named', () => {
    const blind = aheadFaults(aheadStops, aheadRows.map((row) => ({ ...row, middle: false })));
    const late = aheadFaults(aheadStops, aheadRows.map((row) => { const first = aheadRows.find((one) => one.at === row.at); return row === first ? { ...row, middle: false } : { ...row, taken: row.taken + 1 }; }));
    const full = aheadFaults(aheadStops, aheadRows.map((row) => ({ ...row, both: true })));
    console.info(`the whole take, broken: ${blind.join('; ')}; ${late.join('; ')}; ${full.join('; ')}`);
    expect(blind.some((line) => line.includes('so he bends for it without a look ahead'))).toBe(true);
    expect(late.some((line) => line.includes('so he bends for it without a look ahead'))).toBe(true);
    expect(full).toEqual(['he comes to no stop beside which the picture of the next place was taken with a hand free and the view open']);
    // And the stop beside which an area's own picture was taken looking up: a performer who never comes to stand on
    // it is named, and one who stands on it with his eyes elsewhere is named.
    const owns = aheadStops.flatMap((one, at) => (one.own ? [at] : []));
    expect(owns.length).toBeGreaterThan(0);
    const away = aheadFaults(aheadStops, aheadRows.filter((row) => !owns.includes(row.at)));
    const down = aheadFaults(aheadStops, aheadRows.map((row) => (owns.includes(row.at) ? { ...row, middle: false } : row)));
    console.info(`the whole take, broken: ${away.join('; ')}; ${down.join('; ')}`);
    expect(away.filter((line) => line.includes('he never comes to stand on the stop')).length).toBe(owns.length);
    expect(down.filter((line) => line.includes('was taken looking up, where that picture\'s line of sight ends stands in the middle half of his frame at 0 of the ticks')).length).toBe(owns.length);
  });

  it('looks as the picture of the next place looks from the last stop before it, where that picture was taken over a place his eyes do not come up to (quality first, the lead\'s notes n3040, point 3, and n3045, point 1): where the camera of the next area\'s picture stands in that area, higher than his standing eyes are on its way, and the last stop of this area stands behind it on its line of sight with his eyes nearer its height, he stands at that stop with the camera\'s line of sight, laid through his eyes, in the middle half of his frame for a longest look on end (performer.build.lookSeconds)', () => {
    const lates = aheadStops.flatMap((one, at) => (one.late ? [{ one, at }] : []));
    for (const { one, at } of lates) {
      const its = aheadRows.filter((row) => row.at === at);
      const seen = its.filter((row) => row.middle);
      const last = seen[seen.length - 1];
      console.log(`the whole take: ${stopWhere(one.stop)}, the last stop before \`${one.next}\`, whose picture was taken at [${one.from.join(', ')}], ${(one.from[1] - one.stop.at[1] - world.sources.config.walk.eyeHeightM).toFixed(2)} m over his standing eyes here: his feet stand there at ${its.length} ticks from tick ${its[0]?.tick ?? -1}; the camera's line of sight through his eyes, at [${one.to.map((v) => Number(v.toFixed(2))).join(', ')}], in the middle half of his frame at ${seen.length} of them, the last at tick ${last?.tick ?? -1}, his eyes there at [${last?.head.p.map((v) => v.toFixed(2)).join(', ') ?? '?'}]`);
    }
    expect(lates.length).toBeGreaterThan(0);
    expect(aheadFaults(aheadStops, aheadRows).filter((line) => line.includes('whose picture was taken over a place his eyes do not come up to'))).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who climbs down without that look is named, one whose eyes come to that line only in passing, for half a longest look on end, is named, and one who never stands at the stop is named', () => {
    const lates = aheadStops.flatMap((one, at) => (one.late ? [at] : []));
    const blind = aheadFaults(aheadStops, aheadRows.map((row) => (lates.includes(row.at) ? { ...row, middle: false } : row)));
    const half = Math.floor(Math.round(n.lookSeconds[1] / world.tickSeconds) / 2);
    const passing = aheadFaults(aheadStops, aheadRows.map((row) => (lates.includes(row.at) && row.tick % half === 0 ? { ...row, middle: false } : row)));
    const away = aheadFaults(aheadStops, aheadRows.filter((row) => !lates.includes(row.at)));
    console.info(`the whole take, broken: ${blind.join('; ')}; ${passing.join('; ')}; ${away.join('; ')}`);
    expect(blind.filter((line) => line.includes('for 0 ticks on end at the most')).length).toBe(lates.length);
    expect(passing.filter((line) => line.includes('whose picture was taken over a place his eyes do not come up to') && line.includes('ticks on end at the most')).length).toBe(lates.length);
    expect(away.filter((line) => line.includes('he never stands there')).length).toBe(lates.length);
  });

  it('stops where his way passes the place the picture of the area was taken from, and looks as that picture looks (quality first, the lead\'s notes n3040, point 3, and n3045, point 1): where the camera of an area\'s picture stands in the area itself, looks down, has no point of the way at it, and the way passes within a step of it (walk.stepLengthM) no higher than his standing eyes, he stands on that place of the way with what the picture looks at from there in the middle half of his frame for no less than a longest look (performer.build.lookSeconds), his eyes nearer the height the camera stood at than half of what they are at his full height', () => {
    const dt = run.performer.dt;
    passPlaces.forEach((one, at) => {
      const [rows, its] = [passRows.filter((row) => row.at === at), passRows.filter((row) => row.at === at && row.middle)];
      console.log(`the look ${passWhere(one)}: his feet stand there at ${rows.length} ticks from tick ${rows[0]?.tick ?? -1}; what the picture looks at from there, [${one.to.map((v) => Number(v.toFixed(2))).join(', ')}], in the middle half of his frame at ${its.length} of them (${(its.length * dt).toFixed(1)} s, ticks ${its[0]?.tick ?? -1} to ${its[its.length - 1]?.tick ?? -1}); his eyes ${its.length > 0 ? (its[Math.floor(its.length / 2)].eyeY - its[Math.floor(its.length / 2)].feetY).toFixed(2) : '?'} m over his feet, the camera ${(one.camY - one.foot[1]).toFixed(2)} m over the place`);
    });
    expect(passPlaces.length).toBeGreaterThan(0);
    expect(passLookFaults(passPlaces, passRows, dt)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who walks past the place without standing on it is named, one who stands there with his eyes elsewhere is named, and one who stands there at his full height (walk.eyeHeightM) is named for his eyes', () => {
    const dt = run.performer.dt;
    const past = passLookFaults(passPlaces, [], dt);
    const away = passLookFaults(passPlaces, passRows.map((row) => ({ ...row, middle: false })), dt);
    const tall = passLookFaults(passPlaces, passRows.map((row) => ({ ...row, eyeY: row.feetY + world.sources.config.walk.eyeHeightM })), dt);
    console.info(`the whole take, broken: ${[...past, ...away, ...tall].join('; ')}`);
    expect(past.some((line) => line.includes('for 0.0 s'))).toBe(true);
    expect(away.some((line) => line.includes('for 0.0 s'))).toBe(true);
    expect(tall.some((line) => line.includes('not less than half of what they stand from it at his full height'))).toBe(true);
  });

  it('stops where his way comes down past the height the picture of the area was taken at, and looks as that picture looks (quality first, the lead\'s notes n3040, point 3, and n3045, point 1): where the camera of an area\'s picture stands in the area itself, looks down and stands higher than his eyes are where he walks there, and his way comes down past its height behind it on its line, he stands there with the way the picture looks in the middle half of his frame for a longest look on end, his eyes less than half as far from the camera\'s height as where he walks on, his hands low (`lowFaults`)', () => {
    const dt = run.performer.dt;
    downPlaces.forEach((one, at) => {
      const [rows, its] = [downRows.filter((row) => row.at === at), downRows.filter((row) => row.at === at && row.middle)];
      const gap = its.reduce((far, row) => Math.max(far, Math.abs(row.eyeY - one.camY)), 0);
      console.log(`the look ${downWhere(one)}: his feet stand within a step of it at ${rows.length} ticks from tick ${rows[0]?.tick ?? -1}; the way the picture looks, [${one.line.map((v) => Number(v.toFixed(2))).join(', ')}], in the middle half of his frame at ${its.length} of them (${(its.length * dt).toFixed(1)} s, ticks ${its[0]?.tick ?? -1} to ${its[its.length - 1]?.tick ?? -1}); his eyes then ${gap.toFixed(3)} m from the camera's height at the most (${one.under.toFixed(2)} m under it where he walks on).`);
    });
    expect(downPlaces.length).toBeGreaterThan(0);
    expect(downLookFaults(downPlaces, downRows, dt)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who comes down past the place without standing is named, one who stands there with his eyes elsewhere is named, and one whose eyes stand as far under the camera as where he walks on is named for his eyes', () => {
    const dt = run.performer.dt;
    const past = downLookFaults(downPlaces, [], dt);
    const away = downLookFaults(downPlaces, downRows.map((row) => ({ ...row, middle: false })), dt);
    const low = downLookFaults(downPlaces, downRows.map((row) => ({ ...row, eyeY: downPlaces[row.at].camY - downPlaces[row.at].under })), dt);
    console.info(`the whole take, broken: ${[...past, ...away, ...low].join('; ')}`);
    expect(past.some((line) => line.includes('for 0.0 s on end'))).toBe(true);
    expect(away.some((line) => line.includes('for 0.0 s on end'))).toBe(true);
    expect(low.some((line) => line.includes('not less than half of what his standing eyes stand under it'))).toBe(true);
  });

  it('makes the look he owes to the picture of the next place walking, as he passes where it was taken, where he came to its stop with one thing in both hands (quality first, the lead\'s notes n3040, point 3, and n3044: the worst place of his own area beside its approved picture; n3030, point 1: nobody stands still holding a heavy stone): the picture\'s line of sight in the middle tenth of his frame for a shortest look beside the way on end, his feet going', () => {
    aheadStops.forEach((one, at) => {
      const all = aheadWalkRows.filter((row) => row.at === at);
      const its = all.filter((row) => !row.shut);
      const looks = its.filter((row) => row.middle);
      if (all.length > its.length) console.log(`the whole take: the place the picture of \`${one.next}\` was taken from: at ${all.length - its.length} of the ${all.length} ticks he walks by it with one thing in both hands a solid stands between his eyes and what that picture looks at; those ask no look of him.`);
      console.log(`the whole take: the place the picture of \`${one.next}\` was taken from (camera [${one.from.join(', ')}], looking at [${one.to.join(', ')}]): ${its.length === 0 ? 'he never walks past it with one thing in both hands and nothing solid before what it looks at' : `he walks past it with \`${its[0].thing}\` in both hands at ${its.length} ticks (${its[0].tick} to ${its[its.length - 1].tick}); the picture's line of sight stands in the middle tenth of his frame at ${looks.length} of them${looks.length > 0 ? ` (ticks ${looks[0].tick} to ${looks[looks.length - 1].tick}, his feet from z ${looks[0].z.toFixed(2)} to z ${looks[looks.length - 1].z.toFixed(2)}, his head between ${Math.min(...looks.map((row) => row.pitchDeg)).toFixed(1)} and ${Math.max(...looks.map((row) => row.pitchDeg)).toFixed(1)} degrees)` : ''}`}.`);
    });
    expect(aheadWalkFaults(aheadStops, aheadRows, aheadWalkRows)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who walks past the place with his eyes elsewhere is named, and one who never walks past such a place with both hands full is named', () => {
    const blind = aheadWalkFaults(aheadStops, aheadRows, aheadWalkRows.map((row) => ({ ...row, middle: false })));
    const none = aheadWalkFaults(aheadStops, aheadRows, []);
    console.info(`the whole take, broken: ${blind.join('; ')}; ${none.join('; ')}`);
    expect(blind.some((line) => line.includes('so he passes it without the look he owes'))).toBe(true);
    expect(none).toEqual(['he walks past no place the picture of a next place was taken from with one thing in both hands after a stop he came to so']);
  });

  it('keeps the hand at his left out of the look from where the picture of the place was taken, where it holds nothing (the gap named beside S11, the lead\'s note n2810, point 1): at the ticks he stands by that point, before his head is bent down as far as it goes, the hand, its middle and the ends of its fingers, is in his frame at no more than a tenth of them', () => {
    for (const place of pictured.places) {
      const rows = pictured.looks.filter((row) => row.unit === place.unit && row.leftEmpty && !bentDown(row));
      const bent = pictured.looks.filter((row) => row.unit === place.unit && row.leftEmpty && bentDown(row));
      console.log(`the look from the picture's place in \`${place.unit}\`: the hand at his left holds nothing at ${rows.length} of its ticks and is in his frame at ${rows.filter(leftSeen).length} of them; at the ${bent.length} ticks after it at which his head is bent down as far as it goes, by the same point, the hand is in his frame at ${bent.filter(leftSeen).length} (not held by this test)`);
    }
    expect(pictured.looks.some((row) => row.leftEmpty && !bentDown(row))).toBe(true);
    expect(leftFaults(pictured.places, pictured.looks)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer whose left hand is at the height it has without the lowering, at the look from the picture\'s place, is named', () => {
    const up = n.readCarryLowerM;
    const broken = leftFaults(pictured.places, pictured.looks.map((row) => ({ ...row, left: { p: [row.left.p[0], row.left.p[1] + up, row.left.p[2]] as Vec3, q: row.left.q } })));
    console.info(`the whole take, broken: ${broken.join('; ')}`);
    expect(broken.some((line) => line.includes('so it lies over the lower left of what the picture shows'))).toBe(true);
  });

  it('has the hand at his right lower while he reads, out of the way (the lead\'s note n2650, point 2), and the blade in it hanging down (the weakest look beside S11, note n2810, point 1): at the ticks he reads, bent over the thing with his feet still, that hand stands in his frame at no more than a tenth of them and so does the blade, the blade\'s tip is at none lower than his feet, and he reads for a longest look at least', () => {
    const dt = run.performer.dt;
    for (const place of pictured.places) {
      const rows = pictured.reads.filter((row) => row.unit === place.unit);
      const inView = rows.filter((row) => inFrame(framed(world, row.head, row.hand)));
      const lowest = rows.reduce((least, row) => Math.min(least, framed(world, row.head, row.hand).y), Infinity);
      const tipUp = rows.reduce((least, row) => Math.min(least, row.blade.tip[1] - row.feetY), Infinity);
      console.log(`he reads in \`${place.unit}\` at ${rows.length} ticks (${(rows.length * dt).toFixed(1)} s) from tick ${rows[0]?.tick ?? -1}: the hand at his right is in his frame at ${inView.length} of them; at its lowest it stands at ${lowest.toFixed(2)} of the frame's height (the lower edge at -1); the blade in it is in his frame at ${rows.filter(bladeSeen).length} of them, its tip ${Number.isFinite(tipUp) ? tipUp.toFixed(3) : '?'} m over his feet at the least`);
    }
    expect(readFaults(pictured.places, pictured.reads, dt)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer whose right hand is at the height it has without the lowering is named', () => {
    const dt = run.performer.dt;
    const up = n.readCarryLowerM;
    const broken = readFaults(pictured.places, pictured.reads.map((row) => ({ ...row, hand: [row.hand[0], row.hand[1] + up, row.hand[2]] as Vec3 })), dt);
    console.info(`the whole take, broken: ${broken.join('; ')}`);
    expect(broken.some((line) => line.includes('so it is not out of the way'))).toBe(true);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer whose blade points where he looks as he reads is named for the blade in his frame, and one whose blade hangs straight down from the lowered hand is named for its tip in the floor', () => {
    const dt = run.performer.dt;
    const along = pictured.reads.map((row) => ({ ...row, blade: bladeEnds(world, { p: row.hand, q: row.head.q }) }));
    const seen = readFaults(pictured.places, along, dt);
    const long = pictured.reads.reduce((most, row) => Math.max(most, Math.hypot(row.blade.tip[0] - row.hand[0], row.blade.tip[1] - row.hand[1], row.blade.tip[2] - row.hand[2])), 0);
    const sunk = readFaults(pictured.places, pictured.reads.map((row) => ({ ...row, blade: { from: row.hand, tip: [row.hand[0], row.hand[1] - long, row.hand[2]] as Vec3 } })), dt);
    console.info(`the whole take, broken: ${seen.join('; ')}; ${sunk.join('; ')}`);
    expect(readFaults(pictured.places, pictured.reads, dt)).toEqual([]);
    expect(seen.some((line) => line.includes('so it lies over what he reads'))).toBe(true);
    expect(sunk.some((line) => line.includes('it hangs in the floor'))).toBe(true);
  });

  it('takes the whole tool he carries out of his frame while he reads, and keeps the hand at his left down (the lead\'s note n2930, point 3 (1) and (2)): at every tick from the start of his bend (the first tick his feet stand by the thing) to the end of the reading (the last tick his head is bent down as far as it goes before his feet leave that stand) no part of the tool in the hand at his right, the grip\'s box and the blade\'s box, stands in the frame drawn from his head; and the hand at his left is at none more than a hand\'s length over the hand at his right', () => {
    for (const place of pictured.places) {
      const span = readSpan(place, pictured.reads, pictured.carried);
      const seen = span.filter((row) => toolPoints(row.hand).some((at) => inFrame(framed(world, row.head, at))));
      const over = span.reduce((most, row) => Math.max(most, row.leftUp - row.rightUp), -Infinity);
      console.log(`he reads in \`${place.unit}\`: from the start of his bend (tick ${span[0]?.tick ?? -1}) to the end of the reading (tick ${span[span.length - 1]?.tick ?? -1}), ${span.length} ticks, the tool in the hand at his right is in his frame at ${seen.length} (performer.build.readCarryLowerM is ${n.readCarryLowerM}); the hand at his left stands ${Number.isFinite(over) ? over.toFixed(3) : '?'} m over the hand at his right at the most`);
    }
    expect(pictured.places.length).toBeGreaterThan(0);
    expect(carriedFaults(pictured.places, pictured.reads, pictured.carried)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer whose right hand is not lowered at all, at the height it has without performer.build.readCarryLowerM, is named for the tool in his frame (the lead\'s note n3043, Ask A: the value is held at the ruled most, 0.6 m at the time of that note, and no longer the smallest, so a tenth of it less is no longer named); and one whose left hand stands two hands\' lengths over his right is named: it does not stay down', () => {
    const handM = (world.sources.config.hands as unknown as { build: { handSizeM: number[] } }).build.handSizeM[2];
    const raised = (by: number) => pictured.carried.map((row) => ({ ...row, hand: { p: [row.hand.p[0], row.hand.p[1] + by, row.hand.p[2]] as Vec3, q: row.hand.q }, rightUp: row.rightUp + by, leftUp: row.leftUp + by }));
    const whole = carriedFaults(pictured.places, pictured.reads, raised(n.readCarryLowerM));
    const left = carriedFaults(pictured.places, pictured.reads, pictured.carried.map((row) => ({ ...row, leftUp: row.rightUp + 2 * handM })));
    console.info(`the whole take, broken: ${whole.join('; ')}; ${left.join('; ')}`);
    expect(whole.some((line) => line.includes('it is not out of the frame'))).toBe(true);
    expect(left.some((line) => line.includes('it does not stay down while he reads'))).toBe(true);
  });

  it('tilts his head further down than performer.build.headMaxPitchDeg nowhere but over a thing he reads (the lead\'s word of Dec 9, 2026, 3:43 AM MT; the deputy\'s note n3414, point 3): at every tick of the whole take outside the ticks from the start of his bend to the end of the reading of a place he reads in, his head is tilted down by no more than that key, but for the rounding of the take\'s numbers', () => {
    const spans = readSpans();
    const lower = pictured.tilts.filter((row) => row.downDeg > n.headMaxPitchDeg + ((4 / n.roundTo) * 180) / Math.PI);
    const most = pictured.tilts.reduce((far, row) => (spans.some((span) => row.tick >= span.from && row.tick <= span.to) ? far : Math.max(far, row.downDeg)), 0);
    console.log(`the whole take: his head is tilted further down than performer.build.headMaxPitchDeg (${n.headMaxPitchDeg}) at ${lower.length} ticks${lower.length > 0 ? ` (tick ${lower[0].tick} to tick ${lower[lower.length - 1].tick}, by up to ${lower.reduce((far, row) => Math.max(far, row.downDeg), 0).toFixed(2)} degrees)` : ''}; he reads from tick ${spans.map((span) => `${span.from} to tick ${span.to}`).join(', and from tick ')}; outside it his head tilts down by ${most.toFixed(4)} degrees at the most`);
    expect(spans.length).toBeGreaterThan(0);
    expect(tiltFaults(pictured.tilts, spans)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer whose lower look is asked where he reads nothing, the same tilts with no reading to hold them, is named for every run of them; and one whose head is tilted a tenth of a degree past performer.build.headMaxPitchDeg at one tick before he comes to the place he reads in is named for that tick', () => {
    const spans = readSpans();
    const nowhere = tiltFaults(pictured.tilts, []);
    const before = Math.min(...spans.map((span) => span.from)) - 1;
    const once = tiltFaults([{ tick: before, at: 'before the reading', downDeg: n.headMaxPitchDeg + 0.1 }, ...pictured.tilts], spans);
    console.info(`the whole take, broken: ${nowhere.join('; ')}; ${once.join('; ')}`);
    expect(pictured.tilts.some((row) => row.downDeg > n.headMaxPitchDeg + 1)).toBe(true);
    expect(nowhere.some((line) => line.includes('outside the bend and the reading'))).toBe(true);
    expect(once).toEqual([`from tick ${before} to tick ${before} (1 ticks, in \`before the reading\`) his head tilts down by up to ${(n.headMaxPitchDeg + 0.1).toFixed(2)} degrees, further than performer.build.headMaxPitchDeg (${n.headMaxPitchDeg}), outside the bend and the reading of a place he reads in`]);
  });

  it('looks at what waits over the webs from the side, then steps back to the line of the way and cuts there (the lead\'s note n2930, point 3 (3)): before the webs strain he stands a body\'s width or more aside of the line with the spider\'s body in his frame, for a shortest look at the least; and at the tick they strain his feet stand within half a body\'s width of the line', () => {
    const dt = run.performer.dt;
    const wide = world.sources.config.walk.bodyWidthM;
    const aside = websRows.filter((row) => row.off >= wide && row.seen);
    console.info(`the whole take: the webs strain at tick ${webs.strained}; before it he is in the spider's area for ${websRows.length} ticks, aside of the way's line with its body in his frame at ${aside.length} (${(aside.length * dt).toFixed(1)} s, ticks ${aside[0]?.tick ?? -1} to ${aside[aside.length - 1]?.tick ?? -1}), the furthest ${websRows.reduce((most, row) => Math.max(most, row.off), 0).toFixed(2)} m from the line; at the strain his feet stand ${(websRows[websRows.length - 1]?.off ?? NaN).toFixed(2)} m from it.`);
    expect(websFaults(websRows, webs.strained, dt)).toEqual([]);
  });

  it('his looks about him rest on the things of the places where they stand in his sight (the deputy\'s note n3048, point 2; the look of tick 29,180 of the take of 4:03 PM MT, Dec 7, lay on the side room\'s wall with the skeleton at the frame\'s edge): one such look at the least, and each thing it goes to in the middle half of his frame, his feet still, for half a shortest look or more', () => {
    const dt = run.performer.dt;
    const rested = restedOn(run.performer);
    console.info(`the whole take: his looks about him rest on ${rested.length} things of the places: ${rested.map((thing) => { const rows = thingRows.filter((row) => row.thing === thingsStill.indexOf(thing)); return `\`${thing.name ?? '?'}\` (in the middle half of his frame, his feet still, ${(rows.length * dt).toFixed(2)} s, from tick ${rows[0]?.tick ?? -1})`; }).join('; ')}`);
    expect(thingFaults(rested, thingRows, dt)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): looks about him that go to no thing are named; and a head that never comes round to the thing a look went to is named', () => {
    const dt = run.performer.dt;
    const rested = restedOn(run.performer);
    const none = thingFaults([], thingRows, dt);
    const blind = thingFaults(rested, [], dt);
    console.info(`the whole take, broken: ${none.join('; ')}; ${blind.join('; ')}`);
    expect(none.some((line) => line.includes('no look about him rests on a thing of a place'))).toBe(true);
    expect(blind.some((line) => line.includes('under half a shortest look'))).toBe(true);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who cuts from where he stood aside is named: he does not cut on the line; and one who never has the body in his frame is named: he does not look at it from the side', () => {
    const dt = run.performer.dt;
    const far = websRows.reduce((most, row) => Math.max(most, row.off), 0);
    const stays = websFaults(websRows.map((row, k) => (k === websRows.length - 1 ? { ...row, off: far } : row)), webs.strained, dt);
    const blind = websFaults(websRows.map((row) => ({ ...row, seen: false })), webs.strained, dt);
    console.info(`the whole take, broken: ${stays.join('; ')}; ${blind.join('; ')}`);
    expect(stays.some((line) => line.includes('so he does not cut on the line'))).toBe(true);
    expect(blind.some((line) => line.includes('so he does not look at it from the side'))).toBe(true);
  });

  it('stands at the foot of a climb down for the stop\'s seconds, his look down at the water and then across (the lead\'s note n2930, point 3 (4); the crossing\'s first stop): by the point of each stop of the way in that lies a step\'s length or more below the point before it, and further below it than ahead of it (a climb, not a stair), his feet stand still, no higher over it than a step, for no less than its seconds; in that stand his head is tilted down, half as far as it goes at the least, for a shortest look; and after it the next point of the way stands in the middle half of his view for a shortest look', () => {
    const dt = run.performer.dt;
    const stepM = world.sources.config.walk.stepLengthM;
    feetOfClimbs.forEach((foot, k) => {
      const by = footRows.filter((row) => row.foot === k);
      const stand = by.filter((row) => row.still && Math.abs(row.up) < stepM);
      const above = by.filter((row) => row.still && row.up >= stepM);
      console.info(`the whole take: the foot of the climb down, [${foot.at.join(', ')}] of \`${foot.unit}\` (${foot.seconds} s): he stands at its height for ${(stand.length * dt).toFixed(1)} s (ticks ${stand[0]?.tick ?? -1} to ${stand[stand.length - 1]?.tick ?? -1}), and above it, by its point, for ${(above.length * dt).toFixed(1)} s; his look is down for ${(stand.filter((row) => typeof n.headMaxPitchDeg === 'number' && row.downDeg >= n.headMaxPitchDeg / 2).length * dt).toFixed(1)} s and across for ${(stand.filter((row) => row.across).length * dt).toFixed(1)} s of the stand.`);
    });
    expect(feetOfClimbs.length).toBeGreaterThan(0);
    expect(footFaults(footRows, dt)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who stands the stop out a step above the foot is named: not its seconds at its height; one whose head stays up is named: his look is not down at the water; and one who never looks along the way after it is named', () => {
    const dt = run.performer.dt;
    const stepM = world.sources.config.walk.stepLengthM;
    const above = footFaults(footRows.map((row) => ({ ...row, up: row.up + stepM })), dt);
    const up = footFaults(footRows.map((row) => ({ ...row, downDeg: 0 })), dt);
    const never = footFaults(footRows.map((row) => ({ ...row, across: false })), dt);
    console.info(`the whole take, broken: ${above.join('; ')}; ${up.join('; ')}; ${never.join('; ')}`);
    expect(above.some((line) => line.includes('with his feet at its height: not'))).toBe(true);
    expect(up.some((line) => line.includes('his look is down at the water for'))).toBe(true);
    expect(never.some((line) => line.includes('his look is across, along the way, for'))).toBe(true);
  });

  it('looks back at the last: in the last state of the table, as the boat carries him on, what the words of the last stop name (the crown of the tree, as far down as the temple has settled) stands in the frame drawn from his head for no less than the stop\'s seconds', () => {
    const dt = run.performer.dt;
    console.log(`the whole take: in \`${lookBack.lastState}\` the crown at [${(lookBack.at ?? []).map((v) => v.toFixed(2)).join(', ')}] is in his frame for ${(lookBack.ticks * dt).toFixed(1)} s; the last stop has ${lookBack.seconds} s.`);
    expect(lookBack.at).not.toBeNull();
    expect(lookBack.seconds).toBeGreaterThan(0);
    expect(lookBack.lastState).toBe(run.told?.endedIn);
    expect(lookBack.ticks).toBeGreaterThanOrEqual(Math.round(lookBack.seconds / dt));
  });

  it('has each thing in view as he takes it: at the tick a hand takes a thing, its grip stands inside the frame drawn from his head', () => {
    // The things the outline takes from the world, each once at the least: the take picks up no fewer.
    const taken = new Set(world.table.areas.flatMap((a) => a.outline ?? []).map((a) => a.thing).filter((t): t is string => t !== undefined && world.table.tools.some((tool) => tool.id === t)));
    expect(view.pickUps.length).toBeGreaterThan(0);
    for (const thing of new Set(view.pickUps.map((s) => s.what))) expect(taken.has(thing) || world.table.tools.some((t) => t.id === thing)).toBe(true);
    for (const s of view.pickUps) console.info(`the whole take: \`${s.what}\` taken at tick ${s.tick}: in the frame at x ${s.framed.x.toFixed(2)}, y ${s.framed.y.toFixed(2)} (1 is the edge).`);
    expect(view.pickUps.filter((s) => !inFrame(s.framed)).map((s) => `\`${s.what}\` at tick ${s.tick}: x ${s.framed.x.toFixed(2)}, y ${s.framed.y.toFixed(2)}`)).toEqual([]);
  });

  it('has the spider in view as it begins to drop: at the tick the drop starts, its body stands inside the frame drawn from his head', () => {
    expect(view.drops.length).toBeGreaterThan(0);
    for (const s of view.drops) console.info(`the whole take: the spider's drop starts at tick ${s.tick}: its body in the frame at x ${s.framed.x.toFixed(2)}, y ${s.framed.y.toFixed(2)} (1 is the edge); in the frame at ${view.fall.seen} of the ${view.fall.ticks} ticks of its fall.`);
    expect(view.drops.filter((s) => !inFrame(s.framed)).map((s) => `tick ${s.tick}: x ${s.framed.x.toFixed(2)}, y ${s.framed.y.toFixed(2)}`)).toEqual([]);
  });

  it('has the spider in view while it waits over him: at every tick it waits up in the webs that have strained its body stands inside the frame drawn from his head, or, where he stands under it on the line of the way to cut (the lead\'s note n2930, point 3 (3)), straight over the upper edge of that frame with his head raised as far as it goes; and it is in his frame before that wait ends', () => {
    const sights = view.waits.rows.map((row) => waitSight(world, row.head, row.at));
    const under = view.waits.rows.filter((_, k) => sights[k] === 'under');
    console.info(`the whole take: the spider waits up in the strained webs for ${view.waits.ticks} ticks: its body in the frame at ${view.waits.seen} of them; over the frame's upper edge, his head raised as far as it goes, at ${under.length} (ticks ${under[0]?.tick ?? -1} to ${under[under.length - 1]?.tick ?? -1}); lost at ${sights.filter((one) => one === 'lost').length}.`);
    expect(view.waits.ticks).toBeGreaterThan(0);
    expect(view.waits.rows.length).toBe(view.waits.ticks);
    expect(waitFaults(world, view.waits.rows)).toEqual([]);
    // In his frame as the wait ends: he has stepped back from under it before it drops.
    expect(sights[sights.length - 1]).toBe('seen');
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer whose head stays straight ahead while the spider waits over him is named, at every tick of the wait', () => {
    const flat = view.waits.rows.map((row) => ({ ...row, head: { p: row.head.p, q: [0, 0, 0, 1] as [number, number, number, number] } }));
    const faults = waitFaults(world, flat);
    console.info(`the whole take, broken: ${faults.join('; ')}.`);
    expect(faults.some((fault) => fault.includes(`at ${flat.length} of ${flat.length} ticks`))).toBe(true);
    expect(faults.some((fault) => fault.includes('in his frame at no tick'))).toBe(true);
  });

  it('has the spider in view through each strike: at every tick of a strike its body and its eyes stand inside the frame drawn from his head (its feet may pass the edge)', () => {
    for (const s of view.strikes) console.info(`the whole take: the spider strikes at tick ${s.tick} for ${s.ticks} ticks: its body in the frame at ${s.body}, its eyes at ${s.eyes} of them.`);
    expect(view.strikes.length).toBeGreaterThan(0);
    expect(view.strikes.filter((s) => s.body < s.ticks || s.eyes < s.ticks).map((s) => `tick ${s.tick}: body ${s.body}, eyes ${s.eyes} of ${s.ticks}`)).toEqual([]);
  });

  it('looks the spider in the eyes as it comes after him, and his head goes up with it as it rears before the lantern (the cut list\'s line of the picture of the spider: "there it rears, and the head goes up with it"): at the last tick of each rear that ends in its shrinking from the light its eyes stand in his frame with a quarter of the half frame free about them; at the first of them, seen from his far stand, its eyes as they are drawn stand at the middle of his frame\'s height and the highest of its raised legs stands in his frame (the deputy\'s note n3055 of Dec 7, 2026); at most of the ticks of its coming they stand at the middle of his frame\'s height', () => {
    for (const rear of view.fight.rears.filter((r) => r.shrank)) console.info(`the whole take: the spider rears before the lantern from tick ${rear.tick} for ${rear.ticks} ticks: at the last its eyes stand at x ${rear.eyes.x.toFixed(2)}, y ${rear.eyes.y.toFixed(2)} of his frame (1 is the edge), the highest of its legs at x ${rear.top.x.toFixed(2)}, y ${rear.top.y.toFixed(2)}; the lantern ${rear.lightM.toFixed(2)} m from the middle of its body.`);
    console.info(`the whole take: as the spider comes after him its eyes stand at the middle of his frame's height at ${view.fight.come.mid} of ${view.fight.come.ticks} ticks.`);
    expect(fightLookFaults(view.fight)).toEqual([]);
  });

  it('a broken copy fails, four times (copies of the take\'s record, not a second performance): a rear at whose end its eyes stand at his frame\'s upper edge, as the look held for a strike had them, is named; a coming at half of whose ticks its eyes stand off the middle is named; a first rear at whose end its eyes stand off the middle of his frame\'s height is named; and one whose raised legs stand over his frame\'s edge is named', () => {
    const lit = view.fight.rears.findIndex((r) => r.shrank);
    expect(lit).toBeGreaterThanOrEqual(0);
    const high = { ...view.fight, rears: view.fight.rears.map((r, k) => (k === lit ? { ...r, eyes: { ...r.eyes, y: 1 } } : r)) };
    const off = { ...view.fight, come: { ticks: view.fight.come.ticks, mid: Math.floor(view.fight.come.ticks / 2) } };
    const under = { ...view.fight, rears: view.fight.rears.map((r, k) => (k === lit ? { ...r, eyes: { ...r.eyes, y: 0.3 } } : r)) };
    const cut = { ...view.fight, rears: view.fight.rears.map((r, k) => (k === lit ? { ...r, top: { ...r.top, y: 1.1 } } : r)) };
    const faults = [fightLookFaults(high), fightLookFaults(off), fightLookFaults(under), fightLookFaults(cut)];
    console.info(`the whole take, broken: ${faults.map((list) => list.join('; ')).join(' | ')}.`);
    expect(faults[0]).toHaveLength(1);
    expect(faults[0][0]).toContain(`the rear from tick ${view.fight.rears[lit].tick}`);
    expect(faults[0][0]).toContain('his head has not gone up with it');
    expect(faults[1]).toHaveLength(1);
    expect(faults[1][0]).toContain('he does not look it in the eyes');
    expect(faults[2]).toHaveLength(1);
    expect(faults[2][0]).toContain('his head does not follow its eyes as it is drawn reared');
    expect(faults[3]).toHaveLength(1);
    expect(faults[3][0]).toContain('it does not stand whole in his frame');
  });

  it('stands back from the spider for the lantern\'s act, beside the picture of the spider (the deputy\'s note n3049 of Dec 7, 2026): at the last tick of each rear that ends in its shrinking from the light it takes no more of his frame\'s width than from where its strike just reaches, and neither of his hands stands in his frame; at the first of them it is as wide as the picture has it', () => {
    for (const rear of view.fight.rears.filter((r) => r.shrank)) console.info(`the whole take: the rear before the lantern from tick ${rear.tick}: at its last tick it takes ${rear.wide.toFixed(2)} of his frame's width as it is drawn; his hands stand at ${rear.hands.map((hand) => `x ${hand.x.toFixed(2)}, y ${hand.y.toFixed(2)}`).join(' and ')} of his frame (1 is the edge).`);
    expect(fightStandFaults(world, view.fight)).toEqual([]);
  });

  it('a broken copy fails, three times (copies of the take\'s record, not a second performance): a rear lit from within its strike is named; a hand that stands in his frame as it is lit is named; and a first rear lit from the stand of the later ones is named', () => {
    const lit = view.fight.rears.map((r, k) => (r.shrank ? k : -1)).filter((k) => k >= 0);
    expect(lit.length).toBeGreaterThan(1);
    const near = { ...view.fight, rears: view.fight.rears.map((r, k) => (k === lit[1] ? { ...r, wide: r.wide * 1.2 } : r)) };
    const shown = { ...view.fight, rears: view.fight.rears.map((r, k) => (k === lit[1] ? { ...r, hands: r.hands.map((hand, h) => (h === 0 ? { x: hand.x, y: -0.9, ahead: true } : hand)) } : r)) };
    const same = { ...view.fight, rears: view.fight.rears.map((r, k) => (k === lit[0] ? { ...r, wide: view.fight.rears[lit[1]].wide, lightM: view.fight.rears[lit[1]].lightM } : r)) };
    const faults = [fightStandFaults(world, near), fightStandFaults(world, shown), fightStandFaults(world, same)];
    console.info(`the whole take, broken: ${faults.map((list) => list.join('; ')).join(' | ')}.`);
    expect(faults[0]).toHaveLength(1);
    expect(faults[0][0]).toContain(`the rear from tick ${view.fight.rears[lit[1]].tick}`);
    expect(faults[0][0]).toContain('too near to read it');
    expect(faults[1]).toHaveLength(1);
    expect(faults[1][0]).toContain('they do not rest low');
    expect(faults[2]).toHaveLength(1);
    expect(faults[2][0]).toContain('he has not stood back');
  });

  it('stands back from the vines he cuts and has the tool in view (the lead\'s note n2180 of Dec 4, 2026, 12:51 AM MT, point 3a): each unit whose vines are cut has the passes its build asks; as each pass begins his feet stand performer.build.curtainStandBackM from the vines\' face, within performer.build.arriveWithinM; and at every tick of every pass the hand\'s own point and the grip of the blade, from end to end, stand inside the frame drawn from his head', () => {
    expect(cuts.passes.length).toBeGreaterThan(0);
    expect(passFaults(world, cuts.passes, n.curtainStandBackM, n.arriveWithinM)).toEqual([]);
  });

  it('a broken copy fails: where he stands further back than performer.build.curtainStandBackM, the stand is named; and where his head cannot tilt down to the hand, the hand and the grip out of his view are named', () => {
    const unit = cuts.passes[0].unit;
    class Enough extends Error {}
    /** The first cut of the take, played on a copy of the world with other numbers of the performer: what the watch says of its passes. */
    const faultsWith = (other: Record<string, number>): string[] => {
      const config = world.sources.config as unknown as { performer: { build: Record<string, unknown> } };
      const copy = { ...world, sources: { ...world.sources, config: { ...config, performer: { ...config.performer, build: { ...config.performer.build, ...other } } } } } as unknown as typeof world;
      const watch = passWatch(copy);
      let left = -1;
      try {
        perform(copy, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
          watch.see(was, inputs, state);
          if (left < 0 && watch.passes.length > 0 && state.walker.table.at !== cuts.passes[0].state) left = state.tick;
          // A second of ticks after the table has left the state of the cut, the passes are over.
          if (left >= 0 && state.tick > left + Math.round(1 / world.tickSeconds)) throw new Enough();
        });
      } catch (e) {
        if (!(e instanceof Enough)) throw e;
      }
      return passFaults(copy, watch.passes, n.curtainStandBackM, n.arriveWithinM, [unit]);
    };
    const back = faultsWith({ curtainStandBackM: n.curtainStandBackM + 5 * n.arriveWithinM });
    expect(back.some((line) => line.includes('he stands'))).toBe(true);
    const stiff = faultsWith({ headMaxPitchDeg: 1 });
    expect(stiff.some((line) => line.includes('the hand is in his view at'))).toBe(true);
    expect(stiff.some((line) => line.includes('the grip is in his view at'))).toBe(true);
  }, NO_CLOCK);

  it('looks beside the way on the walk up to the first vines he cuts (the lead\'s notes n2135, point 3, and n2260, point 5): down at the water to his left and to his right, and up at a trunk', () => {
    for (const look of ways.looks.filter((l) => l.tick < cuts.passes[0].tick)) console.info(`the whole take: a look beside the way, to his ${look.side}, from tick ${look.tick} for ${look.ticks} ticks, in \`${look.state}\`: his head tilted ${look.pitchDeg.toFixed(0)} degrees at its middle.`);
    expect(wayFaults(world, ways, cuts.passes[0].state, cuts.passes[0].tick)).toEqual([]);
  });

  it('a broken copy fails: where no look may land on anything that stands beside the way (performer.build.wayLookSolidMostShare01 at 0), the looks at the water and at a trunk are named as missing', () => {
    class Enough extends Error {}
    const config = world.sources.config as unknown as { performer: { build: Record<string, unknown> } };
    const copy = { ...world, sources: { ...world.sources, config: { ...config, performer: { ...config.performer, build: { ...config.performer.build, wayLookSolidMostShare01: 0 } } } } } as unknown as typeof world;
    const [passes, watch] = [passWatch(copy), wayWatch(copy)];
    try {
      perform(copy, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        passes.see(was, inputs, state);
        watch.see(was, inputs, state);
        if (passes.passes.length > 0) throw new Enough();
      });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = wayFaults(copy, watch, passes.passes[0].state, passes.passes[0].tick);
    expect(faults.some((line) => line.includes('the water to his left'))).toBe(true);
    expect(faults.some((line) => line.includes('the water to his right'))).toBe(true);
    expect(faults.some((line) => line.includes('up at a trunk'))).toBe(true);
  }, NO_CLOCK);

  it('holds no look beside the way on a near plain face, along the whole span of the look, on the walk up to the first vines he cuts (the lead\'s note n2340, point 4): where one comes into his view the look ends early or he turns to the next thing', () => {
    for (const look of ways.looks.filter((l) => l.tick < cuts.passes[0].tick)) console.info(`the whole take: the look beside the way from tick ${look.tick} (${look.ticks} ticks, to his ${look.side}): a near plain face in his view at ${look.faceTicks} of its ticks.`);
    expect(waySpanFaults(world, ways, cuts.passes[0].state, cuts.passes[0].tick)).toEqual([]);
  });

  it('a broken copy fails: where he takes no face beside the way for near and plain (performer.build.wayLookSolidMostShare01 at 1), a look that has one in his view is named, judged by the number of the config', () => {
    class Enough extends Error {}
    const config = world.sources.config as unknown as { performer: { build: Record<string, unknown> } };
    const copy = { ...world, sources: { ...world.sources, config: { ...config, performer: { ...config.performer, build: { ...config.performer.build, wayLookSolidMostShare01: 1 } } } } } as unknown as typeof world;
    // He walks by the copy; the watch judges by the world as it is.
    const [passes, watch] = [passWatch(copy), wayWatch(world)];
    try {
      perform(copy, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        passes.see(was, inputs, state);
        watch.see(was, inputs, state);
        if (passes.passes.length > 0) throw new Enough();
      });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = waySpanFaults(world, watch, passes.passes[0].state, passes.passes[0].tick);
    expect(faults.some((line) => line.includes('has a near plain face in his view for'))).toBe(true);
  }, NO_CLOCK);

  it('holds no look aside on a near plain face that comes into it, over the whole take (the lead\'s note n2370, point 3): each look he began on the way at a trunk, at the water or at a carved head, by his own record, judged tick by tick from the world and the turn of his head', () => {
    const log = run.performer.wayLooks?.log ?? [];
    const aside = log.filter((one) => one.kind !== 'footing');
    for (const one of aside) {
      const runs = ways.looks.filter((look) => look.tick <= one.until && look.tick + look.ticks > one.tick);
      console.info(`the whole take: the look aside at the ${one.kind}, ticks ${one.tick} to ${one.until}: ${runs.map((look) => `his head turned to his ${look.side} for ${look.ticks} ticks from tick ${look.tick} in \`${look.state}\`, a face come into his view at ${new Set(Object.values(look.came).flat()).size} of them`).join('; ') || 'no run of the watch (his head was not turned as long as half the shortest look)'}.`);
    }
    for (const kind of ['trunk', 'water', 'head']) expect(aside.some((one) => one.kind === kind)).toBe(true);
    expect(asideSpanFaults(world, ways, log)).toEqual([]);
  });

  it('a broken copy fails: where he does not know of the solid that cuts a look of the take short (the first that comes into a look aside of his), he holds that look to its end and the look is named, judged by the world as it is', () => {
    class Enough extends Error {}
    // The first near plain face that comes into a look aside of the take as it is: there he ends the look early.
    const log = run.performer.wayLooks?.log ?? [];
    const cut = log.filter((one) => one.kind !== 'footing').flatMap((one) => ways.looks.filter((look) => look.tick <= one.until && look.tick + look.ticks > one.tick).flatMap((look) => Object.keys(look.came).map((id) => ({ id, one }))))[0];
    expect(cut).toBeDefined();
    const copy = { ...world, ground: { ...world.ground, solids: world.ground.solids.filter((solid) => solid.id !== cut.id) } } as unknown as typeof world;
    // He walks by the copy; the watch judges by the world as it is.
    const watch = wayWatch(world);
    let his: Performed['performer'] | null = null;
    try {
      perform(copy, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (state.tick > cut.one.until + 2 * Math.round(n.wayLookSeconds[1] / world.tickSeconds)) throw new Enough();
      }, (performer) => { his = performer; });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = asideSpanFaults(world, watch, (his as Performed['performer'] | null)?.wayLooks?.log ?? []);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('has a near plain face come into his view for') && line.includes(cut.id))).toBe(true);
  }, NO_CLOCK);

  it('looks at a carved head as he passes it on the causeway (the lead\'s note n2340, point 5): one look of his there keeps the middle of his view on a head that stands upright beside the way for as long as the shortest look beside the way lasts', () => {
    for (const look of headLooks(world, ways)) console.info(`the whole take: the look at a carved head from tick ${look.tick} (${look.ticks} ticks, to his ${look.side}, in \`${look.state}\`): the middle of his view on the head at ${look.headTicks} of its ticks.`);
    expect(headLookFaults(world, ways)).toEqual([]);
    expect(headLooks(world, ways).length).toBe(1);
  });

  it('a broken copy fails: where he knows of no carved head beside the causeway (a layout whose heads there are of another kind), no look of his is named as resting on one', () => {
    class Enough extends Error {}
    const layout = structuredClone(world.sources.layout) as unknown as { areas: { unit?: string; solids?: { kind?: string }[] }[] };
    for (const area of layout.areas) if (area.unit === 'causeway') for (const solid of area.solids ?? []) if (solid.kind === 'statue') solid.kind = 'stone';
    const copy = { ...world, sources: { ...world.sources, layout } } as unknown as typeof world;
    // He walks by the copy; the watch judges by the world as it is.
    const watch = wayWatch(world);
    try {
      perform(copy, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (state.walker.table.at.startsWith('gate.')) throw new Enough();
      });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    expect(watch.looks.some((look) => look.state.startsWith('causeway.'))).toBe(true);
    expect(headLookFaults(world, watch).some((line) => line.includes('rests on a carved head as he passes it'))).toBe(true);
  }, NO_CLOCK);

  it('looks down at nothing beside or below him while both of his hands carry one thing, and looks once at that thing itself, on the causeway (the lead\'s note n2410, points 1 and 2): no look of his record at the water or at his footing lies in a span he carries it, and at his one look at it the middle of his view lies on its face', () => {
    const log = run.performer.wayLooks?.log ?? [];
    for (const span of carry.spans) console.info(`the whole take: both hands carry \`${span.thing}\` from tick ${span.from} to ${span.to}; his looks on the way in that span: ${log.filter((one) => one.tick >= span.from && one.tick <= span.to).map((one) => `${one.kind} ${one.tick} to ${one.until}`).join(', ') || 'none'}.`);
    const held = log.filter((one) => one.kind === 'held');
    for (const one of held) console.info(`the whole take: the look at the thing he carries, ticks ${one.tick} to ${one.until}, in \`${carry.states.filter((state) => state.tick <= one.tick).pop()?.at}\`: the middle of his view on its face at ${carry.onFace.filter((tick) => tick >= one.tick && tick <= one.until).length} of its ticks.`);
    expect(carry.spans.length).toBeGreaterThan(0);
    expect(carryFaults(world, carry, log)).toEqual([]);
    expect(held.length).toBe(1);
    expect(carry.states.filter((state) => state.tick <= held[0].tick).pop()?.at.startsWith('causeway.')).toBe(true);
    // The looks straight ahead and upward stay while he carries it: at a carved head and at a trunk.
    for (const kind of ['head', 'trunk']) expect(log.some((one) => one.kind === kind && carry.spans.some((span) => one.tick >= span.from && one.tick <= span.to))).toBe(true);
  });

  it('a broken copy fails: a performer who does not know that both of his hands carry a thing looks down at the water and at his footing while he carries it and never at the thing itself, and each is named, judged by the watch of the world as it is', () => {
    class Enough extends Error {}
    const watch = carryWatch(world);
    let his: Performed['performer'] | null = null;
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (state.walker.table.at.startsWith('gate.')) throw new Enough();
      }, (performer) => { his = performer; performer.carried = () => null; });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = carryFaults(world, watch, (his as Performed['performer'] | null)?.wayLooks?.log ?? []);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    // A look down while he carries it is named, at the water or at his footing, whichever his turns bring on this stretch (the look at the carried thing has its own time since the lead's note n2930, point 3 (5), and the turns fall otherwise).
    expect(faults.some((line) => line.includes('he looks down at the water from tick') || line.includes('he looks down at his footing from tick'))).toBe(true);
    expect(faults.some((line) => line.includes('his record has 0 looks on the way at'))).toBe(true);
  }, NO_CLOCK);

  it('sets the thing both of his hands carry down at his stand before what he cuts, and takes it up there again (walk_builder\'s place 2; the lead\'s note n2930, point 3 (5), which holds for the cut alone by the lead\'s note n3043, Ask B): from the tick it is out of his hands to the cut\'s end, the step of the table, his feet go no further than walk.stepLengthM from where they stood, and it lies no further from his feet than that step and performer.build.armReachM; and as both hands take it up again it lies no further from his feet than that: he walked back to it', () => {
    for (const one of carry.downs) console.info(`the whole take: \`${one.thing}\` out of his hands from tick ${one.from} (in \`${carry.states.filter((state) => state.tick <= one.from).pop()?.at}\`), ${one.to < 0 ? 'not taken up again' : `in both hands again at tick ${one.to} (in \`${carry.states.filter((state) => state.tick <= one.to).pop()?.at}\`)`}: the cut ends at tick ${one.cut}; up to there his feet go ${one.wentM.toFixed(2)} m from where they stood at the most, and it lies ${one.layM.toFixed(2)} m from his feet at the most; as he takes it up it lies ${one.takenM.toFixed(2)} m from his feet.`);
    expect(downFaults(world, carry)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who walks on to his stand after he set the thing down, by performer.build.curtainStandBackM more, is named for his feet and for where it lies; one who takes it up from where he breathed, that much further off, is named: he did not walk back to it; and one who never sets it down about a step of the table is named', () => {
    const on = { ...carry, downs: carry.downs.map((one) => ({ ...one, wentM: one.wentM + n.curtainStandBackM, layM: one.layM + n.curtainStandBackM })) };
    const faults = downFaults(world, on);
    const far = downFaults(world, { ...carry, downs: carry.downs.map((one) => ({ ...one, takenM: one.takenM + n.curtainStandBackM })) });
    console.info(`the whole take, broken: ${faults.join('; ')}; ${far.join('; ')}`);
    expect(faults.some((line) => line.includes('further than a step ('))).toBe(true);
    expect(faults.some((line) => line.includes('further than a step and an arm\'s reach'))).toBe(true);
    expect(faults.some((line) => line.includes('he did not walk back to it'))).toBe(false);
    expect(far.length).toBeGreaterThan(0);
    expect(far.every((line) => line.includes('he did not walk back to it'))).toBe(true);
    expect(downFaults(world, { ...carry, downs: [] })).toEqual(['at no place does he set down the thing both of his hands carry, have the table step on, and take it up again']);
  });

  it('has the thing he set down at his stand well inside his frame as he takes it up again (the lead\'s note n2930, point 3 (5), its look): at the tick his hands take it, its grip stands in his frame no nearer the edge than a quarter of the way from the middle', () => {
    for (const one of carry.downs.filter((d) => d.to >= 0)) for (const s of view.pickUps.filter((s) => s.what === one.thing && s.tick > one.from && s.tick <= one.to)) console.info(`the whole take: \`${s.what}\`, set down at tick ${one.from}, taken up again at tick ${s.tick}: its grip in his frame at x ${s.framed.x.toFixed(2)}, y ${s.framed.y.toFixed(2)} (1 is the edge).`);
    expect(retakeFaults(view.pickUps, carry)).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): one who takes the thing up from right before his feet, its grip at the lower edge of his frame as the take before this test had it (y -0.98), is named at each place; and one who takes up again no thing he set down is named', () => {
    const low = view.pickUps.map((s) => ({ ...s, framed: { ...s.framed, y: -0.98 } }));
    const faults = retakeFaults(low, carry);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.length).toBe(carry.downs.filter((d) => d.to >= 0).length);
    expect(faults.every((line) => line.includes('nearer the edge than a quarter'))).toBe(true);
    expect(retakeFaults(view.pickUps, { ...carry, downs: [] })).toEqual(['he takes up again no thing that both of his hands set down']);
  });

  it('carries the thing in both hands low (the lead\'s notes n3030, point 3: "hands and what they carry rest low; at most a tip shows at the frame\'s lower edge", and n3044, Ask B: "the disc carried low behind a new key", performer.build.carryLowerM): at every tick both hands carry it and his look is no lower than his look on the way (performer.build.walkLookDownDeg and the idle drift of his head below the flat), no point of it as the hands draw it stands in his frame', () => {
    const room = { stepM: n.idleHandM, leastM: Infinity, tick: -1 };
    const faults = carriedLowFaults(world, carry.drawn, room);
    console.info(`the whole take: both hands carry a thing at ${carry.drawn.length} ticks; with performer.build.carryLowerM at ${n.carryLowerM} m, at the ticks his look is no lower than his look on the way the thing as it is drawn could rise ${Number.isFinite(room.leastM) ? `${room.leastM.toFixed(3)} m (by steps of ${n.idleHandM} m; tick ${room.tick})` : 'by no measured way'} before a point of it entered his frame.${faults.length > 0 ? ` Named: ${faults.join('; ')}` : ''}`);
    expect(carry.drawn.length).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });

  it('a broken copy fails (a copy of the take\'s record, not a second performance): a performer who carries the thing where his hands had it before performer.build.carryLowerM, that much higher, before his chest, is named for the thing in his frame; and a take in which he carries nothing at such a look is named', () => {
    const high = carry.drawn.map((row) => ({ ...row, pose: { p: [row.pose.p[0], row.pose.p[1] + n.carryLowerM, row.pose.p[2]] as Vec3, q: row.pose.q } }));
    const faults = carriedLowFaults(world, high);
    console.info(`the whole take, broken: ${faults.length} spans named; the first: ${faults[0]}`);
    expect(faults.length).toBeGreaterThan(0);
    expect(faults.every((line) => line.includes('carried in both hands, stands in his frame from tick'))).toBe(true);
    expect(carriedLowFaults(world, [])).toEqual(['at no tick does he carry a thing in both hands at a look no lower than his look on the way']);
  });

  it('looks at the thing he carries in its own time (the lead\'s note n2930, point 3 (5)): the look begins no sooner than he has carried it for the longest look of a stop and the longest gap between two looks, no look in turn at what stands tall is begun between the tick it is due and the tick it begins, and it is let go no later than the shortest look beside the way before his hands let the thing go', () => {
    const log = run.performer.wayLooks?.log ?? [];
    const dt = world.tickSeconds;
    for (const one of log.filter((look) => look.kind === 'held')) {
      const span = carry.spans.find((s) => s.from <= one.tick && one.tick <= s.to);
      console.info(`the whole take: the look at the thing he carries, ticks ${one.tick} to ${one.until}: begun ${(((one.tick - (span?.from ?? one.tick))) * dt).toFixed(2)} s after both hands took it up (due at ${(n.lookSeconds[1] + n.wayLookGapSeconds[1]).toFixed(2)} s), let go ${(((span?.to ?? one.until) - one.until) * dt).toFixed(2)} s before his hands let it go.`);
    }
    expect(log.some((look) => look.kind === 'held')).toBe(true);
    expect(heldTimeFaults(world, carry, log)).toEqual([]);
  });

  it('a broken copy fails (a copy of his record, not a second performance): a look at the carried thing that waits for its turn until the last ticks before he sets the thing down is named for the turn it waited for and for its end at the brink of the setting down, and its face is not in the middle of his view for long enough; one begun as he takes it up is named too soon', () => {
    const log = run.performer.wayLooks?.log ?? [];
    const dt = world.tickSeconds;
    const late = log.map((one) => { if (one.kind !== 'held') return one; const to = carry.spans.find((s) => s.from <= one.tick && one.tick <= s.to)?.to ?? one.until; return { ...one, tick: to - 4, until: to }; });
    const soon = log.map((one) => { if (one.kind !== 'held') return one; const span = carry.spans.find((s) => s.from <= one.tick && one.tick <= s.to); return { ...one, tick: (span?.from ?? one.tick) + 1, until: (span?.from ?? one.tick) + 1 + (one.until - one.tick) }; });
    const faults = [...heldTimeFaults(world, carry, late), ...carryFaults(world, carry, late)];
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('is let go') && line.includes('before his hands let the thing go'))).toBe(true);
    expect(faults.some((line) => line.includes('it waited for a turn'))).toBe(true);
    expect(faults.some((line) => line.includes('has the middle of his view on its face for'))).toBe(true);
    expect(heldTimeFaults(world, carry, soon).some((line) => line.includes('sooner than it is due'))).toBe(true);
  });

  it('rests his right hand and what it carries low while his head is under the water (the lead\'s notes n3040 of Dec 5, 2026, point 3, and n3030, point 3): at the ticks his eyes are under the water he stands in, until the table\'s next step (then a hand of his reaches into the pool), no hand and no point of what the right hand carries stands in his frame above the lowest tenth of its height at more than a tenth of them', () => {
    const its = lowLooks.filter((row) => row.where === UNDER_WHERE && row.still);
    const high = its.filter((row) => [...handEnds(row.left), ...handEnds(row.right), ...(row.holds ? toolPoints(row.right) : [])].some((at) => { const f = framed(world, row.head, at); return inFrame(f) && f.y > -1 + 2 / 10; }));
    console.info(`the whole take, under the water: his eyes are under, at the step they went under at, at ${its.length} ticks (${its[0]?.tick} to ${its[its.length - 1]?.tick}); the right hand ${its.some((row) => row.holds) ? 'holds a thing' : 'holds nothing'}; a hand or what it carries stands above the lowest tenth of his frame at ${high.length} of them${high.length === 0 ? '' : ` (${high[0].tick} to ${high[high.length - 1].tick})`}.`);
    expect(its.length).toBeGreaterThan(Math.round(1 / world.tickSeconds));
    expect(its.some((row) => row.holds)).toBe(true);
    expect(lowFaults(its)).toEqual([]);
  });

  it('looks into the pool with his head under the water, and not long (the lead\'s note n2440, point 2, faults 1, 2, 4 and 5): his eyes are under for 12 s at most; each second shows a sunken thing; the furthest sunken thing stands in the middle third of his view before his hand closes; his head turns no faster than 103.5 degrees a second; and through the pull the ring stands within the middle third of his view, where it lay and where the scene has it', () => {
    for (const line of poolSeconds(world, pool)) console.info(`the whole take, under the water: ${line}.`);
    const most = pool.rows.reduce((a, b) => (b.dps > a.dps ? b : a));
    const pull = pool.rows.filter((row) => row.pull !== null);
    console.info(`the whole take: his eyes are under the water from tick ${pool.rows[0].tick} to ${pool.rows[pool.rows.length - 1].tick}, ${(pool.rows.length * world.tickSeconds).toFixed(2)} s; his fastest head turn there, ${most.dps.toFixed(1)} degrees a second at tick ${most.tick}; a hand that closed under the water is closed from tick ${pull[0]?.tick} to ${pull[pull.length - 1]?.tick} on \`${pool.gripped}\`; the furthest sunken thing, ${pool.furthest}, first in the middle third at tick ${pool.furthest === null ? undefined : pool.firstThird.get(pool.furthest)}.`);
    expect(poolFaults(world, pool)).toEqual([]);
    expect(pool.rows[pool.rows.length - 1].tick - pool.rows[0].tick).toBe(pool.rows.length - 1);
  });

  it('looks back into the hall as it comes down, as the picture of the escape inside looks, going on backward and never standing (references/approved, the picture of the escape inside; the lead\'s notes n3040, point 3, and n3045, point 1: the part furthest from its approved picture; n3030, point 1): where a picture of the unit was taken beside his way, looking back along it, what it looks at (the end of its line of sight in its own area) stands in the middle third of his frame for a shortest look on end as he goes by where it was taken (within a step of it), and his feet go on at every tick of it; a copy of the record in which his head stays on his way fails, and so does one in which he stands for the look', () => {
    for (const run of backRuns(world, back.rows)) console.info(`the whole take, the look back: in \`${run.unit}\` what the picture looks at stands in the middle third of his frame at ${run.rows.length} ticks on end (${run.rows[0]?.tick} to ${run.rows[run.rows.length - 1]?.tick}, ${(run.rows.length * world.tickSeconds).toFixed(2)} s); his feet ${Math.min(...run.rows.map((row) => row.far)).toFixed(2)} m from where it was taken at the nearest, and they go ${(Math.min(...run.rows.map((row) => row.went)) / world.tickSeconds).toFixed(2)} m a second at the least.`);
    expect(backFaults(world, back.rows)).toEqual([]);
    expect(backRuns(world, back.rows).length).toBeGreaterThan(0);
    const ahead = backFaults(world, back.rows.map((row) => ({ ...row, mid: false })));
    console.info(`the whole take's record, his head on his way: ${ahead.join('; ')}`);
    expect(ahead.length).toBe(backRuns(world, back.rows).length);
    expect(ahead.every((line) => line.includes('not a shortest look'))).toBe(true);
    const stands = backFaults(world, back.rows.map((row) => ({ ...row, went: 0 })));
    console.info(`the whole take's record, his feet still: ${stands.join('; ')}`);
    expect(stands.length).toBe(backRuns(world, back.rows).length);
    expect(stands.every((line) => line.includes('he stands still for his look back'))).toBe(true);
  });

  it('goes under where the picture of the pool was taken from, and looks as it looks (references/approved, the picture under the water; the lead\'s notes n3040 and n3045: the part furthest from its approved picture first): his eyes are within performer.build.passWithinM of the camera\'s place, with what the picture looks at in the middle third of his view, for a shortest look at least, and that look is his first under the water; a copy of the record in which his eyes are a step further from that place fails, and so does one in which that look comes a shortest look later', () => {
    const run = poolViewRun(pool.rows);
    const near = pool.rows.filter((row) => row.view !== null).reduce((a, b) => ((b.view as { far: number }).far < (a.view as { far: number }).far ? b : a), pool.rows[0]);
    console.info(`the whole take, under the water: his eyes are within ${n.passWithinM} m of where the picture was taken from, with what it looks at in the middle third of his view, at ${run?.ticks ?? 0} ticks in one run from tick ${run?.from ?? -1} (${((run?.ticks ?? 0) * world.tickSeconds).toFixed(2)} s; ${(((run?.from ?? 0) - pool.rows[0].tick) * world.tickSeconds).toFixed(2)} s after his eyes went under at tick ${pool.rows[0].tick}); nearest to it at tick ${near.tick}, ${(near.view?.far ?? -1).toFixed(2)} m.`);
    expect(poolViewFaults(world, pool.rows)).toEqual([]);
    const step = world.sources.config.walk.stepLengthM;
    const away = poolViewFaults(world, pool.rows.map((row) => ({ ...row, view: row.view === null ? null : { ...row.view, far: row.view.far + step } })));
    console.info(`the whole take's record, his eyes a step further from the picture's place: ${away.join('; ')}`);
    expect(away.length).toBe(1);
    expect(away[0].includes('where the picture of the place was taken from')).toBe(true);
    const wait = Math.round(n.lookSeconds[0] / world.tickSeconds) + 1;
    const first = run?.from ?? 0;
    const late = poolViewFaults(world, pool.rows.map((row) => (row.tick < first + wait ? { ...row, view: row.view === null ? null : { ...row.view, mid: false } } : row)));
    console.info(`the whole take's record, the picture's look a shortest look later: ${late.join('; ')}`);
    expect(late.length).toBe(1);
  });

  it('holds the look of the picture taken under the water for a shortest look, his head at rest (references/approved, the picture under the water; the deputy\'s note n3048, point 2: the worst fault beside its picture): his eyes are within performer.build.passWithinM of the camera\'s place and his look rests on what the picture looks at, no further off it than performer.build.idleHeadDeg, at a shortest look\'s ticks on end; a copy of the record in which his look leaves it after half a shortest look fails', () => {
    const run = poolHeldRun(pool.rows);
    console.info(`the whole take, under the water: his look rests on what the picture looks at (within ${n.idleHeadDeg} degrees, his eyes within ${n.passWithinM} m of its place) at ${run?.ticks ?? 0} ticks on end from tick ${run?.from ?? -1} (${((run?.ticks ?? 0) * world.tickSeconds).toFixed(2)} s); his eyes are under the water at ${pool.rows.length} ticks (${(pool.rows.length * world.tickSeconds).toFixed(2)} s).`);
    expect(poolHeldFaults(world, pool.rows)).toEqual([]);
    const half = Math.round(n.lookSeconds[0] / world.tickSeconds / 2);
    const [first, last] = [run?.from ?? 0, (run?.from ?? 0) + (run?.ticks ?? 0) - 1];
    const soon = poolHeldFaults(world, pool.rows.map((row) => (row.tick >= first + half && row.tick <= last ? { ...row, view: row.view === null ? null : { ...row.view, off: row.view.off + n.idleHeadDeg } } : row)));
    console.info(`the whole take's record, his look off the picture's after half a shortest look: ${soon.join('; ')}`);
    expect(soon.length).toBe(1);
    expect(soon[0].includes('not a shortest look')).toBe(true);
  });

  it('bends to the thing a picture was taken close to, as near as the place lets him and no nearer than the lead allows (references/approved, the picture of the idol, close; the deputy\'s note n3099: "BUILD the bend, 0.33 to 0.42 of frame height, and no step past 0.42 without the lead\'s word"): his look rests on the idol with it the allowed share of his frame\'s height, to two places, for a shortest look on end, and at no tick his look rests on it does it take more; a copy of the record with the thing as small as it stood at the least while he stood by it, and a copy with it a fiftieth of the frame larger, are each named', () => {
    const run = closeHeldRun(closeBy.rows);
    const rested = closeBy.rows.filter((row) => row.off <= n.idleHeadDeg);
    const most = rested.reduce((a, row) => Math.max(a, row.share), 0);
    const held = run === null ? [] : closeBy.rows.filter((row) => row.tick >= run.from && row.tick < run.from + run.ticks);
    console.info(`the whole take, the thing a picture was taken close to (\`${closeBy.rows[0]?.thing ?? ''}\`): ${closeBy.rows.length} ticks with him standing by it, his look resting on it at ${rested.length} of them, it ${most.toFixed(4)} of his frame's height at the most there; ${(CLOSE_SHARE_MOST - CLOSE_NEAR).toFixed(3)} or more at ${run?.ticks ?? 0} ticks on end from tick ${run?.from ?? -1} (${((run?.ticks ?? 0) * world.tickSeconds).toFixed(2)} s), his eyes ${Math.min(...held.map((row) => row.far)).toFixed(3)} to ${Math.max(...held.map((row) => row.far)).toFixed(3)} m from its middle.`);
    expect(closeFaults(world, closeBy.rows)).toEqual([]);
    const standing = closeBy.rows.reduce((a, row) => Math.min(a, row.share), Infinity);
    const small = closeFaults(world, closeBy.rows.map((row) => ({ ...row, share: Math.min(row.share, standing) })));
    console.info(`the whole take's record, the thing as small as it stood at the least while he stood by it (${standing.toFixed(3)}): ${small.join('; ')}`);
    expect(small.length).toBe(1);
    expect(small[0].includes('not a shortest look')).toBe(true);
    const large = closeFaults(world, closeBy.rows.map((row) => ({ ...row, share: row.share + 1 / 50 })));
    console.info(`the whole take's record, the thing a fiftieth of the frame larger: ${large.join('; ')}`);
    expect(large.length).toBe(1);
    expect(large[0].includes('a step past what the lead allows')).toBe(true);
  });

  it('a broken copy fails: a performer who, once his eyes are under, no longer knows of the water he stands in looks about him as he does in the air, and each is named: the time under, the seconds that show no sunken thing, the head\'s turn, and the ring outside the middle third through the pull; and a copy of the kept take\'s record (not a second performance) in which the furthest thing never stands in the middle is named for it', () => {
    class Enough extends Error {}
    const watch = poolWatch(world);
    let his: Performed['performer'] | null = null;
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (watch.under(state) && his !== null) his.surfaceAt = () => null;
        if (watch.rows.length > 0 && !watch.under(state)) throw new Enough();
      }, (performer) => { his = performer; });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = poolFaults(world, watch);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes(`over ${UNDER_MOST_S} s`))).toBe(true);
    expect(faults.some((line) => line.includes('shows no sunken thing'))).toBe(true);
    // The furthest thing never in the middle: shown on a copy of the record of the kept take with the ticks of that
    // thing in the middle third taken away, not on this second performance. Which thing is the furthest is read at
    // the tick his eyes go under, and a performer who looks about as he does in the air may chance on it at
    // another tick of the take (the lead's note n2620: nothing of his holds only at one tick).
    const never = poolFaults(world, { rows: pool.rows, firstThird: new Map<string, number>(), furthest: pool.furthest, gripped: pool.gripped });
    console.info(`the whole take's record, the furthest thing never in the middle: ${never.join('; ')}`);
    expect(never.length).toBe(1);
    expect(never[0].includes('does not stand in the middle third of his view before his hand closes')).toBe(true);
    expect(faults.some((line) => line.includes('degrees a second at tick'))).toBe(true);
    expect(faults.some((line) => line.includes('stands outside the middle third of his view'))).toBe(true);
  }, NO_CLOCK);

  it('glances at the nearer of the two as they make off, from the boat (the lead\'s note n2450, point 3): while it makes off the middle of its body stands within the middle third of his view, with no solid of the world between, for 30 ticks at least; his head turns under 103.5 degrees a second, to it and back; and once it is under he looks back at what the last stop names. The lead\'s note n2485, points 1 and 2: no thing he carries lies over that middle before it begins to go under, and he does not look on as it goes under', () => {
    const off = glance.rows.filter((row) => row.shows);
    const mid = off.filter((row) => row.mid && row.clear);
    const most = glance.rows.reduce((a, b) => (b.dps > a.dps ? b : a));
    const under = glance.rows.find((row) => !row.shows);
    console.info(`the whole take: the two make off from tick ${glance.rows[0]?.tick}; the nearer (animal ${glance.line} of the state) is under at tick ${under?.tick}; the middle of its body within the middle third of his view and nothing between at ${mid.length} of ${off.length} ticks, ${mid[0]?.tick} to ${mid[mid.length - 1]?.tick}, ${mid.filter((row) => !row.sinks).length} of them before it begins to go under (tick ${off.find((row) => row.sinks)?.tick}); within the middle third at ${off.filter((row) => row.mid).length}, of which behind a solid ${off.filter((row) => row.mid && !row.clear).length} (${[...new Set(off.filter((row) => row.mid).flatMap((row) => row.across))].join(', ') || 'none'}); his fastest head turn from tick ${glance.rows[0]?.tick} on, ${most.dps.toFixed(1)} degrees a second at tick ${most.tick}; what the last stop names is back in his view from tick ${glance.rows.filter((row) => !row.shows && !row.back).pop()?.tick ?? under?.tick} on, to the last tick ${glance.rows[glance.rows.length - 1]?.tick}.`);
    const floats = mid.filter((row) => !row.sinks);
    const sinking = off.filter((row) => row.sinks);
    console.info(`the whole take: a thing he carries lies over the middle of its body at ${floats.filter((row) => row.over.length > 0).length} of those ${floats.length} ticks before it begins to go under, and at ${off.filter((row) => row.over.length > 0).length} of the ${off.length} it makes off; as it goes under (${sinking.length} ticks) that middle stands in the middle third of his view at ${sinking.filter((row) => row.mid).length}, the last of them tick ${sinking.filter((row) => row.mid).pop()?.tick}.`);
    expect(glanceFaults(glance)).toEqual([]);
  });

  it('looks where the picture of the causeway steps looks as he climbs past the height it was taken at, the disc in both hands (world/layout.json: that picture was taken 1.5 m over his eyes in the shallows; the deputy\'s note n3048, point 2: "Take the worst fault you can see in your part beside its picture, mend it"): the picture\'s line of sight stands in the middle quarter of his view at more than half of the ticks of that climb', () => {
    console.info(`the whole take: ${climbLook.shots.length} picture(s) taken from more than a step over his eyes at the stop beside it; ${climbLook.shots.map((_shot, k) => { const its = climbLook.rows.filter((row) => row.shot === k); const mid = its.filter((row) => row.mid); return `picture ${k}: his eyes pass its height, before its camera and going its way, at ${its.length} ticks${its.length > 0 ? ` (${its[0].tick} to ${its[its.length - 1].tick})` : ''}, its line of sight in the middle quarter of his view at ${mid.length}${mid.length > 0 ? ` (${mid[0].tick} to ${mid[mid.length - 1].tick})` : ''}`; }).join('; ')}`);
    expect(climbLookFaults(climbLook)).toEqual([]);
  });

  it('a broken copy fails: a performer who owes no picture a look on his way keeps his eyes on the steps before his feet as he climbs, and is named: the picture\'s line of sight stands in the middle quarter of his view at too few ticks', () => {
    class Enough extends Error {}
    const watch = climbLookWatch(world);
    // Until a longest look after the last tick of the kept take at which his eyes pass such a height.
    const last = (climbLook.rows[climbLook.rows.length - 1]?.tick ?? 0) + Math.round(n.lookSeconds[1] / world.tickSeconds);
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (state.tick > last) throw new Enough();
      }, (performer) => { Object.defineProperty(performer, 'owedViews', { get: () => [], set: () => undefined }); });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = climbLookFaults(watch);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('picture 0 of those he climbs to') && line.includes('not at more than half'))).toBe(true);
  }, NO_CLOCK);

  it('a second broken copy fails: a performer who goes straight for the end of a way he is given to keep to (he cuts its corner at the foot of the flight) climbs slantwise beside the middle of the way the picture looks along, and is named: his eyes stand more than half his own width beside the picture\'s line of sight (the deputy\'s picture note of Dec 7, 2026, 11:16 PM MT: "the way runs off to the left of the frame where the picture has it centred on the door")', () => {
    class Enough extends Error {}
    const watch = climbLookWatch(world);
    const last = (climbLook.rows[climbLook.rows.length - 1]?.tick ?? 0) + Math.round(n.lookSeconds[1] / world.tickSeconds);
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (state.tick > last) throw new Enough();
      }, (performer) => {
        const walk = performer.walk.bind(performer);
        performer.walk = (points, ask = {}) => (ask.onLine === true ? walk(points.slice(-1), { ...ask, onLine: false }) : walk(points, ask));
      });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const high = climbLook.rows.filter((row) => row.mid).reduce((x, y) => (y.upM < x.upM ? y : x));
    const faults = climbLookFaults(watch);
    console.info(`the whole take: at tick ${high.tick}, his eyes ${high.upM.toFixed(2)} m from the height the picture was taken at, they stand ${high.offM.toFixed(2)} m beside its line of sight; broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('picture 0 of those he climbs to') && line.includes('beside the picture\'s line of sight') && line.includes('runs aslant'))).toBe(true);
  }, NO_CLOCK);

  it('makes his standing look for the picture of the causeway steps from under the place it was taken from, a step and a half aside of the stop at which he finds the disc (world/layout.json: from the stop a third of the near right head is in his frame, from under the camera both near heads stand as in the picture; the deputy\'s note n3048, point 2: "Take the worst fault you can see in your part beside its picture, mend it"), and then comes to the stop', () => {
    console.info(`the whole take: ${asideLook.shots.length} picture(s) taken beside a stop and off his way; ${asideLook.shots.map((shot, k) => { const its = asideLook.rows.filter((row) => row.shot === k); return `picture ${k} (the stop ${shot.stopM.toFixed(2)} m from its place): ${its.length} standing ticks with what it looks at in the middle quarter of his view${its.length > 0 ? `, from tick ${its[0].tick}, his feet ${its[0].offM.toFixed(2)} m from under its place at the first and ${its[its.length - 1].offM.toFixed(2)} m at the last (tick ${its[its.length - 1].tick})` : ''}`; }).join('; ')}`);
    expect(asideLookFaults(asideLook)).toEqual([]);
  });

  it('a broken copy fails: a performer who knows no place a picture was taken from makes that look from the stop, and is named: his feet stand too far from under the place the picture was taken from', () => {
    class Enough extends Error {}
    const watch = asideLookWatch(world);
    // Until a longest look after the last such tick of the kept take.
    const last = (asideLook.rows[asideLook.rows.length - 1]?.tick ?? 0) + Math.round(n.lookSeconds[1] / world.tickSeconds);
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (state.tick > last) throw new Enough();
      }, (performer) => { Object.defineProperty(performer, 'owedViews', { get: () => [], set: () => undefined }); });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = asideLookFaults(watch);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('picture 0 of those taken beside a stop and off his way') && line.includes('from under the place it was taken from'))).toBe(true);
  }, NO_CLOCK);

  it('turns to the alligator that comes up on the water behind his back as he stands to put his tools away at the crossing (config/showcase.json, the big alligator: "its eyes shine once more in the crossing, off to one side"): where one glides nearer while he stands, for twice a least look or longer, its nose stands in the middle third of his view for a least look at the least', () => {
    const places = [...new Set(comesUp.rows.map((row) => row.at))];
    console.info(`the whole take: an alligator glides nearer on the water of the place he stands in, within the fog's reach, while he stands: ${places.map((at) => { const its = comesUp.rows.filter((row) => row.at === at); const mid = its.filter((row) => row.mid); return `\`${at}\` ${its.length} ticks from ${its[0].tick} to ${its[its.length - 1].tick}, its nose in the middle third of his view at ${mid.length}${mid.length > 0 ? ` (${mid[0].tick} to ${mid[mid.length - 1].tick})` : ''}`; }).join('; ')}.`);
    expect(comesUpFaults(comesUp.rows)).toEqual([]);
  });

  it('a broken copy fails: a performer who does not know of the alligators looks on at what lies before him as one comes up behind his back, and is named: its nose stands in the middle third of his view at too few ticks', () => {
    class Enough extends Error {}
    const watch = comesUpWatch(world);
    // Until the table has left the state at which the last of them came up in the kept take.
    const at = comesUp.rows[comesUp.rows.length - 1]?.at;
    let stood = false;
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (state.walker.table.at === at) stood = true;
        else if (stood) throw new Enough();
      }, (performer) => { performer.alligators = () => []; });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = comesUpFaults(watch.rows);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes(`\`${at}\``) && line.includes('at 0 of them') && line.includes('ticks of a least look'))).toBe(true);
  }, NO_CLOCK);

  it('rests the hand at his right low, the blade hanging, while he stands and looks down at an alligator that shows itself on the water under him (the lead\'s note n3030, point 3: "hands and what they carry rest low; at most a tip shows at the frame\'s lower edge"; the deputy\'s note n3048, point 2: "Take the worst fault you can see in your part beside its picture, mend it")', () => {
    const spans: [number, number][] = [];
    for (const row of shownLow.rows) { const last = spans[spans.length - 1]; if (last !== undefined && last[1] === row.tick - 1) last[1] = row.tick; else spans.push([row.tick, row.tick]); }
    console.info(`the whole take: he stands, a thing in the hand at his right, and looks down at an alligator that shows itself, its nose in the middle third of his view, at ${shownLow.rows.length} ticks: ${spans.map(([from, to]) => `${from} to ${to}`).join(', ')}`);
    expect(shownLowFaults(shownLow.rows)).toEqual([]);
  });

  it('a broken copy fails: a performer whose hand at his right never goes lower than its rest is named: at his look down at the alligator the hand, or what it carries, stands in his frame, it does not rest low', () => {
    class Enough extends Error {}
    const watch = shownLowWatch(world);
    // Until a longest look after the last such tick of the kept take.
    const last = (shownLow.rows[shownLow.rows.length - 1]?.tick ?? 0) + Math.round(n.lookSeconds[1] / world.tickSeconds);
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (state.tick > last) throw new Enough();
      }, (performer) => { Object.defineProperty(performer.lowered, pictured.right, { get: () => 0, set: () => undefined }); });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = shownLowFaults(watch.rows);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('at his look down at the alligator that shows itself') && line.includes('it does not rest low'))).toBe(true);
  }, NO_CLOCK);

  it('rests the hand at his right low, the blade hanging, at two more of his looks down from a stand: at the water before his feet at the foot of a climb down, and at the thing he takes last on his way in, by turns with his looks about him, and there it stays down until what it holds is put away (the lead\'s note n3030, point 3: "hands and what they carry rest low; at most a tip shows at the frame\'s lower edge")', () => {
    const spansOf = (rows: typeof lowLooks): string => { const spans: [number, number][] = []; for (const row of rows) { const last = spans[spans.length - 1]; if (last !== undefined && last[1] === row.tick - 1) last[1] = row.tick; else spans.push([row.tick, row.tick]); } return spans.map(([from, to]) => `${from} to ${to}`).join(', '); };
    const taken = downLow.taken();
    console.info(`the whole take: he stands, a thing in the hand at his right, his look so far down that the flat lies over the upper edge of his frame: at ${WATER_AT_FOOT} at ${downLow.foot.length} ticks: ${spansOf(downLow.foot)}; at ${THING_TAKEN} (\`${downLow.last.step}\`, taken at tick ${downLow.last.tick}), a thing in each hand, at ${taken.length} ticks: ${spansOf(taken)}; and after the last of those, the hand at his left empty, until what the hand at his right holds is put away, at ${downLow.away().length} ticks: ${spansOf(downLow.away())}`);
    expect([...downLowFaults(downLow.foot, WATER_AT_FOOT), ...downLowFaults(taken, THING_TAKEN), ...awayFaults(downLow.away())]).toEqual([]);
  });

  it('a broken copy fails: a performer whose hand at his right never goes lower than its rest is named at his look down at the water at the foot of a climb down, the hand, or what it carries, stands in his frame, it does not rest low; and before the thing in it is put away it stands there again. At the thing he takes last on his way in he bends to it (the deputy\'s note n3099 of Dec 8, 2026, 9:53 AM MT) and a hand at its rest stands under his frame: there the kept take\'s rows with the hand held an arm before his eyes are named', () => {
    class Enough extends Error {}
    const watch = downLowWatch(world);
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        // Until a longest look after the tick of the kept take at which he took it.
        if (state.tick > downLow.last.tick + Math.round(n.lookSeconds[1] / world.tickSeconds)) throw new Enough();
      }, (performer) => { Object.defineProperty(performer.lowered, pictured.right, { get: () => 0, set: () => undefined }); });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = [...downLowFaults(watch.foot, WATER_AT_FOOT), ...downLowFaults(watch.taken(), THING_TAKEN), ...awayFaults(watch.away())];
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes(`at his look down at ${WATER_AT_FOOT}`) && line.includes('it does not rest low'))).toBe(true);
    // Bent to the thing, his look lies almost flat: a hand at its rest stands under his frame (MEASURED Dec 8, 2026, 10:45 AM MT), so the hand's rest alone is not named there. That part is broken by its rows.
    const lifted = downLowFaults(downLow.taken().map((row) => { const ahead = turnedBy([0, 0, -1], row.head.q); return { ...row, right: { p: [row.head.p[0] + ahead[0] * n.armReachM, row.head.p[1] + ahead[1] * n.armReachM, row.head.p[2] + ahead[2] * n.armReachM] as Vec3, q: row.right.q } }; }), THING_TAKEN);
    console.info(`the whole take, its rows at the thing he takes last, the hand held an arm before his eyes: ${lifted.join('; ')}`);
    expect(lifted.some((line) => line.includes(`at his look down at ${THING_TAKEN}`) && line.includes('it does not rest low'))).toBe(true);
    expect(faults.some((line) => line.includes('before he puts away what the hand at his right holds') && line.includes('it comes up between its low rest and where the thing rides'))).toBe(true);
  }, NO_CLOCK);

  it('takes the thing he takes last on his way in with the hand that has just put its tool away, from where the tool rides: between the two that hand does not come up to its rest and lie across the lower edge of his look down at the thing (the lead\'s note n3030, point 3: "hands and what they carry rest low; at most a tip shows at the frame\'s lower edge"; the deputy\'s note n3048, point 2: "Take the worst fault you can see in your part beside its picture, mend it")', () => {
    const rows = downLow.empty();
    const high = rows.filter((row) => handEnds(row.right).some((at) => { const f = framed(world, row.head, at); return inFrame(f) && f.y > -1 + 2 / 10; }));
    console.info(`the whole take: at \`${downLow.last.step}\` he stands looking down at ${THING_TAKEN}, the hand at his right empty, at ${rows.length} ticks, ${rows[0]?.tick} to ${rows[rows.length - 1]?.tick}, and takes it at tick ${downLow.last.tick}; a point of that hand stands in his frame above the lowest tenth of its height at ${high.length} of them, ${high[0]?.tick} to ${high[high.length - 1]?.tick} (a least look lasts ${Math.round(n.lookSeconds[0] / world.tickSeconds)} ticks)`);
    expect(emptyFaults(rows)).toEqual([]);
  });

  it('a broken copy fails: a performer whose hand sets out for its rest whenever it lets go of a thing is named at the thing he takes last on his way in: the hand at his right comes up to its rest between where its tool rides and the thing it takes', () => {
    class Enough extends Error {}
    const watch = downLowWatch(world);
    // The same take until the first tick after his last look down at the thing with a thing in each hand: broken from there.
    const from = downLow.away()[0]?.tick ?? Infinity;
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        // Until a longest look after the tick of the kept take at which he took it.
        if (state.tick > downLow.last.tick + Math.round(n.lookSeconds[1] / world.tickSeconds)) throw new Enough();
      }, (performer) => { const grip = performer.grip.bind(performer); performer.grip = (hand, closed) => { grip(hand, closed); if (!closed && performer.state.tick >= from) performer.reach(hand, null); }; });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = emptyFaults(watch.empty());
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('after it has put away what it held') && line.includes('it comes up to its rest between where the thing rides and the thing it takes'))).toBe(true);
  }, NO_CLOCK);

  it('keeps the hand at his left low, empty as it is, while he looks down at the thing he takes last on his way in and at it in his hand: its fingers do not come up into the lower left corner of that look (the lead\'s note n3030, point 3: "hands and what they carry rest low; at most a tip shows at the frame\'s lower edge"; the deputy\'s note n3048, point 2: "Take the worst fault you can see in your part beside its picture, mend it")', () => {
    const rows = downLow.left();
    const high = rows.filter((row) => handEnds(row.left).some((at) => { const f = framed(world, row.head, at); return inFrame(f) && f.y > -1 + 2 / 10; }));
    console.info(`the whole take: after the hand at his right has put away what it held at \`${downLow.last.step}\` he stands looking down, the hand at his left empty, at ${rows.length} ticks, ${rows[0]?.tick} to ${rows[rows.length - 1]?.tick} (he takes ${THING_TAKEN} at tick ${downLow.last.tick}); a point of the hand at his left stands in his frame above the lowest tenth of its height at ${high.length} of them${high.length > 0 ? `, ${high[0].tick} to ${high[high.length - 1].tick}` : ''} (a least look lasts ${Math.round(n.lookSeconds[0] / world.tickSeconds)} ticks)`);
    expect(leftLowFaults(rows)).toEqual([]);
  });

  it('a broken copy fails: a performer whose hand at his left is never lowered is named at the thing he takes last on his way in: its fingers lie in the corner of his look down', () => {
    class Enough extends Error {}
    const watch = downLowWatch(world);
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        // Until two longest looks after the tick of the kept take at which he took it.
        if (state.tick > downLow.last.tick + 2 * Math.round(n.lookSeconds[1] / world.tickSeconds)) throw new Enough();
      }, (performer) => { Object.defineProperty(performer.lowered, pictured.left, { get: () => 0, set: () => undefined }); });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = leftLowFaults(watch.left());
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('the hand at his left stands empty in his frame above the lowest tenth') && line.includes('it comes up to its rest and lies in the corner of his look'))).toBe(true);
  }, NO_CLOCK);

  it('rests the hand at his right low, with what it carries, while he stands and the hand at his left puts away what it holds: the blade does not stand up into the look that rests on the place before him for as long (the lead\'s note n3030, point 3: "hands and what they carry rest low; at most a tip shows at the frame\'s lower edge"; the deputy\'s note n3048, point 2: "Take the worst fault you can see in your part beside its picture, mend it")', () => {
    const least = Math.round(n.lookSeconds[0] / world.tickSeconds);
    console.info(`the whole take: he stands, a thing in the hand at his right, and the hand at his left puts away what it holds at ${beside.lets.length} ticks: ${beside.lets.map((at) => { const span = besideSpan(beside.rows, at); const high = besideHigh(span); return `${at} (\`${span[0]?.where}\`, watched ${span[0]?.tick} to ${span[span.length - 1]?.tick}, that hand or what it carries above the lowest tenth of his frame at ${high.length} ticks${high.length > 0 ? `, ${high[0].tick} to ${high[high.length - 1].tick}` : ''})`; }).join('; ')} (a least look lasts ${least})`);
    expect(besideFaults(beside.rows, beside.lets)).toEqual([]);
  });

  it('a broken copy fails: a performer whose hand at his right is never lowered is named where he stands and puts away what the hand at his left holds: what the other hand carries stands up into his look for as long', () => {
    class Enough extends Error {}
    const watch = besideWatch();
    const last = beside.lets[beside.lets.length - 1] ?? 0;
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        // Until a longest look after the last such tick of the kept take.
        if (state.tick > last + Math.round(n.lookSeconds[1] / world.tickSeconds)) throw new Enough();
      }, (performer) => { Object.defineProperty(performer.lowered, pictured.right, { get: () => 0, set: () => undefined }); performer.pointTo = () => undefined; });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = besideFaults(watch.rows, watch.lets);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('as he stands and the hand at his left puts away what it holds') && line.includes('it does not rest low beside the putting away'))).toBe(true);
  }, NO_CLOCK);

  it('where he stands still the walk lays his head lower for no roof, and the stand he reads from by the edge of a low roof is the floor of the place, clear of the roof by the least the lead ruled (n3386, n3389)', () => {
    const stands = lowRoofRuns(lowRoofs.rows).filter((run) => run.some((row) => row.moved) && run.some((row) => row.outM > 0 && row.outM < READ_STAND_CLEAR_M + n.passWithinM));
    console.info(`the whole take: his feet stand still at ${lowRoofs.rows.length} ticks, at ${lowRoofs.rows.filter((row) => row.sunkM > 0).length} of them with his head laid lower for a roof; stands through which the table goes on, by the edge of a roof lower than his standing eyes: ${stands.map((run) => `ticks ${run[0].tick} to ${run[run.length - 1].tick} (${run.length}), to \`${run[run.length - 1].at}\`, ${Math.min(...run.map((row) => row.outM)).toFixed(3)} m outside \`${run[0].roof}\`, ${Math.max(...run.map((row) => row.floorOverM)).toFixed(3)} m over the floor of the place`).join('; ') || 'none'} (the least ruled: ${READ_STAND_CLEAR_M} m)`);
    expect(stands.length).toBeGreaterThan(0);
    expect(lowRoofFaults(lowRoofs.rows)).toEqual([]);
  });

  it('a broken copy fails: a performer who knows of no roof reads from the end of the raised floor, under the edge of the low roof, and is named twice: the walk lays his standing head lower, and his stand is not clear of the roof', () => {
    class Enough extends Error {}
    const watch = lowRoofWatch(world);
    const least = Math.round(n.lookSeconds[0] / world.tickSeconds);
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        // Until he has stood a least look's time with his head laid lower, after the stand through which the table went on.
        const row = watch.rows[watch.rows.length - 1];
        if (row !== undefined && row.tick === state.tick && row.sunkM > 0 && watch.rows.some((r) => r.moved && r.outM < READ_STAND_CLEAR_M) && watch.rows.filter((r) => r.sunkM > 0).length >= least) throw new Enough();
      }, (performer) => { performer.roofs = () => []; });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = lowRoofFaults(watch.rows);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('the walk lays his head lower for a roof') && line.includes("he stands with his head in a roof's line"))).toBe(true);
    expect(faults.some((line) => line.includes("outside the roof's plan, less than"))).toBe(true);
  }, NO_CLOCK);

  it('a broken copy fails: a performer who does not know of the alligators keeps his look where it was as the two make off, and is named: the nearer of the two never stands in the middle third of his view', () => {
    class Enough extends Error {}
    const watch = glanceWatch(world);
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (watch.rows.filter((row) => !row.shows && row.back).length >= GLANCE_LEAST_TICKS) throw new Enough();
      }, (performer) => { performer.alligators = () => []; });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = glanceFaults(watch);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('stands in the middle third of his view, with nothing between, at 0 of the'))).toBe(true);
  }, NO_CLOCK);

  it('a broken copy fails: a performer whose carrying hand stays at its place, and who does not see the animal begin to go under, is named twice: the thing he carries lies over the middle of its body, and he looks on as it goes under', () => {
    class Enough extends Error {}
    const watch = glanceWatch(world);
    const numbers = alligatorNumbers(world);
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (watch.rows.filter((row) => !row.shows && row.back).length >= GLANCE_LEAST_TICKS) throw new Enough();
      }, (performer) => {
        // The hand is never lowered: what is written to it is dropped.
        performer.lowered = new Proxy({ main: 0, other: 0 }, { set: () => true });
        // He takes an animal that still shows to lie as deep as he first saw it.
        const real = performer.alligators.bind(performer);
        const first = new Map<number, number>();
        performer.alligators = () => real().map((animal, k) => {
          if (!first.has(k)) first.set(k, animal.deepM);
          return shows(animal, numbers) ? { ...animal, deepM: first.get(k) as number } : animal;
        });
      });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = glanceFaults(watch);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('lies over the middle of its body at'))).toBe(true);
    expect(faults.some((line) => line.includes('he looks on as it goes under'))).toBe(true);
  }, NO_CLOCK);

  it('looks ahead along the boat\'s way at the take\'s start, and the way the picture of the landing looks where the boat lies still (the lead\'s notes n2620, point 3, and n2750, ruling b): the boat\'s way stands in the middle quarter of his view within the ease and the settling of his head after the start, and for no less than that long; as the boat carries him the line of the first area\'s camera, carried from his own eyes, stands there for no look of its own (less than the shortest of performer.build.lookSeconds); where the boat lies still it stands there for no less than a longest look before his first step, and first within a longest look', () => {
    const dt = run.performer.dt;
    console.info(`the whole take: the boat's way stands in the middle quarter of his view for ${(boatLook.ahead * dt).toFixed(2)} s (${boatLook.ahead} ticks) from tick ${boatLook.aheadFirst}; as the boat carries him in the way the picture of the landing looks stands there for ${(boatLook.ticks * dt).toFixed(1)} s at the longest (from tick ${boatLook.first}); the boat lies still at tick ${boatLook.restAt}, and it stands there for ${(boatLook.rest * dt).toFixed(1)} s before his first step, first at tick ${boatLook.restFirst}.`);
    expect(boatLookFaults(boatLook, dt)).toEqual([]);
  });

  it('a broken copy fails: a performer who, at the landing, looks to his side at every tick until his first step is named: his look at the start is not ahead, and the look of the picture is not held where the boat lies still; and copies of the kept take\'s record (not second performances) are named: the picture\'s look held for a longest look as the boat carries him in, the look ahead a tick late, the look at the rest a tick late', () => {
    class Enough extends Error {}
    const watch = boatLookWatch(world);
    let him: { gaze: unknown } | null = null;
    try {
      perform(world, n.landingTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (watch.stepped) throw new Enough();
        // Broken: his look is held on a point far off to the side of where the picture looks (the picture looks along z; this lies along x).
        if (him !== null) him.gaze = [state.walker.head.p[0] + LANTERN_LOOK_M, state.walker.head.p[1], state.walker.head.p[2]];
      }, (performer) => { him = performer; performer.gaze = [performer.state.walker.head.p[0] + LANTERN_LOOK_M, performer.state.walker.head.p[1], performer.state.walker.head.p[2]]; });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = boatLookFaults(watch, world.tickSeconds);
    console.info(`the landing take, broken: ${faults.join('; ')}`);
    expect(watch.stepped).toBe(true);
    expect(faults.some((line) => line.includes('before his first step: not'))).toBe(true);
    expect(faults.some((line) => line.includes('his look ahead is not held for'))).toBe(true);
    // Copies of the record of the kept take: the picture's look held as the boat carries him in (what stood before the ruling); the first ticks a tick late.
    const atStart = boatLookFaults({ ...boatLook, ticks: Math.ceil(n.lookSeconds[1] / world.tickSeconds), first: 16 }, world.tickSeconds);
    const lateStart = boatLookFaults({ ...boatLook, aheadFirst: Math.floor((n.aimEaseSeconds + n.headSettleSeconds) / world.tickSeconds) + 1 }, world.tickSeconds);
    const lateRest = boatLookFaults({ ...boatLook, restFirst: boatLook.restAt + Math.floor(n.lookSeconds[1] / world.tickSeconds) + 1 }, world.tickSeconds);
    console.info(`the whole take's record, broken: ${[...atStart, ...lateStart, ...lateRest].join('; ')}`);
    expect(atStart.length).toBe(1);
    expect(atStart[0].includes('is owed where the boat lies still only')).toBe(true);
    expect(lateStart.length).toBe(1);
    expect(lateStart[0].includes('his look is not ahead along the boat\'s way')).toBe(true);
    expect(lateRest.length).toBe(1);
    expect(lateRest[0].includes('is not his first look where the boat lies still')).toBe(true);
  }, NO_CLOCK);

  it('plays the fight\'s acts whatever tick he comes to it at (the lead\'s note n2620, point 2): in the kept take and in a second performance that stands 80 ticks more before its first step, the table has the lantern\'s act of the fight 3 times or more, every hit of the fight counts once, the last of them fells the spider, and no set-back takes him', () => {
    const kept = fightOf(world, run.played.events, run.performer.setBacks);
    const later = fightAgain(world, LATE_TICKS);
    console.info(`the whole take, the fight: the lantern's act ${kept.lights} times, ${kept.hits} hits of ${kept.of}, fallen ${kept.fallen}, ${kept.setBacks} set-backs; begun ${LATE_TICKS} ticks later: the lantern's act ${later.lights} times, ${later.hits} hits of ${later.of}, fallen ${later.fallen}, ${later.setBacks} set-backs.`);
    expect(fightFaults(kept)).toEqual([]);
    expect(fightFaults(later)).toEqual([]);
    expect([later.hits, later.of]).toEqual([kept.hits, kept.of]);
  }, NO_CLOCK);

  it('a broken copy fails: a performer whose hand with the lantern never leaves its rest is named: the table has the lantern\'s act of the fight fewer than 3 times', () => {
    const broken = fightAgain(world, 0, (performer) => { Object.defineProperty(performer.raised, performer.leftHand, { get: () => 0, set: () => undefined }); });
    const faults = fightFaults(broken);
    console.info(`the whole take, the fight, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('the lantern\'s act of the fight'))).toBe(true);
  }, NO_CLOCK);

  it('raises the lantern into the lower left of his view where he stops to look (the lead\'s note n2500, point 1): in each area performer.build.lanternLook names he raises it at one stop to look at least, save where his stop to look is a reading (the lead\'s note n2930, point 3 (1): there the hand at his left stays down); at each raise the lantern (its top, its middle or its foot) stands inside his frame, left of the frame\'s middle and below it, for 2 to 4 s; at no tick of a raise does the lantern lie across the line of his look; while it is fully up and his feet stand his look stays on what he raised it for (the lead\'s note n2610, point 2: the point his look went to stays in the middle half of his view); and the hand that holds it is turned no further from the flat than hands.build.lanternHoldTurnDeg', () => {
    const dt = world.tickSeconds;
    const raises = lanternRaises(lantern);
    const apart = lantern.rows.filter((row) => row.low && !(row.share > 0)).length;
    console.info(`the whole take: the lantern is in a hand at ${lantern.rows.length} ticks of ${lantern.units.join(', ')}; he raises it ${raises.length} times (in the frame, left and below are under 0 and the edges at 1):`);
    for (const raise of raises) console.info(`  from tick ${raise.from}, ${raise.ticks} ticks, in \`${raise.at}\`: in the lower left of his view (its top, its middle or its foot) at ${raise.low} ticks (${(raise.low * dt).toFixed(2)} s), its middle at [${raise.x.toFixed(2)}, ${raise.y.toFixed(2)}] of the frame at its height; across the line of his look at ${raise.across} ticks; his look away from what he raised it for at ${raise.away} of the ${raise.full} ticks it is fully up and his feet stand; the hand turned ${raise.turnDeg.toFixed(1)} degrees from the flat at the most.`);
    console.info(`  apart from the raises the lantern stands in the lower left of his view at ${apart} ticks (the hand at its rest, his look down).`);
    const readsIn = pictured.places.map((place) => place.unit).filter((unit) => pictured.reads.some((row) => row.unit === unit));
    console.info(`  his stop to look is a reading in ${readsIn.map((unit) => `\`${unit}\``).join(', ') || 'no area'}: no raise is asked there, and one is asked in each other area named.`);
    expect(lanternFaults(lantern, dt).filter((line) => line.includes('at no stop to look')).length).toBe(readsIn.filter((unit) => lantern.units.includes(unit)).length);
    expect(lanternFaults(lantern, dt, readsIn)).toEqual([]);
  });

  it('a broken copy fails: a performer who raises the lantern to the middle of his view (the place he is given dropped for one on the line of his look, a hand\'s breadth to its right) and who looks away to his side a second after it is fully up, is named three times at a raise: the lantern lies across the line of his look, it does not stand in the lower left of his view for 2 to 4 s, and his look leaves what he raised it for', () => {
    class Enough extends Error {}
    const dt = world.tickSeconds;
    const watch = lanternWatch(world);
    let him: { raised: Record<'main' | 'other', number>; gaze: unknown } | null = null;
    let fullTicks = 0;
    let aside: Vec3 | null = null;
    try {
      perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
        watch.see(was, inputs, state);
        if (lanternRaises(watch).length > 0 && !(watch.performer !== null && watch.performer.raised.other > 0)) throw new Enough();
        // Broken, too: a second (half of the least the lantern is to be seen) after it is fully up, his look goes 90 degrees to his side and stays there.
        if (him !== null && him.raised.other >= 1) fullTicks += 1;
        if (him !== null && aside === null && fullTicks * dt >= LANTERN_SECONDS[0] / 2) {
          const [qx, qy, qz, qw] = state.walker.head.q;
          const ahead: Vec3 = [-2 * (qx * qz + qw * qy), 0, -(1 - 2 * (qx * qx + qy * qy))];
          aside = [state.walker.head.p[0] - ahead[2] * LANTERN_LOOK_M, state.walker.head.p[1], state.walker.head.p[2] + ahead[0] * LANTERN_LOOK_M];
        }
        if (him !== null && aside !== null) him.gaze = aside;
      }, (performer) => {
        watch.performer = performer;
        him = performer;
        const middle: Vec3 = [-0.05, -sizeOf(world, world.table.tools.find((one) => one.id === handsBuildOf(world).lightThing) as Parameters<typeof sizeOf>[1])[1] / 2, performer.raisedTo[2] || 0.5];
        Object.defineProperty(performer, 'raisedTo', { get: () => middle, set: () => undefined });
      });
    } catch (e) {
      if (!(e instanceof Enough)) throw e;
    }
    const faults = lanternFaults(watch, dt);
    console.info(`the whole take, broken: ${faults.join('; ')}`);
    expect(faults.some((line) => line.includes('the lantern lies across the line of his look at'))).toBe(true);
    expect(faults.some((line) => line.includes('the lantern stands in the lower left of his view for') && line.includes('not 2 to 4 s'))).toBe(true);
    expect(faults.some((line) => line.includes('his look leaves what he raised the lantern for at'))).toBe(true);
  }, NO_CLOCK);

  it('does the acts he stays after at the layout\'s stops (found Dec 7, 2026: in the hall of roots the cut, the lighting of the murals and both stays, 40 s, were made at the hall\'s mouth): where one cut takes two shapes of the scene his feet stand nearest to the one that hangs over the thing of the next act; an act that leaves the table where it stands is not passed over: the light is up before his eyes, on the stop, for a shortest look or more; he stands on the stop the layout\'s way has for it for as many of the shortest looks as the stay has looks; and from there his looks at the thing, half the stay\'s looks or more, never rest twice running at one place', () => {
    const dt = world.tickSeconds;
    for (const cut of stays.cuts) console.info(`the whole take: tick ${cut.tick}, \`${cut.act}\` in \`${cut.at}\` took ${cut.gaps.length} shapes: ${cut.gaps.map((g) => `\`${g.part}\` ${g.gapM.toFixed(2)} m from his feet${g.over === null ? '' : `, over \`${g.over}\``}`).join('; ')}.`);
    for (const stand of stays.stands) console.info(`the whole take: the stay after \`${stand.act}\` in \`${stand.from}\` (${stand.looks} looks): the layout\'s stop ${stand.stop === null ? 'none' : `[${stand.stop.map((v) => v.toFixed(1)).join(', ')}]`}; ${stand.ticks} ticks in the state, ${stand.onStop} of them on the stop (${(stand.onStop * dt).toFixed(1)} s), the light up there for ${(stand.up * dt).toFixed(1)} s; his look rests on the thing from there ${stand.rests.length} times: ${stand.rests.map((r) => `tick ${r.tick} for ${(r.ticks * dt).toFixed(1)} s at [${r.at.map((v) => v.toFixed(2)).join(', ')}]`).join('; ')}.`);
    expect(stays.cuts.length).toBeGreaterThan(0);
    expect(stays.stands.length).toBeGreaterThan(0);
    expect(stayFaults(world, stays)).toEqual([]);
  });

  it('a broken copy fails: copies of the kept take\'s record (not second performances) are named: his feet nearest to the roots that hang over nothing (as he stood until Dec 7, 2026); the light never up on the stop; a tick too few on the layout\'s stop; and every look at the thing at the one place', () => {
    const dt = world.tickSeconds;
    // The cut: the reading of which shape hangs over the next thing handed to the other shape, as if he had stood by that one.
    const wrongRoots = stays.cuts.map((cut) => { const near = [...cut.gaps].sort((a, b) => a.gapM - b.gapM)[0]; return { ...cut, gaps: cut.gaps.map((g) => ({ ...g, over: g === near ? null : near.over })) }; });
    const cutFaults = stayFaults(world, { cuts: wrongRoots, stands: [] });
    // The act passed over: the light never up on the stop.
    const passedOver = stayFaults(world, { cuts: [], stands: stays.stands.map((stand) => ({ ...stand, up: 0 })) });
    // A tick too few on the stop.
    const short = stayFaults(world, { cuts: [], stands: stays.stands.map((stand) => ({ ...stand, onStop: Math.floor((stand.looks * n.lookSeconds[0]) / dt) - 1 })) });
    // Every look at the one place: where the first rested.
    const onePlace = stayFaults(world, { cuts: [], stands: stays.stands.map((stand) => ({ ...stand, rests: stand.rests.map((rest) => ({ ...rest, at: stand.rests[0].at })) })) });
    console.info(`the whole take's record, broken: ${[...cutFaults, ...passedOver, ...short, ...onePlace].join('; ')}`);
    expect(cutFaults.length).toBe(stays.cuts.length);
    expect(cutFaults.every((line) => line.includes('the blade did not go into what covers the thing of the next act'))).toBe(true);
    expect(passedOver.length).toBe(stays.stands.length);
    expect(passedOver.every((line) => line.includes('the light is up for 0.0 s'))).toBe(true);
    expect(short.length).toBe(stays.stands.length);
    expect(short.every((line) => line.includes('he stands on the layout\'s stop for it'))).toBe(true);
    expect(onePlace.length).toBeGreaterThan(0);
    expect(onePlace.every((line) => line.includes('rests where the look before it rested'))).toBe(true);
  });

  it('keeps the hands clear of the world: a hand touches a solid only where an act of the table has it touch that thing, and it is inside none', () => {
    // The lead's ruling 5 of Dec 3, 2026, 6:38 AM MT: each touching is named by its act; a solid no act names, a hand
    // that touches where its tool should, and a hand inside a solid fail it. A hand is inside a solid only where the
    // thing of its act lies within that solid as the world has it: those ticks are counted and said, not failed.
    const named = touch.touchings.filter((t) => t.act !== null);
    const acts = new Set(world.table.areas.flatMap((a) => a.acts).map((a) => `${a.verb} ${a.thing}`));
    for (const t of named) expect(acts.has(t.act as string)).toBe(true);
    const bare = touch.touchings.filter((t) => t.act === null);
    const ticks = (list: typeof bare): number => list.reduce((sum, t) => sum + t.ticks, 0);
    console.info(`the whole take: ${named.length} touchings an act names (${ticks(named)} ticks); ${bare.length} touchings no act names (${ticks(bare)} ticks).`);
    for (const t of named) console.info(`the whole take: \`${t.act}\`: the ${t.hand} hand at \`${t.solid}\` from tick ${t.from} for ${t.ticks} ticks${t.insideTicks > 0 ? `, ${t.insideTicks} of them inside it${t.thingWithin ? ' (the thing of the act lies within that solid)' : ''}` : ''}.`);
    expect(touch.faults).toEqual([]);
  });

  it('moves without a fault of the motion watch at any tick of the whole take: the head leads the body, the feet, the turns, the head and the hands change smoothly, no pause is frozen, the hands and the head keep clear of each other and of the world; a hand at the solid that the thing of its act itself lies within (addendum 009, rule 11: ring 1 on the sunken head in the deep pool) is counted and said, not failed', () => {
    // The lead's ruling of Dec 3, 2026, 8:04 AM MT on ring 1: the check counts and says those ticks, fails on none
    // of them only where the thing of the act lies within that solid, and lets no other touching through. The
    // count is the same as the watch of the touchings has for the touchings of that kind.
    const within = touch.touchings.filter((t) => t.act !== null && !t.tool && t.thingWithin);
    console.info(`the whole take: ${watch.faults.length} faults of the motion watch in ${watch.measures.ticks} ticks; ${watch.measures.withinByActTicks} ticks of a hand at the solid that the thing of its act lies within, said and not failed${within.map((t) => ` (\`${t.act}\`: the ${t.hand} hand at \`${t.solid}\`, ticks ${t.from} to ${t.from + t.ticks - 1})`).join('')}.`);
    expect(watch.faults).toEqual([]);
    expect(watch.measures.withinByActTicks).toBe(within.reduce((sum, t) => sum + t.ticks, 0));
  });

  // The lead's word of Dec 3, 2026, 11:58 AM MT: the take's count of touchings reads the layout's rough solids; a
  // dressed creature's skin is measured by the creatures' own function, and a take in which one touches him fails.
  // Where this tree has no such measure the test is passed over, and shows as passed over: it never says clear.
  it('brings a hand back clear of the solid it reached into (addendum 009, rule 7: the hand\'s way up at the deep pool\'s kerb): once a hand that gripped a thing within a solid has left that solid by performer.build.clearHandsM, it stays that clear of it for the rest of the way in', () => {
    const within = touch.touchings.filter((t) => t.act !== null && t.thingWithin);
    expect(within.length).toBeGreaterThan(0);
    for (const t of within) {
      const shape = world.ground.solids.find((solid) => solid.id === t.solid)?.shape;
      expect(shape).toBeDefined();
      if (!shape) continue;
      let left = false;
      let least = Infinity;
      let at = -1;
      for (let i = 0; i < handsIn.length; i += 7) {
        if (handsIn[i] < t.from + t.ticks) continue;
        const from = i + (t.hand === 'main' ? 1 : 4);
        const gap = clearOf(shape, [handsIn[from], handsIn[from + 1], handsIn[from + 2]]);
        if (!left) { left = gap >= n.clearHandsM; continue; }
        if (gap < least) { least = gap; at = handsIn[i]; }
      }
      console.info(`the whole take: after \`${t.act}\` the ${t.hand} hand stays ${least.toFixed(3)} m clear of \`${t.solid}\` at the least (tick ${at}) on the rest of the way in.`);
      expect(left).toBe(true);
      expect(least).toBeGreaterThanOrEqual(n.clearHandsM);
    }
  });

  it.skipIf(!skin.measured)('is touched by no dressed creature: at every tick the skin of each, as its rig poses it, stands clear of his body', () => {
    for (const line of skin.lines()) console.info(`the whole take: ${line}`);
    expect(skin.faults()).toEqual([]);
  });

  it('says of the skins what was measured: where the tree has no measure of a skin it says so, and where it has one a creature was drawn', () => {
    if (!skin.measured) console.info(`the whole take: ${skin.lines().join(' ')}`);
    expect(skin.lines().length).toBeGreaterThan(0);
    expect(skin.measured ? skin.least.length > 0 : /NOT MEASURED/.test(skin.lines()[0] as string)).toBe(true);
  });

  it('says the ticks at which a hand\'s own point lies inside the walk\'s column, by run, and fails on none of them: every tick of the take is seen, and the runs hold every tick counted', () => {
    // The lead's ruling of Dec 3, 2026, 9:48 PM MT: "the measure only, as a check that fails nothing". What holds
    // here is the measure itself: it saw the whole take, and its runs and its counts say the same.
    for (const line of body.lines()) console.info(`the whole take: ${line.trim()}`);
    expect(body.seen()).toBe(watch.measures.ticks);
    for (const hand of ['main', 'other'] as const) expect(body.runs.filter((r) => r.hand === hand).reduce((sum, r) => sum + r.ticks, 0)).toBe(body.ticks[hand]);
    for (const r of body.runs) {
      expect(r.leastM).toBeLessThanOrEqual(world.sources.config.walk.bodyWidthM / 2);
      expect(r.leastTick).toBeGreaterThanOrEqual(r.from);
      expect(r.leastTick).toBeLessThan(r.from + r.ticks);
    }
    expect(body.lines()).toHaveLength(body.runs.length + 1);
  });

  it('goes through the gap of the round door on its line: within half a body\'s width of the gap\'s middle his feet stand no further than performer.build.arriveWithinM beside the line', () => {
    console.info(`the whole take: in the gap of the round door for ${inGap.ticks} ticks, ${inGap.mostOffM.toFixed(3)} m beside its line at the most.`);
    expect(inGap.ticks).toBeGreaterThan(0);
    expect(inGap.mostOffM).toBeLessThanOrEqual(n.arriveWithinM);
  });

  it('comes to the gap of the round door clear of the end of the wall before it: over the last body\'s width of his way to where he stops before the gap, his feet stand no further than performer.build.arriveWithinM beside the line that comes in from a body\'s width back and a body\'s width out', () => {
    console.info(`the whole take: coming to where he stops before the gap of the round door for ${toGap.ticks} ticks, ${toGap.mostOffM.toFixed(3)} m beside the line in at the most${toGap.came ? '' : '; he never came to that point'}.`);
    expect(toGap.ticks).toBeGreaterThan(0);
    expect(toGap.came).toBe(true);
    expect(toGap.mostOffM).toBeLessThanOrEqual(n.arriveWithinM);
  });

  it('rides in at the start: where the floor under his feet carries him from the first tick on (the flat boat gliding in along its line), his inputs ask no step and the table stays in its first state until that floor lies still', (ctx) => {
    console.info(`the whole take: ${rideIn.ticks === 0 ? 'no floor carries him at its first tick: no ride in is played' : `carried in for ${rideIn.ticks} ticks (${(rideIn.ticks * run.performer.dt).toFixed(1)} s), ${rideIn.movedM.toFixed(2)} m of the ${lineInM.toFixed(2)} m of the layout's line; ${rideIn.steps} of those ticks with a step asked`}.`);
    if (rideIn.ticks === 0) ctx.skip();
    expect(rideIn.steps).toBe(0);
    expect(rideIn.left).toBe(false);
  });

  it('stands on the boat as it carries him off: he comes to a stand within performer.build.arriveWithinM of the middle of its floor, his inputs ask no step after that, and he is there at the last tick', () => {
    console.info(`the whole take: on the boat's floor for ${onBoat.ticks} ticks as it is carried off, ${onBoat.lastOffM.toFixed(3)} m from its middle at the last, ${onBoat.stepsAfter} ticks with a step asked after he stood there.`);
    expect(onBoat.ticks).toBeGreaterThan(0);
    expect(onBoat.stood).toBe(true);
    expect(onBoat.stepsAfter).toBe(0);
    expect(onBoat.lastOffM).toBeLessThanOrEqual(n.arriveWithinM);
  });

  it.skipIf(laterRows.length === 0)('rides on past the front: the take does not end while the world still owes the route a cue that its own system gives when the change comes (the wave born, at the boat, and past it), unless the boat under him has come to rest', () => {
    const owed = owedLater(laterRows, run.played.events);
    console.info(`the whole take: at its end the world still owes ${owed.length === 0 ? 'no cue' : `the cues ${owed.join(', ')}`} of the ${laterRows.flatMap((row) => row.cues ?? []).length} it gives later; the boat moved ${onBoat.movedM.toFixed(4)} m in the last tick he stood on it.`);
    expect(run.told?.endedIn).toBe(world.table.last);
    expect(onBoat.movedM === 0 ? [] : owed).toEqual([]);
  });

  it('presses against nothing: the walk never holds his feet back, in one go, by more than performer.build.passWithinM of the way his inputs ask', () => {
    console.info(`the whole take: held back by ${watch.measures.mostHeldBackM.toFixed(3)} m at the most, in one go.`);
    expect(watch.measures.mostHeldBackM).toBeLessThanOrEqual(n.passWithinM);
  });
});

describe('the cues the world still owes the route', () => {
  const rows: LaterRow[] = [
    { setOffBy: ['made-up:board'], cues: ['L1'], cuesLater: true },
    { setOffBy: ['made-up:board'], cues: ['L2', 'L3'], cuesLater: true },
    { setOffBy: ['made-up:board'], cues: ['N1'] },
    { setOffBy: ['made-up:other'], cues: ['L4'], cuesLater: true },
  ];
  const act = (id: string) => ({ kind: 'table' as const, act: id });
  const cue = (id: string) => ({ kind: 'cue' as const, cue: id });

  it('owes nothing before the act that sets a row off, and nothing for a row whose cues come at the act', () => {
    expect(owedLater(rows, [])).toEqual([]);
    expect(owedLater(rows, [cue('N1')])).toEqual([]);
    expect(owedLater([rows[2]], [act('made-up:board')])).toEqual([]);
  });

  it('owes, from the act on, each cue that is given later and has not come, and none that has', () => {
    expect(owedLater(rows, [act('made-up:board')])).toEqual(['L1', 'L2', 'L3']);
    expect(owedLater(rows, [act('made-up:board'), cue('L2'), { kind: 'touch' }])).toEqual(['L1', 'L3']);
    expect(owedLater(rows, [act('made-up:board'), cue('L1'), cue('L2'), cue('L3')])).toEqual([]);
    expect(owedLater(rows, [act('made-up:board'), act('made-up:other'), cue('L1'), cue('L2'), cue('L3')])).toEqual(['L4']);
  });
});

describe('the watch of the skins', () => {
  const at = (tick: number): WorldState => ({ tick }) as unknown as WorldState;
  const played = (rows: (tick: number) => SkinRow[]): ReturnType<typeof skinWatch> => {
    const w = skinWatch((state) => rows(state.tick));
    for (let tick = 1; tick <= 6; tick += 1) w.see(at(tick - 1), null, at(tick));
    return w;
  };

  it('keeps the least for each creature with its tick, and has no fault where every skin stands clear', () => {
    const w = played((tick) => (tick === 1 ? [] : [{ creature: 'one', clearM: Math.abs(tick - 4) + 0.5 }, ...(tick > 4 ? [{ creature: 'other', clearM: 9 - tick }] : [])]));
    expect(w.least).toEqual([
      { creature: 'one', clearM: 0.5, tick: 4, ticks: 5, meetTicks: 0, firstMeet: null },
      { creature: 'other', clearM: 3, tick: 6, ticks: 2, meetTicks: 0, firstMeet: null },
    ]);
    expect(w.faults()).toEqual([]);
    expect(w.lines()).toHaveLength(2);
  });

  it('fails a play in which a skin meets him: at a distance of 0, and inside him, with the first tick and the deepest', () => {
    const w = played((tick) => [{ creature: 'one', clearM: tick === 3 ? 0 : tick === 5 ? -0.2 : 1 }, { creature: 'other', clearM: 2 }]);
    expect(w.faults()).toHaveLength(1);
    expect(w.faults()[0]).toMatch(/`one` meets the walker's body at 2 ticks, from tick 3 on: 0\.200 m deep at the most, at tick 5/);
    expect(w.lines()[0]).toMatch(/MEETS/);
    expect(w.lines()[1]).toMatch(/within 2\.000 m/);
  });

  it('says that nothing is measured where there is no measure, and that nothing was drawn where no creature gave a row', () => {
    const none = skinWatch(null);
    none.see(at(0), null, at(1));
    expect(none.measured).toBe(false);
    expect(none.lines()).toHaveLength(1);
    expect(none.lines()[0]).toMatch(/NOT MEASURED/);
    expect(none.faults()).toEqual([]);
    expect(played(() => []).lines()[0]).toMatch(/no dressed creature is drawn/);
  });
});

describe('the watch of the hands against his own body', () => {
  const half = world.sources.config.walk.bodyWidthM / 2;
  const eyes = world.sources.config.walk.eyeHeightM;
  const far: Vec3 = [half * 3, eyes / 2, 0];
  /** A made-up state: his feet at the middle of the floor, his head over them, each hand at the point given. */
  const at = (tick: number, main: Vec3, other: Vec3 = far, headM = eyes): WorldState =>
    ({ tick, slots: {}, walker: { feet: [0, 0, 0], head: { p: [0, headM, 0] }, hands: { main: { p: main }, other: { p: other } }, table: { at: `made-up.${tick}` } } }) as unknown as WorldState;
  const played = (states: WorldState[]): ReturnType<typeof bodyWatch> => {
    const w = bodyWatch(world);
    states.forEach((state, i) => w.see(states[Math.max(0, i - 1)], null, state));
    w.end();
    return w;
  };

  it('counts a hand\'s own point inside the column by run: each run with its first tick, its ticks, and its least from the axis with the tick, the height and the state of that least', () => {
    const w = played([
      at(1, far), at(2, [half / 2, eyes / 2, 0]), at(3, [0, eyes / 4, half / 4]), at(4, [half, eyes / 2, 0]), at(5, far),
      at(6, [0, eyes / 2, half / 2], [half / 2, eyes / 2, 0]), at(7, far, [half / 2, eyes / 2, 0]),
    ]);
    expect(w.seen()).toBe(7);
    expect(w.ticks).toEqual({ main: 4, other: 2 });
    expect(w.runs).toEqual([
      { hand: 'main', from: 2, ticks: 3, leastM: half / 4, leastTick: 3, overFeetM: eyes / 4, at: 'made-up.3', holds: null },
      { hand: 'main', from: 6, ticks: 1, leastM: half / 2, leastTick: 6, overFeetM: eyes / 2, at: 'made-up.6', holds: null },
      { hand: 'other', from: 6, ticks: 2, leastM: half / 2, leastTick: 6, overFeetM: eyes / 2, at: 'made-up.6', holds: null },
    ]);
    expect(w.lines()).toHaveLength(4);
    expect(w.lines()[0]).toMatch(/the main hand at 4 ticks, the other at 2, in 3 runs, of 7 ticks; a measure, no fault/);
    expect(w.lines()[1]).toMatch(/the main hand, ticks 2 to 4 \(3\)/);
  });

  it('counts no hand that is outside the column: beside it by a hair, over his head, under his feet; and his head lowered lowers the column with it', () => {
    const hair = 1e-6;
    expect(played([at(1, [half + hair, eyes / 2, 0]), at(2, [0, eyes + hair, 0]), at(3, [0, -hair, 0]), at(4, far)]).runs).toEqual([]);
    // A hand at half his height: inside while he stands, over his head when he has ducked under it.
    expect(played([at(1, [0, eyes / 2, 0])]).ticks.main).toBe(1);
    expect(played([at(1, [0, eyes / 2, 0], far, eyes / 2 - hair)]).ticks.main).toBe(0);
    expect(played([at(1, far)]).lines()).toHaveLength(1);
  });
});
