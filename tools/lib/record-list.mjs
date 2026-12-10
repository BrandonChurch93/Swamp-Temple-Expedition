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
//
// A frame of a take (the lead's rulings of Dec 10, 2026, 12:17 AM MT, on the one page). Its record carries no list;
// the page lays one object into it, `standInsOfDraw` (src/capture/record-list.ts): the word `draw`, how many stand-in
// parts and flagged things the frame's own list holds, the sum of that list, the sum of the page's one copy of its
// opening list (`openingSha256`), and the difference against that copy: `joined`, the rows that are new or changed,
// and `left`, the parts that stand in no more. frameListOf below makes the frame's own rows from a list that lies
// beside the record and that object, and gives them only where they come out at the object's count of parts, its
// count of pieces and its sum: the gate. Where they do not, it gives no rows and says what did not agree, and by
// the opening's sum which side is off; it never guesses. The opening's sum is no second gate.
//   tools/still.mjs                   a frame's still: the frame's own rows beside the record with the word `draw`
//                                     where the gate holds; else the list as the page opened, as before;
//   tools/seq.mjs                     the frames of a take at which that object's sum changes (framesOfStandIns);
//   tools/lib/parts-core.mjs          a kept still of the world at a preset: the frame's own rows where the gate
//                                     holds; refused where the object is there and the gate does not hold; read as
//                                     before where the record holds no such object.
// tests/tools/frame-list.test.mjs holds the sum's text and two sums equal to the page's own test, as literals.

import { createHash } from 'node:crypto';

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

/** The most the object `standInsOfDraw` weighs in a frame's record, as src/capture/record-list.ts names it. */
export const STAND_INS_OF_DRAW_CAP_BYTES = 2000;

const isRow = (row) => row !== null && typeof row === 'object' && typeof row.part === 'string' && typeof row.unit === 'string' && Number.isInteger(row.pieces);
const isSum = (sum) => typeof sum === 'string' && /^[0-9a-f]{64}$/.test(sum);
/** The rows in the order of their parts (by code unit), each with its three keys alone, in the order part, unit, pieces. */
const rowsInOrder = (rows) => rows.map((row) => ({ part: row.part, unit: row.unit, pieces: row.pieces })).sort((a, b) => (a.part < b.part ? -1 : a.part > b.part ? 1 : 0));

/**
 * The text the sum of a list of stand-in parts is taken over, the same as the page's (src/capture/record-list.ts,
 * sumTextOf): the JSON of the rows sorted by part, each `{part, unit, pieces}` in that key order, with no spaces.
 */
export function sumTextOf(rows) {
  return JSON.stringify(rowsInOrder(rows));
}

/** The sha256 of that text, in hex. */
export function sumOfRows(rows) {
  return createHash('sha256').update(sumTextOf(rows), 'utf8').digest('hex');
}

/**
 * The stand-in parts of a frame's own list, made from the list that lies beside its record and the object the page
 * laid into the record (`standInsOfDraw`): that list with `joined` laid over it and `left` taken out.
 *   list     the list beside the record: the page's as it opened where its word is `opening` (or none), which is
 *            what the object tells the difference against; a list that is the frame's own already (`draw`) comes
 *            out as itself, since its rows are the joined ones and hold none that left.
 *   object   `record.drawn.standInsOfDraw`, or nothing.
 *   listOf   the word of `list`, for what is said where the gate fails.
 * Gives { there, rows, why }:
 *   there    false where the record holds no such object (undefined or null): nothing is read and nothing refused;
 *   rows     the frame's rows, sorted by part, ONLY where they come out at the object's `parts`, `pieces` and
 *            `sha256`; else null;
 *   why      null with rows; else what did not agree: the object does not say `draw`; the cap (`joined` and `left`
 *            are null); no sum (`sha256` is null: the page was not at a safe address); a count or the sum. Where a
 *            count or the sum does not agree it says by `openingSha256` which side is off: the list beside the
 *            record, or what the object tells of the draw.
 */
