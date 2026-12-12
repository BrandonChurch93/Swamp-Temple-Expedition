// Which drawing the browser uses with the flags handed in: the renderer's own name, by code.
// Use, inside a tree: node ../scratch/gl-which.mjs <shell|full> [flag ...]
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const lib = (name) => import(pathToFileURL(resolve(process.cwd(), 'tools', 'lib', name)).href);
const { launchBrowser, openPage } = await lib('browser.mjs');
const [kind, ...args] = process.argv.slice(2);
const { browser } = await launchBrowser({ kind, args });
const { page } = await openPage(browser, { width: 320, height: 200 });
const got = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return { webgl2: false };
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return { webgl2: true, vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : null, renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null, version: gl.getParameter(gl.VERSION), floatTargets: Boolean(gl.getExtension('EXT_color_buffer_float')), maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
});
console.log(kind, args.join(' '), JSON.stringify(got));
await browser.close();
