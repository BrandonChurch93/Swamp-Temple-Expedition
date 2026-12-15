// The launcher of the one door (the lead's ruling FC-8 of Dec 14, 2026, point 3). openShowcase of
// tools/lib/capture.mjs takes one argument more, the launcher: it only starts a browser program and hands the browser
// back. It is given no address and builds none; the door serves the site, builds the address and opens the page as
// before, whichever browser it is handed. tools/lib/local-browser.mjs, the machine's Chrome, is such a launcher and
// sends no page anywhere. Held here: a launcher cannot change the address; with no launcher the door starts the same
// browser as before. No browser is started: the launcher of the build (tools/lib/browser.mjs, launchBrowser) is stood
// in for, and the browsers handed back are stand-ins. The site is served by the door itself, so the two cases that
// open through it read the built site (dist/, npm run build) and say so in words where it is not there.
import { existsSync, readFileSync } from 'node:fs';
import { connect } from 'node:net';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';

const built = vi.hoisted(() => ({ calls: [], browser: null }));
vi.mock('../../tools/lib/browser.mjs', async (original) => ({
  ...(await original()),
  // The build's own launcher, stood in for: it counts what it is called with and hands back a stand-in browser.
  launchBrowser: async (...given) => { built.calls.push(given); return { browser: built.browser, build: 1255, kind: 'shell', executablePath: '/the/build/chromium' }; },
}));
const { openShowcase } = await import('../../tools/lib/capture.mjs');
const { localLauncher, openLocal } = await import('../../tools/lib/local-browser.mjs');

/** The lines of a file that are no comment, trimmed. */
const linesOf = (...parts) => readFileSync(rootPath(...parts), 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).map((line) => line.trim());
/** Whether a program of this machine answers at the address and the port. */
const answersAt = (host, port) => new Promise((done) => {
  const socket = connect({ host, port });
  const end = (answer) => { socket.destroy(); done(answer); };
  socket.setTimeout(1500, () => end(false));
  socket.once('connect', () => end(true));
  socket.once('error', () => end(false));
});
/** A stand-in browser: nothing is started. It keeps where its page was sent, and what the page's info() gives. */
function fakeBrowser(graphics = { renderer: 'Apple M2 Max', vendor: 'Apple' }, version = 'a stand-in 1.2') {
  const seen = { gone: [], formats: [], context: null, closed: 0 };
  const page = {
    on: () => {},
    goto: async (url) => { seen.gone.push(url); },
    waitForFunction: async () => true,
    evaluate: async (_fn, arg) => { if (arg && typeof arg === 'object' && 'w' in arg) { seen.formats.push(arg); return null; } return { graphics, hashes: { commit: 'c'.repeat(40) }, world: null }; },
  };
  const browser = { newContext: async (given) => { seen.context = given; return { newPage: async () => page, close: async () => {} }; }, version: () => version, close: async () => { seen.closed += 1; } };
  return { seen, browser };
}
const siteIsBuilt = () => expect(existsSync(rootPath('dist', 'index.html')), 'this case opens through the door, which serves the built site: run `npm run build` first').toBe(true);
/** The address the door builds by itself, at whatever port its server took. */
const OWN = /^http:\/\/127\.0\.0\.1:(\d+)\/\?mode=capture&tier=rough&scene=world$/;

