// A loading line (the deputy's note n3818 of Dec 10, 2026, 3a). The page showed nothing while about 171 MB
// load. From the first paint it now shows one sentence in plain words (a stand-in), which goes when the world is
// ready. It is a person's page alone: never in a capture frame, a take or the film.
//
// What is read here, by name:
//   - index.html: the element `#loading`, which stands in the page's own markup with its words and without
//     `hidden`, so that it is painted before any script of the site has run;
//   - the engine's `LOADING_WORDS` and `loadingShown(search)` of src/capture/loading.ts: the words, and whether
//     the line stays for the address the page was opened at (the plain address and mode=live alone);
//   - src/main.ts, which hides the line at once where it does not stay, and when the world is ready or has failed.
// No page, nothing drawn. The page itself is proved on a built site (the hand-in's page run).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOADING_ID, LOADING_WORDS, loadingShown } from '../../src/capture/loading.ts';

const ROOT = resolve(__dirname, '..', '..');
const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');
const main = readFileSync(resolve(ROOT, 'src/main.ts'), 'utf8');

describe('a loading line', () => {
  it('stands in the page from the first paint: in index.html itself, with its words, not hidden, before the script', () => {
    const at = html.indexOf(`<p id="${LOADING_ID}" role="status">${LOADING_WORDS}</p>`);
    expect(at).toBeGreaterThan(-1);
    expect(at).toBeLessThan(html.indexOf('<script'));
    expect(html.split(`id="${LOADING_ID}"`).length).toBe(2);
    expect(html).toContain(`#${LOADING_ID}[hidden] { display: none; }`);
    // It takes no click and no key from the walk.
    expect(html).toMatch(new RegExp(`#${LOADING_ID} \\{[^}]*pointer-events: none;`));
  });

  it('stays at a person\'s page alone: the plain address and mode=live; never under capture, a take or a probe', () => {
    expect(loadingShown('')).toBe(true);
    expect(loadingShown('?')).toBe(true);
    expect(loadingShown('?mode=live')).toBe(true);
    expect(loadingShown('?tier=rough&device=desktop')).toBe(true);
    expect(loadingShown('?mode=capture')).toBe(false);
    expect(loadingShown('?mode=capture&device=desktop')).toBe(false);
    expect(loadingShown('?mode=autopilot&take=takes/whole.json.gz')).toBe(false);
    expect(loadingShown('?mode=autopilot')).toBe(false);
    expect(loadingShown('?mode=probe')).toBe(false);
    // A mode that is not one is repaired by the engine to a mode it is near; the line does not wait for that.
    expect(loadingShown('?mode=captur')).toBe(false);
  });

  it('is hidden by the page\'s start at once where it does not stay, and when the world is ready or has failed', () => {
    expect(main).toContain("from './capture/loading.ts'");
    expect(main).toContain('if (!loadingShown(location.search)) loaded();');
    expect(main).toMatch(/ready\.then\(loaded, loaded\)/);
    expect(main).toMatch(/start\(\)\.catch\(\(e: unknown\) => \{\n  loaded\(\);/);
  });

  it('says in plain words that the place loads and that the walk starts by itself', () => {
    expect(LOADING_WORDS).toMatch(/load/i);
    expect(LOADING_WORDS).not.toMatch(/game|level|player/i);
    expect(LOADING_WORDS).toMatch(/^[\x20-\x7e]+$/);
    expect(LOADING_WORDS).not.toMatch(/[<>&]/);
  });
});

// The walk's start under the cover (the lead's word of Dec 11, 2026, 8:37 PM MT: "the walk holding its start until
// the loading line is gone"): `StartHold` of src/capture/loading.ts, asked once at each frame of the display. No
// page, nothing drawn; the page itself is proved on a built site (tests/core/page.test.mjs, the part `window`).
import { StartHold } from '../../src/capture/loading.ts';

describe('the walk\'s start under the cover', () => {
  it('runs no tick at any frame while the cover stands, nor at the frame that first finds it gone, and every tick from the frame after', () => {
    let covered = true;
    const hold = new StartHold(() => covered);
    expect(hold.held).toBe(true);
    expect([hold.frame(), hold.frame(), hold.frame()]).toEqual([true, true, true]);
    expect(hold.held).toBe(true);
    covered = false;
    // The frame that finds the cover gone still holds: the first picture seen is the walk's start.
    expect(hold.frame()).toBe(true);
    expect(hold.held).toBe(false);
    expect([hold.frame(), hold.frame()]).toEqual([false, false]);
  });

  it('is never held again once it was let go, whatever the page answers later', () => {
    let covered = false;
    const hold = new StartHold(() => covered);
    expect(hold.frame()).toBe(true);
    covered = true;
    expect([hold.frame(), hold.frame()]).toEqual([false, false]);
    expect(hold.held).toBe(false);
  });

  it('holds the display\'s first frame alone where the page gives no cover: a page without a line begins as it did', () => {
    const hold = new StartHold();
    expect([hold.frame(), hold.frame(), hold.frame()]).toEqual([true, false, false]);
    expect(hold.held).toBe(false);
  });

  it('asks the page once a frame while it holds and never after', () => {
    let asked = 0;
    let covered = true;
    const hold = new StartHold(() => { asked += 1; return covered; });
    hold.frame();
    hold.frame();
    expect(asked).toBe(2);
    covered = false;
    hold.frame();
    hold.frame();
    hold.frame();
    expect(asked).toBe(3);
  });
});

import { keepLoadingFrame } from '../../src/capture/loading.ts';

describe('the flat display while the start is covered', () => {
  const frame = { mode: 'live', drawsWorld: true, covered: true, pending: true, buffersNew: false, tick: 0 };

  it('keeps only the pending live world at tick zero, never a new or restored buffer', () => {
    expect(keepLoadingFrame(frame)).toBe(true);
    for (const change of [{ mode: 'autopilot' }, { mode: 'probe' }, { mode: 'capture' }, { drawsWorld: false },
      { buffersNew: true }, { tick: 1 }, { pending: false }, { covered: false }]) {
      expect(keepLoadingFrame({ ...frame, ...change })).toBe(false);
    }
  });

  it('loads successive units without another draw, then draws under cover and on the first uncovered frame', async () => {
    const { ModelsDrawer, MODEL_ENDING, PUBLIC_DIR } = await import('../../src/core/models.ts');
    const requests: string[] = [];
    const drawer = new ModelsDrawer('http://site.test/', async (address) => {
      requests.push(address);
      return new TextEncoder().encode('{"asset":{"version":"2.0"},"scenes":[{"nodes":[]}],"scene":0}').buffer;
    }, null, null, () => null);
    const list = ['near', 'far'].map((unit, i) => ({
      is: 'model' as const, unit, part: unit, standIn: false as const, file: `${PUBLIC_DIR}/models/${unit}/a${MODEL_ENDING}`,
      pose: { p: [0, 0, -1 - i] as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] },
    }));
    drawer.show(list, undefined, [0, 0, 0]);
    expect(requests).toHaveLength(1);
    let covered = true;
    const hold = new StartHold(() => covered);
    const ready = drawer.settled();
    for (let i = 0; i < 3; i++) {
      expect(hold.frame()).toBe(true);
      expect(keepLoadingFrame({ ...frame, covered: hold.held })).toBe(true);
    }
    await ready;
    expect(requests).toHaveLength(2);
    expect(drawer.fileCounts()).toEqual({ files: 2, loading: 0, failed: 0 });
    expect(hold.frame()).toBe(true);
    expect(keepLoadingFrame({ ...frame, covered: hold.held, pending: false })).toBe(false);
    covered = false;
    expect(hold.frame()).toBe(true);
    expect(keepLoadingFrame({ ...frame, covered: hold.held })).toBe(false);
    expect(hold.frame()).toBe(false);
  });
});

import { loadingProgress, type FileCounts } from '../../src/capture/loading.ts';

describe('preparing sheets under a kept loading frame', () => {
  it('does no work on unknown, empty, unchanged or failed files and batches successes between callbacks', () => {
    let counts: FileCounts | null = null;
    let prepared = 0;
    const follow = loadingProgress(() => counts, () => { prepared++; });
    follow(true);
    counts = { files: 0, loading: 0, failed: 0 };
    follow(true);
    counts = { files: 8, loading: 8, failed: 0 };
    follow(true);
    counts = { files: 8, loading: 7, failed: 1 };
    follow(true);
    expect(prepared).toBe(0);
    counts = { files: 8, loading: 4, failed: 1 };
    follow(true);
    follow(true);
    counts = { files: 8, loading: 3, failed: 2 };
    follow(true);
    expect(prepared).toBe(1);
    counts = { files: 8, loading: 1, failed: 2 };
    follow(true);
    expect(prepared).toBe(2);
  });

  it('does not prepare again after a real draw, and leaves the last wave to settlement', () => {
    let loading = 3, reads = 0, prepared = 0;
    const follow = loadingProgress(() => { reads++; return { files: 4, loading, failed: 0 }; }, () => { prepared++; });
    follow(false);
    follow(true);
    expect(prepared).toBe(0);
    loading = 2;
    follow(true);
    expect(prepared).toBe(1);
    loading = 0;
    follow(true);
    follow(true);
    expect(reads).toBe(4);
    expect(prepared).toBe(1);
  });

  it('needs no preparation if the display missed every intermediate wave', () => {
    let prepared = 0;
    const follow = loadingProgress(() => ({ files: 3, loading: 0, failed: 1 }), () => { prepared++; });
    follow(true);
    expect(prepared).toBe(0);
  });
});
