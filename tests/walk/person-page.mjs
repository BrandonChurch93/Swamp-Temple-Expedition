// A person at the desktop on a page of the built site (src/walk/person.ts, src/walk/play-node.ts personCallsOf): the follower's
// keys, mouse, wheel and buttons of every tick are sent to the page as the browser's own key and mouse events;
// the page's own desktop device (src/capture/desktop.ts) makes the inputs of them; the page is the built site
// (dist/) in capture mode, whose clock this steps a tick at a time (window.showcase.step); and after every tick
// the page's state is read by code (window.showcase.state) and held against the state the same keys and mouse
// brought the walker to by node. It ends 0 when the page's walker stood where node's stood at every tick read and
// ended in the take's last state.
// By keys (person.run.pointer, src/walk/person.ts PersonWay): the window is the page he keeps his pointer on, the pointer
// is laid in its middle and goes nowhere but where his moves carry it; a move that would leave the window is a
// fault and ends the run: nothing goes round the edge.
// It lies here and not in src/walk, whose files load with no drawing and read no page (src/walk/ids.test.ts):
// this one drives a browser. npm run walk -- --person --page (src/walk/run-walk.mjs) runs it.
// No picture is taken and none is opened; nothing is drawn to a file. It is a proof of the stepped clock: the
// live clock is not proved here.
import { execSync } from 'node:child_process';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';

// Seconds for a line of the log alone, by the harness's own counter (process.hrtime), in thousandths of a second: nothing
// of it reaches the state, a decision or a pixel (tests/core/no-wall-clock.test.ts).
const stamp = () => Number(process.hrtime.bigint() / 1000000n);

/** The window: the page's picture fills it, so that the mouse is over the picture wherever it is in the window. */
export const ROUND_PAGE_SIZE = Object.freeze({ width: 800, height: 450 });
export const PAGE_SIZE = ROUND_PAGE_SIZE;
/** The mouse person's window holds his pointer's whole way and this much more on every side, in the page's pixels. */
const WAY_MARGIN_PX = 200;
const BUTTON_NAME = { 0: 'left', 1: 'middle', 2: 'right' };
/** How far the page's walker may stand from node's, in metres and in degrees: the same sums on the same numbers. */
const SAME = 1e-6;

/**
 * Drives the page. `person` is personCallsOf's; `say` takes each line of the log; `upTo` ends the run early (a
 * part of the take, for a trial); `readEvery` reads the state every so many ticks (and at the last).
 */
