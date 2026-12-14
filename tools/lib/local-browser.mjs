// The machine's own Chrome with its graphics card, for `npm run render:local` alone (kit/05-ARCHITECTURE.md, Recording
// and rendering: "`render:local` runs from a fresh clone on the machine he picks, with Chrome and its graphics card").
// tools/lib/browser.mjs, the one place every other tool starts a browser, asks for software drawing by name and is not
// touched: this file is the second place, and it never asks for software drawing.
//
// NEVER YET RUN ON A MACHINE WITH A GRAPHICS CARD (Dec 14, 2026). No machine of the build has one. The flags below are
// a first choice, a pure function under test; which flags a given Chrome needs to draw on its card is not measured.
// What decides is not a flag but the page's own words: the page says which renderer drew (info().graphics.renderer), and
// where those words name a software renderer, or the page says nothing, nothing is drawn (softwareWords).
//
// Nothing is downloaded here: the Chrome is the one installed on the machine, found in its usual place or named by path.
import { existsSync } from 'node:fs';
import { DRAW_FLAGS } from './browser.mjs';

/** The flags of the build's own launcher that ask for software drawing: the local launcher never hands them on. */
const SOFTWARE = /swiftshader/i;
/** How the page itself tells a software renderer (src/capture/interface.ts, the probe: "(software: not a graphics card)"). */
export const SOFTWARE_RENDERER = /swiftshader|llvmpipe|software/i;

/** The drawing backend asked for on each system: the system's own. A first choice, not measured (the head of this file). */
const BACKEND = Object.freeze({ darwin: 'metal', win32: 'd3d11', linux: 'gl' });

/**
 * The flags the machine's Chrome is started with: the build's own flags (one colour profile, one device pixel a CSS
 * pixel, no throttling of a hidden page) without the ones that ask for software drawing, and with the system's own
 * backend asked for by name. A pure function: nothing is read from the machine but the name of its system.
 */
export function localFlags({ platform = process.platform } = {}) {
  const backend = BACKEND[platform];
  if (!backend) throw new Error(`render:local knows no drawing backend for the system "${platform}": it knows ${Object.keys(BACKEND).join(', ')}`);
  return [`--use-angle=${backend}`, '--enable-gpu', ...DRAW_FLAGS.filter((flag) => !SOFTWARE.test(flag))];
}

/** Where Chrome usually lies on a system, in the order they are looked in. */
export function chromePaths({ platform = process.platform, env = process.env } = {}) {
  if (platform === 'darwin') return ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ...(env.HOME ? [`${env.HOME}/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`] : [])];
  if (platform === 'win32') return [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).map((base) => `${base}\\Google\\Chrome\\Application\\chrome.exe`);
  return ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/opt/google/chrome/chrome'];
}

/**
 * The Chrome of the machine: the path given by the flag --chrome where one is given, else the first usual place where
 * one lies. Throws in words, naming where it looked; it downloads none.
 */
export function findChrome({ flag, platform = process.platform, env = process.env, exists = existsSync } = {}) {
  if (flag !== undefined) {
    if (typeof flag !== 'string' || flag.trim() === '') throw new Error('--chrome takes the path of the machine\'s Chrome');
    if (!exists(flag)) throw new Error(`--chrome names a path where no file lies: ${flag}`);
    return { executablePath: flag, from: '--chrome' };
  }
  const places = chromePaths({ platform, env });
  const found = places.find((place) => exists(place));
  if (!found) throw new Error(`no Chrome was found on this machine (looked in: ${places.join('; ')}). Give its path with --chrome <path>. render:local downloads no browser`);
  return { executablePath: found, from: 'its usual place on this system' };
}

/**
 * Null where the page's own words name a renderer that is not a software one; else the words of the refusal.
 * `graphics` is info().graphics of the page: { renderer, vendor, version }. A page that says nothing of its renderer
 * is refused as well: render:local draws on the machine's graphics card or not at all.
 */
