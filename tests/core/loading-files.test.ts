// The count of the world's model files beside the loading line (the lead's word SP-6 of Dec 14, 2026, point 2): an
// element of its own, so that the line's words stay whole, and no live region, so that a screen reader is not
// told each change. Held here with no browser: the words (src/copy.ts), the sentence made of them
// (src/capture/loading.ts, filesLine), the count the drawer of models gives (src/core/models.ts, fileCounts) and
// the element as index.html holds it. What the page does with them: tests/core/first-view-page.test.mjs.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FILES_EVERY_MS, LOADING_FILES_ID, LOADING_ID, filesLine } from '../../src/capture/loading.ts';
import { loadingFilesLine } from '../../src/capture/loading.ts';
import { FILES_LOADED_WORDS, FILES_NOT_LOADED_WORDS, LOADING_WORDS } from '../../src/copy.ts';
import { MODEL_ENDING, PUBLIC_DIR } from '../../src/core/models.ts';

const ROOT = resolve(__dirname, '..', '..');
const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');

describe('the count of the world\'s files beside the loading line', () => {
  it('says how many of the files are loaded, in the words of src/copy.ts with the numbers put in', () => {
    // The count is of the model files alone, and the sentence says so (the lead's word SP-11 of Dec 14, 2026, point 2).
    expect(FILES_LOADED_WORDS).toBe('{loaded} of {files} model files loaded.');
    expect(filesLine({ files: 329, loading: 329, failed: 0 })).toBe('0 of 329 model files loaded.');
    expect(filesLine({ files: 329, loading: 86, failed: 0 })).toBe('243 of 329 model files loaded.');
    expect(filesLine({ files: 329, loading: 0, failed: 0 })).toBe('329 of 329 model files loaded.');
  });

  it('where a file failed, says how many did not load, and counts none of them as loaded', () => {
    expect(FILES_NOT_LOADED_WORDS).toBe('{failed} did not load.');
    expect(filesLine({ files: 329, loading: 10, failed: 2 })).toBe('317 of 329 model files loaded. 2 did not load.');
    expect(filesLine({ files: 329, loading: 0, failed: 1 })).toBe('328 of 329 model files loaded. 1 did not load.');
    // Nothing failed: the second sentence is not there at all.
    expect(filesLine({ files: 329, loading: 0, failed: 0 })).not.toContain('did not load');
  });

  it('says nothing where the count is not known or names no file: the element then stays hidden', () => {
    expect(filesLine(null)).toBe('');
    expect(filesLine({ files: 0, loading: 0, failed: 0 })).toBe('');
  });

  it('names no size, and leaves no name in braces unfilled', () => {
    for (const counts of [{ files: 5, loading: 5, failed: 0 }, { files: 5, loading: 1, failed: 2 }]) {
      expect(filesLine(counts)).not.toMatch(/[{}]|\d\s*(?:MB|GB|KB)/);
    }
  });

  it('is read by a timer of the page a few times a second', () => {
    expect(FILES_EVERY_MS).toBeGreaterThanOrEqual(100);
    expect(FILES_EVERY_MS).toBeLessThanOrEqual(1000);
  });

  it('says what the first view waits for after every model loaded', () => {
    const counts = { files: 3, loading: 0, failed: 0 };
    const view = { first: true, waiting: true };
    expect(loadingFilesLine(counts, { ...view, worldCame: false })).toBe('3 of 3 model files loaded. Preparing the scene.');
    expect(loadingFilesLine(counts, { ...view, worldCame: true })).toBe('3 of 3 model files loaded. Drawing the first view.');
  });

  it('leaves unknown, empty, incomplete or failed counts alone in both phases', () => {
    for (const worldCame of [false, true]) {
      for (const counts of [null, { files: 0, loading: 0, failed: 0 }, { files: 3, loading: 1, failed: 0 }, { files: 3, loading: 0, failed: 1 }]) {
        expect(loadingFilesLine(counts, { first: true, waiting: true, worldCame })).toBe(filesLine(counts));
      }
    }
  });

  it('keeps the plain count outside the first view and on dismissal, including failures', () => {
    for (const worldCame of [false, true]) {
      for (const failed of [0, 1]) {
        const counts = { files: 3, loading: 0, failed };
        expect(loadingFilesLine(counts, { first: false, waiting: true, worldCame })).toBe(filesLine(counts));
        expect(loadingFilesLine(counts, { first: true, waiting: false, worldCame })).toBe(filesLine(counts));
      }
    }
  });
});

