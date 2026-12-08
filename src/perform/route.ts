// What the performer does along the route, in the words of the walk's table: each act of the outline is played
// by the head, the feet and the hands, and is done when the walk's own state says so. The things, the hands they
// ride in, the places and the acts come from the table, the layout and the config, read by code; no id is written here.
import type { HandName, Shape, Vec3 } from '../walk/contract.ts';
import { movingOf, slotOf } from '../walk/state.ts';
import { facing, inside } from '../walk/geometry.ts';
import type { Input } from '../walk/types.ts';
import { gripPoint } from '../hands/places.ts';
import { HANDS, buildOf as handsBuild } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { apart, clearOf, plus, type Performer } from './performer.ts';
import { viewOf } from './view.ts';

/** A fault of the play: the walk's state did not come to what the script waited for. The take is not written. */
export class Missed extends Error {}

const handsOf = (p: Performer): HandsSlot => slotOf<HandsSlot>(p.state, HANDS);

/** The hand the config gives a thing (hands.items, `hand`). */
export function handFor(p: Performer, thing: string): HandName {
  const item = p.world.sources.config.hands.items[thing];
  return item && item.hand === 'other' ? 'other' : 'main';
}

/** Where a thing's grip is now, as the hands' slot has it. */
export function gripOf(p: Performer, thing: string): Vec3 {
  const tool = p.world.table.tools.find((t) => t.id === thing);
  const pose = handsOf(p).things[thing]?.pose;
  if (!tool || !pose) throw new Missed(`The performer: \`${thing}\` is nowhere in the world at tick ${p.state.tick}.`);
  return gripPoint(p.world, tool, pose);
}

/** The outline's acts of the unit the walk starts in, in order. */
export function firstActs(p: Performer): Input[] {
  return p.world.table.areas[0]?.outline ?? [];
}

/**
 * How far he bends so that his look can rest on a point: as far as brings it up to the lowest his head looks
 * (performer.build.headMaxPitchDeg), and no further than performer.build.duckM.
 */
export function bendToSee(p: Performer, at: Vec3): number {
  const eyes = p.feet[1] + p.world.sources.config.walk.eyeHeightM;
  const lowest = eyes - p.flatTo(at) * Math.tan((p.n.headMaxPitchDeg * Math.PI) / 180);
  return Math.min(p.n.duckM, Math.max(0, lowest - at[1]));
}

/** A look: the eyes go to a point and stay a time the seed draws. */
export function lookAt(p: Performer, at: Vec3 | (() => Vec3), share = 1): void {
  const [least, most] = p.n.lookSeconds;
  p.gaze = at;
  p.wait((least + (most - least) * p.stream('look').next()) * share);
}

/** A look about him that would end on a solid of the world nearer than this, in metres over the ground, is a wall from near: he looks where the place lies open. */
export const OPEN_M = 3;
/**
 * The step in which the line of such a look is read, in metres over the ground, and how near a solid a place of
 * the line counts as in it: more than half the step, so that no solid is thin enough to lie between two places
 * (the murals' own solid is 0.05 m thick; read every 0.25 m, the line went through the hall's wall and a jamb of
 * the side room unseen: MEASURED Dec 7, 2026, 2:36 PM MT, ticks 16,320 to 16,520 and 29,160 to 29,220).
 */
const OPEN_STEP_M = 0.05;
const OPEN_WITHIN_M = 0.03;
/** The turns of a look about him, in degrees to one side of the way he faces: the least, and how much more the stream may draw. */
const TURN_DEG: [number, number] = [35, 55];
/** The step in which he tries other turns where the drawn one ends on a wall from near, in degrees. */
const TURN_STEP_DEG = 10;
/**
 * How far to either side of a look's line the place must lie open as well, in degrees: a look is a frame, not a
 * line. The line of the look of tick 16,375 (the take of 2:35 PM MT, Dec 7, 2026) went past the end of the hall's
 * right wall by 0.03 m and counted as open; ten degrees to either side of it the wall stood 1.75 m from his eyes,
 * and the frame was a corner of wall from near (MEASURED 3:55 PM MT).
 */
const BESIDE_DEG = 8;

/** How far a line from his eyes sees over the ground, up to `OPEN_M`, before a solid stands in it: turned `yawDeg`, rising `rise` for each metre. */
export function opensTo(solids: readonly { shape: Shape }[], eye: Vec3, yawDeg: number, rise: number): number {
  const [fx, fz] = facing(yawDeg);
  const steps = Math.round(OPEN_M / OPEN_STEP_M);
  for (let k = 1; k <= steps; k += 1) {
    const d = k * OPEN_STEP_M;
    const q: Vec3 = [eye[0] + fx * d, eye[1] + rise * d, eye[2] + fz * d];
    if (solids.some((solid) => clearOf(solid.shape, q) < OPEN_WITHIN_M)) return d - OPEN_STEP_M;
  }
  return OPEN_M;
}

