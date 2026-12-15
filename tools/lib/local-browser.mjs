// The machine's own Chrome with its graphics card, for `npm run render:local` alone (kit/05-ARCHITECTURE.md, Recording
// and rendering: "`render:local` runs from a fresh clone on the machine he picks, with Chrome and its graphics card").
// tools/lib/browser.mjs, the one place every other tool starts a browser, asks for software drawing by name and is not
// touched: this file is the second place, and it never asks for software drawing.
//
// IT IS A LAUNCHER AND SENDS NO PAGE ANYWHERE (the lead's ruling FC-8 of Dec 14, 2026, point 3). It starts the browser
// program and hands the browser back to the one door, openShowcase of tools/lib/capture.mjs, which serves the site,
// builds the address and opens the page, whichever browser it is handed. No address is given to it or built in it.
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
 * The launcher of the machine's Chrome, for the one door every page is opened at (openShowcase of
 * tools/lib/capture.mjs; the lead's ruling FC-8 of Dec 14, 2026, point 3). `start()` only starts the browser program
 * and hands the browser back, in the form the door takes from tools/lib/browser.mjs: { browser, build, kind }. It is
 * given no address and builds none: the site is served, the address built and the page sent there by the door alone.
 * The Chrome is found before anything is started, and a path where none lies throws here in words.
 * `launch({ executablePath, args })` starts the browser; a test hands it in and starts none.
 */
export function localLauncher({ chrome, platform = process.platform, env = process.env, exists = existsSync, launch = null } = {}) {
  const found = findChrome({ flag: chrome, platform, env, exists });
  const flags = localFlags({ platform });
  const startBrowser = launch ?? (async (given) => (await import('playwright-core')).chromium.launch({ ...given, headless: true }));
  return {
    executablePath: found.executablePath, foundBy: found.from, flags,
    start: async () => ({ browser: await startBrowser({ executablePath: found.executablePath, args: flags }), build: null, kind: 'the machine\'s Chrome' }),
  };
}

/**
 * Opens the page of the built site in the machine's Chrome: through the one door, handed the launcher above and nothing
 * else of its own. So the site is served, the address built, the page's readiness waited for and the frame's size set
 * exactly as for the build's own browser. Then the page's words of its renderer are read, and a software renderer is
 * refused before a frame is drawn: the session is closed and nothing of it is handed on.
 * `door` is openShowcase of the capture module; a test hands in a stand-in. Returns the door's session, with the path
 * of the Chrome, how it was found and its flags beside the browser's own words.
 */
export async function openLocal({ width, height, tier, query = {}, chrome, platform = process.platform, env = process.env, exists = existsSync, launch = null, door = null } = {}) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) throw new Error('the page is opened at a width and a height, in whole pixels');
  const local = localLauncher({ chrome, platform, env, exists, launch });
  const open = door ?? (await import('./capture.mjs')).openShowcase;
  const session = await open({ mode: 'capture', width, height, tier, query, launcher: local.start });
  // The page's own words of its renderer, before a frame is drawn.
  const software = softwareWords(session.info?.graphics);
  if (software) {
    await session.close();
    throw new Error(`${software[0].toUpperCase()}${software.slice(1)}.`);
  }
  return { ...session, browser: { ...session.browser, executablePath: local.executablePath, foundBy: local.foundBy, flags: local.flags } };
}
