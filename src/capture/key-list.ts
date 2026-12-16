// The list of the keys, laid inside its panel (the deputy's note n3905 B of Dec 10, 2026: "the controls list's
// first line runs to its panel's edge"). A row of the list is what a key is, two spaces or more, and what it
// does (./desktop.ts, keyLines; ./pause.ts). A row longer than the panel is wide goes on in the next line, under
// the words of its own row. The panel's letters are all one width (index.html, `#keys`: a monospace face, as
// wide as KEY_LIST_WIDTH of them), so a line of at most that many characters ends inside the panel.

/** The most characters of one line of the list; index.html's `#keys` is as many letters wide. */
export const KEY_LIST_WIDTH = 96;

/**
 * The rows as the lines the panel shows: none longer than `most` characters. A row that fits is as it came.
 * What runs over goes on indented to where the row's own words began (after the first two spaces or more);
 * a word longer than the room is cut. Nothing is lost and nothing added but the breaks and the indents.
 */
export function listInPanel(rows: readonly string[], most: number = KEY_LIST_WIDTH): string[] {
  if (!Number.isSafeInteger(most) || most < 1) throw new Error(`listInPanel: the most characters of a line must be a whole number of 1 or more, got ${most}.`);
  const out: string[] = [];
  for (const row of rows) {
    if (row.length <= most) { out.push(row); continue; }
    const gap = /\S {2,}(?=\S)/.exec(row);
    // The indent leaves at least half the line for the words.
    const start = gap ? gap.index + gap[0].length : 0;
    const indent = start <= most / 2 ? start : 0;
    const lead = ' '.repeat(indent);
    let line = indent > 0 ? row.slice(0, indent) : '';
    let empty = true;
    const put = (): void => { out.push(line.replace(/\s+$/, '')); line = lead; empty = true; };
    for (let word of row.slice(indent).split(/\s+/).filter((w) => w !== '')) {
      if (!empty && line.length + 1 + word.length > most) put();
      while ((empty ? line.length : line.length + 1) + word.length > most) {
        const room = most - line.length - (empty ? 0 : 1);
        line += (empty ? '' : ' ') + word.slice(0, room);
        word = word.slice(room);
        put();
      }
      line += (empty ? '' : ' ') + word;
      empty = false;
    }
    if (!empty) put();
  }
  return out;
}

/**
 * Two pieces per row, so the words can stand below the key on a narrow page. Read together the pieces
 * give exactly the panel's lines, down to the padding, the indents and the breaks between rows.
 */
export function keyPairs(rows: readonly string[]): string[] {
  return rows.flatMap((row, i) => {
    const line = listInPanel([row]).join('\n');
    const key = line.split(/ {2,}/, 1)[0];
    return [key, line.slice(key.length) + (i + 1 < rows.length ? '\n' : '')];
  });
}
