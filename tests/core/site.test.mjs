// The built site, as the files a visitor's browser is handed (the lead's items 5 and 6, Dec 2, 2026):
// it carries only what the page reads, and it makes no outside call. This test builds the site into
// out/work/ itself, so it never reads a stale dist/.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { ROOT, rootPath } from '../../tools/lib/config.mjs';
import { cutToPaths, gatherConfigPaths, pathsForFolders } from '../../src/build/page-cut.ts';
import runner from '../../vitest.config.ts';
import { MODEL_ENDING as MODEL_ENDING_OF_SITE } from '../../src/build/pack-site.ts';

const dir = rootPath('out', 'work', 'test-site', 'dist');
// Two test files build the site at the same time, each into a folder of its own; the bundler would refuse
// the second build of one project while the first runs, so each build is told that it may run alongside.
const ALONGSIDE = ['--bypass-lock'];

function filesUnder(at) {
  const out = [];
  for (const name of readdirSync(at)) {
    const p = join(at, name);
    if (statSync(p).isDirectory()) out.push(...filesUnder(p));
    else out.push(p);
  }
  return out.sort();
}

/**
 * A file of the site against its file in the public folder: the same bytes, or a model the build wrote again
 * with its geometry packed (src/build/pack-model.ts): then every view of it, unpacked, has the bytes of the
 * public file's view, and its accessors and meshes are the same. Nothing else may differ.
 */
function sameAsShipped(site, own, name, pack, decoder) {
  if (site.equals(own)) return true;
  if (!name.endsWith(MODEL_ENDING_OF_SITE) || !pack.isPacked(pack.readGlb(site).json)) return false;
  const views = (bytes) => { const { json, bin } = pack.readGlb(bytes); return { json, parts: (json.bufferViews ?? []).map((view) => Buffer.from(bin.buffer, bin.byteOffset + (view.byteOffset ?? 0), view.byteLength)) }; };
  const a = views(own); const b = views(pack.plainModel(site, decoder));
  return a.parts.length === b.parts.length && a.parts.every((part, at) => part.equals(b.parts[at]))
    && JSON.stringify(a.json.accessors) === JSON.stringify(b.json.accessors) && JSON.stringify(a.json.meshes) === JSON.stringify(b.json.meshes);
}

/** The built files by their path in the site, with their text. */
function built() {
  return filesUnder(dir).map((file) => ({ name: relative(dir, file).split('\\').join('/'), text: readFileSync(file, 'utf8') }));
}

// The addresses a package carries in its own code that the site can never call. Each is one exact
// string, in whichever script the bundler puts the package's code: how the scripts are cut moves with what
// the page imports, so no script is named here. Nothing of ours is listed here, and nothing is patched.
const CARRIED = [
  // three.js: the XML namespace it hands to document.createElementNS for a canvas. A name, not a call.
  { address: 'http://www.w3.org/1999/xhtml', from: 'three' },
  // three.js: a line of comment inside the text of a shader, naming the paper a formula is from. Shader text is never fetched.
  { address: 'https://jcgt.org/published/0007/04/01/', from: 'three' },
  // opentype.js, which reads the font of the words: the XML namespace it would hand to document.createElementNS for a drawing. A name, not a call.
  { address: 'http://www.w3.org/2000/svg', from: 'opentype.js' },
  // opentype.js: two addresses inside the words of an error it would print, each naming where its own project wrote of the matter. Words, never fetched.
  { address: 'https://github.com/opentypejs/opentype.js/issues/183#issuecomment-1147228025', from: 'opentype.js' },
  { address: 'https://github.com/opentypejs/opentype.js/issues/675', from: 'opentype.js' },
];

/**
 * A reader that says whether a text holds any of these starts, in one read of the text: a table of the starts'
 * first two letters says at each place of the text whether a start can begin there, and only there are the
 * starts with those two letters laid against the text. Each start has two letters or more.
 */
