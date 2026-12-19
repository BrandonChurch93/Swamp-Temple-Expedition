// Two lines of the page that could not be read (the deputy's note n3905 B of Dec 10, 2026; the hosting's look
// check): "(i) the loading line is light text on pale fog, partly unreadable" and "(iii) the controls list's
// first line runs to its panel's edge". Both are mended in the page's own style and proved here by code, from
// the style's own numbers: nothing is judged by eye, no picture is made.
//
//   (i)   The loading line stands on a dark ground of its own that nothing shows through, so it reads over any
//         fog. The contrast of its words on that ground is worked out here from the two colours of its rule in
//         index.html, by the sum the web's own guideline gives (WCAG 2, relative luminance), and held.
//   (iii) The list of the keys is laid in lines of at most KEY_LIST_WIDTH characters (src/capture/key-list.ts),
//         what runs over going on under the words of its own row; the panel's letters are all one width and
//         the panel is as wide as that many of them, so every line ends inside it.
//
// What is read here, by name: index.html as text (the rules of `#loading` and `#keys`); `KEY_LIST_WIDTH` and
// `listInPanel` of src/capture/key-list.ts; `keyLines` of src/capture/desktop.ts and `PAUSE_LINE` of
// src/capture/pause.ts (the lines the page lists); src/capture/interface.ts as text (the page lays the list by it).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { keyLines } from '../../src/capture/desktop.ts';
import { KEY_LIST_WIDTH, listInPanel } from '../../src/capture/key-list.ts';
import { mouseHold as mouseFree } from '../../src/capture/mouse-free.ts';
import { mouseHold as mouseHeld } from '../../src/capture/mouse-held.ts';
import { PAUSE_LINE } from '../../src/capture/pause.ts';

const ROOT = resolve(__dirname, '..', '..');
const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');
const page = readFileSync(resolve(ROOT, 'src/capture/interface.ts'), 'utf8');

/** The one rule of the page's style for `#id`, as its declarations by name. */
function ruleOf(id: string): Record<string, string> {
  const found = [...html.matchAll(new RegExp(`^\\s*#${id} \\{([^}]*)\\}`, 'gm'))];
  expect(found.length, `#${id}`).toBe(1);
  const out: Record<string, string> = {};
  for (const part of found[0][1].split(';')) {
    const at = part.indexOf(':');
    if (at > 0) out[part.slice(0, at).trim()] = part.slice(at + 1).trim();
  }
  return out;
}

