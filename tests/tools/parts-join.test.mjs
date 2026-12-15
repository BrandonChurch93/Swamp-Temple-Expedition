// Tests of the join step for the register of parts (tools/parts-join.mjs; the lead's rulings GC-18 point 3 and GC-20
// point 3): the train's side of the register with the member's whole rows of the ids it lacks, then made anew once.
// Each case makes the register anew with the tree's own gatherParts on a made-up repo held in memory, so that what the
// join carries is read where the remake reads it. The three cases are named as the reading of registerRow names them:
// 8a the train's row reads stand-in and the list reads built; 8b the train's row reads built already; 8c the train's
// side holds no row of the id. Nothing here writes a file, and the way `lay` is never run on the tree.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { ADDENDA, folderOfUnit, gatherParts, partsSettings, registerText, statesOf } from '../../tools/lib/parts-core.mjs';
import { carriedRows, idsToLay, layIn, registerAt, registerOf, rowsOf } from '../../tools/parts-join.mjs';
import { readParts } from '../../tools/lib/parts-run.mjs';

const settings = partsSettings(readConfig());
const [standIn, built] = statesOf(settings);
const [plain] = settings.madeBy[standIn];
const ended = settings.endedMark;
const unit = settings.units.find((u) => u !== settings.handsUnit && !settings.creatures.includes(u));
const folder = folderOfUnit(settings, unit);
const draw = `${folder}/draw.ts`;
const model = `public/models/${unit}/a-stone.glb`;
const script = { branch: 'agent/a-bake', commit: '0123abc', path: 'pipeline/blender/a/build.py' };
const commit = 'abc1234';
const addendum = '012-an-ended-part.md';
const rules = ['# Addendum 012', '', 'Rule 7. A part that an addendum ends.', '', '- This rule ends the rows whose names begin "the a.web".', '', '## What is whose'].join('\n');
const [keptFolder] = settings.keptFolders;
const view = Object.keys(settings.views).find((id) => settings.views[id] === unit);
const base = {
  [settings.methodFile]: ['# Method', '## The parts register and fallback chain', '### The places'].join('\n'),
  [draw]: '// the drawing', [model]: 'model 1', [`${ADDENDA}/${addendum}`]: rules,
  [settings.layout]: JSON.stringify({ areas: [{ id: settings.areas[unit], solids: [] }] }),
  [`${keptFolder}/keep/still.json`]: JSON.stringify({ made: '2026-12-03T12:00:00.000Z', view: { id: view, ofState: true }, drawn: { standIn: false }, standIns: [{ part: 'a.floor', unit, pieces: 1 }], listOf: 'draw' }),
};
/** A made-up repo: `files` by path; the sum of a file is read from its text; git tracks every file and knows the commit. */
const repoOf = (files) => {
  const under = (path) => Object.keys(files).filter((f) => f.startsWith(`${path}/`));
  return {
    exists: (path) => path in files, isFolder: (path) => under(path).length > 0, read: (path) => (path in files ? files[path] : null), sha256: (path) => `sha-of:${files[path]}`,
    folders: (path) => [...new Set(under(path).map((f) => f.slice(path.length + 1)).filter((f) => f.includes('/')).map((f) => f.split('/')[0]))],
    trackedUnder: (path) => under(path), behindHead: (c) => c === commit, within: () => true,
  };
};
const row = (id, more = {}) => ({ id, name: `the ${id} of the test`, method: 'The places', state: standIn, madeOf: { by: plain, files: [draw] }, ...more });
const builtRow = (id) => row(id, { state: built, madeOf: { by: settings.scriptMade, files: [draw, model], script } });
/** One making of the register: the unit's rows on the files, after the register as it stood (parsed, a text, or null). */
const make = (rows, before = null, files = base) => gatherParts({ settings, repo: repoOf({ ...files, [`${folder}/${settings.file}`]: JSON.stringify({ unit, parts: rows }) }), before: typeof before === 'string' ? JSON.parse(before) : before });
const text = (rows, before, files) => { const got = make(rows, before, files); expect(got.faults).toEqual([]); return registerText(got.register); };
const stone = (registerOrText) => rowsOf(typeof registerOrText === 'string' ? JSON.parse(registerOrText) : registerOrText).get('a.stone');

