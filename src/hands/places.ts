// Where a thing of the hands is: where it waits in the world, where it rides on the walker, how it sits in a
// hand and how it lies on a floor. Plain numbers in the frame of world/layout.json (src/walk/contract.ts, The
// frame): +y up, a heading in degrees counter-clockwise seen from above, 0 facing -z. Every size and place is
// read from the config (hands.build) and from world/layout.json; none is written here.
import { MAIN_HAND_SIDE } from '../capture/hand-side.ts';
import type { Pose, Quat, Vec3, World } from '../walk/contract.ts';
import { facing, headingOf, inside, quatOfYaw, quatTimes, topOf, turned, turnedBy, yawOf } from '../walk/geometry.ts';
import type { ToolRow } from '../walk/types.ts';
import { allActs } from '../walk/table.ts';
import { hangRiseM } from './built.ts';
import { buildOf, type HandName } from './numbers.ts';

const HALF = Math.SQRT1_2;
/** The turn that lays a thing's forward (-z) straight down. */
const DOWN: Quat = [-HALF, 0, 0, HALF];
const NO_TURN: Quat = [0, 0, 0, 1];

const plus = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const apart = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** How a thing is drawn and held: a blade on a grip, a light that hangs by its top, or a plain thing of its own size. */
export type ThingKind = 'blade' | 'light' | 'plain';

export function kindOf(world: World, id: string): ThingKind {
  const n = buildOf(world);
  return id === n.bladeThing ? 'blade' : id === n.lightThing ? 'light' : 'plain';
}

/** The area of world/layout.json where a thing waits: the area of the act of the table that takes it for the first time. */
export function areaOf(world: World, tool: ToolRow): string | null {
  return allActs(world.table).find((a) => a.gives === tool.id)?.area ?? null;
}

/**
 * The solid of world/layout.json that names a thing, in the area where the table finds it: the one whose name
 * begins with the thing's name, or else holds it; failing both, the same by the last word of the name (the
 * layout calls the jade idol "Idol").
 */
export function solidOf(world: World, tool: ToolRow) {
  const found = areaOf(world, tool);
  const area = world.sources.layout.areas.find((a) => a.id === found);
  const name = tool.name.toLowerCase();
  const last = name.split(' ').pop() ?? name;
  const solids = area?.solids ?? [];
  const by = (test: (solid: string) => boolean) => solids.find((s) => test(s.name.toLowerCase()));
  const solid = by((s) => s.startsWith(name)) ?? by((s) => s.includes(name)) ?? by((s) => s.startsWith(last)) ?? by((s) => s.includes(last));
  return solid && area ? { solid, area } : null;
}

/** The size of a thing, as a box: across, up, along. A plain thing has the size of its solid in the layout. */
export function sizeOf(world: World, tool: ToolRow): Vec3 {
  const n = buildOf(world);
  const kind = kindOf(world, tool.id);
  if (kind === 'blade') return [n.macheteBladeM[0], n.macheteBladeM[1], n.macheteBladeM[2] + n.macheteGripM[2]];
  if (kind === 'light') return n.lanternBodyM;
  const size = solidOf(world, tool)?.solid.size;
  if (!size || size.length !== 3) throw new Error(`The hands: world/layout.json gives no size for \`${tool.id}\` in area ${areaOf(world, tool)}.`);
  return [size[0], size[1], size[2]];
}

/** Whether the layout draws a plain thing as a cylinder. */
export function isRound(world: World, tool: ToolRow): boolean {
  return kindOf(world, tool.id) === 'plain' && solidOf(world, tool)?.solid.shape === 'cylinder';
}

/**
 * Where a thing waits before it is taken. The blade: stuck into the top of its solid, grip up. The light: hung
 * at a side of its solid, the one hands.build.postHookHeadingDeg looks to where that key holds a number (a heading
 * out of the solid, in degrees: 0 looks to -z, 90 to -x), and where the key is not there or is null the one that
 * looks at the nearest point of the area's path, as before the key, to the last bit; below the top: the place it hangs
 * by, its ring or the eye of its bail, stands hands.build.postHookBelowTopM under the solid's top as it did, and
 * its body hangs under that by the bail's rise (the lead's note n3030 of Dec 5, 2026, point 2: on the post the
 * hook keeps its place and the body hangs lower, as the landing's picture has it). A plain thing is its solid.
 * hands.build.foundAt says which a thing is.
 */
