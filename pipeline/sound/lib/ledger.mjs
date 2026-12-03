// The ledger, audio/LEDGER.csv: one row a call (kit/12-SOUND.md, 5. Spending).
// The one rule for every paid call lives in buy.mjs; this file reads, adds up and writes the rows.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const COLUMNS = Object.freeze(['time_mt', 'cue_file', 'model', 'seconds', 'loop', 'planned_credits', 'charged_credits', 'running_total', 'outcome', 'note']);

// What a row's outcome may say.
export const OUTCOME = Object.freeze({ open: 'open', kept: 'kept', refused: 'refused, nothing charged', failed: 'failed call', cutOff: 'cut off' });
// A note that begins a stop: while a row carries it, nothing more is bought.
export const STOP_MARK = 'STOP:';

const quote = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

function parseLine(line) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; } else if (ch === '"') quoted = false; else cur += ch;
    } else if (ch === '"') quoted = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
}

export function parseLedger(text) {
  const lines = text.split('\n').filter((l) => l.trim() !== '');
  if (!lines.length) return [];
  const head = parseLine(lines[0]);
  if (head.join(',') !== COLUMNS.join(',')) throw new Error('the ledger does not begin with its own columns');
  return lines.slice(1).map((l) => Object.fromEntries(parseLine(l).map((v, i) => [COLUMNS[i], v])));
}

export function ledgerText(rows) {
  return `${[COLUMNS.join(','), ...rows.map((r) => COLUMNS.map((c) => quote(r[c])).join(','))].join('\n')}\n`;
}

export const isOpen = (row) => String(row.charged_credits ?? '') === '';

// What a row counts for: what was charged, or the planned credits while the charge is not written.
export const rowCredits = (row) => Number(isOpen(row) ? row.planned_credits : row.charged_credits);

// The running total for this project: every row at what it counts for.
export const runningTotal = (rows) => rows.reduce((t, r) => t + rowCredits(r), 0);

// Writes each row's running total anew, top to bottom.
export function withTotals(rows) {
  let total = 0;
  return rows.map((r) => { total += rowCredits(r); return { ...r, running_total: String(total) }; });
}

// The rows add up: each running total is the sum so far, and no row is still open.
export function ledgerFaults(rows) {
  const faults = [];
  let total = 0;
  rows.forEach((r, i) => {
    total += rowCredits(r);
    if (Number(r.running_total) !== total) faults.push(`row ${i + 1}: the running total reads ${r.running_total}, the rows add up to ${total}`);
    if (isOpen(r)) faults.push(`row ${i + 1}: planned credits and no credits charged`);
  });
  return faults;
}

// The ledger as a file.
export function fileLedger(path) {
  return {
    read: () => (existsSync(path) ? parseLedger(readFileSync(path, 'utf8')) : []),
    write: (rows) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, ledgerText(withTotals(rows))); },
  };
}
