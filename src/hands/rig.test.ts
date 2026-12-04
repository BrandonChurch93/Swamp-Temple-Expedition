// The rig of the walker's hands (./rig.ts): the built file of each hand is the one its record names, every bone
// the rig sets is a bone of that file's skin, the bones go from their open turn to their shut one with the grip
// of the thing a hand holds, and the skin lies on the hold: its grip on the point a hand closes on, the blade
// leaving the fist on the thumb's side. Each test here fails on a broken copy of what it guards.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, type BuiltModel, type Quat } from '../core/draw.ts';
import type { Pose, Vec3 } from '../walk/contract.ts';
import { turnedBy } from '../walk/geometry.ts';
import type { ToolRow } from '../walk/types.ts';
import type { WalkSources } from '../walk/sources.ts';
import { drawing, partOf } from './draw.ts';
import { HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { gripPoint, kindOf } from './places.ts';
import { between, bonesOf, curlOf, gripTurn, handFile, handModel, sideOfHand, skinPose } from './rig.ts';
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

  it('turn every bone from its open turn to its shut one by the share a hand is shut, by the shortest way, each a whole turn', () => {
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
    }
    const [a, b]: Quat[] = [[0, 0, 0, 1], [0, 0, 0, -1]];
    expect(Math.abs(dot(between(a, b, 1 / 2), a))).toBeCloseTo(1, 12);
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
    // Every bone but the forearm's is set by how far the hand is shut alone; the forearm's is turned to the elbow (./arm.test.ts).
    for (const hand of HAND_NAMES) {
      const forearm = skin.hands[sideOfHand(hand)].arm.bones.at(-1) as string;
      const { [forearm]: aimed, ...shut } = handModel(w.world, w.hands, hand, partOf(hand)).bones as Record<string, unknown>;
      const { [forearm]: _rest, ...byCurl } = bonesOf(sideOfHand(hand), curlOf(w.world, w.hands, hand)) as Record<string, unknown>;
      expect(aimed).toBeDefined();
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
      const of = (skin.hands as Record<string, { grip: { centre: number[]; axis: number[] } }>)[side].grip;
      const pose = skinPose(w.world, w.hands, hand);
      // The grip of the file lies on the point of the thing a hand closes on.
      const centre = turnedBy(of.centre as Vec3, pose.q);
      const on = gripPoint(w.world, held, w.hands.things[held.id].pose as Pose);
      for (const i of [0, 1, 2]) expect(pose.p[i] + centre[i], `${hand} ${i}`).toBeCloseTo(on[i], 9);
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
