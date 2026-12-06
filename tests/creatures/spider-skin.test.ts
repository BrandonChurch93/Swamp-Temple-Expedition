// The spider's built body, its skeleton as the rig sets it (kit/06-ASSETS.md, Built assets: "with skeletons ...
// inside for the creatures"; the lead's note n2440, point 3: the page's code that lays the 28 bones from the rig at
// each tick). The file's leg has three bones where the rig's has two. Held here, over a whole fight in the hall of
// roots and at the rig's stand: every bone but the body's is set, each by a turn of length one; laid one on the
// other as a binary glTF lays its nodes, the bones put every foot's tip where the rig has its tip, every hip where
// the file has it, the knee on the side the rig holds its own knee to, and no knee and no ankle in the floor; a foot
// that stands on the floor stands as steep as the bake stood it, a foot lifted its own length is the rig's straight
// lower leg; a leg stretched far has its foot's part laid over further and is still whole; a fang's tip
// hangs no lower over the floor than at the stand, or the fang is folded as far as it folds;
// and at the rig's stand the whole skeleton is the file's own at rest. Each check is shown once failing on a broken
// copy of what it guards.
import { describe, expect, it } from 'vitest';
import type { Quat, Vec3, World } from '../../src/walk/contract.ts';
import { add, dist, dot, len, quatTimes, scale, sub, turned, unit } from '../../src/creatures/math.ts';
import body from '../../src/creatures/spider/body.json';
import { floorUnder, spiderNumbers, spiderPose, standing, type SpiderNumbers, type SpiderPose } from '../../src/creatures/spider/rig.ts';
import { FOLD_MOST_DEG, builtLeg, legLengths, spiderSkin, type BuiltLeg, type SpiderRecord, type SpiderSkin } from '../../src/creatures/spider/skin.ts';
import { atCutWebs, fighter, hallWorld, run, sources } from './hall.ts';

const record: SpiderRecord = body;
const world = hallWorld(true);
const n = spiderNumbers(world);

/** How far a joint laid from the bones may stand from where it is asked, in metres: the test's own. */
const JOINT_M = 1e-6;
/** How far a joint may stand at the rig's stand from where the file has it at rest, in metres: the test's own (the record keeps the lengths to a hundredth of a millimetre). */
const REST_M = 5e-5;
/** How far a turn's length may be from one, and a turn from the turn at rest (as one less the product of the two): the test's own (the record keeps the file's turns, floats of 32 bits). */
const TURN_01 = 1e-6;
/** How far the steepness of a foot that stands may be from the bake's, in degrees: the test's own. */
const STEEP_DEG = 1e-3;
/** How far the built knee may stand from the rig's knee over the fight, in metres: the test's own, over what was measured (0.222 m at the most, a leg as the spider is hurt, on the legs of 1.25 m and 1.55 m with a foot's part of 0.279 m; 0.212 m on the legs of 1.1 m and 1.15 m with a foot's part of 0.345 m; 0.249 m on the legs before them; with a foot's part of 0.465 m on the legs of 1.25 m and 1.55 m it was 0.66 m, and the foot's part was made shorter for it, the bound left as it is). */
const KNEE_M = 0.3;
/** How long the stretched leg of the test is, as a share of its three parts laid out straight: the test's own. */
const STRETCH_01 = 0.99;
/** How many bones the file has: the body's, the abdomen's, two fangs', and three for each of eight legs. */
const BONES = 28;

const q4 = (q: readonly number[]): Quat => [q[0], q[1], q[2], q[3]];
const v3 = (v: readonly number[]): Vec3 => [v[0], v[1], v[2]];
const boneOf = (name: string) => record.bones.find((bone) => bone.name === name)!;
const restOf = (name: string): Quat => q4(boneOf(name).q);
const over = (at: Vec3): number => at[1] - floorUnder(world, n, at[0], at[2]);

/** A leg's four joints in the world, laid from the turns of its three bones one on the other, as the file's nodes are. */
function jointsOf(pose: Pick<SpiderPose, 'p' | 'q'>, turns: (name: string) => Quat, leg: number): Vec3[] {
  const names = record.legs[leg];
  let frame = restOf(record.body);
  let at = v3(names.hip);
  const out: Vec3[] = [at];
  for (const name of [names.upper, names.lower, names.foot]) {
    frame = quatTimes(frame, turns(name));
    at = add(at, turned(frame, [0, boneOf(name).lengthM, 0]));
    out.push(at);
  }
  return out.map((joint) => add(pose.p, turned(pose.q, joint)));
}

