// A scratch of tools_builder (the deputy's note n3812, point 4), not in the repo: the page's line of the next owed
// act, read on a page of the built site (dist/) by code. No picture is taken or opened: the element's text, its
// `hidden` and its box are read from the page, and the state from window.showcase.state(). The page is opened in
// mode live with the desktop as its device; its clock is stepped a tick at a time (showcase.step), so no wall
// time is waited on. The walk to the dock and the taking of the machete are those of tests/hands/page.test.mjs
// (its second test), by the keys and the mouse alone.
// Run from the tree's root: node ../play/tell-page.mjs
// (This copy, for the deputy's note n3837: the tell of the logs that hang still, in the log run, by W alone.)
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


const { readWalkSources } = await load('src/walk/sources-node.ts');
const { logRunOf } = await load('src/walk/logline.ts');
const src = readWalkSources(root);
const run = logRunOf(src);
const mercy = config.units.logrun.build.mercySetBacks;
const WORDS = hints.tells.find((t) => t.tell === 'logs hang still').words;
say('the log run', { preset: run.preset, putBackTo: run.row.to, beside: run.beside, past: run.past, mercySetBacks: mercy, words: WORDS });
const backs = (s) => s.slots?.logrun?.backs ?? 0;
/** Steps a tick at a time, W held by the caller, until the count of the set-backs or the table's state is the one asked, or the bound. */
const stepUntil = (page, want, bound) => page.evaluate(([w, most]) => {
  const seen = [];
  let s = window.showcase.state();
  const hint = () => { const e = document.getElementById('hint'); return { text: e.textContent, hidden: e.hidden }; };
  const is = () => (w.backs !== undefined ? (s.slots?.logrun?.backs ?? 0) >= w.backs : s.walker.table.at === w.at);
  while (!is() && s.tick < most) { window.showcase.step(1); s = window.showcase.state(); const h = hint(); if (!h.hidden) seen.push([s.tick, h.text]); }
  return { tick: s.tick, at: s.walker.table.at, backs: s.slots?.logrun?.backs ?? 0, z: s.walker.feet[2], hint: hint(), shownOnTheWay: seen.length, firstShown: seen[0] ?? null };
}, [want, bound]);
const LONG = hz * 120;

// ---- 1. mode live, the desktop: W alone from the sill of the log run.
{
  const { context, page } = await open({ mode: 'live', tier: 'rough', device: 'desktop', preset: run.preset });
  const info = await page.evaluate(() => window.showcase.info());
  let s = await stateOf(page);
  say('page 1', `mode ${info.mode}, device ${info.world?.device?.name}, preset ${info.preset ?? s.preset}, at ${s.walker.table.at}, tick ${s.tick}`);
  let r = await read(page);
  hold(`at the preset ${run.preset}: he stands in ${run.row.to}, no set-back counted, the line hidden and empty, the keys shown`, s.walker.table.at === run.row.to && backs(s) === 0 && r.hint.hidden === true && r.hint.text === '' && r.keys.hidden === false, { at: s.walker.table.at, backs: backs(s), hint: r.hint });
  await page.keyboard.down('KeyW');
  let w = await stepUntil(page, { backs: 1 }, s.tick + LONG);
  say('W held, to the first set-back', w);
  hold('W held: the logs set him back once; the tell does not show at that tick', w.backs === 1 && w.hint.hidden === true && w.hint.text === '', w);
  const first = w.tick;
  w = await stepUntil(page, { backs: mercy }, w.tick + LONG);
  say(`W held on, to set-back ${mercy}`, w);
  hold(`W held on: at the tick of set-back ${mercy} (tick ${w.tick}) the line reads "${WORDS}", in ${run.row.to}`, w.backs === mercy && w.at === run.row.to && w.hint.hidden === false && w.hint.text === WORDS, w);
  hold(`between the first set-back and set-back ${mercy} the line showed nothing but, at the last tick, the tell`, w.shownOnTheWay === 1 && w.firstShown?.[0] === w.tick && w.firstShown?.[1] === WORDS, { shownOnTheWay: w.shownOnTheWay, firstShown: w.firstShown, ticksBetween: w.tick - first });
  await page.keyboard.up('KeyW');
  r = await read(page);
  const apartBoxes = r.hint.box[3] <= r.keys.box[1] || r.hint.box[1] >= r.keys.box[3] || r.hint.box[2] <= r.keys.box[0] || r.hint.box[0] >= r.keys.box[2];
  hold('the line\'s box and the list of keys\' box do not meet, and the line lies within the page', apartBoxes && r.hint.box[0] >= 0 && r.hint.box[1] >= 0 && r.hint.box[2] <= size.width && r.hint.box[3] <= size.height, { hint: r.hint.box, keys: r.keys.box });
  // H hides it with the keys, and shows it again.
  await page.keyboard.press('KeyH');
  await stepOn(page, 1);
  r = await read(page);
  hold('H: the list of keys is hidden, and the line with it', r.keys.hidden === true && r.hint.hidden === true && r.hint.text === '', r);
  await page.keyboard.press('KeyH');
  await stepOn(page, 1);
  r = await read(page);
  hold(`H again: both show, and the line reads "${WORDS}"`, r.keys.hidden === false && r.hint.hidden === false && r.hint.text === WORDS, r);
  // He stands: it stays. Then W alone takes him through the logs that hang still, and it is gone past them.
  await stepOn(page, hz * 3);
  r = await read(page);
  hold('he stands three seconds: the line still reads the tell', r.hint.hidden === false && r.hint.text === WORDS, r.hint);
  s = await stateOf(page);
  await page.keyboard.down('KeyW');
  w = await stepUntil(page, { at: run.past }, s.tick + LONG);
  await page.keyboard.up('KeyW');
  say('W held, through the logs', w);
  hold(`W alone takes him through: the table has him in ${run.past} with no set-back more, and the line is hidden and empty there`, w.at === run.past && w.backs === mercy && w.hint.hidden === true && w.hint.text === '', w);
  await context.close();
}

// ---- 2. mode capture with the same device and the same walk: the line never shows.
{
  const { context, page } = await open({ mode: 'capture', tier: 'rough', scene: 'world', device: 'desktop', preset: run.preset });
  const info = await page.evaluate(() => window.showcase.info());
  let s = await stateOf(page);
  say('page 2', `mode ${info.mode}, device ${info.world?.device?.name}, at ${s.walker.table.at}`);
  await page.keyboard.down('KeyW');
  const w = await stepUntil(page, { backs: mercy }, s.tick + LONG);
  await page.keyboard.up('KeyW');
  await stepOn(page, 5);
  const r = await read(page);
  say('capture, after the set-backs', { w, r });
  hold(`mode capture: after set-back ${mercy} in ${run.row.to} the line is hidden and empty, and it never showed on the way (the list of keys is hidden)`, w.backs === mercy && w.at === run.row.to && w.shownOnTheWay === 0 && r.hint !== null && r.hint.hidden === true && r.hint.text === '' && r.keys.hidden === true, { w, hint: r.hint, keys: r.keys.hidden });
  await context.close();
}

hold('the pages threw no error', said.length === 0, said.slice(0, 3));
await launched.browser.close();
await server.close();
console.log(faults.length === 0 ? 'ALL HOLD' : `${faults.length} FAIL`);
process.exit(faults.length === 0 ? 0 : 1);
