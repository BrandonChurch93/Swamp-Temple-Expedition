// Scratch, not for the repo: whether the page's list holds the creatures' five parts while the performer's whole
// take is played on a page of the built site. No picture is taken and none is opened: the page is asked by code
// what the list its picture is drawn from holds (window.showcase.testscene.parts(): pieces, models, the ball a
// part fills as drawn now; null where nothing of it is drawn).
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { runnerImport } from 'vite';
import { launchBrowser, openPage } from '/home/user/workspace/ste/tools/lib/browser.mjs';
import { serveDist } from '/home/user/workspace/ste/tools/lib/serve.mjs';
const root = '/home/user/workspace/ste';
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const sh = (c) => execSync(c, { cwd: root }).toString().trim();
const say = (...a) => console.log(...a);
const FIVE = ['alligator.big', 'alligator.second', 'spider.body', 'spider.fangs', 'spider.legs'];
const EVERY = Number(process.env.EVERY ?? 60);
say('WHO creatures_builder');
say('WHEN ' + sh("TZ=America/Boise date '+%-I:%M:%S %p %b %-d'") + ' MT');
say('HEAD ' + sh('git rev-parse HEAD') + ' ; changed paths: ' + (sh('git status --short') || 'none').split('\n').join(' | '));
say('COMMAND node out/work/creatures/drawn/take-parts.mjs ; DIST', process.env.DIST, '; asked every', EVERY, 'ticks');
const { readWalkSources } = await imp('src/walk/sources-node.ts');
const { makeWorld } = await imp('src/walk/state.ts');
const { gatherSystems } = await imp('src/walk/systems.ts');
const { buildOf } = await imp('src/perform/numbers.ts');
const { perform } = await imp('src/perform/take.ts');
const sources = readWalkSources(root);
const world = makeWorld(sources, gatherSystems());
const p = perform(world, buildOf(world).wholeTake, sources.config.seed, () => {});
// The inputs of every tick as they reached the state, each at its tick: input i makes tick i + 1 of tick i.
const take = { preset: p.list.preset, seed: p.list.seed, inputs: p.played.inputs.map((input, tick) => ({ tick, ...input })) };
say('THE TAKE: keys', Object.keys(take).join(','), '; preset', take.preset, '; seed', take.seed, '; inputs', take.inputs.length, '; ticks', p.played.ticks, '; ends in', p.played.state.walker.table.at);
const served = await serveDist({ dir: process.env.DIST });
const launched = await launchBrowser();
let rc = 1;
try {
  const { context, page } = await openPage(launched.browser, { width: 64, height: 36 });
  context.setDefaultTimeout(600000);
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error') said.push(`error: ${m.text()}`.slice(0, 300)); });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`.slice(0, 300)));
  const query = new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', preset: take.preset });
  await page.goto(`${served.url}?${query.toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 600000 });
  await page.evaluate(async () => { await window.showcase.ready; });
  say('PAGE address', `${served.url}?${query.toString()}`);
  const info = await page.evaluate(() => { const i = window.showcase.info(); return { mode: i.mode, commit: i.hashes.commit, dirty: i.hashes.commitDirty, seed: i.seed, drawings: i.world.drawings, device: i.world.device }; });
  say('INFO', JSON.stringify(info));
  const tally = Object.fromEntries(FIVE.map((part) => [part, { asked: 0, inTheList: 0, withABall: 0, pieces: 0, models: 0, flaggedModels: 0, firstTick: null, lastTick: null, byState: {} }]));
  let at = 0, last = '';
  const ask = (upTo, list) => page.evaluate(([to, inputs, five]) => {
    if (inputs.length > 0) window.showcase.inputs(inputs);
    const now = window.showcase.state().tick;
    if (now < to) window.showcase.step(to - now);
    const s = window.showcase.state();
    const parts = window.showcase.testscene.parts().filter((x) => five.includes(x.part)).map((x) => ({ part: x.part, pieces: x.pieces, models: x.models, flaggedModels: x.flaggedModels, ball: x.ball ? +x.ball.radiusM.toFixed(3) : null }));
    return { tick: s.tick, at: s.walker.table.at, fault: s.fault ?? null, parts };
  }, [upTo, list, FIVE]);
  let got = null;
  for (let to = 0; to <= p.played.ticks; to = Math.min(p.played.ticks, to + EVERY)) {
    const list = [];
    while (at < take.inputs.length && take.inputs[at].tick < to) { list.push(take.inputs[at]); at += 1; }
    got = await ask(to, list);
    if (got.fault) { say('FAULT', JSON.stringify(got)); break; }
    for (const part of FIVE) {
      const t = tally[part]; const have = got.parts.find((x) => x.part === part);
      t.asked += 1;
      const st = t.byState[got.at] ?? (t.byState[got.at] = { asked: 0, inTheList: 0, withABall: 0 });
      st.asked += 1;
      if (have) { t.inTheList += 1; st.inTheList += 1; t.pieces = Math.max(t.pieces, have.pieces); t.models = Math.max(t.models, have.models); t.flaggedModels = Math.max(t.flaggedModels, have.flaggedModels); if (have.ball !== null) { t.withABall += 1; st.withABall += 1; if (t.firstTick === null) t.firstTick = got.tick; t.lastTick = got.tick; } }
    }
    const now = `${got.at} | ${got.parts.map((x) => `${x.part}${x.ball === null ? ' (no ball)' : ''}`).join(', ')}`;
    if (now !== last) { say('  ', got.tick, now); last = now; }
    if (to === p.played.ticks) break;
  }
  say('END', JSON.stringify({ tick: got.tick, at: got.at, fault: got.fault }), 'THE TAKE ENDS', p.played.ticks, p.played.state.walker.table.at);
  for (const part of FIVE) { const { byState, ...t } = tally[part]; say('PART', part, JSON.stringify(t)); say('   BY STATE (asked/in the list/with a ball), states where it had a ball:', JSON.stringify(Object.fromEntries(Object.entries(byState).filter(([, v]) => v.withABall > 0).map(([k, v]) => [k, `${v.asked}/${v.inTheList}/${v.withABall}`])))); }
  say('PAGE SAID', JSON.stringify(said.slice(0, 8)));
  rc = got.fault === null && got.tick === p.played.ticks && got.at === p.played.state.walker.table.at ? 0 : 1;
  await context.close();
} catch (e) { say('FAILED', String(e?.stack ?? e).slice(0, 1500)); } finally { await launched.browser.close(); await served.close?.(); }
say('RC', rc);