describe('the launcher of the one door', () => {
  beforeEach(() => { built.calls.length = 0; built.browser = null; });

  it('cannot change the address: it is called with nothing, and whatever it hands back the page goes to the door\'s own server', async () => {
    siteIsBuilt();
    const fake = fakeBrowser();
    const given = [];
    // A launcher that tries: it hands back an address, a host, a port, a server and a page of its own beside the browser.
    const launcher = async (...all) => { given.push(all); return { browser: fake.browser, build: null, kind: 'a stand-in', url: 'http://elsewhere.example/', address: 'http://elsewhere.example/', host: 'elsewhere.example', port: 9, server: { url: 'http://elsewhere.example/' }, page: { goto: async () => { throw new Error('the launcher\'s own page was used'); } } }; };
    const session = await openShowcase({ mode: 'capture', width: 96, height: 54, tier: 'rough', query: { scene: 'world' }, launcher });
    try {
      // The launcher was called once and handed nothing: no address, no server, no page.
      expect(given).toEqual([[]]);
      // The page was sent once, to the door's own server at 127.0.0.1, with the query the door built.
      expect(fake.seen.gone).toHaveLength(1);
      expect(fake.seen.gone[0]).toMatch(OWN);
      expect(session.url).toBe(fake.seen.gone[0]);
      // That server is the door's own and answers while the session is open.
      expect(await answersAt('127.0.0.1', Number(OWN.exec(session.url)[1]))).toBe(true);
      // The rest is the door's as with no launcher: the small window, the frame's size set on the page, the browser's words.
      expect(fake.seen.context.viewport).toEqual({ width: 96, height: 54 });
      expect(fake.seen.formats).toEqual([{ w: 96, h: 54 }]);
      expect(session.browser).toEqual({ build: null, kind: 'a stand-in', version: 'a stand-in 1.2' });
      // The build's own launcher was not started beside it.
      expect(built.calls).toEqual([]);
    } finally {
      await session.close();
    }
    expect(fake.seen.closed).toBe(1);
    expect(await answersAt('127.0.0.1', Number(OWN.exec(session.url)[1]))).toBe(false);
  });

  it('with no launcher the door starts the same browser as before: the launcher of tools/lib/browser.mjs, once, with nothing handed in', async () => {
    siteIsBuilt();
    const fake = fakeBrowser({ renderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))', vendor: 'Google Inc. (Google)' }, 'the build\'s own 159');
    built.browser = fake.browser;
    for (const options of [{}, { launcher: null }, { launcher: undefined }]) {
      built.calls.length = 0; fake.seen.gone.length = 0;
      const session = await openShowcase({ mode: 'capture', width: 96, height: 54, tier: 'rough', query: { scene: 'world' }, ...options });
      try {
        expect(built.calls).toEqual([[]]);
        expect(fake.seen.gone).toHaveLength(1);
        expect(fake.seen.gone[0]).toMatch(OWN);
        expect(session.browser).toEqual({ build: 1255, kind: 'shell', version: 'the build\'s own 159' });
      } finally {
        await session.close();
      }
    }
  });

  it('stands in the door as one name on two lines: taken, and called with nothing where one is given, else the build\'s own', () => {
    const lines = linesOf('tools', 'lib', 'capture.mjs');
    expect(lines.filter((line) => /launcher/.test(line))).toEqual([
      "export async function openShowcase({ mode = 'capture', width, height, tier, query = {}, before = null, launcher = null } = {}) {",
      'launched = await (launcher ?? launchBrowser)();',
    ]);
    expect(lines.filter((line) => /launchBrowser/.test(line))).toEqual(["import { launchBrowser, openPage } from './browser.mjs';", 'launched = await (launcher ?? launchBrowser)();']);
    // No command under tools/ hands the door a launcher but the machine's Chrome, tools/lib/local-browser.mjs.
    const tools = ['still.mjs', 'seq.mjs', 'budget.mjs', 'determinism.mjs', 'stress.mjs', 'probe.mjs', 'render-reference.mjs', 'render-local.mjs'];
    for (const tool of tools) expect(linesOf('tools', tool).filter((line) => /launcher/.test(line)), tool).toEqual([]);
  });
});

