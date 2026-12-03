// The page itself, in the workspace's own browser (kit/05-ARCHITECTURE.md, The frame interface; Tests):
// window.showcase answers as the kit says, a frame is the same pixels alone, in a run and out of order,
// the clock is stepped by the test, a stand-in says it is one, and a browser with no WebGL2 is told so.
// The test builds the site into out/work/ itself, so it never reads a stale dist/. Rough tier, small pictures.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { ROOT, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';

const dir = rootPath('out', 'work', 'test-page', 'dist');
const SIZE = { width: 320, height: 180 };
let server;
let launched;
const open = [];

async function openAt(query, init, size = SIZE) {
  const { context, page } = await openPage(launched.browser, size);
  open.push(context);
  const said = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));
  if (init) await context.addInitScript(init);
  await page.goto(`${server.url}?${new URLSearchParams(query).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
  return { page, said };
}

async function capturePage() {
  const { page, said } = await openAt({ mode: 'capture', tier: 'rough' });
  await page.evaluate(async (size) => {
    await window.showcase.ready;
    window.showcase.setFormat(size);
  }, SIZE);
  return { page, said };
}

/** Draws one frame of the loaded take and gives the sha256 of its raw pixels. */
async function frameHash(page, index) {
  const got = await page.evaluate(async (i) => {
    await window.showcase.frame(i);
    return window.showcase.pixels();
  }, index);
  expect([got.width, got.height]).toEqual([SIZE.width, SIZE.height]);
  return createHash('sha256').update(Buffer.from(got.base64, 'base64')).digest('hex');
}

const TAKE = { preset: 'start', seed: 1936, inputs: [] };

beforeAll(async () => {
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '--logLevel', 'error'], { cwd: ROOT, stdio: 'pipe' });
  server = await serveDist({ dir });
  launched = await launchBrowser();
});

afterAll(async () => {
  for (const context of open) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
});

describe('the page in capture mode', () => {
  it('answers with every call of the frame interface, and says what stands in', async () => {
    const { page, said } = await capturePage();
    const got = await page.evaluate(() => ({ keys: Object.keys(window.showcase), info: window.showcase.info(), film: window.showcase.film(), filmState: window.showcase.filmState(0), events: window.showcase.events() }));
    for (const name of ['ready', 'info', 'setFormat', 'setTier', 'setDiagnostic', 'loadTake', 'frame', 'still', 'step', 'state', 'inputs', 'events', 'film', 'filmState']) expect(got.keys).toContain(name);
    expect(got.info.mode).toBe('capture');
    expect(got.info.frameRate).toEqual({ film: 30, preview: 30, capture: 30 });
    expect(got.info.tickHz).toBe(60);
    expect(got.info.seed).toBe(1936);
    expect(got.info.preset).toBe('start');
    expect(got.info.tier.name).toBe('rough');
    expect([got.info.format.width, got.info.format.height]).toEqual([SIZE.width, SIZE.height]);
    expect(got.info.standIns.length).toBeGreaterThan(0);
    expect(got.info.hashes.config).toMatch(/^[0-9a-f]{64}$/);
    expect(got.info.versions.three).toBeTruthy();
    // Only the extensions proved portable are given to the render path; what three.js asks for besides is refused.
    for (const name of got.info.graphics.extensionsUsed) expect(['EXT_color_buffer_float', 'EXT_color_buffer_half_float']).toContain(name);
    expect(got.info.graphics.extensionsUsed.length).toBeGreaterThan(0);
    for (const name of got.info.graphics.extensionsRefused) expect(got.info.graphics.extensionsUsed).not.toContain(name);
    expect(got.info.graphics.extensionsRefused).toContain('WEBGL_clip_cull_distance');
    // What is not built says so, and gives no made-up number.
    expect(got.film.placeholder).toBe(true);
    expect(got.film.frameCount).toBeNull();
    expect(got.filmState.camera).toBeNull();
    expect(got.events.events).toEqual([]);
    expect(got.events.placeholder).toBe(true);
    expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  it('draws a frame as the same pixels alone, in a run and out of order, and a take made twice is the same take', async () => {
    const first = await capturePage();
    await expect(first.page.evaluate(() => window.showcase.frame(0))).rejects.toThrow(/No take is loaded/);
    const idA = (await first.page.evaluate((t) => window.showcase.loadTake(t), TAKE)).id;
    const inRun = [await frameHash(first.page, 0), await frameHash(first.page, 3), await frameHash(first.page, 7)];
    const outOfOrder = [await frameHash(first.page, 7), await frameHash(first.page, 0), await frameHash(first.page, 3)];
    expect(outOfOrder).toEqual([inRun[2], inRun[0], inRun[1]]);
    expect(new Set(inRun).size).toBe(3);

    const second = await capturePage();
    const idB = (await second.page.evaluate((t) => window.showcase.loadTake(t), TAKE)).id;
    expect(idB).toBe(idA);
    expect(await frameHash(second.page, 3)).toBe(inRun[1]);
    expect(first.said.concat(second.said).filter((line) => !line.includes('silent-world'))).toEqual([]);
  });

  it('is stepped by the test: the same tick one at a time or in groups, and a reload starts at the start', async () => {
    const { page } = await capturePage();
    const one = await page.evaluate(() => {
      for (let i = 0; i < 12; i += 1) window.showcase.step(1);
      return window.showcase.state();
    });
    expect(one.tick).toBe(12);
    expect(one.followsRealTime).toBe(false);
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
    const fresh = await page.evaluate(async () => {
      await window.showcase.ready;
      return window.showcase.state();
    });
    expect(fresh.tick).toBe(0);
    expect(fresh.preset).toBe('start');
    const grouped = await page.evaluate(() => {
      window.showcase.step(5);
      window.showcase.step(7);
      return window.showcase.state();
    });
    expect(grouped).toEqual(one);
    await expect(page.evaluate(() => window.showcase.step(1.5))).rejects.toThrow();
  });

  it('flags the still of a view that is not built, and refuses a view of the world that cannot be drawn yet', async () => {
    const { page } = await capturePage();
    const views = await page.evaluate(() => window.showcase.info().diagnostics);
    for (const name of ['standins', 'ids', 'albedo', 'normals', 'depth', 'texels', 'light', 'fires', 'water', 'colliders', 'path', 'messages']) expect(views.names).toContain(name);
    expect(views.built).toEqual(['standins', 'ids', 'albedo', 'normals', 'depth', 'water']);
    expect(views.notBuilt).toEqual(['texels', 'light', 'fires', 'colliders', 'path', 'messages']);
    const still = await page.evaluate(async () => {
      window.showcase.setDiagnostic('depth');
      const record = await window.showcase.still('testscene');
      const px = window.showcase.pixels();
      window.showcase.setDiagnostic(null);
      return { record, base64: px.base64 };
    });
    expect(still.record.standIn).toBe(true);
    // The depth view is a ramp of greys and nothing else: no colour, more than a few steps.
    const rgb = Buffer.from(still.base64, 'base64');
    const greys = new Set();
    for (let i = 0; i < rgb.length; i += 3) {
      expect(rgb[i] === rgb[i + 1] && rgb[i + 1] === rgb[i + 2]).toBe(true);
      greys.add(rgb[i]);
    }
    expect(greys.size).toBeGreaterThan(40);
    await expect(page.evaluate(() => window.showcase.setDiagnostic('light'))).rejects.toThrow(/not built/);
    await expect(page.evaluate(() => window.showcase.setDiagnostic('no-such-view'))).rejects.toThrow();
    await expect(page.evaluate(() => window.showcase.still('no-such-view'))).rejects.toThrow(/not a view/);
  });
});

/** Where the canvas lies in the window, in CSS pixels, with its buffer and the window's own size. */
async function canvasInWindow(page) {
  return page.evaluate(() => {
    const canvas = document.getElementById('view');
    const r = canvas.getBoundingClientRect();
    const info = window.showcase.info();
    return {
      box: [r.left, r.top, r.width, r.height],
      buffer: [canvas.width, canvas.height],
      window: [window.innerWidth, window.innerHeight],
      ratio: window.devicePixelRatio,
      format: info.format,
      fills: info.window.fills,
    };
  });
}

describe('the page in a window', () => {
  for (const size of [{ width: 1356, height: 848 }, { width: 800, height: 600 }]) {
    it(`fills a window of ${size.width}x${size.height} in live mode, at the size it is shown, and again after a resize`, async () => {
      const { page, said } = await openAt({ mode: 'live', tier: 'rough', stats: '1' }, undefined, size);
      await page.evaluate(() => window.showcase.ready);
      const first = await canvasInWindow(page);
      expect(first.window).toEqual([size.width, size.height]);
      expect(first.box).toEqual([0, 0, size.width, size.height]);
      // Drawn at the size it is shown: buffer pixels are CSS pixels times the device pixel ratio. Nothing is stretched.
      expect(first.buffer).toEqual([size.width * first.ratio, size.height * first.ratio]);
      expect(first.format).toEqual({ name: 'window', width: first.buffer[0], height: first.buffer[1] });
      expect(first.fills).toBe(true);
      // The picture is a picture: more than a few colours across the whole window, read from the page as shown.
      const shot = await page.screenshot({ type: 'png' });
      expect(shot.length).toBeGreaterThan(20000);

      const next = { width: size.height, height: size.width - 200 };
      await page.setViewportSize(next);
      await page.waitForFunction((n) => document.getElementById('view').width === n.width && document.getElementById('view').height === n.height, next);
      const second = await canvasInWindow(page);
      expect(second.box).toEqual([0, 0, next.width, next.height]);
      expect(second.buffer).toEqual([next.width, next.height]);
      // A frame is drawn in the new buffers, with the camera's shape following the window.
      await page.waitForFunction((n) => document.getElementById('stats').textContent.includes(` ${n.width}x${n.height} `), next);
      await expect(page.evaluate(() => window.showcase.setFormat('preview'))).rejects.toThrow(/follows the window/);
      expect(said.filter((line) => !line.includes('silent-world'))).toEqual([]);
      // A page that draws on its own is closed when its test ends: it would keep the graphics side busy for the tests after it.
      await page.context().close();
    });
  }

  it('fills the window when the page is opened with no parameters', async () => {
    const { page } = await openAt({}, undefined, { width: 640, height: 400 });
    const got = await canvasInWindow(page);
    expect(got.box).toEqual([0, 0, 640, 400]);
    expect(got.buffer).toEqual([640, 400]);
    expect(await page.evaluate(() => window.showcase.info().mode)).toBe('live');
    await page.context().close();
  });

  it('keeps a capture at its fixed size: centred and fitted inside the window, never larger than its own pixels', async () => {
    const { page } = await openAt({ mode: 'capture', tier: 'rough' }, undefined, { width: 800, height: 600 });
    await page.evaluate(() => window.showcase.ready);
    const fitted = await canvasInWindow(page);
    // The preview format, 1280x720, in a window of 800x600: reduced to 800x450 and centred.
    expect(fitted.buffer).toEqual([1280, 720]);
    expect(fitted.fills).toBe(false);
    expect(fitted.box).toEqual([0, 75, 800, 450]);
    await page.evaluate(() => window.showcase.setFormat({ width: 320, height: 180 }));
    const small = await canvasInWindow(page);
    expect(small.buffer).toEqual([320, 180]);
    expect(small.box).toEqual([240, 210, 320, 180]);
  });
});

/** Makes the graphics side report one refused call, once, after the page has started. */
function refuseOneCall() {
  const real = WebGL2RenderingContext.prototype.getError;
  window.refuseNext = false;
  WebGL2RenderingContext.prototype.getError = function getError() {
    if (window.refuseNext) {
      window.refuseNext = false;
      return this.INVALID_OPERATION;
    }
    return real.call(this);
  };
}

describe('a call the graphics side refused', () => {
  it('is thrown by the frame in capture, as before', async () => {
    const { page } = await openAt({ mode: 'capture', tier: 'rough' }, refuseOneCall);
    await page.evaluate(async (size) => {
      await window.showcase.ready;
      window.showcase.setFormat(size);
    }, SIZE);
    await page.evaluate(async (t) => {
      await window.showcase.loadTake(t);
      await window.showcase.frame(0);
    }, TAKE);
    await expect(page.evaluate(() => {
      window.refuseNext = true;
      return window.showcase.frame(1);
    })).rejects.toThrow(/refused a call.*WebGL error 0x502/);
  });

  it('stops the drawing in a window and says so on the page, after a resize too', async () => {
    const { page } = await openAt({ mode: 'live', tier: 'rough' }, refuseOneCall, { width: 480, height: 320 });
    await page.evaluate(() => window.showcase.ready);
    await page.evaluate(() => { window.refuseNext = true; });
    await page.setViewportSize({ width: 400, height: 300 });
    await page.waitForFunction(() => {
      const el = document.getElementById('notice');
      return el && !el.hidden && /refused a call/.test(el.textContent);
    });
    const notice = await page.evaluate(() => document.getElementById('notice').textContent);
    expect(notice).toMatch(/stopped drawing.*WebGL error 0x502/);
    await page.context().close();
  });
});

describe('the page where it cannot draw', () => {
  it('says so loudly in a browser with no WebGL2, and its ready fails instead of hanging', async () => {
    const { page } = await openAt({ mode: 'capture' }, () => {
      const real = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function getContext(kind, ...rest) {
        return /webgl/i.test(String(kind)) ? null : real.call(this, kind, ...rest);
      };
    });
    const failed = await page.evaluate(() => window.showcase.ready.then(() => null, (e) => String(e && e.message ? e.message : e)));
    expect(failed).toMatch(/WebGL2/);
    const notice = await page.evaluate(() => {
      const el = document.getElementById('notice');
      return el && !el.hidden ? el.textContent : null;
    });
    expect(notice).toMatch(/WebGL2/);
  });
});
