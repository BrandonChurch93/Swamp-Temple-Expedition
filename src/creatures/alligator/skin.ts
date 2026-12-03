// The alligator's built body as one skin over a skeleton (kit/06-ASSETS.md, Built assets: "with skeletons and
// actions inside for the creatures"; the lead's ruling of Dec 3, 2026: spine and tail as one chain, the jaw, four
// legs). Here the bones of the spine are set for a tick: where the first joint, the nose, stands and how each bone
// of the chain is turned in the frame of the bone it hangs on, as a binary glTF holds a node and as the page's
// drawer of built models takes a bone by its name. A bone this file does not name (the jaw, the parts of the legs)
// stands at the file's rest and rides the bone it hangs on.
//
// The chain follows the line through the water behind the nose and swings to a side with the way travelled, the
// tip of the tail the most, the nose not at all, as the grey pieces do (./rig.ts). Each joint lies as high over the
// body's frame as the rest pose afloat has it (the record's `jointsUpM`: the bake's proof of what shows over the
// water is of that pose), and no bone changes its length. No clock is read.
import type { Quat, Vec3 } from '../../walk/contract.ts';
import { add, bodyTurn, quatAlong, quatTimes, sub, turned } from '../math.ts';
import { onLine, type AlligatorNumbers, type Animal, type BuiltPose } from './rig.ts';

const fail = (what: string): never => { throw new Error(`The alligator's skeleton: ${what}`); };

/** A bone of the spine as the record of the built body keeps it: its name in the file, its length, and its turn at rest in the frame of the bone it hangs on (the first: of the file). */
export interface SpineBone { name: string; lengthM: number; q: readonly number[] }

/**
 * What the rig reads of the skeleton, from the nose to the tip of the tail. `nose` is the first joint at rest, in
 * the body's frame (the nose toward -z, +y up). Each bone runs from its joint along its own +y, and the bone that
 * hangs on it stands at its far end, as Blender writes a chain. `jointsUpM` is how far each joint of the chain
 * (one more than the bones) lies over its rest height in the rest pose afloat.
 */
export interface SpineRecord { nose: readonly number[]; spine: readonly SpineBone[]; jointsUpM: readonly number[] }

/** A bone as it is handed in: its turn, and where given its place, in the frame of the bone it hangs on. */
export interface BonePose { q: Quat; p?: Vec3 }

/** The body of a tick: where the file's own frame stands, each bone of the spine by its name, and the joints of the chain in that frame. */
export interface SkinPose { pose: BuiltPose; bones: Record<string, BonePose>; joints: Vec3[] }

/** A name the page's drawer keeps as it is written: letters, digits, `_` and `-` (three.js strips dots and colons on load). */
const NAME = /^[A-Za-z0-9_-]+$/;

const back = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];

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
  const pose: BuiltPose = { p: add(middle.p, [0, n.liftM - animal.deepM, 0]), q: bodyTurn(middle.yawDeg, 0, 0) };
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
  const first = flat(0);
  const joints: Vec3[] = [[first[0], record.nose[1] + record.jointsUpM[0], first[1]]];
  let behindM = 0;
  record.spine.forEach((bone, k) => {
    const from = joints[k];
    const up = record.jointsUpM[k + 1] - record.jointsUpM[k];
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
  return { pose, bones, joints };
}
