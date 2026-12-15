// The lawful twins of the line `site.ignored` of npm run hostcheck (the lead's ruling GC-3 of Dec 14, 2026, point 6),
// beside the sound packs the kit has ship: a file of dist/ whose twin under the ignore file's rules lies inside a kept
// copy of a built site, at the same path within that copy as its own path within dist/; and a file of dist/ that is,
// byte for byte, a file the store tracks outside what the ignore file lists, whatever twins it has. Each twin let
// through is counted in the line by its kind (pack, site copy, tracked); every other twin fails as before.
// On trees and sites held in memory: nothing is built, no file is hashed and no address is opened.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { FAIL, PASS, ignoreRules, ignoredLine, listedFiles, siteCopiesOf } from '../../tools/lib/hostcheck-core.mjs';

const RULES = '/audio/private/\n/out/\n/.tools/\n/planning/\n';
const COPY = 'out/work/deploy/site';
// A file's sum is its text itself here: two files are byte for byte the same where their texts are.
const site = {
  'index.html': '<script src="./assets/index.js"></script>',
  'assets/index.js': 'the world, built',
  'models/urn.glb': 'an urn of the temple',
  'audio/pack-01.flac': 'pack one, many sounds',
};
const tree = {
  'audio/private/packs/pack-01.flac': 'pack one, many sounds',
  'audio/packs.json': '{}',
  'planning/notes.md': 'a note of the plan, not to ship',
  'src/main.ts': 'the world',
  'public/models/urn.glb': 'an urn of the temple',
};
const packs = { index: [{ file: 'pack-01.flac', sha256: 'pack one, many sounds' }], builtDir: 'audio', sourceDir: 'audio/private/packs' };
const copyOf = (files, dir = COPY) => Object.fromEntries(Object.entries(files).map(([path, text]) => [`${dir}/${path}`, text]));
const asFiles = (files) => Object.entries(files).map(([path, text]) => ({ path, bytes: text.length }));
const entriesOf = (files) => (dir) => {
  const under = dir === '' ? '' : `${dir}/`;
  const names = new Map();
  for (const path of Object.keys(files)) {
    if (!path.startsWith(under)) continue;
    const rest = path.slice(under.length).split('/');
    names.set(rest[0], { name: rest[0], folder: rest.length > 1, file: rest.length === 1 });
  }
  return [...names.values()];
};
/** The line, on a made-up machine. `tracked` names the files of the tree the store tracks; `asked` counts every sum taken. */
function lineOn({ built = site, files = tree, siteCopies = [COPY], tracked = [], noSum = [], asked = [], hand = true } = {}) {
  const sum = (kind, all) => (path) => { asked.push(`${kind}:${path}`); return noSum.includes(`${kind}:${path}`) ? null : all[path]; };
  const listed = listedFiles({ rules: ignoreRules(RULES).rules, entries: entriesOf(files), bytes: (path) => (path in files ? files[path].length : null) });
  return ignoredLine({
    text: RULES, built: asFiles(built), listed, sumOfBuilt: sum('built', built), sumOfListed: sum('listed', files), must: ['audio/private'], packs,
    ...(hand ? { siteCopies, tracked: tracked.map((path) => ({ path, bytes: files[path].length })), sumOfTracked: sum('tracked', files) } : {}),
  });
}