export async function drivePage({ root, person, say, upTo = person.ticks.length, readEvery = 1 }) {
  const t0 = stamp();
  const served = await serveDist();
  const launched = await launchBrowser();
  const byKeys = person.run.pointer ?? null;
  // The mouse person (not by keys): his pointer's whole way over these ticks is summed first and the window is
  // made so many times ROUND_PAGE_SIZE that it holds the way: nothing goes round the edge (the lead's word, ASK 14:
  // "the harness page only, no expectation or product page changes"). The device's scale
  // falls as the window grows, so the browser draws ROUND_PAGE_SIZE of its own pixels as before.
  const way = { least: [0, 0], most: [0, 0] };
  if (!byKeys) {
    let [x, y] = [0, 0];
    for (let k = 0; k < upTo; k += 1) {
      for (const c of person.ticks[k].calls) {
        if (!('move' in c)) continue;
        [x, y] = [x + c.move[0], y + c.move[1]];
        way.least = [Math.min(way.least[0], x), Math.min(way.least[1], y)];
        way.most = [Math.max(way.most[0], x), Math.max(way.most[1], y)];
      }
    }
  }
  const span = [way.most[0] - way.least[0], way.most[1] - way.least[1]];
  const times = Math.max(1, Math.ceil((span[0] + 2 * WAY_MARGIN_PX) / ROUND_PAGE_SIZE.width), Math.ceil((span[1] + 2 * WAY_MARGIN_PX) / ROUND_PAGE_SIZE.height));
  const PAGE_SIZE = byKeys ? { width: byKeys.page[0], height: byKeys.page[1] } : { width: ROUND_PAGE_SIZE.width * times, height: ROUND_PAGE_SIZE.height * times };
  say(`BROWSER ${launched.kind} build ${launched.build}, version ${launched.browser.version()}; window ${PAGE_SIZE.width} by ${PAGE_SIZE.height}${byKeys ? '; by keys: the pointer stays in the window, nothing goes round its edge' : `; the mouse person: ${times} times ${ROUND_PAGE_SIZE.width} by ${ROUND_PAGE_SIZE.height} at a device scale of 1/${times}; his pointer's whole way is ${span[0]} across and ${span[1]} down`}`);
  say(`HEAD ${execSync('git rev-parse HEAD', { cwd: root }).toString().trim()}`);
  const found = { ticks: 0, read: 0, differs: null, endedIn: null, wraps: 0, events: 0, pageErrors: [], pointer: byKeys ? { least: [PAGE_SIZE.width / 2, PAGE_SIZE.height / 2], most: [PAGE_SIZE.width / 2, PAGE_SIZE.height / 2], left: null } : null };
  try {
    // The wide window is opened as tools/lib/browser.mjs opens a page, but for the device's scale.
    const wideContext = byKeys ? null : await launched.browser.newContext({ viewport: PAGE_SIZE, deviceScaleFactor: 1 / times, colorScheme: 'dark', reducedMotion: 'no-preference' });
    const { context, page } = wideContext ? { context: wideContext, page: await wideContext.newPage() } : await openPage(launched.browser, PAGE_SIZE);
    context.setDefaultTimeout(600000);
    page.on('pageerror', (e) => found.pageErrors.push(String(e.message).slice(0, 300)));
    const address = `${served.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world', device: 'desktop', preset: person.preset })}`;
    await page.goto(address, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 600000 });
    await page.evaluate(async () => { await window.showcase.ready; });
    const info = await page.evaluate(() => { const i = window.showcase.info(); return { mode: i.mode, tier: i.tier, device: i.world?.device?.name, preset: i.preset, seed: i.seed, tickHz: i.tickHz }; });
    const box = await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    say(`PAGE ${address}; ready after ${((stamp() - t0) / 1000).toFixed(1)} s; ${JSON.stringify(info)}; the picture's box ${JSON.stringify(box)}`);
    if (info.mode !== 'capture' || info.device !== 'desktop') throw new Error(`the page is in mode ${info.mode} with the device ${info.device}: capture and desktop are asked for`);
    if (info.seed !== person.seed) throw new Error(`the page's seed is ${info.seed}, the take's ${person.seed}`);
    if (box[0] > 0 || box[1] > 0 || box[2] < PAGE_SIZE.width || box[3] < PAGE_SIZE.height) throw new Error(`the picture does not fill the window: ${JSON.stringify(box)}`);

    // The mouse. Its first event lays it in the middle: the page counts no movement for a first event. A move
    // that would carry it out of the window goes round: out by the side it would leave (outside the window the
    // page hears nothing), then in on the far side, so that the one event the page hears carries exactly the
    // pixels he moved. A person's mouse, held by the page, has no edge. The mouse person's window holds his whole
    // way (above), laid about its middle, so that nothing of his goes round: the count below stays 0.
    const [W, H] = [PAGE_SIZE.width, PAGE_SIZE.height];
    let [mx, my] = [Math.round((W - way.least[0] - way.most[0]) / 2), Math.round((H - way.least[1] - way.most[1]) / 2)];
    await page.mouse.move(mx, my);
    const move = async (dx, dy) => {
      let [nx, ny] = [mx + dx, my + dy];
      if (found.pointer) {
        if (nx < 0 || nx > W - 1 || ny < 0 || ny > H - 1) {
          found.pointer.left = { from: [mx, my], by: [dx, dy] };
          throw new Error(`by keys: a move of ${dx}, ${dy} from ${mx}, ${my} would carry the pointer out of the window of ${W} by ${H}`);
        }
        found.pointer.least = [Math.min(found.pointer.least[0], nx), Math.min(found.pointer.least[1], ny)];
        found.pointer.most = [Math.max(found.pointer.most[0], nx), Math.max(found.pointer.most[1], ny)];
      } else if (nx < 0 || nx > W - 1 || ny < 0 || ny > H - 1) {
        if (nx > W - 1) nx = dx - 1;
        else if (nx < 0) nx = W + dx;
        if (ny > H - 1) ny = dy - 1;
        else if (ny < 0) ny = H + dy;
        await page.mouse.move(nx - dx, ny - dy);
        found.wraps += 1;
      }
      [mx, my] = [nx, ny];
      await page.mouse.move(mx, my);
    };
    const stepAndRead = () => page.evaluate(() => { window.showcase.step(1); const s = window.showcase.state(); return [s.tick, s.walker.table.at, s.walker.feet[0], s.walker.feet[1], s.walker.feet[2], s.walker.rig.yawDeg]; });
    const stepOnly = () => page.evaluate(() => { window.showcase.step(1); });
    const turn = (d) => ((((d % 360) + 540) % 360) - 180);
    let was = null;
    const t1 = stamp();
    for (let k = 0; k < upTo; k += 1) {
      const tick = person.ticks[k];
      for (const c of tick.calls) {
        found.events += 1;
        if ('key' in c) await (c.down ? page.keyboard.down(c.key) : page.keyboard.up(c.key));
        else if ('move' in c) await move(c.move[0], c.move[1]);
        else if ('wheel' in c) await page.mouse.wheel(0, c.wheel * 100);
        else { await page.mouse.down({ button: BUTTON_NAME[c.press] }); await page.mouse.up({ button: BUTTON_NAME[c.press] }); }
      }
      found.ticks = k + 1;
      if ((k + 1) % readEvery !== 0 && k + 1 !== upTo) { await stepOnly(); continue; }
      const [n, at, x, y, z, yaw] = await stepAndRead();
      found.read += 1;
      found.endedIn = at;
      if (at !== was) say(`   tick ${n}: the page's walker in ${at}; node's in ${tick.at}`);
      was = at;
      const off = Math.max(Math.abs(x - tick.feet[0]), Math.abs(y - tick.feet[1]), Math.abs(z - tick.feet[2]));
      if (n !== k + 1 || at !== tick.at || off > SAME || Math.abs(turn(yaw - tick.yawDeg)) > SAME) {
        found.differs = { tick: k + 1, pageTick: n, page: { at, feet: [x, y, z], yawDeg: yaw }, node: { at: tick.at, feet: tick.feet, yawDeg: tick.yawDeg }, calls: tick.calls };
        break;
      }
      if ((k + 1) % 6000 === 0) say(`   tick ${k + 1}: ${((stamp() - t1) / 1000).toFixed(0)} s, ${found.events} events, ${found.wraps} times round the window's edge`);
    }
    const seconds = (stamp() - t1) / 1000;
    say(`RAN ${found.ticks} ticks in ${seconds.toFixed(1)} s (${(found.ticks / seconds).toFixed(0)} a second); ${found.events} events; the state read ${found.read} times; the mouse went round the window's edge ${found.wraps} times; page errors ${found.pageErrors.length}`);
    for (const e of found.pageErrors.slice(0, 5)) say(`   page error: ${e}`);
    if (found.pointer) say(`POINTER in the window of ${W} by ${H}: from ${found.pointer.least[0]} to ${found.pointer.most[0]} across, from ${found.pointer.least[1]} to ${found.pointer.most[1]} down; it never left the window.`);
    await context.close();
  } finally {
    await launched.browser.close();
    await served.close();
  }
  return found;
}
