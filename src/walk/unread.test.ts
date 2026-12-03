// Addendum 005, rule 18: a field of the table that nothing reads is a claim nothing checks. The fields that only
// the table's own making, the copy and the proofs read today are listed here as data, each with the folder whose
// code will read it. The list can only shrink: a field on it that has got a reader fails, and so does a field
// with no reader that is not on it. What is still on it at the gate of Phase 2 goes to the lead.
//
// A reader is found by the field's name (`.name`, or the name taken out of a row in braces), in every file of
// src/ that is not a test: in src/walk/ every file but those that make, print or prove the table; in another
// folder every file that names the walk's table at all. It is a search by name and not by type.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const SRC = resolve(__dirname, '..');
const HERE = relative(SRC, __dirname);
const TYPES = 'types.ts';
const TOP = 'WalkTable';
/** The files of src/walk/ that make, print or prove the table: what they read is no reading by the walk. */
const MAKERS = ['types.ts', 'table.ts', 'everywhere.ts', 'copy.ts', 'copy-node.ts', 'proofs.ts', 'areas/'];
/** What a file of another folder shows when it reads the walk's table. */
const NAMES_THE_TABLE = /\.table\b|walk\/(types|table)\.ts/;

/** Every field the table has and nothing reads yet, with the folder whose code will read it. */
const UNREAD: Record<string, string> = {
  // The end and the start of the walk, and the acts of the outline: the performer's walk is laid along them.
  'WalkTable.last': 'perform',
  'AreaRows.outline': 'perform',
  'AreaRows.optional': 'perform',
  'BeatRow.words': 'creatures',
  // The cues that no act carries: the start's, the beds, and those no event sets off.
  'WalkTable.start': 'sound',
  'WalkTable.beds': 'sound',
  'BedRow.starts': 'sound',
  'BedRow.ends': 'sound',
  'WalkTable.noEvent': 'sound',
  'WalkTable.cueNames': 'sound',
  'WalkTable.cueFile': 'sound',
  // The hands: the tools, and the words of the messages. (The rows of the hands' inputs are read by timing.ts since the times of addendum 006, rule 11.)
  'ToolRow.mustCarry': 'hands',
  'ToolRow.returnsTo': 'hands',
  'ToolRow.foundIn': 'hands',
  'ToolRow.foundArea': 'hands',
  'MessageRow.words': 'hands',
  'MessageRow.shows': 'hands',
  'MessageRow.clears': 'hands',
  // The units: the acts that change no state, what a mechanism changes, the room of a state, the unit of a point.
  'FreeRow.asks': 'scenes',
  'FreeRow.mechanism': 'scenes',
  'FreeRow.kit': 'scenes',
  'MechanismRow.changes': 'scenes',
  'StateRow.room': 'scenes',
  'SetBackRow.pointUnit': 'scenes',
  // The open marks are for a person: the copy prints them as open points, and no code steps by them.
  'OpenMark.reading': 'walk',
  'OpenMark.ruled': 'walk',
  'OpenMark.where': 'walk',
  'StateRow.open': 'walk',
  'ActRow.open': 'walk',
  'MechanismRow.open': 'walk',
  'SetBackRow.open': 'walk',
  'MessageRow.open': 'walk',
  'BeatRow.open': 'walk',
  'FreeRow.open': 'walk',
  'BedRow.open': 'walk',
};

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = resolve(dir, name);
    if (statSync(path).isDirectory()) return filesUnder(path);
    return /\.ts$/.test(name) && !/\.test\.ts$/.test(name) && !/\.d\.ts$/.test(name) ? [path] : [];
  });
}

