// The drawing of the hands (src/core/draw.ts): the walker's two hands, each a built file with its skin and its
// bones set from the state (./rig.ts); the machete, its sheath and the lantern, each a built file laid on the
// place the state gives (./built.ts); the hook on the belt and the hook on the mooring post, each a built file
// where its grey box stood; the stone disc and jade idol, each with a built file; and the pick-up messages that show, each as its words and its place.
// The loose stones (./stones.ts): each the built file of the stone, laid on the place the state has it; and the
// rings they leave on the water, handed to the engine as marks (`marks`), of which the hands draw nothing.
// The rows of ./parts.json say which is which: built by script, or built by code where code is the planned method
// (the pick-up messages, kit/03-METHOD.md, Words in the world; addendum 005, rule 55).
import { NO_TURN, type DrawThing, type FolderDrawing, type Pose, type StandIn, type Vec3, type WaterMark } from '../core/draw.ts';
import { beltHookModel, bladeModel, hasFile, lightModel, plainModel, postHookModel, sheathModel } from './built.ts';
import { HANDS, HAND_NAMES, buildOf } from './numbers.ts';
import { isRound, kindOf, postHook, sizeOf } from './places.ts';
import { lightOf, lightOn, type Standing } from './light.ts';
import { handModel } from './rig.ts';
import type { World } from '../walk/contract.ts';
import type { ToolPlace, ToolRow } from '../walk/types.ts';
import { carryOf, folioAt, tuckJournal, type Carry, type HandsSlot } from './slot.ts';
import { facing, quatTimes, turnedBy, yawOf } from '../walk/geometry.ts';
import { standingSlot } from './standing.ts';
import { heldUpSlot } from './held-up.ts';
import { trackedSlot, type Carries, type TrackedHands } from './tracked.ts';
import { STONE, holdPoint, stoneMarks, stonePartOf } from './stones.ts';

function plainStandIn(world: World, tool: ToolRow, part: string, pose: Pose): StandIn {
  const size = sizeOf(world, tool);
  return {
    is: 'standin', part, unit: HANDS, standIn: true,
    shape: isRound(world, tool) ? { kind: 'cylinder', size, axis: 'y' } : { kind: 'box', size },
    pose: { p: [...pose.p], q: [...pose.q] },
  };
}

/**
 * Where the stone disc is drawn while two hands carry it (the lead's notes n2610, point 3, and n2620, points 1 to
 * 3, of Dec 4, 2026): a round plain thing held in both hands lies on the two hands, its middle
 * `hands.build.discCarry.beforeHandsM` before them, lifted by half its own height (its solid's in the layout) and
 * half a hand's thickness, its far edge tipped up toward the eyes by `tipDeg` about the line of the hands, and
 * rolled about its own line toward him until the line from the one hand to the other lies in its plane: it lies on
 * both hands where one is higher than the other (the lead's note n2650, point 5; the roll turns about the middle
 * of the two hands, so the disc stays over them as the key says). Drawn
 * so only: the state's pose stays the middle of the two hands, flat, and the gate's fitting reads that; the
 * hands' places are the performer's. Null for any other thing and any other hold.
 */
function carriedPose(world: World, tool: ToolRow, carry: Carry): Pose | null {
  const n = buildOf(world) as ReturnType<typeof buildOf> & { discCarry?: { tipDeg: number; beforeHandsM: number } };
  if (!n.discCarry || !isRound(world, tool)) return null;
  const { pose, main: a, other: b } = carry;
  const tip = (n.discCarry.tipDeg * Math.PI) / 180;
  const out = n.discCarry.beforeHandsM;
  const [fx, fz] = facing(yawOf(pose.q));
  const up = sizeOf(world, tool)[1] / 2 + n.handSizeM[1] / 2 + Math.sin(tip) * out;
  const tipped = quatTimes(pose.q, [Math.sin(tip / 2), 0, 0, Math.cos(tip / 2)]);
  const back: Pose['q'] = [-tipped[0], -tipped[1], -tipped[2], tipped[3]];
  const across = turnedBy([a[0] - b[0], a[1] - b[1], a[2] - b[2]], back);
  const roll = Math.atan2(across[0] < 0 ? -across[1] : across[1], Math.abs(across[0]));
  const q = quatTimes(tipped, [0, 0, Math.sin(roll / 2), Math.cos(roll / 2)]);
  const off = turnedBy(turnedBy([fx * Math.cos(tip) * out, up, fz * Math.cos(tip) * out], back), q);
  return { p: [pose.p[0] + off[0], pose.p[1] + off[1], pose.p[2] + off[2]], q };
}

