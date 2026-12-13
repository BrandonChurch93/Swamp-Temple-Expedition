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
// - The hand with the light is held nearer than the far end of a reach: a quarter of the way from the middle of a
//   reach to its far end. At the far end the arm asked for was longer than the drawn arm (./rig.ts), which then
//   stood straight with its elbow inside the picture, so that upper arm and forearm read as one forearm (the
//   deputy's line of Dec 7, 2026, 11:13 PM MT: "a forearm far too thick and long"); nearer, the elbow stands
//   outside the picture and the forearm alone comes in from his side.
// - That hand is lifted by the lantern's own hang under a hand (./places.ts, heldPose), so that the lantern's
//   middle, not the fist over it, is what lies under the eyes, and half as far under them as the other hand:
//   nearer, a lantern lower than that would leave the picture by its lower edge. Fist and lantern stand whole.
// - That hand's arm is held out past the drawn arm's reach, so it is drawn straight (./rig.ts, elbowAt), and along
//   the line to the point behind him (the lead's note n2140, point 5) it ran from the fist almost straight at his
//   eyes: 38 degrees off his line of sight, 0.42 m from his eyes where it left the picture, so that it filled the
//   picture's lower left as one swollen slab (the deputy's line of Dec 8, 2026, 1:57 AM MT: "a long stretched tube
//   ... from the lower left edge to the lantern's bail"). This slot states the point that arm runs toward instead
//   (./slot.ts, `armTo`): at his shoulder's height, out to that hand's side by the shoulder's own distance and an
//   upper arm's length (hands.build.arm: an upper arm held flat, straight out to the side), and as far ahead of
//   his middle as that fist is held out past where a reach starts. The arm then runs down and out to his side,
//   across his view more than along it, and leaves the picture by its side edge as a forearm of its own breadth;
//   its far end stays out of his view, which is what the lead's point asked of it. The state's own slots state
//   no such point, so no tick of a take moves.
// - That hand lies along its own arm. As a reach leaves a hand (fingers straight ahead, palm down) it stood over
//   his eyes on an arm that rises to it from his side, so he saw it from under: the heel of the palm as one lump
//   and the fingertips in a row under it, with the wrist bent by 36 degrees (the deputy's line of Dec 7, 2026,
//   11:13 PM MT: "the left fist on the bail reads as a foot with toes"). Here the hand is turned about the
//   upright to the heading of the line from the point its arm runs toward to its wrist, and tilted, fingers up,
//   by the rise of that line less the turn the ring already gives the hand in its grip
//   (hands.build.lanternHoldTurnDeg, ./rig.ts): he then sees the fist from its thumb's side, shut over the wire,
//   on a straight wrist. The wrist moves as the hand turns, so the turn is taken twice. The lantern hangs from
//   the same point and turns about its upright with the hand (./places.ts, heldPose).
// - The hand with the blade is held nearer: in the middle of a reach, half way between where a reach starts
//   (engine.desktopHandNearM) and where it ends (engine.desktopHandFarM). The blade is aimed from the fist at the
//   place straight ahead of his eyes at the far end of a reach, so that it rises up and inward across the view,
//   and it is rolled about its own length until its flat faces his eyes, the back of the hand toward him: the
//   deputy's note n3058 of Dec 7, 2026, 7:48 AM MT, found the blade "a thin sliver behind the right fist", and
//   by the measure it stood 22.6 degrees off his line of sight with its flat turned 10.6 degrees toward him.
// What the table has in a hand is in that hand; what rides, rides where the state has it; a thing that waits or
// lies stays where it is in the world, and so do the words. The blade's swing and the light held up are measures
// of the walk and not of a drawing: this slot carries none, as the standing slot carries none (./standing.ts).
// Pure: the slot it is given is not changed, and the same arguments give the same slot. No key of the config is
// added for it. Which still or view draws it is the engine's and the lead's to say; the state is never moved by it.
import type { Pose, Quat, Vec3, World } from '../walk/contract.ts';
import { headingOf, quatOfYaw, quatTimes, turnedBy } from '../walk/geometry.ts';
import { handHeld, lookOf, turnOf, type HandRestKeys } from '../capture/hand-rest.ts';
import { HAND_NAMES, buildOf } from './numbers.ts';
import { bladeEnds, heldPose, kindOf, onBody } from './places.ts';
import { skinPose } from './rig.ts';
import { handsHolding, type HandsSlot } from './slot.ts';

