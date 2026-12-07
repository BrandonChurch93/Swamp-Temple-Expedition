// The alligator's skeleton at a tick (src/creatures/alligator/skin.ts): the bones of the spine as the page's drawer
// of built models takes them, each by its name with its turn in the frame of the bone it hangs on. Read as a binary
// glTF holds nodes, the bones put every joint where the chain has it; no bone changes its length; every joint lies
// as high as the rest pose afloat has it; the chain follows the line behind the nose and swings with the way
// travelled; with no swing and no lift it is the file's rest; and an animal that sinks is lowered whole. The legs a
// record names are laid back: each bone along the bone it hangs on, by the shortest way from its rest.
// The skeleton of this test is made by code from the config and world/layout.json: the record of the built file
// comes with the file. Each check is shown once failing on a broken copy of what it guards.
import { describe, expect, it } from 'vitest';
import type { Quat, Vec3 } from '../../src/walk/contract.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { systems } from '../../src/creatures/systems.ts';
import { add, bodyTurn, dist, quatTimes, sub, turned } from '../../src/creatures/math.ts';
import { alligatorNumbers, drawnDeepM, hangs01, onLine, type AlligatorNumbers, type Animal } from '../../src/creatures/alligator/rig.ts';
import { laidAlong, skinOf, spineLengthM, type Leg, type SkinPose, type SpineRecord } from '../../src/creatures/alligator/skin.ts';
import { sources } from './hall.ts';

const world = makeWorld(sources, systems);
const n = alligatorNumbers(world);

/** How far a joint may lie from where it is asked, in metres: the test's own, a hundredth of a millimetre. */
const EXACT_M = 1e-5;
// The most of the whole drop of the tail's end that one tick may take as the one of the way in leaves its rest: a number of this test's own.
const HANG_STEP_MOST_01 = 0.05;
/** By how much two turns may differ, each number of the four: the test's own. */
const TURN = 1e-9;
/** How steep the chain of this test lies afloat, the nose up, in degrees, and how far behind the nose it crosses its rest height, as a share of its length: the test's own. */
const AFLOAT_DEG = 9;
const CROSS_01 = 0.2;
/**
 * How far from its place on the line a joint may lie seen from above, as a share of a bone's length: the test's own.
 * A chain of stiff bones cuts the corners of a line: the most found on the three lines is under a quarter of a bone.
 */
const OFF_LINE_01 = 0.3;
/** How a leg of this test stands at rest, in degrees: its upper part rolled out to a side from the bone it hangs on, its lower part pitched from the upper: the test's own. */
const LEG_OUT_DEG = 70;
const LEG_BENT_DEG = 55;
/** The turn at rest of the first bone of a chain as Blender writes it into a binary glTF: its own +y along the body's +z, its own +z up. */
const FIRST: Quat = [0, Math.SQRT1_2, Math.SQRT1_2, 0];
const NONE: Quat = [0, 0, 0, 1];

/** A chain of this test: one bone for each piece of creatures.alligator.build.widths01, the body's length of world/layout.json long, the origin at its middle. */
function chainOf(afloatDeg: number): SpineRecord {
  const count = n.widths01.length;
  const each = n.size[2] / count;
  const slope = Math.sin((afloatDeg * Math.PI) / 180);
  return {
    nose: [0, 0, -n.size[2] / 2],
    spine: n.widths01.map((_, k) => ({ name: `bone-${k + 1}`, lengthM: each, q: k === 0 ? FIRST : NONE })),
    jointsUpM: Array.from({ length: count + 1 }, (_, j) => slope * (CROSS_01 * n.size[2] - j * each)),
  };
}
const AFLOAT = chainOf(AFLOAT_DEG);
const REST = chainOf(0);

/** Every place and depth its system can put an animal at: along each line by half a bone's length, on the water, eyes up, and as far under as it goes. */
function animalsOf(record: SpineRecord): Animal[] {
  const half = spineLengthM(record) / record.spine.length / 2;
  const out: Animal[] = [];
  n.lines.forEach((line, i) => {
    for (let alongM = 0; alongM <= line.lengthM; alongM += half) for (const deepM of [0, n.eyesDepthM, n.underDepthM]) out.push({ line: i, alongM, deepM });
  });
  return out;
}

