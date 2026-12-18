// The rig of the walker's hands (the lead's ruling of Dec 3, 2026, 9:12 AM MT): one skin over a skeleton for each
// hand, a file built by script (./model.json names the script and its commit), and this code, which sets every
// bone of it from the state at every tick. Nothing is kept from one tick to the next and no clock is read: the
// same state gives the same bones. What the file's maker wrote beside it stands in ./skin.json: the turn of each
// bone with the hand open and with the hand shut round a grip, each in the frame of the bone's parent as the file
// holds a node, and the grip itself, in the file's own frame (the wrist at its origin, the fingers toward -z, the
// back of the hand up). The other hand is a second file, the first one mirrored: a mirrored pose would turn the
// faces inside out.
import type { BoneSet, BuiltModel, Pose, Quat, Vec3 } from '../core/draw.ts';
import type { World } from '../walk/contract.ts';
import { quatTimes, turnedBy } from '../walk/geometry.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE, type Side } from '../capture/hand-side.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { gapToThing, gripPoint, isRound, kindOf, onBody, sizeOf, type ThingKind } from './places.ts';
import type { HandsSlot } from './slot.ts';
import { PUBLIC_DIR } from '../core/public-dir.ts';
import skin from './skin.json';
import { thingBox, thingRing } from './built.ts';

/** How far over its file's origin (its top, where the hold has it) the light's highest point stands: the top of the ring of wire it hangs by (./things.json, the box of its file). */
const RING_TOP_M = thingBox('light').max[1];
/** How thick the wire of that ring is (./things.json, as the bake made it). */
const RING_WIRE_M = thingRing('light').wireM;

interface SkinOfSide { open: Record<string, number[]>; closed: Record<string, number[]>; hook: Record<string, number[]>; grip: { centre: number[]; axis: number[]; radiusM: number; hook: { at: number[]; into: number[]; across: number[] } }; arm: { bones: string[]; rest: Record<string, number[]>; end: number[][]; lengthM: number; upper?: string; elbow?: number[] } }
const SKINS = skin.hands as Record<Side, SkinOfSide>;

/** The side of the body a hand is on. */
export const sideOfHand = (hand: HandName): Side => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);

/** The file of a hand's skin, as a path from the root of the repo: the folder the site is served from and the path hands.build.models gives under it. */
export function handFile(world: World, hand: HandName): string {
  const models = buildOf(world).models;
  return `${PUBLIC_DIR}/${sideOfHand(hand) === 'right' ? models.handRight : models.handLeft}`;
}

/**
 * The lighter files of a hand's skin, by the name of the tier of the page that draws each (hands.build.lighterModels):
 * the same hand with fewer triangles, each as a path from the root of the repo. The drawer takes a tier's file where
 * the page stands at that tier and the hand's own file at every other (../core/draw.ts, `files`).
 */
export function handFiles(world: World, hand: HandName): Record<string, string> {
  const right = sideOfHand(hand) === 'right';
  return Object.fromEntries(Object.entries(buildOf(world).lighterModels).map(([tier, models]) => [tier, `${PUBLIC_DIR}/${right ? models.handRight : models.handLeft}`]));
}

const unit = (q: Quat): Quat => { const n = Math.hypot(q[0], q[1], q[2], q[3]); return [q[0] / n, q[1] / n, q[2] / n, q[3] / n]; };

/** From one turn to another by the shortest way: a at 0, b at 1. */
export function between(a: Quat, b: Quat, share: number): Quat {
  let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const to: Quat = dot < 0 ? [-b[0], -b[1], -b[2], -b[3]] : [b[0], b[1], b[2], b[3]];
  dot = Math.min(1, Math.abs(dot));
  const angle = Math.acos(dot);
  if (angle < 1e-6) return unit([a[0] + (to[0] - a[0]) * share, a[1] + (to[1] - a[1]) * share, a[2] + (to[2] - a[2]) * share, a[3] + (to[3] - a[3]) * share]);
  const [wa, wb] = [Math.sin((1 - share) * angle) / Math.sin(angle), Math.sin(share * angle) / Math.sin(angle)];
  return unit([a[0] * wa + to[0] * wb, a[1] * wa + to[1] * wb, a[2] * wa + to[2] * wb, a[3] * wa + to[3] * wb]);
}

/** How far a hand is shut, 0 (open) to 1 (shut round a grip): from the thing it holds, as hands.build.gripCurl01 has its kind; a shut hand that holds nothing is shut whole; an open one is open. */
export function curlOf(world: World, slot: HandsSlot, hand: HandName): number {
  if (slot.journal?.hand === hand) return 0;
  if (slot.spanner?.hand === hand) return buildOf(world).spannerGrip.curl01;
  const curl = buildOf(world).gripCurl01;
  const part = slot.hands[hand];
  if (part.holds !== null) return curl[kindOf(world, part.holds)];
  if (part.closed) return 1;
  // An open hand that reaches to a thing (reachOf, a trial): half shut round it as it arrives.
  const reach = reachOf(world, slot, hand);
  return reach ? (curl[kindOf(world, reach.tool.id)] / 2) * reach.share01 : 0;
}

/** Whether a hand carries the light, and so holds its forefinger bent to a hook through the ring of wire the light hangs by. */
export function hooksRing(world: World, slot: HandsSlot, hand: HandName): boolean {
  const holds = slot.hands[hand].holds;
  return holds !== null && kindOf(world, holds) === 'light';
}