/**
 * The turn of a look about him, in degrees from the way he faces (`yawDeg`): the drawn one (`turn`, to the drawn
 * `side`) where its line lies open, and the lines `BESIDE_DEG` to either side of it; else the nearest other turn of
 * that side, then of the other side, that lies open so; and where none does, the one that sees furthest (the
 * shortest of its three lines). It draws nothing: the streams run as before.
 */
export function openTurn(solids: readonly { shape: Shape }[], eye: Vec3, yawDeg: number, side: number, turn: number, rise: number): number {
  const [least, more] = TURN_DEG;
  const turns = [turn];
  for (let k = 1; k * TURN_STEP_DEG <= more; k += 1) for (const t of [turn - k * TURN_STEP_DEG, turn + k * TURN_STEP_DEG]) if (t >= least && t <= least + more) turns.push(t);
  let best = side * turn;
  let most = -1;
  for (const to of [side, -side]) for (const t of turns) {
    const sees = Math.min(...[-BESIDE_DEG, 0, BESIDE_DEG].map((by) => opensTo(solids, eye, yawDeg + to * t + by, rise)));
    if (sees >= OPEN_M) return to * t;
    if (sees > most) { most = sees; best = to * t; }
  }
  return best;
}

/** A thing of a place that a look about him may rest on: its middle and its size, as world/layout.json has them. */
export interface Thing { centre: Vec3; size: Vec3; name?: string }
/** The kinds of the layout's solids that are the things of a place, not its walls, floors and steps (world/layout.json, `kind`). */
const THING_KINDS: readonly string[] = ['prop', 'statue'];
/** The furthest such a thing stands from his eyes, over the ground, for a look about him to rest on it, in metres. */
const THING_FAR_M = 6;
/**
 * What such a thing takes of his frame, as a share of its width and of its height, the greater of the two: the most
 * (it stands whole in the frame, with room about it) and the least (it is more than a speck in it).
 */
const THING_SHARE: [number, number] = [0.1, 0.6];

/**
 * The things of the place that a look about him may rest on from where his eyes are, the one that takes most of
 * his frame first (the lead's deputy, note n3048, point 2: the look of tick 29,180 of the take of 4:03 PM MT,
 * Dec 7, 2026, lay open on the side room's wall, the skeleton cut by the frame's lower edge). A thing counts where
 * it stands no further than `THING_FAR_M`, not behind him (`yawDeg`: the way he faces), not under the floor he
 * stands on (`feetY`: a plank under the water), where his head tilts as far as its middle (`pitchDeg`), where it
 * stands whole in his frame and is more than a speck in it (`view`: the tangents of half his view's width and
 * height), and where no solid stands on the line from his eyes to it (`solids`: those of this tick, the ones that
 * move among them: the vines across the boardwalk hid the loose plank beyond them, MEASURED Dec 7, 2026, 5:32 PM MT).
 */
export function thingsToSee(things: readonly Thing[], solids: readonly { shape: Shape }[], eye: Vec3, yawDeg: number, feetY: number, pitchDeg: number, view: { halfWide: number; halfHigh: number }): Thing[] {
  const [fx, fz] = facing(yawDeg);
  const [least, most] = THING_SHARE;
  const found: { thing: Thing; share: number }[] = [];
  for (const thing of things) {
    const d: Vec3 = [thing.centre[0] - eye[0], thing.centre[1] - eye[1], thing.centre[2] - eye[2]];
    const flat = Math.hypot(d[0], d[2]);
    const far = Math.hypot(flat, d[1]);
    if (flat > THING_FAR_M || flat <= 0 || fx * d[0] + fz * d[2] < 0) continue;
    if (thing.centre[1] + thing.size[1] / 2 < feetY) continue;
    if (Math.abs(Math.atan2(d[1], flat)) > (pitchDeg * Math.PI) / 180) continue;
    const half = Math.max(thing.size[0], thing.size[2]) / 2;
    const share = Math.max(half / far / view.halfWide, thing.size[1] / 2 / far / view.halfHigh);
    if (share < least || share > most) continue;
    // The line from his eyes to its middle, read as a look's line is (`opensTo`), as far as the thing itself.
    const own = OPEN_STEP_M + OPEN_WITHIN_M;
    let open = true;
    for (let k = 1; k * OPEN_STEP_M < far; k += 1) {
      const q: Vec3 = [eye[0] + (d[0] * k * OPEN_STEP_M) / far, eye[1] + (d[1] * k * OPEN_STEP_M) / far, eye[2] + (d[2] * k * OPEN_STEP_M) / far];
      if (Math.hypot(q[0] - thing.centre[0], q[2] - thing.centre[2]) <= half + own && Math.abs(q[1] - thing.centre[1]) <= thing.size[1] / 2 + own) break;
      if (solids.some((solid) => clearOf(solid.shape, q) < OPEN_WITHIN_M)) { open = false; break; }
    }
    if (open) found.push({ thing, share });
  }
  return found.sort((a, b) => b.share - a.share).map((f) => f.thing);
}

