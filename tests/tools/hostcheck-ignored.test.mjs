// The Vercel ignore file against the built site (kit/09-QA-GAUNTLET.md, Machine checks, `npm run hostcheck`:
// "nothing the Vercel ignore file, `.vercelignore`, lists is in `dist/`"), on trees and sites held in memory.
// Nothing is built, no file is hashed and no address is opened.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { FAIL, IGNORE_FILE, PASS, UNKNOWN, hostcheckEnd, ignoreRules, ignoredLine, listedBy, listedFiles } from '../../tools/lib/hostcheck-core.mjs';

const config = readConfig();
const real = (path) => readFileSync(rootPath(path), 'utf8');
const RULES = '/audio/private/\n/out/\n/.tools/\n/planning/\n';
const listed = (text, path, how) => listedBy(ignoreRules(text).rules, path, how)?.text ?? null;

// A made-up machine: the tree's files and the built site's files, each with its bytes as a text. A file's sum is
// its text itself here: two files are byte for byte the same where their texts are.
const tree = {
  'audio/private/sfx/source/A07.1.take1.wav': 'take one of the water',
  'audio/private/sfx/ship/A07.1.wav': 'the water, trimmed',
  'audio/private/packs/pack-01.flac': 'pack one, many sounds',
  'audio/private/packs/pack-02.flac': 'pack two, many sounds',
  'audio/packs.json': '{}',
  'out/work/film/frame-00001.png': 'a frame of the film',
  'planning/notes.md': 'a note of the plan',
  'src/main.ts': 'the world',
  'public/models/urn.glb': 'an urn',
};
const site = {
  'index.html': '<script src="./assets/index.js"></script>',
  'assets/index.js': 'the world, built',
  'models/urn.glb': 'an urn',
  'audio/pack-01.flac': 'pack one, many sounds',
  'audio/pack-02.flac': 'pack two, many sounds',
};
const packs = { index: [{ file: 'pack-01.flac', sha256: 'pack one, many sounds' }, { file: 'pack-02.flac', sha256: 'pack two, many sounds' }], builtDir: 'audio', sourceDir: 'audio/private/packs' };
const asFiles = (files) => Object.entries(files).map(([path, text]) => ({ path, bytes: text.length }));
/** The entries of a folder of a made-up tree, as the tool hands them over. */
const entriesOf = (files, links = []) => (dir) => {
  const under = dir === '' ? '' : `${dir}/`;
  const names = new Map();
  for (const path of Object.keys(files)) {
    if (!path.startsWith(under)) continue;
    const rest = path.slice(under.length).split('/');
    names.set(rest[0], { name: rest[0], folder: rest.length > 1, file: rest.length === 1 && !links.includes(path) });
  }
  return [...names.values()];
};
const walkOf = (files, rules = RULES, links = []) => listedFiles({ rules: ignoreRules(rules).rules, entries: entriesOf(files, links), bytes: (path) => (path in files ? files[path].length : null) });
/** The line, on a made-up machine. `asked` counts every sum that was taken, by its file. */
function lineOn({ text = RULES, built = site, files = tree, must = ['audio/private'], thePacks = packs, noSum = [], asked = [] } = {}) {
  const sum = (kind, all) => (path) => { asked.push(`${kind}:${path}`); return noSum.includes(path) ? null : all[path]; };
  return ignoredLine({ text, built: asFiles(built), listed: text === null ? [] : walkOf(files, text), sumOfBuilt: sum('built', built), sumOfListed: sum('listed', files), must, packs: thePacks });
}

describe('the ignore file of this tree', () => {
  it('lists the private sound repo, as the kit has it, and three folders more; every rule of it is read', () => {
    const { rules, unread } = ignoreRules(real(IGNORE_FILE));
    expect(unread).toEqual([]);
    expect(rules.length).toBeGreaterThan(0);
    expect(real('kit/05-ARCHITECTURE.md')).toContain('`.vercelignore` lists what must not ship; `/audio/private/` is one of its lines');
    expect(real('kit/09-QA-GAUNTLET.md')).toContain('nothing the Vercel ignore file, `.vercelignore`, lists is in `dist/`');
    const repo = config.elevenlabs.sourceRepo;
    expect(listedBy(rules, `${repo.path}/${repo.folders.ship}/A07.1.wav`)).not.toBe(null);
    expect(listedBy(rules, `${repo.path}/${repo.folders.packs}/pack-01.flac`)).not.toBe(null);
    // the pack index is text of the public repo and is not listed
    expect(listedBy(rules, repo.packIndex)).toBe(null);
    expect(listedBy(rules, 'src/main.ts')).toBe(null);
  });
});