export function foundPose(world: World, tool: ToolRow): Pose {
  const n = buildOf(world);
  const at = solidOf(world, tool);
  if (!at) throw new Error(`The hands: no solid of area ${areaOf(world, tool)} in world/layout.json names \`${tool.name}\`.`);
  const { solid, area } = at;
  const c: Vec3 = [solid.centre[0], solid.centre[1], solid.centre[2]];
  const size = solid.size ?? [0, 0, 0];
  const top = c[1] + size[1] / 2;
  const how = n.foundAt[tool.id];
  if (how === 'top') return { p: [c[0], top - n.bladeInPostM + n.macheteBladeM[2] + n.macheteGripM[2] / 2, c[2]], q: DOWN };
  if (how === 'hook') {
    let near: number[] | null = null;
    for (const point of area.path) if (near === null || Math.hypot(point.p[0] - c[0], point.p[2] - c[2]) < Math.hypot(near[0] - c[0], near[2] - c[2])) near = point.p;
    const side = (n as { postHookHeadingDeg?: unknown }).postHookHeadingDeg;
    if (side !== undefined && side !== null && !(typeof side === 'number' && Number.isFinite(side))) throw new Error('The hands: `hands.build.postHookHeadingDeg` of config/showcase.json is no number of degrees; leave it out, or null, for the side toward the path.');
    const yaw = typeof side === 'number' ? side : near === null ? 0 : headingOf(near[0] - c[0], near[2] - c[2]);
    const [fx, fz] = facing(yaw);
    const out = Math.max(size[0], size[2]) / 2 + n.postHookOutM;
    return { p: [c[0] + fx * out, top - n.postHookBelowTopM - hangRiseM() - n.lanternBodyM[1] / 2, c[2] + fz * out], q: quatOfYaw(yaw) };
  }
  return { p: c, q: solid.turn_y_deg === undefined ? NO_TURN : quatOfYaw(solid.turn_y_deg) };
}

/** The hook a thing hangs on where it waits: a box, its middle, its size across, up and out from its solid, and its turn about y. */
export interface PostHook { centre: Vec3; size: Vec3; turnYDeg: number }

/**
 * The hook on the solid of a thing that waits hung at its side (hands.build.foundAt, `hook`), or null for a
 * thing that waits otherwise. It reaches out from the side of the solid the thing hangs at (foundPose, above),
 * hands.build.postHookM long, and its underside is where the top of the thing hangs: the thing's ring hangs on
 * it. A stand-in: the landing's builder sets the hook's size when the landing is built.
 */
export function postHook(world: World, tool: ToolRow): PostHook | null {
  const n = buildOf(world);
  const at = solidOf(world, tool);
  if (n.foundAt[tool.id] !== 'hook' || !at) return null;
  const size = at.solid.size ?? [0, 0, 0];
  const hung = foundPose(world, tool);
  const turnYDeg = yawOf(hung.q);
  const [fx, fz] = facing(turnYDeg);
  const out = Math.max(size[0], size[2]) / 2 + n.postHookM[2] / 2;
  const under = kindOf(world, tool.id) === 'light' && hangRiseM() > 0 ? hangsAtY(world, tool) : topOfThing(world, tool, hung);       // the hook's bar lies in the bail's eye, a rise over the lantern's top
  return { centre: [at.solid.centre[0] + fx * out, under + n.postHookM[1] / 2, at.solid.centre[2] + fz * out], size: [n.postHookM[0], n.postHookM[1], n.postHookM[2]], turnYDeg };
}

/**
 * The walker's body as the riding places and the arm read it: the feet, the heading of the head on the plan, and
 * how high his eyes are over his feet at this tick (`eyesUpM`). Standing, that is walk.eyeHeightM; ducked or
 * crouched it is less, and the arm's elbow and shoulder come down with it (./rig.ts; the lead's note n2180 of
 * Dec 4, 2026, point 1).
 */