/** The things of the world's places that stand still (world/layout.json: the solids of the kinds `THING_KINDS` that do not move), read once for a world. */
const thingsKept = new WeakMap<object, Thing[]>();
export function stillThings(world: Performer['world']): Thing[] {
  let kept = thingsKept.get(world);
  if (!kept) {
    kept = [];
    const areas = world.sources.layout.areas as unknown as { solids?: { name?: string; kind?: string; moves?: boolean; centre?: number[]; size?: number[] }[] }[];
    for (const area of areas) for (const solid of area.solids ?? []) {
      const { centre, size } = solid;
      if (solid.kind === undefined || !THING_KINDS.includes(solid.kind) || solid.moves === true || centre?.length !== 3 || size?.length !== 3) continue;
      kept.push({ centre: [centre[0], centre[1], centre[2]], size: [size[0], size[1], size[2]], name: solid.name });
    }
    thingsKept.set(world, kept);
  }
  return kept;
}
/** The things his looks about him have rested on in this take: each once. */
const lookedAt = new WeakMap<Performer, Set<Thing>>();
/** Those things, in the order of his looks (of `stillThings`, the same objects). */
export function restedOn(p: Performer): Thing[] {
  return [...(lookedAt.get(p) ?? [])];
}

/**
 * The thing of the place his next look about him goes to from where he stands now (`thingsToSee`: the first that no
 * look about him has rested on yet), or null. It draws nothing and marks nothing: who plays the look may ask first,
 * to have his hands rest low for a look that goes down to a thing (./whole.ts, the stays).
 */
export function thingAside(p: Performer): Thing | null {
  const seen = lookedAt.get(p);
  return thingsToSee(stillThings(p.world), p.solids().map((shape) => ({ shape })), p.state.walker.head.p, p.state.walker.rig.yawDeg, p.feet[1], p.n.headMaxPitchDeg, viewOf(p.world)).find((t) => seen?.has(t) !== true) ?? null;
}

/**
 * Where a look about him goes: to a thing of the place that stands in his sight and that no look about him has
 * rested on yet (`thingsToSee`), on its middle; else to a point to one side of the way he faces, a little up or
 * down, as far off and as far round as the stream draws, and where that look would end on a wall from near, as far
 * round as the place lies open (`openTurn`). The stream is drawn from alike in both.
 */
function aside(p: Performer, s: { next(): number }, side: number): Vec3 {
  const turn = TURN_DEG[0] + TURN_DEG[1] * s.next();
  const far = 6 + 10 * s.next();
  const rise = 0.35 * s.next() - 0.12;
  const eye = p.state.walker.head.p;
  const thing = thingAside(p);
  if (thing) {
    const seen = lookedAt.get(p) ?? new Set<Thing>();
    lookedAt.set(p, seen);
    seen.add(thing);
    return [thing.centre[0], thing.centre[1], thing.centre[2]];
  }
  const yaw = p.state.walker.rig.yawDeg + openTurn(p.world.ground.solids, eye, p.state.walker.rig.yawDeg, side, turn, rise);
  const [fx, fz] = facing(yaw);
  return [eye[0] + fx * far, eye[1] + far * rise, eye[2] + fz * far];
}

/** Looks around: to one side, to the other, and up, each as far and as long as the seed draws, never the same twice. */
export function lookAround(p: Performer, looks: number): void {
  const s = p.stream('around');
  let side = s.next() < 0.5 ? 1 : -1;
  for (let i = 0; i < looks; i += 1) {
    lookAt(p, aside(p, s, side));
    side = -side;
  }
}

/** The floor that moves and lies under his feet (a boat that carries him), or null. */
export function floorUnder(p: Performer): Shape | null {
  return movingOf(p.world, p.state).flatMap((m) => m.moving.floors).find((f) => inside(f.shape, p.feet[0], p.feet[2]))?.shape ?? null;
}

