// Tests of the key `planned` of a row made by code (tools/lib/parts-core.mjs: plannedFormatFaults, plannedFaults,
// and their place in partsFileFaults and gatherParts). The key is three keys: `file`, a file under kit/; `heading`,
// a heading in it; `words`, the strings quoted from under that heading (addendum 005, rule 55; the lead's ruling
// of Dec 9, 2026, 8:31 PM MT, point 6). The tool looks up all three, for every row made by code. The row is the
// test's own: a built water on a made-up repo held in memory; the last case reads the kit as it lies.
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { KIT, PLANNED_KEYS, folderOfUnit, gatherParts, headingsOf, partsFileFaults, partsSettings, plannedFaults, plannedFormatFaults, statesOf } from '../../tools/lib/parts-core.mjs';

const config = readConfig();
const settings = partsSettings(config);
const [standIn, built] = statesOf(settings);
const [plain] = settings.madeBy[standIn];
const scenes = settings.units.filter((u) => u !== settings.handsUnit && !settings.creatures.includes(u));
const [unit, other] = scenes;
const drawOf = (u) => `${folderOfUnit(settings, u)}/draw.ts`;
const listOf = (u) => `${folderOfUnit(settings, u)}/${settings.file}`;
const kitFile = settings.methodFile;
// The kit of the test: the water's plan under its own heading, with a deeper heading inside it; the same depth after.
const kitText = [
  '# Method',
  '## The parts register and fallback chain',
  '### The places',
  'A place is built from made models.',
  '### Water',
  '- Planned, the surface: one real water surface for each',
  '  body of water, under `src/world/`.',
  '#### Under the surface',
  'The look changes to green murk lit from above.',
  '### Fire',
  'A flame is drawn as cards. The torch is made in code.',
].join('\n');
const headings = headingsOf(kitText);
const good = { file: kitFile, heading: 'Water', words: ['one real water surface for each body of water'] };
const water = (planned, id = 'a.water') => ({ id, name: `the ${id} of the test`, method: 'The places', state: built, madeOf: { by: settings.codeMade, files: [drawOf(unit)], ...(planned === undefined ? {} : { planned }) } });
const formFaults = (planned) => partsFileFaults({ unit, parts: [water(planned)] }, { settings, unit, headings });
/** A made-up repo: the lists by unit, the kit's files by path. */
const repoOf = (lists, kit = { [kitFile]: kitText }) => {
  const files = { ...kit };
  for (const [u, rows] of Object.entries(lists)) { files[drawOf(u)] = `// the drawing of ${u}`; files[listOf(u)] = JSON.stringify({ unit: u, parts: rows }); }
  const under = (path) => Object.keys(files).filter((f) => f.startsWith(`${path}/`));
  return {
    exists: (path) => path in files,
    isFolder: (path) => under(path).length > 0,
    read: (path) => (path in files ? files[path] : null),
    sha256: (path) => `sha-of:${files[path]}`,
    folders: (path) => [...new Set(under(path).map((f) => f.slice(path.length + 1)).filter((f) => f.includes('/')).map((f) => f.split('/')[0]))],
    tracked: () => true,
  };
};
const gathered = (planned, kit) => gatherParts({ settings, repo: repoOf({ [unit]: [water(planned)] }, kit), before: null });
const idsOf = (got) => (got.register.units[unit]?.parts ?? []).map((part) => part.id);