/** The joints as the bones put them, read as a binary glTF holds nodes: a bone stands at the far end of the one it hangs on, turned in that bone's frame. */
function jointsByBones(skin: SkinPose, record: SpineRecord): Vec3[] {
  const first = skin.bones[record.spine[0].name];
  let q = first.q;
  let p = first.p ?? ([record.nose[0], record.nose[1], record.nose[2]] as Vec3);
  const out: Vec3[] = [p];
  record.spine.forEach((bone, k) => {
    if (k > 0) q = quatTimes(q, skin.bones[bone.name].q);
    p = add(p, turned(q, [0, bone.lengthM, 0]));
    out.push(p);
  });
  return out;
}

/** What is wrong with a skeleton of a tick; empty where nothing is. */
function skinFaults(animal: Animal, numbers: AlligatorNumbers, record: SpineRecord, skin: SkinPose): string[] {
  const faults: string[] = [];
  const at = `line ${animal.line}, ${animal.alongM.toFixed(2)} m along`;
  const names = record.spine.map((bone) => bone.name);
  if (Object.keys(skin.bones).join() !== names.join()) faults.push(`${at}: the bones handed in are not the spine's, in its order`);
  if (faults.length > 0) return faults;
  const byBones = jointsByBones(skin, record);
  // An animal drawn higher than it glides (the two of the escape at their rests, by their state; the one of the landing at its rest and as it swims in, by its
  // pose alone) carries the joints behind its neck toward the neck's height by the share of its own number it is drawn higher; every other lies as the rest pose afloat has it,
  // and so does the one of the way in once it has glided its own length past its rest, drawn higher or not: its back and tail hang again, share by share of that length, and hang whole at the pass.
  const floatM = animal.line === 0 ? numbers.restUpM : numbers.escapeRestUpM;
  const hangs = animal.line === 0 ? Math.min(1, Math.max(0, (animal.alongM - numbers.restM) / numbers.size[2])) : 0;
  const share = floatM > 0 ? Math.min(1, Math.max(0, -drawnDeepM(animal, numbers) / floatM)) * (1 - hangs) : 0;
  const upOf = (j: number): number => (j < 2 ? record.jointsUpM[j] : record.jointsUpM[1] + (record.jointsUpM[j] - record.jointsUpM[1]) * (1 - share));
  byBones.forEach((p, j) => {
    const off = dist(p, skin.joints[j]);
    if (off > EXACT_M) faults.push(`${at}: by its bones joint ${j} stands ${(off * 1000).toFixed(2)} mm from where the chain has it`);
    const up = p[1] - record.nose[1] - upOf(j);
    if (Math.abs(up) > EXACT_M) faults.push(`${at}: joint ${j} lies ${(up * 1000).toFixed(2)} mm off the height of the rest pose afloat`);
  });
  record.spine.forEach((bone, k) => {
    const long = dist(skin.joints[k], skin.joints[k + 1]);
    if (Math.abs(long - bone.lengthM) > EXACT_M) faults.push(`${at}: the bone "${bone.name}" is ${(long * 1000).toFixed(2)} mm long, ${(bone.lengthM * 1000).toFixed(2)} at rest`);
  });
  // Seen from above every joint lies near its place on the line, that far behind the nose, swung with the way travelled.
  const line = numbers.lines[animal.line];
  const long = spineLengthM(record);
  let behindM = 0;
  skin.joints.forEach((joint, j) => {
    const alongM = animal.alongM - behindM;
    const on = onLine(line, alongM);
    const swing = numbers.waveReachM * (behindM / long) * Math.sin((2 * Math.PI * alongM) / numbers.waveLengthM);
    const asked = add(on.p, turned(bodyTurn(on.yawDeg, 0, 0), [swing, 0, 0]));
    const stands = add(skin.pose.p, turned(skin.pose.q, joint));
    const off = Math.hypot(stands[0] - asked[0], stands[2] - asked[2]);
    const most = OFF_LINE_01 * (record.spine[Math.max(0, j - 1)].lengthM);
    if (off > most) faults.push(`${at}: joint ${j} lies ${(off * 1000).toFixed(0)} mm from its place on the line, more than ${(most * 1000).toFixed(0)}`);
    // Seen from above a bone reaches as far as its length and the lift of its far end leave.
    if (j < record.spine.length) behindM += Math.sqrt(record.spine[j].lengthM ** 2 - (record.jointsUpM[j + 1] - record.jointsUpM[j]) ** 2);
  });
  return faults;
}

