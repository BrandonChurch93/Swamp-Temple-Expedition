// The hands where the device has them at a drawn frame (the lead's brief of Dec 14, 2026, thing 2: "In a session
// the hands, and what they hold, are to be drawn where the device says they are at each drawn frame, not only at
// each tick. The walk's own state still moves by ticks alone and stays the same for the same inputs").
// A session draws more frames than the walk makes ticks, and between two ticks the hands of the state stand where
// the last tick read them. trackedSlot makes, from the slot of a state and the poses the device gives at a frame,
// the slot that is drawn at that frame, and the drawing draws it as it draws any slot (./draw.ts):
//   - a hand the device tracks is where the device has it now: its pose of the rig's frame laid into the world by
//     the walk's own sum (src/walk/state.ts, inWorld: turned by the rig's heading about the rig's point), and lower
//     by what the walk names under a low roof (walker.sunkM), as the walk lays it at a tick;
//   - a hand the device does not track stays where the state has it;
//   - a thing the table has in a hand is in that hand (./places.ts, heldPose), the blade's two ends and the
//     light's middle with it;
//   - everything else is the state's own: which hand holds what and whether it is closed, where a thing rides,
//     waits or lies, the body, the blade's speed and whether it swings, whether the light is held up, the messages.
//     Those are measures of the walk, made at a tick, and no frame makes them anew.
// With the poses of the tick itself the slot it gives draws the same list as the state's own, number for number
// (tests/core/headset-hands.test.ts). Pure: the slot it is given is not changed, the state is never written, and the same
// arguments give the same slot. No key of the config is added for it.
import type { Pose, Vec3, World } from '../walk/contract.ts';
import { quatOfYaw, quatTimes, turned } from '../walk/geometry.ts';
import { HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { bladeEnds, heldPose, kindOf } from './places.ts';
import { handsHolding, withProps, type HandsSlot } from './slot.ts';

/** Where the device has each hand it tracks at a frame, in the rig's frame, as an input of a tick has it. A hand left out is not tracked. */
export type TrackedHands = Partial<Record<HandName, Pose>>;

/** What carries the hands of a frame: the rig of the state, and how far the walk lays the walker lower under a low roof (nothing where it is left out). */
export interface Carries {
  rig: { p: Vec3; yawDeg: number };
  sunkM?: number;
}

const copy = (pose: Pose | null): Pose | null => (pose ? { p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] } : null);

/** A hand's pose of the rig's frame, in the world's, as the walk lays it at a tick: on the rig, and lower by what the walk names under a low roof. */
export function handInWorld(pose: Pose, by: Carries): Pose {
  const [x, z] = turned(pose.p[0], pose.p[2], by.rig.yawDeg);
  const at: Pose = { p: [by.rig.p[0] + x, by.rig.p[1] + pose.p[1], by.rig.p[2] + z], q: quatTimes(quatOfYaw(by.rig.yawDeg), pose.q) };
  const sunkM = by.sunkM ?? 0;
  return sunkM > 0 ? { p: [at.p[0], at.p[1] - sunkM, at.p[2]], q: at.q } : at;
}

/** True where a pose is three numbers and four, each one finite. */
const whole = (pose: Pose | undefined): pose is Pose => pose !== undefined && pose !== null && pose.p.length === 3 && pose.q.length === 4 && [...pose.p, ...pose.q].every((v) => typeof v === 'number' && Number.isFinite(v));

/** The slot that is drawn at a frame: each hand the device tracks where the device has it, and what it holds with it. */
export function trackedSlot(world: World, slot: HandsSlot, tracked: TrackedHands, by: Carries): HandsSlot {
  const n = buildOf(world);
  const hands = Object.fromEntries(HAND_NAMES.map((h) => {
    const given = tracked[h];
    return [h, { ...slot.hands[h], pose: whole(given) ? handInWorld(given, by) : (copy(slot.hands[h].pose) as Pose) }];
  })) as HandsSlot['hands'];
  const things: HandsSlot['things'] = {};
  for (const [id, thing] of Object.entries(slot.things)) things[id] = { ...thing, pose: copy(thing.pose) };
  for (const tool of world.table.tools) {
    const thing = slot.things[tool.id];
    if (!thing || thing.place !== 'hand' || !thing.pose) continue;
    const held = handsHolding(slot, tool.id);
    if (held.length > 0) things[tool.id] = { ...thing, pose: heldPose(world, tool, held.map((h) => hands[h].pose)) };
  }
  let blade = slot.blade;
  const bladePose = things[n.bladeThing]?.pose;
  if (blade && bladePose && kindOf(world, n.bladeThing) === 'blade') {
    const edge = bladeEnds(world, bladePose);
    blade = { ...blade, from: edge.from, tip: edge.tip };
  }
  let light = slot.light;
  const lightPose = things[n.lightThing]?.pose;
  if (light && lightPose) light = { ...light, at: [lightPose.p[0], lightPose.p[1], lightPose.p[2]] };
  return withProps(world, slot, { ...slot, hands, things, blade, light });
}