export interface Body { feet: Vec3; yawDeg: number; eyesUpM: number }

export const bodyOf = (walker: { feet: Vec3; head: Pose }): Body => ({ feet: [walker.feet[0], walker.feet[1], walker.feet[2]], yawDeg: yawOf(walker.head.q), eyesUpM: walker.head.p[1] - walker.feet[1] });

/** The side of a hand on the body: +1 to the walker's right, -1 to his left. */
export const sideOf = (hand: HandName): number => ((hand === 'main') === (MAIN_HAND_SIDE === 'right') ? 1 : -1);

/** A place on the body, given as metres to a hand's side, above the feet and behind the middle. */
export function onBody(body: Body, hand: HandName, at: Vec3): Vec3 {
  const [x, z] = turned(sideOf(hand) * at[0], at[2], body.yawDeg);
  return [body.feet[0] + x, body.feet[1] + at[1], body.feet[2] + z];
}

/** Where a thing rides: the mouth of the sheath on the main hand's side for the blade, the hook on the belt on the other side for the light. Null for a thing that rides nowhere. */
export function ridePoint(world: World, tool: ToolRow, body: Body): Vec3 | null {
  if (tool.ridesAt === null) return null;
  const n = buildOf(world);
  const kind = kindOf(world, tool.id);
  if (kind === 'blade') return onBody(body, 'main', n.sheathAtM);
  if (kind === 'light') return onBody(body, 'other', n.beltHookAtM);
  return null;
}

/** The thing as it rides: the blade down in the sheath with its grip above the mouth, the light hung under the hook. */
export function ridePose(world: World, tool: ToolRow, body: Body): Pose | null {
  const at = ridePoint(world, tool, body);
  if (!at) return null;
  const n = buildOf(world);
  const turn = quatOfYaw(body.yawDeg);
  if (kindOf(world, tool.id) === 'blade') return { p: plus(at, [0, n.macheteGripM[2] / 2, 0]), q: quatTimes(turn, DOWN) };
  return { p: plus(at, [0, -n.beltHookM[1] / 2 - n.lanternBodyM[1] / 2, 0]), q: turn };
}

/** The thing in a hand, or between two: the blade along the hand's forward, the light hung under the hand and upright, a plain thing at the hand. */
export function heldPose(world: World, tool: ToolRow, hands: readonly Pose[]): Pose {
  const n = buildOf(world);
  const hand = hands[0];
  const kind = kindOf(world, tool.id);
  if (kind === 'blade') return { p: [...hand.p], q: [...hand.q] };
  if (kind === 'light') return { p: plus(hand.p, [0, -n.handSizeM[1] / 2 - n.lanternBodyM[1] / 2, 0]), q: quatOfYaw(yawOf(hand.q)) };
  if (hands.length < 2) return { p: [...hand.p], q: quatOfYaw(yawOf(hand.q)) };
  const other = hands[1];
  const mid: Vec3 = [(hand.p[0] + other.p[0]) / 2, (hand.p[1] + other.p[1]) / 2, (hand.p[2] + other.p[2]) / 2];
  return { p: mid, q: quatOfYaw(yawOf(hand.q)) };
}

/** The thing lying on a floor whose top is at `floorY`, under the point it was let go at. */
export function lyingPose(world: World, tool: ToolRow, x: number, floorY: number, z: number, yawDeg: number): Pose {
  const size = sizeOf(world, tool);
  return { p: [x, floorY + size[1] / 2, z], q: quatOfYaw(yawDeg) };
}

/** Whether a pose is the one a thing waits at hung on its hook, where it was found. */
function hangsWhereFound(world: World, tool: ToolRow, pose: Pose): boolean {
  if (buildOf(world).foundAt[tool.id] !== 'hook' || !solidOf(world, tool)) return false;
  const found = foundPose(world, tool).p;
  return found[0] === pose.p[0] && found[1] === pose.p[1] && found[2] === pose.p[2];
}

