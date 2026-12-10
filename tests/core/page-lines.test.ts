// The two plain functions of tests/core/page-lines.ts, in node, and by text that tests/core/page.test.mjs calls
// them where it asks a part (the deputy's note n3723 of Dec 10, 2026, 5:17 AM MT). No page is opened here: the
// lines the page test prints with them are not run by this file, and a green here says nothing of them.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { madeStandInRows, partAskedLine, type Register } from './page-lines.ts';

const ROOT = resolve(__dirname, '..', '..');
const read = (...path: string[]): string => readFileSync(resolve(ROOT, ...path), 'utf8');

/** A small register of the test's own: two units, six rows. */
const FIXED: Register = {
  units: {
    fix: {
      parts: [
        { id: 'fix.grey', state: 'stand-in', files: [{ path: 'src/scenes/fix/draw.ts' }] },
        { id: 'fix.made', state: 'stand-in', files: [{ path: 'src/scenes/fix/draw.ts' }, { path: 'public/models/fix/made.glb' }, { path: 'public/models/fix/models.json' }] },
        { id: 'fix.built', state: 'built', files: [{ path: 'public/models/fix/built.glb' }] },
        { id: 'fix.table', state: 'stand-in', files: [{ path: 'public/models/fix/models.json' }] },
        { id: 'fix.beside', state: 'stand-in', files: [{ path: 'pipeline/public/models/fix/beside.glb' }, { path: 'publicity/beside.glb' }] },
      ],
    },
    far: { parts: [{ id: 'far.made', state: 'stand-in', files: [{ path: 'public/models/far/a.glb' }, { path: 'public/models/far/b.glb' }] }] },
  },
};

describe('the line a page test prints of a part it asks', () => {
  it('names the part, its pieces and its flagged models with the list they are read from, and the record\'s word', () => {
    expect(partAskedLine({ where: 'the part and the mark of a look', id: 'fix.made', row: { pieces: 0, flaggedModels: 1 }, from: 'the page\'s list after the still', standIn: true }))
      .toBe('A part asked of the page, the part and the mark of a look: fix.made; pieces 0, flaggedModels 1 (the page\'s list after the still); the record\'s standIn true.');
    expect(partAskedLine({ where: 'the part alone', id: 'fix.grey', row: { pieces: 3, flaggedModels: 0 }, from: 'the list of the page opened with no part', standIn: true }))
      .toBe('A part asked of the page, the part alone: fix.grey; pieces 3, flaggedModels 0 (the list of the page opened with no part); the record\'s standIn true.');
    // Each of the two counts stands at its own word: a row with 2 pieces and 5 flagged models is not said the other way round.
    expect(partAskedLine({ where: 'w', id: 'fix.both', row: { pieces: 2, flaggedModels: 5 }, from: 'f', standIn: false }))
      .toBe('A part asked of the page, w: fix.both; pieces 2, flaggedModels 5 (f); the record\'s standIn false.');
  });

  it('says so where the list holds no row of the part, and where the record says no word', () => {
    expect(partAskedLine({ where: 'w', id: 'fix.none', row: undefined, from: 'f', standIn: undefined }))
      .toBe('A part asked of the page, w: fix.none; no row of it (f); the record\'s standIn not said.');
    expect(partAskedLine({ where: 'w', id: 'fix.none', row: null, from: 'f', standIn: false })).toContain('no row of it (f); the record\'s standIn false.');
    // A count of 0 is a count, not a missing row.
    expect(partAskedLine({ where: 'w', id: 'fix.zero', row: { pieces: 0, flaggedModels: 0 }, from: 'f', standIn: false })).toContain('pieces 0, flaggedModels 0 (f)');
  });
});

