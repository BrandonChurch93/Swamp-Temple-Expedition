import { afterEach, expect, it, vi } from 'vitest';
import { cutForPage, strict, type PageData } from '../core/page-config.ts';
import { readWalkSources } from '../walk/sources-node.ts';
import { DesktopDevice } from './desktop.ts';
import { startShowcase, type Take } from './interface.ts';
import { seamFrom } from './walked.ts';
import { WorldRun } from './world.ts';

vi.mock('../core/renderer.ts', async importOriginal => ({
  ...await importOriginal<typeof import('../core/renderer.ts')>(),
  FrameRenderer: class {
    width = 1;
    height = 1;
    maxSide = 4096;
    lastFrame = { calls: 0, triangles: 0 };
    setSize(w: number, h: number) { this.width = w; this.height = h; }
    draw() {}
    checkGraphics() {}
    describe() { return {}; }
  },
}));
vi.mock('../core/models.ts', () => ({ ModelsDrawer: class {} }));
vi.mock('../core/standins.ts', () => ({
  STANDIN_VIEWS: [],
  StandInWorld: class {
    viewsOfLook() { return []; }
    show() {}
    settled() { return Promise.resolve(); }
    standInParts() { return []; }
    partsOfList() { return []; }
    describe() { return {}; }
  },
}));

type Page = {
  ready: Promise<unknown>;
  info(): { take: unknown };
  loadTake(t: Take): Promise<unknown>;
  step(n: number): { tick: number };
  frame(n: number): Promise<{ tick: number }>;
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('keeps a touched desktop out of loaded takes until the visitor restarts', async () => {
  const sources = await readWalkSources(process.cwd());
  const config = strict(cutForPage(sources.config));
  const page: PageData = {
    config, warnings: [], silentWorld: true, hashes: { layout: null, inventory: null }, still: null, credits: [],
  };
  const seam = seamFrom(sources, [], [], config);
  let ended = false;
  const location = new URL('https://example.invalid/?mode=live&scene=world');
  const raf = () => 1;
  const win = Object.assign(new EventTarget(), {
    location, devicePixelRatio: 1, requestAnimationFrame: raf, cancelAnimationFrame: () => {},
  });
  const doc = Object.assign(new EventTarget(), {
    defaultView: win, hidden: false, visibilityState: 'visible', hasFocus: () => true,
    body: { clientWidth: 800, clientHeight: 600 },
  });
  const canvas = Object.assign(new EventTarget(), { ownerDocument: doc, style: {} });
  Object.assign(doc, { getElementById: (id: string) => id === 'view' ? canvas : null });
  Object.assign(win, { self: win, top: win, document: doc });
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('location', location);
  vi.stubGlobal('requestAnimationFrame', raf);
  vi.stubGlobal('cancelAnimationFrame', win.cancelAnimationFrame);
  const press = (code: string) => win.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { code }));
  const sampled = vi.spyOn(DesktopDevice.prototype, 'take');
  const driven = vi.spyOn(WorldRun.prototype, 'drive');
  const read = vi.spyOn(seam, 'read');
  await startShowcase({
    config, page, build: { commit: null, dirty: null, versions: {} },
    fail(message) { throw new Error(message); },
    loadStandIn: async () => { throw new Error('expected the world'); },
    loadWorld: async () => ({ ...seam, ended: () => ended }),
  });
  const api = (win as typeof win & { showcase: Page }).showcase;
  await api.ready;
  press('KeyW');
  api.step(1);
  expect(sampled).toHaveBeenCalledTimes(1);
  expect(driven).toHaveBeenCalledTimes(1);
  const first = sampled.mock.results[0];
  if (first?.type !== 'return') throw new Error('no desktop pose');
  expect(first.value.move.forward).toBe(1);
  sampled.mockClear();
  driven.mockClear();

  // Leave W down. Replay a real pose, not an imitation of the written-input reader.
  for (const inputs of [[], [{ tick: 0, ...first.value }]]) {
    read.mockClear();
    await api.loadTake({ inputs, frames: 2 });
    expect(api.step(1).tick).toBe(1);
    expect(read).toHaveBeenCalledTimes(inputs.length);
    expect(sampled).not.toHaveBeenCalled();
    expect(driven).not.toHaveBeenCalled();
    await expect(api.frame(0)).resolves.toMatchObject({ tick: 0 });
  }

  expect(api.info().take).not.toBeNull();
  ended = true;
  api.step(1);
  press('Enter');
  ended = false;
  expect(api.info().take).toBeNull();
  await expect(api.frame(0)).rejects.toThrow(/No take is loaded/);
  expect(api.step(1).tick).toBe(1);
  expect(sampled).not.toHaveBeenCalled();
  expect(driven).not.toHaveBeenCalled();
  press('KeyD');
  api.step(1);
  expect(sampled).toHaveBeenCalledTimes(1);
  expect(driven).toHaveBeenCalledTimes(1);
  expect(sampled.mock.results[0]?.value).toMatchObject({ move: { forward: 0, right: 1 } });
});
