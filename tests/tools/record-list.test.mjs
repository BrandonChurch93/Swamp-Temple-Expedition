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

  // What the scan takes for a written key `standIns` on a line of a tool: three forms, read by the scan below and
  // held one by one, on lines of this test's own, by the case after it.
  // A written key `standIns`, whatever stands to its right: `standIns: <anything>`, bare or in quotes, `.standIns = <anything>`,
  // and the name in brackets, in either quote or in backticks: `record['standIns'] = <anything>`, `` record[`standIns`] = <anything> ``.
  const writes = /(^|[\s{(,])['"]?standIns['"]?\s*:|(\.standIns|\[\s*['"`]standIns['"`]\s*\])\s*=(?!=)/;
  // The same key written by its bare name inside an object, first or after a comma: the shorthand `{ standIns }`,
  // `, standIns,`, on a line of its own too, alone or spread (`...standIns`). Never a template's `${standIns}`.
  const byName = /(^|,|(?<!\$)\{)\s*(\.\.\.)?standIns\s*(,|\}|$)/;
  // The same key in brackets inside an object, in either quote or in backticks: `{ ['standIns']: <anything> }`,
  // `{ ["standIns"]: <anything> }`, `` { [`standIns`]: <anything> } `` (the lead's ruling of Dec 10, 2026, 1:32 AM MT, point 3).
  const inBrackets = /\[\s*['"`]standIns['"`]\s*\]\s*:/;
  // WHAT NO SCAN OF TEXT CATCHES, this one or another: a key made of pieces (`['stand' + 'Ins']`; a template with a
  // hole, `` [`stand${rest}`] ``); a key held in a variable or handed in (`[key]`, `Object.defineProperty(record, key, ...)`);
  // a key that comes in with another object (`...rest`, `Object.assign(record, rest)`) or out of a text (`JSON.parse`).
  // The guard for those is the reader, which refuses a record whose proof does not agree (the lead's ruling 7 b (2)
  // of Dec 10, 2026); this scan is the second net, not the first.
  // What this scan does not look at, though text could: a file that is no .mjs right under tools/ or tools/lib/.
  // The name handed in as a quoted argument (`Object.defineProperty(record, 'standIns', ...)`, `Reflect.set`,
  // `Object.fromEntries`) is looked at by the last case of this file, on its own.
  /** Whether a line writes the key, in one of the three forms, and is no comment. */
  const writesKey = (line) => (writes.test(line) || byName.test(line) || inBrackets.test(line)) && !/^\s*(\/\/|\*)/.test(line);

  it('is beside every list of stand-ins a tool writes into a record: no file under tools/ writes `standIns:` with no `listOf` on the same line or the three after it', () => {
    const files = [...readdirSync(rootPath('tools')).filter((f) => f.endsWith('.mjs')).map((f) => ['tools', f]), ...readdirSync(rootPath('tools', 'lib')).filter((f) => f.endsWith('.mjs')).map((f) => ['tools', 'lib', f])];
    expect(files.length).toBeGreaterThan(10);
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
        if (!writesKey(line)) return;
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

  it('takes for a written key the name in backticks inside brackets too, beside the forms of before; never a read, a comment or a template\'s hole; and what no scan of text catches it does not catch', () => {
    const caught = [
      // In backticks inside brackets: a key of an object, on one line or on a line of its own, and an assignment.
      'export const rowOf = (list) => ({ [`standIns`]: list });',
      '    [`standIns`]: session.info.standIns ?? [],',
      '  return { made, [ `standIns` ] : list };',
      'record[`standIns`] = list;',
      // The forms of before.
      "  return { made, ['standIns']: list };",
      '  return { made, ["standIns"]: list };',
      "record['standIns'] = list;",
      'record["standIns"] = list;',
      'record.standIns = list;',
      '    standIns: info.standIns,',
      "  const record = { 'standIns': list };",
      '  return { made, standIns };',
      '    standIns,',
      '  return { made, ...standIns };',
    ];
    for (const line of caught) expect(writesKey(line), line).toBe(true);
    const passed = [
      // Reads, in each way of naming the key; a comparison; a template's hole; comments.
      'const list = record[`standIns`];',
      'if (record[`standIns`] === null) return null;',
      'if (record[`standIns`] == null) return null;',
      "const list = record['standIns'];",
      '  const n = record.standIns.length;',
      '  if (record.standIns === undefined) return;',
      '  say(`${standIns} stand-in parts`);',
      '// return { made, [`standIns`]: list };',
      ' * { [`standIns`]: list } is a written key',
    ];
    for (const line of passed) expect(writesKey(line), line).toBe(false);
    // What no scan of text catches (the comment above): each of these may write the key, and none is seen.
    const unseen = [
      "  return { made, ['stand' + 'Ins']: list };",
      '  return { made, [`stand${rest}`]: list };',
      '  return { made, [key]: list };',
      '  Object.defineProperty(record, key, { value: list });',
      '  return { made, ...rest };',
      '  Object.assign(record, rest);',
      '  const record = JSON.parse(text);',
    ];
    for (const line of unseen) expect(writesKey(line), line).toBe(false);
  });

  // The name handed in as a quoted argument (the lead's ruling of Dec 10, 2026, 2:28 AM MT, point b): the key is
  // written by a call that takes its name as a text, in either quote or in backticks, with what is written after it:
  // `Object.defineProperty(record, 'standIns', { value })`, `Reflect.set(record, 'standIns', list)`, a pair of
  // `Object.fromEntries([['standIns', list]])` or of a Map, on the call's own line or on a line of its own. By its
  // form, whatever the call is named: the name in quotes after `(`, `,`, `[` or the line's start, and a comma after it.
  const asArgument = /(^|[(,[])\s*['"`]standIns['"`]\s*,/;
  /** Whether a line hands the key's name in as a quoted argument with another after it, and is no comment. */
  const handsInKey = (line) => asArgument.test(line) && !/^\s*(\/\/|\*)/.test(line);

  it('is never handed in by its name in quotes: no file under tools/ names the key `standIns` as a quoted argument with another after it (defineProperty, Reflect.set, a pair of fromEntries)', () => {
    const caught = [
      "  Object.defineProperty(record, 'standIns', { value: list, enumerable: true });",
      '  Object.defineProperty(record, "standIns", { value: list, enumerable: true });',
      '  Reflect.defineProperty(record, `standIns`, { value: list, enumerable: true });',
      "  Reflect.set(record, 'standIns', list);",
      '  Reflect.set( record , "standIns" , list );',
      "  const record = Object.fromEntries([['made', made], ['standIns', list]]);",
      '  return { made, ...Object.fromEntries([["standIns", list]]) };',
      '  const record = Object.fromEntries(new Map([[`standIns`, list]]));',
      "  const record = Object.fromEntries(new Map().set('standIns', list));",
      // On a line of its own, where the call is broken over lines.
      "    'standIns',",
      "    ['standIns', session.info.standIns ?? []],",
    ];
    for (const line of caught) expect(handsInKey(line), line).toBe(true);
    // Each of them is a line the scan of written keys above does not see: this case alone holds it.
    for (const line of caught) expect(writesKey(line), line).toBe(false);
    const passed = [
      // The name as the last argument or alone: a question asked of a record, a read, no write.
      "  if (!Object.hasOwn(record, 'standIns')) return null;",
      "  const list = Reflect.get(record, 'standIns');",
      "  if ('standIns' in record) return record.standIns;",
      "const list = record['standIns'];",
      'const list = record[`standIns`];',
      // No quote round the name; a template's hole; comments.
      '  return rowOf(record, standIns, list);',
      '  say(`${standIns}, of ${parts} parts`);',
      "// Object.defineProperty(record, 'standIns', { value: list });",
      " * Reflect.set(record, 'standIns', list) writes the key",
    ];
    for (const line of passed) expect(handsInKey(line), line).toBe(false);
    // What this case does not catch, as no scan of text does (the comment above the scan): the name made of pieces
    // or held in a variable, and the name as the last of a list that a later line turns into keys.
    const unseen = [
      "  Object.defineProperty(record, 'stand' + 'Ins', { value: list });",
      '  Object.defineProperty(record, key, { value: list });',
      '  Reflect.set(record, key, list);',
      '  const record = Object.fromEntries(pairs);',
      "  const record = Object.fromEntries(['made', 'standIns'].map((key) => [key, values[key]]));",
    ];
    for (const line of unseen) expect(handsInKey(line), line).toBe(false);

    // The files the scan above reads, every line: none hands the name in so. A read of that form, if one ever
    // comes, is named here by its file and its whole text, as the scan's reads are.
    const files = [...readdirSync(rootPath('tools')).filter((f) => f.endsWith('.mjs')).map((f) => ['tools', f]), ...readdirSync(rootPath('tools', 'lib')).filter((f) => f.endsWith('.mjs')).map((f) => ['tools', 'lib', f])];
    expect(files.length).toBeGreaterThan(10);
    const handedIn = [];
    for (const parts of files) {
      read(...parts).split('\n').forEach((line, at) => {
        if (handsInKey(line)) handedIn.push(`${parts.join('/')}:${at + 1}: ${line.trim()}`);
      });
    }
    expect(handedIn).toEqual([]);
  });
});
