// The side room (area 7a): every thing world/layout.json names for it, at its size and place. A thing that the
// bake's table holds a made file for, handed in by this folder's parts.json, is drawn as that file (./made.ts);
// every other thing is a grey stand-in.
import type { FolderDrawing } from '../../core/draw.ts';
import { goneDrawing, type GoneSlot } from '../logrun/takes.ts';
import { withMade } from './made.ts';
import { UNIT } from './system.ts';

/** The room as grey stand-ins: what the state leaves of the layout's things. */
const grey = goneDrawing(UNIT);

export const drawing: FolderDrawing<GoneSlot | undefined> = {
  slot: grey.slot,
  draw: (part, tick, world) => withMade(world.sources, grey.draw(part, tick, world)),
};