/**
 * The fingers that are parted in a shut hand, and how many times `hands.build.fingerPartDeg` each first bone is
 * turned: the fore and the ring finger once, the little finger twice. The middle finger is the one they part from.
 */
const PARTED: Record<string, number> = { index_1: 1, ring_1: 1, little_1: 2 };
const PARTED_FROM = 'middle_1';

/**
 * Every bone of a hand's skin at a curl: each turned from its open turn to its shut one by that share, in its
 * parent's frame as the file holds it. A hand that carries a ring of wire (`hooked`) is shut as the others are but
 * for the bones ./skin.json names under `hook`: the forefinger's, bent to a hook that stands clear of the next finger,
 * and the thumb's, laid beside it and out from under the fist, where it would stand in the cap of the light.
 *
 * `partDeg` (hands.build.fingerPartDeg, which the caller reads; 0 parts nothing): the fingers of the file are shut
 * straight beside each other, and a fist of them reads as one mass. So the first bones of the fore, ring and little
 * fingers are turned sideways after their bend, about the bone's own third axis (the one the open hand's fan turns
 * about), away from the middle finger: to the side on which the open hand of the file has each of them. By the share
 * the hand is shut: an open hand is as the file has it. A bone the hook holds is not parted.
 */
export function bonesOf(side: Side, curl01: number, hooked = false, partDeg = 0): Record<string, BoneSet> {
  const of = SKINS[side];
  const share = Math.min(1, Math.max(0, curl01));
  const bones: Record<string, BoneSet> = {};
  for (const name of Object.keys(of.open)) {
    const held = hooked && of.hook[name] !== undefined;
    const shut = held ? of.hook[name] : of.closed[name];
    const q = between(of.open[name] as unknown as Quat, shut as unknown as Quat, share);
    const times = PARTED[name];
    if (times === undefined || held || partDeg === 0 || share === 0) { bones[name] = { q }; continue; }
    // The side of the middle finger this one stands on in the open hand: the sign of its fan against the middle one's.
    const fan = (of.open[name] as unknown as Quat)[2] - (of.open[PARTED_FROM] as unknown as Quat)[2];
    const half = (Math.sign(fan) * times * partDeg * share * Math.PI) / 360;
    bones[name] = { q: unit(quatTimes(q, [0, 0, Math.sin(half), Math.cos(half)])) };
  }
  return bones;
}

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const length = (v: Vec3): number => Math.hypot(v[0], v[1], v[2]);

/** The turn whose matrix has these three rows (each a unit vector, at right angles, right-handed). */
function turnOfRows(x: Vec3, y: Vec3, z: Vec3): Quat {
  const trace = x[0] + y[1] + z[2];
  if (trace > 0) { const s = Math.sqrt(trace + 1) * 2; return unit([(z[1] - y[2]) / s, (x[2] - z[0]) / s, (y[0] - x[1]) / s, s / 4]); }
  if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; return unit([s / 4, (x[1] + y[0]) / s, (x[2] + z[0]) / s, (z[1] - y[2]) / s]); }
  if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; return unit([(x[1] + y[0]) / s, s / 4, (y[2] + z[1]) / s, (x[2] - z[0]) / s]); }
  const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
  return unit([(x[2] + z[0]) / s, (y[2] + z[1]) / s, s / 4, (y[0] - x[1]) / s]);
}

/**
 * How the skin of a hand is turned to the hold while it is shut round a grip that runs along the hold's forward
 * (the blade's): the grip of the file comes to lie along the hold's z, its thumb's side toward -z, where the
 * blade leaves the fist; and the forearm, as far as it stands across the grip, points up, so that the palm faces
 * the body's middle. That is how a hand holds a blade that points flat ahead: the arm comes down to it.
 */
export function gripTurn(side: Side): Quat {
  const a = SKINS[side].grip.axis as unknown as Vec3;
  const along = a[2];                                    // the forearm runs along the file's +z
  const across: Vec3 = [-a[0] * along, -a[1] * along, 1 - a[2] * along];
  const far = length(across);
  const f: Vec3 = [across[0] / far, across[1] / far, across[2] / far];
  const n = cross(a, f);
  return turnOfRows([-n[0], -n[1], -n[2]], f, a);
}

/**
 * How the skin of a hand is turned to the hold while it carries the light by its ring: about the rod of its own
 * grip, along which the ring's top lies in the crook of the forefinger, by hands.build.lanternHoldTurnDeg, the
 * fingers up. The fist stays over the ring; the back of the hand comes to stand along the forearm that rises to it.
 * (onRing then turns the hand about the light's upright, so that the wire lies straight across the finger.)
 */
export function ringTurn(world: World, side: Side): Quat {
  const a = toUnit(SKINS[side].grip.axis as unknown as Vec3);
  if (!a) return [0, 0, 0, 1];
  // The rod runs toward the little finger's side: on the right hand a turn about it lifts the fingers, on the left one lowers them.
  const half = ((a[0] >= 0 ? 1 : -1) * buildOf(world).lanternHoldTurnDeg * Math.PI) / 360;
  const s = Math.sin(half);
  return [a[0] * s, a[1] * s, a[2] * s, Math.cos(half)];
}

