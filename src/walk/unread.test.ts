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
// A reader is found by type (the lead's ruling of Dec 3, 2026, 7:25 AM MT), not by name: the compiler of the
// build is asked, for every name after a dot, in square brackets or taken out in braces, which declaration it
// is, in every file of src/ that is not a test; a read counts where that declaration is a field of the table in
// types.ts. In src/walk/ the files that make, print or prove the table are no readers. A field of another type
// that only has the same name is no reader, and a value of the table read under another name is one.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, relative, resolve } from 'node:path';
import { SyntaxKind, type BinaryExpression, type BindingElement, type ElementAccessExpression, type InterfaceDeclaration, type Node, type PropertyAccessExpression, type PropertySignatureDeclaration, type TypeReferenceNode } from 'typescript/unstable/ast';
import { API, type Project } from 'typescript/unstable/sync';
import type { FileSystem } from 'typescript/unstable/fs';

const SRC = resolve(__dirname, '..');
const ROOT = resolve(SRC, '..');
const HERE = relative(SRC, __dirname);
const TYPES = 'types.ts';
const TOP = 'WalkTable';
/** The files of src/walk/ that make, print or prove the table: what they read is no reading by the walk. */
const MAKERS = ['types.ts', 'table.ts', 'everywhere.ts', 'copy.ts', 'copy-node.ts', 'proofs.ts', 'areas/'];

