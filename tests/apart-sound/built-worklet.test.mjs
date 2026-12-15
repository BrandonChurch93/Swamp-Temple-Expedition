// The limiter's worklet in the built site (the lead's ruling SB-14 of Dec 14, 2026, points 10, 11 and 13).
//
// HOW THE BUILT PAGE CARRIES THE WORKLET'S FILE. The build has no row for it, neither in src/main.ts nor in
// vite.config.ts. The worklet's module (src/sound/limiter-worklet.ts) is a script of the site like any other: the
// page asks for it as code when it asks for the voice (src/sound/page.ts), reads from it the address the file
// itself stands at, and hands that address to the device's context, which loads the same file as the worklet's
// module. That holds only while the file the page is handed IS the worklet's module and reaches for nothing a
// worklet cannot run: a worklet has no page, and may not ask for code later. The bundler decides which files the
// site is cut into, and a change far from the sound can move code from one file to another. So this file builds
// the site as `npm run build` does, writes nothing, and reads what the bundler made:
//   the build stands with the worklet in it (the build's own check of every file it ships stops a file whose
//   origin it cannot name, which is why the worklet is no file of its own kind);
//   one script of the site holds the worklet's module, and it is one the page's own script asks for later;
//   that script, with every script it reaches for, holds code of the limiter's own three files and of nothing
//   else, and none of them asks for anything later;
//   its text tells its own address, and registers where a worklet's door stands.
// Were one of these to fail in a built site, the device would stay silent and say so (src/sound/device.ts, NO
// LIMITER, NO SOUND): this file finds it before a site is shipped. That a browser loads the module and the sound
// behind it holds the ceiling is measured on the tree's own files (./hearing-browser.test.mjs), not on a built site.
//
// It makes no folder and no file, opens no browser and no address. It stands outside tests/sound because it builds
// the whole site (point 4 of the ruling).
import { relative, resolve, sep } from 'node:path';
import { build } from 'vite';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..', '..');
const WORKLET = 'src/sound/limiter-worklet.ts';
const PAGE = 'src/sound/page.ts';
/** The files whose code the worklet's script, with all it reaches for, may hold. */
const MAY_HOLD = ['src/sound/limiter-worklet.ts', 'src/sound/limiter.ts', 'src/sound/mixing.ts'];

/** The scripts of the built site: each its name, the files of the tree it holds code of, what it reaches for at once and what later. */
let scripts = [];
const holding = (file) => scripts.filter((script) => script.holds.includes(file));
/** A script with every script it reaches for at once, and those reach for, to the end. */
const reach = (first) => {
  const found = new Map([[first.name, first]]);
  for (const script of found.values()) {
    for (const name of script.imports) {
      const next = scripts.find((one) => one.name === name);
      expect(next, `${script.name} reaches for ${name}, which is no script of the site`).toBeTruthy();
      if (!found.has(name)) found.set(name, next);
    }
  }
  return [...found.values()];
};

beforeAll(async () => {
  // As `npm run build` builds: the runner of the tests names its own kind of run, and the build is told the site's.
  vi.stubEnv('NODE_ENV', 'production');
  const built = await build({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'silent', build: { write: false } });
  scripts = (Array.isArray(built) ? built : [built]).flatMap((one) => one.output).filter((file) => file.type === 'chunk').map((file) => ({
    name: file.fileName,
    holds: Object.keys(file.modules).map((id) => (id.startsWith(ROOT + sep) ? relative(ROOT, id.replace(/[?#].*$/, '')).split(sep).join('/') : id)),
    imports: file.imports,
    later: file.dynamicImports,
    entryOf: file.isDynamicEntry && file.facadeModuleId ? relative(ROOT, file.facadeModuleId).split(sep).join('/') : null,
    code: file.code,
  }));
}, 120000);

afterAll(() => {
  vi.unstubAllEnvs();
});

describe('the limiter\'s worklet in the built site', () => {
  it('the build stands with the worklet in it, with no row for it: one script of the site holds the worklet\'s module, and the script that holds the page\'s door asks for it later, with the voice', () => {
    expect(scripts.length).toBeGreaterThan(5);
    const [worklet, ...more] = holding(WORKLET);
    expect(more).toEqual([]);
    expect(worklet.entryOf).toBe(WORKLET);
    const [door, ...doors] = holding(PAGE);
    expect(doors).toEqual([]);
    expect(door.later).toContain(worklet.name);
    // The door does not carry it at once: the page's first script holds nothing of the limiter.
    expect(reach(door).flatMap((script) => script.holds).filter((file) => /^src\/sound\/limiter/.test(file))).toEqual([]);
  });

  it('the worklet\'s script, with every script it reaches for, holds code of the limiter\'s own files and of nothing else, and none of them asks for anything later', () => {
    const [worklet] = holding(WORKLET);
    const all = reach(worklet);
    expect([...new Set(all.flatMap((script) => script.holds))].sort()).toEqual([...MAY_HOLD].sort());
    for (const script of all) {
      expect(script.later, script.name).toEqual([]);
      expect(script.code, script.name).not.toMatch(/\bimport\s*\(/);
      // Nothing of a page is named in what a worklet runs.
      for (const word of [/\bwindow\b/, /\bdocument\b/, /\bnavigator\b/, /\bfetch\s*\(/, /\blocalStorage\b/]) expect(script.code, `${script.name} ${word}`).not.toMatch(word);
    }
    // Broken: the page's own first script would not pass the same reading.
    const [door] = holding(PAGE);
    expect(reach(door).flatMap((script) => script.holds).every((file) => MAY_HOLD.includes(file))).toBe(false);
  });

  it('the worklet\'s script tells its own address and registers where a worklet\'s door stands, once', () => {
    const [worklet] = holding(WORKLET);
    expect(worklet.code).toMatch(/import\.meta\.url/);
    expect(worklet.code).toMatch(/export\s*\{[^}]*\bas address\b[^}]*\}/);
    expect(worklet.code.match(/typeof registerProcessor\s*===?\s*[`'"]function[`'"]/g)).toHaveLength(1);
    expect(worklet.code.match(/\bregisterProcessor\(/g)).toHaveLength(1);
    expect(worklet.code).toMatch(/extends AudioWorkletProcessor/);
  });
});
