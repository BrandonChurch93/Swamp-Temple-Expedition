// Tests of the ledger as a file (pipeline/sound/lib/ledger.mjs): what is written is what is read,
// the rows add up, and a row with planned credits and no charge counts for its planned credits.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COLUMNS, OUTCOME, fileLedger, isOpen, ledgerFaults, ledgerText, parseLedger, runningTotal, withTotals } from '../../pipeline/sound/lib/ledger.mjs';
import { workDir } from './helpers.mjs';

const row = (fields) => Object.fromEntries(COLUMNS.map((c) => [c, fields[c] ?? '']));

describe('the ledger', () => {
  it('reads back what it wrote, commas, quotes and all', () => {
    const path = join(workDir(), 'audio', 'LEDGER.csv');
    const ledger = fileLedger(path);
    expect(ledger.read()).toEqual([]);
    const rows = [
      row({ time_mt: 'Dec 3, 2026, 1:00 AM MT', cue_file: 'a.1', planned_credits: '17', charged_credits: '16', outcome: OUTCOME.kept, note: 'a note, with a comma and "words"' }),
      row({ time_mt: 't', cue_file: 'b.1', planned_credits: '28', charged_credits: '0', outcome: OUTCOME.refused, note: 'HTTP 400' }),
    ];
    ledger.write(rows);
    const back = ledger.read();
    expect(back.map((r) => r.note)).toEqual(rows.map((r) => r.note));
    expect(back.map((r) => r.running_total)).toEqual(['16', '16']);
    expect(readFileSync(path, 'utf8').split('\n')[0]).toBe(COLUMNS.join(','));
    expect(parseLedger(ledgerText(back))).toEqual(back);
    expect(ledgerFaults(back)).toEqual([]);
  });

  it('counts a row with no charge at its planned credits, and names it as a fault until it is closed', () => {
    const rows = withTotals([
      row({ cue_file: 'a.1', planned_credits: '17', charged_credits: '16' }),
      row({ cue_file: 'b.1', planned_credits: '28', charged_credits: '' }),
    ]);
    expect(isOpen(rows[1])).toBe(true);
    expect(isOpen(rows[0])).toBe(false);
    expect(runningTotal(rows)).toBe(44);
    expect(ledgerFaults(rows).join(' ')).toMatch(/row 2: planned credits and no credits charged/);
  });

  it('names a running total that does not add up', () => {
    const rows = withTotals([row({ cue_file: 'a.1', planned_credits: '17', charged_credits: '17' }), row({ cue_file: 'b.1', planned_credits: '28', charged_credits: '28' })]);
    rows[1].running_total = '40';
    expect(ledgerFaults(rows).join(' ')).toMatch(/row 2: the running total reads 40, the rows add up to 45/);
    expect(() => parseLedger('a,b,c\n1,2,3\n')).toThrow(/does not begin with its own columns/);
  });
});