export function softwareWords(graphics) {
  const renderer = typeof graphics?.renderer === 'string' ? graphics.renderer.trim() : '';
  if (renderer === '') return 'the page says nothing of the renderer it draws with (info().graphics.renderer): render:local draws on the machine\'s graphics card or not at all, and nothing is drawn';
  if (SOFTWARE_RENDERER.test(renderer) || SOFTWARE_RENDERER.test(String(graphics.vendor ?? ''))) return `the page says it draws with "${renderer}"${graphics.vendor ? ` (${graphics.vendor})` : ''}: a software renderer, not a graphics card. render:local draws on the machine's graphics card or not at all, and nothing is drawn. Start Chrome with its graphics card (see README.md, Rendering on the MacBook Pro), or name another Chrome with --chrome`;
  return null;
}

/**
 * Opens the page of the built site in the machine's Chrome, in capture mode, as tools/lib/capture.mjs opens it in the
 * build's own browser: the same address, the same wait for the page's own word that it is ready, the same fixed frame.
 * Then the page's words of its renderer are read, and a software renderer is refused before anything is drawn.
 * `launch({ executablePath, args })` starts the browser and `serve()` serves dist/; both are handed in by a test, which
 * starts neither. Returns a session in the form capture.mjs gives: { page, info, loadSeconds, url, messages, browser, close }.
 */
export async function openLocal({ width, height, tier, query = {}, chrome, platform = process.platform, env = process.env, exists = existsSync, launch = null, serve = null } = {}) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) throw new Error('the page is opened at a width and a height, in whole pixels');
  const found = findChrome({ flag: chrome, platform, env, exists });
  const args = localFlags({ platform });
  const startBrowser = launch ?? (async (given) => (await import('playwright-core')).chromium.launch({ ...given, headless: true }));
  const startServer = serve ?? (async () => (await import('./serve.mjs')).serveDist());
  const started = process.hrtime.bigint();
  const server = await startServer();
  let browser = null;
  try {
    browser = await startBrowser({ executablePath: found.executablePath, args });
    // The page's own size is small and fixed: a frame is read from the drawing buffer, never from the window.
    const context = await browser.newContext({ viewport: { width: Math.min(width, 1280), height: Math.min(height, 720) }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
    const page = await context.newPage();
    const messages = [];
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') messages.push(`${m.type()}: ${m.text()}`); });
    page.on('pageerror', (e) => messages.push(`pageerror: ${e.message}`));
    const params = new URLSearchParams({ mode: 'capture', ...(tier ? { tier } : {}), ...Object.fromEntries(Object.entries(query).map(([k, v]) => [k, String(v)])) });
    const url = `${server.url}?${params.toString()}`;
    await page.goto(url, { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
    let info;
    try {
      info = await page.evaluate(async () => { await window.showcase.ready; return window.showcase.info(); });
    } catch (e) {
      throw new Error(`The page did not become ready. ${e.message}${messages.length ? `\nThe page said:\n${messages.join('\n')}` : ''}`);
    }
    // The page's own words of its renderer, before a size is set or a frame drawn.
    const software = softwareWords(info?.graphics);
    if (software) throw new Error(`${software[0].toUpperCase()}${software.slice(1)}.`);
    await page.evaluate(({ w, h }) => window.showcase.setFormat({ width: w, height: h }), { w: width, h: height });
    info = await page.evaluate(() => window.showcase.info());
    const loadSeconds = Number(process.hrtime.bigint() - started) / 1e9;
    return {
      page, info, loadSeconds, url, messages,
      browser: { build: null, kind: 'the machine\'s Chrome', version: browser.version(), executablePath: found.executablePath, foundBy: found.from, flags: args },
      async close() {
        await context.close().catch(() => undefined);
        await browser.close().catch(() => undefined);
        await server.close();
      },
    };
  } catch (e) {
    if (browser) await browser.close().catch(() => undefined);
    await server.close();
    throw e;
  }
}
