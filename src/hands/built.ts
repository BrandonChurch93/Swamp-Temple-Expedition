// The built things the hands hold (the lead's word of Dec 3, 2026, 2:50 PM MT): the machete, its sheath and the
// lantern, each a file built by script (./model.json names the script and its commit) and drawn as a model. The
// files are the config's (hands.build.toolModels); what this code reads of each file stands in ./things.json,
// written by the hand-in from the file's own bytes: its box in its own frame. Where a thing is comes from the
// state alone, as it did for the stand-ins: the boxes of hands.build stay what the walk measures with, and a
// file is laid on the place of its box.
//   The machete: its file's origin is the middle of the grip, its length runs along -z, its edge toward -y: at
//   the thing's pose as it is. Let go on a floor it lies on its flat, turned a quarter about its length, on the
//   floor its box lies on.
//   The sheath: the same axes, its origin at its mouth: at the place where the blade rides, pointing down, turned
//   with the body, so that the blade that rides stands in it.
//   The lantern: its file's origin is its top, where it hangs: half the height of its box above the thing's place.
import type { BuiltModel, Pose, Quat, Vec3 } from '../core/draw.ts';
import type { World } from '../walk/contract.ts';
import { quatOfYaw, quatTimes, turnedBy } from '../walk/geometry.ts';
import type { ToolPlace } from '../walk/types.ts';
import { PUBLIC_DIR } from '../core/public-dir.ts';
import { HANDS, buildOf } from './numbers.ts';
import things from './things.json';

/** A built thing of the hands: a key of hands.build.toolModels and of ./things.json. */
export type BuiltThing = 'blade' | 'sheath' | 'light';

interface ThingRecord { nodes: string[]; materials: string[]; boxM: { min: number[]; max: number[] }; ring?: { wireM: number; outerM: number; innerM: number } }
const THINGS = things.things as Record<BuiltThing, ThingRecord>;

const HALF = Math.SQRT1_2;
/** The turn that lays a thing's forward (-z) straight down. */
const DOWN: Quat = [-HALF, 0, 0, HALF];
/** A quarter turn about a thing's own length (z): the blade from its edge onto its flat. */
const ON_ITS_FLAT: Quat = [0, 0, HALF, HALF];

/** The file of a built thing, as a path from the root of the repo: the folder the site is served from and the path hands.build.toolModels gives under it. */
export function thingFile(world: World, thing: BuiltThing): string {
  return `${PUBLIC_DIR}/${buildOf(world).toolModels[thing]}`;
}

/** The box of a built thing's file in the file's own frame: its least and its greatest [x, y, z]. */
export function thingBox(thing: BuiltThing): { min: Vec3; max: Vec3 } {
  const box = THINGS[thing].boxM;
  return { min: [box.min[0], box.min[1], box.min[2]], max: [box.max[0], box.max[1], box.max[2]] };
}

/** The ring of wire a built thing hangs by, as the bake made it and the hand-in wrote it (./things.json): how thick its wire is, and how wide the ring is outside and inside. It stands in the plane of the file's x and y, its top the top of the file's box. */
export function thingRing(thing: BuiltThing): { wireM: number; outerM: number; innerM: number } {
  const ring = THINGS[thing].ring;
  if (!ring) throw new Error(`./things.json holds no ring of wire for the thing ${thing}`);
  return { wireM: ring.wireM, outerM: ring.outerM, innerM: ring.innerM };
}

/** The names of the materials a built thing's file wears, as the hand-in read them from the file. */
export const thingMaterials = (thing: BuiltThing): string[] => [...THINGS[thing].materials];

const model = (world: World, thing: BuiltThing, part: string, pose: Pose): BuiltModel => ({ is: 'model', part, unit: HANDS, standIn: false, file: thingFile(world, thing), pose });

/** Where the blade's file stands for a thing at a pose: the pose itself; let go on a floor, on its flat, its underside on the floor its box lies on. */
export function bladePose(world: World, pose: Pose, place: ToolPlace): Pose {
  if (place !== 'down') return { p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] };
  const box = thingBox('blade');
  // On its flat the file's x stands up or down: its underside is as far under its origin as the lower of its two sides in x then lies.
  const under = -Math.min(turnedBy([box.min[0], 0, 0], ON_ITS_FLAT)[1], turnedBy([box.max[0], 0, 0], ON_ITS_FLAT)[1]);
  const floor = pose.p[1] - buildOf(world).macheteBladeM[1] / 2;
  return { p: [pose.p[0], floor + under, pose.p[2]], q: quatTimes([pose.q[0], pose.q[1], pose.q[2], pose.q[3]], ON_ITS_FLAT) };
}

/** The machete as a thing to draw. */
export const bladeModel = (world: World, part: string, pose: Pose, place: ToolPlace): BuiltModel => model(world, 'blade', part, bladePose(world, pose, place));

/** Where the sheath's file stands: its mouth at the place where the blade rides, pointing down, turned with the body. */
export const sheathPose = (mouth: Vec3, yawDeg: number): Pose => ({ p: [mouth[0], mouth[1], mouth[2]], q: quatTimes(quatOfYaw(yawDeg), DOWN) });

/** The sheath as a thing to draw. */
export const sheathModel = (world: World, part: string, mouth: Vec3, yawDeg: number): BuiltModel => model(world, 'sheath', part, sheathPose(mouth, yawDeg));

/** Where the lantern's file stands for a thing at a pose: its top, where it hangs, half the height of its box above the thing's place. */
export function lightPose(world: World, pose: Pose): Pose {
  return { p: [pose.p[0], pose.p[1] + buildOf(world).lanternBodyM[1] / 2, pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] };
}

/** The lantern as a thing to draw: its body and its flame, one file. */
export const lightModel = (world: World, part: string, pose: Pose): BuiltModel => model(world, 'light', part, lightPose(world, pose));
