// The measuring of `npm run hostcheck`, on sites held in memory. Nothing is built and no address is opened.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { FAIL, MEGABYTE, PASS, UNKNOWN, buildCall, firstLoadFiles, hostcheckEnd, hostcheckSettings, siteLines, xrLine } from '../../tools/lib/hostcheck-core.mjs';

const config = readConfig();
const settings = hostcheckSettings(config);
const texts = {
  'index.html': '<link rel="stylesheet" href="./assets/page.css"><script type="module" src="./assets/index.js"></script>',
  'assets/index.js': 'import{a as b}from"./renderer.js";import"./interface.js";const later=()=>import("./scene.js");',
  'assets/renderer.js': 'export const a=1;',
  'assets/interface.js': 'export{c}from"./renderer.js";',
  'assets/scene.js': 'export const s=2;',
  'assets/page.css': 'body{background:url(./paper.png)}',
};
const site = (extra = []) => [
  ...Object.keys(texts).map((path) => ({ path, bytes: 1000 })), { path: 'assets/paper.png', bytes: 500 }, { path: 'NOTICES.txt', bytes: 10 }, ...extra,
];
const read = (path) => texts[path];
const lineOf = (lines, id) => lines.find((l) => l.id === id);

describe('what hostcheck reads of the config', () => {
  it('reads the three budgets of the site, the largest hosted file, the feature and the wait from the config', () => {
    expect(settings).toEqual({
      totalMb: config.budgets.site.totalMb, largestFileMb: config.budgets.site.largestFileMb, firstLoadMb: config.budgets.site.firstLoadMb,
      hostedFileMaxMb: config.repo.hostedFileMaxMb, addressWaitSeconds: config.tools.hostcheck.addressWaitSeconds, feature: config.host.xrCheck,
    });
    expect(config.tools.hostcheck.note).toMatch(/starting number/);
  });
  it('names a number or a name the config does not hold', () => {
    expect(() => hostcheckSettings({ ...config, host: {} })).toThrow(/host\.xrCheck/);
    expect(() => hostcheckSettings({ ...config, tools: {} })).toThrow(/tools\.hostcheck\.addressWaitSeconds/);
    expect(() => hostcheckSettings({ ...config, budgets: { site: { totalMb: 0 } } })).toThrow(/budgets\.site\.totalMb, budgets\.site\.largestFileMb, budgets\.site\.firstLoadMb/);
  });
});

describe('the first load, read from the built files', () => {
  it('is the page, what its tags name and what those import without waiting; a file fetched later is not in it', () => {
    const first = firstLoadFiles(site(), read).map((f) => f.path).sort();
    expect(first).toEqual(['assets/index.js', 'assets/interface.js', 'assets/page.css', 'assets/paper.png', 'assets/renderer.js', 'index.html']);
  });
  it('with the scripts fetched later, holds those too', () => {
    const first = firstLoadFiles(site(), read, { later: true }).map((f) => f.path).sort();
    expect(first).toEqual(['assets/index.js', 'assets/interface.js', 'assets/page.css', 'assets/paper.png', 'assets/renderer.js', 'assets/scene.js', 'index.html']);
  });
  it('follows no address off the site and no file the build does not hold', () => {
    const first = firstLoadFiles([{ path: 'index.html', bytes: 5 }], () => '<script src="https://elsewhere.example/a.js"></script><script src="./gone.js"></script>');
    expect(first.map((f) => f.path)).toEqual(['index.html']);
  });
});

