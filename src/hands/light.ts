// Where the carried light is (the lead's note n2140 of Dec 3, 2026, 10:58 PM MT; kit/04-LOOK.md, line 62: "The
// carried light is placed for each still at that still's own camera: where it rides on a walker standing at the
// camera's place in plan"). The light is the lantern's flame: the one shape of the lantern's file that wears
// the flame's material, whose middle the hand-in read out of the file's own bytes (./things.json,
// things.light.flame). Two askers, one sum:
//   - from the state (lightOf): the flame of the lantern where the state has it, in the hand, on the hook of the
//     belt, on the hook of the post where it waits, or lying where it was let go. The kit lets the light stay
//     with the lantern in each: kit/04-LOOK.md, line 48 ("carried in the hand or riding on the belt hook, and it
//     lights from where it is"), kit/02-SUBJECT.md, line 95 ("Hooks onto the belt with one motion and keeps
//     lighting from there") and line 145 ("lit, hanging on the iron hook of the same mooring post"). No line of
//     the kit puts the flame out when the lantern is set down or let go, so it stays lit there too. Where the
//     state has no place for the lantern (out of reach, or used up) there is no light: null.
//   - on a walker who stands at a place in plan (lightOn): the lantern in the hand the config gives it
//     (hands.items.<the light>.hand), that hand at rest as the walk rests it (src/capture/hand-rest.ts,
//     handAtRest), the head at walk.eyeHeightM over the floor there, looking straight ahead along `yawDeg`.
// Pure, both: the same arguments give the same place, and nothing of the state is changed. How bright the light
// is, its colour and its reach are the look's.
import type { Pose, Vec3, World } from '../walk/contract.ts';
import { quatOfYaw, turnedBy } from '../walk/geometry.ts';
import { floorAt } from '../walk/state.ts';
import type { ToolRow } from '../walk/types.ts';
import { handAtRest } from '../capture/hand-rest.ts';
import { lightPose } from './built.ts';
import { HAND_NAMES, type HandName } from './numbers.ts';
import { heldPose, kindOf } from './places.ts';
import type { HandsSlot } from './slot.ts';
import things from './things.json';

/** A place in plan where a walker stands, and the heading he faces (as `yawOf` of src/walk/geometry.ts gives it; straight along -z where it is left out). */
export interface Standing { x: number; z: number; yawDeg?: number }

/** The middle of the flame in the lantern's file, in the file's own frame (the lantern's top at the origin, +y up), as the hand-in read it. */
export function flameInFile(): Vec3 {
  const flame = (things.things.light as { flame?: { middleM: number[] } }).flame;
  if (!flame || flame.middleM.length !== 3 || !flame.middleM.every((v) => Number.isFinite(v))) throw new Error('src/hands/things.json holds no things.light.flame.middleM: the hand-in script writes it from the lantern\'s file, and the carried light has no place without it.');
  return [flame.middleM[0], flame.middleM[1], flame.middleM[2]];
}

/** The thing of the table that is the light, or null where the table has none. */
export const lightTool = (world: World): ToolRow | null => world.table.tools.find((t) => kindOf(world, t.id) === 'light') ?? null;

/** Where the flame is for a lantern whose thing stands at a pose: the file stands as it is drawn (./built.ts, lightPose), and the flame is carried with it. */
export function flameAt(world: World, pose: Pose): Vec3 {
  const file = lightPose(world, pose);
  const off = turnedBy(flameInFile(), file.q);
  return [file.p[0] + off[0], file.p[1] + off[1], file.p[2] + off[2]];
}

/** Where the lantern's flame is in the world at this state; null where the state has no place for the lantern. */
export function lightOf(world: World, slot: HandsSlot): Vec3 | null {
  const tool = lightTool(world);
  const pose = tool ? slot.things[tool.id]?.pose ?? null : null;
  return pose ? flameAt(world, pose) : null;
}

/** The hand that carries the light: the one the config gives it. */
export function lightHand(world: World, tool: ToolRow): HandName {
  const given = (world.sources.config.hands.items[tool.id] as { hand?: string }).hand;
  const hand = HAND_NAMES.find((h) => h === given);
  if (!hand) throw new Error(`The config gives the ${tool.id} no hand (hands.items.${tool.id}.hand): the carried light has no hand to ride in.`);
  return hand;
}

/**
 * Where the flame rides on a walker who stands at a place in plan, on the floor there: the lantern hung under
 * the hand that carries it, that hand at rest. Null where no floor lies under the place, or the table has no light.
 */
export function lightOn(world: World, standing: Standing): Vec3 | null {
  const tool = lightTool(world);
  const floor = floorAt(world.ground, standing.x, standing.z);
  if (!tool || floor === null) return null;
  const head: Pose = { p: [standing.x, floor + world.sources.config.walk.eyeHeightM, standing.z], q: quatOfYaw(standing.yawDeg ?? 0) };
  const hand = handAtRest(lightHand(world, tool), head, world.sources.config.engine);
  return flameAt(world, heldPose(world, tool, [hand]));
}