describe('the key planned of a row made by code: its form', () => {
  it('is three keys, and the method file of the config lies under the kit', () => {
    expect(PLANNED_KEYS).toEqual(['file', 'heading', 'words']);
    expect(kitFile.startsWith(`${KIT}/`)).toBe(true);
  });

  it('passes the three keys and refuses a row made by code that has none, or a string in their place', () => {
    expect(formFaults(good)).toEqual([]);
    for (const none of [undefined, null, '', 'kit/03-METHOD.md, Water: one real water surface', ['kit/03-METHOD.md', 'Water'], 7]) {
      const faults = formFaults(none);
      expect(faults).toHaveLength(1);
      expect(faults[0]).toMatch(/part 1 \(a\.water\): it is made by code and does not give the line of the kit that plans code for it \(addendum 005, rule 55\): `planned` is three keys: `file`, a file under kit\/; `heading`, a heading in it; `words`, the words quoted from under that heading$/);
    }
  });

  it('names each key that is missing or misformed, one fault each', () => {
    const one = (planned, words) => { const faults = formFaults(planned); expect(faults).toHaveLength(1); expect(faults[0]).toMatch(words); };
    one({ heading: good.heading, words: good.words }, /its planned\.file is not a file under kit\/, from the root of the repo$/);
    for (const file of ['src/world/water.ts', 'kit', 'kit/', 'kit/../config/showcase.json', 'kit/./03-METHOD.md', 'kit//03-METHOD.md', '/kit/03-METHOD.md', 'kit\\03-METHOD.md', 'kit/a\\b.md']) one({ ...good, file }, /its planned\.file ".*" is not a file under kit\/, from the root of the repo$/);
    for (const heading of [undefined, '', '   ', 7, ['Water']]) one({ ...good, heading }, /its planned\.heading is not the words of a heading$/);
    for (const words of [undefined, [], 'one real water surface', [''], ['one real water surface', 7], [['a']]]) one({ ...good, words }, /its planned\.words is not a list of at least one quoted string$/);
    one({ ...good, line: 198 }, /its planned has a key the format does not know: "line"$/);
    expect(formFaults({ more: 1 })).toHaveLength(4);
  });

  it('asks it of a row made by code alone', () => {
    const grey = { id: 'a.water', name: 'the water of the test', method: 'The places', state: standIn, madeOf: { by: plain, files: [drawOf(unit)] } };
    expect(partsFileFaults({ unit, parts: [grey] }, { settings, unit, headings })).toEqual([]);
    expect(plannedFormatFaults(good)).toEqual([]);
  });
});