describe('the alligator\'s skeleton at a tick', () => {
  const animals = animalsOf(AFLOAT);

  it('puts every joint where the chain has it, keeps every bone\'s length and the heights of the rest pose afloat, and follows the line with its swing', () => {
    expect(animals.length).toBeGreaterThan(n.lines.length);
    expect(n.waveReachM).toBeGreaterThan(0);
    let swung = 0;
    for (const animal of animals) {
      const skin = skinOf(animal, n, AFLOAT);
      expect(skinFaults(animal, n, AFLOAT, skin)).toEqual([]);
      swung = Math.max(swung, ...skin.joints.map((joint) => Math.abs(joint[0])));
      // The same animal gives the same bones: nothing but what is handed in is read.
      expect(JSON.stringify(skinOf(animal, n, AFLOAT))).toBe(JSON.stringify(skin));
    }
    // The chain does swing: somewhere a joint lies to a side of the body's own line.
    expect(swung).toBeGreaterThan(EXACT_M);
    const animal = animals.find((a) => a.alongM > n.size[2]) ?? animals[animals.length - 1];
    const skin = skinOf(animal, n, AFLOAT);
    const last = AFLOAT.spine[AFLOAT.spine.length - 1].name;
    // Broken: the last bone's turn told in the body's frame, not in the frame of the bone it hangs on.
    let whole: Quat = skin.bones[AFLOAT.spine[0].name].q;
    for (const bone of AFLOAT.spine.slice(1)) whole = quatTimes(whole, skin.bones[bone.name].q);
    expect(skinFaults(animal, n, AFLOAT, { ...skin, bones: { ...skin.bones, [last]: { q: whole } } }).join('\n')).toMatch(/by its bones joint \d+ stands \d+\.\d+ mm from where the chain has it/);
    // Broken: the chain of a steeper pose under the record of this one.
    expect(skinFaults(animal, n, AFLOAT, skinOf(animal, n, chainOf(AFLOAT_DEG + AFLOAT_DEG))).join('\n')).toMatch(/joint \d+ lies -?\d+\.\d+ mm off the height of the rest pose afloat/);
    // Broken: a joint pulled a tenth of its bone along the body.
    const pulled = skin.joints.map((joint, j): Vec3 => (j === 1 ? [joint[0], joint[1], joint[2] + AFLOAT.spine[0].lengthM / 10] : joint));
    expect(skinFaults(animal, n, AFLOAT, { ...skin, joints: pulled }).join('\n')).toMatch(/the bone "bone-1" is \d+\.\d+ mm long, \d+\.\d+ at rest/);
    // Broken: the chain swung to the other side.
    const mirrored = animals.map((a) => skinFaults(a, n, AFLOAT, skinOf(a, { ...n, waveReachM: -n.waveReachM }, AFLOAT)).join('\n')).join('\n');
    expect(mirrored).toMatch(/joint \d+ lies \d+ mm from its place on the line, more than \d+/);
    // Broken: a bone left out of what is handed in.
    const { [last]: _left, ...fewer } = skin.bones;
    expect(skinFaults(animal, n, AFLOAT, { ...skin, bones: fewer }).join('\n')).toMatch(/the bones handed in are not the spine's/);
  });

  it('with no swing and no lift on a straight run is the file\'s rest: the first joint at the nose, every bone at its rest turn', () => {
    const still = { ...n, waveReachM: 0 };
    const long = spineLengthM(REST);
    // An animal whose whole length lies on one straight run of its line.
    const straight = animalsOf(REST).filter((a) => onLine(n.lines[a.line], a.alongM).yawDeg === onLine(n.lines[a.line], a.alongM - long).yawDeg && n.lines[a.line].at.every((at) => at <= a.alongM - long || at >= a.alongM));
    expect(straight.length).toBeGreaterThan(0);
    const close = (a: readonly number[], b: readonly number[], by: number): boolean => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= by);
    for (const animal of straight) {
      const skin = skinOf(animal, still, REST);
      REST.spine.forEach((bone, k) => expect(close(skin.bones[bone.name].q, bone.q, TURN), `${bone.name} at ${animal.alongM}`).toBe(true));
      expect(close(skin.bones[REST.spine[0].name].p ?? [], REST.nose, EXACT_M)).toBe(true);
      // Only the first bone is given a place: the others keep the file's.
      expect(REST.spine.slice(1).every((bone) => skin.bones[bone.name].p === undefined)).toBe(true);
    }
    // Broken: the same chain with its swing is not the rest; and a record without the first bone's rest turn gives another turn.
    const swings = animalsOf(REST).some((a) => !REST.spine.every((bone) => close(skinOf(a, n, REST).bones[bone.name].q, bone.q, TURN)));
    expect(swings).toBe(true);
    const turnless: SpineRecord = { ...REST, spine: REST.spine.map((bone) => ({ ...bone, q: NONE })) };
    expect(close(skinOf(straight[0], still, turnless).bones[REST.spine[0].name].q, FIRST, TURN)).toBe(false);
  });

  it('lowers an animal that sinks whole and bends no bone for it', () => {
    // Afloat where its back and tail hang whole: past its own length of gliding from its rest for the one of the way in (./rig.ts, `hangs01`).
    const afloat = animals.find((a) => a.deepM === 0 && a.alongM > n.size[2] && (a.line !== 0 || a.alongM > n.restM + n.size[2]))!;
    expect(afloat).toBeDefined();
    const up = skinOf(afloat, n, AFLOAT);
    const under = skinOf({ ...afloat, deepM: n.underDepthM }, n, AFLOAT);
    expect(n.underDepthM).toBeGreaterThan(0);
    // As far down as its state sinks and, for the one drawn higher afloat, what it is drawn higher besides: wholly under it is drawn as its state has it.
    const sinksM = n.underDepthM - drawnDeepM(afloat, n);
    expect(drawnDeepM({ ...afloat, deepM: n.underDepthM }, n)).toBe(n.underDepthM);
    expect(sinksM).toBeGreaterThanOrEqual(n.underDepthM);
    expect(dist(sub(up.pose.p, under.pose.p), [0, sinksM, 0])).toBeLessThan(EXACT_M);
    expect(JSON.stringify(under.bones)).toBe(JSON.stringify(up.bones));
    // Broken: an animal further along is not the same bones.
    expect(JSON.stringify(skinOf({ ...afloat, alongM: afloat.alongM + n.waveLengthM / 4 }, n, AFLOAT).bones)).not.toBe(JSON.stringify(up.bones));
  });

  it('lets the back and tail of the one of the way in hang again as it leaves its rest: share by share over its own length of gliding, never at once, and whole by the first corner', () => {
    const at = animals.find((a) => a.line === 0 && a.deepM === 0)!;
    expect(n.restUpM).toBeGreaterThan(0);
    const endUp = (alongM: number, numbers: AlligatorNumbers = n): number => {
      const joints = skinOf({ ...at, alongM }, numbers, AFLOAT).joints;
      return joints[joints.length - 1][1];
    };
    expect(hangs01({ ...at, alongM: n.restM - n.glideTickM }, n)).toBe(0);
    expect(hangs01({ ...at, alongM: n.restM }, n)).toBe(0);
    expect(hangs01({ ...at, alongM: n.restM + n.size[2] / 2 }, n)).toBeCloseTo(1 / 2, 12);
    expect(hangs01({ ...at, alongM: n.restM + n.size[2] + n.glideTickM }, n)).toBe(1);
    expect(hangs01({ ...at, alongM: n.toM.wake }, n)).toBe(1);
    expect(hangs01({ ...at, line: 1, alongM: n.restM + n.size[2] }, n)).toBe(0);
    const carried = endUp(n.restM);
    const hung = endUp(n.restM + n.size[2]);
    const drop = carried - hung;
    expect(drop).toBeGreaterThan(n.restUpM / 2);
    // Tick by tick at its gliding speed: the tail's end never rises, and no tick takes more than a small share of the whole drop.
    let most = 0;
    let before = carried;
    for (let alongM = n.restM + n.glideTickM; alongM < n.restM + n.size[2] + n.glideTickM; alongM += n.glideTickM) {
      const up = endUp(alongM);
      expect(up).toBeLessThanOrEqual(before + EXACT_M);
      most = Math.max(most, before - up);
      before = up;
    }
    expect(most).toBeGreaterThan(0);
    expect(most).toBeLessThan(drop * HANG_STEP_MOST_01);
    // From there on it hangs whole: at the first corner of its line, where the pass begins, as the rest pose afloat has it.
    expect(Math.abs(endUp(n.toM.wake) - hung)).toBeLessThan(EXACT_M);
    expect(skinFaults({ ...at, alongM: n.toM.wake }, n, AFLOAT, skinOf({ ...at, alongM: n.toM.wake }, n, AFLOAT))).toEqual([]);
    // Broken: a body that lets them hang within one tick's way drops the tail's end at once.
    const atOnce: AlligatorNumbers = { ...n, size: [n.size[0], n.size[1], n.glideTickM / 2] };
    expect(endUp(n.restM, atOnce) - endUp(n.restM + n.glideTickM, atOnce)).toBeGreaterThan(drop * HANG_STEP_MOST_01);
  });

  it('lays the legs back: each bone of a leg along the bone it hangs on, by the shortest way from its rest, and a body with no legs named has none set', () => {
    const animal = animals[0];
    const along: Vec3 = [0, 1, 0];
    // A leg of this test: an upper part that stands out to a side and a little back, a lower part bent down from it.
    const leg: Leg = { on: AFLOAT.spine[1].name, bones: [{ name: 'limb-upper', q: bodyTurn(0, 0, LEG_OUT_DEG) }, { name: 'limb-lower', q: bodyTurn(0, LEG_BENT_DEG, 0) }] };
    const skin = skinOf(animal, n, { ...AFLOAT, legs: [leg] });
    for (const bone of leg.bones) {
      // In the frame of the bone it hangs on, that bone runs along +y: so does the bone laid along it.
      expect(dist(turned(skin.bones[bone.name].q, along), along)).toBeLessThan(EXACT_M);
      expect(skin.bones[bone.name].p).toBeUndefined();
      // The shortest way: the turn from rest is about an axis square to both ways, and no wider than the angle between them.
      const way = turned([bone.q[0], bone.q[1], bone.q[2], bone.q[3]], along);
      const from = quatTimes(skin.bones[bone.name].q, [-bone.q[0], -bone.q[1], -bone.q[2], bone.q[3]]);
      expect(Math.abs(from[1])).toBeLessThan(TURN);
      expect(2 * Math.acos(Math.min(1, Math.abs(from[3])))).toBeCloseTo(Math.acos(way[1]), 9);
    }
    expect(Object.keys(skin.bones).sort()).toEqual([...AFLOAT.spine.map((bone) => bone.name), ...leg.bones.map((bone) => bone.name)].sort());
    expect(Object.keys(skinOf(animal, n, AFLOAT).bones).sort()).toEqual(AFLOAT.spine.map((bone) => bone.name).sort());
    // Broken: a leg left at the file's rest does not lie along the bone it hangs on.
    expect(dist(turned([leg.bones[0].q[0], leg.bones[0].q[1], leg.bones[0].q[2], leg.bones[0].q[3]], along), along)).toBeGreaterThan(EXACT_M);
    // What it cannot stand on is said.
    expect(() => laidAlong({ name: 'limb-upper', q: bodyTurn(0, 0, 180) })).toThrow(/straight against the bone it hangs on/);
    expect(() => skinOf(animal, n, { ...AFLOAT, legs: [{ ...leg, on: 'wing' }] })).toThrow(/which is no bone of the spine/);
    expect(() => skinOf(animal, n, { ...AFLOAT, legs: [{ ...leg, bones: [{ ...leg.bones[0], name: 'limb.upper' }] }] })).toThrow(/has a name the page's drawer does not keep/);
    expect(() => skinOf(animal, n, { ...AFLOAT, legs: [leg, leg] })).toThrow(/two bones have the name/);
    expect(() => skinOf(animal, n, { ...AFLOAT, legs: [{ ...leg, bones: [{ ...leg.bones[0], name: AFLOAT.spine[0].name }] }] })).toThrow(/two bones have the name/);
  });

  it('says what is wrong with a record it cannot stand on', () => {
    const animal = animals[0];
    const named = (name: string): SpineRecord => ({ ...AFLOAT, spine: AFLOAT.spine.map((bone, k) => (k === 1 ? { ...bone, name } : bone)) });
    expect(() => skinOf(animal, n, named('tail.1'))).toThrow(/has a name the page's drawer does not keep/);
    expect(() => skinOf(animal, n, named(AFLOAT.spine[0].name))).toThrow(/two bones of its spine have one name/);
    expect(() => skinOf(animal, n, { ...AFLOAT, jointsUpM: AFLOAT.jointsUpM.slice(1) })).toThrow(/gives the height afloat of \d+ joints/);
    expect(() => skinOf(animal, n, { ...AFLOAT, jointsUpM: AFLOAT.jointsUpM.map((up, j) => (j === 1 ? up + n.size[2] : up)) })).toThrow(/more than its length/);
    expect(() => skinOf(animal, n, { ...AFLOAT, spine: [] })).toThrow(/names no bone of the spine/);
    expect(() => skinOf(animal, n, AFLOAT)).not.toThrow();
  });
});
