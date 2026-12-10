// Tests of the word a record says of the state its list is of (`listOf`; the lead's rulings of Dec 9, 2026, 10:51
// and 10:59 PM MT; tools/lib/record-list.mjs). The page's own file is src/capture/record-list.ts: the tools write the
// same key with the same words. No page is opened.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { rootPath } from '../../tools/lib/config.mjs';
import { recordOf } from '../../tools/lib/capture.mjs';
import { LIST_OF, listOfDrawn, listOfSaid } from '../../tools/lib/record-list.mjs';

const read = (...parts) => readFileSync(rootPath(...parts), 'utf8');
const list = [{ part: 'a.post', unit: 'a unit', pieces: 1 }];
const rows = [{ part: 'a.post', unit: 'a unit', pieces: 1, models: 0, flaggedModels: 0, sheets: 0 }];
/** A session as tools/lib/capture.mjs holds one, as far as recordOf reads it: the page's answers as it opened. */
const session = (standIns) => ({ info: { hashes: {}, versions: {}, graphics: {}, seed: 1, scene: { name: 'world' }, standIns }, browser: 'a browser' });

describe('the word a record says of its list', () => {
  it('is the page\'s own: the same key and the same three values as src/capture/record-list.ts', () => {
    const page = read('src', 'capture', 'record-list.ts');
    const said = /^export const LIST_OF = \{([^}]*)\} as const;$/m.exec(page);
    expect(said).not.toBe(null);
    const ofPage = Object.fromEntries([...said[1].matchAll(/(\w+): '([^']*)'/g)].map((m) => [m[1], m[2]]));
    expect(LIST_OF).toEqual(ofPage);
    expect(LIST_OF).toEqual({ draw: 'draw', opening: 'opening', tick: 'tick' });
    expect(Object.isFrozen(LIST_OF)).toBe(true);
    // The key itself, as the page writes it into its record of a draw.
    expect(page).toContain("return { listOf: LIST_OF.draw, standIns: drawer.standInParts(), partsOfList: drawer.countsOfList() };");
    expect(page).toContain("return { listOf: LIST_OF.opening };");
  });

  it('reads a record without the word, or with a word that is none of the three, as the page as it opened', () => {
    for (const holder of [{}, { listOf: undefined }, { listOf: null }, { listOf: 'Draw' }, { listOf: 'the draw' }, { listOf: 1 }, { listOf: ['draw'] }, null, undefined, 'draw', ['draw']]) {
      expect(listOfSaid(holder), JSON.stringify(holder)).toBe('opening');
    }
    expect(listOfSaid({ listOf: 'draw' })).toBe('draw');
    expect(listOfSaid({ listOf: 'opening' })).toBe('opening');
    expect(listOfSaid({ listOf: 'tick' })).toBe('tick');
  });

  it('takes the list of a draw from the page\'s record only where the record says draw and holds its rows', () => {
    expect(listOfDrawn({ listOf: 'draw', standIns: list, partsOfList: rows })).toEqual({ parts: rows, standIns: list });
    expect(listOfDrawn({ listOf: 'draw', partsOfList: rows })).toEqual({ parts: rows, standIns: null });
    // A frame of a take, a page from before the word, a word that is not draw, rows that are no list: nothing is taken.
    for (const drawn of [{ listOf: 'opening' }, { listOf: 'opening', standIns: list, partsOfList: rows }, { listOf: 'tick', standIns: list, partsOfList: rows }, { standIns: list, partsOfList: rows }, { listOf: 'draw', standIns: list }, { listOf: 'draw', standIns: list, partsOfList: null }, {}, null, undefined]) {
      expect(listOfDrawn(drawn), JSON.stringify(drawn)).toBe(null);
    }
  });
});