describe('the lines on the site', () => {
  it('pass on a small site, each with its bytes and the key it was measured against', () => {
    const lines = siteLines({ settings, files: site(), read });
    expect(lines.map((l) => [l.id, l.result])).toEqual([['site.total', PASS], ['site.limits', PASS], ['site.largest', PASS], ['site.firstLoad', PASS], ['site.packs', PASS]]);
    expect(lineOf(lines, 'site.total').text).toContain('8 files, 6510 bytes');
    expect(lineOf(lines, 'site.firstLoad').text).toContain('7 files, 6500 bytes');
    expect(lineOf(lines, 'site.firstLoad').text).toContain('6 files, 5500 bytes');
    expect(lineOf(lines, 'site.firstLoad').text).toContain('Not measured in a browser');
    expect(lineOf(lines, 'site.packs').text).toContain('a silent world');
  });
  it('fail on a build with no page', () => {
    expect(lineOf(siteLines({ settings, files: [{ path: 'a.js', bytes: 1 }], read }), 'site.page').result).toBe(FAIL);
  });
  it('fail on one shipped file a byte over the largest hosted file, and name it', () => {
    const at = settings.hostedFileMaxMb * MEGABYTE;
    expect(lineOf(siteLines({ settings, files: site([{ path: 'audio/pack.mp3', bytes: at }]), read, packs: [{ path: 'audio/pack.mp3', sounds: 4 }] }), 'site.largest').result).toBe(PASS);
    const over = lineOf(siteLines({ settings, files: site([{ path: 'audio/pack.mp3', bytes: at + 1 }]), read, packs: [{ path: 'audio/pack.mp3', sounds: 4 }] }), 'site.largest');
    expect(over.result).toBe(FAIL);
    expect(over.text).toContain('audio/pack.mp3');
  });
  it('fail on a site over the whole budget and on a first load over its budget', () => {
    const many = Array.from({ length: Math.ceil(settings.totalMb / settings.hostedFileMaxMb) + 1 }, (_, i) => ({ path: `media/${i}.bin`, bytes: settings.hostedFileMaxMb * MEGABYTE }));
    expect(lineOf(siteLines({ settings, files: site(many), read }), 'site.total').result).toBe(FAIL);
    // The heavy file is one fetched later: the files do not say when, so it counts.
    const heavy = site().map((f) => (f.path === 'assets/scene.js' ? { ...f, bytes: settings.firstLoadMb * MEGABYTE } : f));
    const lines = siteLines({ settings: { ...settings, largestFileMb: settings.firstLoadMb * 2, hostedFileMaxMb: settings.firstLoadMb * 2 }, files: heavy, read });
    expect(lineOf(lines, 'site.firstLoad').result).toBe(FAIL);
    expect(lineOf(lines, 'site.largest').result).toBe(PASS);
  });
  it('fail when the two keys for the largest file differ, and measure against the smaller', () => {
    const lines = siteLines({ settings: { ...settings, largestFileMb: settings.hostedFileMaxMb * 2 }, files: site([{ path: 'big.bin', bytes: settings.hostedFileMaxMb * MEGABYTE + 1 }]), read });
    expect(lineOf(lines, 'site.limits').result).toBe(FAIL);
    expect(lineOf(lines, 'site.largest').result).toBe(FAIL);
  });
  it('read a pack with one sound alone as a failure, and a pack whose sounds cannot be counted as UNKNOWN, never as a pass', () => {
    expect(lineOf(siteLines({ settings, files: site(), read, packs: [{ path: 'audio/a.mp3', sounds: 1 }, { path: 'audio/b.mp3', sounds: 5 }] }), 'site.packs').result).toBe(FAIL);
    expect(lineOf(siteLines({ settings, files: site(), read, packs: [{ path: 'audio/a.mp3', sounds: null }] }), 'site.packs').result).toBe(UNKNOWN);
    expect(lineOf(siteLines({ settings, files: site(), read, packs: [{ path: 'audio/a.mp3', sounds: 3 }] }), 'site.packs').result).toBe(PASS);
  });
});

