// The alligator's built body as one skin over a skeleton (kit/06-ASSETS.md, Built assets: "with skeletons and
// actions inside for the creatures"; the lead's ruling of Dec 3, 2026: spine and tail as one chain, the jaw, four
// legs). Here the bones of the spine are set for a tick: where the first joint, the nose, stands and how each bone
// of the chain is turned in the frame of the bone it hangs on, as a binary glTF holds a node and as the page's
// drawer of built models takes a bone by its name. A bone this file does not name (the jaw) stands at the file's
// rest and rides the bone it hangs on.
//
// The chain follows the line through the water behind the nose and swings to a side with the way travelled, the
// tip of the tail the most, the nose not at all, as the grey pieces do (./rig.ts). Each joint lies as high over the
// body's frame as the rest pose afloat has it (the record's `jointsUpM`: the bake's proof of what shows over the
// water is of that pose), and no bone changes its length. No clock is read.
//
// An animal that floats higher than its gliding height (`deepM` under 0: the two of the escape at their rests,
// creatures.alligator.build.escapeRestUpM) carries its back and its tail flat behind its neck, by the share of
// that number it floats higher: so the ridge of its back and the crest of its tail come over the water with the top
// of its head, where the rest pose afloat lets the tail hang. The one of the way in is drawn so wherever it is afloat
// at its gliding height (at its rest, as it glides off and as it passes the broken end), by a number of its own that
// no state holds (creatures.alligator.build.restUpM; ./rig.ts, `drawnDeepM`), and loses it as it slides under: in
// the crossing and under it is drawn exactly as its state has it. As it leaves its rest it lets its back and its
// tail hang again, over its own length of gliding (./rig.ts, `hangs01`); from there on they hang as the rest pose
// afloat has them, so that the top of its head and the ridge of its back stand over the water and its tail lies under it (kit/07-QUALITY-BAR.md, Judged
// views: at the tick of the stills of the broken end the alligator "has passed the deck's end"; what of it lies
// dry there shows right of the deck from both cameras, tests/creatures/alligator-judged.test.ts).
//
// The legs lie back along the flanks while the body glides, as a swimming alligator holds them: each bone of a leg
// is turned the shortest way from its rest to lie along the bone it hangs on, the upper part along the spine toward
// the tail, the lower along the upper, the foot along the lower. At the file's rest the legs stand out to the sides,
// far past the solid of world/layout.json, and by the times of a whole take they met the walker's body where the
// animal passes him in the crossing (kit/02-SUBJECT.md: "it is seen, and it never touches the walker").
import type { Quat, Vec3 } from '../../walk/contract.ts';
import { add, bodyTurn, cross, len, quatAlong, quatTimes, sub, turned } from '../math.ts';
import { drawnDeepM, hangs01, onLine, type AlligatorNumbers, type Animal, type BuiltPose } from './rig.ts';

const fail = (what: string): never => { throw new Error(`The alligator's skeleton: ${what}`); };

/** A bone of the spine as the record of the built body keeps it: its name in the file, its length, and its turn at rest in the frame of the bone it hangs on (the first: of the file). */
export interface SpineBone { name: string; lengthM: number; q: readonly number[] }

/**
 * What the rig reads of the skeleton, from the nose to the tip of the tail. `nose` is the first joint at rest, in
 * the body's frame (the nose toward -z, +y up). Each bone runs from its joint along its own +y, and the bone that
 * hangs on it stands at its far end, as Blender writes a chain. `jointsUpM` is how far each joint of the chain
 * (one more than the bones) lies over its rest height in the rest pose afloat.
 */
export interface SpineRecord { nose: readonly number[]; spine: readonly SpineBone[]; jointsUpM: readonly number[]; legs?: readonly Leg[] }

/** A bone of a leg as the record keeps it: its name in the file and its turn at rest in the frame of the bone it hangs on. */
export interface LegBone { name: string; q: readonly number[] }

/** A leg: the bone of the spine it hangs on, and its bones one after another from the body outward. A body whose record names no legs has none set. */
export interface Leg { on: string; bones: readonly LegBone[] }

/** A bone as it is handed in: its turn, and where given its place, in the frame of the bone it hangs on. */
export interface BonePose { q: Quat; p?: Vec3 }

/** The body of a tick: where the file's own frame stands, each bone of the spine and of the legs by its name, and the joints of the chain in that frame. */
export interface SkinPose { pose: BuiltPose; bones: Record<string, BonePose>; joints: Vec3[] }

/** A name the page's drawer keeps as it is written: letters, digits, `_` and `-` (three.js strips dots and colons on load). */
const NAME = /^[A-Za-z0-9_-]+$/;

const back = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];

/** The way a bone runs in its own frame: from its joint along +y, as Blender writes a bone into a binary glTF. */
const ALONG: Vec3 = [0, 1, 0];

/**
 * The turn of a bone that lies along the bone it hangs on, in that bone's frame: its turn at rest, turned on the
 * shortest way that brings its own length onto the other's. A bone that at rest points straight back along the bone
 * it hangs on has no shortest way and is said.
 */
export function laidAlong(bone: LegBone): Quat {
  const rest: Quat = [bone.q[0], bone.q[1], bone.q[2], bone.q[3]];
  const way = turned(rest, ALONG);
  const axis = cross(way, ALONG);
  const arc: Quat = [axis[0], axis[1], axis[2], 1 + way[1]];
  const long = Math.hypot(len(axis), arc[3]);
  if (!(long > Number.EPSILON)) fail(`the bone "${bone.name}" points at rest straight against the bone it hangs on: there is no shortest way to lay it along it.`);
  return quatTimes([arc[0] / long, arc[1] / long, arc[2] / long, arc[3] / long], rest);
}

