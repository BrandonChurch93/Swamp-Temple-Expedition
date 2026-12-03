// The drawing of the hands (src/core/draw.ts): the walker's two hands, each a built file with its skin and its
// bones set from the state (./rig.ts); the machete, its sheath and the lantern, each a built file laid on the
// place the state gives (./built.ts); the stone disc, the jade idol, the belt hook and the hook on the mooring
// post, each still a grey stand-in; and the pick-up messages that show, each as its words and its place.
// The rows of ./parts.json say which is which: built by script, or staging in code (addendum 005, rule 55).
import { type DrawThing, type FolderDrawing, type Pose, type StandIn, type Vec3 } from '../core/draw.ts';
import { quatOfYaw } from '../walk/geometry.ts';
import { bladeModel, lightModel, sheathModel } from './built.ts';
import { HANDS, HAND_NAMES, buildOf } from './numbers.ts';
import { isRound, kindOf, postHook, sizeOf } from './places.ts';
import { handModel } from './rig.ts';
import type { HandsSlot } from './slot.ts';

const box = (part: string, size: Vec3, pose: Pose, piece?: string): StandIn => ({
  is: 'standin', part, unit: HANDS, standIn: true, ...(piece === undefined ? {} : { piece }), shape: { kind: 'box', size: [size[0], size[1], size[2]] }, pose: { p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] },
});

/** The part id of a thing of the hands, of a hand, or of a riding place: the same strings ./parts.json lists. */
export const partOf = (name: string): string => `${HANDS}.${name}`;

export const drawing: FolderDrawing<HandsSlot> = {
  slot: HANDS,
  draw(slot, _tick, world) {
    const n = buildOf(world);
    const list: DrawThing[] = [];
    // The two hands: each one skin over a skeleton, a built file, every bone set from the state at this tick (./rig.ts).
    for (const hand of HAND_NAMES) list.push(handModel(world, slot, hand, partOf(hand)));

    for (const tool of world.table.tools) {
      const thing = slot.things[tool.id];
      const kind = kindOf(world, tool.id);
      // Where a thing rides: the sheath hangs down from its mouth, a built file; the hook is at its place; both turned with the body.
      const ride = slot.rides[tool.id];
      if (ride && kind === 'blade') list.push(sheathModel(world, partOf('sheath'), ride, slot.body.yawDeg));
      if (ride && kind === 'light') list.push(box(partOf('beltHook'), n.beltHookM, { p: ride, q: quatOfYaw(slot.body.yawDeg) }));
      // The hook a thing hangs on where it waits stays on its post, whether the thing hangs there or not.
      const hook = postHook(world, tool);
      if (hook) list.push(box(partOf('postHook'), hook.size, { p: hook.centre, q: quatOfYaw(hook.turnYDeg) }));
      if (!thing?.pose) continue;
      const part = partOf(tool.id);
      if (kind === 'blade') list.push(bladeModel(world, part, thing.pose, thing.place));
      else if (kind === 'light') list.push(lightModel(world, part, thing.pose));
      else if (isRound(world, tool)) {
        list.push({ is: 'standin', part, unit: HANDS, standIn: true, shape: { kind: 'cylinder', size: sizeOf(world, tool), axis: 'y' }, pose: { p: [...thing.pose.p], q: [...thing.pose.q] } });
      } else list.push(box(part, sizeOf(world, tool), thing.pose));
    }

    // One line of words for each message that shows, at the letter height its message has (the engine's, or
    // less for the words beside a thing nearer than reading distance); a message that does not show is left out.
    for (const m of slot.messages) {
      if (m.showing && m.at) list.push({ is: 'words', id: m.id, unit: HANDS, text: m.text, at: [m.at[0], m.at[1], m.at[2]], letterHeightM: m.letterHeightM, why: m.why });
    }
    return list;
  },
};