/** How high the place stands that a thing hung on its hook hangs by: hands.build.postHookBelowTopM under the top of its solid, reckoned as it was before the bail was tall, to the last bit. */
function hangsAtY(world: World, tool: ToolRow): number {
  const n = buildOf(world);
  const solid = (solidOf(world, tool) as NonNullable<ReturnType<typeof solidOf>>).solid;
  const top = solid.centre[1] + (solid.size ?? [0, 0, 0])[1] / 2;
  return top - n.postHookBelowTopM - n.lanternBodyM[1] / 2 + n.lanternBodyM[1] / 2;
}

/**
 * The point of a thing that a hand closes on: the grip of the blade, the top of the light, the middle of a plain
 * thing. A light that hangs on its hook where it was found is closed on at the place it hangs by, the bail's rise
 * over its top: the same point of the world as before the bail was tall, since there the body hangs lower by the
 * rise. Everywhere else the walk measures to the light's top as it did, and the drawn hand alone stands higher
 * (./rig.ts, onRing): no tick of a take moves by the bail.
 */
export function gripPoint(world: World, tool: ToolRow, pose: Pose): Vec3 {
  if (kindOf(world, tool.id) !== 'light') return [...pose.p];
  if (hangRiseM() > 0 && hangsWhereFound(world, tool, pose)) return [pose.p[0], hangsAtY(world, tool), pose.p[2]];
  return plus(pose.p, [0, buildOf(world).lanternBodyM[1] / 2, 0]);
}

/** How far a hand is from a thing: to its grip, less half the width of a plain thing, which is wider than a hand. */
export function gapToThing(world: World, tool: ToolRow, pose: Pose, hand: Vec3): number {
  const far = apart(gripPoint(world, tool, pose), hand);
  if (kindOf(world, tool.id) !== 'plain') return far;
  const size = sizeOf(world, tool);
  return Math.max(0, far - Math.max(size[0], size[2]) / 2);
}

/** The highest point of a thing as it stands at a pose. */
export function topOfThing(world: World, tool: ToolRow, pose: Pose): number {
  const n = buildOf(world);
  if (kindOf(world, tool.id) === 'blade') {
    const along = turnedBy([0, 0, -1], pose.q)[1];
    return pose.p[1] + Math.max(n.macheteGripM[2] / 2 * Math.abs(along), n.macheteGripM[1] / 2, along > 0 ? along * (n.macheteGripM[2] / 2 + n.macheteBladeM[2]) : 0);
  }
  return pose.p[1] + sizeOf(world, tool)[1] / 2;
}

/**
 * The surface of the water that stands at a place of the floor plan: the highest top of the ground's waters the
 * place lies in, seen from above (the top of a water's shape is its surface, src/walk/contract.ts); null where
 * no water stands.
 */
export function waterOver(world: World, x: number, z: number): number | null {
  let surface: number | null = null;
  for (const water of world.ground.waters) {
    if (!inside(water.shape, x, z)) continue;
    const top = topOf(water.shape);
    if (surface === null || top > surface) surface = top;
  }
  return surface;
}

/**
 * What a line that floats above a lying thing stands over: the thing's highest point, or, where the thing lies
 * under water, the water's surface. The water of the crossing and of the flooded hall is not seen through, and
 * the engine hides a letter behind what stands more than an arm before it: words left under the surface with
 * their thing would show to nobody, and the thing they name could not be found (kit/02-SUBJECT.md: a tool
 * dropped in the crossing is within reach; kit/03-METHOD.md: every message appears where `messages` says).
 */
export function topOverThing(world: World, tool: ToolRow, pose: Pose): number {
  const top = topOfThing(world, tool, pose);
  const surface = waterOver(world, pose.p[0], pose.p[2]);
  return surface !== null && surface > top ? surface : top;
}

/** The two ends of the blade in a hand: where it leaves the grip, and its tip. */
export function bladeEnds(world: World, pose: Pose): { from: Vec3; tip: Vec3 } {
  const n = buildOf(world);
  const f = turnedBy([0, 0, -1], pose.q);
  const a = n.macheteGripM[2] / 2;
  const b = a + n.macheteBladeM[2];
  return { from: [pose.p[0] + f[0] * a, pose.p[1] + f[1] * a, pose.p[2] + f[2] * a], tip: [pose.p[0] + f[0] * b, pose.p[1] + f[1] * b, pose.p[2] + f[2] * b] };
}
