// The rig of the walker's hands (./rig.ts): the built file of each hand is the one its record names, every bone
// the rig sets is a bone of that file's skin, the bones go from their open turn to their shut one with the grip
// of the thing a hand holds, and the skin lies on the hold: its grip on the point a hand closes on, the blade
// leaving the fist on the thumb's side. The lighter file a tier of the page draws is the same hand: the same
// bones bound the same way, the same skin with fewer triangles (the lead's ruling of Dec 3, 2026, 5:38 PM MT,
// note n1740, point 7). Every file carries the skin's own tone, one float a point, under the name the look reads
// (the same note, point 4 (a)), and how thin the body is under it (the lead's note n2500 of Dec 4, 2026, 2:38 PM MT,
// point 1); the tier that draws a lighter file reads a smaller copy of the skin's sheet (the same note, point 2).
// Each test here fails on a broken copy of what it guards.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, type BuiltModel, type Quat } from '../core/draw.ts';
import type { Pose, Vec3 } from '../walk/contract.ts';
import { quatTimes, turnedBy } from '../walk/geometry.ts';
import type { ToolRow } from '../walk/types.ts';
import type { WalkSources } from '../walk/sources.ts';
import { sheetsOf } from '../world/maps.ts';
import { TONE_ATTRIBUTE } from '../world/surfaces.ts';
import { drawing, partOf } from './draw.ts';
import { HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { thingBox, thingRing } from './built.ts';
import { gripPoint, isRound, kindOf, sizeOf } from './places.ts';
import { between, bonesOf, curlOf, gripTurn, handFile, handFiles, handModel, hooksRing, ringTurn, sideOfHand, skinPose } from './rig.ts';
import { ROOT, Walk, sources } from './testing.ts';
import skin from './skin.json';
import record from './model.json';

const toolOf = (w: Walk, id: string): ToolRow => w.world.table.tools.find((t) => t.id === id) as ToolRow;
const carried = (w: Walk): ToolRow[] => w.world.table.tools.filter((t) => t.mustCarry);
const gripOf = (w: Walk, id: string): Vec3 => gripPoint(w.world, toolOf(w, id), w.hands.things[id].pose as Pose);
const grip = (w: Walk, hand: HandName, id: string): Walk => w.tick({ [hand]: { at: gripOf(w, id), closed: true } });
const dot = (a: readonly number[], b: readonly number[]): number => a.reduce((sum, v, i) => sum + v * b[i], 0);
const long = (q: readonly number[]): number => Math.hypot(...q);
const SIDES = ['right', 'left'] as const;
const KEY = { right: 'handRight', left: 'handLeft' } as const;

/** The names of the joints of the one skin of a `.glb`, read from its first chunk. */
function jointsOf(bytes: Buffer): string[] {
  const length = bytes.readUInt32LE(12);
  const file = JSON.parse(bytes.subarray(20, 20 + length).toString('utf8')) as { nodes: { name: string }[]; skins: { joints: number[] }[] };
  expect(file.skins.length).toBe(1);
  return file.skins[0].joints.map((i) => file.nodes[i].name);
}

/** Where each named node of a `.glb` stands in its parent's frame (its translation), read from its first chunk. */
function placesOf(bytes: Buffer): Record<string, number[]> {
  const length = bytes.readUInt32LE(12);
  const file = JSON.parse(bytes.subarray(20, 20 + length).toString('utf8')) as { nodes: { name?: string; translation?: number[] }[] };
  return Object.fromEntries(file.nodes.filter((node) => node.name !== undefined).map((node) => [node.name as string, node.translation ?? [0, 0, 0]]));
}

describe('the built hands', () => {
  it('are the files their record names, byte for byte, one for each side, and the rig sets every bone of each file\'s skin and no other', () => {
    const w = new Walk();
    const files = record.files as Record<string, { bytes: number; sha256: string }>;
    const seen = new Set<string>();
    for (const hand of HAND_NAMES) {
      const side = sideOfHand(hand);
      const path = handFile(w.world, hand);
      expect(path.endsWith(buildOf(w.world).models[KEY[side]])).toBe(true);
      const bytes = readFileSync(resolve(ROOT, path));
      expect(bytes.length).toBe(files[KEY[side]].bytes);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(files[KEY[side]].sha256);
      seen.add(files[KEY[side]].sha256);
      const joints = jointsOf(bytes).sort();
      expect(joints).toEqual([...record.bones].sort());
      for (const curl of [0, 1]) expect(Object.keys(bonesOf(side, curl)).sort()).toEqual(joints);
    }
    // Two files: the left hand is not the right one drawn again.
    expect(seen.size).toBe(HAND_NAMES.length);
    expect(sideOfHand('main')).not.toBe(sideOfHand('other'));
  });

  it('turn every bone from its open turn to its shut one by the share a hand is shut, by the shortest way, each a whole turn, the first bones of the fore, ring and little fingers parted sideways from the middle one by hands.build.fingerPartDeg at the shut end', () => {
    const w = new Walk();
    const part = buildOf(w.world).fingerPartDeg;
    expect(part).toBeGreaterThan(0);
    const PARTED: Record<string, number> = { index_1: 1, ring_1: 1, little_1: 2 };
    for (const side of SIDES) {
      const of = (skin.hands as Record<string, { open: Record<string, number[]>; closed: Record<string, number[]> }>)[side];
      const [open, half, shut] = [bonesOf(side, 0), bonesOf(side, 1 / 2), bonesOf(side, 1)];
      let bent = 0;
      for (const name of Object.keys(of.open)) {
        for (const set of [open, half, shut]) expect(long(set[name].q), name).toBeCloseTo(1, 9);
        expect(Math.abs(dot(open[name].q, of.open[name]) / long(of.open[name])), `${name} open`).toBeCloseTo(1, 6);
        expect(Math.abs(dot(shut[name].q, of.closed[name]) / long(of.closed[name])), `${name} shut`).toBeCloseTo(1, 6);
        // Half shut lies as far from open as from shut, and nearer to each than they are to each other.
        const whole = Math.abs(dot(open[name].q, shut[name].q));
        expect(Math.abs(dot(half[name].q, open[name].q)), `${name} half`).toBeCloseTo(Math.abs(dot(half[name].q, shut[name].q)), 6);
        expect(Math.abs(dot(half[name].q, open[name].q))).toBeGreaterThanOrEqual(whole - 1e-12);
        if (whole < 1 - 1e-6) bent += 1;
      }
      // The fingers and the thumb bend: three bones each.
      expect(bent).toBeGreaterThanOrEqual(15);
      // Beyond the two ends nothing bends farther.
      expect(bonesOf(side, 2)).toEqual(shut);
      expect(bonesOf(side, -1)).toEqual(open);
      // Parted (hands.build.fingerPartDeg): the bounds above are of the hand as its file has it, which parts nothing.
      // With the config's number an open hand is still as the file has it, every bone is still a whole turn, and no
      // bone but the first of the fore, ring and little fingers is turned otherwise.
      const [openParted, halfParted, shutParted] = [bonesOf(side, 0, false, part), bonesOf(side, 1 / 2, false, part), bonesOf(side, 1, false, part)];
      expect(bonesOf(side, 1, false, 0)).toEqual(shut);
      expect(openParted).toEqual(open);
      const at = placesOf(readFileSync(resolve(ROOT, handFile(w.world, HAND_NAMES.find((hand) => sideOfHand(hand) === side) as HandName))));
      const across = (q: number[]): number => turnedBy([0, 1, 0], q as unknown as Quat)[0];
      let parted = 0;
      for (const name of Object.keys(of.open)) {
        for (const set of [openParted, halfParted, shutParted]) expect(long(set[name].q), `${name} parted`).toBeCloseTo(1, 9);
        if (PARTED[name] === undefined) {
          expect(halfParted[name], `${name}: not a parted bone`).toEqual(half[name]);
          expect(shutParted[name], `${name}: not a parted bone`).toEqual(shut[name]);
          continue;
        }
        parted += 1;
        for (const [set, plain, share] of [[halfParted, half, 1 / 2], [shutParted, shut, 1]] as const) {
          // Turned from the bone of the file by the config's degrees, once or twice, by the share the hand is shut.
          const degrees = (2 * Math.acos(Math.min(1, Math.abs(dot(set[name].q, plain[name].q)))) * 180) / Math.PI;
          expect(degrees, `${side} ${name} at ${share}: parted by the config's degrees`).toBeCloseTo(PARTED[name] * part * share, 6);
          // Sideways: the bone's length leans across the hand by nearly the whole of that turn, and to its own side of the middle finger, where the file has the bone.
          const lean = across(set[name].q) - across(plain[name].q);
          expect(Math.sign(lean), `${side} ${name} at ${share}: away from the middle finger`).toBe(Math.sign(at[name][0] - at.middle_1[0]));
          expect(Math.abs(lean), `${side} ${name} at ${share}: sideways`).toBeGreaterThan(0.9 * Math.sin((degrees * Math.PI) / 180));
        }
      }
      expect(parted).toBe(Object.keys(PARTED).length);
      // Beyond the two ends nothing is parted farther.
      expect(bonesOf(side, 2, false, part)).toEqual(shutParted);
      expect(bonesOf(side, -1, false, part)).toEqual(openParted);
      // The hand that carries a ring of wire: the bones its hook holds are not parted, the others are parted as in the fist.
      const [hooked, hookedParted] = [bonesOf(side, 1, true), bonesOf(side, 1, true, part)];
      const hook = (skin.hands as unknown as Record<string, { hook: Record<string, number[]> }>)[side].hook;
      for (const name of Object.keys(of.open)) expect(hookedParted[name], `${name} of the hooked hand`).toEqual(hook[name] !== undefined ? hooked[name] : shutParted[name]);
    }
    const [a, b]: Quat[] = [[0, 0, 0, 1], [0, 0, 0, -1]];
    expect(Math.abs(dot(between(a, b, 1 / 2), a))).toBeCloseTo(1, 12);
  });

  it('part the fingers of a shut hand by hands.build.fingerPartDeg of the config: degrees above 0, which the rig reads and never replaces, and without which the build stops by the key\'s name', () => {
    // The lead's ruling of Dec 11, 2026, 11:43 PM MT (ASK 51, the one more line): "The number in the config is held
    // by a case of its own". No degree is written in this file: the number is read from the config, and a test's own
    // number put in its place is the number the rig reads.
    const build = (sources.config as unknown as { hands: { build: Record<string, unknown> } }).hands.build;
    const deg = build.fingerPartDeg as number;
    const withPart = (v: unknown): WalkSources => ({ ...sources, config: { ...sources.config, hands: { ...(sources.config as unknown as { hands: object }).hands, build: { ...build, fingerPartDeg: v } } } as unknown as WalkSources['config'] });
    expect(typeof deg).toBe('number');
    expect(Number.isFinite(deg)).toBe(true);
    expect(deg).toBeGreaterThan(0);
    expect(buildOf(new Walk().world).fingerPartDeg).toBe(deg);
    expect(buildOf(new Walk({ sources: withPart(deg / 2) }).world).fingerPartDeg).toBe(deg / 2);
    // Missing, null, zero, below zero, a string or no number: the build stops, and its message names the key.
    for (const none of [undefined, null, 0, -deg, `${deg}`, Number.NaN]) expect(() => buildOf(new Walk({ sources: withPart(none) }).world), String(none)).toThrow(/fingerPartDeg/);
  });

  it('are shut as far as the grip of the held thing asks, from the config: open while free, shut whole on nothing, and by the share of its kind on a thing', () => {
    const w = new Walk();
    const [first, second] = carried(w);
    w.to(first.foundIn);
    const curl = buildOf(w.world).gripCurl01;
    for (const hand of HAND_NAMES) expect(curlOf(w.world, w.hands, hand)).toBe(0);
    w.tick({ main: { closed: true } });
    expect(w.hands.hands.main.holds).toBeNull();
    expect(curlOf(w.world, w.hands, 'main')).toBe(1);
    w.tick({ main: { closed: false } });
    grip(w, 'main', first.id);
    grip(w, 'other', second.id);
    expect(w.hands.hands.main.holds).toBe(first.id);
    expect(w.hands.hands.other.holds).toBe(second.id);
    expect(curlOf(w.world, w.hands, 'main')).toBe(curl[kindOf(w.world, first.id)]);
    expect(curlOf(w.world, w.hands, 'other')).toBe(curl[kindOf(w.world, second.id)]);
    // Every bone but the arm's two is set by how far the hand is shut and by how far its fingers are parted (hands.build.fingerPartDeg) alone; the forearm's is turned to the elbow and the upper arm's toward the shoulder (./arm.test.ts).
    for (const hand of HAND_NAMES) {
      const forearm = skin.hands[sideOfHand(hand)].arm.bones.at(-1) as string;
      const upperArm = skin.hands[sideOfHand(hand)].arm.upper;
      const { [forearm]: aimed, [upperArm]: hung, ...shut } = handModel(w.world, w.hands, hand, partOf(hand)).bones as Record<string, unknown>;
      const { [forearm]: _rest, [upperArm]: _hangs, ...byCurl } = bonesOf(sideOfHand(hand), curlOf(w.world, w.hands, hand), hooksRing(w.world, w.hands, hand), buildOf(w.world).fingerPartDeg) as Record<string, unknown>;
      expect(aimed).toBeDefined();
      expect(hung).toBeDefined();
      expect(shut).toEqual(byCurl);
    }
    // A share the config gives is the share the bones get: a config with another share bends them otherwise.
    const kind = kindOf(w.world, first.id);
    const config = sources.config as unknown as { hands: { build: Record<string, unknown> } };
    const halved = { ...sources, config: { ...sources.config, hands: { ...config.hands, build: { ...config.hands.build, gripCurl01: { ...curl, [kind]: curl[kind] / 2 } } } } } as unknown as WalkSources;
    const other = new Walk({ sources: halved });
    other.to(first.foundIn);
    grip(other, 'main', first.id);
    expect(curlOf(other.world, other.hands, 'main')).toBe(curl[kind] / 2);
    expect(handModel(other.world, other.hands, 'main', partOf('main')).bones).not.toEqual(handModel(w.world, w.hands, 'main', partOf('main')).bones);
  });

  it('lie on the hold: the grip of the file on the point a hand closes on, the blade leaving the fist on the thumb\'s side with the forearm above it, and a free hand along its hold with its middle there', () => {
    const w = new Walk();
    const [first, second] = carried(w);
    w.to(first.foundIn);
    const n = buildOf(w.world);
    // Free: the wrist stands half a hand's length behind the hold, the fingers ahead of it, the back of the hand up as the hold has it.
    for (const hand of HAND_NAMES) {
      const part = w.hands.hands[hand];
      const pose = skinPose(w.world, w.hands, hand);
      expect(pose.q).toEqual(part.pose.q);
      const middle = turnedBy([0, 0, -n.handSizeM[2] / 2], pose.q);
      for (const i of [0, 1, 2]) expect(pose.p[i] + middle[i]).toBeCloseTo(part.pose.p[i], 12);
    }
    grip(w, 'main', first.id);
    grip(w, 'other', second.id);
    for (const hand of HAND_NAMES) {
      const side = sideOfHand(hand);
      const held = toolOf(w, w.hands.hands[hand].holds as string);
      const of = (skin.hands as Record<string, { grip: { centre: number[]; axis: number[]; radiusM: number; hook: { at: number[]; into: number[]; across: number[] } } }>)[side].grip;
      const pose = skinPose(w.world, w.hands, hand);
      const centre = turnedBy(of.centre as Vec3, pose.q);
      const on = gripPoint(w.world, held, w.hands.things[held.id].pose as Pose);
      // The grip of the file lies on the point of the thing a hand closes on: of a blade. A light hangs by its ring from the forefinger.
      if (kindOf(w.world, held.id) !== 'light') for (const i of [0, 1, 2]) expect(pose.p[i] + centre[i], `${hand} ${i}`).toBeCloseTo(on[i], 9);
      expect(hooksRing(w.world, w.hands, hand), `${hand}: only the hand that carries the light hooks a finger`).toBe(kindOf(w.world, held.id) === 'light');
      if (kindOf(w.world, held.id) === 'light') {
        // The light hangs by its ring from the forefinger, bent to a hook (the lead's notes n2390, point 2b, and n2430, point 3).
        const ring = thingRing('light');
        const ringTop = thingBox('light').max[1];
        const lamp = (w.hands.things[held.id].pose as Pose).q as Quat;
        const up = turnedBy([0, 1, 0], lamp);
        expect(ringTop, 'the ring stands up over the top the hold has').toBeGreaterThan(0);
        expect(ring.wireM).toBeGreaterThan(0);
        expect(ring.innerM, 'the ring is as wide inside as outside, less its wire twice').toBeCloseTo(ring.outerM - 2 * ring.wireM, 9);
        // In the hook: the middle of the wire at the ring's top lies half the wire's thickness off the skin of the
        // hollow of the forefinger's last joint, on the way out of the skin there. So the wire rests on the finger and stands in no flesh.
        const lies = turnedBy([0, 1, 2].map((i) => of.hook.at[i] + (of.hook.into[i] * ring.wireM) / 2) as Vec3, pose.q);
        for (const i of [0, 1, 2]) expect(pose.p[i] + lies[i], `${hand}: the wire in the hook, ${i}`).toBeCloseTo(on[i] + up[i] * (ringTop - ring.wireM / 2), 9);
        expect(long(of.hook.into)).toBeCloseTo(1, 5);
        expect(long(of.hook.across)).toBeCloseTo(1, 5);
        expect(Math.abs(dot(of.hook.into, of.hook.across)), 'the way across the finger lies along its skin, near enough').toBeLessThan(0.2);
        // The hollow is open upward: the weight of the light lies in it.
        expect(dot(turnedBy(of.hook.into as Vec3, pose.q), up), `${hand}: the hollow of the hook is open upward`).toBeGreaterThan(0.9);
        // Straight: the way across the finger lies in the plane of the ring, which is the plane of the file's x and y.
        expect(dot(turnedBy(of.hook.across as Vec3, pose.q), turnedBy([0, 0, 1], lamp)), `${hand}: the wire runs straight across the finger`).toBeCloseTo(0, 9);
        // The hand is turned as the hold has it, fingers up round the rod of its grip by the degrees of the config,
        // and from there about the light's own upright alone, the nearer way.
        const hold = w.hands.hands[hand].pose.q as Quat;
        const held0 = quatTimes(hold, ringTurn(w.world, side));
        const about = quatTimes(pose.q as Quat, [-held0[0], -held0[1], -held0[2], held0[3]]);
        const axis: Vec3 = [about[0], about[1], about[2]];
        const off: Vec3 = [axis[1] * up[2] - axis[2] * up[1], axis[2] * up[0] - axis[0] * up[2], axis[0] * up[1] - axis[1] * up[0]];
        expect(long(off), `${hand}: turned about the light's upright alone`).toBeCloseTo(0, 9);
        expect(Math.abs(about[3]), `${hand}: the nearer way`).toBeGreaterThanOrEqual(Math.SQRT1_2 - 1e-9);
        expect(n.lanternHoldTurnDeg).toBeGreaterThan(0);
        expect(long(ringTurn(w.world, side))).toBeCloseTo(1, 12);
        // The bones: the forefinger's are bent to the hook of the file, every other bone is shut as in a fist; the hand's model has them so.
        const sk = (skin.hands as unknown as Record<string, { open: Record<string, number[]>; closed: Record<string, number[]>; hook: Record<string, number[]> }>)[side];
        const [shut, hooked] = [bonesOf(side, 1), bonesOf(side, 1, true)];
        expect(Object.keys(sk.hook).length).toBeGreaterThan(0);
        // The hook is another pose than the fist: most of its bones turn otherwise (a far bone may bend as much in both).
        const turned = (a: { q: number[] }, b: { q: number[] }) => a.q.some((v, i) => Math.abs(v - b.q[i]) > 1e-6);
        const others = Object.keys(sk.hook).filter((name) => turned(hooked[name] as { q: number[] }, shut[name] as { q: number[] }));
        expect(others.length * 2, `${hand}: the hook is another pose than the fist`).toBeGreaterThan(Object.keys(sk.hook).length);
        // The thumb closes the hook (the lead's note n2450, points 2 and 4): it is bent onto the hooked finger from its side, so no bone
        // the hook states stands as the open hand has it. In takes 43 and 44 the thumb's first two bones lay as in the open hand, and
        // the eye found a straight thumb and no grip.
        for (const name of Object.keys(sk.hook)) expect(turned({ q: sk.hook[name] }, { q: sk.open[name] }), `${hand} ${name}: a bone of the hook stands as the open hand has it`).toBe(true);
        for (const name of Object.keys(shut)) {
          if (sk.hook[name] === undefined) { expect(hooked[name], name).toEqual(shut[name]); continue; }
          expect(hooked[name], name).toEqual({ q: between(sk.open[name] as unknown as Quat, sk.hook[name] as unknown as Quat, 1) });
          expect((handModel(w.world, w.hands, hand, partOf(hand)).bones as Record<string, unknown>)[name], `${hand} ${name}: the model's bone`).toEqual(bonesOf(side, curlOf(w.world, w.hands, hand), true)[name]);
        }
      }
      if (kindOf(w.world, held.id) !== 'blade') continue;
      // The blade runs along the grip of the fist and leaves it on the thumb's side; the forearm stands above the grip.
      const blade = turnedBy([0, 0, -1], (w.hands.things[held.id].pose as Pose).q);
      const axis = turnedBy(of.axis as Vec3, pose.q);
      expect(dot(axis, blade) / long(of.axis)).toBeCloseTo(-1, 9);
      const forearm = turnedBy([0, 0, 1], pose.q);
      const up = turnedBy([0, 1, 0], (w.hands.things[held.id].pose as Pose).q);
      expect(dot(forearm, up)).toBeGreaterThan(Math.SQRT1_2);
      expect(long(gripTurn(side))).toBeCloseTo(1, 12);
    }
    // The two palms face each other across the body: the backs of the two hands on a blade point to opposite sides.
    const backs = SIDES.map((side) => turnedBy([0, 1, 0], gripTurn(side)));
    expect(dot(backs[0], backs[1])).toBeLessThan(0);
    expect(backs[0][0] * (sideOfHand('main') === 'right' ? 1 : -1)).toBeGreaterThan(0);
  });

  it('carry a plain thing of one hand on the palm: the thing stays at the hand\'s own place as the state has it, and the drawn hand lies under it, its palm up against the underside, its fingers along the thing\'s forward', () => {
    const w = new Walk({ preset: 'escape' });
    const n = buildOf(w.world);
    const ids = Object.keys(w.table.tools).filter((t) => w.table.tools[t] === 'hand' && kindOf(w.world, t) === 'plain' && toolOf(w, t).hands === 1 && !isRound(w.world, toolOf(w, t)));
    expect(ids.length, 'the escape begins with such a thing in a hand').toBeGreaterThan(0);
    for (const id of ids) {
      const hand = HAND_NAMES.find((h) => w.hands.hands[h].holds === id) as HandName;
      const thing = w.hands.things[id].pose as Pose;
      const part = w.hands.hands[hand].pose;
      // The state: the thing at the hand's own place, upright. Nothing of it is moved for the drawing.
      for (const i of [0, 1, 2]) expect(thing.p[i], `${id} ${i}`).toBe(part.p[i]);
      const pose = skinPose(w.world, w.hands, hand);
      // The hand's middle lies half its own thickness under the middle of the thing's underside.
      const middle = turnedBy([0, 0, -n.handSizeM[2] / 2], pose.q);
      const under = sizeOf(w.world, toolOf(w, id))[1] / 2 + n.handSizeM[1] / 2;
      expect(pose.p[0] + middle[0]).toBeCloseTo(thing.p[0], 12);
      expect(pose.p[1] + middle[1]).toBeCloseTo(thing.p[1] - under, 12);
      expect(pose.p[2] + middle[2]).toBeCloseTo(thing.p[2], 12);
      // The back of the hand looks down, so the palm lies against the stone; the fingers run along the thing's forward.
      expect(turnedBy([0, 1, 0], pose.q)[1]).toBeCloseTo(-1, 12);
      expect(dot(turnedBy([0, 0, -1], pose.q), turnedBy([0, 0, -1], thing.q))).toBeCloseTo(1, 12);
      // The whole hand is under the thing: no point of its flat is as high as the underside.
      expect(pose.p[1] + n.handSizeM[1] / 2).toBeLessThanOrEqual(thing.p[1] - sizeOf(w.world, toolOf(w, id))[1] / 2 + 1e-12);
    }
    // A hand that holds nothing lies along its hold as before.
    const free = HAND_NAMES.find((h) => w.hands.hands[h].holds === null);
    if (free) expect(skinPose(w.world, w.hands, free).q).toEqual(w.hands.hands[free].pose.q);
  });

  it('are handed in as built files that the drawing contract takes, the same at the same tick', () => {
    const w = new Walk();
    const [first] = carried(w);
    w.to(first.foundIn);
    grip(w, 'main', first.id);
    const list = drawing.draw(w.hands, w.state.tick, w.world);
    // A hand is a built file with bones set; the things it holds are built files too (./built.test.ts), with none.
    const built = list.filter((t): t is BuiltModel => t.is === 'model');
    const hands = built.filter((t) => t.bones !== undefined);
    expect(hands.map((t) => t.part).sort()).toEqual(HAND_NAMES.map((hand) => partOf(hand)).sort());
    for (const hand of HAND_NAMES) expect(hands.find((t) => t.part === partOf(hand))?.file).toBe(handFile(w.world, hand));
    for (const other of built.filter((t) => t.bones === undefined)) expect(HAND_NAMES.map((hand) => handFile(w.world, hand))).not.toContain(other.file);
    expect(faultsOf(list, Object.keys(sources.config.units))).toEqual([]);
    expect(JSON.stringify(drawing.draw(w.hands, w.state.tick, w.world))).toBe(JSON.stringify(list));
  });
});

/**
 * How far a point of a lighter skin may lie from the nearest point of the full skin, in metres, on the hand (ahead
 * of the wrist, the origin of the file, toward -z): the file's own bound, no number of the world. MEASURED on the
 * hands of Dec 3, 2026 (the rough tier's file keeps a tenth of the full file's triangles): the farthest lies
 * 1.6 mm off; a finger bent or placed otherwise is tens of millimetres off. The box of the whole skin is held
 * by the same bound.
 */
const SAME_SKIN_M = 0.004;
/**
 * The same behind the wrist, on the forearm: one long tapering form that both files draw with few and long
 * triangles, so that the nearest point of the full skin lies farther off though the skin is the same (MEASURED:
 * 16.3 mm at the farthest). The file's own bound.
 */
const SAME_ARM_M = 0.03;
/**
 * The least share of a lighter skin's points that hang most from the same bone as the nearest point of the full
 * skin: the file's own bound. Where two bones meet, the nearest point may hang a little more from the neighbour
 * (MEASURED: 0.978 of the points of the rough tier's file hang most from the same bone).
 */
const SAME_BONE_SHARE = 0.9;

interface Hand {
  nodes: Record<string, { rotation: number[] | null; translation: number[] | null; scale: number[] | null; children: string[]; mesh: boolean; skin: boolean }>;
  joints: string[];
  bind: number[];
  materials: string[];
  attributes: string[];
  triangles: number;
  /** The points of each triangle, three and three. */
  corners: number[];
  points: Float32Array;
  /** For each point of the skin, the bone it hangs from most. */
  bone: string[];
  /** A table of the skin by its name in the file, or null where the file has none of that name: how many numbers a point, of which kind, and the numbers. */
  tableOf: (name: string) => { rows: number; wide: number; kind: number; values: number[] } | null;
}

/** What a `.glb` of a hand holds that makes it the hand it is: its nodes, the one skin and how it is bound, the one mesh. */
function handOf(bytes: Buffer): Hand {
  const length = bytes.readUInt32LE(12);
  interface Node { name: string; rotation?: number[]; translation?: number[]; scale?: number[]; children?: number[]; mesh?: number; skin?: number }
  const doc = JSON.parse(bytes.subarray(20, 20 + length).toString('utf8')) as {
    nodes: Node[]; skins: { joints: number[]; inverseBindMatrices: number }[]; materials: { name: string }[];
    meshes: { primitives: { attributes: Record<string, number>; indices: number; material: number }[] }[];
    accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[];
    bufferViews: { byteOffset?: number; byteStride?: number }[];
  };
  const body = bytes.subarray(20 + length + 8);
  const WIDTH: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const READ: Record<number, [number, (at: number) => number]> = {
    5121: [1, (at) => body.readUInt8(at)], 5123: [2, (at) => body.readUInt16LE(at)], 5125: [4, (at) => body.readUInt32LE(at)], 5126: [4, (at) => body.readFloatLE(at)],
  };
  /** A table of the file, row after row. */
  const table = (i: number): { rows: number; wide: number; values: number[] } => {
    const a = doc.accessors[i];
    const view = doc.bufferViews[a.bufferView];
    const [size, read] = READ[a.componentType];
    const wide = WIDTH[a.type];
    const step = view.byteStride ?? size * wide;
    const from = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const values: number[] = [];
    for (let row = 0; row < a.count; row += 1) for (let k = 0; k < wide; k += 1) values.push(read(from + row * step + k * size));
    return { rows: a.count, wide, values };
  };
  expect(doc.skins.length).toBe(1);
  expect(doc.meshes.length).toBe(1);
  expect(doc.meshes[0].primitives.length).toBe(1);
  const prim = doc.meshes[0].primitives[0];
  const joints = doc.skins[0].joints.map((i) => doc.nodes[i].name);
  const [at, weights] = [table(prim.attributes.JOINTS_0), table(prim.attributes.WEIGHTS_0)];
  const bone: string[] = [];
  for (let row = 0; row < at.rows; row += 1) {
    let most = 0;
    for (let k = 1; k < at.wide; k += 1) if (weights.values[row * at.wide + k] > weights.values[row * at.wide + most]) most = k;
    bone.push(joints[at.values[row * at.wide + most]]);
  }
  return {
    nodes: Object.fromEntries(doc.nodes.map((n) => [n.name, { rotation: n.rotation ?? null, translation: n.translation ?? null, scale: n.scale ?? null, children: (n.children ?? []).map((i) => doc.nodes[i].name).sort(), mesh: n.mesh !== undefined, skin: n.skin !== undefined }])),
    joints,
    bind: table(doc.skins[0].inverseBindMatrices).values,
    materials: doc.materials.map((m) => m.name),
    attributes: Object.keys(prim.attributes).sort(),
    triangles: table(prim.indices).rows / 3,
    corners: table(prim.indices).values,
    points: Float32Array.from(table(prim.attributes.POSITION).values),
    bone,
    tableOf: (name) => (prim.attributes[name] === undefined ? null : { ...table(prim.attributes[name]), kind: doc.accessors[prim.attributes[name]].componentType }),
  };
}

describe('the lighter files of the built hands', () => {
  it('are, for each tier the config names, the files their record names, byte for byte, and the same hand as the full file: the same bones at the same rest, bound the same way, one skin of the same material that lies on the full skin and hangs from the same bones, with fewer triangles', () => {
    const w = new Walk();
    const lighter = buildOf(w.world).lighterModels;
    const tiers = Object.keys(lighter);
    const whole = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8')) as { tiers: Record<string, unknown> };
    expect(tiers.length).toBeGreaterThan(0);
    for (const tier of tiers) expect(Object.keys(whole.tiers), `the tier ${tier}`).toContain(tier);
    const records = record.lighter as Record<string, Record<string, { bytes: number; sha256: string; vertices: number; triangles: number }>>;
    expect(Object.keys(records).sort()).toEqual([...tiers].sort());
    const seen = new Set<string>();
    for (const hand of HAND_NAMES) {
      const side = sideOfHand(hand);
      const full = handOf(readFileSync(resolve(ROOT, handFile(w.world, hand))));
      const model = handModel(w.world, w.hands, hand, partOf(hand));
      expect(model.files).toEqual(handFiles(w.world, hand));
      expect(Object.keys(model.files ?? {}).sort()).toEqual([...tiers].sort());
      for (const tier of tiers) {
        const path = (model.files as Record<string, string>)[tier];
        expect(path.endsWith(lighter[tier][KEY[side]])).toBe(true);
        expect(path).not.toBe(model.file);
        const bytes = readFileSync(resolve(ROOT, path));
        const of = records[tier][KEY[side]];
        expect(bytes.length, path).toBe(of.bytes);
        expect(createHash('sha256').update(bytes).digest('hex'), path).toBe(of.sha256);
        seen.add(of.sha256);
        const light = handOf(bytes);
        // The same bones: every node of the file by its name, with its turn and its place at rest and what hangs from it.
        expect(light.nodes, `${path}: the nodes`).toEqual(full.nodes);
        // Bound the same way: the same joints in the same order, and the same matrix for each, to the last digit.
        expect(light.joints, `${path}: the joints`).toEqual(full.joints);
        expect(light.bind, `${path}: how the skin is bound`).toEqual(full.bind);
        // One skin of the same material, with the same tables a point (the masks, the unwrapping, the tangents).
        expect(light.materials).toEqual(full.materials);
        expect(light.attributes).toEqual(full.attributes);
        // Fewer triangles, as many as the record says.
        expect(light.triangles).toBe(of.triangles);
        expect(light.triangles).toBeLessThan(full.triangles);
        // The same skin: every point of the lighter one lies on the full one, and hangs most from the same bone
        // as the full skin does there. So the hand that is shut round a grip by the same turns is shut round the same grip.
        let [farthest, farthestOnArm, same] = [0, 0, 0];
        for (let i = 0; i < light.points.length; i += 3) {
          let [least, nearest] = [Infinity, -1];
          for (let j = 0; j < full.points.length; j += 3) {
            const [dx, dy, dz] = [light.points[i] - full.points[j], light.points[i + 1] - full.points[j + 1], light.points[i + 2] - full.points[j + 2]];
            const far = dx * dx + dy * dy + dz * dz;
            if (far < least) { least = far; nearest = j / 3; }
          }
          if (light.points[i + 2] > 0) farthestOnArm = Math.max(farthestOnArm, Math.sqrt(least));
          else farthest = Math.max(farthest, Math.sqrt(least));
          if (light.bone[i / 3] === full.bone[nearest]) same += 1;
        }
        const boxOf = (points: Float32Array): number[] => [0, 1, 2].flatMap((k) => { const of = points.filter((_, at) => at % 3 === k); return [of.reduce((a, b) => Math.min(a, b)), of.reduce((a, b) => Math.max(a, b))]; });
        const [lightBox, fullBox] = [boxOf(light.points), boxOf(full.points)];
        for (const [k, edge] of lightBox.entries()) expect(Math.abs(edge - fullBox[k]), `${path}: edge ${k} of the skin's box`).toBeLessThan(SAME_SKIN_M);
        expect(farthest, `${path}: the farthest point of the lighter skin from the full skin on the hand, in metres`).toBeLessThan(SAME_SKIN_M);
        expect(farthestOnArm, `${path}: the farthest point of the lighter skin from the full skin on the forearm, in metres`).toBeLessThan(SAME_ARM_M);
        expect(same / (light.points.length / 3), `${path}: the share of points that hang most from the same bone`).toBeGreaterThan(SAME_BONE_SHARE);
      }
    }
    // A file for each side at each tier: no file is another one once more.
    expect(seen.size).toBe(tiers.length * HAND_NAMES.length);
  });
});

/** The kind of number a `.glb` holds as a float (glTF 2.0, componentType): the format's own number, no number of the world. */
const GLB_FLOAT = 5126;
/** How far a number read out of a file may stand from the same number in the file's record: the file's own bound, the last digits of a float. */
const SAME_TONE = 1e-6;

describe("the skin's own tone in the built hands", () => {
  it('is in every file, the full and the lighter alike, as one float a point under the name the look reads, as its record has it: darker than the surface in some places and paler in others, the same on both hands, and a lighter file holds no tone its full file does not', () => {
    const w = new Walk();
    const tones = record.tone as unknown as Record<string, { attribute: string; points: number; least: number; most: number; mean: number }>;
    const lighter = record.lighter as unknown as Record<string, Record<string, { tone: { attribute: string; points: number; least: number; most: number; mean: number } }>>;
    const read: Record<string, number[]> = {};
    const held = (path: string, of: { attribute: string; points: number; least: number; most: number; mean: number }): number[] => {
      const hand = handOf(readFileSync(resolve(ROOT, path)));
      // The name the look reads: the reader of a file hands a table's name on in small letters.
      expect(of.attribute.toLowerCase(), `${path}: the tone's name`).toBe(TONE_ATTRIBUTE);
      const table = hand.tableOf(of.attribute);
      expect(table, `${path}: the table ${of.attribute}`).not.toBeNull();
      const { rows, wide, kind, values } = table as { rows: number; wide: number; kind: number; values: number[] };
      // One float a point of the skin.
      expect([wide, kind], `${path}: one float`).toEqual([1, GLB_FLOAT]);
      expect(rows, `${path}: a number for every point`).toBe(hand.points.length / 3);
      expect(rows).toBe(of.points);
      for (const v of values) expect(Number.isFinite(v) && v > 0, `${path}: a tone of ${v}`).toBe(true);
      // As the record has it, read out of the file by the hand-in script.
      const [least, most] = [values.reduce((a, b) => Math.min(a, b)), values.reduce((a, b) => Math.max(a, b))];
      expect(Math.abs(least - of.least), `${path}: the darkest`).toBeLessThan(SAME_TONE);
      expect(Math.abs(most - of.most), `${path}: the palest`).toBeLessThan(SAME_TONE);
      expect(Math.abs(values.reduce((a, b) => a + b, 0) / rows - of.mean), `${path}: the mean`).toBeLessThan(SAME_TONE);
      // A tone, not one number all over: darker than the surface's own colour in a crease, paler on a nail.
      expect(least, `${path}: its darkest point`).toBeLessThan(1);
      expect(most, `${path}: its palest point`).toBeGreaterThan(1);
      return values;
    };
    for (const hand of HAND_NAMES) {
      const key = KEY[sideOfHand(hand)];
      const full = held(handFile(w.world, hand), tones[key]);
      read[key] = full;
      const [darkest, palest] = [full.reduce((a, b) => Math.min(a, b)), full.reduce((a, b) => Math.max(a, b))];
      for (const [tier, path] of Object.entries(handFiles(w.world, hand))) {
        const light = held(path, lighter[tier][key].tone);
        expect(lighter[tier][key].tone.attribute).toBe(tones[key].attribute);
        // The points that stay keep their tone: none is darker or paler than the full skin is anywhere.
        expect(light.reduce((a, b) => Math.min(a, b)), `${path}: darker than the full file`).toBeGreaterThanOrEqual(darkest - SAME_TONE);
        expect(light.reduce((a, b) => Math.max(a, b)), `${path}: paler than the full file`).toBeLessThanOrEqual(palest + SAME_TONE);
        read[`${tier} ${key}`] = light;
      }
    }
    // The other hand is the built one mirrored: the same tone, point for point.
    const names = Object.keys(read);
    for (const name of names.filter((n) => n.endsWith(KEY[SIDES[0]]))) expect(read[name.replace(KEY[SIDES[0]], KEY[SIDES[1]])], name).toEqual(read[name]);
  });
});

/** How many cuts the arm is measured in over one length of the hand (hands.build.handSizeM): the file's own count. */
const ARM_CUTS_A_HAND = 4;
/**
 * Within how many lengths of the hand behind the wrist the forearm is fullest, and over how many the arm is
 * measured, which is as far as the elbow and the upper arm behind it lie and as far as every cut holds points of
 * the skin in the lightest file: the file's own bounds.
 */
const ARM_FULLEST_WITHIN_HANDS = 1.5;
const ARM_MEASURED_HANDS = 3;
/**
 * By what share of its girth an arm swells and narrows where a tube does not: from the wrist to the fullest of
 * the forearm, from there to the elbow, and from the elbow to the upper arm. The file's own bound (MEASURED on
 * take 21: 0.67 from the wrist to the fullest, 0.06 down to the elbow, 0.14 up again; the take before it, one
 * tapering form, never narrows going back).
 */
const ARM_SWELLS = 0.03;

describe('the arm of the built hands', () => {
  it('is an arm and no tube, in every file, the full and the lighter alike: behind the hand the skin is narrowest at the wrist, fills to the forearm\'s muscles, is narrower again at the elbow and fuller again on the upper arm', () => {
    const w = new Walk();
    const cut = buildOf(w.world).handSizeM[2] / ARM_CUTS_A_HAND;
    for (const hand of HAND_NAMES) {
      for (const path of [handFile(w.world, hand), ...Object.values(handFiles(w.world, hand))]) {
        const { points } = handOf(readFileSync(resolve(ROOT, path)));
        // The file's frame: the wrist at its origin, the arm along +z, across is x and the back of the hand +y.
        const box: { x: [number, number]; y: [number, number] }[] = [];
        for (let i = 0; i < points.length; i += 3) {
          if (points[i + 2] < 0) continue;
          const k = Math.floor(points[i + 2] / cut);
          box[k] ??= { x: [Infinity, -Infinity], y: [Infinity, -Infinity] };
          box[k].x = [Math.min(box[k].x[0], points[i]), Math.max(box[k].x[1], points[i])];
          box[k].y = [Math.min(box[k].y[0], points[i + 1]), Math.max(box[k].y[1], points[i + 1])];
        }
        // The girth of each cut: how wide and how thick the skin is there.
        const girth = Array.from(box.slice(0, ARM_MEASURED_HANDS * ARM_CUTS_A_HAND), (b, k) => { expect(b, `${path}: no point of the skin in cut ${k} of the arm`).toBeDefined(); return b.x[1] - b.x[0] + (b.y[1] - b.y[0]); });
        const most = (from: number, to: number): number => { let at = from; for (let k = from; k < to; k += 1) if (girth[k] > girth[at]) at = k; return at; };
        const least = (from: number, to: number): number => { let at = from; for (let k = from; k < to; k += 1) if (girth[k] < girth[at]) at = k; return at; };
        expect(girth.length, `${path}: the arm runs on past its elbow`).toBe(ARM_MEASURED_HANDS * ARM_CUTS_A_HAND);
        const fullest = most(0, ARM_FULLEST_WITHIN_HANDS * ARM_CUTS_A_HAND);
        const wrist = least(0, fullest + 1);
        const elbow = least(fullest, girth.length);
        const upper = most(elbow, girth.length);
        // The wrist comes first, then the fullest of the forearm, then the elbow, then the upper arm.
        expect(wrist, `${path}: the wrist lies before the fullest of the forearm`).toBeLessThan(fullest);
        expect(elbow, `${path}: the elbow lies behind the fullest of the forearm`).toBeGreaterThan(fullest);
        expect(upper, `${path}: the upper arm lies behind the elbow`).toBeGreaterThan(elbow);
        expect(girth[fullest] / girth[wrist] - 1, `${path}: the forearm fills from the wrist (girth ${girth[wrist]} to ${girth[fullest]})`).toBeGreaterThan(ARM_SWELLS);
        expect(1 - girth[elbow] / girth[fullest], `${path}: the arm narrows to the elbow (girth ${girth[fullest]} to ${girth[elbow]})`).toBeGreaterThan(ARM_SWELLS);
        expect(girth[upper] / girth[elbow] - 1, `${path}: the upper arm is fuller than the elbow (girth ${girth[elbow]} to ${girth[upper]})`).toBeGreaterThan(ARM_SWELLS);
      }
    }
  });
});

/**
 * The least share of the sheet's square that the faces of a hand's file fill: the file's own bound (MEASURED: 0.60
 * in the full files and 0.56 in the rough ones; the unwrapping before this one filled 0.20 of its square).
 */
const SHEET_FILLED = 0.5;
/**
 * How far the place in the sheet of a point of a lighter skin may lie from the place of one of the nearest points
 * of the full skin, as a share of the sheet's side; how many of the nearest points are asked; and the least share
 * of a lighter skin's points that lie so near: the file's own bounds. Where islands of the unwrapping meet, a point
 * lies in the sheet once an island, so the one nearest point may be the other island's (MEASURED on take 22's rough
 * files: 0.72 of the points by the one nearest point, 0.95 by the nearest eight).
 */
const SAME_PLACE = 0.02;
const SAME_PLACE_NEAREST = 8;
const SAME_PLACE_SHARE = 0.9;
const PNG_HEAD = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

describe('the sheet of the skin of the built hands', () => {
  it('is one sheet, its colour and its height, found by the skin\'s name in the table of the hands\' folder as the look reads sheets; each picture is the file its record names, byte for byte, and a square; every file of the two hands, the full and the lighter, wears that one name, lies inside the square, fills it well and lies on the same places of it', () => {
    const w = new Walk();
    const sheet = (record as unknown as { skinSheet: { material: string; sizePx: number; files: Record<string, { file: string; bytes: number; sha256: string }>; fill01: Record<string, unknown> } }).skinSheet;
    const tableFile = resolve(ROOT, (record.tools as unknown as { table: { file: string } }).table.file);
    const table = JSON.parse(readFileSync(tableFile, 'utf8')) as { maps: Record<string, { sizePx: number }> };
    const entry = sheetsOf(table, sheet.material);
    expect(entry, `the table names no sheet for ${sheet.material}`).not.toBeNull();
    expect([entry?.normal, entry?.alpha]).toEqual([null, false]);
    expect(Object.keys(sheet.files).sort()).toEqual(['colour', 'height']);
    for (const kind of ['colour', 'height'] as const) {
      const name = entry?.[kind];
      expect(name, kind).toBe(sheet.files[kind].file);
      const bytes = readFileSync(resolve(dirname(tableFile), name as string));
      expect([...bytes.subarray(0, PNG_HEAD.length)]).toEqual(PNG_HEAD);
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([sheet.sizePx, sheet.sizePx]);
      expect(table.maps[sheet.material].sizePx).toBe(sheet.sizePx);
      expect(bytes.length).toBe(sheet.files[kind].bytes);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(sheet.files[kind].sha256);
    }
    for (const hand of HAND_NAMES) {
      // The hands lie in the folder of that table: the look finds a model's sheets in the table beside it.
      expect(dirname(resolve(ROOT, handFile(w.world, hand)))).toBe(dirname(tableFile));
      const full = handOf(readFileSync(resolve(ROOT, handFile(w.world, hand))));
      const fullPlaces = full.tableOf('TEXCOORD_0');
      for (const path of [handFile(w.world, hand), ...Object.values(handFiles(w.world, hand))]) {
        expect(dirname(resolve(ROOT, path))).toBe(dirname(tableFile));
        const skinOf = path === handFile(w.world, hand) ? full : handOf(readFileSync(resolve(ROOT, path)));
        expect(skinOf.materials, path).toEqual([sheet.material]);
        const places = skinOf.tableOf('TEXCOORD_0');
        expect(places, `${path}: no places in a sheet`).not.toBeNull();
        if (places === null || fullPlaces === null) continue;
        expect(places.wide).toBe(2);
        let [least, most] = [Infinity, -Infinity];
        for (const v of places.values) { if (v < least) least = v; if (v > most) most = v; }
        expect(least, path).toBeGreaterThanOrEqual(0);
        expect(most, path).toBeLessThanOrEqual(1);
        let filled = 0;
        for (let t = 0; t < skinOf.corners.length; t += 3) {
          const [a, b, c] = [skinOf.corners[t] * 2, skinOf.corners[t + 1] * 2, skinOf.corners[t + 2] * 2];
          filled += Math.abs((places.values[b] - places.values[a]) * (places.values[c + 1] - places.values[a + 1]) - (places.values[b + 1] - places.values[a + 1]) * (places.values[c] - places.values[a])) / 2;
        }
        expect(filled, `${path}: the share of the sheet's square its faces fill`).toBeGreaterThan(SHEET_FILLED);
        expect(filled, path).toBeLessThanOrEqual(1);
        if (skinOf === full) continue;
        // A lighter skin lies on the full skin's places: one sheet serves both.
        let same = 0;
        for (let i = 0; i < skinOf.points.length; i += 3) {
          const near: number[] = new Array<number>(SAME_PLACE_NEAREST).fill(Infinity);
          const nearest: number[] = new Array<number>(SAME_PLACE_NEAREST).fill(-1);
          for (let j = 0; j < full.points.length; j += 3) {
            const far = (skinOf.points[i] - full.points[j]) ** 2 + (skinOf.points[i + 1] - full.points[j + 1]) ** 2 + (skinOf.points[i + 2] - full.points[j + 2]) ** 2;
            if (far >= near[SAME_PLACE_NEAREST - 1]) continue;
            let at = SAME_PLACE_NEAREST - 1;
            while (at > 0 && near[at - 1] > far) { near[at] = near[at - 1]; nearest[at] = nearest[at - 1]; at -= 1; }
            near[at] = far; nearest[at] = j / 3;
          }
          let apart = Infinity;
          for (const j of nearest) {
            if (j < 0) continue;
            apart = Math.min(apart, Math.hypot(places.values[(i / 3) * 2] - fullPlaces.values[j * 2], places.values[(i / 3) * 2 + 1] - fullPlaces.values[j * 2 + 1]));
          }
          if (apart <= SAME_PLACE) same += 1;
        }
        expect(same / (skinOf.points.length / 3), `${path}: the share of its points that lie on the full skin's places`).toBeGreaterThan(SAME_PLACE_SHARE);
      }
    }
  });
});

/** The share of a hand's points, counted from the fingers' ends toward the arm, that the thinness is asked of as the fingers' ends: the file's own bound. */
const THIN_ENDS_SHARE = 0.05;

describe('the thinness of the body under the skin of the built hands', () => {
  it('is in every file, the full and the lighter alike, as one float a point under the one name its record has, from 0 (thick) to 1 (thin), as the record has it: the fingers\' ends are thin and the hand as a whole is not, and both hands hold the same', () => {
    const w = new Walk();
    type Thin = { attribute: string; points: number; least: number; most: number; mean: number };
    const thin = (record as unknown as { thin: Record<string, Thin> & { lighter: Record<string, Record<string, Thin>> } }).thin;
    const read: Record<string, number[]> = {};
    const held = (path: string, of: Thin): number[] => {
      const hand = handOf(readFileSync(resolve(ROOT, path)));
      // One name in every file, and a name of the file's own kind: the reader of a file hands it on in small letters.
      expect(of.attribute, `${path}: the name of the thinness`).toBe(thin[KEY[SIDES[0]]].attribute);
      expect(of.attribute.startsWith('_'), `${path}: ${of.attribute} is no name of a file's own table`).toBe(true);
      const table = hand.tableOf(of.attribute);
      expect(table, `${path}: the table ${of.attribute}`).not.toBeNull();
      const { rows, wide, kind, values } = table as { rows: number; wide: number; kind: number; values: number[] };
      expect([wide, kind], `${path}: one float`).toEqual([1, GLB_FLOAT]);
      expect(rows, `${path}: a number for every point`).toBe(hand.points.length / 3);
      expect(rows).toBe(of.points);
      for (const v of values) expect(v >= 0 && v <= 1, `${path}: a thinness of ${v}`).toBe(true);
      const [least, most] = [values.reduce((a, b) => Math.min(a, b)), values.reduce((a, b) => Math.max(a, b))];
      expect(Math.abs(least - of.least), `${path}: the thickest`).toBeLessThan(SAME_TONE);
      expect(Math.abs(most - of.most), `${path}: the thinnest`).toBeLessThan(SAME_TONE);
      const mean = values.reduce((a, b) => a + b, 0) / rows;
      expect(Math.abs(mean - of.mean), `${path}: the mean`).toBeLessThan(SAME_TONE);
      // The fingers point toward -z of the file: the points farthest that way are the fingers' ends, and they are thin.
      const byZ = values.map((v, i) => [hand.points[i * 3 + 2], v]).sort((a, b) => a[0] - b[0]);
      const ends = byZ.slice(0, Math.ceil(rows * THIN_ENDS_SHARE));
      const endsMean = ends.reduce((a, b) => a + b[1], 0) / ends.length;
      expect(endsMean, `${path}: the thinness of the fingers' ends`).toBeGreaterThan(0.5);
      // The hand and the arm as a whole are thick: a value that is 1 all over says nothing.
      expect(mean, `${path}: the thinness of the whole skin`).toBeLessThan(0.5);
      expect(endsMean, path).toBeGreaterThan(2 * mean);
      return values;
    };
    for (const hand of HAND_NAMES) {
      const key = KEY[sideOfHand(hand)];
      read[key] = held(handFile(w.world, hand), thin[key]);
      for (const [tier, path] of Object.entries(handFiles(w.world, hand))) read[`${tier} ${key}`] = held(path, thin.lighter[tier][key]);
    }
    // The other hand is the built one mirrored: the same thinness, point for point.
    const names = Object.keys(read);
    expect(names.length).toBeGreaterThan(HAND_NAMES.length);
    for (const name of names.filter((n) => n.endsWith(KEY[SIDES[0]]))) expect(read[name.replace(KEY[SIDES[0]], KEY[SIDES[1]])], name).toEqual(read[name]);
  });
});

describe('the smaller copies of the sheet of the skin of the built hands', () => {
  it('are named in the table of the hands\' folder for the files of the tier that reads them, as the look finds the sheets of a drawn file; each is the picture its record names, byte for byte, a square smaller than the sheet; and a full file reads the sheet itself', () => {
    const w = new Walk();
    type Files = Record<string, { file: string; bytes: number; sha256: string }>;
    const sheet = (record as unknown as { skinSheet: { material: string; sizePx: number; files: Files; smaller: Record<string, { sizePx: number; files: Files }> } }).skinSheet;
    const tableFile = resolve(ROOT, (record.tools as unknown as { table: { file: string } }).table.file);
    const table = JSON.parse(readFileSync(tableFile, 'utf8')) as Record<string, unknown>;
    const last = (path: string): string => path.slice(path.lastIndexOf('/') + 1);
    const tiers = Object.keys(sheet.smaller);
    expect(tiers.length, 'no tier reads a smaller copy').toBeGreaterThan(0);
    for (const hand of HAND_NAMES) {
      // The full file: the sheet itself, as the test of the sheet holds it.
      const own = sheetsOf(table, sheet.material, last(handFile(w.world, hand)));
      expect([own?.colour, own?.height]).toEqual([sheet.files.colour.file, sheet.files.height.file]);
      const files = handFiles(w.world, hand);
      for (const tier of tiers) {
        expect(Object.keys(files), `no file of the ${hand} hand for the tier ${tier}`).toContain(tier);
        const entry = sheetsOf(table, sheet.material, last(files[tier]));
        expect(entry, `${files[tier]}: the table names no sheet`).not.toBeNull();
        expect(sheet.smaller[tier].sizePx, tier).toBeLessThan(sheet.sizePx);
        expect(Object.keys(sheet.smaller[tier].files).sort()).toEqual(Object.keys(sheet.files).sort());
        for (const kind of ['colour', 'height'] as const) {
          const of = sheet.smaller[tier].files[kind];
          expect(entry?.[kind], `${files[tier]}: ${kind}`).toBe(of.file);
          expect(of.file, `${tier}: the copy has the sheet's own name`).not.toBe(sheet.files[kind].file);
          const bytes = readFileSync(resolve(dirname(tableFile), of.file));
          expect([...bytes.subarray(0, PNG_HEAD.length)]).toEqual(PNG_HEAD);
          expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], of.file).toEqual([sheet.smaller[tier].sizePx, sheet.smaller[tier].sizePx]);
          expect(bytes.length, of.file).toBe(of.bytes);
          expect(bytes.length, `${of.file}: no smaller than the sheet`).toBeLessThan(sheet.files[kind].bytes);
          expect(createHash('sha256').update(bytes).digest('hex'), of.file).toBe(of.sha256);
        }
      }
    }
  });
});
