// The word a record says of the state a list in it is of: `listOf`, and its three values.
//
// The page's own file says it whole (src/capture/record-list.ts): `draw` is the list the drawer held at the draw the
// record is of; `opening` is the list of the page as it opened, its own run at the tick it started at; `tick` is what
// the page answers when it is asked after the draw of a frame, which is of that frame's tick. The word stands beside
// the thing it speaks of, in the same object. A record that holds no word is read as `opening`.
//
// Why it is needed: a still of a view is drawn in the view's state, and the page puts its own run back before the
// still returns. A list asked of the page as it opened, or after such a still, is the list of the page's own run and
// not the one the still was drawn from. Only the page's record of the draw can carry that one.
//
// The tools write the same key with the same words (the lead's rulings of Dec 9, 2026, 10:51 and 10:59 PM MT):
//   tools/lib/capture.mjs, recordOf   `opening` beside the list it copies from the page as it opened: the records
//                                     of seq, budget and determinism, and every still whose page gave no other;
//   tools/still.mjs                   `draw` beside the list and inside the counts it takes from the page's record
//                                     of a still; `tick` inside the counts it asks of the page after a frame's draw;
//   tools/lib/parts-core.mjs          reads a kept list as a view's only where its word is `draw`.
// tests/tools/record-list.test.mjs holds the words equal to the page's file.

/** The values of `listOf`, as src/capture/record-list.ts names them. */
export const LIST_OF = Object.freeze({ draw: 'draw', opening: 'opening', tick: 'tick' });

/** The word a record (or a place in one) says of its list: its own where it is one of the three, else `opening`. */
export function listOfSaid(holder) {
  const said = holder !== null && typeof holder === 'object' && !Array.isArray(holder) ? holder.listOf : undefined;
  return Object.values(LIST_OF).includes(said) ? said : LIST_OF.opening;
}

/**
 * The list a still was drawn from, as the page's record of the draw holds it: every part with its counts (`parts`)
 * and the stand-in parts (`standIns`, null where the record names none). Null where the record does not say `draw`
 * or holds no list of parts: a frame of a take, or a page built before the word.
 */
export function listOfDrawn(drawn) {
  if (drawn === null || typeof drawn !== 'object' || listOfSaid(drawn) !== LIST_OF.draw || !Array.isArray(drawn.partsOfList)) return null;
  return { parts: drawn.partsOfList, standIns: Array.isArray(drawn.standIns) ? drawn.standIns : null };
}