/**
 * The givers of the hands' marks on the water, each a plain function of the hands' part of the state at a tick:
 * the rings of the thrown stones (./stones.ts). A second kind of mark from the hands is one more entry of this
 * list; `marks` hands the engine every giver's marks, one giver after the other.
 */
const MARK_GIVERS: readonly ((part: HandsSlot, tick: number, world: World) => readonly WaterMark[])[] = [
  (part) => stoneMarks(part.stones),
];

/** The part id of a thing of the hands, of a hand, or of a riding place: the same strings ./parts.json lists. */
export const partOf = (name: string): string => `${HANDS}.${name}`;

/**
 * The hands' drawing, with the one member more that the picture's carried light asks of it (the lead's note
 * n2140, Dec 3, 2026, 10:58 PM MT; the engine's names of 11:03 PM MT): `light`, where the lantern's flame is.
 * Without `standing`: in the world at this state, null where the state has no place for the lantern. With
 * `standing`: on a walker who stands at that x and z, the lantern in the hand that carries it, at rest, whatever
 * the state says of where he is. Pure, as `draw` is (./light.ts).
 */
export interface HandsDrawing extends FolderDrawing<HandsSlot> {
  /**
   * With `standing` (the engine's mail of Dec 3, 2026, 11:31 PM MT): the same things as on a walker who stands at
   * that x and z and faces `yawDeg`, his hands at rest, what he holds in his hands and what rides on his belt
   * (./standing.ts). Without it, and where no floor lies under the place: the list of the state as it is.
   */
  draw(part: HandsSlot, tick: number, world: World, standing?: Standing): DrawThing[];
  light(part: HandsSlot, tick: number, world: World, standing?: Standing): Vec3 | null;
  /** The slot of a walker who stands at a place in plan, the table as this slot has it: `draw` and `light` of it are the things and the flame on him. Null where no floor lies under the place. */
  stand(part: HandsSlot, world: World, standing: Standing): HandsSlot | null;
  /**
   * The part ids of what is NOT on the walker at this state (the engine's mail of Dec 4, 2026, 12:34 AM MT, by
   * the lead's note n2160, point 1 (a)): a thing that waits where the table has it or lies where it was let go,
   * each where it has a place in the world, and the hook on the post where a thing waits. The two hands, a thing
   * in a hand, a thing that rides, the sheath and the hook on the belt are never in it; the messages are not
   * parts. Each id is the `part` of a thing of `draw`'s list at the same state. Pure.
   */
  waiting(part: HandsSlot, tick: number, world: World): readonly string[];
  /**
   * The slot of the same walker with both hands held up into his own view (./held-up.ts; the engine's line of
   * Dec 6, 2026, 8:41 AM MT, on the still of the hands' own view): `draw` and `light` of it are the things and
   * the flame as he holds them up. The state is not moved by it. Pure.
   */
  heldUp(part: HandsSlot, tick: number, world: World): HandsSlot;
  /**
   * The slot as it is drawn at a frame of a session in a headset (./tracked.ts): each hand the device tracks
   * where the device has it at that frame, laid into the world as the walk lays it at a tick, and what that hand
   * holds with it; `draw` and `light` of it are the things and the flame at that frame. With the poses of the
   * tick itself it draws what the state's own slot draws. The state is not moved by it. Pure.
   */
  tracked(part: HandsSlot, tick: number, world: World, hands: TrackedHands, by: Carries): HandsSlot;
  /** The marks the hands' things leave on the water at this part of the state (src/core/draw.ts, `marks`): the rings of the thrown stones. Pure. */
  marks(part: HandsSlot, tick: number, world: World): readonly WaterMark[];
}

