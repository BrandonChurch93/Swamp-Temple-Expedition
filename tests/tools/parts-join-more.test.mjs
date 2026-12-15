// More tests of the join step for the register of parts (tools/parts-join.mjs) and of the reading of the register on
// disk (tools/lib/parts-run.mjs, readParts), by the lead's rulings GC-27 row 5 and GC-28 row 4 (Dec 14, 2026):
//   the way `gone BASE TRAIN MEMBER`: the ids the base holds and the member does not; prints, writes nothing, ends 1
//   where there is one;
//   the second list of `names`: the ids both registers hold whose rows differ;
//   a unit whose parts hold a thing that is no row, and an id a register holds twice: refused with plain words before
//   the write;
//   a register on disk that is JSON and no register: refused by readParts with plain words, as one that is no JSON is.
// And by the ruling GC-33 point 3 (Dec 14, 2026): (a) the second list of `names` prints its row also where its count
// is 0; (b) the way `gone`, started, refuses a BASE that is a commit and no parting; (c) where the lines part at more
// than one commit the way reads against each; (d) readParts refuses a register on disk that holds an id twice or a
// thing that is no row, with the join tool's words.
// The registers here are made by hand and held in memory. Nothing here writes a file; the tool is started on the tree
// only in ways that read (`gone`, and lines it refuses), and the register on disk is read before and after.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { partsSettings, registerText } from '../../tools/lib/parts-core.mjs';
import { goneAgainstLines, goneLines, goneWay, idsGone, idsThatDiffer, idsToLay, layIn, namesLines, partingOf, partingsOf, registerOf, rowsOf } from '../../tools/parts-join.mjs';
import { REGISTER_MEMBERS, notARegister, readParts, rowFaultOf } from '../../tools/lib/parts-run.mjs';

const config = readConfig();
const settings = partsSettings(config);
const row = (id, more = {}) => ({ id, name: `the ${id} of the test`, state: 'stand-in', files: [{ path: 'src/a/draw.ts', sha256: 'one' }], standInSha256: null, ...more });
/** A register by hand: `units` is { unit: [rows] }. */
const register = (units) => ({ about: 'a register of the test', started: 'Dec 2, 2026', marks: null, units: Object.fromEntries(Object.entries(units).map(([unit, parts]) => [unit, { folder: `src/${unit}`, file: `src/${unit}/parts.json`, parts }])) });
const textOf = (units) => registerText(register(units));
const run = (...args) => spawnSync(process.execPath, [rootPath('tools', 'parts-join.mjs'), ...args], { cwd: rootPath(), encoding: 'utf8' });
const NONE = '0000000000000000000000000000000000000000';

