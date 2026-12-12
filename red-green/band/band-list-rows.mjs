// Where each line of the keys' list lies in a window, by code: the rows of the window each line covers.
// Use, inside a tree: node ../scratch/band-list-rows.mjs <dist dir> <width> <height>
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const lib = (name) => import(pathToFileURL(resolve(process.cwd(), 'tools', 'lib', name)).href);
const { launchBrowser, openPage } = await lib('browser.mjs');
const { serveDist } = await lib('serve.mjs');
const [dir, w, h] = process.argv.slice(2);
const server = await serveDist({ dir: resolve(dir) });
const { browser } = await launchBrowser();
const { context, page } = await openPage(browser, { width: Number(w), height: Number(h) });
await context.addInitScript(() => { window.fetch = () => new Promise(() => undefined); window.requestAnimationFrame = () => 0; });
await page.goto(server.url, { waitUntil: 'load' });
await page.waitForFunction(() => { const l = document.getElementById('keys'); return Boolean(l && !l.hidden && l.textContent); }, null, { polling: 100, timeout: 60000 });
const got = await page.evaluate(() => {
  const list = document.getElementById('keys');
  const node = list.firstChild;
  const text = node.textContent;
  const box = list.getBoundingClientRect();
  const lines = [];
  let at = 0;
  for (const line of text.split('\n')) {
    const range = document.createRange();
    range.setStart(node, at); range.setEnd(node, at + line.length);
    const rects = [...range.getClientRects()];
    lines.push({ words: line.slice(0, 34).trim(), top: Math.min(...rects.map((r) => r.top)), bottom: Math.max(...rects.map((r) => r.bottom)), right: Math.max(...rects.map((r) => r.right)) });
    at += line.length + 1;
  }
  const style = getComputedStyle(list);
  return { window: [innerWidth, innerHeight], box: [box.left, box.top, box.right, box.bottom], lineHeight: style.lineHeight, font: style.fontFamily, lines };
});
console.log(JSON.stringify({ window: got.window, box: got.box, lineHeight: got.lineHeight }));
for (const l of got.lines) console.log(`${String(l.top).padStart(7)} to ${String(l.bottom).padStart(7)}  right ${Math.round(l.right)}  ${l.words}`);
await browser.close(); await server.close();