describe('the rules of an ignore file', () => {
  it('reads a rule from the root where it begins with a slash, and lists all under a folder it names', () => {
    expect(listed(RULES, 'audio/private/sfx/ship/A07.1.wav')).toBe('/audio/private/');
    expect(listed(RULES, 'out/keep/phase-4/walk.json')).toBe('/out/');
    expect(listed(RULES, '.tools/chrome/chrome')).toBe('/.tools/');
    expect(listed(RULES, 'planning/a/b/c.md')).toBe('/planning/');
    // not a folder of the same name deeper, not a name that only begins so, not a file of the name
    expect(listed(RULES, 'src/out/x.ts')).toBe(null);
    expect(listed(RULES, 'outer/x.ts')).toBe(null);
    expect(listed(RULES, 'out')).toBe(null);
    expect(listed(RULES, 'audio/packs.json')).toBe(null);
    expect(listed(RULES, 'audio/privately.txt')).toBe(null);
    // the folder itself, asked as a folder
    expect(listed(RULES, 'out', { folder: true })).toBe('/out/');
    expect(listed(RULES, 'audio/private', { folder: true })).toBe('/audio/private/');
    expect(listed(RULES, 'audio', { folder: true })).toBe(null);
  });
  it('reads a rule with no slash at every depth, the stars and the question mark, and a rule with a slash inside from the root', () => {
    const text = '# a comment\n\n*.wav\nsecret\nbuild/**/tmp\n/a/*/c/\ntake?.mp3\n**/deep/\n';
    expect(ignoreRules(text).rules.map((r) => r.row)).toEqual([3, 4, 5, 6, 7, 8]);
    expect(listed(text, 'a.wav')).toBe('*.wav');
    expect(listed(text, 'x/y/a.wav')).toBe('*.wav');
    expect(listed(text, 'a.wave')).toBe(null);
    expect(listed(text, 'x/secret/y.txt')).toBe('secret');
    expect(listed(text, 'secret')).toBe('secret');
    expect(listed(text, 'secrets')).toBe(null);
    expect(listed(text, 'build/tmp')).toBe('build/**/tmp');
    expect(listed(text, 'build/a/b/tmp')).toBe('build/**/tmp');
    expect(listed(text, 'x/build/tmp')).toBe(null);
    expect(listed(text, 'build/a/tmpx')).toBe(null);
    expect(listed(text, 'a/b/c/d.txt')).toBe('/a/*/c/');
    expect(listed(text, 'a/b/c')).toBe(null);
    expect(listed(text, 'a/b/x/c/d.txt')).toBe(null);
    expect(listed(text, 'take1.mp3')).toBe('take?.mp3');
    expect(listed(text, 'take12.mp3')).toBe(null);
    expect(listed(text, 'q/deep/z')).toBe('**/deep/');
    expect(listed(text, 'deep/z')).toBe('**/deep/');
    // a dot of a rule is a dot, not any letter
    expect(listed('/a.b\n', 'axb')).toBe(null);
    expect(listed('/a.b\n', 'a.b')).toBe('/a.b');
  });
  it('takes a file back with a later rule that begins with !, but never one under a listed folder', () => {
    expect(listed('*.wav\n!keep.wav\n', 'keep.wav')).toBe(null);
    expect(listed('*.wav\n!keep.wav\n', 'x/keep.wav')).toBe(null);
    expect(listed('*.wav\n!keep.wav\n', 'other.wav')).toBe('*.wav');
    expect(listed('!keep.wav\n*.wav\n', 'keep.wav')).toBe('*.wav');
    expect(listed('/out/\n!/out/keep/x.json\n', 'out/keep/x.json')).toBe('/out/');
    expect(listed('/out/*\n!/out/keep\n', 'out/keep/x.json')).toBe(null);
    expect(listed('/out/*\n!/out/keep\n', 'out/work/x.json')).toBe('/out/*');
    // a folder taken back is not thereby clear of a later rule that lists a file under it
    expect(listed('!/a/\n*.wav\n', 'a/x.wav')).toBe('*.wav');
  });
  it('hands back, by its row, a rule it cannot read, and reads none of it', () => {
    const { rules, unread } = ignoreRules('/out/\n\\#name\n[ab].txt\n/\nx**y\na//b\n');
    expect(rules.map((r) => r.text)).toEqual(['/out/']);
    expect(unread).toEqual([{ row: 2, text: '\\#name' }, { row: 3, text: '[ab].txt' }, { row: 4, text: '/' }, { row: 5, text: 'x**y' }, { row: 6, text: 'a//b' }]);
  });
});

