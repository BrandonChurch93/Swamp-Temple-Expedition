// What may lie over the canvas, held by reading the tree's text (the lead's word SP-9 of Dec 14, 2026, point 8,
// part A). The one table of what is allowed is tests/core/over-canvas-table.ts; this file holds that the page
// has no element, no rule and no word beside it, and that a capture and a session cannot carry one. On a page:
// tests/core/over-canvas-page.test.mjs. No browser, no picture.
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { keyLines } from '../../src/capture/desktop.ts';
import { ENDED_WORDS } from '../../src/capture/ending.ts';
import { ADDRESS_WORDS, UNDER_FIRST_VIEW } from '../../src/capture/first-view.ts';
import { PAUSE_LINE } from '../../src/capture/pause.ts';
import * as copy from '../../src/copy.ts';
import { HINTS } from '../../src/core/hint-line.ts';
import { COVER, KNOWN, MAY, NEVER, NEVER_SAID, OVER_CANVAS, STATES, UNDER } from './over-canvas-table.ts';

const ROOT = resolve(__dirname, '..', '..');
const read = (...parts: string[]): string => readFileSync(resolve(ROOT, ...parts), 'utf8');
const html = read('index.html');
const body = /<body>([\s\S]*)<\/body>/.exec(html)![1];
const style = /<style>([\s\S]*?)<\/style>/.exec(html)![1];
/** Every file under a folder of the tree whose name ends as one of `endings`, as paths from the root. */
const filesUnder = (folder: string, endings: RegExp): string[] => readdirSync(resolve(ROOT, folder), { withFileTypes: true }).flatMap((one) => (one.isDirectory() ? filesUnder(join(folder, one.name), endings) : endings.test(one.name) ? [join(folder, one.name)] : []));
/** The code a page or a tool runs: no test file. */
const CODE = /\.(ts|mjs|js)$/;
const notATest = (path: string): boolean => !/\.test\.[a-z]+$/.test(path);

/** Each element of the body with an id, and the id of the body's own child it stands in (itself, where it is one). */
function owners(): Map<string, string> {
  const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link']);
  const out = new Map<string, string>();
  const open: string[] = [];
  for (const tag of body.matchAll(/<(\/?)([a-z0-9]+)((?:\s[^<>]*)?)>/g)) {
    const [, closes, name, rest] = tag;
    if (closes) { open.pop(); continue; }
    const id = /\sid="([^"]+)"/.exec(rest)?.[1] ?? `(a ${name} with no id)`;
    out.set(id, open[0] ?? id);
    if (!VOID.has(name) && !rest.trimEnd().endsWith('/')) open.push(open[0] ?? id);
  }
  return out;
}

