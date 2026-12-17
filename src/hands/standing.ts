// The hands on a walker who stands at a place in plan (the manager's answer of Dec 3, 2026, 11:00 PM MT, as the
// lead's note n2145 and the engine's mail of 11:31 PM MT hand it on: in a still whose camera stands off the
// performer's path the hands and tools are drawn as on "a walker standing at the camera's place in plan, at that
// still's tick"; kit/07-QUALITY-BAR.md, line 78: "a tool that is not held rides where `hands` says").
// standingSlot makes, from the slot of a state, the slot of such a walker, and the drawing draws it as it draws
// any slot (./draw.ts): his feet on the floor at x, z, his body turned to `yawDeg`, his head at walk.eyeHeightM
// over the floor and looking straight ahead, each hand at rest as the walk rests it (src/capture/hand-rest.ts, handAtRest). What
// the table has in a hand is in that hand; what rides, rides on him (./places.ts, ridePose); the sheath's mouth
// and the belt's hook are on him. A thing that waits where it is found, or lies where it was let go, is not on
// the walker and stays where it is in the world; so do the words of the messages. The blade's swing and the
// light held up are measures of the walk and not of a drawing: the standing slot carries none. Pure: the slot it
// is given is not changed, and the same arguments give the same slot. No key of the config is added for it.
import type { Pose } from '../walk/contract.ts';
import type { World } from '../walk/contract.ts';
import { quatOfYaw } from '../walk/geometry.ts';
import { floorAt } from '../walk/state.ts';
import { handAtRest } from '../capture/hand-rest.ts';
import type { Standing } from './light.ts';
import { HAND_NAMES } from './numbers.ts';
import { heldPose, ridePoint, ridePose, type Body } from './places.ts';
import { handsHolding, withProps, type HandsSlot } from './slot.ts';

const copy = (pose: Pose | null): Pose | null => (pose ? { p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] } : null);

/** The slot of a walker who stands at a place in plan, with the table as the given slot has it. Null where no floor lies under the place. */
export function standingSlot(world: World, slot: HandsSlot, standing: Standing): HandsSlot | null {
  const floor = floorAt(world.ground, standing.x, standing.z);
  if (floor === null) return null;
  const yawDeg = standing.yawDeg ?? 0;
  const body: Body = { feet: [standing.x, floor, standing.z], yawDeg, eyesUpM: world.sources.config.walk.eyeHeightM };
  const head: Pose = { p: [standing.x, floor + world.sources.config.walk.eyeHeightM, standing.z], q: quatOfYaw(yawDeg) };
  const engine = world.sources.config.engine;
  const hands = Object.fromEntries(HAND_NAMES.map((h) => [h, { ...slot.hands[h], pose: handAtRest(h, head, engine) }])) as HandsSlot['hands'];
  const things: HandsSlot['things'] = {};
  const rides: HandsSlot['rides'] = {};
  for (const tool of world.table.tools) {
    const thing = slot.things[tool.id];
    if (!thing) continue;
    const ride = ridePoint(world, tool, body);
    if (ride) rides[tool.id] = ride;
    const held = handsHolding(slot, tool.id);
    const pose = thing.place === 'hand' && held.length > 0 ? heldPose(world, tool, held.map((h) => hands[h].pose)) : thing.place === 'rides' ? ridePose(world, tool, body) : copy(thing.pose);
    things[tool.id] = { ...thing, pose };
  }
  return withProps(world, slot, { hands, things, body, rides, blade: null, light: null, messages: slot.messages, far: slot.far, ...(slot.stones === undefined ? {} : { stones: slot.stones }) });
}