/** A fang's tip in the world, laid from the turn of its bone. */
function fangTip(pose: Pick<SpiderPose, 'p' | 'q'>, turns: (name: string) => Quat, side: number): Vec3 {
  const name = record.fangs[side];
  return add(pose.p, turned(pose.q, add(v3(record.fangAt[side]), turned(quatTimes(restOf(record.body), turns(name)), [0, boneOf(name).lengthM, 0]))));
}

/** How high a fang's tip hangs over the floor at the stand, by the record. */
function fangHangsM(side: number): number {
  const name = record.fangs[side];
  return record.standsOverFloorM + record.fangAt[side][1] + turned(quatTimes(restOf(record.body), restOf(name)), [0, boneOf(name).lengthM, 0])[1];
}

/** What is wrong with the skeleton of a tick against the pose of the rig it was laid from. */
function skinFaults(pose: SpiderPose, skin: SpiderSkin, kneeM = KNEE_M): string[] {
  const faults: string[] = [];
  const names = record.bones.map((bone) => bone.name).filter((name) => name !== record.body);
  for (const name of names) {
    const bone = skin.bones[name];
    if (bone === undefined) { faults.push(`${name}: not set`); continue; }
    if (!(Math.abs(Math.hypot(...bone.q) - 1) <= TURN_01)) faults.push(`${name}: a turn of length ${Math.hypot(...bone.q)}`);
  }
  for (const name of Object.keys(skin.bones)) if (!names.includes(name)) faults.push(`${name}: set, and no bone of the record the rig sets`);
  if (faults.length > 0) return faults;
  const turns = (name: string): Quat => skin.bones[name].q;
  const steep = (record.foot.steepDeg * Math.PI) / 180;
  record.legs.forEach((bones, leg) => {
    const rig = pose.legs[leg];
    const built = skin.legs[leg];
    const [hip, knee, ankle, tip] = jointsOf(pose, turns, leg);
    const { footM } = legLengths(record, leg);
    if (dist(tip, rig.tip) > JOINT_M) faults.push(`leg ${leg}: its tip ${dist(tip, rig.tip)} m from the rig's`);
    if (dist(hip, add(pose.p, turned(pose.q, v3(bones.hip)))) > JOINT_M) faults.push(`leg ${leg}: its hip off the file's`);
    if (dist(knee, built.knee) > JOINT_M || dist(ankle, built.ankle) > JOINT_M) faults.push(`leg ${leg}: its bones lay the knee ${dist(knee, built.knee)} m and the ankle ${dist(ankle, built.ankle)} m from where the leg was found`);
    // The knee on the side the rig holds its own knee to: across the line from the hip to the ankle.
    const line = unit(sub(ankle, hip), [0, -1, 0]);
    const across = (v: Vec3): Vec3 => sub(v, scale(line, dot(v, line)));
    if (len(across(sub(rig.knee, hip))) > 1e-6 && dot(across(sub(knee, hip)), across(sub(rig.knee, hip))) < -JOINT_M) faults.push(`leg ${leg}: its knee on the other side of the leg than the rig's`);
    if (over(knee) <= 0 || over(ankle) <= 0) faults.push(`leg ${leg}: its knee ${over(knee)} m and its ankle ${over(ankle)} m over the floor`);
    if (dist(knee, rig.knee) > kneeM) faults.push(`leg ${leg}: its knee ${dist(knee, rig.knee)} m from the rig's`);
    const lifted = over(rig.tip);
    if (built.over01 === 0) {
      const stands = Math.asin(Math.min(1, Math.max(-1, (ankle[1] - tip[1]) / footM)));
      if (Math.abs(stands - steep) * (180 / Math.PI) > STEEP_DEG) faults.push(`leg ${leg}: its foot stands ${(stands * 180) / Math.PI} degrees steep, the bake's ${record.foot.steepDeg}`);
    }
    if (built.over01 < Math.min(1, Math.max(0, lifted / footM)) - TURN_01) faults.push(`leg ${leg}: its foot is lifted ${lifted} m and laid over by ${built.over01} only`);
    if (lifted >= footM && dist(ankle, add(rig.tip, scale(unit(sub(rig.knee, rig.tip), [0, 1, 0]), footM))) > JOINT_M) faults.push(`leg ${leg}: its foot is lifted ${lifted} m and its ankle is off the rig's lower leg`);
  });
  record.fangs.forEach((name, side) => {
    const fang = skin.fangs[side];
    const tip = fangTip(pose, turns, side);
    if (dist(tip, fang.tail) > JOINT_M) faults.push(`${name}: its bone lays its tip ${dist(tip, fang.tail)} m from where the fang was found`);
    if (over(tip) < fangHangsM(side) - 2 * JOINT_M && fang.foldDeg < FOLD_MOST_DEG) faults.push(`${name}: its tip ${over(tip)} m over the floor, ${fangHangsM(side)} m at the stand, folded ${fang.foldDeg} degrees only`);
    if (over(tip) <= 0) faults.push(`${name}: its tip ${over(tip)} m over the floor`);
  });
  return faults;
}