describe('the kept copies of a built site, as the config names them', () => {
  it('this tree names one, out/work/deploy/site, beside hostcheck\'s own keys, with its note', () => {
    const config = readConfig();
    expect(config.tools.hostcheck.siteCopies).toEqual(['out/work/deploy/site']);
    expect(config.tools.hostcheck.siteCopiesNote.startsWith('A starting value of the lead\'s ruling GC-3 of Dec 14, 2026.')).toBe(true);
    expect(typeof config.tools.hostcheck.addressWaitSeconds).toBe('number');
    expect(siteCopiesOf(config)).toEqual(['out/work/deploy/site']);
    // every one lies under a rule of the tree's own ignore file: a kept copy is never uploaded
    const { rules } = ignoreRules(readFileSync(rootPath('.vercelignore'), 'utf8'));
    for (const dir of siteCopiesOf(config)) expect(rules.some((r) => !r.negated && r.match(dir.split('/')[0]))).toBe(true);
  });

  it('no key is no kept copy; a list is read with its slashes cut; anything else throws', () => {
    expect(siteCopiesOf({})).toEqual([]);
    expect(siteCopiesOf({ tools: { hostcheck: { addressWaitSeconds: 30 } } })).toEqual([]);
    expect(siteCopiesOf({ tools: { hostcheck: { siteCopies: [] } } })).toEqual([]);
    expect(siteCopiesOf({ tools: { hostcheck: { siteCopies: ['/out/a/site/', 'out/b'] } } })).toEqual(['out/a/site', 'out/b']);
    for (const wrong of ['out/work/deploy/site', [''], ['/'], [5], [null], ['out//site'], ['out/../planning'], ['./out'], { a: 'out' }, null]) {
      expect(() => siteCopiesOf({ tools: { hostcheck: { siteCopies: wrong } } }), JSON.stringify(wrong)).toThrow('config/showcase.json holds no list of folders in tools.hostcheck.siteCopies');
    }
  });
});

describe('a twin inside a kept copy of a built site', () => {
  const kept = { ...tree, ...copyOf(site) };

  it('at the same path within the copy as the file\'s own path within dist/: let through, counted and named', () => {
    const line = lineOn({ files: kept });
    expect(line.result).toBe(PASS);
    expect(line.text).toContain('; let through by the lead\'s ruling GC-3 of Dec 14, 2026: 4 twin(s) inside a kept copy of a built site (out/work/deploy/site), each at the file\'s own path within dist/: dist/index.html (out/work/deploy/site/index.html); dist/assets/index.js (out/work/deploy/site/assets/index.js); dist/models/urn.glb (out/work/deploy/site/models/urn.glb); and 1 more; twins let through, by kind: 1 pack, 4 site copy');
    // the pack is still let through as a pack by its twin in the packs' folder, and as a site copy by its twin in the copy
    expect(line.text).toContain('1 sound pack(s) the index names lie in dist/ as the kit has them ship');
  });

  it('with no kept copy named, or with none handed over, every such twin fails as before', () => {
    for (const line of [lineOn({ files: kept, siteCopies: [] }), lineOn({ files: kept, hand: false }), lineOn({ files: kept, siteCopies: ['out/work/deploy'] }), lineOn({ files: kept, siteCopies: ['out/work/deploy/site/assets'] })]) {
      expect(line.result).toBe(FAIL);
      expect(line.text).toContain('4 file(s) of dist/ are, byte for byte, a file .vercelignore lists: dist/index.html is out/work/deploy/site/index.html (listed by "/out/")');
      expect(line.text).not.toContain('let through');
    }
  });

  it('at any other path within the copy, in a folder whose name only begins like the copy\'s, or one folder deeper: fails, by both names', () => {
    const elsewhere = [
      ['out/work/deploy/site/assets/other.js', 'assets/index.js'],
      ['out/work/deploy/site/index.js', 'assets/index.js'],
      ['out/work/deploy/site-old/assets/index.js', 'assets/index.js'],
      ['out/work/deploy/site/site/index.html', 'index.html'],
      ['out/work/deploy/index.html', 'index.html'],
      ['out/work/deploy/site/dist/index.html', 'index.html'],
    ];
    for (const [twin, of] of elsewhere) {
      const line = lineOn({ files: { ...kept, [twin]: site[of] } });
      expect(line.result, twin).toBe(FAIL);
      expect(line.text, twin).toContain(`1 file(s) of dist/ are, byte for byte, a file .vercelignore lists: dist/${of} is ${twin} (listed by "/out/")`);
      expect(line.text, twin).toContain('. Twins let through, by kind: 1 pack, 4 site copy');
    }
  });

  it('a second kept copy is held the same way, each by its own folder', () => {
    const two = { ...kept, ...copyOf(site, 'out/keep/site-b') };
    expect(lineOn({ files: two }).result).toBe(FAIL);
    const line = lineOn({ files: two, siteCopies: [COPY, 'out/keep/site-b'] });
    expect(line.result).toBe(PASS);
    expect(line.text).toContain('twins let through, by kind: 1 pack, 8 site copy');
  });

  it('a planning file copied into a site copy and into dist/ under another path still fails, by both of its twins', () => {
    const note = tree['planning/notes.md'];
    const line = lineOn({ built: { ...site, 'notes-copy.md': note }, files: { ...kept, [`${COPY}/docs/notes.md`]: note } });
    expect(line.result).toBe(FAIL);
    expect(line.text).toContain('2 file(s) of dist/ are, byte for byte, a file .vercelignore lists: dist/notes-copy.md is out/work/deploy/site/docs/notes.md (listed by "/out/"); dist/notes-copy.md is planning/notes.md (listed by "/planning/")');
  });

  it('a planning file copied into a site copy and into dist/ under the same path still fails, by its twin in planning/, tracked or not', () => {
    const note = tree['planning/notes.md'];
    for (const tracked of [[], ['planning/notes.md'], ['planning/notes.md', 'src/main.ts', 'public/models/urn.glb']]) {
      const line = lineOn({ built: { ...site, 'docs/notes.md': note }, files: { ...kept, [`${COPY}/docs/notes.md`]: note }, tracked });
      expect(line.result).toBe(FAIL);
      expect(line.text).toBe('1 file(s) of dist/ are, byte for byte, a file .vercelignore lists: dist/docs/notes.md is planning/notes.md (listed by "/planning/"). Twins let through, by kind: 1 pack, 5 site copy');
    }
  });
});