/** The longest he waits for a floor that carries him to come to rest, in seconds, before the play is a fault. */
const RIDE_WAIT_SECONDS = 60;

/**
 * The ride in (addendum 009, rule 6: the flat boat glides in along its line and slows to nudge the dock). Where the
 * floor under his feet has carried him since `was`, he stays standing on it until it lies still: his inputs ask no
 * step, and his look goes about as at any stop, to one side and to the other, and between them back to what lies
 * `ahead`, each look as long as the seed draws and cut short at the tick the floor rests; then a breath, the eyes
 * ahead. Its draws come from a stream of its own, so that a take without a ride draws as before. Where no floor has
 * carried him nothing is played. Says how many ticks the ride took.
 */
export function ridesIn(p: Performer, was: Shape | null, ahead: Vec3 | (() => Vec3), atRest: Vec3 | (() => Vec3) = ahead): number {
  const from = p.state.tick;
  const lies = (a: Shape | null, b: Shape | null): boolean => a === null || b === null || (a.centre[0] === b.centre[0] && a.centre[1] === b.centre[1] && a.centre[2] === b.centre[2]);
  let seen = { tick: p.state.tick, floor: floorUnder(p) };
  let carried = !lies(was, seen.floor);
  const rests = (): boolean => {
    if (p.state.tick !== seen.tick) {
      const now = floorUnder(p);
      carried = !lies(seen.floor, now);
      seen = { tick: p.state.tick, floor: now };
    }
    return !carried;
  };
  if (rests()) return 0;
  const [least, most] = p.n.lookSeconds;
  const s = p.stream('ride');
  const look = (): number => least + (most - least) * s.next();
  let side = s.next() < 0.5 ? 1 : -1;
  while (!rests()) {
    if ((p.state.tick - from) * p.dt > RIDE_WAIT_SECONDS) throw new Missed(`The performer: the floor that carries him in has not come to rest by tick ${p.state.tick}.`);
    p.gaze = aside(p, s, side);
    p.until(rests, look());
    if (rests()) break;
    p.gaze = ahead;
    p.until(rests, look());
    side = -side;
  }
  // Where it has come to rest: his first look there (the one ahead, where none else is handed in).
  p.gaze = atRest;
  p.wait(look());
  return p.state.tick - from;
}

/** Walks to where a point is within the arm's reach: toward it from where he is, stopping short of it. */
export function standBy(p: Performer, at: Vec3, from?: readonly number[]): void {
  const off = p.n.standOffM;
  const back = from ?? p.feet;
  const d = Math.hypot(back[0] - at[0], back[2] - at[2]);
  if (p.flatTo(at) <= off && !from) return;
  const stand: [number, number] = [at[0] + ((back[0] - at[0]) / d) * off, at[2] + ((back[2] - at[2]) / d) * off];
  p.gaze = at;
  p.walk([stand]);
  if (!p.arrive(60)) throw new Missed(`The performer: did not come to stand by [${at.map((v) => v.toFixed(2)).join(', ')}] by tick ${p.state.tick}.`);
}

/**
 * Takes a thing with the hand the config gives it: the eyes go to it first, the hand reaches in a curve, closes
 * when the state has it within reach, lifts it with its weight, and carries it to rest. Done when the hands' slot
 * has the thing in the hand.
 */
export function takeThing(p: Performer, thing: string, ask: { rest?: boolean } = {}): HandName {
  const hand = handFor(p, thing);
  const at = gripOf(p, thing);
  // He has it in view as he takes it (the lead's ruling of Dec 3, 2026, 6:38 AM MT): where it hangs or lies lower
  // than his head can look down to, he bends to it until his look can rest on it.
  // Too near a thing, it and the words beside it stand out of his view: he steps back to where he reaches it from.
  const flat = p.flatTo(at);
  if (flat < p.n.standOffM && flat > 0) {
    p.gaze = at;
    p.walk([[at[0] + ((p.feet[0] - at[0]) / flat) * p.n.standOffM, at[2] + ((p.feet[2] - at[2]) / flat) * p.n.standOffM]], { look: false, back: true });
    p.arrive(p.n.comeSeconds);
  }
  const stood = p.duckM;
  p.duckM = Math.max(stood, bendToSee(p, at));
  lookAt(p, at, 0.5);
  p.reach(hand, at);
  const near = handsBuild(p.world).reachM * p.n.gripWithin01;
  if (!p.until(() => !p.handBusy(hand) && apart(p.handAt(hand), at) <= near && p.handSpeed(hand) < 0.1, 8)) throw new Missed(`The performer: the ${hand} hand did not come to \`${thing}\` by tick ${p.state.tick}.`);
  p.grip(hand, true);
  p.wait(0.25 + 0.2 * p.stream('take').next());
  if (handsOf(p).hands[hand].holds !== thing) throw new Missed(`The performer: the ${hand} hand closed on \`${thing}\` and does not hold it at tick ${p.state.tick}.`);
  // The lift: straight up out of where it sat, slower than a free hand moves, then a breath before it is carried off.
  p.reach(hand, plus(at, [0, p.n.liftM, 0]), { slow: 1.6 });
  p.settled(hand);
  p.wait(0.2 + 0.3 * p.stream('take').next());
  p.duckM = stood;
  if (ask.rest !== false) p.reach(hand, null, { slow: 1.2 });
  return hand;
}