/** The whole length of the chain at rest. */
export function spineLengthM(record: SpineRecord): number {
  return record.spine.reduce((sum, bone) => sum + bone.lengthM, 0);
}

/**
 * The skeleton of an animal at a tick. The file's frame stands on the line where the middle of the body is, as far
 * behind the nose as the record's first joint lies before the frame's origin, and as deep as the animal lies.
 */
export function skinOf(animal: Animal, n: AlligatorNumbers, record: SpineRecord): SkinPose {
  const count = record.spine.length;
  if (count === 0) fail('its record names no bone of the spine.');
  if (record.jointsUpM.length !== count + 1) fail(`its record gives the height afloat of ${record.jointsUpM.length} joints, a chain of ${count} bones has ${count + 1}.`);
  for (const bone of record.spine) {
    if (!NAME.test(bone.name)) fail(`the bone "${bone.name}" has a name the page's drawer does not keep: letters, digits, _ and - only.`);
    if (!(bone.lengthM > 0)) fail(`the bone "${bone.name}" has no length.`);
  }
  const line = n.lines[animal.line];
  const long = spineLengthM(record);
  const middle = onLine(line, animal.alongM + record.nose[2]);
  // As deep as it is drawn: as its state has it, the one of the way in higher while it is afloat (creatures.alligator.build.restUpM),
  // and each of the two of the escape lower than it floats (creatures.alligator.build.escapeDrawnDownM).
  const deepM = drawnDeepM(animal, n);
  const pose: BuiltPose = { p: add(middle.p, [0, n.liftM - deepM, 0]), q: bodyTurn(middle.yawDeg, 0, 0) };
  const intoBody = back(pose.q);
  /** Where a joint lies seen from above, in the body's frame: on the line that far behind the nose as the chain reaches seen from above, swung to a side with the way travelled. */
  const flat = (behindM: number): [number, number] => {
    const alongM = animal.alongM - behindM;
    const on = onLine(line, alongM);
    const swing = n.waveReachM * (behindM / long) * Math.sin((2 * Math.PI * alongM) / n.waveLengthM);
    const at = turned(intoBody, sub(add(on.p, turned(bodyTurn(on.yawDeg, 0, 0), [swing, 0, 0])), middle.p));
    return [at[0], at[2]];
  };
  // The chain: each joint lies a bone's length from the one before it, as high as the rest pose afloat has it, toward its place on the line.
  // Floating higher than it glides, the joints behind the neck come to the neck's height by that share; the one of the way in lets them hang again as it leaves its rest,
  // over its own length of gliding (./rig.ts, `hangs01`): from there on, at the pass too, its back and its tail hang as the rest pose afloat has them, the tail under the water.
  const floatM = animal.line === 0 ? n.restUpM : n.escapeRestUpM;
  const flat01 = floatM > 0 ? Math.min(1, Math.max(0, -deepM / floatM)) * (1 - hangs01(animal, n)) : 0;
  const upOf = (k: number): number => (flat01 === 0 || k < 2 ? record.jointsUpM[k] : record.jointsUpM[1] + (record.jointsUpM[k] - record.jointsUpM[1]) * (1 - flat01));
  const first = flat(0);
  const joints: Vec3[] = [[first[0], record.nose[1] + record.jointsUpM[0], first[1]]];
  let behindM = 0;
  record.spine.forEach((bone, k) => {
    const from = joints[k];
    const up = upOf(k + 1) - upOf(k);
    if (Math.abs(up) >= bone.lengthM) fail(`the rest pose afloat lifts the far end of "${bone.name}" ${up.toFixed(3)} m, more than its length.`);
    const reach = Math.sqrt(bone.lengthM * bone.lengthM - up * up);
    // Seen from above a bone that lies steep reaches less far: its place on the line is that much nearer.
    behindM += reach;
    const to = flat(behindM);
    const way = [to[0] - from[0], to[1] - from[2]];
    const far = Math.hypot(way[0], way[1]);
    if (!(far > 0)) fail(`the far end of "${bone.name}" has no way to go: its place on the line is its joint.`);
    joints.push([from[0] + (way[0] / far) * reach, from[1] + up, from[2] + (way[1] / far) * reach]);
  });
  // The turns: at rest every bone of the chain lies along +z of the body's frame; a bone is its rest turn laid along its way, told in the frame of the bone it hangs on.
  const bones: Record<string, BonePose> = {};
  let rest: Quat = [0, 0, 0, 1];
  let before: Quat = [0, 0, 0, 1];
  record.spine.forEach((bone, k) => {
    rest = quatTimes(rest, [bone.q[0], bone.q[1], bone.q[2], bone.q[3]]);
    const now = quatTimes(quatAlong(sub(joints[k + 1], joints[k])), rest);
    bones[bone.name] = k === 0 ? { q: now, p: joints[0] } : { q: quatTimes(back(before), now) };
    before = now;
  });
  if (Object.keys(bones).length !== count) fail('two bones of its spine have one name.');
  // The legs, laid back: each bone along the bone it hangs on.
  for (const leg of record.legs ?? []) {
    if (!record.spine.some((bone) => bone.name === leg.on)) fail(`a leg hangs on "${leg.on}", which is no bone of the spine.`);
    for (const bone of leg.bones) {
      if (!NAME.test(bone.name)) fail(`the bone "${bone.name}" has a name the page's drawer does not keep: letters, digits, _ and - only.`);
      if (bones[bone.name] !== undefined) fail(`two bones have the name "${bone.name}".`);
      bones[bone.name] = { q: laidAlong(bone) };
    }
  }
  return { pose, bones, joints };
}