describe('a file of dist/ that is, byte for byte, a file the store tracks outside what the ignore file lists', () => {
  const urn = site['models/urn.glb'];
  const twice = { ...tree, 'out/work/film/urn.glb': urn, 'out/keep/phase-4/urn-kept.glb': urn };

  it('is shipped rightly, whatever twins it has: each twin let through, counted and named with the tracked file', () => {
    const line = lineOn({ files: twice, tracked: ['public/models/urn.glb', 'src/main.ts'] });
    expect(line.result).toBe(PASS);
    expect(line.text).toContain('; let through by the lead\'s ruling GC-3 of Dec 14, 2026: 2 twin(s) of a file of dist/ that is byte for byte a tracked file outside what .vercelignore lists: dist/models/urn.glb (the tracked public/models/urn.glb; twin out/keep/phase-4/urn-kept.glb); dist/models/urn.glb (the tracked public/models/urn.glb; twin out/work/film/urn.glb); twins let through, by kind: 1 pack, 2 tracked');
  });

  it('with no tracked file handed over, or none that is the file, the twins fail as before', () => {
    for (const line of [lineOn({ files: twice }), lineOn({ files: twice, hand: false }), lineOn({ files: twice, tracked: ['src/main.ts', 'audio/packs.json'] })]) {
      expect(line.result).toBe(FAIL);
      expect(line.text).toBe('2 file(s) of dist/ are, byte for byte, a file .vercelignore lists: dist/models/urn.glb is out/keep/phase-4/urn-kept.glb (listed by "/out/"); dist/models/urn.glb is out/work/film/urn.glb (listed by "/out/")');
    }
  });

  it('a tracked file of the same size and other bytes lets nothing through', () => {
    const other = { ...twice, 'public/models/urn.glb': urn.replace('urn', 'jar') };
    expect(other['public/models/urn.glb'].length).toBe(urn.length);
    expect(lineOn({ files: other, tracked: ['public/models/urn.glb'] }).result).toBe(FAIL);
  });

  it('a tracked file that the ignore file lists lets nothing through: only a file of the public tree does', () => {
    const note = tree['planning/notes.md'];
    const line = lineOn({ built: { ...site, 'notes.md': note }, tracked: ['planning/notes.md'] });
    expect(line.result).toBe(FAIL);
    expect(line.text).toBe('1 file(s) of dist/ are, byte for byte, a file .vercelignore lists: dist/notes.md is planning/notes.md (listed by "/planning/")');
    // nor does a tracked twin under another listed folder
    const kept = lineOn({ built: { ...site, 'notes.md': note }, files: { ...tree, 'out/keep/notes.md': note }, tracked: ['planning/notes.md', 'out/keep/notes.md'] });
    expect(kept.result).toBe(FAIL);
    expect(kept.text).toContain('2 file(s) of dist/ are, byte for byte');
    // the same note as a tracked file of the public tree: then it is public, and both twins are let through
    const open = lineOn({ built: { ...site, 'notes.md': note }, files: { ...tree, 'docs/notes.md': note, 'out/keep/notes.md': note }, tracked: ['docs/notes.md'] });
    expect(open.result).toBe(PASS);
    expect(open.text).toContain('twins let through, by kind: 1 pack, 2 tracked');
  });

  it('a tracked file whose sum could not be taken lets nothing through', () => {
    const line = lineOn({ files: twice, tracked: ['public/models/urn.glb'], noSum: ['tracked:public/models/urn.glb'] });
    expect(line.result).toBe(FAIL);
    expect(line.text).toContain('2 file(s) of dist/ are, byte for byte');
  });

  it('a tracked file is read for its sum only where a file of dist/ has a twin under the rules, and then once', () => {
    const none = [];
    expect(lineOn({ tracked: ['public/models/urn.glb', 'src/main.ts'], asked: none }).result).toBe(PASS);
    expect(none.filter((a) => a.startsWith('tracked:'))).toEqual([]);
    const some = [];
    lineOn({ files: twice, tracked: ['public/models/urn.glb', 'src/main.ts'], asked: some });
    expect(some.filter((a) => a.startsWith('tracked:'))).toEqual(['tracked:public/models/urn.glb']);
  });

  it('the kinds are counted apart: a twin in a kept copy at its own path is a site copy, any other twin of a tracked file is tracked, a pack is a pack', () => {
    const all = { ...tree, ...copyOf(site), 'out/work/film/urn.glb': urn };
    const line = lineOn({ files: all, tracked: ['public/models/urn.glb'] });
    expect(line.result).toBe(PASS);
    expect(line.text).toContain('twins let through, by kind: 1 pack, 4 site copy, 1 tracked');
    // and one twin more that is none of the three still fails, with the others counted
    const more = lineOn({ files: { ...all, 'out/work/index-copy.html': site['index.html'] }, tracked: ['public/models/urn.glb'] });
    expect(more.result).toBe(FAIL);
    expect(more.text).toBe('1 file(s) of dist/ are, byte for byte, a file .vercelignore lists: dist/index.html is out/work/index-copy.html (listed by "/out/"). Twins let through, by kind: 1 pack, 4 site copy, 1 tracked');
  });
});

describe('the twins in the tool', () => {
  const tool = readFileSync(rootPath('tools/hostcheck.mjs'), 'utf8');
  it('hands the line the config\'s kept copies and the files the store tracks, each with its sum as it lies here', () => {
    expect(tool).toContain('siteCopies = siteCopiesOf(config)');
    expect(tool).toContain('siteCopies, tracked: trackedFiles(), sumOfTracked: (path) => sumAt(rootPath(path)),');
    expect(tool).toContain("spawnSync('git', ['ls-files', '-z']");
  });
});
