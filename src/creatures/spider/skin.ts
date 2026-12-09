// The spider's built body as one skin over a skeleton (kit/06-ASSETS.md, Built assets: "with skeletons and actions
// inside for the creatures"). Here the 30 bones of the file are set for a tick from the pose the rig gives
// (./rig.ts): where the file's own frame stands, and how each bone is turned in the frame of the bone it hangs on,
// as a binary glTF holds a node and as the page's drawer of built models takes a bone by its name. No action of the
// file is played and no clock is read: the same pose gives the same bones.
//
// The body's bone goes with the file's frame: the middle of the body, turned as the rig turns it. The abdomen is
// turned on its own joint by the rig's degrees, from its rest. Each fang is spread to its side by the rig's degrees
// and hangs as the bake hung it, down and a little back under the head. Where the body comes down over the floor (a
// strike, a fall) the fang is folded back under the body by the least turn that keeps its tip as far over the floor
// as it hangs at the stand: the rig's grey fang is longer and folds ahead by a rule of its own, which the file's
// short fang does not need. Each feeler is one bone, from its root to its first joint, and carries the whole feeler:
// it is lifted on its root by the rig's degrees (in a hold the feelers work, as the fangs do), from its rest.
//
// A leg of the rig has two bones (hip, knee, tip); a leg of the file has three (the thigh, the shin, the foot's part),
// as the spider of its sheet has. The third is found by the bake's own rule (./body.json, `foot`): the tip of the
// rig's leg is the tip of the foot; the ankle stands over it, the foot's part long, as steep to the floor as the bake
// stood it and leaning in toward the hip; the knee is then found anew between the hip and that ankle from the
// lengths of the thigh and the shin, held to the side the rig holds its own knee to (its pole). So the foot's tip is
// where the rig has it at every tick, and at the rig's stand the leg is the file's own, as the bake stood it. The
// rule is a rule of a foot that stands: a foot lifted off the floor is laid over toward the rig's own straight
// lower leg by the share its tip is lifted of the foot's own length, and is the rig's from that height on. Where the
// thigh and the shin do not reach the ankle so found (a leg stretched far), the foot's part is laid over further, by
// the least share that lets them reach: at the whole share the leg is the rig's, its ankle on the rig's lower leg.
import type { Quat, Vec3, World } from '../../walk/contract.ts';
import { add, bodyTurn, cross, dist, dot, len, mix3, quatAbout, quatTimes, scale, solveLeg, sub, turned, unit } from '../math.ts';
import bendOf from './bend.json';
import { PAIRS, SIDES, floorUnder, type SpiderNumbers, type SpiderPose } from './rig.ts';

const fail = (what: string): never => { throw new Error(`The spider's skeleton: ${what}`); };

/** A bone as the record of the built body keeps it: its name in the file, the bone it hangs on (the body's: none), its length, and its turn at rest in the frame of the bone it hangs on (the body's: of the file). */
export interface RestBone { name: string; on: string | null; lengthM: number; q: readonly number[] }

/** A leg as the record keeps it: its hip in the body's frame, and its three bones from the body outward. */
export interface LegBones { hip: readonly number[]; upper: string; lower: string; foot: string }

/** The bake's rule of the foot: the share of the config's lower leg that is the foot's part, and how steep it stands to the floor, in degrees. */
export interface FootRule { long01: number; steepDeg: number }

/** What the rig reads of the skeleton (./body.json). The legs stand in the rig's order. */
export interface SpiderRecord { bones: readonly RestBone[]; body: string; abdomen: string; fangs: readonly string[]; fangAt: readonly (readonly number[])[]; feelers: readonly string[]; feelerAt: readonly (readonly number[])[]; legs: readonly LegBones[]; foot: FootRule; standsOverFloorM: number }

/** A bone as it is handed in: its turn in the frame of the bone it hangs on. */
export interface BonePose { q: Quat }

/** A leg of the built body at a tick, in the world: its hip, the knee found anew, the ankle, the tip, the share by which the foot's part is laid over toward the rig's straight lower leg (nought: the bake's rule whole), and how much of that share the foot's lift asks. */
export interface BuiltLeg { hip: Vec3; knee: Vec3; ankle: Vec3; tip: Vec3; over01: number; lift01: number; bend01: number }

