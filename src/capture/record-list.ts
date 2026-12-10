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
// A frame of a take. Its record carries no list: the whole list in every frame's record weighs too much. It gains
// one object, `standInsOfDraw`, that tells the stand-in parts of the frame's own list as the difference against the
// list of the page as it opened, held by sums, in at most STAND_INS_OF_DRAW_CAP_BYTES bytes (standInsOfDraw below).
// The object says its own word, `draw`; the frame's flat `listOf: 'opening'` stays beside it and speaks of the list
// a tool keeps beside the record. A sum is asynchronous in a page, so the object is not made by listOfDraw, which
// is not: frame() awaits it after the draw (src/capture/interface.ts), by the page's one FrameLists below.
//
// No page is needed here: tests/core/record-list.test.ts and tests/core/frame-list.test.ts hold it in node.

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

/**
 * The sha256 of a text, in hex, as a page can make it: by the browser's own crypto, which is asynchronous and which
 * a browser gives only at a safe address (https, a file, or http at this machine itself: localhost, 127.0.0.0/8,
 * ::1). Where it is not given the answer is null: said, never guessed. Node gives it too, so a test reads the same.
 */
export async function sha256Hex(text: string): Promise<string | null> {
  if (!globalThis.crypto?.subtle) return null;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** What makes the sum of a text: sha256Hex in the page; a test may hand in one that has none. */
export type SumOfText = (text: string) => Promise<string | null>;

/** The most the object `standInsOfDraw` weighs in a frame's record: the bytes of its JSON text, UTF-8, no spaces. */
export const STAND_INS_OF_DRAW_CAP_BYTES = 2000;

/** The rows in the order of their parts (by code unit, as `<` reads two strings), each with its three keys alone, in the order part, unit, pieces. */
const rowsInOrder = (rows: readonly ListStandIn[]): ListStandIn[] =>
  rows.map((row) => ({ part: row.part, unit: row.unit, pieces: row.pieces })).sort((a, b) => (a.part < b.part ? -1 : a.part > b.part ? 1 : 0));

/**
 * The text the sum of a list of stand-in parts is taken over, the same on the page's side and on the tools': the
 * JSON of the rows sorted by part, each `{part, unit, pieces}` in that key order, with no spaces.
 */
export function sumTextOf(rows: readonly ListStandIn[]): string {
  return JSON.stringify(rowsInOrder(rows));
}

/** The page's one copy of the stand-in parts of its list as it opened, with the sum of that copy, made once. */
export interface OpeningList { rows: ListStandIn[]; sha256: string | null }

/**
 * Keeps the copy: `rows` are the drawer's stand-in parts at the page's first show. The rows are copied before the
 * sum is awaited, so that nothing the drawer is shown later can reach them.
 */
export async function openingListOf(rows: readonly ListStandIn[], sum: SumOfText): Promise<OpeningList> {
  const kept = rowsInOrder(rows);
  return { rows: kept, sha256: await sum(sumTextOf(kept)) };
}

/**
 * What the record of a frame of a take tells of the stand-in parts of its own list.
 *   listOf          `draw`: the object speaks of the list the drawer held at this frame's draw.
 *   parts, pieces   how many stand-in parts that list holds, and how many things that carry the flag.
 *   sha256          the sum of that list (sumTextOf); null where the page has no sum.
 *   openingSha256   the sum of the page's own copy of the opening list, made once; null where the page has no sum.
 *                   No gate of its own: where a tool's rows do not come out at `parts`, `pieces` and `sha256`, it
 *                   tells whether the tool's copy of the opening list or the page's is the one that is off.
 *   joined          every row of this draw that is not equal to the opening's row of that part: a part that stands
 *                   in now and did not, or one that does with another count or unit. Sorted by part.
 *   left            the id of every part that stood in at the opening and does not now. Sorted.
 * So the frame's own rows are the opening's with `joined` laid over them and `left` taken out. Where the object
 * would weigh more than the cap, `joined` and `left` are null and the rest stays: it then says how many and which
 * sum, and names no part.
 */
export interface StandInsOfDraw {
  listOf: typeof LIST_OF.draw;
  parts: number;
  pieces: number;
  sha256: string | null;
  openingSha256: string | null;
  joined: ListStandIn[] | null;
  left: string[] | null;
}

/**
 * Makes that object. `rows` are the drawer's stand-in parts read in the same step as the draw, before anything is
 * awaited; `opening` is the page's one copy.
 */
export async function standInsOfDraw(rows: readonly ListStandIn[], opening: OpeningList, sum: SumOfText): Promise<StandInsOfDraw> {
  const drawn = rowsInOrder(rows);
  const was = new Map(opening.rows.map((row) => [row.part, row] as const));
  const now = new Set(drawn.map((row) => row.part));
  const joined = drawn.filter((row) => {
    const before = was.get(row.part);
    return before === undefined || before.unit !== row.unit || before.pieces !== row.pieces;
  });
  const left = opening.rows.map((row) => row.part).filter((part) => !now.has(part)).sort();
  const said = {
    listOf: LIST_OF.draw,
    parts: drawn.length,
    pieces: drawn.reduce((n, row) => n + row.pieces, 0),
    sha256: await sum(sumTextOf(drawn)),
    openingSha256: opening.sha256,
  };
  const whole: StandInsOfDraw = { ...said, joined, left };
  return new TextEncoder().encode(JSON.stringify(whole)).length > STAND_INS_OF_DRAW_CAP_BYTES ? { ...said, joined: null, left: null } : whole;
}

/**
 * What the page keeps for the frames of its takes: its one copy of the opening list, and the object each frame's
 * record gains. The page makes one of these and tells it of every show; frame() awaits ofDraw after its draw.
 */
export class FrameLists {
  private opening: Promise<OpeningList> | null = null;

  constructor(private readonly sum: SumOfText) {}

  /**
   * The drawer was shown a list. The first time, its stand-in parts are kept as the page's copy of its opening list
   * and the copy's sum is begun; every later time nothing is done: one copy, one sum.
   */
  shown(drawer: Pick<ListDrawer, 'standInParts'>): void {
    this.opening ??= openingListOf(drawer.standInParts(), this.sum);
  }

  /** The page's run starts again before the page is open (a look of a part, at its unit's preset): the next show is the opening's. */
  reopened(): void {
    this.opening = null;
  }

  /**
   * The object for the list the drawer holds now; null where no list was ever shown. The drawer is read before
   * anything is awaited: a list it is shown while the sums are made does not reach this object.
   */
  async ofDraw(drawer: Pick<ListDrawer, 'standInParts'>): Promise<StandInsOfDraw | null> {
    if (this.opening === null) return null;
    const rows = drawer.standInParts();
    return standInsOfDraw(rows, await this.opening, this.sum);
  }
}
