// Tests of the register of parts: the format of a folder's list (good and broken files) and the gathering
// of `npm run parts`. They run on a made-up repo held in memory; the last ones read the real one.
import { describe, it, expect } from 'vitest';
import { readConfig } from '../../tools/lib/config.mjs';
import { ADDENDA, builtState, folderOfUnit, gatherParts, headingsOf, layoutSaysOf, partsFileFaults, partsSettings, registerText, ruleText, sourceFolder, standInState, statesOf } from '../../tools/lib/parts-core.mjs';
import { commitBehindHead, commitWithin, readParts, repoOnDisk, trackedFiles } from '../../tools/lib/parts-run.mjs';
import { sumOfRows } from '../../tools/lib/record-list.mjs';
import { recordOf } from '../../tools/lib/capture.mjs';
import { WORLD_ADDRESS } from '../../tools/lib/preset-core.mjs';
import { runStill } from '../../tools/still.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';
import { openingListOf, sha256Hex, standInsOfDraw } from '../../src/capture/record-list.ts';

const config = readConfig();
const settings = partsSettings(config);
const [standIn, built, fallback] = statesOf(settings);
const [plain, staging] = settings.madeBy[standIn];
const methodText = ['# Method', '## The parts register and fallback chain', '### The places', 'In a place the water is made in code.', '### Hero things', '### The creatures', '### The hands and the tools'].join('\n');
const headings = headingsOf(methodText);
const sceneUnit = settings.units.find((u) => u !== settings.handsUnit && !settings.creatures.includes(u));
const otherScene = settings.units.find((u) => u !== sceneUnit && u !== settings.handsUnit && !settings.creatures.includes(u));
const creature = settings.units.find((u) => settings.creatures.includes(u));
const drawOf = (unit) => `${folderOfUnit(settings, unit)}/draw.ts`;
const row = (unit, id, more = {}) => ({ id, name: `the ${id} of the test`, method: 'The places', state: standIn, madeOf: { by: plain, files: [drawOf(unit)] }, ...more });
const listOf = (unit, rows) => JSON.stringify({ unit, parts: rows });

/** A made-up repo: `lists` gives the rows of each unit that has a folder; `more` adds or (null) removes files. */
function repo(lists, more = {}) {
  const files = { [settings.methodFile]: methodText };
  for (const [unit, rows] of Object.entries(lists)) {
    files[drawOf(unit)] = `// the drawing of ${unit}`;
    if (rows !== null) files[`${folderOfUnit(settings, unit)}/${settings.file}`] = typeof rows === 'string' ? rows : listOf(unit, rows);
  }
  for (const [path, text] of Object.entries(more)) { if (text === null) delete files[path]; else files[path] = text; }
  const under = (path) => Object.keys(files).filter((f) => f.startsWith(`${path}/`));
  return {
    all: () => Object.keys(files),
    exists: (path) => path in files,
    isFolder: (path) => under(path).length > 0,
    read: (path) => (path in files ? files[path] : null),
    sha256: (path) => `sha-of:${files[path]}`,
    folders: (path) => [...new Set(under(path).map((f) => f.slice(path.length + 1)).filter((f) => f.includes('/')).map((f) => f.split('/')[0]))],
  };
}
const gather = (lists, more, before) => gatherParts({ settings, repo: repo(lists, more), before: before ?? null });
const faultsOfFile = (data, unit = sceneUnit) => partsFileFaults(data, { settings, unit, headings });