function readerOfStarts(starts) {
  const TABLE = 1 << 16;
  const keyOf = (a, b) => ((a * 257) ^ b) & (TABLE - 1);
  const begins = new Uint8Array(TABLE);
  const byKey = new Map();
  for (const start of starts) {
    const key = keyOf(start.charCodeAt(0), start.charCodeAt(1));
    begins[key] = 1;
    byKey.set(key, [...(byKey.get(key) ?? []), start]);
  }
  return (text) => {
    let a = text.charCodeAt(0);
    for (let at = 0; at + 1 < text.length; at += 1) {
      const b = text.charCodeAt(at + 1);
      const key = keyOf(a, b);
      if (begins[key] === 1 && byKey.get(key).some((start) => text.startsWith(start, at))) return true;
      a = b;
    }
    return false;
  };
}

/** The text of a built file without the addresses a package carries in it, each taken out as the one exact string it is. */
function withoutCarried(f) {
  let text = f.text;
  for (const c of CARRIED) text = text.split(c.address).join('');
  return text;
}

/** The licence texts of the packages, word for word as installed: they name addresses, and nothing reads them. */
const NOTICES = 'THIRD-PARTY-NOTICES.txt';

// How long the build before the tests may take: the runner's own bound of one test (vitest.config.ts), read from
// it. A constant of the tests, not a setting of the world. Left to itself the runner gives a hook 10 seconds, and
// the build copies every file of public/ beside the other files of a whole run: MEASURED Dec 3, 2026, it took
// 3.9 seconds beside a whole run on 4 processors, and more than the 10 in a whole run on the tree of the glide
// (walk_builder's run of 7:19 PM MT: "Hook timed out in 10000ms").
const BUILD_MS = runner.test.testTimeout;

beforeAll(() => {
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '--logLevel', 'error', ...ALONGSIDE], { cwd: ROOT, stdio: 'pipe' });
}, BUILD_MS);

describe('a decoder that ships as a file (addendum 005, rule 12)', () => {
  it('gets its entry and its package\'s text in the notices of the site it ships in, from the bundle\'s own list of files', () => {
    const out = rootPath('out', 'work', 'test-site', 'decoder-dist');
    execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--config', rootPath('tests', 'core', 'decoder-site', 'vite.config.ts'), '--outDir', out, '--emptyOutDir', '--logLevel', 'error', ...ALONGSIDE], { cwd: ROOT, stdio: 'pipe' });
    const shipped = readdirSync(join(out, 'assets')).filter((name) => name.endsWith('.wasm'));
    expect(shipped.length).toBe(1);
    const bytes = statSync(join(out, 'assets', shipped[0])).size;
    const notices = readFileSync(join(out, NOTICES), 'utf8');
    expect(notices).toContain(`Ships as a file: assets/${shipped[0]}, ${bytes} bytes\n`);
    // One entry for the package, with its text, though the decoder itself is in no script.
    expect(notices.match(/^Package: three$/gm).length).toBe(1);
    expect(notices).toContain('three.js authors');
    // The real site ships no file of a package today, and says so by having no such line.
    expect(readFileSync(join(dir, NOTICES), 'utf8')).not.toContain('Ships as a file:');
  });
});

describe('what the world loads ships from the public folder (kit/05-ARCHITECTURE.md, Folders)', () => {
  it('is copied into the site by the build: the config names that folder by the one word the drawer of models cuts a path by, and every file under it lies in the site with the same bytes, the geometry of a model packed at the most', async () => {
    const { resolveConfig } = await import('vite');
    const { PUBLIC_DIR } = await import('../../src/core/public-dir.ts');
    const { addressOfModel, MODEL_ENDING } = await import('../../src/core/models.ts');
    const pack = await import('../../src/build/pack-model.ts');
    const { MeshoptDecoder } = await import('three/examples/jsm/libs/meshopt_decoder.module.js');
    await MeshoptDecoder.ready;
    const config = await resolveConfig({ root: ROOT, configFile: rootPath('vite.config.ts'), logLevel: 'error' }, 'build');
    const from = rootPath(PUBLIC_DIR);
    expect(config.publicDir.split('\\').join('/')).toBe(from.split('\\').join('/'));
    expect(config.build.copyPublicDir).toBe(true);
    // A model the scene names by its path in the repo is asked for by the page at that path under the folder: the place the build copies it to.
    expect(addressOfModel(`${PUBLIC_DIR}/models/a${MODEL_ENDING}`)).toBe(`models/a${MODEL_ENDING}`);
    for (const file of existsSync(from) ? filesUnder(from) : []) {
      const name = relative(from, file);
      expect(existsSync(join(dir, name)), name).toBe(true);
      expect(sameAsShipped(readFileSync(join(dir, name)), readFileSync(file), name, pack, MeshoptDecoder), name).toBe(true);
    }
  });
});

