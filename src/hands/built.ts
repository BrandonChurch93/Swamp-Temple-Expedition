// The built things the hands hold (the lead's word of Dec 3, 2026, 2:50 PM MT): the machete, its sheath, the
// lantern and the two hooks it hangs on, each a file built by script (./model.json names the script and its commit) and drawn as a model. The
// files are the config's (hands.build.toolModels); what this code reads of each file stands in ./things.json,
// written by the hand-in from the file's own bytes: its box in its own frame. Where a thing is comes from the
// state alone, as it did for the stand-ins: the boxes of hands.build stay what the walk measures with, and a
// file is laid on the place of its box.
//   The machete: its file's origin is the middle of the grip, its length runs along -z, its edge toward -y: at
//   the thing's pose as it is. Let go on a floor it lies on its flat, turned a quarter about its length, on the
//   floor its box lies on.
//   The sheath: the same axes, its origin at its mouth: at the place where the blade rides, pointing down, turned
//   with the body, so that the blade that rides stands in it.
//   The lantern: its file's origin is its top, the cap: half the height of its box above the thing's place. Its wire
//   bail stands over that, and the place it hangs by is the bail's eye, a rise over the cap (hangRiseM).
//   The two hooks (the lead's note n2510 of Dec 4, 2026, 2:59 PM MT, point 1): each file's origin is the middle of
//   the box the walk measures its hook with (hands.build.beltHookM, postHookM), so each is laid at the place and the
//   turn its grey box had. The post's hook runs out along its -z, away from the post, as high as the hole of the
//   lantern's ring: the ring hangs on its bar.
//   A plain thing with a file (the stone disc): its file's origin is its middle, its carved face toward its +y.
import type { BuiltModel, Pose, Quat, Vec3 } from '../core/draw.ts';
import type { World } from '../walk/contract.ts';
import { quatOfYaw, quatTimes, turnedBy } from '../walk/geometry.ts';
import { allActs } from '../walk/table.ts';
import type { ToolPlace } from '../walk/types.ts';
import { PUBLIC_DIR } from '../core/public-dir.ts';
import { HANDS, buildOf } from './numbers.ts';
import things from './things.json';

/** A built thing of the hands: a key of hands.build.toolModels and of ./things.json. A plain thing of hands.items that has a file is one too, under its own id. */
export type BuiltThing = 'blade' | 'sheath' | 'light' | 'beltHook' | 'postHook' | (string & {});

interface ThingRecord { nodes: string[]; materials: string[]; boxM: { min: number[]; max: number[] }; ring?: { wireM: number; outerM: number; innerM: number; riseM?: number } }
const THINGS = things.things as Record<string, ThingRecord>;
const recordOf = (thing: BuiltThing): ThingRecord => {
  if (!Object.hasOwn(THINGS, thing)) throw new Error(`./things.json holds no built thing \`${thing}\`: the hand-in writes a row for each file it lays down`);
  return THINGS[thing];
};

const HALF = Math.SQRT1_2;
/** The turn that lays a thing's forward (-z) straight down. */
const DOWN: Quat = [-HALF, 0, 0, HALF];
/** A quarter turn about a thing's own length (z): the blade from its edge onto its flat. */
const ON_ITS_FLAT: Quat = [0, 0, HALF, HALF];

/** The file of a built thing, as a path from the root of the repo: the folder the site is served from and the path hands.build.toolModels gives under it. */
export function thingFile(world: World, thing: BuiltThing): string {
  const models = buildOf(world).toolModels;
  if (!Object.hasOwn(models, thing)) throw new Error(`hands.build.toolModels of config/showcase.json names no file for \`${thing}\``);
  return `${PUBLIC_DIR}/${models[thing]}`;
}

/** Whether a plain thing of the hands (the stone disc, the idol) has a built file: its id is a key of hands.build.toolModels. */
export const hasFile = (world: World, id: string): boolean => Object.hasOwn(buildOf(world).toolModels, id);

/** The box of a built thing's file in the file's own frame: its least and its greatest [x, y, z]. */
export function thingBox(thing: BuiltThing): { min: Vec3; max: Vec3 } {
  const box = recordOf(thing).boxM;
  return { min: [box.min[0], box.min[1], box.min[2]], max: [box.max[0], box.max[1], box.max[2]] };
}

/**
 * The ring of wire a built thing hangs by, as the bake made it and the hand-in wrote it (./things.json): how thick its wire is, and how wide the ring is outside and inside. It stands in the plane of the file's x and y, its top the top of the file's box.
 * `riseM`: where the ring is the eye of a tall wire bail, how far the bail lifts it over where the ring alone stood, on the cap; nothing where the file has no such bail.
 */