describe('the files of a tree that the rules list', () => {
  it('are every file under a listed folder, each with its bytes and its rule; the store of git and dist/ are not walked', () => {
    const found = walkOf({ ...tree, '.git/objects/ab/cd': 'x', 'dist/out/x.js': 'y', 'dist/index.html': 'z', 'src/dist/a.ts': 'q', 'src/out/b.ts': 'r' });
    expect(found.map((f) => f.path)).toEqual([
      'audio/private/packs/pack-01.flac', 'audio/private/packs/pack-02.flac', 'audio/private/sfx/ship/A07.1.wav', 'audio/private/sfx/source/A07.1.take1.wav',
      'out/work/film/frame-00001.png', 'planning/notes.md',
    ]);
    expect(found[0]).toEqual({ path: 'audio/private/packs/pack-01.flac', bytes: 'pack one, many sounds'.length, rule: '/audio/private/' });
    expect(found.find((f) => f.path === 'planning/notes.md').rule).toBe('/planning/');
    // not even where a rule would list a file of theirs; a folder of the same name deeper is walked
    const deeper = walkOf({ '.git/objects/ab/cd': 'x', 'dist/out/x.js': 'y', 'src/dist/a.js': 'q', 'src/.git/cd': 'r' }, '*.js\ncd\n');
    expect(deeper.map((f) => f.path)).toEqual(['src/.git/cd', 'src/dist/a.js']);
  });
  it('finds a file a rule lists at any depth, follows no link, and leaves out a file whose size cannot be read', () => {
    const files = { 'a/b/take.wav': '1', 'a/take.txt': '2', 'c/linked.wav': '3', 'd/gone.wav': '4' };
    const found = listedFiles({ rules: ignoreRules('*.wav\n').rules, entries: entriesOf(files, ['c/linked.wav']), bytes: (path) => (path === 'd/gone.wav' ? null : files[path].length) });
    expect(found).toEqual([{ path: 'a/b/take.wav', bytes: 1, rule: '*.wav' }]);
  });
});