/** Every field the table has and nothing reads yet, with the folder whose code will read it. */
const UNREAD: Record<string, string> = {
  // The end and the start of the walk, and the acts of the outline: the performer's walk is laid along them.
  'WalkTable.last': 'perform',
  'AreaRows.optional': 'perform',
  'BeatRow.words': 'creatures',
  // The words of a beat that begins later than its state is come to: the copy prints them; the creature's code goes by the timetable itself (./scatter.ts).
  'BeatRow.then': 'creatures',
  // The words of a beat that goes by a timetable of the walk's from the coming to its state: the copy prints them; the creature's code goes by the timetable itself (./arrival.ts).
  'BeatRow.goes': 'creatures',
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
  'FreeRow.kit': 'scenes',
  'MechanismRow.changes': 'scenes',
  'SetBackRow.pointUnit': 'scenes',
  // What the search by type found unread, where a field of another type has the same name (Dec 3, 2026, 7:25 AM MT).
  'WalkTable.wayForward': 'hands',
  'MessageRow.area': 'hands',
  'MessageRow.cues': 'hands',
  'HandRow.cues': 'hands',
  'BedRow.cue': 'sound',
  'NoEventRow.cue': 'sound',
  'AreaRows.name': 'scenes',
  'MechanismRow.hands': 'scenes',
  // Words for a person: the copy prints them, and no code steps by them.
  'WalkTable.start.what': 'walk',
  'StateRow.what': 'walk',
  'FreeRow.what': 'walk',
  'HandRow.what': 'walk',
  'NoEventRow.why': 'walk',
  // The open marks are for a person too: the copy prints them as open points.
  'OpenMark.point': 'walk',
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

/** A file that is not on disk: its path from src/ and its text. The broken copies of this test are such files. */
interface MadeUp { file: string; text: string }

const CONFIG = resolve(ROOT, 'tsconfig.json');
const TYPES_PATH = resolve(__dirname, TYPES);

/**
 * The project of the build's own tsconfig.json, as its compiler sees it, with the made-up files beside the files
 * on disk. The compiler runs as a process of its own; `done` ends it.
 */
function projectOf(madeUp: MadeUp[] = []): { project: Project; done: () => void } {
  const made = new Map(madeUp.map((m) => [resolve(SRC, m.file), m.text]));
  // The folders the made-up files lie in, and those above them up to src/: a made-up file may lie in a folder that is not on disk.
  const within = new Map<string, Set<string>>();
  for (const path of made.keys()) for (let at = path; at !== SRC; at = dirname(at)) within.set(dirname(at), (within.get(dirname(at)) ?? new Set()).add(at));
  const onDisk = (dir: string): boolean => existsSync(dir) && statSync(dir).isDirectory();
  const fs: FileSystem = {
    fileExists: (path) => (made.has(resolve(path)) ? true : undefined),
    readFile: (path) => made.get(resolve(path)),
    directoryExists: (dir) => (within.has(resolve(dir)) ? true : undefined),
    getAccessibleEntries: (dir) => {
      const more = within.get(resolve(dir));
      if (!more) return undefined;
      const real = onDisk(dir) ? readdirSync(dir).map((name) => resolve(dir, name)) : [];
      const all = [...new Set([...real, ...more])];
      const isDir = (path: string): boolean => within.has(path) || (!made.has(path) && onDisk(path));
      return { files: all.filter((path) => !isDir(path)).map((path) => basename(path)), directories: all.filter(isDir).map((path) => basename(path)) };
    },
  };
  const api = new API(made.size > 0 ? { cwd: ROOT, fs } : { cwd: ROOT });
  const project = api.updateSnapshot({ openProjects: [CONFIG] }).getProject(CONFIG);
  if (!project) { api.close(); throw new Error('The unread fields: the compiler did not open tsconfig.json.'); }
  return { project, done: () => api.close() };
}

const isField = (node: Node): node is PropertySignatureDeclaration => node.kind === SyntaxKind.PropertySignature;
const textOf = (name: Node | undefined): string | null => (name !== undefined && (name.kind === SyntaxKind.Identifier || name.kind === SyntaxKind.StringLiteral || name.kind === SyntaxKind.NoSubstitutionTemplateLiteral) ? (name as Node & { text: string }).text : null);

/**
 * The field of the table that a declaration of types.ts is: `Row.field`, or `Row.field.inner` for a field written
 * out in braces. Null for anything else: a field of braces inside a list, a declaration that is no field.
 */
function fieldOf(decl: Node): string | null {
  if (!isField(decl)) return null;
  const name = textOf(decl.name);
  const parent = decl.parent;
  if (name === null || parent === undefined) return null;
  if (parent.kind === SyntaxKind.InterfaceDeclaration) return `${(parent as InterfaceDeclaration).name.text}.${name}`;
  if (parent.kind !== SyntaxKind.TypeLiteral) return null;
  // The braces are the field's own type, or one of the types it is one of (`{ act } | { state }`).
  const one = parent.parent?.kind === SyntaxKind.UnionType ? parent.parent : parent;
  const outer = one.parent;
  if (outer === undefined || !isField(outer) || outer.type !== one) return null;
  const of = fieldOf(outer);
  return of === null ? null : `${of}.${name}`;
}

/** The fields of the interfaces of types.ts that the table is made of: those its top names, and those they name. */
function fieldsOfTheTable(project: Project): string[] {
  const file = project.program.getSourceFile(TYPES_PATH)!;
  const all = new Map<string, InterfaceDeclaration>();
  file.forEachChild((s) => { if (s.kind === SyntaxKind.InterfaceDeclaration) all.set((s as InterfaceDeclaration).name.text, s as InterfaceDeclaration); });
  const made = new Set<string>([TOP]);
  for (const name of made) {
    const names = (node: Node): void => {
      const named = node.kind === SyntaxKind.TypeReference ? textOf((node as TypeReferenceNode).typeName) : null;
      if (named !== null && all.has(named)) made.add(named);
      node.forEachChild(names);
    };
    names(all.get(name)!);
  }
  const out: string[] = [];
  const fields = (node: Node): void => {
    const f = fieldOf(node);
    if (f !== null) out.push(f);
    node.forEachChild(fields);
  };
  for (const name of made) fields(all.get(name)!);
  return out;
}

/** A field of the table read in a file: the file's path from src/. */
interface Read { file: string; field: string }

/** Whether a file may be a reader: no test, and in src/walk/ none of those that make, print or prove the table. */
const mayRead = (file: string): boolean => !file.startsWith(`${HERE}/`) || !MAKERS.some((m) => file.slice(HERE.length + 1).startsWith(m));

/**
 * The fields of the table that the given files read, by type: a name after a dot, a name in square brackets or a
 * name taken out in braces counts where the compiler resolves it to a field declared in types.ts, whatever the
 * value is called and whatever else has a field of the same name. A field that is only written to (`x.f = ...`) is not read.
 */
function readsOf(project: Project, paths: string[]): Read[] {
  const { program, checker } = project;
  const out: Read[] = [];
  for (const path of paths) {
    const file = relative(SRC, path);
    const source = mayRead(file) ? program.getSourceFile(path) : undefined;
    if (!source) continue;
    const note = (declarations: readonly { path: string; kind: SyntaxKind; resolve(): Node | undefined }[] | undefined): void => {
      for (const d of declarations ?? []) {
        if (d.kind !== SyntaxKind.PropertySignature || resolve(d.path) !== TYPES_PATH) continue;
        const at = d.resolve();
        const field = at === undefined ? null : fieldOf(at);
        if (field !== null && !out.some((r) => r.file === file && r.field === field)) out.push({ file, field });
      }
    };
    // The names after a dot and in square brackets are asked for in one go; a name taken out in braces is asked of the type it is taken out of.
    const names: Node[] = [];
    const visit = (node: Node): void => {
      if (node.kind === SyntaxKind.PropertyAccessExpression) {
        const up = node.parent;
        const written = up !== undefined && up.kind === SyntaxKind.BinaryExpression && (up as BinaryExpression).left === node && (up as BinaryExpression).operatorToken.kind === SyntaxKind.EqualsToken;
        if (!written) names.push((node as PropertyAccessExpression).name);
      } else if (node.kind === SyntaxKind.ElementAccessExpression && textOf((node as ElementAccessExpression).argumentExpression) !== null) {
        names.push((node as ElementAccessExpression).argumentExpression);
      } else if (node.kind === SyntaxKind.BindingElement && node.parent?.kind === SyntaxKind.ObjectBindingPattern && !(node as BindingElement).dotDotDotToken) {
        const name = textOf((node as BindingElement).propertyName ?? (node as BindingElement).name);
        const type = name === null ? undefined : checker.getTypeAtLocation(node.parent);
        if (name !== null && type !== undefined) note(checker.getPropertyOfType(type, name)?.declarations);
      }
      node.forEachChild(visit);
    };
    visit(source);
    for (const symbol of names.length > 0 ? checker.getSymbolAtLocation(names) : []) note(symbol?.declarations);
  }
  return out;
}

/** A made-up file of a folder that reads one field of the table, by the type of its row and under a name of its own. */
function madeUpReader(folder: string, field: string, n: number): MadeUp {
  const [row, ...path] = field.split('.');
  const from = relative(resolve(SRC, folder), TYPES_PATH);
  return { file: `${folder}/made-up-${n}.ts`, text: `import type { ${row} } from '${from.startsWith('.') ? from : `./${from}`}';\ndeclare const anyName: ${row};\nexport const got = anyName${path.map((p) => `?.${p}`).join('')};\n` };
}

/** What is wrong with a list, one line a fault, by kind. Only `stale` is no fault of a plain run. */
function faultsOf(list: Record<string, string>, fields: string[], reads: Read[]) {
  const own = reads.filter(({ file }) => file.startsWith(`${HERE}/`));
  const others = reads.filter(({ file }) => !file.startsWith(`${HERE}/`));
  const by = (from: Read[], say: string) => Object.keys(list).flatMap((f) => { const r = from.find((x) => x.field === f); return r === undefined ? [] : [`${f} is read in src/${r.file}: ${say}`]; });
  return {
    /** A field on the list that the walk itself reads. */
    walkReads: by(own, 'take it off the list in src/walk/unread.test.ts'),
    /** A field on the list that another folder reads: stale, and taken off at the next merge of `main`. */
    stale: by(others, 'the walk\'s builder takes it off the list at the next merge'),
    /** A field that nothing reads and the list does not name. */
    missing: fields.filter((f) => !reads.some((r) => r.field === f) && !Object.hasOwn(list, f)).map((f) => `${f} has no reader and is not on the list`),
    /** A name on the list that is no field of the table. */
    noField: Object.keys(list).filter((f) => !fields.includes(f)).map((f) => `${f} is no field of the table`),
  };
}

describe('the fields of the table that nothing reads yet (addendum 005, rule 18)', () => {
  const theirs = Object.entries(UNREAD).filter(([, folder]) => folder !== HERE);
  const madeTheirs = theirs.map(([field, folder], n) => madeUpReader(folder, field, n));
  const madeMine = theirs.map(([field], n) => madeUpReader(HERE, field, n));
  // The broken copies that only a search by type tells apart: one field of one row, written five ways.
  const [plain, plainFolder] = theirs.find(([field]) => field.split('.').length === 2)!;
  const [row, leaf] = plain.split('.');
  const typed = `import type { ${row} } from '${relative(resolve(SRC, plainFolder), TYPES_PATH)}';\ndeclare const anyName: ${row};\n`;
  const ways = {
    /** The line the search by name counted: a value called as the table's is, of a type that is not the table's. */
    sameName: { file: `${plainFolder}/made-up-same-name.ts`, text: `interface Other { ${leaf}: string }\ndeclare const world: { table: { areas: Other[] } };\nconst row = world.table.areas[0];\nexport const got = row.${leaf};\n` },
    braces: { file: `${plainFolder}/made-up-braces.ts`, text: `${typed}const { ${leaf}: renamed } = anyName;\nexport const got = renamed;\n` },
    brackets: { file: `${plainFolder}/made-up-brackets.ts`, text: `${typed}export const got = anyName['${leaf}'];\n` },
    written: { file: `${plainFolder}/made-up-written.ts`, text: `${typed}anyName.${leaf} = undefined as never;\n` },
    inATest: { file: `${plainFolder}/made-up.test.ts`, text: `${typed}export const got = anyName.${leaf};\n` },
  };
  const { project, done } = projectOf([...madeTheirs, ...madeMine, ...Object.values(ways)]);
  const seen = ((): { fields: string[]; files: string[]; reads: Read[]; theirs: Read[][]; mine: Read[][]; ways: Record<keyof typeof ways, Read[]> } => {
    try {
      const files = filesUnder(SRC);
      const of = (m: MadeUp[]): Read[] => readsOf(project, m.map(({ file }) => resolve(SRC, file)));
      const way = (m: MadeUp): Read[] => (/\.test\.ts$/.test(m.file) ? [] : of([m]));
      return {
        fields: fieldsOfTheTable(project), files: files.map((path) => relative(SRC, path)), reads: readsOf(project, files),
        theirs: madeTheirs.map((m) => of([m])), mine: madeMine.map((m) => of([m])),
        ways: { sameName: way(ways.sameName), braces: way(ways.braces), brackets: way(ways.brackets), written: way(ways.written), inATest: way(ways.inATest) },
      };
    } finally { done(); }
  })();
  const { fields, reads } = seen;
  const faults = faultsOf(UNREAD, fields, reads);

  it('finds the table\'s fields and the files that may read them', () => {
    expect(fields.length).toBeGreaterThan(Object.keys(UNREAD).length);
    expect(fields).toContain(`${TOP}.numbers.dropFarM`);
    expect(fields).toContain('BeatRow.on.state');
    expect(seen.files).toContain(`${HERE}/state.ts`);
    expect(seen.files.filter(mayRead)).not.toContain(`${HERE}/copy.ts`);
    expect(reads.some((r) => r.file.startsWith(`${HERE}/`) && MAKERS.some((m) => r.file.slice(HERE.length + 1).startsWith(m)))).toBe(false);
    // The search finds a reader where there is one: the walk reads the point of a set-back, and another folder a row of the table.
    expect(reads.some((r) => r.field === 'SetBackRow.point' && r.file.startsWith(`${HERE}/`))).toBe(true);
    expect(reads).toContainEqual({ file: 'walk/lampstep.ts', field: 'HandRow.verb' });
    expect(reads.some((r) => !r.file.startsWith(`${HERE}/`))).toBe(true);
  });

  it('a reader is found by type: not by the name of the value, and not by the name of a field of another type', () => {
    const read = (r: Read[]): boolean => r.some((x) => x.field === plain);
    // A field of the same name on a type that is not the table's is no reader, though the line reads as a reading of the table does.
    expect(seen.ways.sameName).toEqual([]);
    // A value of the table under any name is a reader: after a dot, taken out in braces under a new name, in square brackets.
    expect(read(seen.theirs[theirs.findIndex(([field]) => field === plain)])).toBe(true);
    expect(read(seen.ways.braces)).toBe(true);
    expect(read(seen.ways.brackets)).toBe(true);
    // A field that is only written to is not read, and a test is no reader.
    expect(read(seen.ways.written)).toBe(false);
    expect(seen.ways.inATest).toEqual([]);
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
    expect(theirs.length).toBeGreaterThan(0);
    theirs.forEach(([field], n) => {
      // A made-up file of the folder the list names, that reads the field of a row of the table.
      const read = faultsOf(UNREAD, fields, seen.theirs[n]);
      expect(read.walkReads, field).toEqual([]);
      expect(read.stale.some((line) => line.startsWith(`${field} is read in src/${madeTheirs[n].file}`)), field).toBe(true);
      // The same lines in a file of the walk are a fault, as they were.
      const mine = faultsOf(UNREAD, fields, seen.mine[n]);
      expect(mine.walkReads.some((line) => line.startsWith(`${field} is read in src/${madeMine[n].file}`)), field).toBe(true);
    });
    // With every one of them read by its folder, the tree of today has no fault.
    const all = faultsOf(UNREAD, fields, [...reads, ...seen.theirs.flat()]);
    expect([all.walkReads, all.missing, all.noField]).toEqual([[], [], []]);
    // And a field that loses its reader and is not on the list is a fault, whoever read it.
    const { [theirs[0][0]]: _gone, ...shorter } = UNREAD;
    expect(faultsOf(shorter, fields, reads).missing).toEqual([`${theirs[0][0]} has no reader and is not on the list`]);
  });

  // The walk's builder runs this at every merge of `main` (WALK_UNREAD=strict), and takes off what it names.
  if (process.env.WALK_UNREAD === 'strict') {
    it('the list holds no field that another folder reads', () => {
      expect(faults.stale).toEqual([]);
    });
  }
});