describe('the way gone BASE TRAIN MEMBER: the rows a member\'s line took out of the register', () => {
  const base = register({ a: [row('a.floor'), row('a.stone'), row('a.web')], b: [row('b.door')] });

  it('names every id the base holds and the member does not, in the base\'s order, and says of each whether the train holds it', () => {
    const member = register({ a: [row('a.floor'), row('a.new')], b: [] });
    const train = register({ a: [row('a.floor'), row('a.stone')], b: [row('b.door')] });
    expect(idsGone(base, train, member)).toEqual([{ id: 'a.stone', train: true }, { id: 'a.web', train: false }, { id: 'b.door', train: true }]);
    expect(goneLines(base, train, member)).toEqual({
      lines: ['rows: base 4, train 3, member 2; ids the base holds and the member does not: 3', 'a.stone  the train holds it', 'a.web  the train does not hold it', 'b.door  the train holds it'],
      gone: 3,
    });
    // A row the member moved to another unit is not gone: the id is what is read, in whatever unit it stands.
    const moved = register({ a: [row('a.floor'), row('a.web')], b: [row('b.door'), row('a.stone')] });
    expect(idsGone(base, train, moved)).toEqual([]);
    // A row the member changed is not gone; a row the member added is not gone; a row the train took out and the member kept is not gone.
    const changed = register({ a: [row('a.floor', { state: 'built' }), row('a.stone'), row('a.web'), row('a.more')], b: [row('b.door')] });
    expect(goneLines(base, register({ a: [row('a.floor')] }), changed)).toEqual({ lines: ['rows: base 4, train 1, member 5; ids the base holds and the member does not: 0'], gone: 0 });
    // A unit the member's register no longer has at all: every row of it is gone.
    expect(idsGone(base, base, register({ a: [row('a.floor'), row('a.stone'), row('a.web')] }))).toEqual([{ id: 'b.door', train: true }]);
    // The same three registers: nothing is gone.
    expect(goneLines(base, base, base)).toEqual({ lines: ['rows: base 4, train 4, member 4; ids the base holds and the member does not: 0'], gone: 0 });
  });

  it('refuses a BASE that is not where the two lines part as git gives it, and says nothing where git gives no answer', () => {
    const git = (answers) => (args) => answers[args[0]];
    const id = 'a'.repeat(40);
    const other = 'b'.repeat(40);
    const ok = { status: 0, stdout: `${id}\n` };
    // The asking: the commit of BASE, then every commit at which the two part.
    const asked = [];
    expect(partingOf('main', 'train', 'member', (args) => { asked.push(args); return ok; })).toBe(id);
    expect(asked).toEqual([['rev-parse', '--verify', '--quiet', 'main^{commit}'], ['merge-base', '--all', 'train^{commit}', 'member^{commit}']]);
    // Where the lines part at more than one commit, BASE is held to be one of them, and all are given back in git's
    // order, for the way to read against each (GC-33 point 3 (c)).
    expect(partingOf('main', 'train', 'member', git({ 'rev-parse': ok, 'merge-base': { status: 0, stdout: `${other}\n${id}\n` } }))).toBe(id);
    expect(partingsOf('main', 'train', 'member', git({ 'rev-parse': ok, 'merge-base': { status: 0, stdout: `${other}\n${id}\n` } }))).toEqual({ base: id, all: [other, id] });
    expect(partingsOf('main', 'train', 'member', () => ok)).toEqual({ base: id, all: [id] });
    // An older commit, or any other: refused with what git gives, for the answer could be none where there is one.
    expect(() => partingOf('old', 'train', 'member', git({ 'rev-parse': ok, 'merge-base': { status: 0, stdout: `${other}\n` } }))).toThrow(`old is not where train and member part (git merge-base --all gives ${other}): read against it the answer could be none where there is one, so nothing is said and nothing is written`);
    // git knows no such commit, or gives no answer, or throws nothing and says nothing: never read as a base.
    for (const answer of [{ status: 1, stdout: '' }, { status: 128, stdout: '' }, { status: null, stdout: `${id}\n` }, { status: 0 }, { status: 0, stdout: '' }, { status: 0, stdout: `${id}\n${other}\n` }, null]) {
      expect(() => partingOf('none', 'train', 'member', git({ 'rev-parse': answer, 'merge-base': ok }))).toThrow('git knows no commit none: nothing is said of what is gone and nothing is written');
    }
    for (const answer of [{ status: 1, stdout: '' }, { status: 128, stdout: '' }, { status: null, stdout: `${id}\n` }, { status: 0 }, { status: 0, stdout: '\n' }, null]) {
      expect(() => partingOf('main', 'train', 'member', git({ 'rev-parse': ok, 'merge-base': answer }))).toThrow('git does not say where train and member part: nothing is said of what is gone and nothing is written');
    }
  });

  it('run on the tree as it stands: reads only; ends 0 where nothing is gone, 1 on a commit git does not know, 2 on a line it does not know', () => {
    const before = readFileSync(rootPath(settings.register), 'utf8');
    expect(run('gone', 'HEAD', 'HEAD', 'HEAD')).toMatchObject({ status: 0, stderr: '', stdout: expect.stringMatching(/^rows: base (\d+), train \1, member \1; ids the base holds and the member does not: 0\n$/) });
    expect(run('gone', 'HEAD', 'HEAD', NONE)).toMatchObject({ status: 1, stdout: '', stderr: `parts-join: git gives no ${settings.register} at ${NONE}: nothing is joined and nothing is written\n` });
    expect(run('gone', NONE, 'HEAD', 'HEAD')).toMatchObject({ status: 1, stdout: '' });
    expect(run('gone', 'HEAD', 'HEAD').status).toBe(2);
    expect(run('gone', 'HEAD', 'HEAD', 'HEAD', 'HEAD').status).toBe(2);
    expect(run('gone').stderr).toBe('parts-join: node tools/parts-join.mjs names TRAIN MEMBER | gone BASE TRAIN MEMBER | lay TRAIN MEMBER | carried MEMBER ID [ID...]\n');
    expect(readFileSync(rootPath(settings.register), 'utf8')).toBe(before);
    // The way holds no write of its own: the tool's one write stands in the way `lay`, after the rows are laid in.
    const lines = readFileSync(rootPath('tools', 'parts-join.mjs'), 'utf8').split('\n');
    const from = lines.findIndex((line) => line.includes("if (way === 'gone' && rest.length === 3) {"));
    const to = lines.findIndex((line) => line.includes("if (way === 'carried' && rest.length >= 2) {"));
    expect(from).toBeGreaterThan(-1);
    expect(to).toBeGreaterThan(from);
    expect(lines.slice(from, to).filter((line) => /write|append|rmSync|unlink|rename|mkdir/.test(line))).toEqual([]);
    expect(lines.slice(from, to).some((line) => line.includes('return gone === 0 ? 0 : 1;'))).toBe(true);
  });
});

