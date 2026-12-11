// The shape of the page's state, read by code: what the page says of the hands and the things, so that the harness can take the machete and the lantern by real mouse and keys. No picture is taken or opened.
import { launchBrowser, openPage } from '/home/user/workspace/Swamp-Temple-Expedition/tools/lib/browser.mjs';
import { serveDist } from '/home/user/workspace/Swamp-Temple-Expedition/tools/lib/serve.mjs';
const served = await serveDist();
const launched = await launchBrowser({ kind: 'shell' });
const { page } = await openPage(launched.browser, { width: 160, height: 90 });
page.on('pageerror', (e) => console.log(`PAGE ERROR: ${e.message}`));
await page.goto(served.url, { waitUntil: 'load', timeout: 180000 });
await page.waitForFunction(() => !!window.showcase, null, { timeout: 150000 });
await page.evaluate(() => window.showcase.ready);
const out = await page.evaluate(() => {
  const s = window.showcase.state();
  const short = (v, d) => { if (v === null || typeof v !== 'object') return typeof v === 'number' ? Number(v.toFixed(4)) : v; if (d <= 0) return Array.isArray(v) ? `[${v.length}]` : `{${Object.keys(v).slice(0, 12).join(',')}}`; if (Array.isArray(v)) return v.slice(0, 6).map((x) => short(x, d - 1)); return Object.fromEntries(Object.entries(v).slice(0, 40).map(([k, x]) => [k, short(x, d - 1)])); };
  return { keys: Object.keys(s), walker: short(s.walker, 3), hands: short(s.slots?.hands, 4), slots: Object.keys(s.slots ?? {}), info: short(window.showcase.info?.(), 2), api: Object.keys(window.showcase) };
});
console.log(JSON.stringify(out, null, 1));
await launched.browser.close(); await served.close();
