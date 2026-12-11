// A scratch of tools_builder (the deputy's note n3812, point 4), not in the repo: the page's line of the next owed
// act, read on a page of the built site (dist/) by code. No picture is taken or opened: the element's text, its
// `hidden` and its box are read from the page, and the state from window.showcase.state(). The page is opened in
// mode live with the desktop as its device; its clock is stepped a tick at a time (showcase.step), so no wall
// time is waited on. The walk to the dock and the taking of the machete are those of tests/hands/page.test.mjs
// (its second test), by the keys and the mouse alone.
// Run from the tree's root: node ../play/hint-page.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const root = process.cwd();
const { runnerImport } = await import(pathToFileURL(createRequire(`${root}/package.json`).resolve('vite')).href);
const load = async (f) => (await runnerImport(`${root}/${f}`, { root, configFile: false })).module;
const imp = (f) => import(pathToFileURL(`${root}/${f}`).href);
const { launchBrowser, openPage } = await imp('tools/lib/browser.mjs');
const { readConfig } = await imp('tools/lib/config.mjs');
const { serveDist } = await imp('tools/lib/serve.mjs');
const { glideTicks } = await imp('tests/hands/glide.mjs');
const { handHeld } = await load('src/capture/hand-rest.ts');
const { buildOf, HANDS } = await load('src/hands/numbers.ts');
const { apart, gripPoint } = await load('src/hands/places.ts');
const { Walk, inRig } = await load('src/hands/testing.ts');
const hints = JSON.parse((await import('node:fs')).readFileSync(`${root}/src/core/hints.json`, 'utf8'));

const config = readConfig();
const hz = config.clock.tickHz;
const N = hints.afterSeconds;
const faults = [];
const say = (label, value) => console.log(`${label}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
const hold = (what, ok, got) => { console.log(`${ok ? 'HOLDS' : 'FAILS'}  ${what}${got === undefined ? '' : `  [read: ${JSON.stringify(got)}]`}`); if (!ok) faults.push(what); };

const server = await serveDist({ dir: `${root}/dist` });
const launched = await launchBrowser();
say('browser', `${launched.kind} build ${launched.build}`);
const size = config.formats.preview;
const said = [];

/** Opens the built page with these words of the address, waits till it is ready and stops its clock from following real time. */
async function open(words) {
  const opened = await openPage(launched.browser, size);
  opened.context.setDefaultTimeout(600000);
  const { page } = opened;
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await page.goto(`${server.url}?${new URLSearchParams(words).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
  await page.evaluate(() => window.showcase.step(0));
  return opened;
}
const stateOf = (page) => page.evaluate(() => window.showcase.state());
const stepOn = (page, ticks) => page.evaluate((t) => window.showcase.step(t), ticks);
/** The line and the list of keys as the page has them: text, hidden, and their boxes. */
const read = (page) => page.evaluate(() => {
  const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  const hint = document.getElementById('hint');
  const keys = document.getElementById('keys');
  return { hint: hint ? { text: hint.textContent, hidden: hint.hidden, box: box(hint) } : null, keys: keys ? { hidden: keys.hidden, lines: (keys.textContent ?? '').split('\n').length, box: box(keys) } : null, tick: window.showcase.state().tick, at: window.showcase.state().walker.table.at };
});
const stepUntilAt = (page, place, bound) => page.evaluate(([to, most]) => {
  let s = window.showcase.state();
  while (s.walker.table.at !== to && s.tick < most) { window.showcase.step(1); s = window.showcase.state(); }
  return s;
}, [place, bound]);


{
  const { context, page } = await open({ mode: 'live', tier: 'rough', device: 'desktop' });
  await stepOn(page, 1);
  const read = () => page.evaluate(() => {
    const s = window.showcase.state();
    const info = window.showcase.info();
    return { tick: s.tick, at: s.walker.table.at, head: s.walker.head, messages: (s.slots.hands.messages ?? []).filter((m) => m.showing).map((m) => ({ id: m.id, text: m.text, floats: m.floats, at: m.at, letterHeightM: m.letterHeightM })), words: info.words, sceneWords: info.scene?.words, size: [innerWidth, innerHeight] };
  });
  let out = await read();
  console.log(JSON.stringify(out).slice(0, 2500));
  await stepOn(page, 620);
  out = await read();
  console.log(JSON.stringify(out).slice(0, 3000));
  await context.close();
}
await launched.browser.close();
await server.close();
process.exit(0);