/** What is wrong with the skeleton at the rig's stand against the file's own rest. */
function restFaults(pose: SpiderPose, skin: SpiderSkin): string[] {
  const faults: string[] = [];
  const turns = (name: string): Quat => skin.bones[name].q;
  for (let leg = 0; leg < record.legs.length; leg += 1) {
    const now = jointsOf(pose, turns, leg);
    const rest = jointsOf(pose, restOf, leg);
    const most = Math.max(...now.map((joint, k) => dist(joint, rest[k])));
    if (most > REST_M) faults.push(`leg ${leg}: a joint ${most} m from the file's rest`);
    if (skin.legs[leg].over01 !== 0) faults.push(`leg ${leg}: its foot laid over by ${skin.legs[leg].over01}`);
  }
  for (const name of [record.abdomen, ...record.fangs]) {
    const [a, b] = [turns(name), restOf(name)];
    if (Math.abs(Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]) - 1) > TURN_01) faults.push(`${name}: turned from its rest`);
  }
  return faults;
}

const ticks = run(world, atCutWebs(world, sources.config.seed), 1500, fighter(world, { hits: true, stepsBack: true }));
const posed = ticks.map((tick) => { const pose = spiderPose(tick.spider, tick.state.tick, world); return { tick, pose, skin: spiderSkin(pose, n, record, world) }; });
const standPose = ((w: World, numbers: SpiderNumbers): SpiderPose => spiderPose(standing(w, 'standOff', 0, { p: [numbers.fight[0], numbers.floorY + numbers.standM, numbers.fight[2]], yawDeg: 0 }, 0), 0, w))(world, n);