/** A colour written as #rgb or #rrggbb: its three parts, 0 to 255. Anything else is no colour here. */
function solid(colour: string): [number, number, number] {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(colour);
  expect(m, colour).not.toBeNull();
  const hex = m![1].length === 3 ? [...m![1]].map((c) => c + c).join('') : m![1];
  return [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

/** WCAG 2's relative luminance of a colour. */
function luminance([r, g, b]: [number, number, number]): number {
  const lin = (v: number): number => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG 2's contrast of two colours: 1 (the same) to 21 (black on white). */
function contrast(a: [number, number, number], b: [number, number, number]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('the loading line, readable over any fog', () => {
  it('the sum is the guideline\'s: black on white is 21, a colour on itself 1', () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 9);
    expect(contrast([216, 210, 192], [216, 210, 192])).toBe(1);
    // The same light words on a pale ground (a pale grey green of the test's own): far under what reads.
    expect(contrast(solid('#d8d2c0'), solid('#c9cfc6'))).toBeLessThan(1.5);
  });

  it('stands on a dark ground of its own that nothing shows through, and its words read on it: 7 to 1 or more, from the style\'s own numbers', () => {
    const rule = ruleOf('loading');
    // A ground of its own, solid: no rgba, no opacity, so what lies behind it changes nothing.
    const ground = solid(rule.background);
    const words = solid(rule.color);
    expect(rule.opacity).toBeUndefined();
    expect(luminance(ground)).toBeLessThan(0.02);
    const ratio = contrast(words, ground);
    // The guideline asks 4.5 for words to read and 7 for its higher mark.
    expect(ratio).toBeGreaterThanOrEqual(7);
    // The ratio by name, as the style stands: #d8d2c0 on #1d1b16.
    expect(Math.round(ratio * 100) / 100).toBe(11.39);
    // The ground is under the words: it has room above and below them.
    expect(rule.padding).toMatch(/^[1-9]\d*px 20px$/);
  });
});

describe('the list of the keys, inside its panel', () => {
  const laid = (lines: readonly string[]): string[] => listInPanel(lines);
  const pageLines = [...keyLines(), PAUSE_LINE];

  it('no line of it is longer than the panel is wide, with either way a build has the mouse', () => {
    expect(KEY_LIST_WIDTH).toBe(96);
    // The first line was the one that ran to the edge: it is longer than the panel as it comes.
    expect(pageLines[0].length).toBeGreaterThan(KEY_LIST_WIDTH);
    for (const line of laid(pageLines)) expect(line.length, line).toBeLessThanOrEqual(KEY_LIST_WIDTH);
    for (const hold of [mouseFree, mouseHeld]) {
      const first = `${'Mouse'.padEnd(34)}  looks: turns the walker and tilts the head. ${hold.words}`;
      const got = laid([first]);
      expect(got.length).toBeGreaterThan(1);
      for (const line of got) expect(line.length, line).toBeLessThanOrEqual(KEY_LIST_WIDTH);
    }
  });

  it('loses nothing and adds nothing: the words of every row stand in their order, and a row that fits is as it came', () => {
    const words = (lines: readonly string[]): string[] => lines.join(' ').split(/\s+/).filter((w) => w !== '');
    expect(words(laid(pageLines))).toEqual(words(pageLines));
    for (const line of pageLines) {
      if (line.length <= KEY_LIST_WIDTH) expect(laid([line])).toEqual([line]);
    }
    expect(laid([])).toEqual([]);
    expect(laid(['', 'R  x'])).toEqual(['', 'R  x']);
  });

  it('what runs over goes on under the words of its own row, not under the key', () => {
    const row = `${'Mouse'.padEnd(10)}  ${'word '.repeat(30).trim()}`;
    const got = listInPanel([row], 40);
    expect(got.length).toBeGreaterThan(1);
    expect(got[0].startsWith('Mouse       word')).toBe(true);
    for (const line of got.slice(1)) {
      expect(line.startsWith(`${' '.repeat(12)}word`), line).toBe(true);
      expect(line.length).toBeLessThanOrEqual(40);
    }
    // No line ends in a space, and none is empty.
    for (const line of got) expect(line).toMatch(/\S$/);
    // A word longer than the room is cut, never let out over the edge.
    for (const line of listInPanel([`K  ${'x'.repeat(100)} y`], 40)) expect(line.length).toBeLessThanOrEqual(40);
    expect(listInPanel([`K  ${'x'.repeat(100)} y`], 40).join('').replace(/\s/g, '')).toBe(`K${'x'.repeat(100)}y`);
    expect(() => listInPanel(['a'], 0)).toThrow(/whole number/);
  });

  it('the panel is as wide as that many letters of one width, and wraps inside itself on a narrow page; the page lays the list by it', () => {
    const rule = ruleOf('keys');
    expect(rule.font).toMatch(/ui-monospace, monospace$/);
    expect(rule['max-width']).toBe(`${KEY_LIST_WIDTH}ch`);
    expect(rule['white-space']).toBe('pre-wrap');
    expect(rule['overflow-wrap']).toBe('anywhere');
    // Room between the letters and the panel's edge on every side.
    expect(rule.padding).toBe('10px 14px');
    expect(page).toContain("from './key-list.ts'");
    expect(page).toMatch(/list\.textContent = listInPanel\(\[\.\.\.keyLines\(\), [^\n]*\]\)\.join\('\\n'\);/);
  });

  it('the list, longer now by its broken rows, does not come under the loading line\'s ground on a page of 1280 by 720: by the style\'s own numbers', () => {
    const [loading, keys] = [ruleOf('loading'), ruleOf('keys')];
    const px = (text: string): number => { const m = /^(\d+(?:\.\d+)?)px$/.exec(text); expect(m, text).not.toBeNull(); return Number(m![1]); };
    /** A font written as `<size>px/<line height as a count of sizes> <face>`: the height of one line, px. */
    const lineOf = (font: string): number => { const m = /^(\d+)px\/(\d+(?:\.\d+)?) /.exec(font); expect(m, font).not.toBeNull(); return Number(m![1]) * Number(m![2]); };
    const HEIGHT = 720;
    // The list stands on its `bottom`, as many lines high as it is laid, with its padding above and below.
    const lines = listInPanel(pageLines).length;
    const listTop = HEIGHT - px(keys.bottom) - 2 * px(keys.padding.split(' ')[0]) - lines * lineOf(keys.font);
    // The loading line hangs from its `top`, a share of the page's height: two lines of words at the most here.
    const share = /^(\d+)%$/.exec(loading.top);
    expect(share, loading.top).not.toBeNull();
    const groundBottom = (Number(share![1]) / 100) * HEIGHT + 2 * px(loading.padding.split(' ')[0]) + 2 * lineOf(loading.font);
    expect(lines).toBe(22);
    expect(listTop).toBe(280);
    expect(groundBottom).toBeCloseTo(168.4, 6);
    expect(listTop - groundBottom).toBeGreaterThanOrEqual(100);
  });

  // The lead's question of Dec 10, 2026, 10:13 PM (the deputy's note n3912): the band crosses no other words.
  it('the loading line\'s ground crosses no other words on a page of 1280 by 720: the tell above it, of one line or of two, and what stands on the page\'s foot; by the style\'s own numbers', () => {
    const px = (text: string): number => { const m = /^(\d+(?:\.\d+)?)px$/.exec(text); expect(m, text).not.toBeNull(); return Number(m![1]); };
    const lineOf = (font: string): number => { const m = /^(\d+)px\/(\d+(?:\.\d+)?) /.exec(font); expect(m, font).not.toBeNull(); return Number(m![1]) * Number(m![2]); };
    const HEIGHT = 720;
    const [loading, hint] = [ruleOf('loading'), ruleOf('hint')];
    const bandTop = (Number(/^(\d+)%$/.exec(loading.top)![1]) / 100) * HEIGHT;
    expect(bandTop).toBeCloseTo(86.4, 6);
    // The tell hangs from the page's top: its `top`, its padding above and below, its lines.
    const tellBottom = (lines: number): number => px(hint.top) + 2 * px(hint.padding.split(' ')[0]) + lines * lineOf(hint.font);
    expect(tellBottom(1)).toBeCloseTo(62.4, 6);
    expect(tellBottom(2)).toBeCloseTo(84.8, 6);
    expect(bandTop - tellBottom(1)).toBeGreaterThanOrEqual(20);
    expect(tellBottom(2)).toBeLessThan(bandTop);
    // The list, the start panel and the stats line stand on the page's foot: each is held by its `bottom` and
    // by no `top`, so each grows upward from there, and the band hangs in the page's top fifth.
    for (const id of ['keys', 'startPanel', 'stats']) {
      const rule = ruleOf(id);
      expect(rule.bottom, id).toMatch(/^(0|\d+px)$/);
      expect(rule.top, id).toBeUndefined();
      expect(rule.inset, id).toBeUndefined();
    }
    const bandBottom = bandTop + 2 * px(loading.padding.split(' ')[0]) + lineOf(loading.font);
    expect(bandBottom).toBeCloseTo(141.4, 6);
    expect(bandBottom).toBeLessThanOrEqual(HEIGHT / 5);
  });
});

// The deputy's note n3935 of Dec 10, 2026: tests/core/page.test.mjs, "a desktop walks the world ...", holds that
// the list on the page, line by line, is what the page tells of the desktop's keys (info().world.device.keys);
// it got 21 lines for 13 once the list was laid inside its panel. So what the page tells is the list as the panel
// lays it, the very lines of `#keys`: no row lost, none added, the rows of the device's own list in their order.
describe('what the page tells of the desktop\'s keys is the list as its panel lays it', () => {
  const rows = keyLines();
  const told = listInPanel(rows);

  it('shows how to stow and retrieve the machete on the second line of the main hand and in the guide', () => {
    const key = 'Left mouse button';
    const first = 'or F: close the main hand to grab or use. Tap again to open.';
    const next = 'Stand, tap R, look fully down (K). F: stow/take machete';
    const row = rows.find(line => line.startsWith(key + ' '))!;
    expect(listInPanel([row])).toEqual([key.padEnd(36) + first, ' '.repeat(36) + next]);
    const words = row.slice(key.length).trim();
    const guide = readFileSync(resolve(ROOT, 'README.md'), 'utf8');
    const entry = guide.split(/\r?\n/).find(line => line.startsWith(`| ${key} | `));
    expect(entry).toBe(`| ${key} | ${words[0].toUpperCase()}${words.slice(1)}. |`);
  });

  it('shows how to stow and retrieve the lantern on one R line and in the desktop guide', () => {
    const row = rows.find(line => line.startsWith('R '))!;
    expect(told).toContain(row);
    const words = row.slice(1).trim().toLowerCase();
    expect(words).toMatch(/reset.*hands.*stand.*fully down.*\bg\b.*stow.*take.*lantern/);
    const guide = readFileSync(resolve(ROOT, 'README.md'), 'utf8').toLowerCase();
    expect(guide).toContain(`| r | ${words}. |`);
  });

  it('the page tells the laid lines, by the same laying as the list it shows', () => {
    expect(page).toMatch(/\{ name: 'desktop', used: desktop\.touched, keys: listInPanel\(keyLines\(\)\) \}/);
    // The rows as they come are told nowhere on that line any more.
    expect(page).not.toMatch(/keys: keyLines\(\)/);
  });

  it('the lines told are the first lines of the list shown, one for one, with the pause line after them on a visitor\'s page', () => {
    const shownLive = listInPanel([...rows, PAUSE_LINE]);
    const shownOther = listInPanel([...rows]);
    expect(shownOther).toEqual(told);
    expect(shownLive.slice(0, told.length)).toEqual(told);
    expect(shownLive.slice(told.length)).toEqual(listInPanel([PAUSE_LINE]));
    // More lines than rows: at least one row is broken, and the count the page case met is this one.
    expect(rows.length).toBe(13);
    expect(told.length).toBe(21);
  });

  it('every row of the device\'s own list is told whole and in its order: a line that begins a row begins at the edge, a line that carries one on is indented', () => {
    const words = (text: string): string[] => text.split(/\s+/).filter((w) => w !== '');
    let at = 0;
    for (const row of rows) {
      expect(told[at], row).toMatch(/^\S/);
      const got: string[] = [told[at]];
      at += 1;
      while (at < told.length && /^\s/.test(told[at])) { got.push(told[at]); at += 1; }
      expect(words(got.join(' ')), row).toEqual(words(row));
      if (row.length <= KEY_LIST_WIDTH) expect(got).toEqual([row]);
    }
    expect(at).toBe(told.length);
  });
});

import { pageKeyList } from '../../src/capture/key-list.ts';
import { PAGE_KEYS_WORDS } from '../../src/copy.ts';

describe('the desktop list in a short window', () => {
  it('reserves the tell, the foot for the guide and a narrow offered panel, without cutting the wide list', () => {
    const list = ruleOf('keys'), guide = ruleOf('keyGuide'), panel = ruleOf('startPanel');
    expect(list['max-height']).toBe('calc(100% - max(var(--keys-head), var(--tell-space, 0px)) - var(--keys-foot) - 44px)');
    expect(list['overflow-y']).toBe('auto');
    expect(html).toContain('--keys-foot: max(var(--keys-lift), var(--stats-space, 0px))');
    expect(list['margin-bottom']).toBe('var(--keys-foot)');
    expect(guide.bottom).toBe('var(--keys-foot)');
    expect(guide.font).toContain('/24px ');
    expect(list.font).toMatch(/^12px\/1\.5 /);
    for (const part of [list, guide]) expect(part['pointer-events']).toBe('none');
    const normal = /body \{ --keys-head: (\d+)px; --keys-lift: 0px;/.exec(html)!;
    const phone = /@media \(max-width: (\d+)px\) \{\s*body \{ --keys-head: (\d+)px;/.exec(html)!;
    const offered = /@media \(max-width: (\d+)px\) \{\s*body:has\(#startPanel:not\(\[hidden\]\)\) \{ --keys-lift: (\d+)px;/.exec(html)!;
    const foot = parseFloat(list.bottom) + 2 * parseFloat(list.padding);
    expect(foot).toBe(44);
    for (const [w, h, tellBottom] of [[560, 320, 84.8], [640, 360, 84.8], [390, 844, 107.2], [1280, 720, 84.8]]) {
      const head = w <= Number(phone[1]) ? Number(phone[2]) : Number(normal[1]);
      const lift = w <= Number(offered[1]) ? Number(offered[2]) : 0;
      expect(head).toBeGreaterThan(tellBottom);
      expect(h - head - lift - foot).toBeGreaterThanOrEqual(3 * 18);
      if (w === 1280) {
        expect(lift).toBe(0);
        expect(h - head - foot).toBeGreaterThanOrEqual(22 * 18);
      } else expect(lift).toBeGreaterThan(parseFloat(panel.bottom) + parseFloat(panel.height));
    }
    expect(html).toContain('<pre id="keys" hidden></pre>\n    <div id="keyGuide" hidden></div>');
    expect(html).toContain('#keys:focus-visible');
    expect(PAGE_KEYS_WORDS).toMatch(/H .*Page Up\/Down.*Home\/End/);
    expect(page).toContain("if (mode === 'live' && guide) guideKeyList(");
  });

  it('pages with overlap from play or from the list, but never claims a key from a field, cover or fitting list', () => {
    const body = { isContentEditable: false }, canvas = {} as HTMLElement;
    let focused = true, blocked = false;
    const list = {
      ownerDocument: { body, hasFocus: () => focused }, hidden: false, inert: false,
      scrollTop: 0, clientHeight: 100, scrollHeight: 264,
    } as unknown as HTMLElement;
    const key = (name: string, extra: object = {}) => {
      let claimed = false;
      const event = { key: name, target: body, preventDefault: () => { claimed = true; }, ...extra };
      pageKeyList(event as unknown as KeyboardEvent, list, canvas, () => blocked);
      return [claimed, list.scrollTop];
    };
    expect(key('PageDown')).toEqual([true, 75]);
    expect(key('PageDown', { target: canvas, repeat: true })).toEqual([true, 150]);
    expect(key('PageDown', { target: list })).toEqual([true, 164]);
    expect(key('PageUp')).toEqual([true, 89]);
    expect(key('End')).toEqual([true, 164]);
    expect(key('Home')).toEqual([true, 0]);
    expect(key('h')).toEqual([false, 0]);
    for (const extra of [{ target: { tagName: 'INPUT' } }, { target: { tagName: 'BUTTON' } }, { isComposing: true },
      { keyCode: 229 }, { defaultPrevented: true }, { ctrlKey: true }, { altKey: true }, { metaKey: true }, { shiftKey: true }]) {
      expect(key('End', extra)).toEqual([false, 0]);
    }
    body.isContentEditable = true;
    expect(key('End')).toEqual([false, 0]);
    body.isContentEditable = false;
    focused = false;
    expect(key('End')).toEqual([false, 0]);
    focused = true;
    blocked = true;
    expect(key('End')).toEqual([false, 0]);
    blocked = false;
    list.inert = true;
    expect(key('End')).toEqual([false, 0]);
    list.inert = false;
    list.hidden = true;
    expect(key('End')).toEqual([false, 0]);
    list.hidden = false;
    Object.assign(list, { clientHeight: list.scrollHeight });
    expect(key('End')).toEqual([false, 0]);
  });
});

import { vi } from 'vitest';
import { guideKeyList } from '../../src/capture/key-list.ts';
import { WALK_KEYS_WORDS } from '../../src/copy.ts';

/** Drive the installed guide, including its real key listener. Session changes
 * do not send either observer a notification. */
function pagingDesk() {
  const events = {
    resize: () => {}, change: () => {}, refresh: () => {},
    key: (_event: KeyboardEvent) => {},
  };
  const state = { covered: false, session: false, blurs: 0, listeners: 0 };
  const attrs = new Map<string, string>();
  const doc = {
    body: {}, activeElement: null as unknown, hasFocus: () => true, getElementById: () => null,
    defaultView: { addEventListener(name: string, run: (event: KeyboardEvent) => void) {
      expect(name).toBe('keydown');
      state.listeners++;
      events.key = run;
    } },
  };
  const list = {
    ownerDocument: doc, hidden: false, inert: false, tabIndex: -1, textContent: 'one\ntwo',
    clientHeight: 60, scrollHeight: 150, scrollTop: 0,
    setAttribute: (key: string, value: string) => attrs.set(key, value),
    removeAttribute: (key: string) => attrs.delete(key),
    blur() { state.blurs++; doc.activeElement = doc.body; },
  };
  const guide = { id: 'keyGuide', hidden: true, textContent: '' };
  const canvas = { parentElement: {} };
  vi.stubGlobal('ResizeObserver', class {
    constructor(run: (entries: unknown[]) => void) { events.resize = () => run([]); }
    observe() {}
  });
  vi.stubGlobal('MutationObserver', class {
    constructor(run: () => void) { events.change = run; }
    observe() {}
  });
  try {
    guideKeyList(list as unknown as HTMLElement, guide as unknown as HTMLElement, canvas as unknown as HTMLElement,
      () => state.covered || state.session, (update) => { events.refresh = update; });
  } finally {
    vi.unstubAllGlobals();
  }
  const check = (on: boolean) => {
    expect([guide.hidden, list.tabIndex, attrs.get('aria-describedby')]).toEqual([!on, on ? 0 : -1, on ? guide.id : undefined]);
    expect(list.textContent).toBe('one\ntwo');
    expect(guide.textContent).toBe(PAGE_KEYS_WORDS);
    expect([attrs.get('role'), attrs.get('aria-label')]).toEqual(['region', WALK_KEYS_WORDS]);
  };
  return { events, state, list, doc, check };
}

it('offers the guide, description and Tab only for a visible, uncovered list with more to read', () => {
  const { list, events, state, check } = pagingDesk();
  check(true);
  list.hidden = true;
  events.change();
  check(false);
  list.hidden = false;
  list.inert = true;
  events.change();
  check(false);
  list.inert = false;
  state.covered = true;
  events.change();
  check(false);
  state.covered = false;
  events.change();
  check(true);
  for (const height of [0, 150, 160, 149]) {
    list.clientHeight = height;
    events.resize();
    check(height === 149);
  }
  expect(state.blurs).toBe(0);
});

it('refreshes without a resize on session entry, end and repeated leave, releasing only the focused list', () => {
  const { list, events, state, doc, check } = pagingDesk();
  const end = () => {
    let taken = false;
    events.key({ key: 'End', target: doc.body, preventDefault() { taken = true; } } as unknown as KeyboardEvent);
    return [taken, list.scrollTop];
  };
  doc.activeElement = list;
  events.refresh();
  expect(doc.activeElement).toBe(list);
  state.session = true;
  events.refresh();
  check(false);
  expect(state.blurs).toBe(1);
  expect(end()).toEqual([false, 0]);
  const other = { tagName: 'BUTTON' };
  doc.activeElement = other;
  state.session = false;
  events.refresh();
  check(true);
  events.refresh();
  check(true);
  expect(end()).toEqual([true, 90]);
  state.session = true;
  events.refresh();
  check(false);
  expect(doc.activeElement).toBe(other);
  expect([state.blurs, state.listeners]).toEqual([1, 1]);
});

it('wires only the live guide, refreshing after successful entry, either end action and explicit leave', () => {
  expect(page).toContain('let refreshKeyList: () => void = () => undefined;');
  expect(page).toContain("if (mode === 'live' && guide) guideKeyList(list, guide, canvas!, () => session !== null || o.covered?.() === true,");
  expect(page).toContain('(update) => { refreshKeyList = update; });');
  expect(page.indexOf('const afterSession = sessionLeft;')).toBeGreaterThan(page.indexOf('sessionLeft = () => {'));
  expect(page).toMatch(/const afterSession = sessionLeft;\s*sessionLeft = \(\) => \{\s*afterSession\(\);\s*refreshKeyList\(\);\s*\};\s*const enterHeadset =/);
  expect(page).toMatch(/session = await enterSession\([^\n]+\(\) => \{ session = null; sessionLeft\(\); \}, mainSideAsked\(\)\);\s*refreshKeyList\(\);/);
  expect(page).toMatch(/if \(session\) await session\.leave\(\);\s*session = null;\s*refreshKeyList\(\);\s*return \{ inSession: false \};/);
});

it('gives a notice priority between ticks and returns only the current hint when H allows it', () => {
  // Both guards need preceding siblings, not adjacent ones. Keep alert and status distinct.
  expect(html).toMatch(/<pre id="notice" hidden role="alert"><\/pre>\s*<pre id="keys" hidden><\/pre>\s*<div id="keyGuide" hidden><\/div>\s*<div id="hint" hidden role="status"><\/div>/);
  expect(ruleOf('hint').display).toBeUndefined();
  expect(html).toMatch(/#hint\[hidden\][^{]*\{ display: none; \}/);
  const rules = [...html.matchAll(/^\s*([^{}\n]+ ~ #hint:not\(\[hidden\]\)) \{([^{}]+)\}/gm)];
  expect(rules).toHaveLength(1);
  expect(rules[0][2].trim()).toBe('display: none;');
  const selectors = rules[0][1].trim().split(/,\s*/);
  expect(selectors).toEqual(['#notice:not([hidden]) ~ #hint:not([hidden])', '#keys[hidden] ~ #hint:not([hidden])']);

  // Read the two sibling conditions from the rule. Hold the hint's own flag
  // fixed while the notice and list change, as when no new tick can arrive.
  const hidden: Record<string, boolean> = { notice: true, keys: false, hint: false };
  const shown = () => !hidden.hint && !selectors.some((selector) => {
    const [, id, condition] = /^#(\w+)(\S+) ~ /.exec(selector)!;
    return condition === '[hidden]' ? hidden[id] : !hidden[id];
  });
  expect(shown()).toBe(true);
  hidden.notice = false;
  expect(shown()).toBe(false);
  hidden.keys = true;
  expect(shown()).toBe(false);
  hidden.keys = false;
  expect(shown()).toBe(false);
  hidden.notice = true;
  expect(shown()).toBe(true);
  hidden.notice = false;
  hidden.keys = true;
  hidden.notice = true;
  expect(shown()).toBe(false);
  hidden.keys = false;
  expect(shown()).toBe(true);
  hidden.hint = true;
  expect(shown()).toBe(false);
});

describe('choosing a hand and adjusting reach', () => {
  const rows = keyLines();
  const wheel = rows.find(row => row.startsWith('Mouse wheel '))!;
  const words = wheel.slice('Mouse wheel'.length).trim();

  it('keeps hand selection and reach direction on two separate lines of the key list', () => {
    const lines = listInPanel([wheel]);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^Mouse wheel +adjusts reach\. Tap E for the main hand or Q for the other\.$/);
    expect(lines[1].trim()).toBe('Tap M to reach farther or N to pull the hand nearer');
    const indent = wheel.indexOf(words);
    for (const line of lines) expect(line.slice(indent).length).toBeLessThanOrEqual(60);
    expect(rows).toHaveLength(13);
    expect(listInPanel(rows)).toHaveLength(21);
  });

  it('matches the guide and explains which hand the wheel moves and why to tap again', () => {
    const guide = readFileSync(resolve(ROOT, 'README.md'), 'utf8');
    expect(guide).toContain(`| Mouse wheel | ${words[0].toUpperCase()}${words.slice(1)}. |`);
    expect(guide).toContain('The mouse wheel adjusts the reach of the last hand you aimed.');
    expect(guide).toContain('tap E or Q and release it.');
    expect(guide).toContain('Tap M or N once per step. Holding either key does not repeat the movement.');
  });
});

import { writeDesktopHint } from '../../src/capture/key-list.ts';

describe('writing the desktop hint between ticks', () => {
  function fixture() {
    let text = '', hidden = true;
    const writes: string[] = [];
    const hint = {
      get textContent() { return text; },
      set textContent(value: string) { writes.push('text'); text = value; },
      get hidden() { return hidden; },
      set hidden(value: boolean) { writes.push('hidden'); hidden = value; },
    };
    const tick = (line: string | null, ...expected: string[]) => {
      writes.length = 0;
      writeDesktopHint(hint, line);
      expect(writes).toEqual(expected);
      expect(hint.textContent).toBe(line ?? '');
      expect(hint.hidden).toBe(line === null);
    };
    return { hint, tick };
  }

  it('changes text before visibility and leaves a steady sentence or gap untouched', () => {
    const { tick } = fixture();
    tick(null);
    tick('Take the lantern.', 'text', 'hidden');
    tick('Take the lantern.');
    tick('Cut the vines.', 'text');
    tick(null, 'text', 'hidden');
    tick(null);
    tick('Cut the vines.', 'text', 'hidden');
  });

  it('repairs just the property changed elsewhere, even when the requested line has not changed', () => {
    const { hint, tick } = fixture();
    const line = 'Take the lantern.';
    tick(line, 'text', 'hidden');
    hint.textContent = 'Other words.';
    tick(line, 'text');
    hint.hidden = true;
    tick(line, 'hidden');
    tick(null, 'text', 'hidden');
    hint.textContent = line;
    tick(null, 'text');
    hint.hidden = false;
    tick(null, 'hidden');
  });

  it('hides only for null, not for an empty sentence', () => {
    const { tick } = fixture();
    tick('', 'hidden');
    tick('');
    tick(null, 'hidden');
  });

  it('passes the page-gated line to the writer without a second assignment', () => {
    expect(page).toMatch(/if \(hint\) \{\s*const line = onPage \? words : null;\s*writeDesktopHint\(hint, line\);\s*\}/);
    expect(page).not.toMatch(/\bhint\.(textContent|hidden)\s*=(?!=)/);
  });
});