describe('the rows the register has as a stand-in whose made file lies under public/', () => {
  it('are the stand-in rows with a file under public/ that is no table, in the register\'s order, each with the view of its unit', () => {
    expect(madeStandInRows(FIXED, 'stand-in', ['fix.test', 'far.walker'])).toEqual([
      { id: 'fix.made', unit: 'fix', view: 'fix.test', made: ['public/models/fix/made.glb'] },
      { id: 'far.made', unit: 'far', view: null, made: ['public/models/far/a.glb', 'public/models/far/b.glb'] },
    ]);
  });

  it('reads the word of a stand-in as it is handed over, and gives nothing where no row has it', () => {
    expect(madeStandInRows(FIXED, 'built', ['fix.test']).map((row) => row.id)).toEqual(['fix.built']);
    expect(madeStandInRows(FIXED, 'fallback', ['fix.test'])).toEqual([]);
    expect(madeStandInRows({ units: {} }, 'stand-in', [])).toEqual([]);
  });

  it('on the register and the config as they lie: every row it gives reads the stand-in word and names a file under public/; how many there are is said, not held', () => {
    const config = JSON.parse(read('config', 'showcase.json'));
    const register = JSON.parse(read('parts', 'PARTS.json'));
    // The word of a stand-in is the first state of tools.parts.madeBy in the config, and one of the register's own states.
    const word = Object.keys(config.tools.parts.madeBy)[0];
    expect(register.states).toContain(word);
    const rows = madeStandInRows(register, word, Object.keys(config.views));
    const all = Object.entries(register.units as Register['units']).flatMap(([unit, u]) => u.parts.map((row) => ({ ...row, listed: unit })));
    for (const row of rows) {
      const found = all.filter((r) => r.id === row.id);
      expect(found.length, row.id).toBe(1);
      expect(found[0].state, row.id).toBe(word);
      expect(found[0].listed, row.id).toBe(row.unit);
      expect(row.made.length, row.id).toBeGreaterThan(0);
      for (const path of row.made) {
        expect(path.startsWith('public/'), path).toBe(true);
        expect(found[0].files.map((f) => f.path), row.id).toContain(path);
      }
    }
    // And none is passed over: every stand-in row with such a file is among them.
    const want = all.filter((r) => r.state === word && r.files.some((f) => /^public\/.*(?<!\.json)$/.test(f.path))).map((r) => r.id);
    expect(rows.map((row) => row.id)).toEqual(want);
    console.log(`The register's stand-in rows with a made file under public/ as it lies: ${rows.length} (${rows.filter((row) => row.view !== null).length} with a view of their unit): ${rows.map((row) => row.id).join(', ') || 'none'}.`);
  });
});

describe('tests/core/page.test.mjs, by text: the presence of the lines, not their effect (the page test is not run here)', () => {
  const page = read('tests', 'core', 'page.test.mjs');
  const calls = page.split('\n').filter((line) => /^\s*console\.log\(partAskedLine\(\{/.test(line));

  it('takes the two functions from tests/core/page-lines.ts', () => {
    expect(/^import \{ madeStandInRows, partAskedLine \} from '\.\/page-lines\.ts';$/m.test(page), 'the import of the two functions').toBe(true);
  });

  it('prints the line at each of the four places where a part is asked and the record\'s standIn is held', () => {
    expect(calls.length).toBe(4);
    // Each call hands over the four things the line names.
    for (const line of calls) for (const key of ['where:', 'id:', 'row:', 'from:', 'standIn:']) expect(line, key).toContain(key);
  });

  it('holds the case that asks a flagged row: its row comes from the register by madeStandInRows, and it expects a flagged model and the record\'s standIn true', () => {
    expect(page.split('madeStandInRows(').length - 1).toBe(1);
    expect(/expect\(asked\.listed\.flaggedModels[^\n]*\)\.toBeGreaterThanOrEqual\(1\);/.test(page), 'the expect of a flagged model').toBe(true);
    expect(/expect\(asked\.record\.part\)\.toMatchObject\(\{ id: asked\.row\.id, inList: true, unit: asked\.row\.unit, standIn: true \}\);/.test(page), 'the expect of the record\'s standIn true').toBe(true);
  });

  it('holds that the case of a flagged row never ends green without asking: it counts on a row of the register, and no line of it leaves the case before its expects', () => {
    // The deputy's note n3725 of Dec 10, 2026 (his broken copy c6: an early end whose condition is always true, so
    // that the case says "nothing is asked" and is green on any page). The case has no early end: where the register
    // has no such row it fails. Held here by text, the presence of the lines and not their effect.
    const lines = page.split('\n');
    const first = lines.findIndex((line) => line.startsWith("  test('a part that is still a stand-in and is drawn as its made file says it is one:"));
    const last = lines.findIndex((line, at) => at > first && line === '  }, FLAGGED_TRIES);');
    expect(first >= 0 && last > first, 'the case, from its title to its end').toBe(true);
    const body = lines.slice(first, last + 1);
    // It fails where the register has no row to ask, and says what is then to be done.
    const counts = body.filter((line) => /^    expect\(rows\.length, '[^\n]*nothing left to ask[^\n]*the lead\\'s word[^\n]*'\)\.toBeGreaterThan\(0\);$/.test(line));
    expect(counts.length, 'the expect that the register has a row to ask').toBe(1);
    // The one line of the case that returns is the page's own, which hands the still's record back; nothing else
    // ends the case, so every run reaches its expects or fails before them.
    expect(body.filter((line) => /\breturn\b/.test(line)).map((line) => line.trim())).toEqual(['return window.showcase.still(v);']);
    // The count of rows is asked before any page is opened, and the four expects of the row asked stand after the last page.
    const at = (text: string): number => body.findIndex((line) => line.includes(text));
    expect(at('expect(rows.length, ') > 0 && at('expect(rows.length, ') < at('await openAt('), 'the count before the first page').toBe(true);
    for (const text of ['expect(asked, ', "expect(asked.record.listOf).toBe('draw');", 'expect(asked.listed.flaggedModels, ', 'expect(asked.record.part).toMatchObject(']) {
      expect(at(text) > at('await done(page);'), text).toBe(true);
    }
  });
});