/**
 * Where the skin of a hand stands that carries the light by its ring (the lead's notes n2390 of Dec 4, 2026,
 * 5:20 AM MT, point 2b, and n2430 of 7:35 AM MT, point 3): the forefinger is bent to a hook through the ring, the
 * others are shut beside it. `hook` is the hollow of that finger's last joint on the skin (./skin.json,
 * grip.hook), `q` the turn of the skin as the hold has it, `top` the top of the light, where its file's origin
 * is, and `lamp` the turn of the light.
 *   Straight: the hand is turned about the light's own upright until the way across the finger lies in the plane
 *   of the ring (the file's x and y), so that the wire runs straight across the finger and not askew through the fist.
 *   In the hook: the middle of the wire at the ring's top lies half the wire's thickness off the skin of the
 *   hollow, so the wire rests on the finger and stands in no flesh; the ring and the cap show under the fist.
 */
export function onRing(hook: { at: number[]; into: number[]; across: number[] }, q: Quat, top: Vec3, lamp: Quat): Pose {
  const inLamp = turnedBy(turnedBy(hook.across as unknown as Vec3, q), back(lamp));
  let yaw = Math.atan2(inLamp[2], inLamp[0]);
  if (Math.abs(yaw) > Math.PI / 2) yaw -= Math.sign(yaw) * Math.PI;       // the nearer of the two ways along the ring's plane
  const about: Quat = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
  const turned = unit(quatTimes(quatTimes(quatTimes(lamp, about), back(lamp)), q));
  const up = turnedBy([0, 1, 0], lamp);
  const wire = RING_TOP_M - RING_WIRE_M / 2;
  const lies = turnedBy([0, 1, 2].map((i) => hook.at[i] + hook.into[i] * (RING_WIRE_M / 2)) as unknown as Vec3, turned);
  return { p: [top[0] + up[0] * wire - lies[0], top[1] + up[1] * wire - lies[1], top[2] + up[2] * wire - lies[2]], q: turned };
}

/** The places a thing waits at off the walker: where it was found, or where he set it down. */
const WAITS: readonly string[] = ['found', 'down'];

/** What reachOf finds for a hand: the thing it reaches to, how far it has arrived (0 at the edge of taking distance, 1 at the thing), and the pose of its skin as drawn. */
export interface Reach { tool: World['table']['tools'][number]; share01: number; pose: Pose }

/** The skin of a free hand: it lies along its hold, its middle at the hold's place, so its wrist stands half its length behind. */
function freePose(world: World, at: Vec3, q: Quat): Pose {
  const behind = turnedBy([0, 0, buildOf(world).handSizeM[2] / 2], q);
  return { p: [at[0] + behind[0], at[1] + behind[1], at[2] + behind[2]], q: [q[0], q[1], q[2], q[3]] };
}

/**
 * A trial behind the key `hands.build.reachTrial` (the lead's notes n2700 of Dec 4, 2026, 9:46 PM MT, point 2, and
 * n2740 of 10:25 PM MT, point 2): how an open, empty hand is drawn while a thing that waits lies within taking
 * distance of it. Taking distance is the state's own measure (./systems.ts, `close`): the gap from the hand to the
 * thing no more than `hands.build.reachM`, and for a thing of two hands both hands empty and that near. The hand
 * is drawn on its way to the nearest such thing, as far ahead of where the device has it as the device's hand has
 * come inside the taking distance: at the edge it is drawn where the device has it, and it has arrived when the
 * gap is half the reach or less, so that it neither starts nor ends in one tick; its turn runs ahead of its way. Arrived, it lies where it lies
 * at the tick he closes on a grip (a blade, a light), its palm at the grip's surface; at a plain thing its
 * middle stands half a hand's thickness off the nearest point of the thing's solid. Null where the key is off,
 * the hand is shut, holds a thing, or no such thing is that near: it is drawn where the device has it. The
 * drawing alone: the state's hand, the taking and every take stay as they are; whether the table lets him take
 * the thing in the state he is in is not read here.
 */
