// The first view's Credits are cut from CREDITS.md when the site is built (./credits.ts): the panel holds no
// sentence that the file does not hold (the lead's word SP-2 of Dec 14, 2026, point 9). Held here on the file as
// the repo holds it, and on small made-up files. No page, nothing drawn.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SHIPPED_HEADING, creditsForPage } from './credits.ts';

const ROOT = resolve(__dirname, '..', '..');
const file = readFileSync(resolve(ROOT, 'CREDITS.md'), 'utf8');
const lines = creditsForPage(file);

/** The file's rows of one table, as they stand under a heading: each row's cells, trimmed. */
function rowsUnder(markdown: string, heading: string): string[][] {
  const all = markdown.split(/\r?\n/);
  const at = all.findIndex((line) => line.trim() === `## ${heading}`);
  const rows: string[][] = [];
  for (const line of all.slice(at + 1)) {
    if (line.startsWith('## ')) break;
    if (line.trim().startsWith('|')) rows.push(line.trim().slice(1, -1).split('|').map((cell) => cell.trim()));
  }
  return rows;
}

describe('the Credits of the first view, cut from CREDITS.md', () => {
  it('begin with the file\'s own heading, and hold one line for each row of the table under it', () => {
    expect(file).toContain(`\n## ${SHIPPED_HEADING}\n`);
    expect(lines[0]).toBe(SHIPPED_HEADING);
    // The head of the table and the rule under it are no rows of the Credits.
    const rows = rowsUnder(file, SHIPPED_HEADING).slice(2);
    expect(rows.length).toBeGreaterThan(0);
    expect(lines).toHaveLength(1 + rows.length);
  });

  it('hold no sentence the file does not hold: every cell of every line stands in its own row of the file, letter for letter but for the backticks and a bracket that holds an address', () => {
    const rows = rowsUnder(file, SHIPPED_HEADING).slice(2);
    rows.forEach((row, i) => {
      const line = lines[1 + i];
      const cells = row.map((cell) => cell.split('`').join(''));
      // Each cell of the file, in the file's order, a comma between two: the line is that and nothing else, once an address in brackets is cut.
      const whole = cells.join(', ');
      const cut = whole.replace(/\s*\((?:https?:\/\/|www\.)[^)]*\)/g, '');
      expect(line, `row ${i + 1}`).toBe(cut);
      // And every word of the line is a word of the file's row.
      for (const word of line.split(/[\s,]+/).filter((one) => one !== '')) expect(whole, `"${word}" of row ${i + 1}`).toContain(word);
    });
  });

  it('hold no address, no markup of the file and nothing the built site may not hold (tests/core/site.test.mjs)', () => {
    for (const line of lines) {
      expect(line).not.toMatch(/https?:|www\.|github\.com/i);
      expect(line).not.toMatch(/[`|*#<>]/);
      expect(line).not.toMatch(/THIRD-PARTY/);
      expect(line).not.toMatch(/perplexity|Brandon/i);
      expect(line).not.toMatch(/[\u2014!]/);
      expect(line.trim()).toBe(line);
      expect(line).not.toBe('');
    }
  });

  it('are handed to the page by the build, read from the file at the root (vite.config.ts), and laid in the panel as they are (src/main.ts)', () => {
    expect(readFileSync(resolve(ROOT, 'vite.config.ts'), 'utf8')).toContain('credits: creditsForPage(readFileSync(resolve(root, \'CREDITS.md\'), \'utf8\')),');
    expect(readFileSync(resolve(ROOT, 'src', 'main.ts'), 'utf8')).toContain('credits: page.credits,');
    // The page's own code writes no line of Credits: the first view lays what it is handed.
    expect(readFileSync(resolve(ROOT, 'src', 'capture', 'first-view.ts'), 'utf8')).toContain('this.part(ids.creditsPanel).textContent = this.doors.credits.join(\'\\n\');');
  });
});

describe('creditsForPage, on files of this test', () => {
  const made = [
    '# Credits', '', 'Words before.', '', '## Another heading', '', '| A | B |', '| --- | --- |', '| not | these |', '',
    `## ${SHIPPED_HEADING}`, '', 'A sentence under the heading is no row.', '',
    '| Package | Version (as `package-lock.json` holds it) | Licence |', '| :--- | ---: | --- |',
    '| `reed` (published as `reed-fork`) | 1.2.3 | MIT |',
    '| `fen` (the font Fen) | 5.0.0 | Copyright 2019 The Fen Authors (https://example.org/fen) |',
    '', '## After', '', '| `later` | 9 | none |', '',
  ].join('\n');

  it('takes the rows under its heading alone, down to the next heading', () => {
    expect(creditsForPage(made)).toEqual([SHIPPED_HEADING, 'reed (published as reed-fork), 1.2.3, MIT', 'fen (the font Fen), 5.0.0, Copyright 2019 The Fen Authors']);
  });

  it('reads the file the same with either ending of a line', () => {
    expect(creditsForPage(made.split('\n').join('\r\n'))).toEqual(creditsForPage(made));
  });

  it('fails loudly on a file without the heading, and on a heading with no row under it', () => {
    expect(() => creditsForPage('# Credits\n\n| a | b |\n| --- | --- |\n| c | d |\n')).toThrow(/has no heading "Code that ships in the built site"/);
    expect(() => creditsForPage(`## ${SHIPPED_HEADING}\n\n| a | b |\n| --- | --- |\n\n## Next\n\n| c | d |\n`)).toThrow(/holds no row in the table/);
    expect(() => creditsForPage(`## ${SHIPPED_HEADING}\n\nNo table at all.\n`)).toThrow(/holds no row in the table/);
    expect(() => creditsForPage('')).toThrow(/has no heading/);
  });
});

// Every package under `dependencies` of package.json stands in CREDITS.md (the lead's word SP-6 of Dec 14, 2026,
// point 4). Where: a row of the table of the code that ships, which is the table the page's Credits are cut from;
// or, for a package that is installed and has no code in the built site, a line of the tools that do not ship.
// Which of the two a package is in is held against a built site's own notices in tests/core/first-view-page.test.mjs.
describe('the packages under dependencies of package.json, each in CREDITS.md', () => {
  const NOT_SHIPPED_HEADING = 'Tools of the build that do not ship';
  const own = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8')) as { dependencies: Record<string, string> };
  const lock = JSON.parse(readFileSync(resolve(ROOT, 'package-lock.json'), 'utf8')) as { packages: Record<string, { version: string }> };

  it('each stands once, with the version the lock file holds: in a row of the table of the code that ships, or in a line of the tools that do not ship; in no case in both or in neither', () => {
    const names = Object.keys(own.dependencies);
    expect(names.length).toBeGreaterThan(0);
    const rows = rowsUnder(file, SHIPPED_HEADING).slice(2);
    const all = file.split(/\r?\n/);
    const at = all.findIndex((line) => line.trim() === `## ${NOT_SHIPPED_HEADING}`);
    expect(at).toBeGreaterThan(0);
    const next = all.findIndex((line, i) => i > at && line.startsWith('## '));
    const notShipped = all.slice(at + 1, next < 0 ? all.length : next).filter((line) => line.startsWith('- '));
    for (const name of names) {
      const version = lock.packages[`node_modules/${name}`].version;
      // A row names its package first, between backticks; a line of the list names it the same way, the version after it.
      const row = rows.filter((cells) => cells[0].startsWith(`\`${name}\``));
      const line = notShipped.filter((one) => one.includes(`\`${name}\` ${version} `));
      expect([row.length, line.length], `${name}: rows of the table, lines of the tools that do not ship`).toEqual(row.length === 1 ? [1, 0] : [0, 1]);
      if (row.length === 1) expect(row[0][1], `${name}: the version of its row`).toBe(version);
      // And where it has a row, the page's Credits hold a line that begins with its name.
      expect(lines.filter((one) => one.startsWith(`${name} `) || one.startsWith(`${name},`)).length, `${name}: lines of the page's Credits`).toBe(row.length);
    }
  });
});