describe('the machine\'s Chrome as a launcher', () => {
  beforeEach(() => { built.calls.length = 0; built.browser = null; });
  const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

  it('sends no page anywhere and builds no address: by the text of tools/lib/local-browser.mjs', () => {
    const lines = linesOf('tools', 'lib', 'local-browser.mjs');
    expect(lines.filter((line) => /\.goto\(|serveDist|serve\.mjs|URLSearchParams|127\.0\.0\.1|https?:|\burl\b|newContext|newPage/.test(line))).toEqual([]);
    // It reaches a page by the door alone, and hands the door its launcher and nothing of an address.
    expect(lines.filter((line) => /openShowcase|launcher:/.test(line))).toEqual([
      "const open = door ?? (await import('./capture.mjs')).openShowcase;",
      "const session = await open({ mode: 'capture', width, height, tier, query, launcher: local.start });",
    ]);
  });

  it('only starts the browser program and hands the browser back: the path found, the local flags, nothing taken', async () => {
    const started = [];
    const fake = fakeBrowser();
    const local = localLauncher({ chrome: '/my/chrome', platform: 'darwin', env: {}, exists: () => true, launch: async (given) => { started.push(given); return fake.browser; } });
    // Nothing is started by making it.
    expect(started).toEqual([]);
    expect(local.start).toHaveLength(0);
    const handed = await local.start('http://elsewhere.example/');
    expect(started).toEqual([{ executablePath: '/my/chrome', args: local.flags }]);
    expect(local.flags.join(' ')).not.toMatch(/swiftshader/i);
    expect(Object.keys(handed).sort()).toEqual(['browser', 'build', 'kind']);
    expect(handed.browser).toBe(fake.browser);
    expect(handed).toMatchObject({ build: null, kind: 'the machine\'s Chrome' });
    expect([local.executablePath, local.foundBy]).toEqual(['/my/chrome', '--chrome']);
    // No page was asked of the browser by the launcher.
    expect(fake.seen.context).toBeNull();
    // A machine with no Chrome is told so before anything is started.
    expect(() => localLauncher({ platform: 'darwin', env: {}, exists: () => false })).toThrow(/no Chrome was found on this machine/);
    expect(localLauncher({ platform: 'darwin', env: {}, exists: (p) => p === mac }).foundBy).toBe('its usual place on this system');
  });

  it('opens through the door, at the door\'s own address, and keeps the path, the finding and the flags beside the browser\'s words', async () => {
    siteIsBuilt();
    const fake = fakeBrowser();
    const session = await openLocal({ width: 96, height: 54, tier: 'rough', query: { scene: 'world' }, chrome: '/my/chrome', platform: 'darwin', env: {}, exists: () => true, launch: async () => fake.browser });
    try {
      expect(fake.seen.gone).toHaveLength(1);
      expect(fake.seen.gone[0]).toMatch(OWN);
      expect(session.url).toBe(fake.seen.gone[0]);
      expect(session.browser).toMatchObject({ build: null, kind: 'the machine\'s Chrome', version: 'a stand-in 1.2', executablePath: '/my/chrome', foundBy: '--chrome' });
      expect(built.calls).toEqual([]);
    } finally {
      await session.close();
    }
    expect(fake.seen.closed).toBe(1);
  });

  it('refuses a software renderer by the page\'s own words and closes what the door opened: no session is handed on', async () => {
    const closed = [];
    const handed = [];
    const door = async (options) => { handed.push(options); return { info: { graphics: { renderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))', vendor: 'Google Inc. (Google)' } }, browser: {}, close: async () => { closed.push('closed'); } }; };
    await expect(openLocal({ width: 96, height: 54, tier: 'film', platform: 'darwin', env: {}, exists: () => true, launch: async () => { throw new Error('started'); }, door })).rejects.toThrow(/a software renderer, not a graphics card/);
    expect(closed).toEqual(['closed']);
    // What the door is handed: the capture mode, the size, the tier, the query and the launcher, and no address.
    expect(handed).toHaveLength(1);
    expect(Object.keys(handed[0]).sort()).toEqual(['height', 'launcher', 'mode', 'query', 'tier', 'width']);
    expect(handed[0]).toMatchObject({ mode: 'capture', width: 96, height: 54, tier: 'film', query: {} });
  });
});