describe('the line on the headset feature', () => {
  const at = 'the live address';
  it('passes only on a measured "allowed", and says whether the world is the top page', () => {
    const line = xrLine({ settings, at, seen: { address: 'https://site.example/', host: { topPage: false, xr: { allowed: true, says: 'the policy allows it' } } } });
    expect(line.result).toBe(PASS);
    expect(line.text).toContain(config.host.xrCheck);
    expect(line.text).toContain('inside a frame');
  });
  it('fails on a measured "not allowed"', () => {
    expect(xrLine({ settings, at, seen: { address: 'https://site.example/', host: { topPage: true, xr: { allowed: false, says: 'the frame is not given it' } } } }).result).toBe(FAIL);
  });
  it('reads UNKNOWN, never a pass, where no address is named, the world did not answer, or the page could not say', () => {
    for (const seen of [undefined, { why: 'no address' }, { address: 'https://site.example/', why: 'a sign-in page' }, { address: 'https://site.example/', host: { topPage: true, xr: { allowed: null, says: 'no policy to ask' } } }, { address: 'https://site.example/', host: { topPage: true } }]) {
      expect(xrLine({ settings, at, seen }).result).toBe(UNKNOWN);
    }
    expect(xrLine({ settings, at, seen: { address: 'https://site.example/', why: 'a sign-in page' } }).text).toContain('a sign-in page');
  });
});

describe('the end of the check', () => {
  const good = [{ id: 'build', result: PASS }, { id: 'site.total', result: PASS }];
  const live = (result) => ({ id: 'xr.live', result });
  it('is green on a site that fits, with the unknown at the address said in so many words', () => {
    const end = hostcheckEnd({ site: good, live: live(UNKNOWN) });
    expect(end.green).toBe(true);
    expect(end.text).toContain('UNKNOWN');
    expect(end.text).toContain('does not pass');
  });
  it('is not green on a failed or unmeasured line of the site', () => {
    expect(hostcheckEnd({ site: [...good, { id: 'site.largest', result: FAIL }], live: live(PASS) }).green).toBe(false);
    expect(hostcheckEnd({ site: [...good, { id: 'site.packs', result: UNKNOWN }], live: live(PASS) }).green).toBe(false);
  });
  it('at delivery is green only on a measured "allowed" at the address', () => {
    expect(hostcheckEnd({ site: good, live: live(PASS), delivery: true }).green).toBe(true);
    expect(hostcheckEnd({ site: good, live: live(UNKNOWN), delivery: true }).green).toBe(false);
    expect(hostcheckEnd({ site: good, live: live(FAIL), delivery: true }).green).toBe(false);
  });
});

describe('the build the check runs', () => {
  it('is the build of today with no argument and hands a named mode on to it; a mode with no name is refused, and a tool that drops the mode is caught', () => {
    // No argument: the very call of today, word for word.
    expect(buildCall(undefined)).toEqual({ mode: null, args: ['run', 'build'], text: 'npm run build' });
    // A mode: handed on behind npm's own `--`, so that the build reads it and npm does not.
    const mode = 'a-mode-of-the-test';
    const call = buildCall(mode);
    expect(call.mode).toBe(mode);
    expect(call.args).toEqual([...buildCall(undefined).args, '--', '--mode', mode]);
    expect(call.text).toBe(`npm run build -- --mode ${mode}`);
    // Broken copies of the argument: no name behind the flag, an empty one, one the build would read as a flag, one with a blank.
    for (const broken of [true, '', '--other', 'two words', 7]) expect(() => buildCall(broken), String(broken)).toThrow(/--mode names no mode/);
    // The tool itself: it reads the flag, runs the call it was given and names it in its line. A broken copy of the
    // tool, with today's call put back in the place of the one it was given, is told from it.
    const source = readFileSync(rootPath('tools', 'hostcheck.mjs'), 'utf8');
    const handsTheModeOn = (text) => /buildCall\(flags\.mode\)/.test(text) && /execFileSync\('npm', call\.args,/.test(text) && !/execFileSync\('npm', \['run', 'build'\]/.test(text) && text.includes('${call.text}, into an emptied dist/');
    expect(handsTheModeOn(source)).toBe(true);
    const brokenTool = source.replace("execFileSync('npm', call.args,", "execFileSync('npm', ['run', 'build'],");
    expect(brokenTool).not.toBe(source);
    expect(handsTheModeOn(brokenTool)).toBe(false);
    expect(handsTheModeOn(source.replace('buildCall(flags.mode)', 'buildCall(undefined)'))).toBe(false);
  });
});