describe('the spider\'s skeleton as the rig sets it', () => {
  it('has the record\'s 28 bones, every leg of three from the body outward, in the rig\'s order', () => {
    expect(record.bones.length).toBe(BONES);
    expect(record.legs.length).toBe(n.hips.length);
    record.legs.forEach((leg, i) => {
      expect(dist(v3(leg.hip), n.hips[i])).toBeLessThan(REST_M);
      expect([boneOf(leg.upper).on, boneOf(leg.lower).on, boneOf(leg.foot).on]).toEqual([record.body, leg.upper, leg.lower]);
    });
    expect(record.fangs.map((name) => boneOf(name).on)).toEqual([record.body, record.body]);
    expect(boneOf(record.abdomen).on).toBe(record.body);
  });

  it('is the file\'s own at rest where the rig stands', () => {
    const skin = spiderSkin(standPose, n, record, world);
    expect(skinFaults(standPose, skin)).toEqual([]);
    expect(restFaults(standPose, skin)).toEqual([]);
    expect(skin.fangs.map((fang) => fang.foldDeg)).toEqual([0, 0]);
    // A broken copy: the body a hand lower than the rig stands it. The legs are then not the file's at rest.
    const low: SpiderPose = { ...standPose, p: [standPose.p[0], standPose.p[1] - 0.1, standPose.p[2]] };
    expect(restFaults(low, spiderSkin(low, n, record, world)).length).toBeGreaterThan(0);
  });

  it('puts every foot\'s tip on the rig\'s tip at every tick of a fight, the knee on the rig\'s side, no joint in the floor, the fangs\' tips over it', () => {
    expect(posed.length).toBeGreaterThan(900);
    const actions = new Set(posed.map((at) => at.tick.spider.action));
    for (const action of ['rear', 'strike', 'standOff', 'hurt']) expect(actions.has(action as never), action).toBe(true);
    const faults = posed.flatMap((at) => skinFaults(at.pose, at.skin).map((fault) => `tick ${at.tick.state.tick} (${at.tick.spider.action}): ${fault}`));
    expect(faults).toEqual([]);
    // What the fight asks of the rules: feet are lifted, fangs are folded.
    expect(posed.some((at) => at.skin.legs.some((leg) => leg.lift01 > 0))).toBe(true);
    expect(posed.some((at) => at.skin.fangs.some((fang) => fang.foldDeg > 0))).toBe(true);
  });

  it('lays the foot\'s part of a leg stretched far over further than it is lifted, the leg still whole', () => {
    // The fight stretched the shorter legs so; the longer legs reach at every tick of it. So the rule is shown on a
    // leg of the test's own: the first leg at the stand, its hip moved straight away from its foot, as high as it
    // stood, until the leg is STRETCH_01 of its whole length long; the rig's own leg straight, its knee midway.
    const lengths = legLengths(record, 0);
    const { thighM, shinM, footM } = lengths;
    const { tip, pole } = standPose.legs[0];
    const stood = add(standPose.p, turned(standPose.q, v3(record.legs[0].hip)));
    const away = unit([stood[0] - tip[0], 0, stood[2] - tip[2]], [1, 0, 0]);
    const tall = stood[1] - tip[1];
    const whole = (thighM + shinM + footM) * STRETCH_01;
    const hip = add(tip, add(scale(away, Math.sqrt(whole * whole - tall * tall)), [0, tall, 0]));
    const built = builtLeg(hip, scale(add(hip, tip), 0.5), tip, pole, hip, 0, lengths, record.foot);
    const partFaults = (leg: BuiltLeg): string[] => ([[dist(leg.hip, leg.knee), thighM, 'thigh'], [dist(leg.knee, leg.ankle), shinM, 'shin'], [dist(leg.ankle, leg.tip), footM, 'foot\'s part']] as const)
      .filter(([is, asked]) => Math.abs(is - asked) > JOINT_M).map(([is, asked, name]) => `its ${name} ${is} m long, ${asked} m in the file`);
    expect(built.lift01).toBe(0);
    expect(built.over01).toBeGreaterThan(0);
    expect(built.over01).toBeLessThan(1);
    expect(partFaults(built)).toEqual([]);
    // A broken copy: the ankle where the bake's rule alone stands it, not laid over. The shin does not reach it.
    const steep = (record.foot.steepDeg * Math.PI) / 180;
    const ruled = add(tip, scale(add(scale(away, Math.cos(steep)), [0, Math.sin(steep), 0]), footM));
    expect(partFaults({ ...built, ankle: ruled }).some((fault) => fault.includes('shin'))).toBe(true);
  });

  it('fails on broken copies', () => {
    const at = posed.find((each) => each.skin.fangs.some((fang) => fang.foldDeg > 1))!;
    const whole = at.skin;
    const withBone = (name: string, q: Quat): SpiderSkin => ({ ...whole, bones: { ...whole.bones, [name]: { q } } });
    // A foot's bone left at its rest: the tip is not the rig's.
    expect(skinFaults(at.pose, withBone(record.legs[0].foot, restOf(record.legs[0].foot))).some((fault) => fault.includes('its tip'))).toBe(true);
    // A bone not set, and a turn that is not of length one.
    const { [record.abdomen]: _gone, ...rest } = whole.bones;
    expect(skinFaults(at.pose, { ...whole, bones: rest })).toEqual([`${record.abdomen}: not set`]);
    const long = whole.bones[record.abdomen].q;
    expect(skinFaults(at.pose, withBone(record.abdomen, [long[0] * 2, long[1] * 2, long[2] * 2, long[3] * 2])).length).toBe(1);
    // A fang left at its rest where the body is down over the floor: its tip hangs lower than at the stand.
    const side = whole.fangs.findIndex((fang) => fang.foldDeg > 1);
    expect(skinFaults(at.pose, withBone(record.fangs[side], restOf(record.fangs[side]))).some((fault) => fault.startsWith(record.fangs[side]))).toBe(true);
    // The knees held to the other side: laid from a pose whose poles are turned about.
    const about: SpiderPose = { ...standPose, legs: standPose.legs.map((leg) => ({ ...leg, pole: scale(leg.pole, -1) })) };
    expect(skinFaults(standPose, spiderSkin(about, n, record, world)).some((fault) => fault.includes('other side'))).toBe(true);
    // The foot's rule of a foot that stands, kept for a foot in the air: the ankle is off the rig's lower leg.
    const high = posed.flatMap((each) => each.pose.legs.map((leg, i) => ({ each, leg, i }))).find(({ leg, i }) => over(leg.tip) >= legLengths(record, i).footM);
    expect(high).toBeDefined();
    const { each, leg, i } = high!;
    const hip = add(each.pose.p, turned(each.pose.q, v3(record.legs[i].hip)));
    const stood = builtLeg(hip, leg.knee, leg.tip, leg.pole, each.pose.p, 0, legLengths(record, i), record.foot);
    const legs = each.skin.legs.map((built, k) => (k === i ? stood : built));
    expect(skinFaults(each.pose, { ...each.skin, legs }).some((fault) => fault.startsWith(`leg ${i}:`))).toBe(true);
  });
});