export function thingRing(thing: BuiltThing): { wireM: number; outerM: number; innerM: number; riseM: number } {
  const ring = recordOf(thing).ring;
  if (!ring) throw new Error(`./things.json holds no ring of wire for the thing ${thing}`);
  return { wireM: ring.wireM, outerM: ring.outerM, innerM: ring.innerM, riseM: ring.riseM ?? 0 };
}

/**
 * How far the place the lantern hangs by stands over its top, where the ring alone had it: the rise of its wire bail (the lead's note n3030 of
 * Dec 5, 2026, point 2). The lantern's body keeps its place in the hand and at the belt, so the hand and the belt's hook stand higher by this;
 * on the post the hook keeps its place and the body hangs lower by it, as the landing's picture has it.
 */
export const hangRiseM = (): number => thingRing('light').riseM;

/** The names of the materials a built thing's file wears, as the hand-in read them from the file. */
export const thingMaterials = (thing: BuiltThing): string[] => [...recordOf(thing).materials];

const model = (world: World, thing: BuiltThing, part: string, pose: Pose): BuiltModel => ({ is: 'model', part, unit: HANDS, standIn: false, file: thingFile(world, thing), pose });

/**
 * The blade as it leans where it waits in the post's top (hands.build.bladeFoundLeanDeg, other than 0): its file turned about the point where
 * the blade meets the post's top, in the upright plane across the level line from the camera of the picture of the area it is found in
 * (world/layout.json, the area's first camera) to that point. Above 0 the grip leans to that picture's right; it leans neither toward the
 * camera nor away. The drawing's alone: the state's pose, the point a hand closes on and the take stay where they are.
 */
function leaned(world: World, pose: Pose, deg: number): Pose {
  const n = buildOf(world);
  const along = turnedBy([0, 0, -1], pose.q);
  const reach = n.macheteGripM[2] / 2 + n.macheteBladeM[2] - n.bladeInPostM;
  const top: Vec3 = [pose.p[0] + along[0] * reach, pose.p[1] + along[1] * reach, pose.p[2] + along[2] * reach];
  const found = allActs(world.table).find((act) => act.gives === n.bladeThing)?.area;
  const camera = world.sources.layout.areas.find((area) => area.id === found)?.cameras?.[0]?.p;
  const far = camera ? Math.hypot(top[0] - camera[0], top[2] - camera[2]) : 0;
  if (!camera || far < 1e-9) throw new Error(`The hands: \`hands.build.bladeFoundLeanDeg\` of config/showcase.json is ${deg}, and world/layout.json gives area ${found} no camera of a picture beside the blade's post to lean it across.`);
  const half = (deg * Math.PI) / 360;
  const turn: Quat = [((top[0] - camera[0]) / far) * Math.sin(half), 0, ((top[2] - camera[2]) / far) * Math.sin(half), Math.cos(half)];
  const from = turnedBy([pose.p[0] - top[0], pose.p[1] - top[1], pose.p[2] - top[2]], turn);
  return { p: [top[0] + from[0], top[1] + from[1], top[2] + from[2]], q: quatTimes(turn, [pose.q[0], pose.q[1], pose.q[2], pose.q[3]]) };
}

/** Where the blade's file stands for a thing at a pose: the pose itself; where it waits in the post, leaned as the config says (0: the pose itself); let go on a floor, on its flat, its underside on the floor its box lies on. */
export function bladePose(world: World, pose: Pose, place: ToolPlace): Pose {
  if (place === 'found' && buildOf(world).bladeFoundLeanDeg !== 0) return leaned(world, pose, buildOf(world).bladeFoundLeanDeg);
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

/** Where the belt's hook is drawn: its file's origin, the middle of its box, over the place where the light rides by the rise of the lantern's bail, turned with the body: the bail's eye hangs in it and the lantern's body keeps its place. */
export const beltHookPose = (ride: Vec3, yawDeg: number): Pose => ({ p: [ride[0], ride[1] + hangRiseM(), ride[2]], q: quatOfYaw(yawDeg) });

/** The hook on the belt as a thing to draw. */
export const beltHookModel = (world: World, part: string, ride: Vec3, yawDeg: number): BuiltModel => model(world, 'beltHook', part, beltHookPose(ride, yawDeg));

/** The hook on the mooring post as a thing to draw: its file's origin, the middle of its box, at the middle the place gives the hook, turned as the thing that hangs on it. */
export const postHookModel = (world: World, part: string, centre: Vec3, turnYDeg: number): BuiltModel => model(world, 'postHook', part, { p: [centre[0], centre[1], centre[2]], q: quatOfYaw(turnYDeg) });

/** A plain thing that has a file, as a thing to draw: its file's origin is the middle of its box in the layout, its up the thing's own, so it stands at the thing's pose as it is. */
export const plainModel = (world: World, id: string, part: string, pose: Pose): BuiltModel => model(world, id, part, { p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] });
