// The look's own stills: builds the site with the look sample's scene in the heavy test scene's place
// (tests/world/look-page/), opens it in capture mode and draws a judged view of the look sample to a PNG.
//
//   node tests/world/look-still.mjs --view boardwalk.look --tier preview --format preview --out out/work/look/x.png
//   --alone sun          the `light` view with that group alone
//   --frame 45           a frame of the stand-in take in place of the still at second 0
//   --under 0.4          the view's camera put that many metres under the water's surface, looking a little upward
//   --nobuild            use the build that stands in out/work/look-page/dist
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { encodePng, sha256, standInTake } from '../../tools/lib/capture.mjs';
import { readConfig, readFlags, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';

export const LOOK_DIST = rootPath('out', 'work', 'look-page', 'dist');

export function buildLookPage() {
  const vite = rootPath('node_modules', 'vite', 'bin', 'vite.js');
  execFileSync(process.execPath, [vite, 'build', '--config', rootPath('tests', 'world', 'look-page', 'vite.config.ts'), '--outDir', LOOK_DIST, '--emptyOutDir', '--logLevel', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: ['ignore', 'inherit', 'inherit'] });
  // The built models lie under public/, which the shipped build copies nothing from today (vite.config.ts,
  // publicDir). For the look's own stills they are laid beside the page, where the drawer of models asks for them.
  const models = rootPath('public', 'models');
  if (existsSync(models)) cpSync(models, resolve(LOOK_DIST, 'models'), { recursive: true });
}

/** Opens the look sample's page. Resolves to { page, messages, close() }. */
export async function openLookPage({ tier, width, height }) {
  const server = await serveDist({ dir: LOOK_DIST });
  const launched = await launchBrowser();
  const { context, page } = await openPage(launched.browser, { width: Math.min(width, 1280), height: Math.min(height, 720) });
  const messages = [];
  page.on('console', (m) => messages.push(`${m.type()}: ${m.text()}`));
  page.on('pageerror', (e) => messages.push(`pageerror: ${e.message}`));
  const close = async () => {
    await context.close().catch(() => undefined);
    await launched.browser.close().catch(() => undefined);
    await server.close();
  };
  try {
    await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier, scene: 'testscene' }).toString()}`, { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
    await page.evaluate(async ({ width, height, tier }) => {
      await window.showcase.ready;
      const models = await window.lookSample.ready;
      if (models) console.log(`look sample: built models ${JSON.stringify(models)}`);
      window.showcase.setFormat({ width, height });
      window.showcase.setTier(tier);
    }, { width, height, tier });
  } catch (e) {
    await close();
    throw new Error(`The look sample's page did not become ready. ${e.message}\n${messages.join('\n')}`);
  }
  return { page, messages, close };
}

/** Draws a view: the still at second 0, or a frame of the stand-in take. Resolves to { rgb, width, height, seconds, record }. */
export async function drawLook(session, { view, alone = null, frame = null, take = null, under = null }) {
  const started = process.hrtime.bigint();
  const got = await session.page.evaluate(async ({ view, alone, frame, take, under }) => {
    const s = window.showcase;
    if (under === null) window.lookSample.setView(view); else window.lookSample.setUnder(view, under);
    window.lookSample.showAlone(alone);
    s.setDiagnostic(alone === null ? null : 'light');
    if (frame === null) await s.still(view);
    else {
      // The page makes its scene anew for the take, and the scene takes up the view picked above.
      if (window.lookSample.takeLoaded !== true) { await s.loadTake(take); window.lookSample.takeLoaded = true; }
      await s.frame(frame);
    }
    return s.pixels();
  }, { view, alone, frame, take, under });
  return { rgb: Buffer.from(got.base64, 'base64'), width: got.width, height: got.height, record: got.record, seconds: Number(process.hrtime.bigint() - started) / 1e9 };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const { flags } = readFlags(process.argv.slice(2));
  const config = readConfig();
  const tier = flags.tier ?? 'preview';
  const format = config.formats[flags.format ?? 'preview'];
  const view = flags.view;
  const alone = typeof flags.alone === 'string' ? flags.alone : null;
  const frame = flags.frame !== undefined ? Number(flags.frame) : null;
  if (!flags.nobuild) buildLookPage();
  const session = await openLookPage({ tier, width: format.width, height: format.height });
  try {
    const drawn = await drawLook(session, { view, alone, frame, take: standInTake(config), under: flags.under !== undefined ? Number(flags.under) : null });
    const png = encodePng(drawn.rgb, drawn.width, drawn.height);
    const out = resolve(typeof flags.out === 'string' ? flags.out : rootPath('out', 'work', 'look', `${view}${alone ? `-light-${alone}` : ''}${frame !== null ? `-frame-${frame}` : ''}-${tier}-${drawn.width}x${drawn.height}.png`));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, png);
    writeFileSync(out.replace(/\.png$/, '.json'), JSON.stringify({ view, alone, frame, tier, width: drawn.width, height: drawn.height, seconds: +drawn.seconds.toFixed(2), sha256: sha256(png), pixelSha256: sha256(drawn.rgb), record: drawn.record }, null, 1) + '\n');
    console.log(`look still: ${relative(rootPath(), out)}  ${drawn.width}x${drawn.height}, tier ${tier}, ${drawn.seconds.toFixed(1)} s, sha256 ${sha256(png)}`);
    const said = session.messages.filter((m) => !m.startsWith('log:'));
    if (said.length) console.log(said.join('\n'));
  } finally {
    await session.close();
  }
}