/** How a leg carried by a reared body is bent (./bend.json), in the world: the side its knee is carried to, the way its tip curls, by how many degrees the foot's part is turned at the ankle, and the share of all that at this tick (nought: the leg as it is without). */
export interface LegBend { kneeWay: Vec3; curlWay: Vec3; curlDeg: number; share01: number }

/** A row of ./bend.json: the ways as [out to the leg's own side, up, ahead] of the body's heading. `tipM`, where a row has it, is told in the same ways, in metres: by it the drawn tip of the held leg is carried from the rig's held tip, by the share of the bend. */
export interface BendRow { kneeWay: readonly number[]; curlWay: readonly number[]; curlDeg: number; tipM?: readonly number[] }

/** A fang of the built body at a tick, in the world: its joint, its tip, and by how many degrees it is folded back under the body. */
export interface BuiltFang { head: Vec3; tail: Vec3; foldDeg: number }

/** A feeler of the built body at a tick, in the world: its root, the end of its bone (its first joint), and by how many degrees it is lifted on its root from its rest. */
export interface BuiltFeeler { root: Vec3; joint: Vec3; liftDeg: number }

/** The body of a tick: where the file's own frame stands, every bone the rig sets by its name, and the legs' joints and the fangs in the world. */
export interface SpiderSkin { pose: { p: Vec3; q: Quat }; bones: Record<string, BonePose>; legs: BuiltLeg[]; fangs: BuiltFang[]; feelers: BuiltFeeler[] }

/** A name the page's drawer keeps as it is written: letters, digits, `_` and `-` (three.js strips dots and colons on load). */
const NAME = /^[A-Za-z0-9_-]+$/;

/** The way a bone runs in its own frame: from its joint along +y, as Blender writes a bone into a binary glTF. */
const ALONG: Vec3 = [0, 1, 0];
const UP: Vec3 = [0, 1, 0];
/** How often the share by which a foot is laid over is halved to find it: the rig's own. */
const OVER_HALVINGS = 24;
/** Under this length a way has no direction: the rig's own. */
const NO_WAY = 1e-9;
/** The most a fang is folded back, in degrees, and the step in which the fold is sought before it is halved in. */
export const FOLD_MOST_DEG = 90;
const FOLD_STEP_DEG = 1;
/** A hair, in metres: what a fang's tip may hang lower than at the stand before it is folded. */
const HAIR_M = 1e-6;

const back = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];
/** A turn of the record, brought to length one: the file's turns are floats of 32 bits, none of length one to the last place, and a leg's three bones laid one on the other would carry what each lacks on to the foot's tip, stretched or shrunk by it. */
const quat = (q: readonly number[]): Quat => {
  const long = Math.hypot(q[0], q[1], q[2], q[3]);
  return [q[0] / long, q[1] / long, q[2] / long, q[3] / long];
};