/** The keys of `engine` that the held-up hands are placed by, as paths from the top of the config (./config-paths.ts names the same). */
export const HELD_UP_PATHS = ['engine.desktopHandSideM', 'engine.desktopHandDownM', 'engine.desktopHandFarM', 'engine.desktopHandNearM'] as const;

const copy = (pose: Pose | null): Pose | null => (pose ? { p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] } : null);

const minus = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const along = (a: Vec3, d: Vec3, m: number): Vec3 => [a[0] + d[0] * m, a[1] + d[1] * m, a[2] + d[2] * m];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lengthOf = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
/** A degree, in radians (as src/walk/geometry.ts has it). */
const RAD = Math.PI / 180;
/** How far the hand with the light is turned toward the hold in which the lantern faces his eyes: 0 leaves it along its arm, 1 is the whole turn. A trial's number; if it lands it belongs in the config (hands.build). */
const LIGHT_TURN_SHARE = 1 / 3;
/** The whole turn's two numbers, in degrees: the fingers' tilt up and the roll about the fingers' line with the lantern facing his eyes and the wrist straight. */
const LIGHT_FACING_TILT_DEG = 31;
const LIGHT_FACING_ROLL_DEG = 45;

/** The turn that carries a thing's own right, up and back (x, y, z) onto three given directions, each of length one and square to the others, right-handed. */
function turnOfAxes(x: Vec3, y: Vec3, z: Vec3): Quat {
  const trace = x[0] + y[1] + z[2];
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2;
    return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
    return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
  }
  if (y[1] > z[2]) {
    const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
    return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
  }
  const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
  return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
}

