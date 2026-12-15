// More tests of the join step for the register of parts (tools/parts-join.mjs) and of the reading of the register on
// disk (tools/lib/parts-run.mjs, readParts), by the lead's rulings GC-27 row 5 and GC-28 row 4 (Dec 14, 2026):
//   the way `gone BASE TRAIN MEMBER`: the ids the base holds and the member does not; prints, writes nothing, ends 1
//   where there is one;
//   the second list of `names`: the ids both registers hold whose rows differ;
//   a unit whose parts hold a thing that is no row, and an id a register holds twice: refused with plain words before
//   the write;
//   a register on disk that is JSON and no register: refused by readParts with plain words, as one that is no JSON is.
// The registers here are made by hand and held in memory. Nothing here writes a file; the tool is started on the tree
// only in ways that read (`gone`, and lines it refuses), and the register on disk is read before and after.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { partsSettings, registerText } from '../../tools/lib/parts-core.mjs';
import { goneLines, idsGone, idsThatDiffer, idsToLay, layIn, namesLines, partingOf, registerOf, rowsOf } from '../../tools/parts-join.mjs';
import { REGISTER_MEMBERS, notARegister, readParts } from '../../tools/lib/parts-run.mjs';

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
    // Where the lines part at more than one commit, any of them is taken.
    expect(partingOf('main', 'train', 'member', git({ 'rev-parse': ok, 'merge-base': { status: 0, stdout: `${other}\n${id}\n` } }))).toBe(id);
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
  it('prints them after the first list, in the member\'s order, with their count; where no row differs it prints the first list alone', () => {
    const train = register({ a: [row('a.floor'), row('a.stone'), row('a.web')] });
    const member = register({ a: [row('a.web', { state: 'built' }), row('a.new'), row('a.floor'), row('a.stone', { standInSha256: { 'src/a/draw.ts': 'one' } })] });
    expect(idsThatDiffer(train, member)).toEqual(['a.web', 'a.stone']);
    expect(namesLines(train, member)).toEqual(['rows: train 3, member 4; ids the member holds and the train does not: 1', 'a.new', 'ids both hold whose rows differ: 2', 'a.web', 'a.stone']);
    // No row differs: the first list alone, as the way printed it before there was a second.
    expect(namesLines(train, register({ a: [row('a.floor'), row('a.new')] }))).toEqual(['rows: train 3, member 2; ids the member holds and the train does not: 1', 'a.new']);
    expect(namesLines(train, train)).toEqual(['rows: train 3, member 3; ids the member holds and the train does not: 0']);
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
