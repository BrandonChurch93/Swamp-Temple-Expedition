// What tests/core/page.test.mjs says in its log of a part it asks of the page, and which rows of the register it
// asks for a flagged model (the deputy's note n3723 of Dec 10, 2026, 5:17 AM MT, with the lead's words of 4:59 AM,
// point 7: "each page-test case prints one line naming the asked part, its pieces, flaggedModels and the record's
// standIn word; one case asks a flagged row").
//
// Why a line: the page says a part is a stand-in where a stand-in piece of it is drawn OR a built model of it
// carries the stand-in flag (src/capture/interface.ts, partNow). An expect that reads `pieces > 0 || flaggedModels
// > 0` is green for any count, so a green line alone does not say which half held. The line does.
//
// The two functions are plain: no page, no file read. tests/core/page-lines.test.ts holds them in node.
import { PUBLIC_DIR } from '../../src/core/public-dir.ts';

/** A part asked of the page: where in the test, its id, its row in a list of the page (or none), which list, and the word of the record. */
export interface PartAsked {
  /** Which ask of the test this is, in a few words. */
  where: string;
  /** The part's id, as the address named it. */
  id: string;
  /** The part's row in a list of the page with its counts, or nothing where that list holds no row of it. */
  row: { pieces: number; flaggedModels: number } | null | undefined;
  /** Which list of the page the row was read from, in a few words. */
  from: string;
  /** `standIn` of the record's `part`, as the record gave it; undefined where the record says none. */
  standIn: unknown;
}

/** The one line a test prints of a part it asks: the id, the two counts with the list they are read from, the record's word. */
export function partAskedLine(asked: PartAsked): string {
  const counts = asked.row ? `pieces ${asked.row.pieces}, flaggedModels ${asked.row.flaggedModels}` : 'no row of it';
  const word = asked.standIn === undefined ? 'not said' : String(asked.standIn);
  return `A part asked of the page, ${asked.where}: ${asked.id}; ${counts} (${asked.from}); the record's standIn ${word}.`;
}

/** What is read of a row of parts/PARTS.json. */
export interface RegisterRow { id: string; state: string; files: readonly { path: string }[] }
/** What is read of parts/PARTS.json: its units by name, each with its rows. */
export interface Register { units: Record<string, { parts: readonly RegisterRow[] }> }
/** A row the register has as a stand-in whose made file lies in the folder the site serves. */
export interface MadeStandInRow {
  id: string;
  /** The unit the row is listed under. */
  unit: string;
  /** The view a look of the unit is drawn at (`<unit>.test`, as tools/lib/look-run.mjs names it), or null where the views hold none. */
  view: string | null;
  /** Its made files in the folder the site serves, without the tables beside them. */
  made: string[];
}

/**
 * The rows the register has as a stand-in whose made file lies in the folder the site serves, in the register's
 * order: the state is `standInWord`, and a file of the row lies under `public/` and is no table (`.json`). Such a
 * row is drawn as its made file while its word is still stand-in, so its model must carry the stand-in flag
 * (`BuiltModel.standIn`, src/core/draw.ts). Each row is given with the view a look of its unit is drawn at, or
 * null where `views` holds none: such a row cannot be asked of the page by that way.
 */
export function madeStandInRows(register: Register, standInWord: string, views: readonly string[]): MadeStandInRow[] {
  const under = `${PUBLIC_DIR}/`;
  const out: MadeStandInRow[] = [];
  for (const [unit, { parts }] of Object.entries(register.units)) {
    for (const row of parts) {
      if (row.state !== standInWord) continue;
      const made = row.files.map((f) => f.path).filter((path) => path.startsWith(under) && !path.endsWith('.json'));
      if (made.length === 0) continue;
      const view = `${unit}.test`;
      out.push({ id: row.id, unit, view: views.includes(view) ? view : null, made });
    }
  }
  return out;
}
