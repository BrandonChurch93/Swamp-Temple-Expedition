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
import { gripPoint, kindOf, type ThingKind } from './places.ts';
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

/**
 * Where the far end of a hand's forearm stands at this tick, in the world: the points of the skin round the end
 * and its middle last, as the file's maker wrote them (./skin.json, `arm`), carried by the bones that carry the
 * forearm as this tick sets them and by the wrist's pose. The walker never sees the end of his own arm:
 * ./arm.test.ts holds these points outside his view at every tick of the whole take.
 */
export function armEnd(world: World, slot: HandsSlot, hand: HandName): Vec3[] {
  const side = sideOfHand(hand);
  const arm = SKINS[side].arm;
  const bones = bonesOf(side, curlOf(world, slot, hand));
  // The turn of the forearm from where it lies at rest: each bone's turn in its parent's frame, the first bone's first.
  const now = arm.bones.reduce<Quat>((q, name) => quatTimes(q, bones[name].q), [0, 0, 0, 1]);
  const rest = arm.bones.reduce<Quat>((q, name) => quatTimes(q, arm.rest[name] as unknown as Quat), [0, 0, 0, 1]);
  const turn = quatTimes(now, back(rest));
  const pose = skinPose(world, slot, hand);
  return arm.end.map((point): Vec3 => {
    const at = turnedBy(turnedBy(point as unknown as Vec3, turn), pose.q);
    return [pose.p[0] + at[0], pose.p[1] + at[1], pose.p[2] + at[2]];
  });
}

/** A hand as a thing to draw: its skin's file at the wrist's pose, every bone set from the state. */
export function handModel(world: World, slot: HandsSlot, hand: HandName, part: string): BuiltModel {
  return { is: 'model', part, unit: HANDS, standIn: false, file: handFile(world, hand), pose: skinPose(world, slot, hand), bones: bonesOf(sideOfHand(hand), curlOf(world, slot, hand)) };
}