/**
 * The short take of the first motion clip (kit/08-BUILD-ORDER.md, Phase 2, step 6): at the landing the performer
 * walks to the mooring post, looks around, pulls the machete out of the post and lifts the lantern off its hook.
 * The things are the ones the outline of the first area has him take, in its order.
 */
export function landingClip(p: Performer): void {
  const things = firstActs(p).filter((a) => a.thing !== undefined && p.state.walker.table.tools[a.thing] === 'found').map((a) => a.thing as string);
  if (things.length === 0) throw new Missed('The performer: the outline of the first area takes nothing.');
  const path = p.world.sources.layout.areas.find((a) => a.unit === p.world.table.areas[0].unit && a.path.length > 1)?.path ?? [];
  // In the boat: a breath, the eyes on what stands on the post; and where the boat still glides in, the ride on it.
  const boat = floorUnder(p);
  // His first look where the boat has come to rest is the look of the picture of the place (the lead's notes
  // n2620 of Dec 4, 2026, point 3, and n2750, ruling b: "The rest only. S01's look is owed at the boat's rest; the
  // take's start keeps its look ahead along the boat's way"): there his eyes stand where the camera of the picture
  // stands, and his look goes the way the first area's camera looks (world/layout.json, from its `p` to its
  // `look_at`: down over the bow), from his own eyes, for a longest look once his head has come to it. Before it,
  // as the boat carries him in, and after it: the eyes on what stands on the post, ahead along the boat's way.
  const shot = (p.world.sources.layout.areas.find((a) => a.unit === p.world.table.areas[0].unit) as unknown as { cameras?: { p?: number[]; look_at?: number[] }[] } | undefined)?.cameras?.[0];
  const along: Vec3 | null = Array.isArray(shot?.p) && Array.isArray(shot?.look_at) && shot.p.length === 3 && shot.look_at.length === 3 ? [shot.look_at[0] - shot.p[0], shot.look_at[1] - shot.p[1], shot.look_at[2] - shot.p[2]] : null;
  const pictured = along === null ? null : (): Vec3 => plus(p.state.walker.head.p, along);
  const held = p.n.aimEaseSeconds + p.n.headSettleSeconds + p.n.lookSeconds[1];
  lookAt(p, () => gripOf(p, things[0]), 0.8);
  const rode = ridesIn(p, boat, () => gripOf(p, things[0]), pictured ?? undefined);
  if (pictured !== null && rode > 0) {
    p.wait(held);
    lookAt(p, () => gripOf(p, things[0]), 0.8);
  }
  // Off the boat and to the post, the eyes on the way first and on the post as he comes near.
  p.gaze = null;
  const first = gripOf(p, things[0]);
  const off = path[1]?.p ?? p.feet;
  const d = Math.hypot(off[0] - first[0], off[2] - first[2]);
  const stand: [number, number] = [first[0] + ((off[0] - first[0]) / d) * p.n.standOffM, first[2] + ((off[2] - first[2]) / d) * p.n.standOffM];
  p.walk([stand]);
  p.until(() => p.flatTo(stand) < 1, 60);
  p.gaze = first;
  if (!p.arrive(60)) throw new Missed(`The performer: did not come to the post by tick ${p.state.tick}.`);
  p.wait(0.4);
  lookAround(p, 3);
  // The machete out of the post, then the lantern off its hook; the second hand sets off while the first is still on its way to rest.
  takeThing(p, things[0]);
  p.wait(0.35);
  for (const thing of things.slice(1)) takeThing(p, thing);
  // He looks down the way he will go, the lantern settling in his hand.
  const next = path[2]?.p;
  if (next) lookAt(p, [next[0], p.state.walker.head.p[1] - 0.3, next[2]], 1);
  for (const hand of ['main', 'other'] as const) p.settled(hand);
  p.wait(0.8);
}