export function reachOf(world: World, slot: HandsSlot, hand: HandName): Reach | null {
  const n = buildOf(world) as ReturnType<typeof buildOf> & { reachTrial?: boolean };
  const part = slot.hands[hand];
  if (n.reachTrial !== true || part.closed || part.holds !== null) return null;
  const from = part.pose.p as unknown as Vec3;
  let best: { gap: number; tool: Reach['tool']; pose: Pose } | null = null;
  for (const tool of world.table.tools) {
    const thing = slot.things[tool.id];
    if (!thing?.pose || !WAITS.includes(thing.place)) continue;
    const pose = thing.pose;
    const gap = gapToThing(world, tool, pose, from);
    if (gap > n.reachM || (best !== null && gap >= best.gap)) continue;
    if (tool.hands > 1 && !HAND_NAMES.every((h) => slot.hands[h].holds === null && gapToThing(world, tool, pose, slot.hands[h].pose.p as unknown as Vec3) <= n.reachM)) continue;
    best = { gap, tool, pose };
  }
  if (best === null) return null;
  const { tool, pose, gap } = best;
  const side = sideOfHand(hand);
  const kind = kindOf(world, tool.id);
  const own = part.pose.q as unknown as Quat;
  let arrived: Pose;
  if (kind === 'plain') {
    // The nearest point of its solid, in the thing's own frame: a round thing's is a disc lying flat, another's a box.
    const size = sizeOf(world, tool);
    const inThing = turnedBy(less(from, pose.p as unknown as Vec3), back(pose.q as unknown as Quat));
    const y = Math.max(-size[1] / 2, Math.min(size[1] / 2, inThing[1]));
    const flat = Math.hypot(inThing[0], inThing[2]);
    const near: Vec3 = isRound(world, tool)
      ? (flat > size[0] / 2 ? [(inThing[0] / flat) * (size[0] / 2), y, (inThing[2] / flat) * (size[0] / 2)] : [inThing[0], y, inThing[2]])
      : [Math.max(-size[0] / 2, Math.min(size[0] / 2, inThing[0])), y, Math.max(-size[2] / 2, Math.min(size[2] / 2, inThing[2]))];
    const on = plus(pose.p as unknown as Vec3, turnedBy(near, pose.q as unknown as Quat));
    const out = less(from, on);
    const far = length(out);
    // The palm at the surface: the hand's middle half its thickness off it, on the side the hand comes from.
    arrived = freePose(world, far > 0 ? plus(on, out, n.handSizeM[1] / 2 / far) : on, own);
  } else {
    // As at the tick he closes (skinPose): the grip of the file on the thing's grip, or the forefinger at the ring of wire.
    const q = quatTimes(own, kind === 'blade' ? gripTurn(side) : ringTurn(world, side));
    const on = gripPoint(world, tool, pose);
    const of = SKINS[side].grip;
    if (kind === 'light') arrived = onRing(of.hook, q, on, pose.q as Quat);
    else {
      const off = turnedBy(of.centre as unknown as Vec3, q);
      arrived = { p: [on[0] - off[0], on[1] - off[1], on[2] - off[2]], q: [q[0], q[1], q[2], q[3]] };
    }
  }
  const free = freePose(world, from, own);
  const share01 = gap <= 0 ? 1 : Math.min(1, (n.reachM - gap) / gap);
  // The turn runs ahead of the way, by the square of what is left of it: the hand has all but turned to the grip
  // before it is there, and goes round it rather than past it; like the way, it neither starts nor ends in one tick.
  const turn01 = 1 - (1 - share01) * (1 - share01);
  const q = between(free.q as unknown as Quat, arrived.q as unknown as Quat, turn01);
  return {
    tool,
    share01,
    pose: { p: [0, 1, 2].map((i) => free.p[i] + (arrived.p[i] - free.p[i]) * share01) as unknown as Pose['p'], q: [q[0], q[1], q[2], q[3]] },
  };
}

/**
 * The skin of a hand that carries a plain thing of one hand (the idol): the hand lies under the thing, its palm
 * turned up against the thing's underside and its fingers along the thing's forward, its middle half a hand's
 * thickness under the middle of that underside. The state has such a thing at the hand's own place (./places.ts,
 * heldPose), which drew the forearm ending inside the stone with no hand to be seen; the thing stays where the
 * state has it and the drawn hand alone goes under it: no tick of a take moves by it.
 */
export function palmUnder(world: World, tool: World['table']['tools'][number], pose: Pose): Pose {
  const under = sizeOf(world, tool)[1] / 2 + buildOf(world).handSizeM[1] / 2;
  // Half a turn about the hand's own length brings the palm up.
  const q = quatTimes(pose.q as unknown as Quat, [0, 0, 1, 0]);
  return freePose(world, [pose.p[0], pose.p[1] - under, pose.p[2]], q);
}

/** Where the skin of a hand stands at this tick: the place and the turn of its file's origin, the wrist. */
export function skinPose(world: World, slot: HandsSlot, hand: HandName): Pose {
  const n = buildOf(world);
  const part = slot.hands[hand];
  const grip = slot.journal;
  if (grip?.hand === hand) {
    const delta = quatTimes(part.pose.q, grip.back);
    const middle = plus(part.pose.p, turnedBy(grip.support, delta));
    return freePose(world, middle, quatTimes(quatTimes(delta, grip.tilt), [0, 0, 1, 0]));
  }
  if (slot.spanner?.hand === hand) {
    // The fitted wrist is relative to the iron, not to the palm that carries it.
    const tool = slot.spanner.pose, wrist = n.spannerGrip[hand];
    return { p: plus(tool.p, turnedBy(wrist.p, tool.q)), q: quatTimes(tool.q, wrist.q) };
  }
  const side = sideOfHand(hand);
  const held = part.holds === null ? null : world.table.tools.find((t) => t.id === part.holds);
  const thing = held ? slot.things[held.id] : undefined;
  const kind: ThingKind | null = held ? kindOf(world, held.id) : null;
  if (held && thing?.pose && kind !== 'plain') {
    // Shut round the grip of a blade: the grip of the file lies on the point of the thing a hand closes on. On the ring of a light: onRing.
    const q = quatTimes(part.pose.q, kind === 'blade' ? gripTurn(side) : ringTurn(world, side));
    const on = gripPoint(world, held, thing.pose);
    const of = SKINS[side].grip;
    if (kind === 'light') return onRing(of.hook, q, on, thing.pose.q as Quat);
    const off = turnedBy(of.centre as unknown as Vec3, q);
    return { p: [on[0] - off[0], on[1] - off[1], on[2] - off[2]], q: [q[0], q[1], q[2], q[3]] };
  }
  // A plain thing of one hand (the idol) stands on the palm: palmUnder.
  if (held && thing?.pose && kind === 'plain' && held.hands === 1 && !isRound(world, held)) return palmUnder(world, held, thing.pose);
  // Free, or at a plain thing of two hands: the hand lies along its hold, its middle at the hold's place, so its wrist stands half its length behind.
  // An open, empty hand near a thing that waits is drawn on its way to it (reachOf, a trial behind its key).
  return reachOf(world, slot, hand)?.pose ?? freePose(world, part.pose.p as unknown as Vec3, part.pose.q as unknown as Quat);
}

