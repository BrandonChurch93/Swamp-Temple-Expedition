// Tests of the register of parts: the format of a folder's list (good and broken files) and the gathering
// of `npm run parts`. They run on a made-up repo held in memory; the last ones read the real one.
import { describe, it, expect } from 'vitest';
import { readConfig } from '../../tools/lib/config.mjs';
import { ADDENDA, builtState, folderOfUnit, gatherParts, headingsOf, partsFileFaults, partsSettings, registerText, ruleText, sourceFolder, standInState, statesOf } from '../../tools/lib/parts-core.mjs';
import { commitBehindHead, readParts, repoOnDisk, trackedFiles } from '../../tools/lib/parts-run.mjs';

const config = readConfig();
const settings = partsSettings(config);
const [standIn, built, fallback] = statesOf(settings);
const [plain, staging] = settings.madeBy[standIn];
const methodText = ['# Method', '## The parts register and fallback chain', '### The places', '### Hero things', '### The creatures', '### The hands and the tools'].join('\n');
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
    expect(faultsOfFile(made('kit/03-METHOD.md, The creatures: a creature\'s gait is built by code'), creature)).toEqual([]);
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
    const coded = row(sceneUnit, 'a.water', { state: built, madeOf: { by: settings.codeMade, files: [drawOf(sceneUnit)], planned: 'kit/03-METHOD.md, The places: the water is made in code' } });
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
  const record = (made, parts, more = {}) => JSON.stringify({ made, view: { id: view }, drawn: { standIn: false }, standIns: parts === null ? undefined : parts.map((part) => ({ part, unit: sceneUnit, pieces: 1 })), ...more });
  /** The made-up repo with git's answers: every file is tracked, and `behind` are the commits that lie behind the head. */
  const withGit = (lists, more = {}, { behind = [commit], tracked = true, git = true } = {}) => {
    const plain = repo(lists, { [`${ADDENDA}/${addendum}`]: rules, ...more });
    if (!git) return plain;
    return { ...plain, trackedUnder: (folder) => (tracked ? plain.all().filter((f) => f.startsWith(`${folder}/`)) : null), behindHead: (c) => behind.includes(c) };
  };
  // The register as it last stood: the web and the floor, both stand-ins, the drawing as it then was.
  const before = () => gather({ [sceneUnit]: [row(sceneUnit, 'a.floor'), row(sceneUnit, 'a.web')] }).register;
  const after = (webRow = web(), more = {}, git = {}) => gatherParts({ settings, repo: withGit({ [sceneUnit]: [row(sceneUnit, 'a.floor'), webRow] }, { [drawOf(sceneUnit)]: '// the drawing, without the web', ...more }, git), before: before() });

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

  it('reads the newest kept record of a still of the unit: fails where the part is among its stand-ins, and says UNKNOWN where none says', () => {
    const [keptFolder] = settings.keptFolders;
    const none = after();
    expect(none.faults).toEqual([]);
    expect(none.ended).toEqual({ rows: 1, unknown: [{ id: 'a.web', unit: sceneUnit, why: expect.stringContaining('no record of a still') }] });
    const old = { [`${keptFolder}/keep/old.json`]: record('2026-12-03T10:00:00.000Z', ['a.floor', 'a.web']) };
    expect(after(web(), old).faults.join('\n')).toMatch(/the newest kept record of a still of .* holds the part among the stand-ins of the list it was drawn from/);
    const newer = { ...old, [`${keptFolder}/keep/new.json`]: record('2026-12-03T19:00:00.000Z', ['a.floor']) };
    const clean = after(web(), newer);
    expect(clean.faults).toEqual([]);
    expect(clean.ended).toEqual({ rows: 1, unknown: [] });
    // A record that lists no stand-ins, one of another unit's view and one that is no record of a still say nothing.
    const mute = after(web(), { [`${keptFolder}/keep/mute.json`]: record('2026-12-03T20:00:00.000Z', null), [`${keptFolder}/keep/other.json`]: record('2026-12-03T21:00:00.000Z', ['a.web'], { view: { id: 'no.view' } }), [`${keptFolder}/keep/list.json`]: '[1, 2]' });
    expect(mute.faults).toEqual([]);
    expect(mute.ended.unknown).toEqual([{ id: 'a.web', unit: sceneUnit, why: expect.stringContaining('lists no stand-ins') }]);
  });

  it('reads the mark from the config, and refuses one that is also a mark or a state', () => {
    const { endedMark: _gone, ...rest } = config.tools.parts;
    expect(() => partsSettings({ ...config, tools: { ...config.tools, parts: rest } })).toThrow(/tools\.parts\.endedMark/);
    for (const taken of [settings.marks[0], standIn]) expect(() => partsSettings({ ...config, tools: { ...config.tools, parts: { ...config.tools.parts, endedMark: taken } } })).toThrow(/is also a mark of tools\.parts\.marks or a state/);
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