describe('the key planned of a row made by code: looked up in the kit', () => {
  it('passes a row whose file is there, has the heading and holds each quoted string under it, and carries the three keys into the register', () => {
    const got = gathered({ ...good, words: ['one real water surface for each body of water', 'under `src/world/`', 'green murk lit from above'] });
    expect(got.faults).toEqual([]);
    expect(idsOf(got)).toEqual(['a.water']);
    expect(got.register.units[unit].parts[0].madeOf.planned).toEqual({ file: kitFile, heading: 'Water', words: ['one real water surface for each body of water', 'under `src/world/`', 'green murk lit from above'] });
  });

  it('fails a row whose file is not there, and leaves it out of the register', () => {
    for (const file of ['kit/03-METODE.md', 'kit/addenda/none.md']) {
      const got = gathered({ ...good, file });
      expect(got.faults).toEqual([`${listOf(unit)}: part (a.water): its planned names a file that is not there: ${file}`]);
      expect(idsOf(got)).toEqual([]);
    }
    // A file that is there but is not the one that holds the heading: the heading is missed, not the file.
    expect(gathered({ ...good, file: 'kit/other.md' }, { [kitFile]: kitText, 'kit/other.md': '# Other\n### Fire\nA flame.' }).faults).toEqual([`${listOf(unit)}: part (a.water): its planned names a heading that kit/other.md does not have: "Water"`]);
  });

  it('fails a row whose heading the file does not have, and leaves it out of the register', () => {
    for (const heading of ['Waters', 'water', 'Wat', '### Water', 'The water', 'one real water surface for each']) {
      const got = gathered({ ...good, heading });
      expect(got.faults).toEqual([`${listOf(unit)}: part (a.water): its planned names a heading that ${kitFile} does not have: "${heading}"`]);
      expect(idsOf(got)).toEqual([]);
    }
    // A line that reads as the heading but is no heading.
    expect(gathered(good, { [kitFile]: '# Method\n### The places\nWater\none real water surface for each body of water' }).faults.join('\n')).toMatch(/names a heading that kit\/03-METHOD\.md does not have: "Water"/);
  });

  it('fails a quoted string that does not stand under that heading, each one by its words, and leaves the row out of the register', () => {
    const missed = (words) => `${listOf(unit)}: part (a.water): its planned quotes words that do not stand under "Water" in ${kitFile}: "${words}"`;
    // Under another heading of the same file; under the heading above; in the heading itself; not in the file; in other letters.
    for (const words of ['The torch is made in code', 'A place is built from made models', 'Water', 'one real water surface for every body of water', 'One real water surface']) {
      const got = gathered({ ...good, words: [words] });
      expect(got.faults).toEqual([missed(words)]);
      expect(idsOf(got)).toEqual([]);
    }
    // Two strings, the first right: the wrong one alone is named. Two wrong: both.
    expect(gathered({ ...good, words: [good.words[0], 'The torch is made in code'] }).faults).toEqual([missed('The torch is made in code')]);
    expect(gathered({ ...good, words: ['A flame is drawn as cards', 'The torch is made in code'] }).faults).toEqual([missed('A flame is drawn as cards'), missed('The torch is made in code')]);
    // Two strings that each stand there do not pass as one string run together.
    expect(gathered({ ...good, words: ['one real water surface green murk'] }).faults).toEqual([missed('one real water surface green murk')]);
  });

  it('reads under a heading to the next heading of its depth or a shallower one, across line ends', () => {
    const under = (heading, words) => plannedFaults({ file: kitFile, heading, words: [words] }, () => kitText);
    expect(under('Water', 'for each body of water, under')).toEqual([]);
    expect(under('Water', 'green murk lit from above')).toEqual([]);
    expect(under('Under the surface', 'green murk lit from above')).toEqual([]);
    expect(under('Under the surface', 'one real water surface')).toHaveLength(1);
    expect(under('Under the surface', 'The torch is made in code')).toHaveLength(1);
    expect(under('The parts register and fallback chain', 'The torch is made in code')).toEqual([]);
    expect(under('Method', 'The torch is made in code')).toEqual([]);
    expect(under('Fire', 'The torch is made in code')).toEqual([]);
    expect(under('Fire', 'one real water surface')).toHaveLength(1);
    // A heading that stands twice: a string under either passes; under neither fails.
    const twice = '## A\n### Water\nfirst words\n## B\n### Water\nsecond words\n## C\nthird words';
    const of = (words) => plannedFaults({ file: kitFile, heading: 'Water', words: [words] }, () => twice);
    expect(of('first words')).toEqual([]);
    expect(of('second words')).toEqual([]);
    expect(of('third words')).toHaveLength(1);
    expect(of('first words second words')).toHaveLength(1);
  });

  it('asks it of every row made by code, in every list, and of no other row', () => {
    const grey = { id: 'b.floor', name: 'the floor of the test', method: 'The places', state: standIn, madeOf: { by: plain, files: [drawOf(other)] } };
    const second = { ...water({ ...good, heading: 'Fire' }, 'b.water'), madeOf: { by: settings.codeMade, files: [drawOf(other)], planned: { ...good, heading: 'Fire' } } };
    const got = gatherParts({ settings, repo: repoOf({ [unit]: [water(good), water({ ...good, words: ['no such words'] }, 'a.wake')], [other]: [grey, second] }), before: null });
    expect(got.faults).toEqual([
      `${listOf(unit)}: part (a.wake): its planned quotes words that do not stand under "Water" in ${kitFile}: "no such words"`,
      `${listOf(other)}: part (b.water): its planned quotes words that do not stand under "Fire" in ${kitFile}: "${good.words[0]}"`,
    ]);
    expect(idsOf(got)).toEqual(['a.water']);
    expect(got.register.units[other].parts.map((part) => part.id)).toEqual(['b.floor']);
  });

  it('passes the line of the built water against the kit as it lies, and fails a broken copy of each key', () => {
    const read = (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } };
    const line = { file: 'kit/03-METHOD.md', heading: 'Water', words: ['one real water surface for each body of water (the open swamp, the crossing, the flooded room), under `src/world/`'] };
    expect(plannedFormatFaults(line)).toEqual([]);
    expect(plannedFaults(line, read)).toEqual([]);
    expect(plannedFaults({ ...line, file: 'kit/03-METHODS.md' }, read)).toEqual(['its planned names a file that is not there: kit/03-METHODS.md']);
    expect(plannedFaults({ ...line, heading: 'The water' }, read)).toEqual(['its planned names a heading that kit/03-METHOD.md does not have: "The water"']);
    expect(plannedFaults({ ...line, words: ['Each shot is a take: a seed and a list of inputs'] }, read)).toEqual(['its planned quotes words that do not stand under "Water" in kit/03-METHOD.md: "Each shot is a take: a seed and a list of inputs"']);
  });
});
