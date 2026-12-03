// What the performer does along the route, in the words of the walk's table: each act of the outline is played
// by the head, the feet and the hands, and is done when the walk's own state says so. The things, the hands they
// ride in, the places and the acts come from the table, the layout and the config, read by code; no id is written here.
import type { HandName, Vec3 } from '../walk/contract.ts';
import { slotOf } from '../walk/state.ts';
import { facing } from '../walk/geometry.ts';
import type { Input } from '../walk/types.ts';
import { gripPoint } from '../hands/places.ts';
import { HANDS, buildOf as handsBuild } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { apart, plus, type Performer } from './performer.ts';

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

/** Looks around: to one side, to the other, and up, each as far and as long as the seed draws, never the same twice. */
export function lookAround(p: Performer, looks: number): void {
  const s = p.stream('around');
  let side = s.next() < 0.5 ? 1 : -1;
  for (let i = 0; i < looks; i += 1) {
    const yaw = p.state.walker.rig.yawDeg + side * (35 + 55 * s.next());
    const far = 6 + 10 * s.next();
    const [fx, fz] = facing(yaw);
    const eye = p.state.walker.head.p;
    lookAt(p, [eye[0] + fx * far, eye[1] + far * (0.35 * s.next() - 0.12), eye[2] + fz * far]);
    side = -side;
  }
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
  // In the boat: a breath, the eyes on what stands on the post.
  lookAt(p, () => gripOf(p, things[0]), 0.8);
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