describe('the second list of the way names: the ids both registers hold whose rows differ (GC-28 row 4 a)', () => {
  it('prints them after the first list, in the member\'s order, with their count; where no row differs it prints the row with 0', () => {
    const train = register({ a: [row('a.floor'), row('a.stone'), row('a.web')] });
    const member = register({ a: [row('a.web', { state: 'built' }), row('a.new'), row('a.floor'), row('a.stone', { standInSha256: { 'src/a/draw.ts': 'one' } })] });
    expect(idsThatDiffer(train, member)).toEqual(['a.web', 'a.stone']);
    expect(namesLines(train, member)).toEqual(['rows: train 3, member 4; ids the member holds and the train does not: 1', 'a.new', 'ids both hold whose rows differ: 2', 'a.web', 'a.stone']);
    // No row differs: the row of the second list is printed with its 0. A guard says 0 and is not silent (GC-33 point 3 (a)).
    expect(namesLines(train, register({ a: [row('a.floor'), row('a.new')] }))).toEqual(['rows: train 3, member 2; ids the member holds and the train does not: 1', 'a.new', 'ids both hold whose rows differ: 0']);
    expect(namesLines(train, train)).toEqual(['rows: train 3, member 3; ids the member holds and the train does not: 0', 'ids both hold whose rows differ: 0']);
    // The same members in another order are the same row; one value changed deep in the row is another row.
    const { id, name, ...rest } = row('a.floor');
    expect(idsThatDiffer(train, register({ a: [{ ...rest, name, id }] }))).toEqual([]);
    expect(idsThatDiffer(train, register({ a: [row('a.floor', { files: [{ path: 'src/a/draw.ts', sha256: 'two' }] })] }))).toEqual(['a.floor']);
    // The same row in another unit is the same row: the list is of rows, and the unit is read by the remake.
    expect(idsThatDiffer(train, register({ b: [row('a.floor')] }))).toEqual([]);
    // A row that differs is not laid in: it stays the train's, which is why it is named.
    const laid = layIn(registerText(train), registerText(member));
    expect(laid.laid).toEqual(['a.new']);
    expect(rowsOf(JSON.parse(laid.text)).get('a.web')).toEqual(row('a.web'));
    // The way writes nothing: between its start and its return there is no write.
    const lines = readFileSync(rootPath('tools', 'parts-join.mjs'), 'utf8').split('\n');
    const from = lines.findIndex((line) => line.includes("if (way === 'names') {"));
    expect(from).toBeGreaterThan(-1);
    expect(lines.slice(from, from + 4).map((line) => line.trim())).toEqual(["if (way === 'names') {", 'for (const line of namesLines(trainOf, memberOf)) console.log(line);', 'return 0;', '}']);
  });
});

