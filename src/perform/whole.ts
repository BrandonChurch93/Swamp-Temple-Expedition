// The first whole take (kit/08-BUILD-ORDER.md, Phase 2, step 6): the unhurried play of the route from the first
// area to the end. The route is the outline of the walk's table, area by area, with the side way the table marks
// as optional; each act is played by the head, the feet and the hands, and counts only when the walk's own state
// says it is done. Where the performer cannot yet play an act, the take ends there and says so: nothing is skipped.
import type { HandName, Shape, Vec3 } from '../walk/contract.ts';
import { slotOf } from '../walk/state.ts';
import { facing, gapTo, headingOf } from '../walk/geometry.ts';
import { actsFrom, HAND_VERBS, startWalk, step } from '../walk/step.ts';
import type { Input, Walker } from '../walk/types.ts';
import { reachAt } from '../scenes/reach.ts';
import { HANDS, buildOf as handsBuild } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { apart, HAND_NAMES, plus, type Performer } from './performer.ts';
import { gripOf, handFor, landingClip, lookAround, lookAt, Missed, takeThing } from './route.ts';

/** What became of the whole take: how many acts of the route were played, and, where it ended early, at which act and why. */
export interface Told { acts: number; of: number; endedIn: string; stoppedAt: string | null; why: string | null }

const handsOf = (p: Performer): HandsSlot => slotOf<HandsSlot>(p.state, HANDS);
const nameOf = (a: Input): string => `${a.verb}${a.thing === undefined ? '' : ` ${a.thing}`}`;

/** The route as the table has it: the outline of each area in order, the optional side way where its area stands. */
export function routeActs(p: Performer): Input[] {
  return p.world.table.areas.flatMap((a) => [...a.outline, ...a.optional]);
}

/** The points of the way through the world, area by area, as world/layout.json has them. */
function wayPoints(p: Performer): Vec3[] {
  const out: Vec3[] = [];
  for (const area of p.world.table.areas) {
    const found = p.world.sources.layout.areas.find((a) => a.unit === area.unit);
    for (const point of found?.path ?? []) out.push([point.p[0], point.p[1], point.p[2]]);
  }
  return out;
}

interface Route { points: Vec3[]; next: number }

/** A going: he walks on along the way until the table's state changes, without a stop where two goings follow each other. */
function go(p: Performer, r: Route, run: boolean): void {
  const from = p.state.walker.table.at;
  p.gaze = null;
  const end = p.state.tick + Math.round(240 / p.dt);
  while (p.state.walker.table.at === from) {
    if (!p.walking) {
      // A point he already stands on, or has passed, is not walked back to.
      while (r.next < r.points.length && p.flatTo(r.points[r.next]) < p.n.passWithinM) r.next += 1;
      if (r.next >= r.points.length) throw new Missed('the way has no further point');
      p.walk([r.points[r.next]], { stop: false, run });
      r.next += 1;
    }
    if (p.state.tick >= end) throw new Missed('the state of the table did not change along the way');
    p.tick();
  }
}

/** He stops where he is: the way is dropped and the speed braked out. */
function halt(p: Performer): void {
  p.walk([]);
  p.until(() => p.feetStill, 6);
}

/** Lowers the head for a reach that goes below the hips, and raises it after. */
function bendFor(p: Performer, y: number): void {
  const above = y - p.feet[1];
  p.duckM = above < 0.8 ? Math.min(p.n.duckM, 0.8 - above) : 0;
}

/** A hand goes to a point and stays until the state has it within `withinM` of it. */
function handTo(p: Performer, hand: HandName, at: Vec3 | (() => Vec3), withinM: number, slow = 1): void {
  const where = (): Vec3 => (typeof at === 'function' ? at() : at);
  p.reach(hand, at, { slow });
  if (!p.until(() => !p.handBusy(hand) && apart(p.handAt(hand), where()) <= withinM && p.handSpeed(hand) < 0.15, 8)) throw new Missed(`the ${hand} hand did not come within ${withinM.toFixed(2)} m of where it reached`);
}