/** The numbers of those keys as the engine's sum of a reach takes them, the hand half as far under the eyes, how far out a hand is held, how far the hand with the blade (the middle of a reach) and how far the hand with the light (a quarter of the way from there to the far end); a key the config lacks is named in words. */
function keysOf(world: World): { reach: HandRestKeys; outM: number; midM: number; lightM: number; nearM: number } {
  const engine = world.sources.config.engine as unknown as Record<string, unknown>;
  const read = (path: (typeof HELD_UP_PATHS)[number]): number => {
    const v = engine?.[path.slice(path.indexOf('.') + 1)];
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`The config has no number \`${path}\`: the hands held up into the walker's view have no place without it.`);
    return v;
  };
  const [side, down, far, near] = HELD_UP_PATHS.map(read);
  const midM = (near + far) / 2;
  return { reach: { desktopHandSideM: side, desktopHandDownM: down / 2, desktopHandNearM: far }, outM: far, midM, lightM: midM + (far - midM) / 4, nearM: near };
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
      // The fist with the light is held nearer than the far end of a reach, so that the elbow stands outside his view,
      // and half as far under the eyes again as the other hand.
      const nearer = handHeld(held[0], head.p, look.yawDeg, { ...keys.reach, desktopHandDownM: keys.reach.desktopHandDownM / 2 }, { yawDeg: 0, pitchDeg: look.pitchDeg, reachM: keys.lightM });
      pose.p = nearer.p;
      pose.q = nearer.q;
      // The lantern hangs under the hand: the hand goes up by that hang.
      pose.p[1] += pose.p[1] - heldPose(world, tool, [pose]).p[1];
      // Its arm runs toward a point out to its own side at his shoulder's height, ahead of his middle: across his
      // view, not along the line to his eyes.
      const arm = buildOf(world).arm;
      hands[held[0]].armTo = onBody(body, held[0], [arm.shoulderToSideM + arm.upperArmM, body.eyesUpM - arm.shoulderBelowEyesM, keys.nearM - keys.lightM]);
    } else if (kind === 'blade') {
      // The fist with the blade is held in the middle of a reach, and the blade is aimed from it at the place straight
      // ahead of his eyes at the far end of a reach: up and inward across his view.
      const near = handHeld(held[0], head.p, look.yawDeg, keys.reach, { yawDeg: 0, pitchDeg: look.pitchDeg, reachM: keys.midM });
      pose.p = near.p;
      const aim = along(head.p, turnedBy([0, 0, -1], head.q), keys.outM);
      const way = minus(aim, pose.p);
      const far = lengthOf(way);
      if (far > 0) {
        const d: Vec3 = [way[0] / far, way[1] / far, way[2] / far];
        // Rolled about its length until its flat faces his eyes, as seen from the blade's middle; the back of the
        // hand (the hand's own outer side) is the face toward him.
        const ends = bladeEnds(world, pose);
        const middle = along(pose.p, d, (lengthOf(minus(ends.from, pose.p)) + lengthOf(minus(ends.tip, pose.p))) / 2);
        const toEyes = minus(head.p, middle);
        const flat = along(toEyes, d, -dot(toEyes, d));
        const broad = lengthOf(flat);
        if (broad > 0) {
          const outer = dot(minus(pose.p, head.p), turnedBy([1, 0, 0], head.q)) < 0 ? -1 : 1;
          const x: Vec3 = [(flat[0] / broad) * outer, (flat[1] / broad) * outer, (flat[2] / broad) * outer];
          const z: Vec3 = [-d[0], -d[1], -d[2]];
          pose.q = turnOfAxes(x, cross(z, x), z);
        }
      }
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
  const up: HandsSlot = { hands, things, body, rides, blade: null, light: null, messages: slot.messages, far: slot.far };
  for (const tool of world.table.tools) {
    const held = handsHolding(slot, tool.id);
    const to = held.length === 1 ? hands[held[0]].armTo : undefined;
    if (!to || slot.things[tool.id]?.place !== 'hand' || kindOf(world, tool.id) !== 'light') continue;
    // The hand with the light lies along its own arm: turned to the line from the point its arm runs toward to its
    // wrist, less the turn the ring gives it in its grip. Twice, because the wrist moves as the hand turns.
    const pose = hands[held[0]].pose;
    const lie = (): void => {
      const way = minus(skinPose(world, up, held[0]).p as unknown as Vec3, to);
      const riseDeg = Math.atan2(way[1], Math.hypot(way[0], way[2])) / RAD;
      pose.q = turnOf(headingOf(way[0], way[2]), riseDeg - buildOf(world).lanternHoldTurnDeg);
      things[tool.id] = { ...things[tool.id], pose: heldPose(world, tool, [pose]) };
    };
    lie();
    lie();
    // A trial, on a side branch of its own (the lead's mail 59, point 3 b: a lesser turn of the hand on the lantern's
    // ring). The lantern takes the hand's heading and no other turn (./places.ts, heldPose), and a hand laid along an
    // arm that runs across his view shows him the lantern from its side, one tube before the globe. The hand goes
    // LIGHT_TURN_SHARE of the way from where it lies to the hold a forearm rolls it into when the lantern faces his
    // eyes: its heading that share of the way to the line from his eyes to the lantern, its fingers tilted up and
    // the hand rolled about the fingers' line by the same share of LIGHT_FACING_TILT_DEG and LIGHT_FACING_ROLL_DEG
    // (the two numbers of the first builder's trial of the whole turn, found by search for the least bend of the
    // wrist). The hand's place, the lantern's place, the arm and the point it runs toward are not changed.
    if (LIGHT_TURN_SHARE > 0) {
      const lantern = things[tool.id].pose;
      const lies = lookOf(pose.q);
      if (lantern) {
        const facing = headingOf(lantern.p[0] - head.p[0], lantern.p[2] - head.p[2]);
        const by = ((((facing - lies.yawDeg) % 360) + 540) % 360) - 180;
        // The hand on the other side of his view rolls the other way.
        const side = dot(minus(pose.p, head.p), turnedBy([1, 0, 0], head.q)) < 0 ? 1 : -1;
        const half = (side * LIGHT_TURN_SHARE * LIGHT_FACING_ROLL_DEG * RAD) / 2;
        pose.q = quatTimes(turnOf(lies.yawDeg + LIGHT_TURN_SHARE * by, lies.pitchDeg + LIGHT_TURN_SHARE * (LIGHT_FACING_TILT_DEG - lies.pitchDeg)), [0, 0, -Math.sin(half), Math.cos(half)]);
        things[tool.id] = { ...things[tool.id], pose: heldPose(world, tool, [pose]) };
      }
    }
  }
  return up;
}