describe('the word in the records the tools write', () => {
  it('stands beside the list recordOf copies from the page as it opened, and says opening: the records of seq, budget and determinism', () => {
    const record = recordOf(session(list), { tool: 'seq' });
    expect(record.standIns).toEqual(list);
    expect(record.listOf).toBe('opening');
    // Said also where the page gave no list: nothing in such a record is of a draw.
    expect(recordOf(session(undefined), {}).listOf).toBe('opening');
    // A tool that holds the list of a draw hands it in with its own word, and that one stands.
    const ofDraw = recordOf(session(list), { standIns: [], listOf: 'draw' });
    expect(ofDraw).toMatchObject({ standIns: [], listOf: 'draw' });
  });

  it('is written by recordOf alone for seq, budget and determinism: each calls it and hands in no list and no word of its own', () => {
    for (const tool of ['seq.mjs', 'budget.mjs', 'determinism.mjs']) {
      const source = read('tools', tool);
      const calls = [...source.matchAll(/recordOf\(session, \{([^\n]*)\n/g)];
      expect(calls.length, tool).toBeGreaterThan(0);
      for (const call of calls) {
        expect(call[1], tool).not.toMatch(/standIns|listOf/);
      }
      expect(source, tool).not.toMatch(/standIns\s*:/);
      // The word on no line of the tool at all: a call's second line, or a record put together away from the call, holds none.
      expect(source, tool).not.toMatch(/listOf/);
    }
  });

  it('is beside every list of stand-ins a tool writes into a record: no file under tools/ writes `standIns:` with no `listOf` on the same line or the three after it', () => {
    const files = [...readdirSync(rootPath('tools')).filter((f) => f.endsWith('.mjs')).map((f) => ['tools', f]), ...readdirSync(rootPath('tools', 'lib')).filter((f) => f.endsWith('.mjs')).map((f) => ['tools', 'lib', f])];
    expect(files.length).toBeGreaterThan(10);
    // A written key `standIns`, whatever stands to its right: `standIns: <anything>`, bare or in quotes, and `.standIns = <anything>`.
    const writes = /(^|[\s{(,])['"]?standIns['"]?\s*:|(\.standIns|\[['"]standIns['"]\])\s*=(?!=)/;
    // The same key written by its bare name inside an object, first or after a comma: the shorthand `{ standIns }`,
    // `, standIns,`, on a line of its own too, alone or spread (`...standIns`). Never a template's `${standIns}`.
    const byName = /(^|,|(?<!\$)\{)\s*(\.\.\.)?standIns\s*(,|\}|$)/;
    // The same key in brackets inside an object, in either quote: `{ ['standIns']: <anything> }`, `{ ["standIns"]: <anything> }`.
    const inBrackets = /\[\s*['"]standIns['"]\s*\]\s*:/;
    // A key made of pieces or held in a variable cannot be caught by text: the guard for it is the reader, which refuses a record whose proof does not agree (the lead's ruling 7 b (2) of Dec 10, 2026); this scan is the second net, not the first.
    // The lines that hold the bare name so and are reads, one by one, each by its file and its whole text: the gate's
    // answer to "does a stand-in show at this stop", held in a variable of that name and spread into a row of the gate.
    const readsByName = [
      ['tools/lib/gate-core.mjs', "return [{ line: lines[0], ...standIns }, { line: lines[1], ...delivered }];"],
    ];
    // The lines that hold the key and write no list into a record, one by one, each by its file and its whole text:
    // the list a still was drawn from, handed on to the tool that asked (no record); and the two rows the parts tool
    // keeps of a record it has READ (a still of a view; a still of the world at a unit's preset).
    const noRecordWrites = [
      ['tools/lib/record-list.mjs', "return { parts: drawn.partsOfList, standIns: Array.isArray(drawn.standIns) ? drawn.standIns : null };"],
      ['tools/lib/parts-core.mjs', "if (named(settings.views[view]) && record.view.ofState === true && listOfSaid(record) === LIST_OF.draw) kept.push({ file, unit: settings.views[view], kind: `a still of the view ${view}, drawn in the state the view names`, made: record.made, standIns: record.standIns, drawnAt });"],
      ['tools/lib/parts-core.mjs', "kept.push({ file, unit: record.drawn.preset, kind: `a still of the world at the preset ${record.drawn.preset}, no tick asked for`, listSays: 'the list read is of the page as it opened, not of the frame\\'s own draw', made: record.made, standIns: record.standIns, drawnAt });"],
    ];
    const bare = [];
    const passedOver = [];
    const readOver = [];
    let written = 0;
    for (const parts of files) {
      const lines = read(...parts).split('\n');
      lines.forEach((line, at) => {
        // A written key of any right-hand side, by its bare name or in brackets, not a read (`record.standIns`) and not a comment.
        if (!(writes.test(line) || byName.test(line) || inBrackets.test(line)) || /^\s*(\/\/|\*)/.test(line)) return;
        const named = noRecordWrites.findIndex(([file, text]) => file === parts.join('/') && text === line.trim());
        if (named !== -1) { passedOver.push(named); return; }
        const namedRead = readsByName.findIndex(([file, text]) => file === parts.join('/') && text === line.trim());
        if (namedRead !== -1) { readOver.push(namedRead); return; }
        written += 1;
        if (!/listOf/.test(lines.slice(at, at + 4).join('\n'))) bare.push(`${parts.join('/')}:${at + 1}`);
      });
    }
    // Each named line stands in its file, once; a name that fits no line any more is red here.
    expect(passedOver.sort((a, b) => a - b)).toEqual([0, 1, 2]);
    expect(readOver.sort((a, b) => a - b)).toEqual([0]);
    expect(written).toBe(2);
    expect(bare).toEqual([]);
  });
});
