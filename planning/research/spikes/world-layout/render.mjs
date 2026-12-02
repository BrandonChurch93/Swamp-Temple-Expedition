// Serves the check page and saves one grey-box view per camera. Throwaway planning code.
//   node render.mjs            render every camera to renders/<key>.png (one page at a time, 1600x900)
//   node render.mjs --serve    just serve the page for a person: http://127.0.0.1:8123/page.html
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const LAYOUT = path.join(HERE, '..', '..', 'planning', 'Swamp Temple Expedition - World Layout.json');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
function serve(port) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      const p = u === '/layout.json' ? LAYOUT : path.normalize(path.join(HERE, u));
      if (!(p === LAYOUT || p.startsWith(HERE)) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(res);
    });
    srv.listen(port, '127.0.0.1', () => resolve({ srv, base: `http://127.0.0.1:${srv.address().port}` }));
  });
}
if (process.argv.includes('--serve')) { const { base } = await serve(8123); console.log(`open ${base}/page.html`); }
else {
  const { srv, base } = await serve(0);
  const doc = JSON.parse(fs.readFileSync(LAYOUT, 'utf8')); const keys = []; for (const a of doc.areas) for (const c of a.cameras) keys.push(c.scene.split(' ')[0]);
  const only = process.argv.slice(2).filter(a => !a.startsWith('--')); const todo = [...(only.length ? only : keys), ...(only.length ? [] : ['over'])];
  fs.mkdirSync(path.join(HERE, 'renders'), { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  page.on('pageerror', e => console.log('[pageerror]', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('[error]', m.text()); });
  await page.goto(`${base}/page.html?bar=0&roof=0`); await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
  for (const k of todo) { await page.evaluate((k) => window.setCamera(k), k); await page.waitForTimeout(300); await page.screenshot({ path: path.join(HERE, 'renders', `${k}.png`) }); console.log('rendered', k); }
  await browser.close(); srv.close();
}
