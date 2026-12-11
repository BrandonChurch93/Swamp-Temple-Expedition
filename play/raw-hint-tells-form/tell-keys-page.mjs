// A scratch of tools_builder (the deputy's note n3812, point 4), not in the repo: the page's line of the next owed
// act, read on a page of the built site (dist/) by code. No picture is taken or opened: the element's text, its
// `hidden` and its box are read from the page, and the state from window.showcase.state(). The page is opened in
// mode live with the desktop as its device; its clock is stepped a tick at a time (showcase.step), so no wall
// time is waited on. The walk to the dock and the taking of the machete are those of tests/hands/page.test.mjs
// (its second test), by the keys and the mouse alone.
// Run from the tree's root: node ../play/tell-keys-page.mjs
// (This copy, for the deputy's note n3842: the tell of the keys that turn the view, at the start.)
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


const WORDS = hints.tells.find((t) => t.tell === 'keys that turn the view').words;
const FIRST = hints.tells.find((t) => t.tell === 'keys that turn the view').states[0];
say('the tell', { words: WORDS, state: FIRST });

// ---- 1. mode live, the desktop, from the start.
{
  const { context, page } = await open({ mode: 'live', tier: 'rough', device: 'desktop' });
  const info = await page.evaluate(() => window.showcase.info());
  let s = await stateOf(page);
  say('page 1', `mode ${info.mode}, device ${info.world?.device?.name}, at ${s.walker.table.at}, tick ${s.tick}`);
  await stepOn(page, 1);
  let r = await read(page);
  say('at the start', r);
  hold(`at the start, in ${FIRST}, one tick made: the keys show and the line reads "${WORDS}"`, r.at === FIRST && r.keys.hidden === false && r.hint.hidden === false && r.hint.text === WORDS, r);
  const lookOf = () => page.evaluate(() => { const c = getComputedStyle(document.getElementById('hint')); return [c.font, c.color, c.backgroundColor, c.padding, c.top, c.position, c.whiteSpace].join(' | '); });
  const lookAtTell = await lookOf();
  const apartBoxes = r.hint.box[3] <= r.keys.box[1] || r.hint.box[1] >= r.keys.box[3] || r.hint.box[2] <= r.keys.box[0] || r.hint.box[0] >= r.keys.box[2];
  hold('the line\'s box and the list of keys\' box do not meet, and the line lies within the page', apartBoxes && r.hint.box[0] >= 0 && r.hint.box[1] >= 0 && r.hint.box[2] <= size.width && r.hint.box[3] <= size.height, { hint: r.hint.box, keys: r.keys.box });
  await page.keyboard.press('KeyH');
  await stepOn(page, 1);
  r = await read(page);
  hold('H: the list of keys is hidden, and the line with it', r.keys.hidden === true && r.hint.hidden === true && r.hint.text === '', r);
  await page.keyboard.press('KeyH');
  await stepOn(page, 1);
  r = await read(page);
  hold('H again: both show, and the line reads the tell', r.keys.hidden === false && r.hint.hidden === false && r.hint.text === WORDS, r);
  // The boat glides in: the tell stands all the while.
  s = await stateOf(page);
  if (glideTicks(config) > s.tick) await stepOn(page, glideTicks(config) - s.tick);
  r = await read(page);
  hold(`the boat has glided in (tick ${r.tick}), he is still in ${FIRST}: the line still reads the tell`, r.at === FIRST && r.hint.hidden === false && r.hint.text === WORDS, r);
  // W walks him off the boat: gone at the tick the table has him at the dock.
  s = await stateOf(page);
  await page.keyboard.down('KeyW');
  s = await stepUntilAt(page, 'landing.dock', s.tick + glideTicks(config) + hz * config.messages.returnSeconds);
  await page.keyboard.up('KeyW');
  r = await read(page);
  hold('W walks him off the boat: in landing.dock the line is hidden and empty', s.walker.table.at === 'landing.dock' && r.hint.hidden === true && r.hint.text === '', r);
  const off = r.tick;
  await stepOn(page, N * hz - 1);
  r = await read(page);
  hold(`one tick before ${N} s since the step off: still nothing`, r.hint.hidden === true && r.hint.text === '', r.hint);
  await stepOn(page, 1);
  r = await read(page);
  hold(`at ${N} s since the step off (tick ${r.tick}, off at ${off}): the line reads "Take the machete.", as before`, r.hint.hidden === false && r.hint.text === 'Take the machete.', r.hint);
  const lookAtRow = await lookOf();
  hold('the look of the line, read by code (font, colours, padding, place), is the same at the tell as at a row\'s sentence', lookAtTell === lookAtRow && lookAtTell.length > 20, { tell: lookAtTell, row: lookAtRow });
  await context.close();
}

// ---- 2. mode capture with the same device: the line never shows.
{
  const { context, page } = await open({ mode: 'capture', tier: 'rough', scene: 'world', device: 'desktop' });
  const info = await page.evaluate(() => window.showcase.info());
  say('page 2', `mode ${info.mode}, device ${info.world?.device?.name}`);
  await stepOn(page, 5);
  const r = await read(page);
  hold(`mode capture: at the start, in ${FIRST}, the line is hidden and empty (and the list of keys is hidden)`, r.at === FIRST && r.hint !== null && r.hint.hidden === true && r.hint.text === '' && r.keys.hidden === true, r);
  await context.close();
}

// ---- 3. mode live, the device a headset: no line at all, at the start and after the rows' seconds.
{
  const { context, page } = await open({ mode: 'live', tier: 'rough', device: 'headset' });
  const info = await page.evaluate(() => window.showcase.info());
  say('page 3', `mode ${info.mode}, device ${info.world?.device?.name}`);
  await stepOn(page, 1);
  let r = await read(page);
  hold(`mode live, device headset: at the start, in ${FIRST}, the line is hidden and empty`, info.world?.device?.name === 'headset' && r.at === FIRST && r.hint !== null && r.hint.hidden === true && r.hint.text === '', r);
  await stepOn(page, N * hz + 5);
  r = await read(page);
  hold(`and still so ${N} s on (tick ${r.tick})`, r.hint.hidden === true && r.hint.text === '', r);
  await context.close();
}

hold('the pages threw no error', said.length === 0, said.slice(0, 3));
await launched.browser.close();
await server.close();
console.log(faults.length === 0 ? 'ALL HOLD' : `${faults.length} FAIL`);
process.exit(faults.length === 0 ? 0 : 1);
