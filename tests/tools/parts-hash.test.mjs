// Tests of the verdict of the hash term (tools/lib/parts-core.mjs: hashVerdict, hashVerdicts, hashLines): for every
// row of the register that reads built, whether it passes, is a relabel, or has no kept sums, against the sums the
// register keeps of its stand-in. They run on a made-up repo held in memory; the last ones read the real register
// and the command's own file. The verdict fails nothing and turns no row back.
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { HASH_VERDICTS, builtState, folderOfUnit, gatherParts, hashLines, hashVerdict, hashVerdicts, isMadeFile, partsSettings, registerText, statesOf } from '../../tools/lib/parts-core.mjs';

const config = readConfig();
const settings = partsSettings(config);
const [standIn, built, fallback] = statesOf(settings);
const [plain] = settings.madeBy[standIn];
const [passes, relabel, none] = HASH_VERDICTS;
const methodText = ['# Method', '## The parts register and fallback chain', '### The places', 'In a place the water is made in code.'].join('\n');
const unit = settings.units.find((u) => u !== settings.handsUnit && !settings.creatures.includes(u));
const draw = `${folderOfUnit(settings, unit)}/draw.ts`;
const made = `${folderOfUnit(settings, unit)}/made.ts`;
const model = `public/models/${unit}/a-floor.glb`;
const second = `public/models/${unit}/a-floor.rough.glb`;
const table = `public/models/${unit}/models.json`;
const script = { branch: 'agent/a-bake', commit: '0123abc', path: 'pipeline/blender/a/build.py' };

/** A made-up repo: `files` by path, each with its text; the sum of a file is read from its text. */
const repoOf = (files) => ({
  exists: (path) => path in files,
  isFolder: (path) => Object.keys(files).some((f) => f.startsWith(`${path}/`)),
  read: (path) => (path in files ? files[path] : null),
  sha256: (path) => `sha-of:${files[path]}`,
  folders: () => [],
});
const base = { [settings.methodFile]: methodText, [draw]: '// the drawing', [made]: '// the made list', [model]: 'model 1', [second]: 'rough 1', [table]: '{"parts":[]}' };
const row = (id, state, by, files, more = {}) => ({ id, name: `the ${id} of the test`, method: 'The places', state, madeOf: { by, files, ...(by === settings.scriptMade ? { script } : {}), ...(by === settings.codeMade ? { planned: { file: settings.methodFile, heading: 'The places', words: ['the water is made in code'] } } : {}) }, ...more });
const greyRow = (id, files = [draw]) => row(id, standIn, plain, files);
const scriptRow = (id, files) => row(id, built, settings.scriptMade, files);
const codeRow = (id, files) => row(id, built, settings.codeMade, files);
/** Gathers one writing of the register: the unit's rows on the files, after the register as it stood. */
const write = (rows, files = base, before = null) => {
  const got = gatherParts({ settings, repo: repoOf({ ...files, [`${folderOfUnit(settings, unit)}/${settings.file}`]: JSON.stringify({ unit, parts: rows }) }), before });
  expect(got.faults).toEqual([]);
  return got.register;
};
/** The verdict of one row after two writings: as a stand-in, then as it reads now. */
const after = (grey, now, files = base) => {
  const register = write([now], files, write([grey]));
  const hash = hashVerdicts(register, settings);
  expect(hash.rows.length).toBe(1);
  return { ...hash.rows[0], register, hash };
};

