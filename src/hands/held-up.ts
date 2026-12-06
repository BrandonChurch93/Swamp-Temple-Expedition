// The hands held up into the walker's own view (the engine's line of Dec 6, 2026, 8:41 AM MT: in the still of
// `views["hands.test"]` no hand and no lantern stands in the frame, because a hand that no input moves rests
// where a reach starts, far under the eye line; the row's own words ask for "both hands with the machete and the
// lantern held up"). heldUpSlot makes, from the slot of a state, the slot of the same walker with his two hands
// held up before him, and the drawing draws it as it draws any slot (./draw.ts). His feet, his body's heading and
// the height of his eyes stay the state's; his head is taken as looking straight ahead along his body.
//
// Where the hands are, every number from the config's own keys and none of this file's:
// - Each hand on its own side (engine.desktopHandSideM), half as far under the eyes as a reach starts
//   (engine.desktopHandDownM), and held out as far as a hand is reached (engine.desktopHandFarM): by the engine's
//   own sum of a reach (src/capture/hand-rest.ts, handHeld). The two keys of the hand that nothing holds are the
//   engine's alone and are not read here (tests/core/hand-rest.test.ts holds that no other folder names them).
// - The hand with the light is lifted by the lantern's own hang under a hand (./places.ts, heldPose), so that the
//   lantern's middle, not the fist over it, lies that far under the eyes: the flame stands in the view.
// - The hand with the blade is tilted up until the blade's tip stands at the height of his eyes (./places.ts,
//   bladeEnds), so that the blade rises into the view and does not point away from it.
// What the table has in a hand is in that hand; what rides, rides where the state has it; a thing that waits or
// lies stays where it is in the world, and so do the words. The blade's swing and the light held up are measures
// of the walk and not of a drawing: this slot carries none, as the standing slot carries none (./standing.ts).
// Pure: the slot it is given is not changed, and the same arguments give the same slot. No key of the config is
// added for it. Which still or view draws it is the engine's and the lead's to say; the state is never moved by it.
import type { Pose, World } from '../walk/contract.ts';
import { quatOfYaw } from '../walk/geometry.ts';
import { handHeld, lookOf, turnOf, type HandRestKeys } from '../capture/hand-rest.ts';
import { HAND_NAMES } from './numbers.ts';
import { bladeEnds, heldPose, kindOf } from './places.ts';
import { handsHolding, type HandsSlot } from './slot.ts';

/** The keys of `engine` that the held-up hands are placed by, as paths from the top of the config (./config-paths.ts names the same). */
export const HELD_UP_PATHS = ['engine.desktopHandSideM', 'engine.desktopHandDownM', 'engine.desktopHandFarM'] as const;

const copy = (pose: Pose | null): Pose | null => (pose ? { p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] } : null);

/** The numbers of those keys as the engine's sum of a reach takes them, the hand half as far under the eyes, and how far out it is held; a key the config lacks is named in words. */
function keysOf(world: World): { reach: HandRestKeys; outM: number } {
  const engine = world.sources.config.engine as unknown as Record<string, unknown>;
  const read = (path: (typeof HELD_UP_PATHS)[number]): number => {
    const v = engine?.[path.slice(path.indexOf('.') + 1)];
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`The config has no number \`${path}\`: the hands held up into the walker's view have no place without it.`);
    return v;
  };
  const [side, down, far] = HELD_UP_PATHS.map(read);
  return { reach: { desktopHandSideM: side, desktopHandDownM: down / 2, desktopHandNearM: far }, outM: far };
}

/** The slot of the same walker with both hands held up into his own view, the table as the given slot has it. */
export function heldUpSlot(world: World, slot: HandsSlot): HandsSlot {
  const keys = keysOf(world);
  const body = { feet: [slot.body.feet[0], slot.body.feet[1], slot.body.feet[2]] as [number, number, number], yawDeg: slot.body.yawDeg, eyesUpM: slot.body.eyesUpM };
  const head: Pose = { p: [body.feet[0], body.feet[1] + body.eyesUpM, body.feet[2]], q: quatOfYaw(body.yawDeg) };
  const look = lookOf(head.q);
  const hands = Object.fromEntries(HAND_NAMES.map((h) => [h, { ...slot.hands[h], pose: handHeld(h, head.p, look.yawDeg, keys.reach, { yawDeg: 0, pitchDeg: look.pitchDeg, reachM: keys.outM }) }])) as HandsSlot['hands'];
  for (const tool of world.table.tools) {
    if (slot.things[tool.id]?.place !== 'hand') continue;
    const held = handsHolding(slot, tool.id);
    if (held.length !== 1) continue;
    const pose = hands[held[0]].pose;
    const kind = kindOf(world, tool.id);
    if (kind === 'light') {
      // The lantern hangs under the hand: the hand goes up by that hang.
      pose.p[1] += pose.p[1] - heldPose(world, tool, [pose]).p[1];
    } else if (kind === 'blade') {
      // The blade runs out ahead of the hand: tilted up until its tip is as high as the eyes, or straight up where it is too short for that.
      const tip = bladeEnds(world, pose).tip;
      const long = Math.hypot(tip[0] - pose.p[0], tip[1] - pose.p[1], tip[2] - pose.p[2]);
      const tiltDeg = long > 0 ? (Math.asin(Math.min(1, Math.max(0, (head.p[1] - pose.p[1]) / long))) * 180) / Math.PI : 0;
      pose.q = turnOf(look.yawDeg, tiltDeg);
    }
  }
  const things: HandsSlot['things'] = {};
  for (const tool of world.table.tools) {
    const thing = slot.things[tool.id];
    if (!thing) continue;
    const held = handsHolding(slot, tool.id);
    things[tool.id] = { ...thing, pose: thing.place === 'hand' && held.length > 0 ? heldPose(world, tool, held.map((h) => hands[h].pose)) : copy(thing.pose) };
  }
  const rides = Object.fromEntries(Object.entries(slot.rides).map(([id, p]) => [id, [p[0], p[1], p[2]]])) as HandsSlot['rides'];
  return { hands, things, body, rides, blade: null, light: null, messages: slot.messages, far: slot.far };
}