describe('the count\'s element in index.html', () => {
  const line = `<p id="${LOADING_ID}" role="status">${LOADING_WORDS}</p>`;
  const count = `<p id="${LOADING_FILES_ID}" hidden></p>`;

  it('is an element of its own, the line\'s next sibling, hidden and empty until the script writes it; the line holds its own words alone', () => {
    expect(html.split(line).length, 'the line, whole, once').toBe(2);
    expect(html.split(count).length, 'the count, once').toBe(2);
    expect(html.split(`${line}\n    ${count}`).length, 'the count follows the line').toBe(2);
    expect(html.split(`id="${LOADING_FILES_ID}"`).length, 'the id stands once').toBe(2);
  });

  it('is no live region: it carries no role and no aria attribute, and Begin is described by the line alone', () => {
    const tag = html.slice(html.indexOf(`<p id="${LOADING_FILES_ID}"`), html.indexOf('>', html.indexOf(`<p id="${LOADING_FILES_ID}"`)) + 1);
    expect(tag).toBe(`<p id="${LOADING_FILES_ID}" hidden>`);
    expect(tag).not.toMatch(/role=|aria-/);
    expect(html).toContain(`aria-describedby="${LOADING_ID}"`);
    expect(html).not.toMatch(new RegExp(`aria-(?:describedby|labelledby|controls)="[^"]*${LOADING_FILES_ID}`));
  });

  it('takes no press, and its rule names no ground of its own: the style gives it a place and a colour of letters alone', () => {
    const rule = html.split('\n').find((row) => row.trim().startsWith(`#${LOADING_FILES_ID} {`)) ?? '';
    expect(rule).toContain('pointer-events: none;');
    expect(rule).not.toMatch(/background/);
    expect(html).toContain(`#${LOADING_FILES_ID}[hidden] { display: none; }`);
  });
});

describe('the count the drawer of models gives', () => {
  const at = (unit: string, name: string, z: number) => ({
    is: 'model' as const, part: `${unit}.${name}`, unit, standIn: false as const,
    file: `${PUBLIC_DIR}/models/${unit}/${name}${MODEL_ENDING}`, pose: { p: [0, 0, z] as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] },
  });
  // Three things of two files, and one file more: a file that two things name is counted once.
  const list = [at('first', 'a', -1), at('first', 'a', -3), at('first', 'b', 2), at('first', 'c', 4)];

  it('counts each file of the shown list once; one on its way or not yet asked for is loading, one whose bytes are no model has failed', async () => {
    const { ModelsDrawer } = await import('../../src/core/models.ts');
    const asked: { come: () => void; fail: () => void }[] = [];
    const read = () => new Promise<ArrayBuffer>((come, fail) => asked.push({ come: () => come(new ArrayBuffer(0)), fail: () => fail(new Error('the site answered 404')) }));
    const drawer = new ModelsDrawer('http://site.test/', read);
    expect(drawer.fileCounts(), 'no list is shown').toEqual({ files: 0, loading: 0, failed: 0 });
    drawer.show(list, undefined);
    expect(drawer.fileCounts()).toEqual({ files: 3, loading: 3, failed: 0 });
    asked[0].fail();
    await expect.poll(() => drawer.fileCounts()).toEqual({ files: 3, loading: 2, failed: 1 });
    asked[1].come();
    asked[2].come();
    await drawer.settled();
    // The bytes of this test are no model, so each file that came is told as failed too: none is left on its way.
    expect(drawer.fileCounts()).toEqual({ files: 3, loading: 0, failed: 3 });
    expect(drawer.fileCounts().failed).toBe(drawer.describe().failed.length);
  });
});