describe('the verdict of the hash term for a row that reads built', () => {
  it('reads the three words in their order, and a model under public/ as a made file, no table, no map and no code', () => {
    expect(HASH_VERDICTS).toEqual(['passes', 'relabel', 'no kept sums']);
    expect([model, second, table, draw, made, `public/models/${unit}/bark.colour.png`, 'pipeline/blender/a/build.py', `src/scenes/${unit}/a.glb`].map(isMadeFile)).toEqual([true, true, false, false, false, false, false, false]);
    expect(built).toBe(builtState(settings));
  });

  it('passes a row made by a script whose made file is new since its stand-in, or stands at another sum', () => {
    const isNew = after(greyRow('a.floor'), scriptRow('a.floor', [draw, model, table, made]));
    expect([isNew.verdict, isNew.term, isNew.why]).toEqual([passes, null, '1 of its 1 made file(s) new or changed since the sums kept of its stand-in']);
    const changed = after(greyRow('a.floor', [draw, model]), scriptRow('a.floor', [draw, model]), { ...base, [model]: 'model 2' });
    expect([changed.verdict, changed.term]).toEqual([passes, null]);
    // Two made files, one of them at its kept sum: one is enough.
    const one = after(greyRow('a.floor', [draw, model, second]), scriptRow('a.floor', [draw, model, second]), { ...base, [second]: 'rough 2' });
    expect([one.verdict, one.why]).toEqual([passes, '1 of its 2 made file(s) new or changed since the sums kept of its stand-in']);
  });

  it('reads as a relabel a row whose every file stands at the sum kept of its stand-in: the made file stood in the row while it still read stand-in', () => {
    const got = after(greyRow('a.floor', [draw, model, table, made]), scriptRow('a.floor', [draw, model, table, made]));
    expect([got.verdict, got.term, got.why]).toEqual([relabel, 'a', 'each of its 4 file(s) stands at the sum kept of its stand-in: nothing is new or changed']);
    // Its word stays: the register still reads it built, and the count of the states is as the lists give it.
    expect(got.register.units[unit].parts[0].state).toBe(built);
    expect(got.register.counts[built]).toBe(1);
  });

  it('reads as a relabel a row made by a script of which only code, a table or a map changed, or of which a file is gone: no made file is new or changed', () => {
    const grey = greyRow('a.floor', [draw, model, table, made]);
    const now = scriptRow('a.floor', [draw, model, table, made]);
    const code = after(grey, now, { ...base, [draw]: '// the drawing, changed' });
    expect([code.verdict, code.term, code.why]).toEqual([relabel, 'b', `it is made by a script and none of its 1 made file(s) is new or changed since the sums kept of its stand-in; only: ${draw}`]);
    const tableChanged = after(grey, now, { ...base, [table]: '{"parts":[1]}', [made]: '// changed' });
    expect([tableChanged.verdict, tableChanged.term, tableChanged.why]).toEqual([relabel, 'b', `it is made by a script and none of its 1 made file(s) is new or changed since the sums kept of its stand-in; only: ${table}, ${made}`]);
    const gone = after(grey, scriptRow('a.floor', [model, table, made]));
    expect([gone.verdict, gone.term, gone.why]).toEqual([relabel, 'b', `it is made by a script and none of its 1 made file(s) is new or changed since the sums kept of its stand-in; only: ${draw}`]);
    // A row made by a script that names no made file at all cannot pass.
    const noModel = after(greyRow('a.floor'), scriptRow('a.floor', [draw, table]));
    expect([noModel.verdict, noModel.term]).toEqual([relabel, 'b']);
  });

  it('says of a row the register never wrote as a stand-in that it has no kept sums, and counts it apart', () => {
    const first = write([scriptRow('a.floor', [draw, model])]);
    expect(first.units[unit].parts[0].standInSha256).toBeNull();
    const again = write([scriptRow('a.floor', [draw, model])], { ...base, [model]: 'model 2' }, first);
    for (const register of [first, again]) {
      const hash = hashVerdicts(register, settings);
      expect(hash.rows.map((r) => [r.id, r.verdict, r.term, r.why])).toEqual([['a.floor', none, 'c', 'the register keeps no sums of a stand-in for it: it was never written there as a stand-in']]);
      expect(hash.counts).toEqual({ [passes]: 0, [relabel]: 0, [none]: 1 });
    }
    expect(hashVerdict({ ...first.units[unit].parts[0], standInSha256: {} }, settings).verdict).toBe(none);
  });

  it('holds a row made by code to its files alone: a changed file passes, the same files are a relabel', () => {
    const changed = after(greyRow('a.water'), codeRow('a.water', [draw]), { ...base, [draw]: '// the drawing, with a built sheet' });
    expect([changed.verdict, changed.term, changed.why]).toEqual([passes, null, '1 of its file(s) new, changed or gone since the sums kept of its stand-in']);
    const more = after(greyRow('a.water'), codeRow('a.water', [draw, made]));
    expect(more.verdict).toBe(passes);
    const same = after(greyRow('a.water'), codeRow('a.water', [draw]));
    expect([same.verdict, same.term]).toEqual([relabel, 'a']);
  });

  it('gives a verdict to every row that reads built and to no other: no stand-in, no fallback, no ended row; the counts come to the built rows', () => {
    const grey = write([greyRow('a.floor', [draw, model]), greyRow('a.wall'), greyRow('a.roof'), greyRow('a.door'), greyRow('a.step')]);
    const fell = row('a.step', fallback, settings.madeBy[fallback][0], [draw], { fallback: { named: 'a named fallback', logged: 'kit/PROGRESS.md' } });
    const register = write([scriptRow('a.floor', [draw, model]), scriptRow('a.wall', [draw, model]), greyRow('a.roof'), scriptRow('a.door', [draw, model]), fell, scriptRow('a.new', [draw, model])], { ...base, [draw]: '// changed' }, grey);
    // One more row, as an ended part stands in a register: built as it last stood, with the mark.
    register.units[unit].parts.push({ ...register.units[unit].parts[1], id: 'a.ended', mark: settings.endedMark });
    const hash = hashVerdicts(register, settings);
    expect(hash.rows.map((r) => [r.id, r.unit, r.verdict, r.term])).toEqual([['a.floor', unit, relabel, 'b'], ['a.wall', unit, passes, null], ['a.door', unit, passes, null], ['a.new', unit, none, 'c']]);
    expect(hash.built).toBe(4);
    expect(hash.counts).toEqual({ [passes]: 2, [relabel]: 1, [none]: 1 });
    expect(hash.relabels).toEqual({ a: 0, b: 1 });
    expect(hashVerdicts(null, settings)).toEqual({ rows: [], built: 0, counts: { [passes]: 0, [relabel]: 0, [none]: 0 }, relabels: { a: 0, b: 0 } });
  });

  it('turns no row back and changes nothing: the register reads the same before and after, and a relabel is written built again at the next writing, with the same kept sums', () => {
    const grey = write([greyRow('a.floor', [draw, model])]);
    const register = write([scriptRow('a.floor', [draw, model])], base, grey);
    const text = registerText(register);
    expect(hashVerdicts(register, settings).rows[0].verdict).toBe(relabel);
    expect(registerText(register)).toBe(text);
    const next = write([scriptRow('a.floor', [draw, model])], base, register);
    expect(registerText(next)).toBe(text);
    expect(next.units[unit].parts[0]).toMatchObject({ state: built, standInSha256: { [draw]: `sha-of:${base[draw]}`, [model]: `sha-of:${base[model]}` } });
  });

  it('prints a line for every row and the count at their end, and says there that a relabel does not pass', () => {
    const grey = write([greyRow('a.floor', [draw, model]), greyRow('a.wall')]);
    const register = write([scriptRow('a.floor', [draw, model]), scriptRow('a.wall', [draw, model]), scriptRow('a.new', [draw, model])], base, grey);
    expect(hashLines(hashVerdicts(register, settings))).toEqual([
      'hash  relabel       a.floor: each of its 2 file(s) stands at the sum kept of its stand-in: nothing is new or changed',
      'hash  passes        a.wall: 1 of its 1 made file(s) new or changed since the sums kept of its stand-in',
      'hash  no kept sums  a.new: the register keeps no sums of a stand-in for it: it was never written there as a stand-in',
      'hash  of 3 part(s) that read built, by the sums the register keeps: 1 passes; 1 relabel (1 with every file at its kept sum, 0 made by a script with no made file new or changed); 1 no kept sums. A relabel keeps its word and does not pass. Nothing is failed or turned back for it.',
    ]);
    expect(hashLines(hashVerdicts(null, settings))).toEqual(['hash  of 0 part(s) that read built, by the sums the register keeps: 0 passes; 0 relabel (0 with every file at its kept sum, 0 made by a script with no made file new or changed); 0 no kept sums. A relabel keeps its word and does not pass. Nothing is failed or turned back for it.']);
  });
});