describe('a register that is JSON and breaks its own rules is refused by the join with plain words (GC-28 row 4 b and c)', () => {
  const train = textOf({ a: [row('a.floor')] });

  it('a unit whose parts hold a thing that is no row: every way ends on it before the write, and names the unit and the thing', () => {
    const things = [[null, 'null'], [7, 'the number 7'], ['a.stone', 'the string "a.stone"'], [true, 'the boolean true'], [[row('a.stone')], 'a list'], [{}, 'an object with no id'], [{ name: 'no id' }, 'an object with no id'], [{ id: '' }, 'an object with no id'], [{ id: '  ' }, 'an object with no id'], [{ id: 7 }, 'an object with no id']];
    for (const [thing, says] of things) {
      const broken = textOf({ a: [row('a.floor'), row('a.stone'), thing] });
      const words = (where) => `${where} holds among the parts of the unit a a thing that is no row (${says}, at place 3 of its parts): nothing is joined and nothing is written`;
      expect(() => registerOf(broken, 'parts/PARTS.json at abc')).toThrow(words('parts/PARTS.json at abc'));
      // On the member's side and on the train's side alike, and nothing is given back to write.
      expect(() => layIn(train, broken)).toThrow(words('the register of the member'));
      expect(() => layIn(broken, train)).toThrow(words('the register of the train'));
    }
    // A whole register is read as before.
    expect(rowsOf(registerOf(textOf({ a: [row('a.floor'), row('a.stone')], b: [] }), 'here')).size).toBe(2);
  });

  it('an id a register holds twice is refused, not laid once: the register\'s own rule is that an id is never used twice', () => {
    // The rule, read where the register states it for its own rows.
    expect(JSON.parse(readFileSync(rootPath(settings.register), 'utf8')).row.id).toMatch(/never used twice/);
    const tail = 'and an id of the register is never used twice: nothing is joined and nothing is written';
    const sameUnit = textOf({ a: [row('a.floor'), row('a.stone'), row('a.stone', { state: 'built' })] });
    const twoUnits = textOf({ a: [row('a.floor'), row('a.stone')], b: [row('a.stone')] });
    expect(() => layIn(train, sameUnit)).toThrow(`the register of the member holds the id a.stone twice (in the unit a, twice), ${tail}`);
    expect(() => layIn(train, twoUnits)).toThrow(`the register of the member holds the id a.stone twice (in the unit a and in the unit b), ${tail}`);
    // Two rows that are letter for letter the same are refused too: the step does not choose.
    expect(() => layIn(train, textOf({ a: [row('a.stone'), row('a.stone')] }))).toThrow(/holds the id a\.stone twice/);
    // On the train's side alike, also where the member holds nothing to lay in.
    expect(() => layIn(twoUnits, train)).toThrow(`the register of the train holds the id a.stone twice (in the unit a and in the unit b), ${tail}`);
    // Before there was this refusal the row was laid twice; the ids to lay in of a whole register are each named once.
    const member = register({ a: [row('a.floor'), row('a.stone')], b: [row('b.door')] });
    expect(idsToLay(JSON.parse(train), member)).toEqual(['a.stone', 'b.door']);
    expect(layIn(train, registerText(member)).laid).toEqual(['a.stone', 'b.door']);
  });

  it('ends the command with those words and exit 1 before its one write', () => {
    const lines = readFileSync(rootPath('tools', 'parts-join.mjs'), 'utf8').split('\n');
    const write = lines.findIndex((line) => line.trim() === 'writeFileSync(rootPath(path), text);');
    const reads = lines.findIndex((line) => line.includes('const [trainOf, memberOf] = [registerOf(trainText, at(train)), registerOf(memberText, at(member))];'));
    expect(reads).toBeGreaterThan(-1);
    expect(write).toBeGreaterThan(reads);
    expect(lines.some((line) => line.includes('try { process.exit(main(process.argv.slice(2))); } catch (error) { console.error(`parts-join: ${error.message}`); process.exit(1); }'))).toBe(true);
  });
});