describe('what lies over the canvas, by the page\'s own text', () => {
  const ids = Object.keys(OVER_CANVAS);

  it('the table is whole: each row answers for each state with one of its three words, and it holds the lead\'s rulings', () => {
    const states = Object.keys(STATES);
    expect(states).toEqual(['first', 'walk', 'review', 'capture', 'session']);
    for (const [id, row] of [...Object.entries(OVER_CANVAS), ['the cover', COVER.states] as const]) {
      expect(Object.keys(row), id).toEqual(states);
      for (const word of Object.values(row)) expect([MAY, UNDER, NEVER], id).toContain(word);
    }
    const where = (id: string): string[] => states.filter((state) => OVER_CANVAS[id][state] !== NEVER);
    // SP-9 point 6: loading counts with the first view; the flash wherever a walk runs; stats and probe at a review address alone.
    expect(where('firstView')).toEqual(['first']);
    expect(where('loading')).toEqual(['first', 'review']);
    expect(where('loadingFiles')).toEqual(where('loading'));
    expect(where('flash')).toEqual(['walk', 'review', 'session']);
    expect(where('stats')).toEqual(['review']);
    expect(where('probe')).toEqual(['review']);
    // A capture: nothing but a fault's notice, and the one known case (SP-9 point 7).
    expect(ids.filter((id) => OVER_CANVAS[id].capture !== NEVER)).toEqual(['notice']);
    expect(KNOWN).toEqual({ captureKeyH: { state: 'capture', id: 'keys', address: { device: 'desktop' }, key: 'h' } });
    // What lies under the first view is what the first view itself makes inert, less the stage and what never shows at a plain address.
    const under = ids.filter((id) => OVER_CANVAS[id].first === UNDER);
    expect(under).toEqual(['keys', 'startPanel']);
    for (const id of under) expect(UNDER_FIRST_VIEW, id).toContain(id);
    // A review address is one with a word of the page: the words the table's states stand on are words of it.
    for (const word of ['mode', 'stats', 'device']) expect(ADDRESS_WORDS).toContain(word);
  });

  it('the body of index.html holds the stage with the one canvas, the elements of the table in its order, and nothing else that can be seen', () => {
    const top = [...owners()].filter(([id, owner]) => id === owner).map(([id]) => id);
    expect(top).toEqual(['stage', ...ids, '(a noscript with no id)', '(a script with no id)']);
    expect(body.split('<canvas').length - 1).toBe(1);
    expect(owners().get('view')).toBe('stage');
    expect(body).toContain('<div id="stage" class="covered"><canvas id="view" width="1280" height="720"></canvas></div>');
    expect(html.split('<script').length - 1).toBe(1);
    expect(html).not.toMatch(/<(iframe|object|embed|dialog|svg|video|audio|template)\b/i);
  });

  it('every rule of the style that lifts a thing out of the page\'s flow is a rule of the stage, of the cover, or of an element of the table', () => {
    const owner = owners();
    const lifted = [...style.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((rule) => ({ selector: rule[1].trim(), body: rule[2] })).filter((rule) => /\bposition:\s*(fixed|absolute|sticky)\b|\bz-index\b/.test(rule.body));
    expect(lifted.length).toBeGreaterThan(ids.length - 1);
    for (const rule of lifted) {
      for (const one of rule.selector.split(',')) {
        const id = /^\s*#([A-Za-z0-9_-]+)/.exec(one)?.[1];
        expect(id, `"${one.trim()}" begins with an id`).toBeTypeOf('string');
        expect(['stage', ...ids], `"${one.trim()}" is a rule of ${owner.get(id!) ?? 'no element of the body'}`).toContain(owner.get(id!));
      }
    }
    // The cover is the one thing over the canvas that is no element: a rule on the stage, by the class the table names.
    const covers = [...style.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((rule) => /::?(after|before)\b/.test(rule[1]));
    expect(covers.map((rule) => rule[1].trim())).toEqual([`#${COVER.on}.${COVER.className}::after`]);
    expect(body).toContain(`<div id="${COVER.on}" class="${COVER.className}">`);
  });

  it('no code of the page makes an element: what can lie over the canvas is what index.html holds', () => {
    const makes = /\bcreateElement(NS)?\b|\bappendChild\b|\.append\(|\.prepend\(|\binsertAdjacent|\binnerHTML\b|\bouterHTML\b|\battachShadow\b|\bcloneNode\b|\bdocument\.write|\breplaceChildren\b|\breplaceWith\(|\binsertBefore\b/;
    const files = filesUnder('src', CODE).filter(notATest);
    expect(files.length).toBeGreaterThan(100);
    expect(files.filter((path) => makes.test(read(path)))).toEqual([]);
  });

  it('a capture takes the canvas\'s own pixels and never a picture of the page: no code of the page, the tools or the pipeline asks the browser for one', () => {
    const files = ['src', 'tools', 'pipeline'].flatMap((folder) => filesUnder(folder, CODE)).filter(notATest);
    expect(files.filter((path) => /\.screenshot\(|\bcaptureScreenshot\b|\bgetDisplayMedia\b|\bhtml2canvas\b/.test(read(path)))).toEqual([]);
    // What the film and still tools hand back is what the page's own pixels() gives, after the page's frame() or still().
    const capture = read('tools', 'lib', 'capture.mjs');
    expect(capture).toMatch(/if \(draw === 'frame'\) await s\.frame\(arg\);[\s\S]{0,200}return \{ \.\.\.s\.pixels\(\), pageDrawMs \};/);
  });

  it('a session in a headset is asked with no overlay of the page: the floor, the hands if the headset gives them, and nothing else', () => {
    const headset = read('src', 'capture', 'headset.ts');
    expect(headset.split('requestSession(').length - 1).toBe(2);
    expect(headset).toContain("await xr.requestSession(SESSION_MODE, { requiredFeatures: [FLOOR_SPACE], optionalFeatures: ['hand-tracking'] });");
    expect(filesUnder('src', CODE).filter(notATest).filter((path) => /dom-overlay|domOverlay/.test(read(path)))).toEqual([]);
  });

  it('the page says no word of a game\'s board: not in its body, not in src/copy.ts, not in the lines of the hint, the ending\'s words or the list of keys', () => {
    expect(NEVER_SAID).toEqual(['health', 'score', 'lives', 'points', 'game over']);
    const board = new RegExp(`\\b(${NEVER_SAID.map((word) => word.replace(' ', '\\s+')).join('|')})\\b`, 'i');
    for (const word of NEVER_SAID) expect(board.test(`a ${word.toUpperCase()} b`), word).toBe(true);
    const said: [string, string][] = [
      ['the body of index.html', body.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^<>]*>/g, ' ')],
      ...Object.entries(copy).map(([name, words]): [string, string] => [`src/copy.ts, ${name}`, [words].flat(3).join('\n')]),
      ['the lines of the hint (src/core/hints.json)', JSON.stringify(HINTS)],
      ['the ending\'s words (src/capture/ending.ts)', ENDED_WORDS],
      ['the list of keys (src/capture/desktop.ts, src/capture/pause.ts)', [...keyLines(), PAUSE_LINE].join('\n')],
    ];
    expect(said.length).toBeGreaterThan(10);
    for (const [where, words] of said) {
      expect(words.length, where).toBeGreaterThan(0);
      expect(board.exec(words)?.[0] ?? null, where).toBe(null);
    }
  });
});

it('allows the paging guide only beside the live list, after keys and before hint, hidden at first', () => {
  expect(OVER_CANVAS.keyGuide).toEqual({ first: NEVER, walk: MAY, review: MAY, capture: NEVER, session: NEVER });
  const ids = Object.keys(OVER_CANVAS);
  const at = ids.indexOf('keys');
  expect(ids.slice(at, at + 3)).toEqual(['keys', 'keyGuide', 'hint']);
  expect(owners().get('keyGuide')).toBe('keyGuide');
  expect(body.match(/id="keyGuide"/g)).toHaveLength(1);
  expect(body).toMatch(/<pre id="keys" hidden><\/pre>\s*<div id="keyGuide" hidden><\/div>\s*<div id="hint" /);
});