const back = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];

const less = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** A vector at its length 1, or null where it has none. */
const toUnit = (v: Vec3): Vec3 | null => { const n = length(v); return n > 1e-9 ? [v[0] / n, v[1] / n, v[2] / n] : null; };

/**
 * The elbow a hand's forearm aims at (the lead's ruling of Dec 3, 2026, 5:38 PM MT, point 3): a place on the
 * walker's body below his eyes and on the hand's own side, drawn back behind his middle (hands.build.arm). It is
 * placed from where his eyes are at the tick (the body's `eyesUpM` over his feet), not from the standing eye
 * height (the lead's note n2180 of Dec 4, 2026, 12:51 AM MT, point 1): while he ducks or crouches it comes down
 * with his head, so that the forearm comes into his view from below or from the side in every state. Placed from
 * the standing height it stood 0.60 m over the eyes of a walker ducked under the water, and the forearm of a
 * hand in his view ran up out of the top of it (MEASURED by perform_builder on `agent/perform` `5c7f71ae`, 18
 * ticks). It moves with the body alone: nothing is kept from tick to tick.
 *   Where a slot states the point a hand's arm runs toward (./slot.ts, `armTo`: the hand with the light held up
 * into his own view, ./held-up.ts), that point is taken in its place. No slot of a state states one, so every
 * tick of a take keeps the point behind him.
 */
export function elbowOf(world: World, slot: HandsSlot, hand: HandName): Vec3 {
  const stated = slot.hands[hand].armTo;
  if (stated) return [stated[0], stated[1], stated[2]];
  const arm = buildOf(world).arm;
  return onBody(slot.body, hand, [arm.elbowToSideM, slot.body.eyesUpM - arm.elbowBelowEyesM, arm.elbowBehindM]);
}