// Integrate smoothstep speed up to 1.5 over the first sixth, cruise to halfway,
// then integrate back from rest at the end. The three areas are 1/8, 1/2 and 3/8.
function releaseStrength(remaining: number): number {
  const integral = (u: number) => u * u * u * (1 - u / 2);
  const elapsed = 1 - remaining;
  if (elapsed < 1 / 6) return 1 - integral(6 * elapsed) / 4;
  if (elapsed < 1 / 2) return 7 / 8 - 1.5 * (elapsed - 1 / 6);
  return 3 / 4 * integral(2 * remaining);
}

/** The places of the table where a thing is in the world and not on the walker: where it is found (it waits), and down (it lies where it was let go). */
const OFF_THE_WALKER: readonly ToolPlace[] = ['found', 'down'];

export const drawing: HandsDrawing = {
  slot: HANDS,
  draw(given, _tick, world, standing) {
    const slot = (standing ? drawing.stand(given, world, standing) : null) ?? given;
    const list: DrawThing[] = [];
    const { handSizeM } = buildOf(world);
    const radiusM = Math.hypot(...handSizeM) / 2;
    const disc = slot.things.disc;
    // The two hands: each one skin over a skeleton, a built file, every bone set from the state at this tick (./rig.ts).
    for (const hand of HAND_NAMES) {
      const file = handModel(world, slot, hand, partOf(hand));
      // A returning stem still meets the live palm after the old carry has faded.
      if (disc?.place === 'down' && disc.pose) {
        const [x, y, z] = file.pose.p;
        const [dx, dy, dz] = turnedBy([0, 0, -handSizeM[2] / 2], file.pose.q);
        file.carryPress = [{ at: [x + dx, y + dy, z + dz], radiusM, depthOnly: true }];
      }
      list.push(file);
    }

    for (const tool of world.table.tools) {
      const thing = slot.things[tool.id];
      const kind = kindOf(world, tool.id);
      // Where a thing rides: the sheath hangs down from its mouth, a built file; the hook is at its place, a built file too; both turned with the body.
      const ride = slot.rides[tool.id];
      if (ride && kind === 'blade') list.push(sheathModel(world, partOf('sheath'), ride, slot.body.yawDeg));
      if (ride && kind === 'light') list.push(beltHookModel(world, partOf('beltHook'), ride, slot.body.yawDeg));
      // The hook a thing hangs on where it waits stays on its post, whether the thing hangs there or not.
      const hook = postHook(world, tool);
      if (hook) list.push(postHookModel(world, partOf('postHook'), hook.centre, hook.turnYDeg));
      if (!thing?.pose) continue;
      const part = partOf(tool.id);
      if (kind === 'blade') list.push(bladeModel(world, part, thing.pose, thing.place));
      else if (kind === 'light') list.push(lightModel(world, part, thing.pose));
      else if (hasFile(world, tool.id)) {
        // The old grip locates only the press. The fallen file stays on the floor.
        const release = tool.id === 'disc' && thing.place === 'down' ? slot.discRelease : undefined;
        const carry = release ?? carryOf(slot, tool.id);
        const carried = carry && carriedPose(world, tool, carry);
        const file = plainModel(world, tool.id, part, release ? thing.pose : carried ?? thing.pose);
        if (tool.id === 'disc' && carry && carried) {
          const [x, y, z] = sizeOf(world, tool);
          const fade = release ? { strength: releaseStrength(release.left / release.ticks) } : {};
          file.carryPress = [
            { at: [...carried.p], radiusM: Math.hypot(Math.max(x, z), y) / 2, ...fade },
            { at: [...carry.main], radiusM, ...fade },
            { at: [...carry.other], radiusM, ...fade },
          ];
        }
        if (tool.id === 'disc' || tool.id === 'idol') file.failedStandIn = plainStandIn(world, tool, part, file.pose);
        list.push(file);
      } else list.push(plainStandIn(world, tool, part, thing.pose));
    }

    if (slot.spanner) list.push(plainModel(world, 'spanner', partOf('spanner'), slot.spanner.pose));

    // The loose stones: each the built file of the stone (hands.build.toolModels, `stone`; ./parts.json,
    // `hands.stone`; a script made its body, ./model.json, tools.stone), where its grey box stood. The file's origin
    // is the middle of the box the walk measures a stone with (hands.build.stones.acrossM on every side) and its
    // underside lies on that box's floor (./things.json), so it is laid on the place the state has the stone as it
    // is: one that lies rests on the floor it lies on. One in a hand is drawn under that hand's palm as the hand is
    // drawn here (at rest on a walker who stands, or held up), turned with the hand. One that is gone is not drawn.
    // Each is drawn under the part its entry of the config's list names (./stones.ts, stonePartOf), and under
    // `hands.stone` where it names none: the site's second stone is a row of its own, `hands.stone.flooded.1`, that
    // draws the same file, so that every built row stands once in a list (tests/hands/all-drawn.test.ts).
    for (const stone of given.stones?.stones ?? []) {
      if (stone.at === null) continue;
      const hand = stone.is === 'held' && stone.hand !== undefined ? slot.hands[stone.hand].pose : null;
      list.push({ ...plainModel(world, STONE, stonePartOf(world, stone.id), hand ? { p: holdPoint(world, hand), q: hand.q } : { p: stone.at, q: NO_TURN }), piece: stone.id });
    }

    // One line of words for each message that shows, at the letter height its message has (the engine's, or
    // less for the words beside a thing nearer than reading distance); a message that does not show is left out.
    // With each line, how long it has stood and, where it goes, in how many ticks it is gone: the engine lets
    // it come and go softly by them (engine.wordsFadeInSeconds, engine.wordsFadeOutSeconds). A line that shows
    // no longer is handed in still while it goes.
    for (const m of slot.messages) {
      if ((m.showing || m.goesInTicks !== null) && m.at) list.push({ is: 'words', id: m.id, unit: HANDS, text: m.text, at: [m.at[0], m.at[1], m.at[2]], letterHeightM: m.letterHeightM, why: m.why, shownTicks: m.shownTicks, ...(m.goesInTicks === null ? {} : { goesInTicks: m.goesInTicks }) });
    }
    return list;
  },
  light(slot, tick, world, standing) {
    if (standing) return lightOn(world, standing);
    const leaf = slot.journal && folioAt(slot.journal, tick, world);
    return lightOf(world, leaf ? tuckJournal(world, slot, leaf.turn01) : slot);
  },
  stand(slot, world, standing) {
    return standingSlot(world, slot, standing);
  },
  heldUp(slot, _tick, world) {
    return heldUpSlot(world, slot);
  },
  tracked(slot, _tick, world, hands, by) {
    return trackedSlot(world, slot, hands, by);
  },
  marks(slot, tick, world) {
    return MARK_GIVERS.flatMap((give) => give(slot, tick, world));
  },
  waiting(slot, _tick, world) {
    const ids = new Set<string>();
    if (slot.spanner?.hand === null) ids.add(partOf('spanner'));
    for (const tool of world.table.tools) {
      if (postHook(world, tool)) ids.add(partOf('postHook'));
      const thing = slot.things[tool.id];
      if (thing?.pose && OFF_THE_WALKER.includes(thing.place)) ids.add(partOf(tool.id));
    }
    // The loose stone, a built file: one that lies or flies is not on the walker and is named here, so that a
    // still that leaves the hands out keeps it; one in a hand is on him and is not; one that is gone is nowhere.
    // Each by the part it is drawn under (./stones.ts, stonePartOf).
    for (const stone of slot.stones?.stones ?? []) if (stone.at !== null && stone.is !== 'held') ids.add(stonePartOf(world, stone.id));
    return [...ids];
  },
};