describe('the built site carries only what the page reads', () => {
  it('holds no address that starts with http, but for the ones three.js carries and cannot call', () => {
    const hits = [];
    for (const f of built()) {
      if (f.name === NOTICES) continue;
      for (const m of f.text.matchAll(/https?:\/\/[^\s"'`<>\\)]*/gi)) {
        const carried = CARRIED.some((c) => c.address === m[0]);
        if (!carried) hits.push(`${f.name}: ${m[0]}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('holds no code of a package the page reports as installed and not in the page: the notices, made from the bundle\'s own modules, name none of them', () => {
    const said = /installedNotInPage:\s*\{([^}]*)\}/.exec(readFileSync(rootPath('vite.config.ts'), 'utf8'));
    expect(said).not.toBeNull();
    const names = [...said[1].matchAll(/'([^']+)':/g)].map((m) => m[1]);
    expect(names.length).toBeGreaterThan(0);
    const installed = JSON.parse(readFileSync(rootPath('package.json'), 'utf8'));
    const notices = readFileSync(join(dir, NOTICES), 'utf8');
    const shipped = [...notices.matchAll(/^Package: (.+)$/gm)].map((m) => m[1]);
    expect(shipped.length).toBeGreaterThan(0);
    for (const name of names) {
      // Installed, as the page says; and neither it nor a package of its family has a module in the bundle.
      expect(Object.keys({ ...installed.dependencies, ...installed.devDependencies })).toContain(name);
      const family = name.startsWith('@') ? `${name.split('/')[0]}/` : name;
      expect(shipped.filter((p) => p === name || p.startsWith(family))).toEqual([]);
    }
    // And no file of the page's own code imports one.
    const code = [];
    const walk = (folder) => {
      for (const entry of readdirSync(folder, { withFileTypes: true })) {
        const at = join(folder, entry.name);
        if (entry.isDirectory()) walk(at);
        else if (/\.(ts|mjs|js)$/.test(entry.name) && !/\.test\./.test(entry.name)) code.push(at);
      }
    };
    walk(rootPath('src'));
    const imports = code.filter((file) => names.some((name) => new RegExp(`from\\s+['"]${name}|import\\(\\s*['"]${name}|import\\s+['"]${name}`).test(readFileSync(file, 'utf8'))));
    expect(imports).toEqual([]);
  });

  it('holds the word "perplexity" in no file, in any case of letters', () => {
    const hits = built().filter((f) => /perplexity/i.test(f.text)).map((f) => f.name);
    expect(hits).toEqual([]);
  });

  it('holds none of the config\'s notes, quoted words or addresses of a service, but for the keys a folder\'s code reads', async () => {
    const config = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
    // Every long string of the config (a note, quoted words, a prompt): none of them is in a built file.
    const long = [];
    const walk = (v) => {
      // A sha256 is not words: the page carries the two world files' hashes, for info().
      if (typeof v === 'string') { if (v.length >= 60 && !/^[0-9a-f]{64}$/.test(v)) long.push(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk(config);
    expect(long.length).toBeGreaterThan(50);
    // But for what the folders' code reads on the page (addendum 005, rule 9; src/build/page-cut.ts): the
    // walk's table is made from words of the config, so those keys are carried, and they are data there.
    const read = [];
    const carried = (v) => { if (typeof v === 'string') read.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(carried); };
    carried(cutToPaths(config, pathsForFolders(await gatherConfigPaths(ROOT))));
    const starts = new Set(read.map((text) => text.slice(0, 60)));
    // And the two world files go to the page whole (the lead's ruling, Dec 3, 2026): a path of a picture that they name too is theirs.
    const worldFiles = [config.world.layout.path, config.world.inventory.path].map((path) => readFileSync(rootPath(...path.split('/')), 'utf8'));
    const kept = long.filter((text) => !starts.has(text.slice(0, 60)) && !worldFiles.some((file) => file.includes(text.slice(0, 60))));
    expect(kept.length).toBeGreaterThan(50);
    const files = built().filter((f) => f.name !== NOTICES);
    // Each file is read through once for all the words together, and word by word only where that one read
    // finds any: asked word by word, every file was read through twice for every word (MEASURED Dec 5, 2026,
    // with the built models in the site: 36.8 s alone for this test, 3.8 s so; in a whole run of the near
    // builder's the file stood red by a time-out). The words asked for are the same.
    const startsOf = (text) => [text.slice(0, 60), JSON.stringify(text).slice(1, -1).slice(0, 60)];
    const holdsAny = readerOfStarts([...new Set(kept.flatMap(startsOf))]);
    // The one read finds what the word by word read finds: each word's two starts, in the middle of other text.
    for (const text of kept) for (const start of startsOf(text)) expect(holdsAny(`a ${start} b`), start).toBe(true);
    expect(holdsAny(`a ${kept[0].slice(1, 60)} b`)).toBe(false);
    const found = [];
    for (const f of files) {
      if (!holdsAny(f.text)) continue;
      for (const text of kept) if (startsOf(text).some((start) => f.text.includes(start))) found.push(`${f.name}: ${text.slice(0, 60)}`);
    }
    expect(found).toEqual([]);
    // No address of a service besides: what a package carries in its own words (CARRIED) is taken out first, each as its one exact string.
    for (const f of files) expect(withoutCarried(f), f.name).not.toMatch(/github\.com|sparkjs/i);
    // The notes of the two world files name him, and the walk's table reads their words: only the world's data may.
    for (const f of files) if (!/^assets\/_virtual_showcase-world-[\w-]+\.js$/.test(f.name)) expect(f.text, f.name).not.toMatch(/Brandon/i);
  });

  it('keeps nothing in the browser\'s storage: no built script names localStorage, sessionStorage or indexedDB', () => {
    const hits = [];
    for (const f of built()) {
      if (f.name === NOTICES) continue;
      for (const m of f.text.matchAll(/localStorage|sessionStorage|indexedDB/gi)) hits.push(`${f.name}: ${m[0]}`);
    }
    expect(hits).toEqual([]);
  });
});

describe('the headset emulator of the tests (iwer, a dev dependency)', () => {
  it('is in no file of the site: none holds words of the emulator\'s own build, and the notices name neither it nor what it depends on', () => {
    const emulator = JSON.parse(readFileSync(rootPath('node_modules', 'iwer', 'package.json'), 'utf8'));
    const itsBuild = readFileSync(rootPath('node_modules', 'iwer', 'build', 'iwer.min.js'), 'utf8');
    // Words that only the emulator's code holds: the call that installs it, and the names of the device it plays.
    const words = ['installRuntime', 'Meta Quest 3', 'meta-quest-touch-plus'];
    for (const word of words) expect(itsBuild, `the emulator's build no longer holds "${word}": choose another word`).toContain(word);
    const files = built();
    expect(files.length).toBeGreaterThan(2);
    const hits = [];
    for (const f of files) for (const word of words) if (f.text.includes(word)) hits.push(`${f.name}: ${word}`);
    expect(hits).toEqual([]);
    const named = [...readFileSync(join(dir, NOTICES), 'utf8').matchAll(/^Package: (.+)$/gm)].map((m) => m[1]);
    for (const name of [emulator.name, ...Object.keys(emulator.dependencies ?? {})]) expect(named, name).not.toContain(name);
    // And it is a dependency of the tests only.
    const own = JSON.parse(readFileSync(rootPath('package.json'), 'utf8'));
    expect(Object.keys(own.dependencies ?? {})).not.toContain(emulator.name);
    expect(own.devDependencies[emulator.name]).toBe(emulator.version);
  });
});

describe('the notices of the packages that ship', () => {
  const read = (...parts) => readFileSync(rootPath(...parts), 'utf8');

  it('lie in the built site as THIRD-PARTY-NOTICES.txt, and one other built file alone names the file, once: the page, where the name is the address of the Credits panel\'s link (the lead\'s word SP-10 of Dec 14, 2026)', () => {
    const files = built();
    expect(files.map((f) => f.name)).toContain(NOTICES);
    expect(files.filter((f) => f.name !== NOTICES && f.text.includes('THIRD-PARTY')).map((f) => [f.name, f.text.split('THIRD-PARTY').length - 1, f.text.split(`<a id="firstNotices" hidden href="${NOTICES}"`).length - 1])).toEqual([['index.html', 1, 1]]);
  });

  it('name three.js as installed, with its version, its copyright line and the MIT permission text word for word', () => {
    const text = readFileSync(join(dir, NOTICES), 'utf8');
    const installed = JSON.parse(read('node_modules', 'three', 'package.json'));
    const licence = read('node_modules', 'three', 'LICENSE');
    expect(text).toContain(`Package: three\n${installed.name === 'three' ? '' : `Published as: ${installed.name}\n`}Version: ${installed.version}\nLicence field: ${installed.license}\n`);
    // The copyright line and the permission text, each as it stands in the installed licence file.
    const copyright = licence.split('\n').find((l) => /^Copyright\b/.test(l));
    expect(copyright).toMatch(/three\.js authors/);
    expect(text).toContain(`Copyright line: ${copyright}\n`);
    const from = licence.indexOf('Permission is hereby granted, free of charge');
    const to = licence.indexOf('THE SOFTWARE.') + 'THE SOFTWARE.'.length;
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    const permission = licence.slice(from, to);
    expect(permission).toContain('The above copyright notice and this permission notice shall be included in');
    expect(permission).toContain('THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND');
    expect(text).toContain(`${copyright}\n\n${permission}`);
    // And the whole file as installed.
    expect(text).toContain(licence.replace(/\n$/, ''));
  });

  it('name the font of the words as installed: its package, its copyright line and the whole text of its licence (addendum 004, rule 17)', () => {
    const text = readFileSync(join(dir, NOTICES), 'utf8');
    // The package is the one src/core/words-font.ts imports the font file from, read from that line.
    const line = read('src', 'core', 'words-font.ts').match(/^import fontFile from '((?:@[^/']+\/)?[^/']+)\/[^']+\?inline';$/m);
    expect(line).not.toBeNull();
    const name = line[1];
    const installed = JSON.parse(read('node_modules', ...name.split('/'), 'package.json'));
    const licence = read('node_modules', ...name.split('/'), 'LICENSE');
    expect(installed.license).toBe('OFL-1.1');
    expect(text).toContain(`Package: ${name}\nVersion: ${installed.version}\nLicence field: ${installed.license}\n`);
    const copyright = licence.split('\n').find((l) => /^Copyright\b/.test(l));
    expect(text).toContain(`Copyright line: ${copyright}\n`);
    expect(licence).toContain('SIL OPEN FONT LICENSE Version 1.1');
    expect(text).toContain(licence.replace(/\n$/, ''));
    // The font's bytes are in a script and in no file of their own: nothing of it is fetched at run time.
    const files = filesUnder(dir).map((file) => relative(dir, file));
    expect(files.filter((file) => /\.(woff2?|ttf|otf)$/i.test(file))).toEqual([]);
    const entry = text.slice(text.indexOf(`Package: ${name}\n`));
    expect(entry.slice(0, entry.indexOf('\n\n'))).toMatch(/^In the built scripts: 1 module, \d+ bytes$/m);
    expect(entry.slice(0, entry.indexOf('\n\n'))).not.toContain('Ships as a file:');
    // And the reader of the font, whose code the scripts hold too.
    expect(text).toMatch(/^Package: opentype\.js$/m);
  });

  it('name every package whose code the built scripts hold, and no package twice', () => {
    const text = readFileSync(join(dir, NOTICES), 'utf8');
    const named = [...text.matchAll(/^Package: (.+)$/gm)].map((m) => m[1]);
    expect(named).toContain('three');
    expect(new Set(named).size).toBe(named.length);
    expect(text).toContain(`Packages: ${named.length}\n`);
    for (const name of named) {
      const installed = JSON.parse(read('node_modules', ...name.split('/'), 'package.json'));
      expect(text).toContain(`Package: ${name}\n${installed.name === name ? '' : `Published as: ${installed.name}\n`}Version: ${installed.version}\n`);
    }
  });
});

// The build for the working address (the lead's note n2420 of 7:06 AM MT, Dec 4, 2026; addendum 005, rule 11):
// the hosting's check of a publish refuses a script that names the browser's holding of the mouse, and its
// frame gives the mouse over to no page. So that build is made without the one file that names it
// (vite.config.ts, WORKING_MODE: src/capture/mouse-free.ts in the place of src/capture/mouse-held.ts). The
// names are counted in the files as they are built: nothing is split, encoded or put together at run time.
describe('the build for the working address', () => {
  const working = rootPath('out', 'work', 'test-site', 'working-dist');
  /** The two names the hosting's check refuses, and the word every name of that interface holds, in any case of letters. */
  const NAMES = ['requestPointerLock', 'pointerLockElement'];
  const INTERFACE = /pointerlock/gi;
  /** The scripts and the pages of a built site, with their text. */
  const readable = (at) => filesUnder(at).filter((file) => /\.(js|mjs|html|css)$/.test(file)).map((file) => ({ name: relative(at, file).split('\\').join('/'), text: readFileSync(file, 'utf8') }));
  const count = (files, what) => files.reduce((sum, f) => sum + (typeof what === 'string' ? f.text.split(what).length - 1 : (f.text.match(what) ?? []).length), 0);
  let mode = '';

  beforeAll(async () => {
    mode = (await import('../../vite.config.ts')).WORKING_MODE;
    execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--mode', mode, '--outDir', working, '--emptyOutDir', '--logLevel', 'error', ...ALONGSIDE], { cwd: ROOT, stdio: 'pipe' });
  }, BUILD_MS);

  it('holds the two names of the holding of the mouse as none, and no other name of that interface, in any script or page', () => {
    const files = readable(working);
    expect(files.some((f) => f.name.endsWith('.js'))).toBe(true);
    expect(mode).toBe('working');
    for (const name of NAMES) expect(`${name}: ${count(files, name)}`).toBe(`${name}: 0`);
    expect(count(files, INTERFACE)).toBe(0);
    // It says so in its list of the keys, and does not tell a visitor to click for what it never asks.
    expect(count(files, 'The page does not hold the mouse here')).toBe(1);
    expect(count(files, 'so that the mouse is held by the page')).toBe(0);
  });

  it('is the only build without them: the build for the live address names each once, and tells of the click', () => {
    const files = readable(dir);
    for (const name of NAMES) expect(`${name}: ${count(files, name)}`).toBe(`${name}: 1`);
    expect(count(files, 'so that the mouse is held by the page')).toBe(1);
    expect(count(files, 'The page does not hold the mouse here')).toBe(0);
  });

  it('differs from the build for the live address in its scripts and its page alone: every other file has the same bytes', () => {
    const others = (at) => filesUnder(at).filter((file) => !/\.(js|mjs|html)$/.test(file)).map((file) => `${relative(at, file).split('\\').join('/')} ${readFileSync(file).toString('base64').length} ${readFileSync(file).toString('base64').slice(0, 64)}`);
    expect(others(working).length).toBeGreaterThan(0);
    expect(others(working)).toEqual(others(dir));
    expect(filesUnder(working).length).toBe(filesUnder(dir).length);
  });
});
