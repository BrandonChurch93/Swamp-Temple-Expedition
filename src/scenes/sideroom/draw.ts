// The side room (area 7a): every thing world/layout.json names for it, at its size and place. A thing that the
// bake's table holds a made file for, handed in by this folder's parts.json, is drawn as that file (./made.ts);
// every other thing is a grey stand-in.
import { builtWaterOf, type BuiltModel, type DrawThing, type FolderDrawing } from '../../core/draw.ts';
import type { HandsSlot } from '../../hands/shapes.ts';
import { quatTimes, turnedBy } from '../../walk/geometry.ts';
import { goneDrawing, type GoneSlot } from '../logrun/takes.ts';
import { withMade } from './made.ts';
import { UNIT } from './system.ts';

/** The room as grey stand-ins: what the state leaves of the layout's things. */
const grey = goneDrawing(UNIT);

// The water in the side passage is handed in by the contract's built form (src/core/draw.ts, `builtWaterOf`): the same sheet at the
// same place and height, saying it is no stand-in, its surface the look's under src/world/ (the lead's water rule on
// ruling W3, his word of Dec 11, 2026, 1:16 AM MT; the helper's note n4030). A first pass, unjudged.
const sheetOf = (thing: DrawThing): DrawThing => (thing.is === 'standin' && thing.shape.kind === 'water' ? builtWaterOf(thing) : thing);

export const drawing: FolderDrawing<GoneSlot | undefined> = {
  slot: grey.slot,
  draw: (part, tick, world) => withMade(world.sources, grey.draw(part, tick, world)).map(sheetOf),
};

/** Repose the original part. The model was authored in world coordinates; the grey box is local. */
export function journalInHand(book: DrawThing, slot: HandsSlot, folio?: BuiltModel['folio']): DrawThing {
  const grip = slot.journal;
  if (!grip || (book.is !== 'model' && book.is !== 'standin')) return book;
  const palm = slot.hands[grip.hand].pose;
  const delta = quatTimes(palm.q, grip.back);
  const spread = quatTimes(delta, grip.tilt);
  const q = book.is === 'model' ? quatTimes(spread, grip.unlay) : spread;
  const [x, y, z] = turnedBy(grip.offset, delta);
  const [a, b, c] = book.is === 'model' ? turnedBy(grip.centre, q) : [0, 0, 0];
  const p: typeof palm.p = [palm.p[0] + x - a, palm.p[1] + y - b, palm.p[2] + z - c];
  if (!folio || book.is !== 'model') return { ...book, pose: { p, q } };
  return { ...book, pose: { p, q }, folio };
}
