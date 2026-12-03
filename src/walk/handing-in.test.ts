// HANDING-IN.md is written by hand for the builders of the other folders. This holds it to the code: it is
// short, each line of contract.ts it cites holds the name it cites, and the states it lists as needing a place
// are those the table walks into by a place, no more and no fewer.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { buildWalkTable } from './table.ts';

const ROOT = resolve(__dirname, '..', '..');
const text = readFileSync(resolve(__dirname, 'HANDING-IN.md'), 'utf8');
const contract = readFileSync(resolve(__dirname, 'contract.ts'), 'utf8').split('\n');
const table = buildWalkTable(readWalkSources(ROOT));

/** The most lines the text may have: the lead's number for it, in words in the note that asked for it. */
const MOST_LINES = 60;

describe('HANDING-IN.md', () => {
  it('is short', () => {
    expect(text.trimEnd().split('\n').length).toBeLessThanOrEqual(MOST_LINES);
  });

  it('cites lines of contract.ts that hold the name it cites', () => {
    const cited = [...text.matchAll(/`contract\.ts` (\d+) to (\d+) \(`([^`]+)`\)/g)];
    expect(cited.length).toBeGreaterThanOrEqual(10);
    // Every mention of the file with a number is such a citation: none is left unchecked.
    expect([...text.matchAll(/`contract\.ts` \d/g)]).toHaveLength(cited.length);
    for (const [, from, to, name] of cited) {
      expect(Number(to), name).toBeLessThanOrEqual(contract.length);
      expect(Number(from), name).toBeLessThanOrEqual(Number(to));
      const lines = contract.slice(Number(from) - 1, Number(to)).join('\n');
      expect(lines.includes(name), `lines ${from} to ${to} of contract.ts do not hold \`${name}\``).toBe(true);
      // The lines begin at the name's own comment or line and end inside or at the end of what it names.
      expect(contract.slice(Number(from) - 1, Number(from) + 1).join('\n').includes(name) || /^\s*(\/\/|\/\*\*)/.test(contract[Number(from) - 1]), name).toBe(true);
    }
  });

  it('lists the states that need a place: every state the table walks into with no thing and no line, and no other', () => {
    const from = text.indexOf('**The places.**');
    const to = text.indexOf('**What moves.**');
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const listed = [...text.slice(from, to).matchAll(/`([a-z]+\.[A-Za-z0-9]+)`/g)].map((m) => m[1]).filter((id) => !id.endsWith('.ts'));
    const states = new Set(table.areas.flatMap((a) => a.states.map((s) => s.id)));
    for (const id of listed) expect(states.has(id), `\`${id}\` is no state of the table`).toBe(true);
    const needed = new Set(table.areas.flatMap((a) => a.acts).filter((a) => a.by === 'walker' && a.thing === undefined && a.line === undefined).map((a) => a.to));
    expect([...new Set(listed)].sort()).toEqual([...needed].sort());
    expect(new Set(listed).size).toBe(listed.length);
  });

  it('names functions that the files it names export', () => {
    for (const [file, names] of Object.entries({ 'timing.ts': ['spiderDropTicks', 'standingRiseMps', 'waterNext'], 'words.ts': ['wordsPlace'], 'logline.ts': ['logRunOf', 'swingAt', 'logShape'], 'state.ts': ['slotOf', 'floorAt', 'makeWorld', 'makeState', 'stepState'] })) {
      const source = readFileSync(resolve(__dirname, file), 'utf8');
      for (const name of names) {
        expect(text.includes(`\`${name}`), name).toBe(true);
        expect(new RegExp(`export (function|const) ${name}\\b`).test(source), `${file} exports no ${name}`).toBe(true);
      }
    }
  });
});