describe('the format of a folder\'s list of parts', () => {
  it('takes a good list: a plain stand-in and staging in code both read as stand-ins', () => {
    expect(faultsOfFile({ unit: sceneUnit, parts: [row(sceneUnit, 'a.floor'), row(sceneUnit, 'a.wall', { madeOf: { by: staging, files: [drawOf(sceneUnit)] } })] })).toEqual([]);
  });

  it('names a state the kit does not have', () => {
    const faults = faultsOfFile({ unit: sceneUnit, parts: [row(sceneUnit, 'a.floor', { state: 'done' })] });
    expect(faults.join('\n')).toMatch(/part 1 \(a\.floor\): its state "done" is not a state of the kit/);
  });

  // Addendum 014, rule 6: a mark stands beside a row's state and is no state; a row that carries one does not fail for it.
  it('takes the mark of the stop\'s frames beside any state, counts the row in its state, and takes neither mark as a state', () => {
    const mark = settings.marks[0];
    expect(faultsOfFile({ unit: sceneUnit, parts: [row(sceneUnit, 'a.floor', { mark }), row(sceneUnit, 'a.wall', { mark: null })] })).toEqual([]);
    const got = gather({ [sceneUnit]: [row(sceneUnit, 'a.floor', { mark }), row(sceneUnit, 'a.wall')] });
    expect(got.faults).toEqual([]);
    expect(got.register.units[sceneUnit].parts.map((part) => [part.state, part.mark])).toEqual([[standIn, mark], [standIn, null]]);
    expect(got.register.counts).toEqual({ [standIn]: 2, [built]: 0, [fallback]: 0, [settings.endedMark]: 0 });
    for (const word of [mark, settings.endedMark]) expect(faultsOfFile({ unit: sceneUnit, parts: [row(sceneUnit, 'a.floor', { state: word })] }).join('\n')).toMatch(/is not a state of the kit/);
  });

  it('does not let a row read as built over a part that is a stand-in or staging in code (addendum 005, rules 54 and 55)', () => {
    for (const by of [plain, staging]) {
      const faults = faultsOfFile({ unit: sceneUnit, parts: [row(sceneUnit, 'a.floor', { state: built, madeOf: { by, files: [drawOf(sceneUnit)] } })] });
      expect(faults.join('\n')).toMatch(new RegExp(`a part in state "${built}" is made by one of`));
    }
  });

  it('asks a part made by script for the branch and the commit of its script (addendum 005, rule 56)', () => {
    const made = (script) => ({ unit: sceneUnit, parts: [row(sceneUnit, 'a.head', { state: built, method: 'Hero things', madeOf: { by: settings.scriptMade, files: ['public/models/head.glb'], script } })] });
    expect(faultsOfFile(made(undefined)).join('\n')).toMatch(/does not name the script's branch, commit and path/);
    expect(faultsOfFile(made({ branch: 'work/blender', commit: 'not a commit', path: 'blender/head.py' })).join('\n')).toMatch(/does not name the script's branch, commit and path/);
    expect(faultsOfFile(made({ branch: 'work/blender', commit: '0123abc', path: 'blender/head.py' }))).toEqual([]);
  });

  it('asks a built part made by code for the line of the kit that plans code for it (addendum 005, rule 55)', () => {
    const made = (planned) => ({ unit: creature, parts: [row(creature, 'c.gait', { state: built, method: 'The creatures', madeOf: { by: settings.codeMade, files: [drawOf(creature)], planned } })] });
    expect(faultsOfFile(made(undefined), creature).join('\n')).toMatch(/does not give the line of the kit that plans code for it/);
    expect(faultsOfFile(made('kit/03-METHOD.md, The creatures: a creature\'s gait is built by code'), creature).join('\n')).toMatch(/does not give the line of the kit that plans code for it \(addendum 005, rule 55\): `planned` is three keys/);
    expect(faultsOfFile(made({ file: 'kit/03-METHOD.md', heading: 'The creatures', words: ['a creature\'s gait is built by code'] }), creature)).toEqual([]);
  });

  it('asks a fallback for which one was taken and where it is logged', () => {
    const made = (more) => ({ unit: sceneUnit, parts: [row(sceneUnit, 'a.water', { state: fallback, madeOf: { by: settings.madeBy[fallback][0], files: [drawOf(sceneUnit)] }, ...more })] });
    expect(faultsOfFile(made({})).join('\n')).toMatch(/does not say which fallback was taken and where it is logged/);
    expect(faultsOfFile(made({ fallback: { named: 'the general fallback', logged: 'kit/PROGRESS.md, Method log' } }))).toEqual([]);
    expect(faultsOfFile({ unit: sceneUnit, parts: [row(sceneUnit, 'a.floor', { fallback: { named: 'x', logged: 'y' } })] }).join('\n')).toMatch(/names a fallback and is not in that state/);
  });

  it('names every other break of a row: no id, no name, a method that is no heading, no file, an unknown key, mark and light', () => {
    const faults = faultsOfFile({ unit: sceneUnit, parts: [
      { ...row(sceneUnit, 'ok'), id: '' },
      { ...row(sceneUnit, 'a.b'), name: '' },
      row(sceneUnit, 'a.c', { method: 'Magic' }),
      row(sceneUnit, 'a.d', { madeOf: { by: plain, files: [] } }),
      row(sceneUnit, 'a.e', { colour: 'grey' }),
      row(sceneUnit, 'a.f', { mark: 'finished' }),
      row(sceneUnit, 'a.g', { light: 'neon' }),
      row(sceneUnit, 'a.g'),
      row(sceneUnit, 'a.h', { madeOf: { by: plain, files: ['../outside.ts'] } }),
      row(sceneUnit, 'a.i', { usedBy: ['nowhere'] }),
    ] }).join('\n');
    expect(faults).toMatch(/part 1: its id is empty/);
    expect(faults).toMatch(/part 2 \(a\.b\): it has no name/);
    expect(faults).toMatch(/part 3 \(a\.c\): its method "Magic" is no heading/);
    expect(faults).toMatch(/part 4 \(a\.d\): its madeOf names no file/);
    expect(faults).toMatch(/part 5 \(a\.e\): it has a key the format does not know: "colour"/);
    expect(faults).toMatch(/part 6 \(a\.f\): its mark "finished" is not a mark/);
    expect(faults).toMatch(/part 7 \(a\.g\): its light "neon" is not a group/);
    expect(faults).toMatch(/part 8 \(a\.g\): its id stands twice in this file/);
    expect(faults).toMatch(/part 9 \(a\.h\): its file "\.\.\/outside\.ts" is not a path from the root/);
    expect(faults).toMatch(/part 10 \(a\.i\): its usedBy is not a list of other units/);
  });

  it('names a list that is no list, an empty one, and one whose unit is not its folder\'s', () => {
    expect(faultsOfFile([])).toEqual(['it is not an object with `unit` and `parts`']);
    expect(faultsOfFile({ unit: sceneUnit, parts: [] })).toEqual(['it lists no part']);
    expect(faultsOfFile({ unit: otherScene, parts: [row(sceneUnit, 'a.floor')] }).join('\n')).toMatch(/its unit reads/);
  });
});

describe('npm run parts: the gathering', () => {
  it('finds the folder of a unit of an area, of a creature and of the hands', () => {
    expect(folderOfUnit(settings, sceneUnit)).toBe(`${settings.folders.scenes}/${sceneUnit}`);
    expect(folderOfUnit(settings, creature)).toBe(`${settings.folders.creatures}/${creature}`);
    expect(folderOfUnit(settings, settings.handsUnit)).toBe(settings.folders.hands);
  });

  it('writes every part with its unit, its state and what it is made of; a unit with no folder waits', () => {
    const got = gather({ [sceneUnit]: [row(sceneUnit, 'a.floor')], [creature]: [row(creature, 'c.body', { method: 'The creatures' })], [settings.handsUnit]: [row(settings.handsUnit, 'h.blade', { method: 'The hands and the tools', usedBy: [sceneUnit] })] });
    expect(got.faults).toEqual([]);
    expect(got.waits).toEqual(settings.units.filter((u) => ![sceneUnit, creature, settings.handsUnit].includes(u)));
    expect(Object.keys(got.register.units)).toEqual(settings.units);
    const floor = got.register.units[sceneUnit].parts[0];
    expect(floor).toMatchObject({ id: 'a.floor', unit: sceneUnit, state: standIn, madeOf: { by: plain }, standInSha256: null });
    expect(floor.files).toEqual([{ path: drawOf(sceneUnit), sha256: `sha-of:// the drawing of ${sceneUnit}` }]);
    expect(got.register.units[settings.handsUnit].parts[0].usedBy).toEqual([sceneUnit]);
    expect(got.register.counts).toEqual({ [standIn]: 3, [built]: 0, [fallback]: 0, [settings.endedMark]: 0 });
    expect(got.register.states).toEqual(statesOf(settings));
    expect(standInState(settings)).toBe(standIn);
    expect(JSON.parse(registerText(got.register))).toEqual(got.register);
  });

  it('fails on a unit whose folder is there with no list in it', () => {
    const got = gather({ [sceneUnit]: null });
    expect(got.faults).toEqual([`the unit "${sceneUnit}" has its folder (${folderOfUnit(settings, sceneUnit)}) and no ${settings.file} in it`]);
  });

  it('fails on a part named twice in the world', () => {
    const got = gather({ [sceneUnit]: [row(sceneUnit, 'the.rope')], [otherScene]: [row(otherScene, 'the.rope')] });
    expect(got.faults.join('\n')).toMatch(/the part "the\.rope" is named twice: in .* and in /);
  });

  it('fails on a state the kit does not have, on a list that is not JSON, and on a file that is not in the repo', () => {
    expect(gather({ [sceneUnit]: [row(sceneUnit, 'a.floor', { state: 'nearly' })] }).faults.join('\n')).toMatch(/is not a state of the kit/);
    expect(gather({ [sceneUnit]: '{ not json' }).faults.join('\n')).toMatch(/it is not JSON/);
    expect(gather({ [sceneUnit]: [row(sceneUnit, 'a.floor', { madeOf: { by: plain, files: ['src/nowhere.ts'] } })] }).faults.join('\n')).toMatch(/its file is not in the repo: src\/nowhere\.ts/);
  });

  it('fails on a built part whose file lies on the disk and is not tracked by git, and where git gives no answer (addendum 005, rule 56)', () => {
    const model = 'public/models/head.glb';
    const head = row(sceneUnit, 'a.head', { state: built, method: 'Hero things', madeOf: { by: settings.scriptMade, files: [drawOf(sceneUnit), model], script: { branch: 'work/blender', commit: '0123abc', path: 'blender/head.py' } } });
    const made = (rows, tracked) => gatherParts({ settings, repo: { ...repo({ [sceneUnit]: rows }, { [model]: 'a model' }), tracked }, before: null });
    const good = made([head], () => true);
    expect(good.faults).toEqual([]);
    expect(good.register.units[sceneUnit].parts.map((part) => part.id)).toEqual(['a.head']);
    const loose = made([head], (path) => path !== model);
    expect(loose.faults).toHaveLength(1);
    expect(loose.faults[0]).toMatch(new RegExp(`part \\(a\\.head\\): it reads \`${built}\` and its file lies on the disk but is not tracked by git, so it is not on main \\(addendum 005, rule 56\\): public/models/head\\.glb$`));
    expect(loose.register.units[sceneUnit].parts).toEqual([]);
    const silent = made([head], () => null);
    expect(silent.faults).toHaveLength(1);
    expect(silent.faults[0]).toMatch(/git gave no answer on whether its files are tracked/);
    expect(silent.register.units[sceneUnit].parts).toEqual([]);
    // A built part made by code is asked of git as one made by script is; a stand-in is not asked.
    const coded = row(sceneUnit, 'a.water', { state: built, madeOf: { by: settings.codeMade, files: [drawOf(sceneUnit)], planned: { file: settings.methodFile, heading: 'The places', words: ['the water is made in code'] } } });
    expect(made([coded], () => true).faults).toEqual([]);
    expect(made([coded], () => false).faults.join('\n')).toMatch(/part \(a\.water\): .* is not tracked by git/);
    expect(made([row(sceneUnit, 'a.floor')], () => false).faults).toEqual([]);
    expect(builtState(settings)).toBe(built);
  });

  it('asks git itself which files it tracks, and gives no answer where git gives none', () => {
    expect([...trackedFiles(() => ({ status: 0, stdout: 'a/b.glb\0c d.png\0' }))]).toEqual(['a/b.glb', 'c d.png']);
    expect(trackedFiles(() => ({ status: 128, stdout: '' }))).toBeNull();
    expect(trackedFiles(() => { throw new Error('no git'); })).toBeNull();
    const calls = [];
    const disk = repoOnDisk({ tracked: () => { calls.push(1); return new Set(['a/b.glb']); } });
    expect([disk.tracked('a/b.glb'), disk.tracked('a/other.glb')]).toEqual([true, false]);
    expect(calls).toHaveLength(1);
    expect(repoOnDisk({ tracked: () => null }).tracked('a/b.glb')).toBeNull();
  });

  it('fails on a list in a folder that is the folder of no unit', () => {
    const stray = `${settings.folders.scenes}/attic/${settings.file}`;
    expect(gather({ [sceneUnit]: [row(sceneUnit, 'a.floor')] }, { [stray]: listOf('attic', [row(sceneUnit, 'x.y')]) }).faults).toEqual([`${stray} lies in a folder that is the folder of no unit of the config`]);
  });

  it('removes nothing: a part of the register that is in no list fails', () => {
    const first = gather({ [sceneUnit]: [row(sceneUnit, 'a.floor'), row(sceneUnit, 'a.wall')] });
    const second = gather({ [sceneUnit]: [row(sceneUnit, 'a.floor')] }, {}, first.register);
    expect(second.faults).toEqual(['the part "a.wall" stands in the register and in no folder\'s list: nothing is removed from the register']);
  });

  it('keeps the hashes of the stand-in files when a part stops being a stand-in', () => {
    const first = gather({ [sceneUnit]: [row(sceneUnit, 'a.head')] });
    const made = row(sceneUnit, 'a.head', { state: built, method: 'Hero things', madeOf: { by: settings.scriptMade, files: ['public/models/head.glb'], script: { branch: 'work/blender', commit: '0123abc', path: 'blender/head.py' } } });
    const second = gather({ [sceneUnit]: [made] }, { 'public/models/head.glb': 'a model' }, first.register);
    expect(second.faults).toEqual([]);
    const head = second.register.units[sceneUnit].parts[0];
    expect(head.standInSha256).toEqual({ [drawOf(sceneUnit)]: `sha-of:// the drawing of ${sceneUnit}` });
    expect(head.madeOf.script).toEqual({ branch: 'work/blender', commit: '0123abc', path: 'blender/head.py' });
    const third = gather({ [sceneUnit]: [made] }, { 'public/models/head.glb': 'a model' }, second.register);
    expect(third.register.units[sceneUnit].parts[0].standInSha256).toEqual(head.standInSha256);
  });

  it('names a key of tools.parts that the config does not hold', () => {
    const broken = structuredClone(config);
    delete broken.tools.parts.file;
    broken.tools.parts.madeBy = {};
    expect(() => partsSettings(broken)).toThrow(/tools\.parts\.madeBy.*tools\.parts\.file|tools\.parts\.file.*tools\.parts\.madeBy/);
  });
});

// Addendum 012, rule 7: a part that an addendum ends keeps its row, as it last stood, with the mark and the three.
describe('a part that an addendum ends (addendum 012, rule 7)', () => {
  const ended = settings.endedMark;
  const commit = 'abc1234';
  const addendum = '012-an-ended-part.md';
  const rules = ['# Addendum 012', '', 'Rule 6. A view. It names "the a.floor".', '', 'Rule 7. A part that an addendum ends.', '', '- This rule ends the rows whose names begin "the a.web".', '', '## What is whose', '', 'A heading ends the rule: "the a.wall".'].join('\n');
  const three = { addendum, rule: 7, commit };
  const web = (more = {}) => row(sceneUnit, 'a.web', { mark: ended, ended: three, ...more });
  const view = Object.keys(settings.views).find((id) => settings.views[id] === sceneUnit);
  const record = (made, parts, more = {}) => JSON.stringify({ made, view: { id: view, ofState: true }, drawn: { standIn: false }, standIns: parts === null ? undefined : parts.map((part) => ({ part, unit: sceneUnit, pieces: 1 })), listOf: 'draw', ...more });
  // What stands beside the lists where the mark stands: the layout with the unit's area and no solid of the web's name, and a kept record of a still of a view of the unit, without the web.
  const [keptFolder] = settings.keptFolders;
  const kept = `${keptFolder}/keep/still.json`;
  const area = settings.areas[sceneUnit];
  const box = (name, centre, size, more = {}) => ({ name, kind: 'prop', shape: 'box', centre, size, turn_y_deg: 0, ...more });
  const layoutOf = (solids, more = []) => JSON.stringify({ areas: [{ id: area, solids }, ...more] });
  const beside = () => ({ [settings.layout]: layoutOf([box('Floor', [0, -0.1, 0], [4, 0.2, 4])]), [kept]: record('2026-12-03T12:00:00.000Z', ['a.floor']) });
  /** The made-up repo with git's answers: every file is tracked, and `behind` are the commits that lie behind the head. */
  const withGit = (lists, more = {}, { behind = [commit], tracked = true, git = true } = {}) => {
    const plain = repo(lists, { [`${ADDENDA}/${addendum}`]: rules, ...more });
    if (!git) return plain;
    return { ...plain, trackedUnder: (folder) => (tracked ? plain.all().filter((f) => f.startsWith(`${folder}/`)) : null), behindHead: (c) => behind.includes(c), within: (c, of) => (of === 'unknown0' ? null : of.startsWith('with')) };
  };
  // The register as it last stood: the web and the floor, both stand-ins, the drawing as it then was.
  const before = () => gather({ [sceneUnit]: [row(sceneUnit, 'a.floor'), row(sceneUnit, 'a.web')] }).register;
  const after = (webRow = web(), more = {}, git = {}) => gatherParts({ settings, repo: withGit({ [sceneUnit]: [row(sceneUnit, 'a.floor'), webRow] }, { [drawOf(sceneUnit)]: '// the drawing, without the web', ...beside(), ...more }, git), before: before() });

  it('asks a row with the mark for the three and no more, and a row with the three for the mark', () => {
    expect(faultsOfFile({ unit: sceneUnit, parts: [web()] })).toEqual([]);
    for (const broken of [undefined, { addendum, rule: 7 }, { addendum, commit }, { rule: 7, commit }, { addendum: `kit/${addendum}`, rule: 7, commit }, { addendum, rule: '7', commit }, { addendum, rule: 0, commit }, { addendum, rule: 7, commit: 'main' }, { ...three, why: 'no place for it' }]) {
      expect(faultsOfFile({ unit: sceneUnit, parts: [web({ ended: broken })] }).join('\n')).toMatch(/does not give the three, and no more/);
    }
    expect(faultsOfFile({ unit: sceneUnit, parts: [row(sceneUnit, 'a.web', { ended: three })] }).join('\n')).toMatch(new RegExp(`has \`ended\` and does not carry the mark \`${ended}\``));
    expect(faultsOfFile({ unit: sceneUnit, parts: [row(sceneUnit, 'a.web', { mark: settings.marks[0], ended: three })] }).join('\n')).toMatch(/does not carry the mark/);
  });

  it('keeps the row as the register last had it, with the mark and the three, and counts it apart', () => {
    const was = before().units[sceneUnit].parts.find((r) => r.id === 'a.web');
    // The drawing has changed since, and a file of the row may be gone: the row's files are not read again.
    const got = after(web({ madeOf: { by: plain, files: ['src/gone.ts'] } }));
    expect(got.faults).toEqual([]);
    const rows = got.register.units[sceneUnit].parts;
    expect(rows.find((r) => r.id === 'a.web')).toEqual({ ...was, mark: ended, ended: three });
    expect(rows.find((r) => r.id === 'a.web').files).toEqual([{ path: drawOf(sceneUnit), sha256: `sha-of:// the drawing of ${sceneUnit}` }]);
    expect(rows.find((r) => r.id === 'a.floor').files[0].sha256).toBe('sha-of:// the drawing, without the web');
    expect(rows.find((r) => r.id === 'a.floor').ended).toBeUndefined();
    expect(got.register.counts).toEqual({ [standIn]: 1, [built]: 0, [fallback]: 0, [ended]: 1 });
    expect(got.register.row.ended).toContain(ended);
    // Written again on top of itself, the register reads the same: the hashes froze at the last writing before the mark.
    const again = gatherParts({ settings, repo: withGit({ [sceneUnit]: [row(sceneUnit, 'a.floor'), web()] }, { [drawOf(sceneUnit)]: '// the drawing, without the web' }), before: got.register });
    expect(registerText(again.register)).toBe(registerText(got.register));
  });

  it('fails on an ended row that never stood in the register, and on one that is not as it last stood', () => {
    const never = gatherParts({ settings, repo: withGit({ [sceneUnit]: [row(sceneUnit, 'a.floor'), web()] }), before: null });
    expect(never.faults.join('\n')).toMatch(new RegExp(`part \\(a\\.web\\): it carries the mark \`${ended}\` and never stood in the register`));
    expect(after(web({ name: 'the a.web of the test, renamed' })).faults.join('\n')).toMatch(/its name is not as the register last had it/);
    expect(after(web({ madeOf: { by: staging, files: [drawOf(sceneUnit)] } })).faults.join('\n')).toMatch(/its madeOf\.by is not as the register last had it/);
    expect(after(web({ method: 'Hero things', name: 'the a.web' })).faults.join('\n')).toMatch(/its name, method are not as the register last had them/);
  });

  it('lets the mark stand only when the addendum lies in the kit and ends the part by name under the rule named', () => {
    expect(after().faults).toEqual([]);
    expect(after(web(), { [`${ADDENDA}/${addendum}`]: null }).faults.join('\n')).toMatch(new RegExp(`the addendum it names, ${ADDENDA}/${addendum}, is not there`));
    expect(after(web({ ended: { ...three, rule: 9 } })).faults.join('\n')).toMatch(/has no rule 9/);
    // Rule 6 quotes another name, and so does the text under the next heading: neither ends the web.
    expect(after(web({ ended: { ...three, rule: 6 } })).faults.join('\n')).toMatch(/rule 6 of .* holds no name in double quotes that the name of this part is or begins with/);
    expect(after(web(), { [`${ADDENDA}/${addendum}`]: rules.replace('"the a.web"', 'the a.web').replace('"the a.wall"', '"the a.web"') }).faults.join('\n')).toMatch(/does not end it by name/);
    expect(ruleText(rules, 7)).toBe('Rule 7. A part that an addendum ends.\n\n- This rule ends the rows whose names begin "the a.web".\n');
    expect(ruleText(rules, 70)).toBeNull();
  });

  it('lets the mark stand only when its commit is one git knows and lies behind the head', () => {
    expect(after(web(), {}, { behind: [] }).faults.join('\n')).toMatch(/the commit abc1234 is not one git knows that lies behind the head of the tree/);
    const silent = after(web(), {}, { git: false }).faults.join('\n');
    expect(silent).toMatch(/git gave no answer on the commit abc1234/);
    expect(silent).toMatch(new RegExp(`git gave no answer on the files it tracks under ${sourceFolder(settings)}`));
    expect(after(web(), {}, { tracked: false }).faults.join('\n')).toMatch(/git gave no answer on the files it tracks/);
  });

  it('fails where the id of the ended part still stands in a tracked file of the source that is not its folder\'s list', () => {
    const drawing = { [drawOf(sceneUnit)]: "// the drawing\nthings.push({ part: 'a.web' });" };
    expect(after(web(), drawing).faults.join('\n')).toMatch(new RegExp(`its id still stands in 1 file\\(s\\) under ${sourceFolder(settings)}, the first: ${drawOf(sceneUnit)}`));
    // Its own list holds the id, and so may a file outside the source.
    expect(after(web(), { 'kit/PROGRESS.md': 'the row a.web is ended' }).faults).toEqual([]);
  });

  it('reads the newest kept record of a still of a view of the unit that lists its stand-ins: fails where the part is among them, and where no such record is kept', () => {
    // UNKNOWN does not let the mark stand (the lead's ruling of Dec 3, 2026, 7:16 PM MT): the fault names the record that is missing.
    const none = after(web(), { [kept]: null });
    expect(none.faults).toHaveLength(1);
    expect(none.faults[0]).toMatch(new RegExp(`part \\(a\\.web\\): the mark \`${ended}\` does not stand: a record is missing: no kept record lists the stand-ins of \`${sceneUnit}\`, so whether the standins view flags a pixel of the part is UNKNOWN\\..* a still of a view of the unit \\(.*${view.replace('.', '\\.')}.*\\) whose view\\.ofState is true, or a still of the world at the preset ${sceneUnit} with no tick asked for \\(npm run still -- --scene world --preset ${sceneUnit}\\)`));
    expect(none.ended).toEqual({ rows: 1, lines: [] });
    const old = { [kept]: null, [`${keptFolder}/keep/old.json`]: record('2026-12-03T10:00:00.000Z', ['a.floor', 'a.web']) };
    expect(after(web(), old).faults.join('\n')).toMatch(/the newest kept record that lists the stand-ins of .* \(.*old\.json, a still of the view .*, drawn in the state the view names\) holds the part among the stand-ins of the list it was drawn from/);
    const newer = { ...old, [`${keptFolder}/keep/new.json`]: record('2026-12-03T19:00:00.000Z', ['a.floor']) };
    const clean = after(web(), newer);
    expect(clean.faults).toEqual([]);
    expect(clean.ended).toEqual({ rows: 1, lines: [{ id: 'a.web', says: expect.stringMatching(/the record read: .*new\.json, a still of the view .*, drawn in the state the view names, made 2026-12-03T19:00:00\.000Z: it holds 1 stand-ins and the part is not among them; the record names no commit it was drawn at$/) }] });
    // The record of npm run keep holds the still's record as `madeWith.record`: it is read as the still's own.
    const byKeep = (parts) => ({ [kept]: null, [`${keptFolder}/keep/still.png.record.json`]: JSON.stringify({ made: '2026-12-03T22:00:00.000Z', kept: `${keptFolder}/keep/still.png`, madeWith: { file: 'still.json', record: JSON.parse(record('2026-12-03T19:00:00.000Z', parts)) } }) });
    expect(after(web(), byKeep(['a.floor'])).faults).toEqual([]);
    expect(after(web(), byKeep(['a.web'])).faults.join('\n')).toMatch(/still\.png\.record\.json, a still of the view .*\) holds the part among the stand-ins/);
    // A record that lists no stand-ins, one of another unit's view, a working still (the lead's ruling of 7:19 PM MT: only a
    // record whose view.ofState is true is taken) and one that is no record of a still say nothing: the record is missing.
    const says = { [`${keptFolder}/keep/mute.json`]: record('2026-12-03T20:00:00.000Z', null), [`${keptFolder}/keep/other.json`]: record('2026-12-03T21:00:00.000Z', ['a.floor'], { view: { id: 'no.view', ofState: true } }), [`${keptFolder}/keep/working.json`]: record('2026-12-03T21:30:00.000Z', ['a.floor'], { view: { id: view, tick: 100, tickAsked: 100, ofState: false } }), [`${keptFolder}/keep/unsaid.json`]: record('2026-12-03T21:40:00.000Z', ['a.floor'], { view: { id: view } }), [`${keptFolder}/keep/list.json`]: '[1, 2]' };
    expect(after(web(), { ...says, [kept]: null }).faults.join('\n')).toMatch(/a record is missing/);
    // None of them hides an older record that does say, and a newer working still that holds the part does not fail the mark.
    expect(after(web(), says).faults).toEqual([]);
    expect(after(web(), { [`${keptFolder}/keep/working.json`]: record('2026-12-03T21:30:00.000Z', ['a.web'], { view: { id: view, tick: 100, tickAsked: 100, ofState: false } }) }).faults).toEqual([]);
  });

  it('reads a kept record of a still of a view only where it says its list is of the still\'s own draw: one without the word, or whose word is another, is never read as the view\'s', () => {
    // The lead's ruling of Dec 9, 2026, 10:51 PM MT (Q2): every record says in one word which state its list is of
    // (`listOf`, tools/lib/record-list.mjs). A record without the word is read as the page as it opened, which for a
    // view is not the state the view names: the record is missing, whatever its list holds.
    const made = '2026-12-03T19:00:00.000Z';
    const alone = (text) => after(web(), { [kept]: text });
    expect(alone(record(made, ['a.floor'])).faults).toEqual([]);
    expect(alone(record(made, ['a.floor', 'a.web'])).faults.join('\n')).toMatch(/holds the part among the stand-ins/);
    for (const listOf of [undefined, 'opening', 'tick', 'no such word', 7]) {
      const clean = alone(record(made, ['a.floor'], { listOf }));
      expect(clean.faults, String(listOf)).toHaveLength(1);
      expect(clean.faults[0], String(listOf)).toMatch(/a record is missing: no kept record lists the stand-ins of /);
      expect(clean.faults[0], String(listOf)).toContain('A record of a view is read only where it says its list is of the still\'s own draw (`listOf`: draw); one without that word holds the list of the page as it opened');
      expect(clean.ended, String(listOf)).toEqual({ rows: 1, lines: [] });
      // Its list is not held against the part either: what it holds says nothing of the view.
      const held = alone(record(made, ['a.floor', 'a.web'], { listOf })).faults.join('\n');
      expect(held, String(listOf)).toMatch(/a record is missing/);
      expect(held, String(listOf)).not.toMatch(/holds the part among the stand-ins/);
    }
    // The record as npm run keep holds it (`madeWith.record`) is held the same way.
    const byKeep = (more) => ({ [kept]: null, [`${keptFolder}/keep/still.png.record.json`]: JSON.stringify({ made: '2026-12-03T22:00:00.000Z', kept: `${keptFolder}/keep/still.png`, madeWith: { file: 'still.json', record: JSON.parse(record(made, ['a.floor'], more)) } }) });
    expect(after(web(), byKeep({})).faults).toEqual([]);
    expect(after(web(), byKeep({ listOf: undefined })).faults.join('\n')).toMatch(/a record is missing/);
    // A newer record without the word does not hide an older one that says draw, and does not fail the mark by what it holds.
    expect(after(web(), { [`${keptFolder}/keep/newer.json`]: record('2026-12-04T09:00:00.000Z', ['a.floor', 'a.web'], { listOf: undefined }) }).faults).toEqual([]);
  });

  it('takes a kept still of the world at the unit\'s own preset as well, says which of the two kinds it read, and holds the record to the commit that ends the part', () => {
    // The lead's ruling of Dec 3, 2026, 7:22 PM MT: such a record holds the list of the whole world that the standins view flags from.
    const atPreset = (made, parts, drawn = {}, more = {}) => JSON.stringify({ made, drawn: { kind: 'frame', index: 0, tick: 0, scene: 'world', preset: sceneUnit, ...drawn }, standIns: parts.map((part) => ({ part, unit: sceneUnit, pieces: 1 })), ...more });
    const world = `${keptFolder}/keep/world.json`;
    const alone = (text) => after(web(), { [kept]: null, [world]: text });
    const clean = alone(atPreset('2026-12-03T19:00:00.000Z', ['a.floor']));
    expect(clean.faults).toEqual([]);
    expect(clean.ended.lines[0].says).toMatch(new RegExp(`the record read: ${world}, a still of the world at the preset ${sceneUnit}, no tick asked for, made 2026-12-03T19:00:00\\.000Z: the list read is of the page as it opened, not of the frame's own draw; it holds 1 stand-ins and the part is not among them`));
    expect(alone(atPreset('2026-12-03T19:00:00.000Z', ['a.floor', 'a.web'])).faults.join('\n')).toMatch(new RegExp(`\\(${world}, a still of the world at the preset ${sceneUnit}, no tick asked for\\) holds the part among the stand-ins`));
    // The still's own record writes `view: null` where no view was asked for: taken as well.
    expect(alone(atPreset('2026-12-03T19:00:00.000Z', ['a.floor'], {}, { view: null })).faults).toEqual([]);
    expect(alone(atPreset('2026-12-03T19:00:00.000Z', ['a.floor'], {}, { view: { id: 'no.view.of.the.config', ofState: true } })).faults.join('\n')).toMatch(/a record is missing/);
    // Not such a record: another scene, another unit's preset, a preset that is no unit's own, a frame of a take, a tick.
    for (const drawn of [{ scene: 'testscene' }, { preset: settings.units.find((u) => u !== sceneUnit) }, { preset: `setback.${sceneUnit}.end` }, { index: 3 }, { tick: 90 }]) {
      expect(alone(atPreset('2026-12-03T19:00:00.000Z', ['a.floor'], drawn)).faults.join('\n'), JSON.stringify(drawn)).toMatch(/a record is missing/);
    }
    // The newest of the two kinds is the one read.
    expect(after(web(), { [world]: atPreset('2026-12-03T19:00:00.000Z', ['a.floor', 'a.web']) }).faults.join('\n')).toMatch(/world\.json, a still of the world/);
    expect(after(web(), { [world]: atPreset('2026-12-03T09:00:00.000Z', ['a.floor', 'a.web']) }).faults).toEqual([]);
    // The commit the record was drawn at: git says whether the commit that ends the part is in it (the made-up git: yes for "with…", no answer for "unknown0", no otherwise).
    const drawnAt = (code) => alone(atPreset('2026-12-03T19:00:00.000Z', ['a.floor'], {}, { code: { commit: code } }));
    expect(drawnAt('with123').faults).toEqual([]);
    expect(drawnAt('with123').ended.lines[0].says).toMatch(/it was drawn at with123, which holds the commit abc1234$/);
    expect(drawnAt('before1').faults.join('\n')).toMatch(/was drawn at the commit before1, and the commit abc1234 that ends the part is not in it: the record is of the tree before the part was ended/);
    expect(drawnAt('unknown0').faults).toEqual([]);
    expect(drawnAt('unknown0').ended.lines[0].says).toMatch(/it was drawn at unknown0, of which git could not tell whether it holds the commit abc1234$/);
    // A repo that cannot ask git this (no `within`) is no fault either, and says so.
    const plain = withGit({ [sceneUnit]: [row(sceneUnit, 'a.floor'), web()] }, { [drawOf(sceneUnit)]: '// the drawing', ...beside(), [kept]: null, [world]: atPreset('2026-12-03T19:00:00.000Z', ['a.floor'], {}, { code: { commit: 'before1' } }) });
    delete plain.within;
    expect(gatherParts({ settings, repo: plain, before: before() }).ended.lines[0].says).toMatch(/git could not tell/);
  });

  it('reads the frame\'s own rows of a kept still of the world at a preset where its record proves them, refuses the record where the proof does not agree and never reads an older one in its place, and reads a record that tells nothing of the frame as before', () => {
    // The lead's ruling of Dec 10, 2026, 12:17 AM MT, 7 b (1) to (3). The object is the one the page lays into the
    // record of a frame (src/capture/record-list.ts, standInsOfDraw); made here by hand, with the sum of this side.
    const rowsOf = (parts) => parts.map((part) => ({ part, unit: sceneUnit, pieces: 1 }));
    const told = (opening, drawn, more = {}) => ({
      listOf: 'draw', parts: drawn.length, pieces: drawn.length, sha256: sumOfRows(rowsOf(drawn)), openingSha256: sumOfRows(rowsOf(opening)),
      joined: rowsOf(drawn.filter((part) => !opening.includes(part))), left: opening.filter((part) => !drawn.includes(part)).sort(), ...more,
    });
    const atPreset = (made, parts, object, more = {}) => JSON.stringify({ made, drawn: { kind: 'frame', index: 0, tick: 0, scene: 'world', preset: sceneUnit, ...(object === undefined ? {} : { standInsOfDraw: object }) }, standIns: rowsOf(parts), listOf: 'opening', ...more });
    const world = `${keptFolder}/keep/world.json`;
    const older = `${keptFolder}/keep/older.json`;
    const alone = (text, more = {}) => after(web(), { [kept]: null, [world]: text, ...more });
    const kind = `a still of the world at the preset ${sceneUnit}, no tick asked for`;

    // (1) The page opened with the web among its stand-ins, and the frame's own list holds it no more: the frame's
    // rows are read, the web is not among them, and the line says the frame's own draw.
    const proven = alone(atPreset('2026-12-10T09:00:00.000Z', ['a.floor', 'a.web'], told(['a.floor', 'a.web'], ['a.floor'])));
    expect(proven.faults).toEqual([]);
    expect(proven.ended.lines[0].says).toContain(`the record read: ${world}, ${kind}, made 2026-12-10T09:00:00.000Z: the list read is of the frame's own draw, held by the counts and the sum the page's record of the frame tells (\`standInsOfDraw\`); it holds 1 stand-ins and the part is not among them`);
    expect(proven.ended.lines[0].says).not.toContain('the list read is of the page as it opened');
    // The other way round: the page opened without the web and the frame's own list holds it. The frame's rows are read.
    expect(alone(atPreset('2026-12-10T09:00:00.000Z', ['a.floor'], told(['a.floor'], ['a.floor', 'a.web']))).faults.join('\n')).toContain(`(${world}, ${kind}) holds the part among the stand-ins of the list it was drawn from`);
    // A record whose list beside it is the frame's own already (the still's word `draw`) is read the same way.
    expect(alone(atPreset('2026-12-10T09:00:00.000Z', ['a.floor'], told(['a.floor', 'a.web'], ['a.floor']), { listOf: 'draw' })).faults).toEqual([]);

    // (2) The object is there and the rows do not come out at it: refused, by a fault that names the record and
    // what did not agree, whatever the cause.
    const refusals = [
      [told(['a.floor', 'a.web'], ['a.floor'], { sha256: 'f'.repeat(64) }), /the object's sum of the frame's list is f{64} and the rows come to [0-9a-f]{64}; the list beside the record is the page's copy of its opening list \(both sums are [0-9a-f]{64}\), so the side that is off is what the object tells of the draw/],
      [told(['a.floor', 'a.web'], ['a.floor'], { parts: 2 }), /the object says 2 stand-in parts and the rows come to 1/],
      [told(['a.floor', 'a.web'], ['a.floor'], { pieces: 5 }), /the object says 5 pieces and the rows come to 1/],
      [told(['a.floor', 'a.web'], ['a.floor'], { left: [] }), /the object says 1 stand-in parts and the rows come to 2/],
      [told(['a.floor', 'a.web'], ['a.floor'], { sha256: null, openingSha256: null }), /the page had no sum for the frame's list \(`sha256` is null\): it was not opened at a safe address/],
      [told(['a.floor', 'a.web'], ['a.floor'], { joined: null, left: null }), /`joined` and `left` are null, as the page writes them where the object would weigh more than 2000 bytes \(the cap\)/],
      [told(['a.floor', 'a.web'], ['a.floor'], { listOf: 'opening' }), /the object does not say that it is of the frame's own draw/],
      // The list beside the record is not the one the page told the difference against: said by the opening's sum.
      [told(['a.floor'], ['a.floor']), /the object says 1 stand-in parts and the rows come to 2; the object says 1 pieces and the rows come to 2; the object's sum of the frame's list is [0-9a-f]{64} and the rows come to [0-9a-f]{64}; the list beside the record is not the page's copy of its opening list \(its sum is [0-9a-f]{64}, the page's `openingSha256` is [0-9a-f]{64}\), so the side that is off is the list beside the record/],
    ];
    for (const [object, why] of refusals) {
      const refused = alone(atPreset('2026-12-10T09:00:00.000Z', ['a.floor', 'a.web'], object));
      expect(refused.faults, JSON.stringify(object)).toHaveLength(1);
      expect(refused.faults[0], JSON.stringify(object)).toContain(`part (a.web): the mark \`${ended}\` does not stand: the newest kept record that lists the stand-ins of \`${sceneUnit}\` (${world}, ${kind}) is refused: the page's record of the frame tells the stand-in parts of the frame's own list (\`standInsOfDraw\`) and the list beside the record does not come out at it: `);
      expect(refused.faults[0], JSON.stringify(object)).toMatch(why);
      expect(refused.faults[0], JSON.stringify(object)).toContain('No older record is read in its place');
      // An older record that would pass, of either kind, is not read in its place.
      const withOlder = alone(atPreset('2026-12-10T09:00:00.000Z', ['a.floor', 'a.web'], object), { [older]: atPreset('2026-12-09T09:00:00.000Z', ['a.floor']), [kept]: record('2026-12-08T12:00:00.000Z', ['a.floor']) });
      expect(withOlder.faults, JSON.stringify(object)).toHaveLength(1);
      expect(withOlder.faults[0], JSON.stringify(object)).toContain(`(${world}, ${kind}) is refused`);
    }
    // A refused record that is the older one does not stand in the way of a newer one.
    expect(alone(atPreset('2026-12-10T09:00:00.000Z', ['a.floor']), { [older]: atPreset('2026-12-09T09:00:00.000Z', ['a.floor', 'a.web'], told(['a.floor', 'a.web'], ['a.floor'], { parts: 2 })) }).faults).toEqual([]);

    // (3) No object: read as before, with the sentence of before, also where a newer record tells one that is proven.
    const asBefore = alone(atPreset('2026-12-03T19:00:00.000Z', ['a.floor']));
    expect(asBefore.faults).toEqual([]);
    expect(asBefore.ended.lines[0].says).toContain(`the record read: ${world}, ${kind}, made 2026-12-03T19:00:00.000Z: the list read is of the page as it opened, not of the frame's own draw; it holds 1 stand-ins and the part is not among them`);
    expect(alone(atPreset('2026-12-03T19:00:00.000Z', ['a.floor', 'a.web'])).faults.join('\n')).toContain(`(${world}, ${kind}) holds the part among the stand-ins of the list it was drawn from`);
    expect(alone(atPreset('2026-12-03T19:00:00.000Z', ['a.floor', 'a.web'], null)).faults.join('\n')).toContain('holds the part among the stand-ins of the list it was drawn from');
    // The kept record of before stays the one read until a newer one comes; then the newer is read.
    const newer = alone(atPreset('2026-12-03T19:00:00.000Z', ['a.floor', 'a.web']), { [`${keptFolder}/keep/newer.json`]: atPreset('2026-12-10T09:00:00.000Z', ['a.floor', 'a.web'], told(['a.floor', 'a.web'], ['a.floor'])) });
    expect(newer.faults).toEqual([]);
    expect(newer.ended.lines[0].says).toContain(`${keptFolder}/keep/newer.json, ${kind}, made 2026-12-10T09:00:00.000Z: the list read is of the frame's own draw`);
  });

  it('reads the still\'s own written record of a frame at a preset by the word that lies beside its list: with the word draw the rows come out as themselves; with the word draw and a proof that does not agree the refusal says that the opening\'s sum tells nothing of that list; with the word opening it says by the opening\'s sum which side is off', async () => {
    // The lead's ruling of Dec 10, 2026, 1:32 AM MT, point 5. The record is the one tools/still.mjs writes (runStill,
    // with recordOf of tools/lib/capture.mjs) of a page that is a stand-in of this test's own: no browser is started,
    // nothing is drawn and nothing is written to disk. The page's record of the frame holds what the page's own holds
    // (src/capture/interface.ts, frame: kind, index, tick, preset, scene), and the object in it is made by the page's
    // own function, in node (src/capture/record-list.ts, standInsOfDraw).
    const rowsOf = (parts) => parts.map((part) => ({ part, unit: sceneUnit, pieces: 1 }));
    const world = `${keptFolder}/keep/world.json`;
    const kind = `a still of the world at the preset ${sceneUnit}, no tick asked for`;
    const resting = { tick: 0, walker: { head: { p: [1.5, 0.95, 49] }, hands: { main: { p: [1.7, 0.7, 48.6] }, other: { p: [1.3, 0.7, 48.6] } } } };
    /** The record the still writes of frame 0 at the unit's preset: `opening` is the list the page gives as it opened, `told` the object in its record of the frame. */
    const stillOf = async (opening, told) => {
      const written = {};
      const page = {
        async openShowcase({ width, height }) {
          return {
            scene: WORLD_ADDRESS.scene, width, height, loadSeconds: 0, browser: 'no browser: a stand-in of this test',
            page: { evaluate: async (fn) => (/testscene\?\.parts/.test(String(fn)) ? opening.map((row) => ({ ...row, models: 0, flaggedModels: 0, sheets: 0, ball: null })) : resting) },
            info: { hashes: {}, versions: {}, graphics: {}, seed: config.seed, scene: { name: WORLD_ADDRESS.scene }, standIns: opening, presets: [START_PRESET, ...settings.units].map((name) => ({ name })), world: { drawn: true, state: true, drawings: [], reachedBy: { world: 'scene=world', testscene: 'scene=testscene' } } },
            async close() {},
          };
        },
        async loadTake(session, take) { return { id: 'c'.repeat(64), preset: take.preset, presetBuilt: true, presetLacks: null, seed: config.seed, inputs: 0, inputsHandled: 0, frames: take.frames ?? null, standIn: true, scene: session.scene }; },
        async drawFrame(session, index) { return { png: Buffer.from('pixels made by code'), sha256: 'a'.repeat(64), pixelSha256: 'b'.repeat(64), seconds: 0, width: session.width, height: session.height, record: { kind: 'frame', index, tick: 0, samples: 1, seed: config.seed, preset: sceneUnit, scene: WORLD_ADDRESS.scene, standIn: true, listOf: 'opening', standInsOfDraw: told } }; },
        async drawStill() { throw new Error('a frame is asked for, never a still of a view'); },
        recordOf,
        standInTake: (c) => ({ preset: START_PRESET, seed: c.seed, inputs: [] }),
        writeOut(file, data) { written[file] = data; return file; },
      };
      const made = await runStill({ flags: { scene: WORLD_ADDRESS.scene, preset: sceneUnit, tier: 'rough' }, config, capture: page, say: () => {} });
      const texts = Object.entries(written).filter(([file]) => file.endsWith('.json')).map(([, text]) => text);
      expect(texts).toHaveLength(1);
      expect(JSON.parse(texts[0])).toEqual(JSON.parse(JSON.stringify(made.record)));
      return { text: texts[0], record: made.record };
    };
    const read = (text) => after(web(), { [kept]: null, [world]: text });
    const refusal = (why) => [`part (a.web): the mark \`${ended}\` does not stand: the newest kept record that lists the stand-ins of \`${sceneUnit}\` (${world}, ${kind}) is refused: the page's record of the frame tells the stand-in parts of the frame's own list (\`standInsOfDraw\`) and the list beside the record does not come out at it: ${why}. No older record is read in its place (addendum 012, rule 7)`];
    const [floor, both] = [rowsOf(['a.floor']), rowsOf(['a.floor', 'a.web'])];
    // The page opened with the web among its stand-ins and the frame's own list holds it no more.
    const told = await standInsOfDraw(floor, await openingListOf(both, sha256Hex), sha256Hex);
    expect(told).toMatchObject({ listOf: 'draw', parts: 1, pieces: 1, sha256: sumOfRows(floor), openingSha256: sumOfRows(both), joined: [], left: ['a.web'] });

    // THE WORD DRAW, PASSING. The still lays the frame's own rows beside its record with the word draw; read back,
    // they come out as themselves at the object, and the line says the frame's own draw.
    const proven = await stillOf(both, told);
    expect(proven.record).toMatchObject({ listOf: 'draw', standIns: floor, view: null, drawn: { kind: 'frame', index: 0, tick: 0, scene: WORLD_ADDRESS.scene, preset: sceneUnit, standInsOfDraw: told } });
    const passed = read(proven.text);
    expect(passed.faults).toEqual([]);
    expect(passed.ended.lines[0].says).toContain(`the record read: ${world}, ${kind}, made ${proven.record.made}: the list read is of the frame's own draw, held by the counts and the sum the page's record of the frame tells (\`standInsOfDraw\`); it holds 1 stand-ins and the part is not among them`);

    // THE WORD DRAW, FAILING. The still never writes the word draw where the gate fails (frame-list.test.mjs), so
    // this is its written record with one thing changed after it was written. The list beside it says it is the
    // frame's own: it is not the list the page's opening sum is of, and the refusal says so and blames neither side.
    const ofDraw = 'the list beside the record says it is the frame\'s own (`listOf`: draw), so the opening\'s sum tells nothing of it';
    const changed = (change) => { const record = JSON.parse(proven.text); change(record); return JSON.stringify(record, null, 1); };
    // The object's count of pieces, changed.
    expect(read(changed((record) => { record.drawn.standInsOfDraw.pieces = 6; })).faults).toEqual(refusal(`the object says 6 pieces and the rows come to 1; ${ofDraw}`));
    // A row laid into the list beside the record that the object knows nothing of.
    const more = rowsOf(['a.floor', 'a.wall']);
    expect(read(changed((record) => { record.standIns = more; })).faults).toEqual(refusal(`the object says 1 stand-in parts and the rows come to 2; the object says 1 pieces and the rows come to 2; the object's sum of the frame's list is ${sumOfRows(floor)} and the rows come to ${sumOfRows(more)}; ${ofDraw}`));

    // THE WORD OPENING, FAILING. The page's object does not come out at the list the page gave as it opened: the
    // still keeps that list with the word opening, and the refusal says by the opening's sum which side is off.
    // The list beside the record is the page's copy of its opening list: what the object tells of the draw is off.
    const offDraw = await stillOf(both, { ...told, parts: 9 });
    expect(offDraw.record).toMatchObject({ listOf: 'opening', standIns: both, drawn: { standInsOfDraw: { ...told, parts: 9 } } });
    expect(read(offDraw.text).faults).toEqual(refusal(`the object says 9 stand-in parts and the rows come to 1; the list beside the record is the page's copy of its opening list (both sums are ${sumOfRows(both)}), so the side that is off is what the object tells of the draw`));
    // The list the tool was given as the page opened is another than the page's copy: that list is off.
    const other = rowsOf(['a.floor', 'a.wall', 'a.web']);
    const offList = await stillOf(other, told);
    expect(offList.record).toMatchObject({ listOf: 'opening', standIns: other, drawn: { standInsOfDraw: told } });
    expect(read(offList.text).faults).toEqual(refusal(`the object says 1 stand-in parts and the rows come to 2; the object says 1 pieces and the rows come to 2; the object's sum of the frame's list is ${sumOfRows(floor)} and the rows come to ${sumOfRows(more)}; the list beside the record is not the page's copy of its opening list (its sum is ${sumOfRows(other)}, the page's \`openingSha256\` is ${sumOfRows(both)}), so the side that is off is the list beside the record`));
  });

  it('measures the layout by code, with no browser: fails on a solid of the part\'s name, on room left between the solids its name names, and on a layout it cannot read', () => {
    expect(after().ended.lines[0].says).toContain(`no solid of the 1 areas of the layout carries its name; its name names 0 solid(s) of area ${area}, so nothing between two solids was measured (${settings.layout})`);
    expect(after(web(), { [settings.layout]: null }).faults.join('\n')).toMatch(new RegExp(`the layout cannot be read, or has no area \\(${settings.layout}\\)`));
    expect(after(web(), { [settings.layout]: '{ not json' }).faults.join('\n')).toMatch(/the layout cannot be read/);
    // A solid of the part's name, in whichever area: something still stops a body under that name.
    const named = layoutOf([], [{ id: 'far', solids: [box('the a.web of the test', [0, 1, 0], [1, 2, 0.3])] }]);
    expect(after(web(), { [settings.layout]: named }).faults.join('\n')).toMatch(/the layout still holds a solid of its name, in area far/);
    // The measure itself, on a part named as a stand-in to the wall is: after the thing it widens and the wall it reaches.
    const part = { name: 'STAND-IN to the wall: Webs, as far as Left wall' };
    const wall = box('Left wall', [-2.9, 3.25, -20], [0.8, 6.5, 15]);
    const lay = (...solids) => JSON.parse(layoutOf(solids));
    const wide = layoutSaysOf(part, lay(wall, box('Webs', [0, 2.5, -27], [5, 5, 0.3])), area);
    expect(wide.faults).toEqual([]);
    expect(wide.says).toBe(`no solid of the 1 areas of the layout carries its name; "Webs" and "Left wall" of area ${area} leave 0.000 m open between them (along x their faces meet)`);
    const narrow = layoutSaysOf(part, lay(wall, box('Webs', [0, 2.5, -27], [4, 5, 0.3])), area);
    expect(narrow.faults).toEqual([`the layout leaves 0.500 m open along x between "Webs" and "Left wall" in area ${area}: a part named after both could still stand there`]);
    expect(layoutSaysOf(part, lay(wall, box('Webs', [0, 2.5, -27], [6, 5, 0.3])), area).says).toContain('along x their faces overlap by 0.500 m');
    // Solids that do not face each other, a turned one and one of another area are said, and are no fault.
    expect(layoutSaysOf(part, lay(wall, box('Webs', [0, 20, -27], [4, 5, 0.3])), area)).toMatchObject({ faults: [], says: expect.stringContaining('do not face each other (they lie apart along x and y)') });
    expect(layoutSaysOf(part, lay(wall, box('Webs', [0, 2.5, -27], [4, 5, 0.3], { turn_y_deg: 30 })), area)).toMatchObject({ faults: [], says: expect.stringContaining('were not measured: one of them is no box square to the axes') });
    expect(layoutSaysOf(part, lay(wall, box('Webs', [0, 2.5, -27], [4, 5, 0.3])), 'no such area')).toMatchObject({ faults: [], says: expect.stringContaining('its unit has no one area of the layout') });
    // A wall named "Right wall, lower" is one solid, not it and a "Right wall" beside it.
    const lower = layoutSaysOf({ name: 'STAND-IN to the wall: Webs, as far as Right wall, lower' }, lay(box('Right wall', [9, 0, 0], [1, 1, 1]), box('Right wall, lower', [2.9, 2.45, -20], [0.8, 4.9, 15]), box('Webs', [0, 2.5, -27], [4, 5, 0.3])), area);
    expect(lower.faults).toEqual([`the layout leaves 0.500 m open along x between "Webs" and "Right wall, lower" in area ${area}: a part named after both could still stand there`]);
    // Through the check: the made-up web is named after two solids of its area that leave room.
    const room = layoutOf([box('a.web', [0, 1, 0], [2, 2, 0.3]), box('the', [-3, 1, 0], [1, 2, 4])]);
    expect(after(web(), { [settings.layout]: room }).faults.join('\n')).toMatch(new RegExp(`does not stand: the layout leaves 1\\.500 m open along x between "the" and "a\\.web" in area ${area}: a part named after both could still stand there \\(${settings.layout}\\)`));
  });

  it('reads the mark from the config, and refuses one that is also a mark or a state', () => {
    const { endedMark: _gone, ...rest } = config.tools.parts;
    expect(() => partsSettings({ ...config, tools: { ...config.tools, parts: rest } })).toThrow(/tools\.parts\.endedMark/);
    for (const taken of [settings.marks[0], standIn]) expect(() => partsSettings({ ...config, tools: { ...config.tools, parts: { ...config.tools.parts, endedMark: taken } } })).toThrow(/is also a mark of tools\.parts\.marks or a state/);
  });

  it('asks git itself whether a commit lies in another: yes, no, and no answer for a commit git does not know', () => {
    const asked = [];
    expect(commitWithin('abc1234', 'def5678', (args) => { asked.push(args); return { status: 0 }; })).toBe(true);
    expect(asked).toEqual([['merge-base', '--is-ancestor', 'abc1234^{commit}', 'def5678^{commit}']]);
    expect(commitWithin('abc1234', 'def5678', () => ({ status: 1 }))).toBe(false);
    expect(commitWithin('abc1234', 'def5678', () => ({ status: 128 }))).toBeNull();
    expect(commitWithin('abc1234', 'def5678', () => { throw new Error('no git'); })).toBeNull();
  });

  it('asks git itself whether a commit lies behind the head, and gives no answer where git gives none', () => {
    const asked = [];
    expect(commitBehindHead(commit, (args) => { asked.push(args); return { status: 0 }; })).toBe(true);
    expect(asked).toEqual([['merge-base', '--is-ancestor', `${commit}^{commit}`, 'HEAD']]);
    expect(commitBehindHead(commit, () => ({ status: 1 }))).toBe(false);
    expect(commitBehindHead(commit, () => ({ status: 128 }))).toBe(false);
    expect(commitBehindHead(commit, () => ({ status: null }))).toBeNull();
    expect(commitBehindHead(commit, () => { throw new Error('no git'); })).toBeNull();
    // The real git: the head lies behind itself; a commit git does not know does not.
    expect(repoOnDisk().behindHead('HEAD')).toBe(true);
    expect(repoOnDisk().behindHead('0000000000000000000000000000000000000000')).toBe(false);
    expect(repoOnDisk().trackedUnder(sourceFolder(settings)).length).toBeGreaterThan(0);
  });
});

describe('the lists of the repo as it stands', () => {
  const got = readParts(config);

  it('have no fault: every folder that is there has a list in the format', () => {
    expect(got.faults).toEqual([]);
  });

  it('rest, for every built part, on files that git tracks (addendum 005, rule 56)', () => {
    const tracked = trackedFiles();
    expect(tracked).not.toBeNull();
    expect(tracked.has(settings.register)).toBe(true);
    const rows = Object.values(got.register.units).flatMap((body) => body.parts).filter((part) => part.state === built);
    expect(rows.flatMap((part) => part.files.map((file) => file.path)).filter((path) => !tracked.has(path))).toEqual([]);
  });

  it('give a register with every unit of the config, in the config\'s order', () => {
    expect(Object.keys(got.register.units)).toEqual(Object.keys(config.units));
  });
});