describe('the line on the ignore file against the built site', () => {
  it('passes where no file of dist/ lies at a listed path and none is a listed file, and says what it held', () => {
    const line = lineOn({ built: { 'index.html': site['index.html'], 'assets/index.js': site['assets/index.js'], 'models/urn.glb': site['models/urn.glb'] } });
    expect(line.id).toBe('site.ignored');
    expect(line.result).toBe(PASS);
    expect(line.text).toContain('/audio/private/ (4 files), /out/ (1 files), /.tools/ (nothing lies there on this machine), /planning/ (1 files)');
    expect(line.text).toContain('of the 3 files of dist/ none lies at a path it lists, and none is byte for byte one of the 6 files it lists on this machine');
    expect(line.text).not.toContain('pack');
  });
  it('fails where the tree holds no ignore file, where the file lists nothing, and where it does not list the private sound repo', () => {
    expect(lineOn({ text: null })).toEqual({ id: 'site.ignored', result: FAIL, text: expect.stringContaining('the tree holds no .vercelignore') });
    expect(lineOn({ text: '# nothing\n\n' })).toEqual({ id: 'site.ignored', result: FAIL, text: expect.stringContaining('lists nothing') });
    expect(lineOn({ text: '!/out/\n' }).result).toBe(FAIL);
    const without = lineOn({ text: '/out/\n/.tools/\n/planning/\n' });
    expect(without.result).toBe(FAIL);
    expect(without.text).toContain('does not list /audio/private/');
    // a rule that lists only a part of that folder does not list the folder
    expect(lineOn({ text: '/audio/private/sfx/\n/out/\n' }).result).toBe(FAIL);
    // a rule that lists a folder above it lists it; and then a pack at dist/audio/ lies at a listed path
    expect(lineOn({ text: '/audio/\n', built: { 'index.html': 'xx' } }).result).toBe(PASS);
    expect(lineOn({ text: '/audio/\n' }).text).toContain('dist/audio/pack-01.flac (rule "/audio/")');
  });
  it('reads UNKNOWN, never a pass, where a rule cannot be read, and names its row', () => {
    const line = lineOn({ text: `${RULES}[ab]*.wav\n` });
    expect(line.result).toBe(UNKNOWN);
    expect(line.text).toContain('row 5 "[ab]*.wav"');
  });
  it('fails on a file of dist/ at a path the file lists, by its name and its rule', () => {
    const line = lineOn({ built: { ...site, 'audio/private/sfx/ship/A99.wav': 'no file of the tree', 'out/notes.txt': 'other words', 'outer/fine.txt': 'fine' } });
    expect(line.result).toBe(FAIL);
    expect(line.text).toContain('2 file(s) of dist/ lie at a path .vercelignore lists');
    expect(line.text).toContain('dist/audio/private/sfx/ship/A99.wav (rule "/audio/private/")');
    expect(line.text).toContain('dist/out/notes.txt (rule "/out/")');
    expect(line.text).not.toContain('outer/fine.txt');
  });
  it('fails on a file of dist/ that is a listed file byte for byte, under any name, and names both', () => {
    for (const [from, rule] of [['audio/private/sfx/source/A07.1.take1.wav', '/audio/private/'], ['audio/private/sfx/ship/A07.1.wav', '/audio/private/'], ['out/work/film/frame-00001.png', '/out/'], ['planning/notes.md', '/planning/']]) {
      const line = lineOn({ built: { ...site, 'assets/thing-4f2a.bin': tree[from] } });
      expect(line.result, from).toBe(FAIL);
      expect(line.text).toContain(`1 file(s) of dist/ are, byte for byte, a file .vercelignore lists: dist/assets/thing-4f2a.bin is ${from} (listed by "${rule}")`);
    }
    // a file of the same size and other bytes is no copy
    const other = 'the water, trimmex';
    expect(other.length).toBe(tree['audio/private/sfx/ship/A07.1.wav'].length);
    expect(lineOn({ built: { ...site, 'assets/thing-4f2a.bin': other } }).result).toBe(PASS);
    // both faults are said together
    const both = lineOn({ built: { ...site, 'planning/x.md': 'x', 'assets/thing-4f2a.bin': tree['planning/notes.md'] } });
    expect(both.text).toContain('lie at a path');
    expect(both.text).toContain('byte for byte');
  });
  it('names six faults and counts the rest', () => {
    const built = { ...site };
    for (let i = 0; i < 9; i += 1) built[`out/f${i}.txt`] = `words ${i}`;
    const line = lineOn({ built });
    expect(line.text).toContain('9 file(s) of dist/ lie at a path');
    expect(line.text).toContain('; and 3 more');
  });
  it('takes a sum only of a listed file as large as a file of dist/, and of each file once', () => {
    const asked = [];
    expect(lineOn({ asked, built: { 'index.html': 'xx', 'a.bin': 'no file is so long as this one is' } }).result).toBe(PASS);
    expect(asked).toEqual([]);
    const again = [];
    const twin = tree['planning/notes.md'];
    expect(lineOn({ asked: again, built: { 'index.html': 'xx', 'a.bin': twin, 'b.bin': 'x'.repeat(twin.length) }, files: { ...tree, 'out/same-size.txt': 'y'.repeat(twin.length) } }).result).toBe(FAIL);
    // the trimmed water of the made-up tree happens to be as long as the note, so its sum is taken too; no other is
    expect(tree['audio/private/sfx/ship/A07.1.wav'].length).toBe(twin.length);
    expect(again.sort()).toEqual(['built:a.bin', 'built:b.bin', 'listed:audio/private/sfx/ship/A07.1.wav', 'listed:out/same-size.txt', 'listed:planning/notes.md']);
  });
  it('reads UNKNOWN, never a pass, where a sum could not be taken', () => {
    const twin = tree['planning/notes.md'];
    const ofListed = lineOn({ built: { 'index.html': 'xx', 'a.bin': 'z'.repeat(twin.length) }, noSum: ['planning/notes.md'] });
    expect(ofListed.result).toBe(UNKNOWN);
    expect(ofListed.text).toContain('planning/notes.md');
    const ofBuilt = lineOn({ built: { 'index.html': 'xx', 'a.bin': twin }, noSum: ['a.bin'] });
    expect(ofBuilt.result).toBe(UNKNOWN);
    expect(ofBuilt.text).toContain('dist/a.bin');
    // a failure that was found is said, whatever else could not be read
    expect(lineOn({ built: { 'index.html': 'xx', 'a.bin': 'z'.repeat(twin.length), 'out/x': 'q' }, noSum: ['planning/notes.md'] }).result).toBe(FAIL);
  });
  it('does not hold an empty file of dist/, and says so', () => {
    const line = lineOn({ built: { 'index.html': 'xx', '.nojekyll': '' }, files: { ...tree, 'out/empty.txt': '' } });
    expect(line.result).toBe(PASS);
    expect(line.text).toContain('(1 empty file(s) of dist/ are a copy of nothing and are not held)');
  });
  it('lets a sound pack ship that the index names, at its own place and with the index\'s sum, and names it', () => {
    const line = lineOn();
    expect(line.result).toBe(PASS);
    expect(line.text).toContain('2 sound pack(s) the index names lie in dist/ as the kit has them ship (kit/12-SOUND.md, 10), each with the index\'s sum: dist/audio/pack-01.flac; dist/audio/pack-02.flac');
    expect(real('kit/12-SOUND.md')).toContain('Packs are built from `audio/private/sfx/ship/` and copied into `public/audio/` at build time');
  });
  it('lets nothing else ship by that door', () => {
    const pack = tree['audio/private/packs/pack-01.flac'];
    // a pack the index does not name
    expect(lineOn({ thePacks: { ...packs, index: [packs.index[1]] } }).result).toBe(FAIL);
    // a pack whose sum is not the index's
    expect(lineOn({ thePacks: { ...packs, index: [{ file: 'pack-01.flac', sha256: 'another sum' }, packs.index[1]] } }).result).toBe(FAIL);
    // a pack at another place of dist/, or under another name
    expect(lineOn({ built: { ...site, 'assets/pack-01.flac': pack } }).result).toBe(FAIL);
    expect(lineOn({ built: { ...site, 'audio/more/pack-01.flac': pack } }).result).toBe(FAIL);
    expect(lineOn({ built: { ...site, 'audio/pack-09.flac': pack } }).result).toBe(FAIL);
    // a file of ship, or a take, laid where a pack would lie: its twin is no file of the packs' folder
    const ship = tree['audio/private/sfx/ship/A07.1.wav'];
    const asPack = lineOn({ built: { ...site, 'audio/pack-01.flac': ship }, thePacks: { ...packs, index: [{ file: 'pack-01.flac', sha256: ship }, packs.index[1]] } });
    expect(asPack.result).toBe(FAIL);
    expect(asPack.text).toContain('dist/audio/pack-01.flac is audio/private/sfx/ship/A07.1.wav');
    // a pack that also stands as a twin elsewhere under the rules: that twin still fails
    const twice = lineOn({ files: { ...tree, 'out/work/pack-01.flac': pack } });
    expect(twice.result).toBe(FAIL);
    expect(twice.text).toContain('dist/audio/pack-01.flac is out/work/pack-01.flac');
    expect(twice.text).not.toContain('is audio/private/packs/pack-01.flac');
    // with no packs handed over, no pack ships by it
    expect(lineOn({ thePacks: null }).result).toBe(FAIL);
  });
});

