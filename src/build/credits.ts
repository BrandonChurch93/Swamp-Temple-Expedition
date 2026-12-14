// The lines of the first view's Credits (kit/02-SUBJECT.md, The page: "Under it, small: How to move, Credits"),
// cut from CREDITS.md when the site is built (vite.config.ts), so that the page says nothing of its own there:
// every line is a row of that file's table of the code that ships in the built site, under the file's own
// heading. Pure: the file's text in, the lines out. Run by the build and by the tests, never on the page.
//
// What is taken away from a row, and why: the backticks, which are the file's markup and no words; and a
// bracket that holds an address, since the built site holds no address (tests/core/site.test.mjs). The rest
// of CREDITS.md (the tools that do not ship, the pictures, the sounds, the music) speaks of the repo's own
// files by their names and is left to the file: the first view's panel holds the shipped code alone.

/** The heading of CREDITS.md whose table the page's Credits are cut from. */
export const SHIPPED_HEADING = 'Code that ships in the built site';

/** A bracket that holds an address, with the space before it: taken out of a cell. */
const ADDRESS_IN_BRACKETS = /\s*\((?:https?:\/\/|www\.)[^)]*\)/g;

/** The cells of one row of a table, trimmed, their backticks taken away; null where the line is no row or is the rule under the head. */
function cellsOf(line: string): string[] | null {
  const row = line.trim();
  if (!row.startsWith('|') || !row.endsWith('|')) return null;
  const cells = row.slice(1, -1).split('|').map((cell) => cell.split('`').join('').replace(ADDRESS_IN_BRACKETS, '').trim());
  if (cells.every((cell) => /^:?-+:?$/.test(cell))) return null;
  return cells;
}

/**
 * The lines of the Credits: the heading, then one line for each row of its table, the row's cells as the file
 * holds them, a comma between two. The head of the table is not a line. Fails loudly where the file has no such
 * heading or no row under it: a site is not built with empty Credits behind a button that names them.
 */
export function creditsForPage(markdown: string): string[] {
  const lines = markdown.split(/\r?\n/);
  const at = lines.findIndex((line) => /^#{1,6}\s/.test(line) && line.replace(/^#{1,6}\s+/, '').trim() === SHIPPED_HEADING);
  if (at < 0) throw new Error(`CREDITS.md has no heading "${SHIPPED_HEADING}": the first view's Credits are cut from the table under it (src/build/credits.ts).`);
  const rows: string[][] = [];
  for (const line of lines.slice(at + 1)) {
    if (/^#{1,6}\s/.test(line)) break;
    const cells = cellsOf(line);
    if (cells) rows.push(cells);
  }
  // The first row is the table's head: the names of its columns.
  const body = rows.slice(1);
  if (body.length === 0) throw new Error(`CREDITS.md holds no row in the table under "${SHIPPED_HEADING}": the first view's Credits would be empty (src/build/credits.ts).`);
  return [SHIPPED_HEADING, ...body.map((cells) => cells.join(', '))];
}