export function frameListOf(list, object, { listOf = LIST_OF.opening } = {}) {
  if (object === undefined || object === null) return { there: false, rows: null, why: null };
  const no = (why) => ({ there: true, rows: null, why });
  if (typeof object !== 'object' || Array.isArray(object) || object.listOf !== LIST_OF.draw) return no(`the object does not say that it is of the frame's own draw (\`listOf\`: ${LIST_OF.draw})`);
  if (!Array.isArray(list) || !list.every(isRow)) return no('no list of stand-in parts (part, unit, pieces) lies beside the record to lay the object over');
  if (object.joined === null || object.left === null) return no(`the object names no part: \`joined\` and \`left\` are null, as the page writes them where the object would weigh more than ${STAND_INS_OF_DRAW_CAP_BYTES} bytes (the cap)`);
  if (!Array.isArray(object.joined) || !object.joined.every(isRow) || !Array.isArray(object.left) || !object.left.every((part) => typeof part === 'string')) return no('`joined` is no list of rows (part, unit, pieces) or `left` no list of ids');
  if (object.sha256 === null) return no('the page had no sum for the frame\'s list (`sha256` is null): it was not opened at a safe address');
  if (!isSum(object.sha256)) return no('`sha256` is no sum of 64 hex digits');
  const rows = new Map(list.map((row) => [row.part, row]));
  for (const row of object.joined) rows.set(row.part, row);
  for (const part of object.left) rows.delete(part);
  const made = rowsInOrder([...rows.values()]);
  const pieces = made.reduce((n, row) => n + row.pieces, 0);
  const sum = sumOfRows(made);
  const off = [];
  if (object.parts !== made.length) off.push(`the object says ${object.parts} stand-in parts and the rows come to ${made.length}`);
  if (object.pieces !== pieces) off.push(`the object says ${object.pieces} pieces and the rows come to ${pieces}`);
  if (object.sha256 !== sum) off.push(`the object's sum of the frame's list is ${object.sha256} and the rows come to ${sum}`);
  if (off.length === 0) return { there: true, rows: made, why: null };
  // Which side is off, by the sum of the page's own copy of its opening list. No gate: it is read only here.
  const beside = sumOfRows(list);
  const side = listOf === LIST_OF.draw
    ? `the list beside the record says it is the frame's own (\`listOf\`: ${LIST_OF.draw}), so the opening's sum tells nothing of it`
    : !isSum(object.openingSha256)
      ? 'the page told no sum of its copy of the opening list (`openingSha256`), so which side is off is not told'
      : object.openingSha256 === beside
        ? `the list beside the record is the page's copy of its opening list (both sums are ${beside}), so the side that is off is what the object tells of the draw`
        : `the list beside the record is not the page's copy of its opening list (its sum is ${beside}, the page's \`openingSha256\` is ${object.openingSha256}), so the side that is off is the list beside the record`;
  return no(`${off.join('; ')}; ${side}`);
}

/** The frame's own rows, or null: where the record holds no object, and where the gate does not hold. Said, never guessed. */
export function listOfFrame(list, object) {
  return frameListOf(list, object).rows;
}

/**
 * For the record of a take's frames: the frames at which the stand-in parts of the frame's own list change, each
 * with the object the page laid into its record. `see(frame, drawn)` is called with each frame's record in the
 * order drawn; a frame is kept where its object's sum is not the last kept one's (the first that tells one is
 * always kept). Where the page had no sum the whole object's text stands in for it, which misses a change that
 * leaves the counts alike over the cap. `said()` is what the record keeps: how many frames told an object and the
 * kept ones; null where none told one.
 */
export function framesOfStandIns() {
  const changes = [];
  let told = 0;
  let last;
  return {
    see(frame, drawn) {
      const object = drawn !== null && typeof drawn === 'object' ? drawn.standInsOfDraw : undefined;
      if (object === undefined || object === null || typeof object !== 'object') return;
      told += 1;
      const mark = isSum(object.sha256) ? object.sha256 : JSON.stringify(object);
      if (mark !== last) changes.push({ frame, standInsOfDraw: object });
      last = mark;
    },
    said: () => (told === 0 ? null : { framesTold: told, changes }),
  };
}
