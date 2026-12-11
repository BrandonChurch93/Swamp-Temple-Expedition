// What the page asks of the graphics side in a frame, counted by code: calls and numbers handed over. Nothing is looked at.
// node out/work/page/count.mjs <site folder> <out json> <seconds> <preset,preset>
import fs from 'node:fs';
import { launchBrowser, openPage } from '../../../tools/lib/browser.mjs';
import { serveDist } from '../../../tools/lib/serve.mjs';
const [dir, outFile, secs = '15', presets = 'escape.start,landing,heart'] = process.argv.slice(2);
const site = await serveDist({ dir });
const { browser } = await launchBrowser({ kind: 'shell' });
const view = { width: Number(process.env.VW ?? 160), height: Number(process.env.VH ?? 90) };
const out = { view, seconds: Number(secs), cells: [] };
try {
  for (const preset of presets.split(',')) {
    const { context, page } = await openPage(browser, view);
    await page.addInitScript(() => {
      const n = (window.__n = { calls: {}, numbers: {}, sizes: {} });
      const P = WebGL2RenderingContext.prototype;
      for (const name of ['uniformMatrix4fv', 'uniformMatrix3fv', 'uniform1fv', 'uniform2fv', 'uniform3fv', 'uniform4fv', 'uniform1f', 'uniform1i', 'uniform1iv', 'drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'useProgram', 'bindFramebuffer', 'clear', 'linkProgram', 'compileShader', 'createProgram', 'deleteProgram', 'getUniformLocation', 'getActiveUniform', 'getProgramParameter', 'getShaderParameter', 'getError', 'readPixels', 'getParameter', 'finish', 'flush', 'clientWaitSync', 'fenceSync', 'texImage2D', 'texSubImage2D', 'texStorage2D', 'bufferData', 'bufferSubData', 'createTexture', 'deleteTexture', 'createFramebuffer', 'renderbufferStorage', 'renderbufferStorageMultisample', 'blitFramebuffer', 'generateMipmap', 'getExtension', 'checkFramebufferStatus', 'getBufferSubData', 'copyTexSubImage2D', 'copyTexImage2D']) {
        const real = P[name];
        P[name] = function (...a) {
          n.calls[name] = (n.calls[name] ?? 0) + 1;
          const v = name.startsWith('uniformMatrix') ? a[2] : name.endsWith('v') ? a[1] : null;
          if (v && v.length !== undefined) { n.numbers[name] = (n.numbers[name] ?? 0) + v.length; const k = `${name}:${v.length}`; n.sizes[k] = (n.sizes[k] ?? 0) + 1; }
          return real.apply(this, a);
        };
      }
    });
    await page.goto(`${site.url}?mode=live&tier=rough&preset=${encodeURIComponent(preset)}&device=desktop`, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
    await page.evaluate(() => window.showcase.ready.then(() => true));
    const read = () => page.evaluate(() => ({ frames: window.showcase.info().shown.frames, n: JSON.parse(JSON.stringify(window.__n)) }));
    const a = await read();
    await new Promise((r) => setTimeout(r, Number(secs) * 1000));
    const b = await read();
    const frames = b.frames - a.frames;
    const per = (kind) => Object.fromEntries(Object.keys(b.n[kind]).map((k) => [k, Math.round(((b.n[kind][k] ?? 0) - (a.n[kind][k] ?? 0)) / Math.max(1, frames))]).filter(([, v]) => v > 0));
    const sizes = Object.entries(per('sizes')).sort((x, y) => y[1] * Number(y[0].split(':')[1]) - x[1] * Number(x[0].split(':')[1])).slice(0, 12);
    const cell = { preset, frames, callsAFrame: per('calls'), numbersAFrame: per('numbers'), largestAFrame: Object.fromEntries(sizes) };
    out.cells.push(cell);
    console.log(`COUNT preset=${preset} frames=${frames} CALLS ${JSON.stringify(cell.callsAFrame)} NUMBERS ${JSON.stringify(cell.numbersAFrame)} LARGEST(name:length=times) ${JSON.stringify(cell.largestAFrame)}`);
    fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
    await context.close();
  }
} finally { await browser.close(); await site.close(); }