describe('the line in the tool', () => {
  const tool = real('tools/hostcheck.mjs');
  it('is one of the site\'s lines, so that the end of the check counts it', () => {
    const pushed = tool.indexOf('site.push(ignoredLine({');
    const end = tool.indexOf('hostcheckEnd({ site: [lines[0], ...site]');
    expect(pushed).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(pushed);
    // the tree's own file, the tree's own walk, the config's own folder of the private sound repo
    expect(tool).toContain('rootPath(IGNORE_FILE)');
    expect(tool).toContain('listedFiles({');
    expect(tool).toContain('must: typeof soundRepo.path === \'string\' ? [soundRepo.path] : []');
    const fits = [{ id: 'build', result: PASS, text: '' }, { id: 'site.total', result: PASS, text: '' }];
    const live = { id: 'xr.live', result: UNKNOWN, text: '' };
    expect(hostcheckEnd({ site: [...fits, lineOn()], live }).green).toBe(true);
    expect(hostcheckEnd({ site: [...fits, lineOn({ built: { ...site, 'out/x': 'q' } })], live }).green).toBe(false);
    expect(hostcheckEnd({ site: [...fits, lineOn({ text: `${RULES}[x]\n` })], live }).green).toBe(false);
    expect(hostcheckEnd({ site: [...fits, lineOn({ text: null })], live }).green).toBe(false);
  });
});
