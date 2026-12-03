// The one place that starts a browser. Every tool that draws (caps, still, budget,
// determinism, the capture of a take) starts it here, so every tool and every
// machine draws through the same browser with the same flags.
//
// The browser is the workspace's own Chromium, the one Playwright installed.
// No machine of this build has a graphics card: WebGL2 is drawn in software
// (SwiftShader), and the flags below ask for that by name so a machine that
// did have a card would still draw the same way.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const CACHE = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), '.cache', 'ms-playwright');

const KINDS = {
  // The headless shell: no window parts at all. The default for drawing.
  shell: { prefix: 'chromium_headless_shell-', rel: ['chrome-headless-shell-linux64', 'chrome-headless-shell'] },
  // The full browser, run with no window. For checks that need the whole browser.
  full: { prefix: 'chromium-', rel: ['chrome-linux64', 'chrome'] },
};

export const DRAW_FLAGS = Object.freeze([
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--force-color-profile=srgb',
  '--force-device-scale-factor=1',
  '--hide-scrollbars',
  '--mute-audio',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows',
]);

/** Finds the workspace's Chromium. Returns { executablePath, build, kind } or throws with the folder it looked in. */
export function findChromium(kind = 'shell') {
  const k = KINDS[kind];
  if (!k) throw new Error(`Unknown browser kind "${kind}". Known: ${Object.keys(KINDS).join(', ')}.`);
  const dirs = fs.existsSync(CACHE) ? fs.readdirSync(CACHE) : [];
  const found = dirs
    .filter((d) => d.startsWith(k.prefix) && /^\d+$/.test(d.slice(k.prefix.length)))
    .map((d) => ({ build: Number(d.slice(k.prefix.length)), executablePath: path.join(CACHE, d, ...k.rel) }))
    .filter((x) => fs.existsSync(x.executablePath))
    .sort((a, b) => b.build - a.build)[0];
  if (!found) throw new Error(`No Chromium (${kind}) under ${CACHE}. This build never downloads a browser: it uses the workspace's own.`);
  return { ...found, kind };
}

/** Starts the browser. `args` are added after DRAW_FLAGS. */
export async function launchBrowser({ kind = 'shell', args = [] } = {}) {
  const found = findChromium(kind);
  const browser = await chromium.launch({ executablePath: found.executablePath, headless: true, args: [...DRAW_FLAGS, ...args] });
  return { browser, ...found };
}

/** Opens a page of an exact size in CSS pixels, one device pixel to one CSS pixel. */
export async function openPage(browser, { width = 1280, height = 720 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const page = await context.newPage();
  return { context, page };
}

/** What the browser's WebGL2 is, read from a page. Null when WebGL2 is not there. */
export async function readWebgl2(page) {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { antialias: false });
    if (!gl) return null;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      userAgent: navigator.userAgent,
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
      version: gl.getParameter(gl.VERSION),
      shadingLanguage: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
      maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      max3dTextureSize: gl.getParameter(gl.MAX_3D_TEXTURE_SIZE),
      maxCubeMapSize: gl.getParameter(gl.MAX_CUBE_MAP_TEXTURE_SIZE),
      maxRenderbufferSize: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
      maxViewportDims: Array.from(gl.getParameter(gl.MAX_VIEWPORT_DIMS)),
      maxSamples: gl.getParameter(gl.MAX_SAMPLES),
      maxDrawBuffers: gl.getParameter(gl.MAX_DRAW_BUFFERS),
      maxColorAttachments: gl.getParameter(gl.MAX_COLOR_ATTACHMENTS),
      maxTextureUnits: gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS),
      maxVertexUniformVectors: gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS),
      maxFragmentUniformVectors: gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS),
      maxArrayTextureLayers: gl.getParameter(gl.MAX_ARRAY_TEXTURE_LAYERS),
      extensions: gl.getSupportedExtensions().slice().sort(),
      hardwareConcurrency: navigator.hardwareConcurrency,
    };
  });
}
