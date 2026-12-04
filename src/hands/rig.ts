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
import { HANDS, buildOf, type HandName } from './numbers.ts';
import { gripPoint, kindOf, onBody, type ThingKind } from './places.ts';
import type { HandsSlot } from './slot.ts';
import { PUBLIC_DIR } from '../core/public-dir.ts';
import skin from './skin.json';

interface SkinOfSide { open: Record<string, number[]>; closed: Record<string, number[]>; grip: { centre: number[]; axis: number[] }; arm: { bones: string[]; rest: Record<string, number[]>; end: number[][]; lengthM: number } }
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
  const curl = buildOf(world).gripCurl01;
  const part = slot.hands[hand];
  if (part.holds !== null) return curl[kindOf(world, part.holds)];
  return part.closed ? 1 : 0;
}

/** Every bone of a hand's skin at a curl: each turned from its open turn to its shut one by that share, in its parent's frame as the file holds it. */
export function bonesOf(side: Side, curl01: number): Record<string, BoneSet> {
  const of = SKINS[side];
  const share = Math.min(1, Math.max(0, curl01));
  const bones: Record<string, BoneSet> = {};
  for (const name of Object.keys(of.open)) bones[name] = { q: between(of.open[name] as unknown as Quat, of.closed[name] as unknown as Quat, share) };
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

/** Where the skin of a hand stands at this tick: the place and the turn of its file's origin, the wrist. */
export function skinPose(world: World, slot: HandsSlot, hand: HandName): Pose {
  const n = buildOf(world);
  const part = slot.hands[hand];
  const side = sideOfHand(hand);
  const held = part.holds === null ? null : world.table.tools.find((t) => t.id === part.holds);
  const thing = held ? slot.things[held.id] : undefined;
  const kind: ThingKind | null = held ? kindOf(world, held.id) : null;
  if (held && thing?.pose && kind !== 'plain') {
    // Shut round the grip of a blade or the top of a light: the grip of the file lies on the point of the thing a hand closes on.
    const q = kind === 'blade' ? quatTimes(part.pose.q, gripTurn(side)) : part.pose.q;
    const on = gripPoint(world, held, thing.pose);
    const off = turnedBy(SKINS[side].grip.centre as unknown as Vec3, q);
    return { p: [on[0] - off[0], on[1] - off[1], on[2] - off[2]], q: [q[0], q[1], q[2], q[3]] };
  }
  // Free, or at a plain thing: the hand lies along its hold, its middle at the hold's place, so its wrist stands half its length behind.
  const back = turnedBy([0, 0, n.handSizeM[2] / 2], part.pose.q);
  return { p: [part.pose.p[0] + back[0], part.pose.p[1] + back[1], part.pose.p[2] + back[2]], q: [part.pose.q[0], part.pose.q[1], part.pose.q[2], part.pose.q[3]] };
}

const back = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];

const less = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** A vector at its length 1, or null where it has none. */
const toUnit = (v: Vec3): Vec3 | null => { const n = length(v); return n > 1e-9 ? [v[0] / n, v[1] / n, v[2] / n] : null; };

/**
 * The elbow a hand's forearm aims at (the lead's ruling of Dec 3, 2026, 5:38 PM MT, point 3): a place on the
 * walker's body below his eyes and on the hand's own side, drawn back behind his middle (hands.build.arm; the eyes
 * are walk.eyeHeightM above his feet). It moves with the body alone: nothing is kept from tick to tick.
 */
export function elbowOf(world: World, slot: HandsSlot, hand: HandName): Vec3 {
  const arm = buildOf(world).arm;
  return onBody(slot.body, hand, [arm.elbowToSideM, world.sources.config.walk.eyeHeightM - arm.elbowBelowEyesM, arm.elbowBehindM]);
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
 * Every bone of a hand's skin at this tick: the fingers and the thumb by how far the hand is shut, and the bone of
 * the forearm (the last of `arm.bones`) turned so that the forearm runs from the wrist toward the elbow
 * (elbowOf). The forearm of the file runs from its origin, the wrist, to the middle of its far end; that line is
 * brought onto the line to the elbow by the shortest turn.
 */
export function bonesAt(world: World, slot: HandsSlot, hand: HandName, pose: Pose = skinPose(world, slot, hand)): Record<string, BoneSet> {
  const side = sideOfHand(hand);
  const arm = SKINS[side].arm;
  const bones = bonesOf(side, curlOf(world, slot, hand));
  const lies = toUnit(arm.end[arm.end.length - 1] as unknown as Vec3);
  const toElbow = toUnit(less(elbowOf(world, slot, hand), pose.p));
  if (lies === null || toElbow === null) return bones;
  // In the file's own frame: the wrist's pose turned back.
  const turn = turnOnto(lies, turnedBy(toElbow, back(pose.q)));
  const last = arm.bones[arm.bones.length - 1];
  const before = chained(arm.bones.slice(0, -1), (name) => bones[name].q);
  const rest = chained(arm.bones, (name) => arm.rest[name] as unknown as Quat);
  // The forearm's skin is turned by (the bones before it, then its own) over (the same at rest): its own is what is left.
  bones[last] = { q: unit(quatTimes(quatTimes(back(before), turn), rest)) };
  return bones;
}

/**
 * Where the far end of a hand's forearm stands at this tick, in the world: the points of the skin round the end
 * and its middle last, as the file's maker wrote them (./skin.json, `arm`), carried by the bones that carry the
 * forearm as this tick sets them and by the wrist's pose. The walker never sees the end of his own arm:
 * ./arm.test.ts holds these points outside his view at every tick of the whole take.
 */
export function armEnd(world: World, slot: HandsSlot, hand: HandName): Vec3[] {
  const arm = SKINS[sideOfHand(hand)].arm;
  const pose = skinPose(world, slot, hand);
  const bones = bonesAt(world, slot, hand, pose);
  // The turn of the forearm from where it lies at rest.
  const turn = quatTimes(chained(arm.bones, (name) => bones[name].q), back(chained(arm.bones, (name) => arm.rest[name] as unknown as Quat)));
  return arm.end.map((point): Vec3 => {
    const at = turnedBy(turnedBy(point as unknown as Vec3, turn), pose.q);
    return [pose.p[0] + at[0], pose.p[1] + at[1], pose.p[2] + at[2]];
  });
}

/** A hand as a thing to draw: its skin's file at the wrist's pose, every bone set from the state. */
export function handModel(world: World, slot: HandsSlot, hand: HandName, part: string): BuiltModel {
  const pose = skinPose(world, slot, hand);
  return { is: 'model', part, unit: HANDS, standIn: false, file: handFile(world, hand), files: handFiles(world, hand), pose, bones: bonesAt(world, slot, hand, pose) };
}