/** The shortest turn that brings the direction `from` onto the direction `to` (both of length one). Straight against each other there is none: the turn is then half way round about an axis square to `from`, always the same one. */
export function shortest(from: Vec3, to: Vec3): Quat {
  const axis = cross(from, to);
  const w = 1 + dot(from, to);
  const long = Math.hypot(len(axis), w);
  if (long > 1e-7) return [axis[0] / long, axis[1] / long, axis[2] / long, w / long];
  const square = unit(cross(from, Math.abs(from[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1]), [0, 0, 1]);
  return [square[0], square[1], square[2], 0];
}

/** The lengths of a leg's three bones as the file has them. */
export function legLengths(record: SpiderRecord, leg: number): { thighM: number; shinM: number; footM: number } {
  const of = (name: string): number => (record.bones.find((bone) => bone.name === name) ?? fail(`its record names the bone "${name}" of a leg and holds no such bone.`)).lengthM;
  const bones = record.legs[leg];
  return { thighM: of(bones.upper), shinM: of(bones.lower), footM: of(bones.foot) };
}

/**
 * A leg of the built body in the world: from the file's hip to the rig's tip. `hip` is the file's hip as the body
 * stands, `kneeOfRig`, `tip` and `pole` the rig's, `middle` the middle of the body (toward it the foot leans where
 * the hip stands straight over the tip), `liftM` how high the tip is over the floor under it.
 */
export function builtLeg(hip: Vec3, kneeOfRig: Vec3, tip: Vec3, pole: Vec3, middle: Vec3, liftM: number, lengths: { thighM: number; shinM: number; footM: number }, rule: FootRule, bend?: LegBend): BuiltLeg {
  const { thighM, shinM, footM } = lengths;
  const flat = (to: Vec3): Vec3 => [to[0] - tip[0], 0, to[2] - tip[2]];
  let inward = flat(hip);
  if (len(inward) < NO_WAY) inward = flat(middle);
  const steep = (rule.steepDeg * Math.PI) / 180;
  const ruled = len(inward) < NO_WAY ? UP : add(scale(unit(inward, UP), Math.cos(steep)), scale(UP, Math.sin(steep)));
  const straight = unit(sub(kneeOfRig, tip), ruled);
  const ankleAt = (over01: number): Vec3 => add(tip, scale(unit(mix3(ruled, straight, over01), straight), footM));
  const reaches = (ankle: Vec3): boolean => { const d = dist(hip, ankle); return d >= Math.abs(thighM - shinM) && d <= thighM + shinM; };
  // A foot that stands is not lifted: a lift under a hair's breadth is none.
  const lift01 = liftM <= HAIR_M ? 0 : Math.min(1, liftM / footM);
  let over01 = lift01;
  if (!reaches(ankleAt(lift01))) {
    let free = 1;
    let held = lift01;
    for (let i = 0; i < OVER_HALVINGS; i += 1) {
      const share = (free + held) / 2;
      if (reaches(ankleAt(share))) free = share;
      else held = share;
    }
    over01 = free;
  }
  const ankle = ankleAt(over01);
  // The knee: a foot that stands holds it to the rig's pole, as the bake stood it; as the foot is laid over, the knee
  // goes over to the side of the rig's own knee, across the line from the hip to the ankle, and a foot laid over
  // whole has it there. Where that way lies along the line, the rig's pole holds it.
  const line = unit(sub(ankle, hip), [0, -1, 0]);
  const across = (way: Vec3): Vec3 => sub(way, scale(line, dot(way, line)));
  const held = unit(across(pole), UP);
  const toward = mix3(held, unit(across(sub(kneeOfRig, hip)), held), over01);
  const knee = solveLeg(hip, ankle, thighM, shinM, len(toward) < NO_WAY ? pole : toward).knee;
  if (!bend || bend.share01 <= 0) return { hip, knee, ankle, tip, over01, lift01, bend01: 0 };
  // A leg carried by a reared body: the foot's part is turned at the ankle away from the straight leg, so that the
  // tip curls toward the row's way, by as much of the row's degrees as the share asks and the thigh and the shin
  // still reach; the knee goes over from where it was to the side the row carries it to. The tip stays the rig's.
  const up = unit(sub(ankle, tip), straight);
  const against = scale(bend.curlWay, -1);
  const aside = sub(against, scale(up, dot(against, up)));
  let bentAnkle = ankle;
  let bend01 = 0;
  if (len(aside) >= NO_WAY) {
    const to = unit(aside, up);
    const ankleBy = (share: number): Vec3 => {
      const a = (bend.curlDeg * share * Math.PI) / 180;
      return add(tip, scale(add(scale(up, Math.cos(a)), scale(to, Math.sin(a))), footM));
    };
    bend01 = bend.share01;
    if (!reaches(ankleBy(bend01))) {
      let free = 0;
      let held = bend01;
      for (let i = 0; i < OVER_HALVINGS; i += 1) {
        const share = (free + held) / 2;
        if (reaches(ankleBy(share))) free = share;
        else held = share;
      }
      bend01 = free;
    }
    bentAnkle = ankleBy(bend01);
  }
  const bentLine = unit(sub(bentAnkle, hip), [0, -1, 0]);
  const acrossBent = (way: Vec3): Vec3 => sub(way, scale(bentLine, dot(way, bentLine)));
  const was = unit(acrossBent(sub(knee, hip)), held);
  const carried = unit(acrossBent(bend.kneeWay), was);
  const side = mix3(was, carried, bend.share01);
  const bentKnee = solveLeg(hip, bentAnkle, thighM, shinM, len(side) < NO_WAY ? carried : side).knee;
  return { hip, knee: bentKnee, ankle: bentAnkle, tip, over01, lift01, bend01 };
}

/**
 * The skeleton at a pose of the rig. Every bone of the record but the body's is set: the abdomen, the two fangs,
 * the two feelers, and the three bones of each of the eight legs.
 */
export function spiderSkin(pose: SpiderPose, n: SpiderNumbers, record: SpiderRecord, world: World, bends: readonly BendRow[] = bendOf.pairs): SpiderSkin {
  const byName = new Map<string, RestBone>();
  for (const bone of record.bones) {
    if (!NAME.test(bone.name)) fail(`the bone "${bone.name}" has a name the page's drawer does not keep: letters, digits, _ and - only.`);
    if (byName.has(bone.name)) fail(`two bones have the name "${bone.name}".`);
    byName.set(bone.name, bone);
  }
  const rest = (name: string): RestBone => byName.get(name) ?? fail(`its record names the bone "${name}" and holds no such bone.`);
  const body = rest(record.body);
  if (body.on !== null) fail(`the body's bone "${body.name}" hangs on "${body.on}"; it is the one that hangs on nothing.`);
  if (record.legs.length !== SIDES * PAIRS) fail(`its record names ${record.legs.length} legs, the rig has ${SIDES * PAIRS}.`);
  if (record.fangs.length !== SIDES || record.fangAt.length !== SIDES) fail(`its record names ${record.fangs.length} fangs and where ${record.fangAt.length} hang, the rig has ${SIDES}.`);
  if (record.feelers.length !== SIDES || record.feelerAt.length !== SIDES || pose.feelerDeg.length !== SIDES) fail(`its record names ${record.feelers.length} feelers and where ${record.feelerAt.length} are rooted, and the pose lifts ${pose.feelerDeg.length}; the rig has ${SIDES}.`);
  // The body's bone as it stands in the file's frame: it is not set, and all the others hang on it.
  const bodyRest = quat(body.q);
  const fromBody = back(bodyRest);
  const bones: Record<string, BonePose> = {};
  const set = (name: string, q: Quat): void => {
    if (bones[name] !== undefined || name === body.name) fail(`the bone "${name}" is set twice.`);
    bones[name] = { q };
  };
  /** A bone that hangs on the body, turned from its rest by a turn told in the body's frame. */
  const turnedFromRest = (name: string, turn: Quat): void => {
    const bone = rest(name);
    if (bone.on !== body.name) fail(`the bone "${name}" hangs on "${bone.on}", not on the body's bone.`);
    set(name, quatTimes(fromBody, quatTimes(turn, quatTimes(bodyRest, quat(bone.q)))));
  };
  // The abdomen on its joint, by the rig's degrees, from its rest.
  turnedFromRest(record.abdomen, quatAbout('x', pose.abdomenDeg));
  const intoBody = back(pose.q);
  // The fangs: spread as the rig spreads them; folded back under the body by the least turn that keeps the tip as
  // far over the floor as it hangs at the stand.
  const fangs: BuiltFang[] = [];
  record.fangs.forEach((name, side) => {
    const bone = rest(name);
    const at = record.fangAt[side];
    const head: Vec3 = [at[0], at[1], at[2]];
    const hangs = quatTimes(bodyRest, quat(bone.q));
    const spread = quatAbout('z', (side === 0 ? -1 : 1) * pose.fangDeg[side]);
    const turn = (deg: number): Quat => quatTimes(quatAbout('x', -deg), spread);
    const tailAt = (deg: number): Vec3 => add(pose.p, turned(pose.q, add(head, scale(turned(quatTimes(turn(deg), hangs), ALONG), bone.lengthM))));
    const over = (deg: number): number => { const tail = tailAt(deg); return tail[1] - floorUnder(world, n, tail[0], tail[2]); };
    const asked = record.standsOverFloorM + head[1] + turned(hangs, ALONG)[1] * bone.lengthM - HAIR_M;
    let foldDeg = 0;
    if (over(0) < asked) {
      let most = 0;
      let mostOver = over(0);
      let found = -1;
      for (let deg = FOLD_STEP_DEG; deg <= FOLD_MOST_DEG && found < 0; deg += FOLD_STEP_DEG) {
        const here = over(deg);
        if (here >= asked) found = deg;
        else if (here > mostOver) { most = deg; mostOver = here; }
      }
      if (found < 0) foldDeg = most;
      else {
        let free = found;
        let held = found - FOLD_STEP_DEG;
        for (let i = 0; i < OVER_HALVINGS; i += 1) {
          const deg = (free + held) / 2;
          if (over(deg) >= asked) free = deg;
          else held = deg;
        }
        foldDeg = free;
      }
    }
    turnedFromRest(name, turn(foldDeg));
    fangs.push({ head: add(pose.p, turned(pose.q, head)), tail: tailAt(foldDeg), foldDeg });
  });
  // The feelers: each one bone on the body's, lifted on its root by the rig's degrees from its rest, about the line
  // across the body (ahead is -z of the body's frame, so a turn that way raises what lies ahead of the root).
  const feelers: BuiltFeeler[] = [];
  record.feelers.forEach((name, side) => {
    const bone = rest(name);
    const at = record.feelerAt[side];
    const root: Vec3 = [at[0], at[1], at[2]];
    const lift = quatAbout('x', pose.feelerDeg[side]);
    turnedFromRest(name, lift);
    const way = turned(quatTimes(lift, quatTimes(bodyRest, quat(bone.q))), ALONG);
    feelers.push({ root: add(pose.p, turned(pose.q, root)), joint: add(pose.p, turned(pose.q, add(root, scale(way, bone.lengthM)))), liftDeg: pose.feelerDeg[side] });
  });
  // The legs: each bone is carried by the bone it hangs on and then turned the shortest way onto its own way.
  const into = (at: Vec3): Vec3 => turned(intoBody, sub(at, pose.p));
  const legs: BuiltLeg[] = [];
  const heading = bodyTurn(pose.yawDeg, 0, 0);
  const reared01 = n.rearPitchDeg <= 0 ? 0 : Math.min(1, Math.max(0, pose.carry.pitchDeg / n.rearPitchDeg));
  record.legs.forEach((names, leg) => {
    const hip = add(pose.p, turned(pose.q, [names.hip[0], names.hip[1], names.hip[2]]));
    const heldTip = pose.legs[leg].tip;
    // A leg the rig holds up while the body is reared is bent by its pair's row: by the share the body is pitched up of its reared pitch, and the share the foot is lifted to where it is held.
    const row = bends[leg % PAIRS];
    const side = leg < PAIRS ? -1 : 1;
    const way = (w: readonly number[]): Vec3 => turned(heading, [side * w[0], w[1], -w[2]]);
    const bend = row === undefined || reared01 <= 0 ? undefined : { kneeWay: way(row.kneeWay), curlWay: way(row.curlWay), curlDeg: row.curlDeg, share01: reared01 * Math.min(1, Math.max(0, pose.carry.lift[leg])) };
    // Where its row says so (`tipM`), the drawn tip of a leg held up is carried from the rig's held tip by the row's metres times that share: the drawing alone. The rig's own tip stays where it is, and a foot that is not lifted is never carried.
    const tip = row === undefined || bend === undefined || row.tipM === undefined ? heldTip : add(heldTip, scale(way(row.tipM), bend.share01));
    const built = builtLeg(hip, pose.legs[leg].knee, tip, pose.legs[leg].pole, pose.p, tip[1] - floorUnder(world, n, tip[0], tip[2]), legLengths(record, leg), record.foot, bend);
    legs.push(built);
    const joints = [built.hip, built.knee, built.ankle, built.tip].map(into);
    let before = bodyRest;
    let on = body.name;
    [names.upper, names.lower, names.foot].forEach((name, k) => {
      const bone = rest(name);
      if (bone.on !== on) fail(`the bone "${name}" hangs on "${bone.on}", and the leg has it on "${on}".`);
      const carried = quatTimes(before, quat(bone.q));
      const way = sub(joints[k + 1], joints[k]);
      if (len(way) < NO_WAY) fail(`the bone "${name}" has no way to go: its two joints stand in one place.`);
      const now = quatTimes(shortest(turned(carried, ALONG), unit(way, ALONG)), carried);
      set(name, quatTimes(back(before), now));
      before = now;
      on = name;
    });
  });
  return { pose: { p: pose.p, q: pose.q }, bones, legs, fangs, feelers };
}
