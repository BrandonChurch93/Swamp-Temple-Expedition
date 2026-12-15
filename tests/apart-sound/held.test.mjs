// The folder tests/apart-sound, and what holds its files (the lead's ruling SB-13 of Dec 14, 2026, points 1 and 2).
//
// WHY THE FOLDER IS: tests/tools/sound-scratch.test.mjs runs the whole folder tests/sound within one case and waits
// for it, under the bound a test is given. The two files that play the first whole take in node
// (./live-whole.test.ts, ./take-events.test.ts) and the hearing, which opens a browser and must run with nothing
// beside it (./hearing-browser.test.mjs with ./hearing-page.ts), made that run too long and opened a browser in it.
// They stand here, apart, and the run within no longer reaches them.
//
// WHAT THIS FILE HOLDS, since the files left the folder some guards walk:
//   the folder holds the files named here and no other, so a file that is added is added to this file too;
//   the handle of the paid service stands in none of them (tests/sound/buy.test.mjs holds that of the files of
//   tests/sound by their folder, and no longer reaches these);
//   each test file here stands in exactly one of the two lists, by its path of this folder;
//   a run of the folder tests/sound does not reach this folder, and no file left in tests/sound plays the whole
//   take or opens a browser;
//   by reading: no file here names a module that opens an address, and the addresses named are two, both the
//   hearing's: this machine's own (127.0.0.1), where the hearing serves its site itself, and a made-up site that
//   no network holds. The hearing answers every asking itself and breaks off an asking of any other site. (Until
//   the limiter stood in the device the made-up site was the only one. A browser loads the module of a sound
//   worklet by a way the test's answering never sees, and gives a worklet to a page served securely alone: so the
//   hearing serves its site at the machine's own address, and of the module for that it takes the one thing that
//   makes a site, never one that asks another.)
// The guards that read the whole tree by what git tracks (tests/sound/tracked.test.mjs, the gate's file sizes) and
// the runner's own list of test files (vitest.config.ts, `tests/**`) reach this folder as they reach every other.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { SERVICE_HOST } from '../../pipeline/sound/lib/service.mjs';

const FOLDER = 'tests/apart-sound';
/** The folder whose run must not reach this one, as tests/tools/sound-scratch.test.mjs names it. */
const SOUND = 'tests/sound';
const FILES = ['built-worklet.test.mjs', 'hearing-browser.test.mjs', 'hearing-page.ts', 'held.test.mjs', 'live-whole.test.ts', 'take-events.test.ts'];
const TESTS = FILES.filter((name) => /\.test\.(ts|mjs)$/.test(name));
/** The made-up site of the hearing: no network holds it. */
const HEARING_SITE = 'http://hearing.test';
/** This machine's own address, where the hearing serves its site itself. */
const OWN_ADDRESS = 'http://127.0.0.1';
/** What a file here may load that is not a file of the tree. */
const MAY_LOAD = ['node:fs', 'node:path', 'vite', 'vitest'];
/** What the hearing alone may load beside: the module that makes a site. Of it the hearing takes this one thing, by this row. */
const SERVES = 'node:http';
const SERVES_ROW = "import { createServer } from 'node:http';";
/** What a file that plays the whole take, or opens a browser, names. */
const WHOLE_TAKE = 'wholeTake';
const BROWSER = /tools\/lib\/browser\.mjs|playwright|chromium|puppeteer/;

