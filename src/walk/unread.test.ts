// Addendum 005, rule 18: a field of the table that nothing reads is a claim nothing checks. The fields that only
// the table's own making, the copy and the proofs read today are listed here as data, each with the folder whose
// code will read it. A field with no reader that is not on the list fails, and so does a field on the list that
// the walk itself has come to read. What is still on it at the gate of Phase 2 goes to the lead.
//
// Another folder that comes to read a field on the list breaks nothing here (the lead's note of Dec 3, 2026,
// 3:18 AM MT: four folders went round the list rather than read a field on it, since they may not edit this
// file). Its entry is then stale, and the walk's builder takes it off at the next merge of `main`: run with
// WALK_UNREAD=strict, this file fails on every stale entry and names the file that reads the field.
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
  'AreaRows.optional': 'perform',
  'BeatRow.words': 'creatures',
  // The start's cues: the landing's scene sets them off at the bow, as the walk begins (timing.ts, beginsWalk).
  'WalkTable.start': 'scenes',
  // The cues that no act carries: the beds, and those no event sets off.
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

/** What is wrong with a list, one line a fault, by kind. Only `stale` is no fault of a plain run. */
function faultsOf(list: Record<string, string>, fields: string[], files: { file: string; text: string }[]) {
  const own = files.filter(({ file }) => file.startsWith(`${HERE}/`));
  const others = files.filter(({ file }) => !file.startsWith(`${HERE}/`));
  const by = (from: { file: string; text: string }[], say: string) => Object.keys(list).flatMap((f) => { const file = readerOf(f, from); return file === null ? [] : [`${f} is read in src/${file}: ${say}`]; });
  return {
    /** A field on the list that the walk itself reads. */
    walkReads: by(own, 'take it off the list in src/walk/unread.test.ts'),
    /** A field on the list that another folder reads: stale, and taken off at the next merge of `main`. */
    stale: by(others, 'the walk\'s builder takes it off the list at the next merge'),
    /** A field that nothing reads and the list does not name. */
    missing: fields.filter((f) => readerOf(f, files) === null && !Object.hasOwn(list, f)).map((f) => `${f} has no reader and is not on the list`),
    /** A name on the list that is no field of the table. */
    noField: Object.keys(list).filter((f) => !fields.includes(f)).map((f) => `${f} is no field of the table`),
  };
}

describe('the fields of the table that nothing reads yet (addendum 005, rule 18)', () => {
  const fields = fieldsOfTheTable();
  const files = readers();
  const faults = faultsOf(UNREAD, fields, files);

  it('finds the table\'s fields and the files that may read them', () => {
    expect(fields.length).toBeGreaterThan(Object.keys(UNREAD).length);
    expect(fields).toContain(`${TOP}.numbers.dropFarM`);
    expect(files.map((f) => f.file)).toContain(`${HERE}/state.ts`);
    expect(files.map((f) => f.file)).not.toContain(`${HERE}/copy.ts`);
    // The search finds a reader where there is one: the walk reads the point of a set-back.
    expect(readerOf('SetBackRow.point', files)).not.toBeNull();
  });

  it('a field on the list that the walk itself has come to read comes off the list', () => {
    expect(faults.walkReads).toEqual([]);
  });

  it('a field that nothing reads is on the list, and the list names no field the table does not have', () => {
    expect(faults.missing).toEqual([]);
    expect(faults.noField).toEqual([]);
  });

  it('names for each the folder whose code will read it', () => {
    const folders = readdirSync(SRC).filter((name) => statSync(resolve(SRC, name)).isDirectory());
    const planned = ['scenes', 'hands', 'creatures', 'perform', 'sound'];
    for (const [field, folder] of Object.entries(UNREAD)) expect(folders.includes(folder) || planned.includes(folder), `${field}: ${folder}`).toBe(true);
  });

  it('another folder that comes to read a field on the list breaks nothing here; the walk that does is told', () => {
    const theirs = Object.entries(UNREAD).filter(([, folder]) => folder !== HERE);
    expect(theirs.length).toBeGreaterThan(0);
    const made = (folder: string, field: string) => ({ file: `${folder}/made-up.ts`, text: `const row = world.table.areas[0];\nconst got = row.${field.split('.').at(-1)!};\n` });
    for (const [field, folder] of theirs) {
      // A made-up file of the folder the list names, that names the walk's table and reads the field of a row.
      const read = faultsOf(UNREAD, fields, [made(folder, field)]);
      expect(read.walkReads, field).toEqual([]);
      expect(read.stale.some((line) => line.startsWith(`${field} is read in src/${folder}/made-up.ts`)), field).toBe(true);
      // The same line in a file of the walk is a fault, as it was.
      const mine = faultsOf(UNREAD, fields, [made(HERE, field)]);
      expect(mine.walkReads.some((line) => line.startsWith(`${field} is read in src/${HERE}/made-up.ts`)), field).toBe(true);
    }
    // With every one of them read by its folder, the tree of today has no fault.
    const all = faultsOf(UNREAD, fields, [...files, ...theirs.map(([field, folder]) => made(folder, field))]);
    expect([all.walkReads, all.missing, all.noField]).toEqual([[], [], []]);
    // And a field that loses its reader and is not on the list is a fault, whoever read it.
    const { [theirs[0][0]]: _gone, ...shorter } = UNREAD;
    expect(faultsOf(shorter, fields, files).missing).toEqual([`${theirs[0][0]} has no reader and is not on the list`]);
  });

  // The walk's builder runs this at every merge of `main` (WALK_UNREAD=strict), and takes off what it names.
  if (process.env.WALK_UNREAD === 'strict') {
    it('the list holds no field that another folder reads', () => {
      expect(faults.stale).toEqual([]);
    });
  }
});