/** The fields of the interfaces of types.ts that the table is made of: `Row.field`, and `Row.field.inner` for a field written out in braces. */
function fieldsOfTheTable(): string[] {
  const lines = readFileSync(resolve(__dirname, TYPES), 'utf8').split('\n');
  const fields = new Map<string, string[]>();
  const body = new Map<string, string>();
  let at: string | null = null;
  let inner: string | null = null;
  for (const line of lines) {
    const head = /^export interface (\w+)/.exec(line);
    if (head) { at = head[1]; fields.set(at, []); body.set(at, ''); inner = null; continue; }
    if (at === null) continue;
    if (line === '}') { at = null; continue; }
    body.set(at, `${body.get(at)}\n${line}`);
    const top = /^ {2}(\w+)\??:/.exec(line);
    if (top) {
      fields.get(at)!.push(top[1]);
      inner = /\{\s*$/.test(line) ? top[1] : null;
      // A field written out on its own line: `start: { what: string; cues: string[] };`
      const own = /^ {2}\w+\??: \{ (.+) \};?$/.exec(line);
      if (own) for (const m of own[1].matchAll(/(\w+)\??:/g)) fields.get(at)!.push(`${top[1]}.${m[1]}`);
      continue;
    }
    if (/^ {2}\};?$/.test(line)) { inner = null; continue; }
    const deep = /^ {4}(\w+)\??:/.exec(line);
    if (deep && inner) fields.get(at)!.push(`${inner}.${deep[1]}`);
  }
  // The interfaces the table is made of: those its top names, and those they name.
  const made = new Set<string>([TOP]);
  for (const name of made) for (const other of fields.keys()) if (new RegExp(`\\b${other}\\b`).test(body.get(name) ?? '')) made.add(other);
  return [...made].flatMap((name) => fields.get(name)!.map((f) => `${name}.${f}`));
}

/** The files that may read the table, with their text. */
function readers(): { file: string; text: string }[] {
  return filesUnder(SRC).map((path) => ({ file: relative(SRC, path), text: readFileSync(path, 'utf8') })).filter(({ file, text }) => {
    if (file.startsWith(`${HERE}/`)) return !MAKERS.some((m) => file.slice(HERE.length + 1).startsWith(m));
    return NAMES_THE_TABLE.test(text);
  });
}

/** The first file that reads a field of this name, or null. */
function readerOf(field: string, files: { file: string; text: string }[]): string | null {
  const name = field.split('.').at(-1)!;
  const read = [
    new RegExp(`\\.${name}\\b(?!\\s*=[^=>])`),
    new RegExp(`\\b(const|let)\\s*\\{[^}=]*\\b${name}\\b[^}=]*\\}\\s*=`),
    new RegExp(`\\(\\{[^})]*\\b${name}\\b[^})]*\\}[^)]*\\)\\s*=>`),
  ];
  return files.find(({ text }) => read.some((r) => r.test(text)))?.file ?? null;
}

describe('the fields of the table that nothing reads yet (addendum 005, rule 18)', () => {
  const fields = fieldsOfTheTable();
  const files = readers();
  const unread = fields.filter((f) => readerOf(f, files) === null);

  it('finds the table\'s fields and the files that may read them', () => {
    expect(fields.length).toBeGreaterThan(Object.keys(UNREAD).length);
    expect(fields).toContain(`${TOP}.numbers.dropFarM`);
    expect(files.map((f) => f.file)).toContain(`${HERE}/state.ts`);
    expect(files.map((f) => f.file)).not.toContain(`${HERE}/copy.ts`);
    // The search finds a reader where there is one: the walk reads the point of a set-back.
    expect(readerOf('SetBackRow.point', files)).not.toBeNull();
  });

  it('a field on the list that has got a reader comes off the list', () => {
    const got = Object.keys(UNREAD).flatMap((f) => { const by = readerOf(f, files); return by === null ? [] : [`${f} is read in src/${by}: take it off the list in src/walk/unread.test.ts`]; });
    expect(got).toEqual([]);
  });

  it('a field that nothing reads is on the list, and the list names no field the table does not have', () => {
    expect(unread.filter((f) => !Object.hasOwn(UNREAD, f)).map((f) => `${f} has no reader and is not on the list`)).toEqual([]);
    expect(Object.keys(UNREAD).filter((f) => !fields.includes(f)).map((f) => `${f} is no field of the table`)).toEqual([]);
  });

  it('names for each the folder whose code will read it', () => {
    const folders = readdirSync(SRC).filter((name) => statSync(resolve(SRC, name)).isDirectory());
    const planned = ['scenes', 'hands', 'creatures', 'perform', 'sound'];
    for (const [field, folder] of Object.entries(UNREAD)) expect(folders.includes(folder) || planned.includes(folder), `${field}: ${folder}`).toBe(true);
  });
});