const text = (...parts) => readFileSync(rootPath(...parts), 'utf8');
const here = (name) => text(...FOLDER.split('/'), name);
const codeOf = (source) => source.split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).join('\n');
const loadsOf = (source) => [...source.matchAll(/(?:^|\n)\s*(?:import|export)\s[^;]*?from\s+['"]([^'"]+)['"]|(?:^|\n)\s*import\s+['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)|\brequire\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1] ?? m[2] ?? m[3] ?? m[4]);
/** The paths a list names: the first word of every row that is no remark. */
const listed = (name) => text('tests', name).split('\n').filter((row) => row.trim() !== '' && !row.startsWith('#')).map((row) => row.split(' ')[0]);

describe('the folder tests/apart-sound', () => {
  it('holds the files named in this file and no other', () => {
    expect(readdirSync(rootPath(...FOLDER.split('/'))).sort()).toEqual([...FILES].sort());
    expect(TESTS).toHaveLength(5);
  });

  it('the handle of the paid service stands in none of its files', () => {
    // The shape of a handle as tests/sound/buy.test.mjs has it: the word of its kind, an id, and the host it is saved for.
    const shape = new RegExp(`[a-z-]+:[0-9a-f]{8}-[0-9a-f-]{20,}@${SERVICE_HOST.replace(/\./g, '\\.')}`, 'i');
    expect(shape.test(`a-kind:00000000-0000-0000-0000-000000000000@${SERVICE_HOST}`)).toBe(true);
    expect(FILES.filter((name) => shape.test(here(name)))).toEqual([]);
  });

  it('each test file stands in exactly one of the two lists, by its path here, and in neither by a path of tests/sound', () => {
    const [quick, slow] = [listed('QUICK-SET.txt'), listed('SLOW-SET.txt')];
    for (const name of TESTS) {
      const path = `${FOLDER}/${name}`;
      expect([...quick, ...slow].filter((row) => row === path), path).toHaveLength(1);
      expect([...quick, ...slow], `${SOUND}/${name}`).not.toContain(`${SOUND}/${name}`);
    }
  });

  it('a run of the folder tests/sound does not reach it, and no file left there plays the whole take or opens a browser', () => {
    // The runner takes a path it is asked for as a part of a file's path: so this folder's name must not hold that one.
    const asked = text('tests', 'tools', 'sound-scratch.test.mjs');
    expect(asked).toContain("runTests([join('tests', 'sound')], temp)");
    expect(join('tests', 'sound').split('\\').join('/')).toBe(SOUND);
    for (const name of FILES) expect(`${FOLDER}/${name}`).not.toContain(SOUND);
    const left = readdirSync(rootPath(...SOUND.split('/'))).filter((name) => /\.(ts|mjs|cjs|js)$/.test(name));
    expect(left.length).toBeGreaterThan(40);
    for (const name of FILES) expect(left).not.toContain(name);
    for (const name of left) {
      const code = codeOf(text(...SOUND.split('/'), name));
      expect(code.includes(WHOLE_TAKE), `${SOUND}/${name} plays the whole take`).toBe(false);
      expect(BROWSER.test(code), `${SOUND}/${name} opens a browser`).toBe(false);
    }
    // The words do find what they look for: the files here are found by them.
    const others = FILES.filter((name) => name !== 'held.test.mjs');
    expect(others.filter((name) => codeOf(here(name)).includes(WHOLE_TAKE))).toEqual(['live-whole.test.ts', 'take-events.test.ts']);
    expect(others.filter((name) => BROWSER.test(codeOf(here(name))))).toEqual(['hearing-browser.test.mjs']);
  });

  it('by reading: no file here names a module that opens an address; the addresses are the hearing\'s two, the machine\'s own where it serves its site and a made-up one, and it breaks off an asking of any other', () => {
    for (const name of FILES) {
      const source = here(name);
      const serves = name === 'hearing-browser.test.mjs';
      for (const load of loadsOf(source)) {
        if (load.startsWith('.')) continue;
        expect(serves ? [...MAY_LOAD, SERVES] : MAY_LOAD, `${FOLDER}/${name} loads ${load}`).toContain(load);
      }
      const addresses = [...codeOf(source).matchAll(/\b(?:https?|wss?):\/\/[^\s'"`)]*/g)].map((m) => m[0]);
      // The two addresses stand in the hearing and in this file, which names them to hold them; no other file names any.
      for (const address of addresses) expect(serves || name === 'held.test.mjs' ? [HEARING_SITE, OWN_ADDRESS] : [], `${FOLDER}/${name}: ${address}`).toContain(address);
      expect(/\bfetch\s*\(/.test(codeOf(source)), `${FOLDER}/${name} holds a fetch`).toBe(false);
    }
    const hearing = here('hearing-browser.test.mjs');
    // Of the module that makes a site the hearing takes that alone, and the site stands at the machine's own address and at no other.
    expect(hearing.split('\n').filter((row) => row.includes(SERVES))).toEqual([SERVES_ROW]);
    expect(codeOf(hearing).match(/\.listen\([^)]*\)/g)).toEqual([".listen(0, '127.0.0.1', done)"]);
    expect(hearing).toContain(`const OWN = '${OWN_ADDRESS}';`);
    expect(hearing).toContain(`const PLAIN = '${HEARING_SITE}';`);
    expect(hearing).toContain('site = `${OWN}:${server.address().port}`;');
    // Every asking of the page goes through the test: the hearing's own site is let through to the test's own serving, the made-up one is answered here, and any other is broken off.
    expect(hearing).toContain("await context.route('**/*', async (route) => {");
    expect(hearing).toContain('if (url.origin === site) return route.continue();');
    expect(hearing).toContain('if (!plain || url.origin !== PLAIN) return route.abort();');
  });
});
