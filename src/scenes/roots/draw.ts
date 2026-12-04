// The hall of roots (area 6): every thing world/layout.json names for it, without the roots and the webs that the
// walker has cut. A thing that the bake's table holds a made file for is drawn as that file: it stands in the
// layout's own frame, so it is drawn with no turn at the layout's origin, and it goes down with the temple as the
// stand-ins do. A thing the table holds no file for stays a grey stand-in at its size and place. Beside them
// stands the hall's dressing, made shapes that are parts of the unit's own and no things of the layout
// (./dressing.ts). The spider is the creatures' folder's to draw.
import type { DrawThing, FolderDrawing } from '../../core/draw.ts';
import { goneDrawing, type GoneSlot } from '../logrun/takes.ts';
import { bake, builtOf } from './dressing.ts';
import { UNIT } from './system.ts';

/** The hall as stand-ins alone, as the state has it: what is cut is gone, what the temple took down is lower. */
const grey = goneDrawing(UNIT);

export const drawing: FolderDrawing<GoneSlot | undefined> = {
  slot: grey.slot,
  draw: (part, tick, world) => {
    const downM = part?.sink?.downM ?? 0;
    const made = new Set<string>();
    const list: DrawThing[] = [];
    for (const thing of grey.draw(part, tick, world)) {
      if (thing.is !== 'standin') { list.push(thing); continue; }
      const built = builtOf(world.sources, thing.part, downM);
      // A thing with no made file stays grey; one with a file is drawn once as that file, however many stand-ins it had.
      if (!built) list.push(thing);
      else if (!made.has(thing.part)) { made.add(thing.part); list.push(built); }
    }
    // The dressing carries no state: it is drawn at every state, and goes down with the hall.
    for (const d of bake.dressing) {
      const built = builtOf(world.sources, d.part, downM);
      if (built) list.push(built);
    }
    return list;
  },
};