// The member's line: the stone was first written as a stand-in, then built. Its register keeps the sums of the stand-in.
const memberGrey = text([row('a.floor'), row('a.stone')]);
const member = text([row('a.floor'), builtRow('a.stone')], memberGrey);
const memberMap = { [draw]: 'sha-of:// the drawing' };
const joinedList = [row('a.floor'), builtRow('a.stone')];

describe('the join step for the register of parts', () => {
  it('8c, no row on the train\'s side: made anew without the row the kept sums are lost for good; with the row laid in they are carried', () => {
    const train = text([row('a.floor')]);
    expect(stone(member).standInSha256).toEqual(memberMap);
    expect(idsToLay(JSON.parse(train), JSON.parse(member))).toEqual(['a.stone']);
    // The danger the step is for: the remake takes the train's side alone, and the map is null, also at every later remake.
    const lost = text(joinedList, train);
    expect(stone(lost).standInSha256).toBeNull();
    expect(stone(text(joinedList, lost)).standInSha256).toBeNull();
    expect(carriedRows(JSON.parse(lost), JSON.parse(member), ['a.stone'], standIn)).toEqual([{ id: 'a.stone', verdict: 'DIFFERS', sums: 1 }]);
    // The step: the train's side whole, the member's row whole at the end of its unit, then made anew once.
    const laid = layIn(train, member);
    expect(laid.laid).toEqual(['a.stone']);
    expect(stone(laid.text)).toEqual(stone(member));
    expect(rowsOf(JSON.parse(laid.text)).get('a.floor')).toEqual(rowsOf(JSON.parse(train)).get('a.floor'));
    const anew = text(joinedList, laid.text);
    expect(stone(anew).standInSha256).toEqual(memberMap);
    expect(anew).toBe(member);
    expect(carriedRows(JSON.parse(anew), JSON.parse(member), ['a.stone'], standIn)).toEqual([{ id: 'a.stone', verdict: 'carried', sums: 1 }]);
    // A member's register that was not made anew after the build (its row still reads stand-in) carries the same sums.
    const fromGrey = text(joinedList, layIn(train, memberGrey).text);
    expect(fromGrey).toBe(member);
    expect(carriedRows(JSON.parse(fromGrey), JSON.parse(memberGrey), ['a.stone'], standIn)[0].verdict).toBe('carried');
  });

  it('8a, the train\'s row reads stand-in and the list reads built: nothing is laid in, and the sums are made from the train\'s stand-in row as it lies', () => {
    const train = text([row('a.floor'), row('a.stone')]);
    const laid = layIn(train, member);
    expect(laid).toEqual({ text: train, laid: [] });
    expect(stone(text(joinedList, laid.text)).standInSha256).toEqual(memberMap);
    // As it lies, not as the disk reads: a sum the train's row holds is carried word for word.
    const stale = JSON.parse(train);
    rowsOf(stale).get('a.stone').files[0].sha256 = 'a-sum-no-file-has';
    expect(stone(text(joinedList, layIn(registerText(stale), member).text)).standInSha256).toEqual({ [draw]: 'a-sum-no-file-has' });
  });

  it('8b, the train\'s row reads built already: nothing is laid in, and the train\'s kept sums stand, whatever the member\'s register held', () => {
    const train = text([row('a.floor'), builtRow('a.stone')], text([row('a.floor'), row('a.stone')], null, { ...base, [draw]: '// the drawing as the train had it' }));
    const trainMap = { [draw]: 'sha-of:// the drawing as the train had it' };
    expect(stone(train).standInSha256).toEqual(trainMap);
    const laid = layIn(train, member);
    expect(laid).toEqual({ text: train, laid: [] });
    const anew = text(joinedList, laid.text);
    expect(stone(anew).standInSha256).toEqual(trainMap);
    // The check after the remake says so in plain words: the member's sums are not the ones kept.
    expect(carriedRows(JSON.parse(anew), JSON.parse(member), ['a.stone'], standIn)[0].verdict).toBe('DIFFERS');
    // A train's row that reads built and keeps none stays at none.
    const none = text([row('a.floor'), builtRow('a.stone')]);
    expect(stone(text(joinedList, layIn(none, member).text)).standInSha256).toBeNull();
  });

  it('an ended part that the train\'s side does not hold: without its row the remake fails, with its row laid in it stands as the member had it', () => {
    const web = row('a.web', { mark: ended, ended: { addendum, rule: 7, commit } });
    const withWeb = text([row('a.floor'), web], text([row('a.floor'), row('a.web')]));
    const train = text([row('a.floor')]);
    expect(make([row('a.floor'), web], train).faults.join('\n')).toMatch(new RegExp(`a\\.web\\): it carries the mark \`${ended}\` and never stood in the register`));
    const laid = layIn(train, withWeb);
    expect(laid.laid).toEqual(['a.web']);
    expect(text([row('a.floor'), web], laid.text)).toBe(withWeb);
    expect(carriedRows(JSON.parse(withWeb), JSON.parse(withWeb), ['a.web'], standIn)).toEqual([{ id: 'a.web', verdict: 'carried', sums: 0 }]);
  });

  it('a row of the member\'s register that no list holds is laid in, and the remake then stops on it: nothing leaves the register by this step', () => {
    const withGone = text([row('a.floor'), row('a.gone')]);
    const laid = layIn(text([row('a.floor')]), withGone);
    expect(laid.laid).toEqual(['a.gone']);
    expect(make([row('a.floor')], laid.text).faults).toEqual(['the part "a.gone" stands in the register and in no folder\'s list: nothing is removed from the register']);
  });

  it('refuses a register that is no JSON, or JSON and no register, with plain words, and writes nothing', () => {
    const train = text([row('a.floor')]);
    expect(() => registerOf('{ not json', 'parts/PARTS.json at abc')).toThrow('parts/PARTS.json at abc does not read as JSON: nothing is joined and nothing is written');
    for (const broken of ['{ not json', '', `<<<<<<< ours\n${train}=======\n${member}>>>>>>> theirs\n`]) {
      expect(() => layIn(broken, member)).toThrow(/the register of the train does not read as JSON/);
      expect(() => layIn(train, broken)).toThrow(/the register of the member does not read as JSON/);
    }
    for (const other of ['null', '[]', '{}', '{"units":[]}', '{"units":{"a":{}}}', '{"units":{"a":{"parts":{}}}}']) expect(() => layIn(train, other)).toThrow(/the register of the member is JSON and no register/);
    // git's answer: a commit or a file it does not have is a fault, never an empty register.
    expect(registerAt('abc', 'parts/PARTS.json', (args) => ({ status: 0, stdout: `${args.join(' ')}\n` }))).toBe('show abc:parts/PARTS.json\n');
    for (const answer of [{ status: 128, stdout: '' }, { status: null, stdout: '' }, { status: 0 }, null]) expect(() => registerAt('abc', 'parts/PARTS.json', () => answer)).toThrow('git gives no parts/PARTS.json at abc: nothing is joined and nothing is written');
    // The command's own file: one write, of the register, and it stands after the rows are laid in, so a fault before it writes nothing.
    const lines = readFileSync(rootPath('tools', 'parts-join.mjs'), 'utf8').split('\n');
    const writes = lines.map((line, i) => [line.trim(), i]).filter(([line]) => /writeFileSync\(|appendFileSync\(|rmSync\(|unlinkSync\(|renameSync\(/.test(line));
    expect(writes.map(([line]) => line)).toEqual(['writeFileSync(rootPath(path), text);']);
    expect(lines.findIndex((line) => line.includes('= layIn(trainText, memberText'))).toBeLessThan(writes[0][1]);
    expect(lines.findIndex((line) => line.includes('= layIn(trainText, memberText'))).toBeGreaterThan(-1);
    // Run on the tree as it stands: reads only. A way it does not know ends 2; a commit git does not know ends 1 with the plain words.
    const run = (...args) => spawnSync(process.execPath, [rootPath('tools', 'parts-join.mjs'), ...args], { cwd: rootPath(), encoding: 'utf8' });
    const before = readFileSync(rootPath(settings.register), 'utf8');
    expect(run('names', 'HEAD', 'HEAD')).toMatchObject({ status: 0, stdout: expect.stringMatching(/^rows: train (\d+), member \1; ids the member holds and the train does not: 0\nids both hold whose rows differ: 0\n$/) });
    expect(run('names', 'HEAD', '0000000000000000000000000000000000000000')).toMatchObject({ status: 1, stdout: '', stderr: `parts-join: git gives no ${settings.register} at 0000000000000000000000000000000000000000: nothing is joined and nothing is written\n` });
    expect(run('lay', 'HEAD', '0000000000000000000000000000000000000000').status).toBe(1);
    expect(run('lay', 'HEAD').status).toBe(2);
    expect(run('join').status).toBe(2);
    expect(readFileSync(rootPath(settings.register), 'utf8')).toBe(before);
  });

  it('gives the train\'s side byte for byte where the member holds no id that the train lacks, whatever form the train\'s text has', () => {
    const train = text([row('a.floor'), row('a.stone')]);
    const oneLine = JSON.stringify(JSON.parse(train));
    for (const side of [train, oneLine, `${train}\n\n`]) expect(layIn(side, memberGrey)).toEqual({ text: side, laid: [] });
    const real = readFileSync(rootPath(settings.register), 'utf8');
    expect(layIn(real, real)).toEqual({ text: real, laid: [] });
    expect(idsToLay(JSON.parse(real), JSON.parse(real))).toEqual([]);
    // A unit the train's register does not have at all comes with its folder and its file, and the row stands in it.
    const noUnit = JSON.parse(train);
    delete noUnit.units[unit];
    const laid = layIn(registerText(noUnit), memberGrey);
    expect(laid.laid).toEqual(['a.floor', 'a.stone']);
    expect(JSON.parse(laid.text).units[unit]).toEqual(JSON.parse(memberGrey).units[unit]);
    // An id that is in neither register reads MISSING, and is counted as not carried by the command.
    expect(carriedRows(JSON.parse(train), JSON.parse(memberGrey), ['a.stone', 'a.none'], standIn)).toEqual([{ id: 'a.stone', verdict: 'carried', sums: 0 }, { id: 'a.none', verdict: 'MISSING', sums: null }]);
  });
});

// The lead's ruling GC-20 point 4: `npm run parts` read a register that lies on disk and is no JSON as if no register
// lay there, and made it anew with every kept sum, start and mark gone, with no word of it. After a join that clashed
// in the register the file holds git's marks and is no JSON, so that is the very file this step meets.
describe('the register on disk that is no JSON (tools/lib/parts-run.mjs, readParts)', () => {
  const config = readConfig();
  const list = { [`${folder}/${settings.file}`]: JSON.stringify({ unit, parts: joinedList }) };
  const read = (onDisk) => readParts(config, repoOf(onDisk === null ? { ...base, ...list } : { ...base, ...list, [settings.register]: onDisk }));
  const words = `${settings.register} is on disk and does not read as JSON: what it keeps of each part cannot be read, so the register is not made anew and nothing is written. Put the file right (after a join that clashed in it: node tools/parts-join.mjs lay TRAIN MEMBER), then run npm run parts again.`;

  it('is a fault with plain words, where no register at all is read as before and a whole one keeps what it kept', () => {
    for (const broken of ['{ not json', '', `<<<<<<< ours\n${memberGrey}=======\n${member}>>>>>>> theirs\n`]) expect(() => read(broken)).toThrow(words);
    // No register there at all: read as today, the register made from the lists alone, no fault of this kind.
    const none = read(null);
    expect(none.faults).toEqual([]);
    expect(none.onDisk).toBe(null);
    expect(none.same).toBe(false);
    expect(none.text).toBe(text(joinedList, null));
    expect(stone(none.text).standInSha256).toBe(null);
    // A whole register there: its kept sums are carried, and the file reads the same as what would be written.
    const whole = read(member);
    expect(whole.faults).toEqual([]);
    expect(whole.same).toBe(true);
    expect(stone(whole.text).standInSha256).toEqual(memberMap);
  });

  it('ends the command with those words and an exit other than 0 before anything is written', () => {
    const lines = readFileSync(rootPath('tools', 'parts.mjs'), 'utf8').split('\n');
    const reads = lines.findIndex((line) => line.includes('got = readParts(readConfig());'));
    expect(lines[reads]).toBe('try { got = readParts(readConfig()); } catch (error) { console.error(`parts: ${error.message}`); process.exit(1); }');
    const writes = lines.map((line, i) => [line, i]).filter(([line]) => /\b(writeJson|writeFileSync|appendFileSync|rmSync|unlinkSync|renameSync|mkdirSync)\(/.test(line)).map(([, i]) => i);
    expect(writes.length).toBeGreaterThan(0);
    expect(Math.min(...writes)).toBeGreaterThan(reads);
  });
});
