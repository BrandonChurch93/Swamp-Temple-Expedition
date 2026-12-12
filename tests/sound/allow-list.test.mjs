// The allow list of the placing, pinned (audio/ALLOW-LIST.csv). The lead, Dec 11, 2026, 11:52 AM MT, as the deputy's
// note n4180 brought it: "An allow list lands as text: for each of the 57 rows the sha256 of its take in the private
// sound repo now, and that head. The command places only a hash on the list; a test pins it."
//
// This file reads text of this repo alone: the list, the ledger, the records and the sound list. It reads no file of
// the private sound repo and there is no network. A change of one letter of the list turns its first case red: the
// list is changed only with this pin, in one landing, on the lead's word.
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { rootPath } from '../../tools/lib/config.mjs';
import { fileLedger, OUTCOME } from '../../pipeline/sound/lib/ledger.mjs';
import { takesToPack } from '../../pipeline/sound/lib/pack.mjs';
import { ALLOW_COLUMNS, ALLOW_LIST_PATH, allowFaults, parseAllowList } from '../../pipeline/sound/lib/place.mjs';
import { LEDGER_PATH } from '../../pipeline/sound/sound.mjs';
import { cues } from './helpers.mjs';

// The pin: the sum of the list's own text, the head it names, and how many takes it holds.
const PINNED = Object.freeze({
  sha256: 'ad0ab12f3b60c80531ed479d2911bb7c555821a7bd9b2daca712eb5e232cf579',
  repo: 'Swamp-Temple-Expedition-Sound',
  head: 'c8d73c4453fb1e4f0c8ab2c2c0152dbcff73b688',
  takes: 57,
});
// The ten takes that stood mended in sfx/ship/ at that head: their lines carry the sum of that file as well.
const MENDED_AT_THE_HEAD = ['C05.1', 'C11.1', 'E11.1', 'E12.1', 'F09.1', 'H06.1', 'H15.1', 'H18.1', 'M10.1', 'M14.1'];
// The twelve rows of the ledger that the list leaves out, by row: nine clips of the tests, and three takes whose
// part of the record holds a FAILED line (pipeline/sound/lib/pack.mjs, takesToPack).
const TEST_CLIP_ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const FAILED_LINE_ROWS = [[10, 'A04.1'], [53, 'M02.1'], [55, 'M06.1']];

const text = readFileSync(rootPath(ALLOW_LIST_PATH), 'utf8');
const allow = parseAllowList(text);
const rows = fileLedger(rootPath(LEDGER_PATH)).read();
const recordOf = (id) => (existsSync(rootPath(`audio/records/${id}.md`)) ? readFileSync(rootPath(`audio/records/${id}.md`), 'utf8') : null);

describe('the allow list of the placing, audio/ALLOW-LIST.csv', () => {
  it('is pinned: its own text has the sum set here, it names the head set here, and it holds 57 takes', () => {
    expect(ALLOW_LIST_PATH).toBe('audio/ALLOW-LIST.csv');
    expect(createHash('sha256').update(text).digest('hex')).toBe(PINNED.sha256);
    expect(allow.faults).toEqual([]);
    expect(allow.repo).toBe(PINNED.repo);
    expect(allow.head).toBe(PINNED.head);
    expect(allow.rows.length).toBe(PINNED.takes);
    expect(text.split('\n').filter((l) => l !== '' && !l.startsWith('#'))[0]).toBe(ALLOW_COLUMNS.join(','));
    expect(text.endsWith('\n')).toBe(true);
  });

  it('is text of one form: one line a take, its id a word of the line, its sum as bought the first run of 64 hex digits', () => {
    const lines = text.split('\n').filter((l) => l !== '' && !l.startsWith('#')).slice(1);
    expect(lines.length).toBe(PINNED.takes);
    for (const [at, line] of lines.entries()) {
      const a = allow.rows[at];
      const sums = line.match(/\b[0-9a-f]{64}\b/g) ?? [];
      expect(line.split(',')[2]).toBe(a.take);
      expect(sums[0]).toBe(a.sha256);
      expect(sums.length).toBe(a.shipSha256 === null ? 1 : 2);
      if (a.shipSha256 !== null) expect(sums[1]).toBe(a.shipSha256);
    }
    // No line of the head holds a sum, so nothing but a take's line is read as one.
    for (const line of text.split('\n').filter((l) => l.startsWith('#'))) expect(line).not.toMatch(/[0-9a-f]{64}/);
    expect(new Set(allow.rows.map((r) => r.sha256)).size).toBe(PINNED.takes);
    expect(new Set(allow.rows.map((r) => r.take)).size).toBe(PINNED.takes);
  });

  it('every take of it stands kept in the row of the ledger it names, and is a take the ledger and the records let into a pack', () => {
    expect(allowFaults(allow, rows)).toEqual([]);
    for (const a of allow.rows) {
      expect(String(rows[a.row - 1].cue_file)).toBe(a.take);
      expect(rows[a.row - 1].outcome).toBe(OUTCOME.kept);
      expect(a.take).toMatch(/^[A-Z]\d\d\.\d+$/);
      expect(cues.cues.some((c) => c.id === a.cue)).toBe(true);
    }
    const { takes } = takesToPack({ rows, cues, recordOf });
    expect(allow.rows.map((r) => r.take).sort()).toEqual(takes.map((t) => t.id).sort());
    expect(allow.rows.map((r) => r.row)).toEqual([...allow.rows.map((r) => r.row)].sort((x, y) => x - y));
  });

  it('the ten takes mended at the head carry the sum of their file in ship, which is not the sum as bought; the other 47 carry none', () => {
    const mended = allow.rows.filter((r) => r.shipSha256 !== null);
    expect(mended.map((r) => r.take).sort()).toEqual(MENDED_AT_THE_HEAD);
    for (const r of mended) expect(r.shipSha256).not.toBe(r.sha256);
    expect(allow.rows.filter((r) => r.shipSha256 === null).length).toBe(47);
  });

  it('the twelve rows of the ledger it leaves out: rows 1 to 9, the clips of the tests, and rows 10, 53 and 55, each with a FAILED line', () => {
    const listed = new Set(allow.rows.map((r) => r.row));
    const out = rows.map((_r, at) => at + 1).filter((n) => !listed.has(n));
    expect(rows.length).toBe(69);
    expect(out).toEqual([...TEST_CLIP_ROWS, ...FAILED_LINE_ROWS.map(([n]) => n)]);
    const { leftOut } = takesToPack({ rows, cues, recordOf });
    const whyOf = (name) => leftOut.find((o) => o.name === name)?.why ?? '';
    for (const n of TEST_CLIP_ROWS) {
      const name = String(rows[n - 1].cue_file);
      expect(name).toMatch(/^(model-test|bracket-test)\//);
      expect(whyOf(name)).toContain('it goes in no pack');
    }
    for (const [n, take] of FAILED_LINE_ROWS) {
      expect(String(rows[n - 1].cue_file)).toBe(take);
      expect(whyOf(take)).toContain('FAILED');
    }
    expect(leftOut.length).toBe(12);
  });
});
