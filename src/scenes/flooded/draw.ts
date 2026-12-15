// The flooded room (area 7): every thing world/layout.json names for it, at its size and place. A thing that the
// bake's table holds a made file for, handed in by this folder's parts.json, is drawn as that file (./made.ts);
// every other thing is a grey stand-in.
// The far door and the head it carries stand where the slot has them: in place, on their way down, or sunk by the
// whole of the layout's travel. A ring whose catch holds is drawn pulled, by the travel the layout gives it.
// Once the walker is out of the temple all of it is drawn lower, by the metres the temple is down.
import { builtWaterOf, type DrawThing, type FolderDrawing } from '../../core/draw.ts';
import { withGrit } from '../escape/grit.ts';
import { lowered } from '../escape/sinking.ts';
import { drawThings, standIn } from '../logrun/blockout.ts';
import { withMade } from './made.ts';
import { heldAt, mechanism, pulledBy, sinkersOf, sunkBy, UNIT, type FloodedSlot } from './system.ts';

// The room's water is handed in by the contract's built form (src/core/draw.ts, `builtWaterOf`): the same sheet at the
// same place and height, saying it is no stand-in, its surface the look's under src/world/ (the lead's water rule on
// ruling W3, his word of Dec 11, 2026, 1:16 AM MT; the helper's note n4030). A first pass, unjudged.
const sheetOf = (thing: DrawThing): DrawThing => (thing.is === 'standin' && thing.shape.kind === 'water' ? builtWaterOf(thing) : thing);

export const drawing: FolderDrawing<FloodedSlot | undefined> = {
  slot: UNIT,
  draw(part, tick, world) {
    const slot = part ?? mechanism.rest(world);
    const sinkers = sinkersOf(world.sources, world.table);
    const held = heldAt(world, slot.at);
    // After the room's things the bursts of grit that fall in it with the escape's small debris (../escape/grit.ts).
    return withGrit(withMade(world.sources, lowered(drawThings(world.sources, UNIT, (thing) => {
      if (sinkers.some((s) => s.part === thing.part)) return [standIn(thing, sunkBy(slot, thing))];
      return held.includes(thing.part) ? [standIn(thing, pulledBy(world, slot.at, thing))] : undefined;
    }), slot.sink)).map(sheetOf), part, tick, world);
  },
};