/** Puts a thing away where it rides: the hand goes to the place and opens there. */
function stow(p: Performer, thing: string): void {
  const hand = handsOf(p).hands.main.holds === thing ? 'main' : 'other';
  const ride = (): Vec3 => handsOf(p).rides[thing];
  if (!ride()) throw new Missed(`\`${thing}\` rides nowhere`);
  handTo(p, hand, ride, handsBuild(p.world).stowReachM * p.n.gripWithin01, 1.2);
  p.grip(hand, false);
  p.wait(0.3 + 0.2 * p.stream('stow').next());
  p.reach(hand, null);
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
  bendFor(p, low);
  p.gaze = [p.feet[0] + fx * 0.5, low, p.feet[2] + fz * 0.5];
  hands.forEach((hand, i) => {
    const side = (hand === 'main' ? 1 : -1) * (hands.length > 1 ? 0.16 : 0.1);
    const at: Vec3 = [p.feet[0] + fx * 0.42 + rx * side, low, p.feet[2] + fz * 0.42 + rz * side];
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

/** Comes to within `gapM` of a shape, seen from above, toward its middle. */
function comeTo(p: Performer, shape: Shape, gapM: number): void {
  if (gapTo(shape, p.feet[0], p.feet[2]) <= gapM) return;
  p.walk([[shape.centre[0], shape.centre[2]]], { stop: false, share: 0.5 });
  p.until(() => gapTo(shape, p.feet[0], p.feet[2]) <= gapM, 30);
  halt(p);
}

/** Cuts with the blade: swings across what is to be cut, each swing a curve of its own, until the table has the act. */
function cut(p: Performer, act: Input, done: () => boolean): void {
  const found = (): Shape | null => reachAt(p.world, p.state).find((r) => r.verb === act.verb && r.thing === act.thing)?.shape ?? null;
  const shape = found();
  if (!shape) throw new Missed('the scene hands in nothing to reach for it');
  const blade = handsOf(p).blade?.hand;
  if (!blade) throw new Missed('no hand holds the blade');
  comeTo(p, shape, 0.05);
  const mid: Vec3 = [shape.centre[0], p.state.walker.head.p[1] - 0.25, shape.centre[2]];
  lookAt(p, mid, 0.6);
  const s = p.stream('swing');
  const toward = headingOf(shape.centre[0] - p.feet[0], shape.centre[2] - p.feet[2]);
  const [fx, fz] = facing(toward);
  const [rx, rz] = facing(toward - 90);
  const half = p.n.swingLengthM / 2;
  const eye = p.state.walker.head.p[1];
  let side = blade === 'main' ? 1 : -1;
  const point = (to: number): Vec3 => {
    const ahead = 0.38 + 0.06 * s.next();
    const across = to * half * (0.85 + 0.3 * s.next());
    return [p.feet[0] + fx * ahead + rx * across, eye - (to > 0 ? 0.1 : 0.62) - 0.12 * s.next(), p.feet[2] + fz * ahead + rz * across];
  };
  // The hand is drawn back to the side it swings from, then each swing goes across and down, or back across and up.
  p.reach(blade, point(side), { slow: 1.2 });
  p.settled(blade, 6);
  const swingMps = (p.world.sources.config.units as unknown as Record<string, { build?: { cut?: { swingMps?: number } } }>)[reachAt(p.world, p.state).find((r) => r.verb === act.verb && r.thing === act.thing)?.unit ?? '']?.build?.cut?.swingMps ?? handsBuild(p.world).swingMinSpeedMps;
  for (let i = 0; i < 12 && !done(); i += 1) {
    side = -side;
    const to = point(side);
    const far = apart(p.handAt(blade), to);
    // The fastest of a glide is 1.875 times its mean speed.
    p.reach(blade, to, { seconds: (1.875 * far) / (p.n.swingSpeedTimes * swingMps), settleSeconds: p.n.swingSettleSeconds });
    p.settled(blade, 4);
    p.wait(0.25 + 0.3 * s.next());
  }
  if (!done()) throw new Missed('the swings did not cut it');
  p.reach(blade, null, { slow: 1.2 });
  p.wait(0.6);
  p.gaze = null;
}

/** Plays one act of the route. `done` says whether the table has it. */
function play(p: Performer, r: Route, act: Input, done: () => boolean, run: boolean): void {
  if (act.thing === undefined) { go(p, r, run); return; }
  halt(p);
  const thing = act.thing;
  const place = p.state.walker.table.tools[thing];
  if (act.verb === 'take' && place === 'found') { pickUp(p, thing); return; }
  if (act.verb === 'stow') { stow(p, thing); return; }
  if (act.verb === 'hold') { hold(p, thing); return; }
  if (act.verb === 'set down') { setDown(p, thing); return; }
  if (act.verb === 'pick up') { pickUp(p, thing); return; }
  if (reachAt(p.world, p.state).some((x) => x.verb === act.verb && x.thing === thing && x.by === 'scene') && handsOf(p).blade) { cut(p, act, done); return; }
  throw new Missed('the performer has no way of playing this act yet');
}

/** The whole route. Gives back how far it came. */
export function wholeRoute(p: Performer): Told {
  const acts = routeActs(p);
  const table = p.world.table;
  landingClip(p);
  // The table's walker, stepped along the outline beside the real one: after each act the two must stand alike.
  let want: Walker = startWalk(table, p.state.seed).walker;
  let n = 0;
  const same = (w: Walker): boolean => p.state.walker.table.at === w.at && Object.keys(w.tools).every((t) => p.state.walker.table.tools[t] === w.tools[t]);
  // What the landing clip already played.
  while (n < acts.length && !same(want)) { want = step(table, want, acts[n]).walker; n += 1; }
  if (!same(want)) return { acts: 0, of: acts.length, endedIn: p.state.walker.table.at, stoppedAt: nameOf(acts[0]), why: 'the landing clip did not leave the table on the outline' };
  const r: Route = { points: wayPoints(p), next: 0 };
  while (r.next < r.points.length - 1 && p.flatTo(r.points[r.next]) > p.flatTo(r.points[r.next + 1])) r.next += 1;
  r.next += 1;
  let stoppedAt: string | null = null;
  let why: string | null = null;
  for (; n < acts.length; n += 1) {
    const act = acts[n];
    const next = step(table, want, act);
    if (!next.ok) { stoppedAt = nameOf(act); why = `the table refuses it on the outline: ${next.why ?? ''}`; break; }
    const done = (): boolean => same(next.walker);
    try {
      const run = actsFrom(table, want.at).find((a) => a.verb === act.verb && a.thing === act.thing)?.verb === 'run';
      play(p, r, act, done, run);
      if (!p.until(done, 3)) throw new Missed(`the table stands in \`${p.state.walker.table.at}\`, not in \`${next.walker.at}\`, or a thing is not where the act leaves it`);
    } catch (fault) {
      if (!(fault instanceof Missed)) throw fault;
      stoppedAt = nameOf(act);
      why = `${fault.message} (tick ${p.state.tick}, in \`${p.state.walker.table.at}\`)`;
      break;
    }
    want = next.walker;
    if (p.setBacks > 0) { stoppedAt = nameOf(act); why = 'a set-back took the walker'; break; }
  }
  halt(p);
  if (stoppedAt === null) { lookAround(p, 2); }
  p.wait(1);
  return { acts: n, of: acts.length, endedIn: p.state.walker.table.at, stoppedAt, why };
}
export { HAND_VERBS };
