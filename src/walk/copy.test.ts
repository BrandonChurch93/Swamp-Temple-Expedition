// The copy a person can read is made from the data, and is never stale.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { COPY_FILE, makeCopy } from './copy-node.ts';
import { counts, linesOf, openPoints, renderCopy, SUBJECT_FILE } from './copy.ts';
import { readWalkSources } from './sources-node.ts';
import { buildWalkTable } from './table.ts';

const ROOT = resolve(__dirname, '..', '..');
const table = buildWalkTable(readWalkSources(ROOT));
const subject = readFileSync(resolve(ROOT, SUBJECT_FILE), 'utf8');

describe('the copy of the state table that a person can read', () => {
  it('is the one the data gives now: run `node src/walk/write-copy.mjs` when this fails', () => {
    // One writer: the script (write-copy.mjs) and this test take the text from the one function, `makeCopy`.
    const made = makeCopy(ROOT);
    expect(readFileSync(resolve(ROOT, COPY_FILE), 'utf8')).toBe(made);
    // Byte for byte, and not only as text.
    expect(readFileSync(resolve(ROOT, COPY_FILE)).equals(Buffer.from(made, 'utf8'))).toBe(true);
  });

  it('goes stale when a cue is moved to another row, whichever row and whichever cue', () => {
    const now = renderCopy(table, subject);
    const rowsOf = (t: typeof table) => t.areas.flatMap((a) => [...a.acts, ...a.mechanisms, ...a.setBacks, ...a.messages, ...a.beats]);
    const rows = rowsOf(table);
    let moved = 0;
    for (const [i, r] of rows.entries()) {
      for (const id of r.cues ?? []) {
        // The next row that does not name the cue takes it.
        const j = rows.findIndex((x, k) => k > i && !(x.cues ?? []).includes(id));
        const to = j < 0 ? rows.findIndex((x) => !(x.cues ?? []).includes(id)) : j;
        const changed = structuredClone(table);
        const there = rowsOf(changed);
        there[i].cues = there[i].cues!.filter((c) => c !== id);
        there[to].cues = [...(there[to].cues ?? []), id];
        expect(renderCopy(changed, subject), `${id} moved from ${i} to ${to}`).not.toBe(now);
        moved += 1;
      }
    }
    expect(moved).toBeGreaterThan(0);
  });

  it('goes stale when a row of the table changes', () => {
    const changed = structuredClone(table);
    changed.areas[0].states[0].what += ', changed';
    expect(renderCopy(changed, subject)).not.toBe(renderCopy(table, subject));
  });

  it('has one section an area, in route order', () => {
    const heads = renderCopy(table, subject).split('\n').filter((l) => l.startsWith('## Area '));
    expect(heads.map((h) => h.split(' ')[2])).toEqual(table.areas.map((a) => a.area));
    for (const [i, a] of table.areas.entries()) expect(heads[i]).toContain(a.name);
  });

  it('names every marked row as an open point, with its line in the kit\'s subject file', () => {
    const marks = table.areas.flatMap((a) => [...a.states, ...a.acts, ...a.mechanisms, ...a.setBacks, ...a.messages, ...a.beats].flatMap((r) => (r.open ? [r.open] : [])));
    expect(marks.length).toBeGreaterThan(0);
    const points = openPoints(table, subject).join('\n');
    const lines = subject.split('\n');
    for (const m of marks) {
      expect(points).toContain(m.reading);
      for (const at of linesOf(m, subject)) expect(lines[at - 1].length).toBeGreaterThan(0);
    }
    // A mark that names no line of the section is refused.
    expect(() => linesOf({ point: 'no such point', reading: '', ruled: false }, subject)).toThrow();
  });

  it('counts the rows it tells of', () => {
    const c = counts(table);
    for (const [k, v] of Object.entries(c)) expect(v, k).toBeGreaterThan(0);
    expect(renderCopy(table, subject)).toContain(`${c.states} states`);
  });
});
