// n4134 b: what the page itself says of the floating words at load: showcase.state() and showcase.info(), by code.
// No picture is taken, opened or judged. Scratch, mine.   node n4134-state.mjs <out.json> <w> <h>
import { writeFileSync } from 'node:fs';
import { launchBrowser } from '/home/user/workspace/ste/out/work/perform/wt/tools/lib/browser.mjs';
import { serveDist } from '/home/user/workspace/ste/out/work/perform/wt/tools/lib/serve.mjs';
const OUT = process.argv[2]; const W = Number(process.argv[3]); const H = Number(process.argv[4]);
const T0 = Date.now(); const say = (t) => console.log(`${((Date.now() - T0) / 1000).toFixed(1)} s ${t}`);
const server = await serveDist({ dir: '/home/user/workspace/ste/out/work/perform/wt/dist' });
const { browser } = await launchBrowser();
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
context.setDefaultTimeout(240000);
const page = await context.newPage();
await page.goto(server.url, { waitUntil: 'load' });
await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
say('ready');
const gone = await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 200000 }).then(() => 'gone', () => 'STILL SHOWN after 200 s');
say(`loading line ${gone}`);
const got = await page.evaluate(async () => {
  const s = window.showcase; const out = { keys: Object.keys(s) };
  try { out.info = await s.info(); } catch (e) { out.infoFault = String(e.message); }
  try { out.state = s.state(); } catch (e) { out.stateFault = String(e.message); }
  return JSON.parse(JSON.stringify(out, (k, v) => (Array.isArray(v) && v.length > 60 ? `[${v.length} items]` : v)));
});
writeFileSync(OUT, JSON.stringify({ size: [W, H], loadingLine: gone, ...got }, null, 1));
say('written');
await context.close(); await browser.close(); await server.close();