describe('the verdict on the register as it lies in the repo, and in the command', () => {
  const register = JSON.parse(readFileSync(rootPath(settings.register), 'utf8'));

  it('gives every row of the real register that reads built one verdict of the three, and the counts come to the register\'s own count of built parts', () => {
    const hash = hashVerdicts(register, settings);
    const builtRows = Object.values(register.units).flatMap((body) => body.parts).filter((part) => part.state === built && part.mark !== settings.endedMark);
    expect(hash.rows.map((r) => r.id)).toEqual(builtRows.map((part) => part.id));
    expect(hash.rows.every((r) => HASH_VERDICTS.includes(r.verdict))).toBe(true);
    expect(hash.built).toBe(register.counts[built]);
    expect(hash.counts[passes] + hash.counts[relabel] + hash.counts[none]).toBe(register.counts[built]);
    expect(hash.relabels.a + hash.relabels.b).toBe(hash.counts[relabel]);
    expect(hash.counts[none]).toBe(builtRows.filter((part) => part.standInSha256 === null).length);
    expect(hashLines(hash).length).toBe(register.counts[built] + 1);
  });

  it('is printed by the command and read by none of its return codes', () => {
    const lines = readFileSync(rootPath('tools', 'parts.mjs'), 'utf8').split('\n');
    expect(lines.filter((line) => line.includes('hashLines(hash)) console.log(line)')).length).toBe(1);
    const exits = lines.filter((line) => line.includes('process.exit'));
    expect(exits.map((line) => line.trim())).toEqual([
      'try { got = readParts(readConfig()); } catch (error) { console.error(`parts: ${error.message}`); process.exit(1); }',
      'process.exit(1);',
      'process.exit(same ? 0 : 1);',
    ]);
    // Between the verdicts and the end, the only conditions are the faults and the flag of the check, as they were.
    const from = lines.findIndex((line) => line.startsWith('const hash = '));
    expect(lines.slice(from + 1).filter((line) => /^\s*(if|else|while|for) /.test(line) || line.startsWith('if')).map((line) => line.trim())).toEqual(['for (const line of hashLines(hash)) console.log(line);', 'if (faults.length) {', 'if (flags.check) {']);
  });
});