describe('the register on disk that is JSON and no register (tools/lib/parts-run.mjs, readParts; GC-27 row 5 b)', () => {
  const read = (onDisk) => readParts(config, { read: (path) => (path === settings.register ? onDisk : null) });
  const words = (why) => `${settings.register} is on disk and reads as JSON that is no register (${why}): what it keeps of each part cannot be read, so the register is not made anew and nothing is written. Put the file right (after a join that clashed in it: node tools/parts-join.mjs lay TRAIN MEMBER), then run npm run parts again.`;
  const head = { about: null, started: null, marks: null };

  it('is refused with plain words that say what it is: an empty value, a list, an object without the register\'s members', () => {
    expect(REGISTER_MEMBERS).toEqual(['about', 'started', 'marks', 'units']);
    const cases = [
      ['null', 'the value null'], ['""', 'the value ""'], ['0', 'the value 0'], ['false', 'the value false'], ['"units"', 'the value "units"'],
      ['[]', 'an empty list'], ['[{"units":{}}]', 'a list'],
      ['{}', 'an object without `about`, `started`, `marks`, `units`'],
      ['{"units":{}}', 'an object without `about`, `started`, `marks`'],
      [JSON.stringify(head), 'an object without `units`'],
      [JSON.stringify({ ...head, started: undefined, units: {} }), 'an object without `started`'],
      [JSON.stringify({ ...head, units: [] }), 'its `units` is no object'],
      [JSON.stringify({ ...head, units: null }), 'its `units` is no object'],
      [JSON.stringify({ ...head, units: { a: { parts: [] }, b: {} } }), 'its unit b holds no list of parts'],
      [JSON.stringify({ ...head, units: { a: { parts: {} } } }), 'its unit a holds no list of parts'],
      [JSON.stringify({ ...head, units: { a: null } }), 'its unit a holds no list of parts'],
    ];
    for (const [onDisk, why] of cases) {
      expect(notARegister(JSON.parse(onDisk)), onDisk).toBe(why);
      expect(() => read(onDisk), onDisk).toThrow(words(why));
    }
  });

  it('refuses no register that is one: the head with its three members and the units with their parts, and the register of the tree', () => {
    // The members may hold nothing (a register made from the lists alone holds null in the three of its head).
    expect(notARegister({ ...head, units: {} })).toBe(null);
    expect(notARegister({ ...head, units: { a: { parts: [] } } })).toBe(null);
    expect(notARegister(register({ a: [row('a.floor')], b: [] }))).toBe(null);
    expect(notARegister(JSON.parse(readFileSync(rootPath(settings.register), 'utf8')))).toBe(null);
  });

  it('is thrown by readParts before it gathers, and the command ends 1 on it before any write', () => {
    const lib = readFileSync(rootPath('tools', 'lib', 'parts-run.mjs'), 'utf8').split('\n');
    const refuses = lib.findIndex((line) => line.includes('const why = notARegister(before);'));
    const gathers = lib.findIndex((line) => line.includes('const got = gatherParts({ settings, repo, before, head });'));
    expect(refuses).toBeGreaterThan(-1);
    expect(gathers).toBeGreaterThan(refuses);
    expect(lib[refuses + 1].trim().startsWith('if (why !== null) throw new Error(')).toBe(true);
    // The library itself writes nothing.
    expect(lib.filter((line) => /\b(writeJson|writeFileSync|appendFileSync|rmSync|unlinkSync|renameSync|mkdirSync)\(/.test(line))).toEqual([]);
    // The command: the reading stands in a try whose catch ends 1, before its first write.
    const lines = readFileSync(rootPath('tools', 'parts.mjs'), 'utf8').split('\n');
    const reads = lines.findIndex((line) => line.includes('try { got = readParts(readConfig()); } catch (error) { console.error(`parts: ${error.message}`); process.exit(1); }'));
    const writes = lines.map((line, i) => [line, i]).filter(([line]) => /\b(writeJson|writeFileSync|appendFileSync|rmSync|unlinkSync|renameSync|mkdirSync)\(/.test(line)).map(([, i]) => i);
    expect(reads).toBeGreaterThan(-1);
    expect(writes.length).toBeGreaterThan(0);
    expect(Math.min(...writes)).toBeGreaterThan(reads);
  });
});

describe('the way gone holds BASE to where the lines part, and reads against every such commit (GC-33 point 3 b and c)', () => {
  const path = settings.register;
  const [A, B, T, M, OLD] = ['a', 'b', 'c', 'd', 'e'].map((letter) => letter.repeat(40));
  // The registers of the made commits. The two partings each hold a row the other does not; the member holds neither.
  const texts = {
    [A]: textOf({ a: [row('a.floor'), row('a.stone'), row('a.web')] }),
    [B]: textOf({ a: [row('a.floor'), row('a.web')], b: [row('b.door')] }),
    [T]: textOf({ a: [row('a.floor'), row('a.stone')] }),
    [M]: textOf({ a: [row('a.floor'), row('a.new')] }),
    [OLD]: textOf({ a: [row('a.floor')] }),
  };
  /** git as the way asks it: `show COMMIT:PATH` from the made registers, the id of a commit, and where the two lines part. */
  const made = (partings, more = {}) => {
    const shown = [];
    const all = { ...texts, ...more };
    const show = (args) => { shown.push(args); const commit = args[1].slice(0, -(path.length + 1)); return args[0] === 'show' && args[1] === `${commit}:${path}` && typeof all[commit] === 'string' ? { status: 0, stdout: all[commit] } : { status: 128, stdout: '' }; };
    const git = (args) => (args[0] === 'rev-parse' ? { status: 0, stdout: `${args[3].replace('^{commit}', '')}\n` } : args[0] === 'merge-base' ? { status: 0, stdout: partings.map((commit) => `${commit}\n`).join('') } : { status: 1, stdout: '' });
    return { git, show, shown };
  };

  it('one parting: the print is the one it was, and BASE is that commit', () => {
    const { git, show } = made([A]);
    const got = goneWay(A, T, M, path, { git, show });
    expect(got).toEqual({ lines: ['rows: base 3, train 2, member 2; ids the base holds and the member does not: 2', 'a.stone  the train holds it', 'a.web  the train does not hold it'], gone: 2 });
    expect(got).toEqual(goneLines(JSON.parse(texts[A]), JSON.parse(texts[T]), JSON.parse(texts[M])));
    expect(goneAgainstLines([{ commit: A, register: JSON.parse(texts[A]) }], JSON.parse(texts[T]), JSON.parse(texts[M]))).toEqual(got);
  });

  it('a BASE that is a commit with its register and no parting is refused: the way asks git where the lines part before it says a word', () => {
    const words = `${OLD} is not where ${T} and ${M} part (git merge-base --all gives ${A}): read against it the answer could be none where there is one, so nothing is said and nothing is written`;
    // Read against OLD the answer would be none: OLD holds a.floor alone, and the member holds it.
    expect(goneLines(JSON.parse(texts[OLD]), JSON.parse(texts[T]), JSON.parse(texts[M])).gone).toBe(0);
    const { git, show } = made([A]);
    expect(() => goneWay(OLD, T, M, path, { git, show })).toThrow(words);
    // Also where git names two partings and BASE is neither.
    const two = made([A, B]);
    expect(() => goneWay(OLD, T, M, path, two)).toThrow(`${OLD} is not where ${T} and ${M} part (git merge-base --all gives ${A}, ${B})`);
    // Where git does not say where they part, nothing is said.
    expect(() => goneWay(A, T, M, path, { git: (args) => (args[0] === 'rev-parse' ? { status: 0, stdout: `${A}\n` } : { status: 128, stdout: '' }), show })).toThrow(`git does not say where ${T} and ${M} part: nothing is said of what is gone and nothing is written`);
    // The text of the tool: the way's print comes from goneWay alone, and goneWay asks before it gives back a row.
    const lines = readFileSync(rootPath('tools', 'parts-join.mjs'), 'utf8').split('\n').map((line) => line.trim());
    const from = lines.indexOf("if (way === 'gone' && rest.length === 3) {");
    expect(lines.slice(from, from + 6)).toEqual(["if (way === 'gone' && rest.length === 3) {", 'const [base, train, member] = rest;', 'const { lines, gone } = goneWay(base, train, member, path);', 'for (const line of lines) console.log(line);', 'return gone === 0 ? 0 : 1;', '}']);
    const way = lines.indexOf('export function goneWay(base, train, member, path, { git, show } = {}) {');
    const asks = lines.indexOf('const partings = partingsOf(base, train, member, git);');
    const gives = lines.indexOf('return goneAgainstLines(bases, trainOf, memberOf);');
    expect(way).toBeGreaterThan(-1);
    expect(asks).toBeGreaterThan(way);
    expect(gives).toBeGreaterThan(asks);
    expect(lines.slice(way, gives).filter((line) => line === '}')).toEqual([]);
  });

  it('two partings: the member is read against the register of each, and an id gone against any is printed with that commit', () => {
    const { git, show, shown } = made([A, B]);
    const want = {
      lines: [
        "the two lines part at 2 commits (git merge-base --all); the member's register is read against each",
        `against ${A}: rows: base 3, train 2, member 2; ids the base holds and the member does not: 2`,
        `a.stone  the train holds it  gone against ${A}`,
        `a.web  the train does not hold it  gone against ${A}`,
        `against ${B}: rows: base 3, train 2, member 2; ids the base holds and the member does not: 2`,
        `a.web  the train does not hold it  gone against ${B}`,
        `b.door  the train does not hold it  gone against ${B}`,
        'ids gone against any of them: 3',
      ],
      gone: 3,
    };
    // Whichever of the two the caller names as BASE, the answer is the same, and the register of the other is read from git.
    expect(goneWay(A, T, M, path, { git, show })).toEqual(want);
    expect(shown.map((args) => args[1])).toEqual([`${A}:${path}`, `${T}:${path}`, `${M}:${path}`, `${B}:${path}`]);
    expect(goneWay(B, T, M, path, made([A, B]))).toEqual(want);
    // As built before, read against B alone, a.stone did not show; against A alone, b.door did not.
    expect(goneLines(JSON.parse(texts[B]), JSON.parse(texts[T]), JSON.parse(texts[M])).lines).not.toContain('a.stone  the train holds it');
    expect(goneLines(JSON.parse(texts[A]), JSON.parse(texts[T]), JSON.parse(texts[M])).lines.join('\n')).not.toMatch(/b\.door/);
    // Nothing gone against either: 0, and the way would end 0.
    const whole = { [M]: textOf({ a: [row('a.floor'), row('a.stone'), row('a.web')], b: [row('b.door')] }) };
    expect(goneWay(A, T, M, path, made([A, B], whole))).toEqual({
      lines: [
        "the two lines part at 2 commits (git merge-base --all); the member's register is read against each",
        `against ${A}: rows: base 3, train 2, member 4; ids the base holds and the member does not: 0`,
        `against ${B}: rows: base 3, train 2, member 4; ids the base holds and the member does not: 0`,
        'ids gone against any of them: 0',
      ],
      gone: 0,
    });
    // Gone against one alone: counted once, printed with that one commit.
    const one = { [M]: textOf({ a: [row('a.floor'), row('a.web')], b: [row('b.door')] }) };
    const got = goneWay(A, T, M, path, made([A, B], one));
    expect(got.gone).toBe(1);
    expect(got.lines.filter((line) => line.startsWith('a.stone'))).toEqual([`a.stone  the train holds it  gone against ${A}`]);
    // The register of the other parting is held as every register is: one git does not give, or one that breaks its rules, ends the way.
    expect(() => goneWay(A, T, M, path, made([A, B], { [B]: undefined }))).toThrow(`git gives no ${path} at ${B}: nothing is joined and nothing is written`);
    expect(() => goneWay(A, T, M, path, made([A, B], { [B]: textOf({ a: [row('a.floor'), row('a.floor')] }) }))).toThrow(`${path} at ${B} holds the id a.floor twice (in the unit a, twice), and an id of the register is never used twice: nothing is joined and nothing is written`);
  });

  // The commit before the head, where the tree holds one: a commit of the tree that is no parting of HEAD and HEAD.
  const rev = (name) => { const got = spawnSync('git', ['rev-parse', '--verify', '--quiet', `${name}^{commit}`], { cwd: rootPath(), encoding: 'utf8' }); return got.status === 0 && /^[0-9a-f]{40,64}\n$/.test(got.stdout) ? got.stdout.trim() : null; };
  const head = rev('HEAD');
  const parent = rev('HEAD~1');

  it.skipIf(parent === null)('started on the tree with the commit before the head as BASE: refused, exit 1, nothing printed and nothing written (skipped where the tree holds one commit alone: it has no commit that is no parting)', () => {
    const before = readFileSync(rootPath(path), 'utf8');
    const refused = (base, train, member, gives) => `parts-join: ${base} is not where ${train} and ${member} part (git merge-base --all gives ${gives}): read against it the answer could be none where there is one, so nothing is said and nothing is written\n`;
    expect(run('gone', parent, 'HEAD', 'HEAD')).toMatchObject({ status: 1, stdout: '', stderr: refused(parent, 'HEAD', 'HEAD', head) });
    // A commit after the parting is refused as one before it is.
    expect(run('gone', head, parent, parent)).toMatchObject({ status: 1, stdout: '', stderr: refused(head, parent, parent, parent) });
    // The parting itself, by its whole id, is taken.
    expect(run('gone', parent, parent, 'HEAD')).toMatchObject({ status: expect.any(Number), stderr: '', stdout: expect.stringMatching(/^rows: base \d+, train \d+, member \d+; ids the base holds and the member does not: \d+\n/) });
    expect(readFileSync(rootPath(path), 'utf8')).toBe(before);
  });
});

describe('the register on disk that holds an id twice, or a thing that is no row (readParts; GC-33 point 3 d)', () => {
  const read = (onDisk) => readParts(config, { read: (file) => (file === settings.register ? onDisk : null) });
  const words = (fault) => `${settings.register} is on disk and ${fault}: what it keeps of each part cannot be read, so the register is not made anew and nothing is written. Put the file right by hand (which row is the part's is not for a tool to choose), then run npm run parts again.`;

  it('is refused by readParts with the join tool\'s words, naming the id and the unit', () => {
    const twice = 'and an id of the register is never used twice';
    const cases = [
      [{ a: [row('a.floor'), row('a.stone'), row('a.stone', { state: 'built' })] }, `holds the id a.stone twice (in the unit a, twice), ${twice}`],
      [{ a: [row('a.floor'), row('a.stone')], b: [row('a.stone')] }, `holds the id a.stone twice (in the unit a and in the unit b), ${twice}`],
      [{ a: [row('a.stone'), row('a.stone')] }, `holds the id a.stone twice (in the unit a, twice), ${twice}`],
      [{ a: [row('a.floor'), null] }, 'holds among the parts of the unit a a thing that is no row (null, at place 2 of its parts)'],
      [{ a: [row('a.floor')], b: ['b.door'] }, 'holds among the parts of the unit b a thing that is no row (the string "b.door", at place 1 of its parts)'],
      [{ a: [{ name: 'no id' }] }, 'holds among the parts of the unit a a thing that is no row (an object with no id, at place 1 of its parts)'],
      [{ a: [row('a.floor'), [row('a.stone')]] }, 'holds among the parts of the unit a a thing that is no row (a list, at place 2 of its parts)'],
      [{ a: [row('a.floor'), 7] }, 'holds among the parts of the unit a a thing that is no row (the number 7, at place 2 of its parts)'],
    ];
    for (const [units, fault] of cases) {
      const onDisk = textOf(units);
      expect(rowFaultOf(JSON.parse(onDisk)), fault).toBe(fault);
      expect(() => read(onDisk), fault).toThrow(words(fault));
      // The join tool says the same of the same register, in its own sentence.
      expect(() => registerOf(onDisk, 'here'), fault).toThrow(`here ${fault}: nothing is joined and nothing is written`);
    }
  });

  it('refuses no register that keeps its rules: made ones, and the register of the tree', () => {
    expect(rowFaultOf(register({ a: [row('a.floor'), row('a.stone')], b: [row('b.door')], c: [] }))).toBe(null);
    expect(rowFaultOf(register({}))).toBe(null);
    const tree = JSON.parse(readFileSync(rootPath(settings.register), 'utf8'));
    expect(notARegister(tree)).toBe(null);
    expect(rowFaultOf(tree)).toBe(null);
    expect(rowsOf(tree).size).toBeGreaterThan(0);
  });

  it('is thrown before the gathering: read as before, the thing was passed over and the later of two rows kept, with no word', () => {
    const lib = readFileSync(rootPath('tools', 'lib', 'parts-run.mjs'), 'utf8').split('\n');
    const holds = lib.findIndex((line) => line.includes('const fault = rowFaultOf(before);'));
    const first = lib.findIndex((line) => line.includes('const why = notARegister(before);'));
    const gathers = lib.findIndex((line) => line.includes('const got = gatherParts({ settings, repo, before, head });'));
    expect(holds).toBeGreaterThan(first);
    expect(gathers).toBeGreaterThan(holds);
    expect(lib[holds + 1].trim().startsWith('if (fault !== null) throw new Error(')).toBe(true);
    // The join tool reads by the same function.
    const tool = readFileSync(rootPath('tools', 'parts-join.mjs'), 'utf8');
    expect(tool).toContain("import { rowFaultOf } from './lib/parts-run.mjs';");
    expect(tool).toContain('const fault = rowFaultOf(register);');
  });
});