/** The turn that brings one direction onto another by the shortest way (each of length 1). */
function turnOnto(from: Vec3, to: Vec3): Quat {
  const w = 1 + dot(from, to);
  if (w < 1e-9) {
    // Straight back: half a turn about any line across it.
    const any = toUnit(cross(from, Math.abs(from[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])) as Vec3;
    return [any[0], any[1], any[2], 0];
  }
  const axis = cross(from, to);
  return unit([axis[0], axis[1], axis[2], w]);
}

/** The turn of the chain of bones that carries the forearm (./skin.json, `arm.bones`), each in its parent's frame, the first bone's first. */
const chained = (names: string[], of: (name: string) => Quat): Quat => names.reduce<Quat>((q, name) => quatTimes(q, of(name)), [0, 0, 0, 1]);

/**
 * The walker's shoulder on a hand's side (the lead's note n2130 of Dec 3, 2026, 10:45 PM MT, point 2): a place on
 * his body under his eyes, to the hand's side and a little behind his middle (hands.build.arm). The upper arm
 * hangs from it. Like the elbow it is placed from where his eyes are at the tick (the body's `eyesUpM`), and
 * comes down with his head while he ducks. It moves with the body alone.
 */
export function shoulderOf(world: World, slot: HandsSlot, hand: HandName): Vec3 {
  const arm = buildOf(world).arm;
  return onBody(slot.body, hand, [arm.shoulderToSideM, slot.body.eyesUpM - arm.shoulderBelowEyesM, arm.shoulderBehindM]);
}

/**
 * The point the skin behind the elbow runs toward: at the shoulder's height and on its side, as far behind the
 * walker's middle as the point a straight arm aims at (hands.build.arm.elbowBehindM). The skin of the file runs
 * on behind the elbow for longer than an upper arm is long, so that its end is never seen (./arm.test.ts). Led
 * through the shoulder itself, that end stood up beside the walker's head and came into his view at 126 ticks of
 * the whole take (MEASURED, Dec 3, 2026); so the upper arm rises from the elbow to the shoulder's height leaning
 * back, and its end lies behind him.
 */
export function behindShoulderOf(world: World, slot: HandsSlot, hand: HandName): Vec3 {
  const arm = buildOf(world).arm;
  return onBody(slot.body, hand, [arm.shoulderToSideM, slot.body.eyesUpM - arm.shoulderBelowEyesM, arm.elbowBehindM]);
}

const plus = (a: Vec3, b: Vec3, times = 1): Vec3 => [a[0] + b[0] * times, a[1] + b[1] * times, a[2] + b[2] * times];

/** A share that rises smoothly from 0 at one number to 1 at another. */
const eased = (from: number, to: number, at: number): number => { const t = Math.min(1, Math.max(0, (at - from) / (to - from))); return t * t * (3 - 2 * t); };

/**
 * How far a hand's arm is bent at its elbow at this tick, from 1 (wholly: the elbow lies where the two lengths of
 * the arm put it) to 0 (the arm is straight). It is 1 while the wrist stands no farther from the shoulder than the
 * longer of the arm's two lengths, and falls to 0 where the wrist stands the two lengths together from it, the
 * arm's reach: an arm held out straightens. 0 in a file with no elbow.
 */
export function bendOf(world: World, slot: HandsSlot, hand: HandName, pose: Pose = skinPose(world, slot, hand)): number {
  const arm = SKINS[sideOfHand(hand)].arm;
  if (!arm.elbow || !arm.upper) return 0;
  const fore = length(arm.elbow as unknown as Vec3);
  const upper = buildOf(world).arm.upperArmM;
  return 1 - eased(Math.max(fore, upper), fore + upper, length(less(pose.p, shoulderOf(world, slot, hand))));
}

/** The way an elbow hangs from the line between shoulder and wrist: down, and out to the hand's own side of the body, in equal shares. A direction, not a length. */
export function hangsOf(slot: HandsSlot, hand: HandName): Vec3 {
  return toUnit(less(onBody(slot.body, hand, [1, -1, 0]), onBody(slot.body, hand, [0, 0, 0]))) as Vec3;
}

/**
 * Where the elbow of a hand's arm lies at this tick, in the world (the same note): the joint between the forearm,
 * whose length is the file's own (./skin.json, `arm.elbow`), and the upper arm (hands.build.arm.upperArmM), which
 * hangs from the shoulder (shoulderOf). The two lengths and the line from the shoulder to the wrist leave the
 * elbow a ring to lie on; it lies on that ring where an elbow hangs: as far down and out to its own side as the
 * ring goes (hangsOf). The ring's point nearest the point behind him (elbowOf) was tried first and stood before
 * his eyes with a hand held up near his face, where that point, the shoulder and the wrist lie in one line
 * (MEASURED, Dec 3, 2026: the lantern 0.34 m before the eyes). As the wrist is held out toward the arm's reach the arm
 * straightens (bendOf): the forearm swings from the line to that elbow onto the line to the point behind him,
 * and past the reach the arm is straight along it (the lead's word of Dec 3, 2026, 10:58 PM MT, note n2140,
 * point 5), so that its far end stays out of his view however far a hand is held out. Nothing is kept from tick
 * to tick: the same state gives the same elbow.
 */
export function elbowAt(world: World, slot: HandsSlot, hand: HandName, pose: Pose = skinPose(world, slot, hand)): Vec3 {
  const arm = SKINS[sideOfHand(hand)].arm;
  const aim = elbowOf(world, slot, hand);
  if (!arm.elbow || !arm.upper) return aim;
  const fore = length(arm.elbow as unknown as Vec3);
  const upper = buildOf(world).arm.upperArmM;
  const straight = toUnit(less(aim, pose.p));
  const bend = bendOf(world, slot, hand, pose);
  const shoulder = shoulderOf(world, slot, hand);
  const out = less(pose.p, shoulder);
  const along = toUnit(out);
  if (straight === null) return aim;
  if (along === null || bend <= 0) return plus(pose.p, straight, fore);
  // Two rounds about the shoulder and the wrist meet in a ring about the line between them.
  const apart = Math.min(fore + upper, Math.max(length(out), Math.abs(fore - upper)));
  const up = (upper * upper - fore * fore + apart * apart) / (2 * apart);
  const wide = Math.sqrt(Math.max(0, upper * upper - up * up));
  const middle = plus(shoulder, along, up);
  // On the ring the elbow hangs down and out to its own side (hangsOf), as far as the line from the shoulder to the wrist lets it.
  const hangs = hangsOf(slot, hand);
  const across = toUnit(plus(hangs, along, -dot(hangs, along))) ?? (toUnit(cross(along, Math.abs(along[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])) as Vec3);
  const bent = toUnit(less(plus(middle, across, wide), pose.p)) ?? straight;
  // The forearm of the skin has its own length: its elbow lies at that length from the wrist, between the two lines by how far the arm is bent.
  const toward = toUnit(plus([straight[0] * (1 - bend), straight[1] * (1 - bend), straight[2] * (1 - bend)], bent, bend)) ?? straight;
  return plus(pose.p, toward, fore);
}

/** The turns of a hand's arm at this tick, in the file's own frame: the forearm's about the wrist, and the upper arm's (null in a file with no elbow), which also carries it about the elbow. */
function armTurns(world: World, slot: HandsSlot, hand: HandName, pose: Pose): { fore: Quat; upper: Quat | null } | null {
  const arm = SKINS[sideOfHand(hand)].arm;
  const middle = arm.end[arm.end.length - 1] as unknown as Vec3;
  const jointed = arm.elbow !== undefined && arm.upper !== undefined;
  const lies = toUnit(jointed ? (arm.elbow as unknown as Vec3) : middle);
  const elbow = elbowAt(world, slot, hand, pose);
  const toElbow = toUnit(less(elbow, pose.p));
  if (lies === null || toElbow === null) return null;
  // In the file's own frame: the wrist's pose turned back. The forearm's line is brought onto the line to the elbow by the shortest turn.
  const fore = turnOnto(lies, turnedBy(toElbow, back(pose.q)));
  if (!jointed) return { fore, upper: null };
  // The upper arm runs on from the elbow as the forearm's turn carries it; it is turned on from there, by the shortest turn, toward the line from the elbow up and back past the shoulder (behindShoulderOf).
  const runs = toUnit(less(middle, arm.elbow as unknown as Vec3));
  const toShoulder = toUnit(turnedBy(less(behindShoulderOf(world, slot, hand), elbow), back(pose.q)));
  if (runs === null || toShoulder === null) return { fore, upper: fore };
  // By how far the arm is bent: a straight arm's upper part runs straight on behind the forearm.
  const on = turnedBy(runs, fore);
  const bend = bendOf(world, slot, hand, pose);
  const toward = toUnit(plus([on[0] * (1 - bend), on[1] * (1 - bend), on[2] * (1 - bend)], toShoulder, bend)) ?? toShoulder;
  return { fore, upper: unit(quatTimes(turnOnto(on, toward), fore)) };
}

/**
 * Every bone of a hand's skin at this tick: the fingers and the thumb by how far the hand is shut, and the bones
 * of the arm. The forearm's bone (the last of `arm.bones`) is turned about the wrist so that the forearm runs
 * from the wrist to the elbow (elbowAt); the upper arm's bone (`arm.upper`), which hangs from it at the elbow, is
 * turned so that the upper arm runs from the elbow toward the shoulder (shoulderOf). One skin over a skeleton, set
 * by code from the state (addendum 015): no action of a file is played.
 */
export function bonesAt(world: World, slot: HandsSlot, hand: HandName, pose: Pose = skinPose(world, slot, hand)): Record<string, BoneSet> {
  const side = sideOfHand(hand);
  const arm = SKINS[side].arm;
  const bones = bonesOf(side, curlOf(world, slot, hand), hooksRing(world, slot, hand), buildOf(world).fingerPartDeg);
  if (slot.journal?.hand === hand) {
    // Drop the four open fingers just under the leather, about their parent's X axis.
    const half = buildOf(world).journal.supportTurnDeg * Math.PI / 360;
    for (const name of ['index_1', 'middle_1', 'ring_1', 'little_1']) {
      bones[name].q = unit(quatTimes([Math.sin(half), 0, 0, Math.cos(half)], bones[name].q));
    }
  }
  const turns = armTurns(world, slot, hand, pose);
  if (turns === null) return bones;
  const last = arm.bones[arm.bones.length - 1];
  const before = chained(arm.bones.slice(0, -1), (name) => bones[name].q);
  const rest = chained(arm.bones, (name) => arm.rest[name] as unknown as Quat);
  // The forearm's skin is turned by (the bones before it, then its own) over (the same at rest): its own is what is left.
  bones[last] = { q: unit(quatTimes(quatTimes(back(before), turns.fore), rest)) };
  if (turns.upper !== null && arm.upper !== undefined) {
    // The same for the upper arm's bone, one further down the chain.
    const above = chained(arm.bones, (name) => bones[name].q);
    bones[arm.upper] = { q: unit(quatTimes(quatTimes(back(above), turns.upper), quatTimes(rest, arm.rest[arm.upper] as unknown as Quat))) };
  }
  return bones;
}

/** Change one component of a straight arm and scale the other two together.
 * Never stretch the arm or invent a sideways direction for an axial aim. */
function reaim(d: Vec3, axis: 1 | 2, wanted: number, span: number, weight: number): Vec3 {
  const across = Math.hypot(d[0], d[axis === 1 ? 2 : 1]);
  if (across < 1e-9 || weight <= 0 || !Number.isFinite(wanted)) return d;
  const target = Math.max(-span, Math.min(span, wanted));
  const value = d[axis] + weight * (target - d[axis]);
  if (value === d[axis]) return d;
  const scale = Math.sqrt(Math.max(0, span * span - value * value)) / across;
  return [d[0] * scale, axis === 1 ? value : d[1] * scale, axis === 2 ? value : d[2] * scale];
}

/** Only the extended journal arm braces against stone. Pitch about the supporting
 * edge, then supply a private aim to the usual arm solver, retaining its bend. */
function braceJournal(world: World, slot: HandsSlot, hand: HandName, raw: Pose): { pose: Pose; armTo?: Vec3 } {
  const palm = slot.hands[hand].pose.p, feet = slot.body.feet;
  const radius = world.sources.config.walk.bodyWidthM / 2;
  const reach = Math.hypot(palm[0] - feet[0], palm[2] - feet[2]);
  if (reach <= radius) return { pose: raw };
  const solids = world.sources.layout.areas.find((area) => area.unit === 'sideroom')?.solids;
  const slab = solids?.find((s) => s.name === 'Raised slab');
  if (!solids || !slab?.size || slab.turn_y_deg) return { pose: raw };
  const { journal, handSizeM } = buildOf(world);
  const pad = journal.armRadiusM, span = SKINS[sideOfHand(hand)].arm.lengthM;
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  const ease = clamp((reach - radius) / radius);
  const sep = (centre: number, size: number, a: number, b = a) =>
    Math.max(0, centre - size / 2 - Math.max(a, b), Math.min(a, b) - centre - size / 2);
  const [sx, sy, sz] = slab.centre, [width, height, depth] = slab.size;
  const top = sy + height / 2;
  const gap = (p: Vec3, end = p) => Math.max(sep(sx, width, p[0], end[0]), sep(sz, depth, p[2], end[2]));
  // Fade out beyond the arm's reach rather than projecting remote poses into the room.
  const near = (distance: number) => clamp((span + pad - distance) / pad);
  const slabWeight = ease * near(Math.max(gap(raw.p), sep(sy, height, raw.p[1])));
  const deficit = top + pad - raw.p[1] - gap(raw.p);
  const pitch = slabWeight * clamp(deficit / (pad + journal.supportM));
  let pose = raw;
  if (pitch > 0) {
    const pivot: Vec3 = [0, -journal.supportM, -handSizeM[2] / 2 - journal.overhangM];
    const half = pitch * journal.wristPitchDeg * Math.PI / 360;
    const q = quatTimes(raw.q, [Math.sin(half), 0, 0, Math.cos(half)]);
    const press = journal.pressM * clamp(2 * pitch);
    const edge = plus(raw.p, turnedBy(less(pivot, [0, press, 0]), raw.q));
    pose = { p: less(edge, turnedBy(pivot, q)), q };
  }

  const p = pose.p, direction = toUnit(less(elbowOf(world, slot, hand), p));
  if (!direction) return { pose };
  const straight: Vec3 = [direction[0] * span, direction[1] * span, direction[2] * span];
  let d = straight;
  const end = plus(p, d);
  const above = top + pad - Math.max(0, gap(p, end) - pad);
  if (end[1] < above) d = reaim(d, 1, above - p[1], span, slabWeight);

  // Changing Z can enlarge the X projection. Test the entire sweep up to zero Z.
  const xy = Math.hypot(d[0], d[1]);
  const sweptX = xy > 1e-9 ? p[0] + span * d[0] / xy : p[0];
  let low = -Infinity, high = Infinity, nearest = Infinity;
  for (const wall of solids) {
    if (!wall.size || wall.turn_y_deg) continue;
    const north = wall.name === 'Jamb, left of the camera' || wall.name === 'Side passage wall, north';
    if (!north && wall.name !== 'Jamb, right of the camera' && wall.name !== 'Side passage wall, south') continue;
    const [x, y, z] = wall.centre, [w, h, l] = wall.size;
    const give = Math.max(0, sep(x, w, p[0], sweptX) - pad);
    nearest = Math.min(nearest, Math.max(sep(x, w, p[0]), sep(y, h, p[1]), sep(z, l, p[2])));
    if (north) high = Math.min(high, z - l / 2 - pad + give);
    else low = Math.max(low, z + l / 2 + pad - give);
  }
  const z = p[2] + d[2];
  if (low <= high && (z < low || z > high)) {
    d = reaim(d, 2, Math.max(low, Math.min(high, z)) - p[2], span, ease * near(nearest));
  }
  return d === straight ? { pose } : { pose, armTo: plus(p, d) };
}

function presentedHand(world: World, slot: HandsSlot, hand: HandName) {
  const raw = skinPose(world, slot, hand);
  const { pose, armTo } = slot.journal?.hand === hand ? braceJournal(world, slot, hand, raw) : { pose: raw };
  const view = armTo ? { ...slot, hands: { ...slot.hands, [hand]: { ...slot.hands[hand], armTo } } } : slot;
  return { pose, bones: bonesAt(world, view, hand, pose) };
}

/**
 * Where the far end of a hand's arm stands at this tick, in the world: the points of the skin round the end and
 * its middle last, as the file's maker wrote them (./skin.json, `arm`), carried by the bones of the arm as this
 * tick sets them (about the wrist, and behind the elbow about the elbow) and by the wrist's pose. The walker
 * never sees the end of his own arm: ./arm.test.ts holds these points outside his view at every tick of the whole take.
 */
export function armEnd(world: World, slot: HandsSlot, hand: HandName): Vec3[] {
  const arm = SKINS[sideOfHand(hand)].arm;
  const { pose, bones } = presentedHand(world, slot, hand);
  const chain = arm.upper !== undefined && arm.elbow !== undefined ? [...arm.bones, arm.upper] : arm.bones;
  // The turn of the arm's far part from where it lies at rest, read back from the bones themselves.
  const turn = quatTimes(chained(chain, (name) => bones[name].q), back(chained(chain, (name) => arm.rest[name] as unknown as Quat)));
  const fore = quatTimes(chained(arm.bones, (name) => bones[name].q), back(chained(arm.bones, (name) => arm.rest[name] as unknown as Quat)));
  const pivot: Vec3 = chain === arm.bones ? [0, 0, 0] : (arm.elbow as unknown as Vec3);
  const carried = turnedBy(pivot, fore);
  return arm.end.map((point): Vec3 => {
    const at = turnedBy(plus(carried, turnedBy(less(point as unknown as Vec3, pivot), turn)), pose.q);
    return [pose.p[0] + at[0], pose.p[1] + at[1], pose.p[2] + at[2]];
  });
}

/** A hand as a thing to draw: its skin's file at the wrist's pose, every bone set from the state. */
export function handModel(world: World, slot: HandsSlot, hand: HandName, part: string): BuiltModel {
  return { is: 'model', part, unit: HANDS, standIn: false, file: handFile(world, hand), files: handFiles(world, hand), ...presentedHand(world, slot, hand) };
}
