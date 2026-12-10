// The list a record of a draw rests on, and the one word that says which state that list is of.
//
// The page shows the drawer of stand-ins the list of a state and draws; a still of a view shows it the list of the
// view's state, draws, and puts the page's own run back before it returns. So what the page is asked after a still
// (info(), testscene.parts()) is the list of the page's own run again, as it opened, and not the list the still was
// drawn from. The record of the draw itself is the one place that can carry that list: it is made inside the draw.
//
// The word is `listOf`, and it stands beside the thing it speaks of, in the same object:
//   draw      the list is the one the drawer held at the draw this record is of;
//   opening   the list is the one of the page as it opened: its own run, at the tick it started at;
//   tick      the thing was asked of the page after the draw of a frame of a take, and is of that frame's tick.
// A record that holds no `listOf` is read as `opening`: it was written before the word, when every list was asked as
// the page opened. Where a record holds two things of two states, each says its own word in its own object.
//
// Who writes which word. The page's record of a draw (src/capture/interface.ts, drawAt) writes `draw` beside the two
// lists of a still, which are of one state, and `opening` in the record of a frame, which carries no list. A tool
// that copies a list or counts things from one writes the same key beside its copy, with the word of the state it
// read: `draw` for what it takes from a still's record here, `opening` for a list it asked as the page opened, and
// `tick` for what it asks of the page after a frame's draw. The page writes `tick` nowhere: it keeps no counts in a
// frame's record. `tick` is true of that asking: frame(index) moves the run to the frame's tick and draws, and the
// drawer holds that list until the next draw.
//
// No page is needed here: tests/core/record-list.test.ts holds it in node.

/** The values of `listOf`, the word a record says of the state its list is of. */
export const LIST_OF = { draw: 'draw', opening: 'opening', tick: 'tick' } as const;
export type ListOf = (typeof LIST_OF)[keyof typeof LIST_OF];

/** A stand-in part of a list: how many of its things carry the flag (src/core/standins.ts, standInParts). */
export interface ListStandIn { part: string; unit: string; pieces: number }
/** A part of a list with its counts and no ball (src/core/standins.ts, countsOfList). */
export interface ListPart { part: string; unit: string; pieces: number; models: number; flaggedModels: number; sheets: number }
/** What of the drawer the record reads: its two tellings of the list it holds now. */
export interface ListDrawer { standInParts(): ListStandIn[]; countsOfList(): ListPart[] }

/** What the record of a still of the world gains: the word, the stand-in parts and every part with its counts. */
export interface ListOfStill { listOf: typeof LIST_OF.draw; standIns: ListStandIn[]; partsOfList: ListPart[] }
/** What the record of a frame of a take gains: the word alone. */
export interface ListOfFrame { listOf: typeof LIST_OF.opening }

/**
 * What the page's record of a draw says of the list, by the kind of the draw. `drawer` is the drawer of stand-ins as
 * it stands when the picture has just been drawn, or null where the page draws no world.
 *   still   the list as the drawer holds it at this draw, and the word `draw`.
 *   frame   no list, and the word `opening`: the list a tool keeps beside a frame's record is the page's as it
 *           opened. The list of every frame is not kept here until its cost for each frame is ruled on.
 *   else    nothing: a page that follows a clock, and the probe, keep no record of a list.
 */
export function listOfDraw(kind: unknown, drawer: ListDrawer | null): ListOfStill | ListOfFrame | Record<string, never> {
  if (drawer === null) return {};
  if (kind === 'still') return { listOf: LIST_OF.draw, standIns: drawer.standInParts(), partsOfList: drawer.countsOfList() };
  if (kind === 'frame') return { listOf: LIST_OF.opening };
  return {};
}
