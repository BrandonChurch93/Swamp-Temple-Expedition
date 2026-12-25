// The visitor's first view (src/capture/first-view.ts; kit/02-SUBJECT.md, The page; the lead's word SP-2 of
// Dec 14, 2026), by text and by numbers. No page is opened and nothing is drawn: the page's own cases stand in
// tests/core/first-view-page.test.mjs. What is held here, by name:
//   - where the first view stands: at every address but one that holds a word the page itself reads;
//   - the list of those words is every word src/ reads from the address, no more and no fewer (read from src/);
//   - every address the tests and the tools open is wholly plain or holds a word of the list (read from their text);
//   - a phone or a tablet is told by two facts of the screen, and a browser that has not answered within the
//     bound is taken as one that offers no session;
//   - the first view's states on a document of this file: no press before the world is ready, the cover gone at
//     the press and not before, the session asked from the press where one is offered, the panels and Escape;
//   - index.html: one h1, Begin with aria-disabled and no disabled attribute, every new part empty of words, the
//     sizes of the buttons, nothing that moves or fades, no new colour, and by numbers the letters against their
//     ground at 4.5 to 1 or more and the focus outline at 3 to 1 or more;
//   - How to move: the headset's lines say the sides src/capture/hand-side.ts gives.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ADDRESS_WORDS, FIRST_VIEW_IDS, FirstView, SESSION_ANSWER_MS, TOUCH_ALONE, UNDER_FIRST_VIEW, answeredWithin, firstViewStands, howToMoveLines, touchAlone,
} from '../../src/capture/first-view.ts';
import type { FirstViewDoors } from '../../src/capture/first-view.ts';
import * as copy from '../../src/copy.ts';
import { MAIN_HAND_SIDE as MAIN_HAND, OTHER_HAND_SIDE as OTHER_HAND } from '../../src/capture/hand-side.ts';
// @ts-expect-error a plain module of the tools' kind, with no types of its own
import { addressesOpened, countOf } from './first-view-addresses.mjs';
import { MODEL_SILENCE_MS, firstModelBytes } from '../../src/capture/loading.ts';
import { WalkModelReads } from '../../src/capture/loading.ts';
import { visibleWalkTime } from '../../src/capture/realtime.ts';
import { graphicsFrame } from '../../src/capture/frame-times.ts';
import type { BuiltModel } from '../../src/core/draw.ts';
import { ModelsDrawer } from '../../src/core/models.ts';
import { vi } from 'vitest';
import { guideKeyList } from '../../src/capture/key-list.ts';
import { desktopKeyAllowed } from '../../src/capture/desktop.ts';

const ROOT = resolve(__dirname, '..', '..');
const read = (...parts: string[]): string => readFileSync(resolve(ROOT, ...parts), 'utf8');
const html = read('index.html');

/** Every .ts file under a folder that is no test and no declaration. */
function sourcesUnder(folder: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(folder).sort()) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) found.push(...sourcesUnder(path));
    else if (name.endsWith('.ts') && !name.includes('.test.') && !name.endsWith('.d.ts')) found.push(path);
  }
  return found;
}

/** A source's text with its comments taken away, row for row. */
function withoutComments(text: string): string {
  return text.split('\n').map((line) => (/^\s*(\/\/|\*|\/\*)/.test(line) ? '' : line)).join('\n');
}

describe('where the first view stands', () => {
  it('stands at an address that is wholly plain', () => {
    for (const search of ['', '?', '?&', '?=']) expect(firstViewStands(search, ADDRESS_WORDS), `"${search}"`).toBe(true);
  });

  it('stands at an address with one stray word, as a shared link gains one', () => {
    for (const search of ['?fbclid=IwAR0abc', '?utm_source=share', '?ref=mode', '?MODE=live', '?Mode=capture', '?modes=live', '?x', '?utm_source=a&utm_medium=b&fbclid=c']) {
      expect(firstViewStands(search, ADDRESS_WORDS), `"${search}"`).toBe(true);
    }
  });

  it('does not stand at an address with one word of the page, whatever the word holds', () => {
    for (const word of ADDRESS_WORDS) {
      expect(firstViewStands(`?${word}=1`, ADDRESS_WORDS), word).toBe(false);
      expect(firstViewStands(`?${word}`, ADDRESS_WORDS), `${word} alone`).toBe(false);
      expect(firstViewStands(`?${word}=`, ADDRESS_WORDS), `${word} empty`).toBe(false);
    }
    expect(firstViewStands('?mode=live', ADDRESS_WORDS)).toBe(false);
    expect(firstViewStands('?mode=nothing-known', ADDRESS_WORDS)).toBe(false);
  });

  it('does not stand at an address with a word of the page beside a stray word, in either order', () => {
    expect(firstViewStands('?fbclid=IwAR0abc&mode=live', ADDRESS_WORDS)).toBe(false);
    expect(firstViewStands('?mode=live&fbclid=IwAR0abc', ADDRESS_WORDS)).toBe(false);
    expect(firstViewStands('?utm_source=share&stats=1&utm_medium=b', ADDRESS_WORDS)).toBe(false);
  });

  it('is said from the search text and the list handed in, and from nothing else', () => {
    expect(firstViewStands('?mode=live', [])).toBe(true);
    expect(firstViewStands('?fbclid=1', ['fbclid'])).toBe(false);
    expect(firstViewStands('mode=live', ['mode'])).toBe(false);
  });
});

describe('the list of the page\'s own address words', () => {
  /** The words of constants that name an address word, by the constant's name: every `export const X = '...'` of src/. */
  const constants = new Map<string, string>();
  const sources = sourcesUnder(resolve(ROOT, 'src'));
  for (const path of sources) {
    for (const made of withoutComments(readFileSync(path, 'utf8')).matchAll(/\bconst ([A-Z][A-Z0-9_]*) = '([^']*)';/g)) constants.set(made[1], made[2]);
  }

  /** Every word src/ reads from the address, each with the files that read it. */
  const readBySrc = new Map<string, string[]>();
  const unread: string[] = [];
  /** The files that build a reader of the address, and how each reads it. */
  const readers: string[] = [];
  for (const path of sources) {
    const file = relative(ROOT, path).split('\\').join('/');
    const text = withoutComments(readFileSync(path, 'utf8'));
    if (!text.includes('new URLSearchParams(')) continue;
    readers.push(file);
    // The names the reader goes by in this file: the reader built in place, and each constant it is kept in.
    const names = ['new URLSearchParams\\([^()]*\\)', ...[...text.matchAll(/\bconst (\w+) = new URLSearchParams\(/g)].map((m) => `\\b${m[1]}`)];
    for (const name of names) {
      for (const asked of text.matchAll(new RegExp(`${name}\\.(get|has|getAll)\\(([^()]*)\\)`, 'g'))) {
        const handed = asked[2].trim();
        const written = /^'([^']*)'$/.exec(handed);
        const word = written ? written[1] : constants.get(handed);
        if (word === undefined) unread.push(`${file}: ${asked[0]}`);
        else readBySrc.set(word, [...(readBySrc.get(word) ?? []), file]);
      }
    }
  }

  it('finds the readers of the address in src/: the interface, the loading line, the catch-up and the first view itself', () => {
    expect(readers).toEqual(['src/capture/catch-up.ts', 'src/capture/first-view.ts', 'src/capture/interface.ts', 'src/capture/loading.ts']);
    // The first view reads no word of its own: it asks the address for the names it holds, and that is all.
    const own = withoutComments(read('src', 'capture', 'first-view.ts'));
    expect(own.match(/new URLSearchParams\(/g)).toHaveLength(1);
    expect(own).toContain('new URLSearchParams(search).keys()');
    // No word is read in a way this test cannot follow.
    expect(unread).toEqual([]);
  });

  it('no file of src/ reads the address by another door: location.search goes to the three readers alone, and no text of an address is searched', () => {
    const takers: string[] = [];
    for (const path of sources) {
      const file = relative(ROOT, path).split('\\').join('/');
      const text = withoutComments(readFileSync(path, 'utf8'));
      for (const row of text.split('\n')) if (/\blocation\.search\b|\bsearchParams\b/.test(row)) takers.push(`${file}: ${row.trim()}`);
    }
    const allowed = [
      /^src\/capture\/interface\.ts: const params = new URLSearchParams\(location\.search\);$/,
      /^src\/capture\/interface\.ts: const catchUp = catchUpOf\(location\.search, /,
      /^src\/main\.ts: if \(!firstViewStands\(location\.search, ADDRESS_WORDS\)\) return null;$/,
      /^src\/main\.ts: if \(!loadingShown\(location\.search\)\) loaded\(\);$/,
      /^src\/main\.ts: if \(ready && loadingShown\(location\.search\)\) firstFrameAfter\(/,
    ];
    expect(takers.filter((row) => !allowed.some((one) => one.test(row)))).toEqual([]);
    expect(takers).toHaveLength(allowed.length);
  });

  it('is every word src/ reads from the address, no more and no fewer', () => {
    expect([...readBySrc.keys()].sort()).toEqual([...ADDRESS_WORDS].sort());
    expect(new Set(ADDRESS_WORDS).size).toBe(ADDRESS_WORDS.length);
    expect(ADDRESS_WORDS.length).toBeGreaterThan(0);
  });
});

describe('the addresses the tests and the tools open', () => {
  const named = { PART_WORD: 'part', LOOK_WORD: 'look', WORDS_WORD: 'words', TURN_WORD: 'turn', TAKE_WORD: 'take', CATCH_UP_WORD: 'catchup' };
  const places = addressesOpened(ADDRESS_WORDS, named) as { file: string; row: number; door: string; handed: string; told: string }[];

  it('the constants the reader knows as computed keys hold the words it takes them for', () => {
    const texts = ['src/capture/interface.ts', 'src/capture/headset.ts', 'src/capture/handed.ts', 'src/capture/catch-up.ts'].map((file) => read(...file.split('/'))).join('\n');
    for (const [name, word] of Object.entries(named)) expect(texts, name).toContain(`export const ${name} = '${word}';`);
  });

  it('are found: the reader meets the doors of the page tests and the tools', () => {
    const count = countOf(places) as Record<string, number>;
    expect(count['page word'] ?? 0).toBeGreaterThan(0);
    expect(count.plain ?? 0).toBeGreaterThan(0);
    for (const file of ['tests/core/page.test.mjs', 'tools/lib/capture.mjs', 'tools/hostcheck.mjs']) expect(places.some((place) => place.file === file), file).toBe(true);
  });

  it('are each wholly plain or hold a word of the list: no address of stray words alone, and none that cannot be read', () => {
    const wrong = places.filter((place) => place.told === 'stray' || place.told === 'unread').map((place) => `${place.told}: ${place.file}:${place.row} ${place.door}(${place.handed})`);
    expect(wrong).toEqual([]);
  });

  it('where a name is handed to a door and the same file writes it out, the object written out is read too', () => {
    const page = places.filter((place) => place.file === 'tests/core/page.test.mjs');
    for (const name of ['WORLD', 'address', 'query']) {
      expect(page.some((place) => place.door === 'openAt' && place.handed === name), `openAt(${name})`).toBe(true);
      const written = page.filter((place) => place.door === `const ${name}`);
      expect(written.length, `const ${name}`).toBeGreaterThan(0);
      for (const place of written) expect(place.told, `${place.file}:${place.row}`).toBe('page word');
    }
  });

  it('the one door of the tools always names the mode, and the page tests\' door of the world too', () => {
    expect(read('tools', 'lib', 'capture.mjs')).toContain('const params = new URLSearchParams({ mode, ...(tier ? { tier } : {}), ');
    expect(read('tests', 'core', 'page.test.mjs')).toContain('await openAt({ mode: \'capture\', tier: \'rough\', scene: \'world\', ...query }, undefined, SIZE, site);');
  });
});

describe('a phone or a tablet', () => {
  it('is told by two facts of the screen together: it is touched, and it has no mouse', () => {
    expect(TOUCH_ALONE).toEqual(['(hover: none)', '(pointer: coarse)']);
    const asked: string[] = [];
    expect(touchAlone((query) => { asked.push(query); return true; })).toBe(true);
    expect(asked).toEqual([...TOUCH_ALONE]);
    expect(touchAlone(() => false)).toBe(false);
    for (const one of TOUCH_ALONE) expect(touchAlone((query) => query !== one), `all but ${one}`).toBe(false);
  });

  it('a browser that has not said within the bound whether it offers a session is taken as one that offers none', async () => {
    expect(SESSION_ANSWER_MS).toBe(2000);
    const waits: { run: () => void; ms: number }[] = [];
    const later = (run: () => void, ms: number): void => { waits.push({ run, ms }); };
    // Never answered: the bound answers.
    const silent = answeredWithin(new Promise<boolean>(() => undefined), SESSION_ANSWER_MS, false, later);
    expect(waits.map((wait) => wait.ms)).toEqual([SESSION_ANSWER_MS]);
    waits[0].run();
    expect(await silent).toBe(false);
    // Answered in time: the answer stands, and the bound running out after it changes nothing.
    const quick = answeredWithin(Promise.resolve(true), SESSION_ANSWER_MS, false, later);
    expect(await quick).toBe(true);
    waits[1].run();
    expect(await quick).toBe(true);
    // The ask itself failed: none is offered.
    expect(await answeredWithin(Promise.reject(new Error('no answer')), SESSION_ANSWER_MS, false, later)).toBe(false);
    // An answer that comes after the bound does not turn it.
    let late: (yes: boolean) => void = () => undefined;
    const slow = answeredWithin(new Promise<boolean>((answer) => { late = answer; }), SESSION_ANSWER_MS, false, later);
    waits[3].run();
    late(true);
    expect(await slow).toBe(false);
  });

  it('the page asks the bound of the window\'s own timer and of no clock (src/main.ts)', () => {
    const main = read('src', 'main.ts');
    expect(main).toContain('SESSION_ANSWER_MS, false, (run, ms) => setTimeout(run, ms))');
    expect(main).toContain('touchAlone((query) => window.matchMedia(query).matches) && !(await offered)');
  });
});

// A document of this file: parts by their ids, each with what the first view sets and asks. No browser.
class Part {
  hidden = false;
  textContent = '';
  checked = false;
  alt = '';
  src = '';
  readonly attributes = new Map<string, string>();
  readonly heard = new Map<string, ((e: unknown) => void)[]>();
  private readonly doc: Doc;
  readonly id: string;
  constructor(doc: Doc, id: string) { this.doc = doc; this.id = id; }
  setAttribute(name: string, value: string): void { this.attributes.set(name, value); }
  getAttribute(name: string): string | null { return this.attributes.get(name) ?? null; }
  removeAttribute(name: string): void { this.attributes.delete(name); }
  addEventListener(kind: string, run: (e: unknown) => void): void { this.heard.set(kind, [...(this.heard.get(kind) ?? []), run]); }
  focus(): void { this.doc.focused = this.id; }
  /** A press, or a change, as the browser sends it. */
  send(kind: string): void { for (const run of this.heard.get(kind) ?? []) run({ type: kind }); }
}
class Doc {
  focused: string | null = null;
  readonly parts = new Map<string, Part>();
  readonly keys = new Map<string, ((e: unknown) => void)[]>();
  readonly defaultView = {
    addEventListener: (kind: string, run: (e: unknown) => void, capture?: boolean): void => {
      if (capture !== true) throw new Error('the first view hears keys before the walk does: in the capture phase');
      this.keys.set(kind, [...(this.keys.get(kind) ?? []), run]);
    },
  };
  constructor(ids: readonly string[]) { for (const id of ids) this.parts.set(id, new Part(this, id)); }
  getElementById(id: string): Part | null { return this.parts.get(id) ?? null; }
  at(id: string): Part {
    const part = this.parts.get(id);
    if (!part) throw new Error(`no part ${id}`);
    return part;
  }
  /** A key, as the window hears it first. Answers whether the first view stopped it on its way to the walk. */
  key(kind: 'keydown' | 'keyup', key: string): boolean {
    let stopped = false;
    for (const run of this.keys.get(kind) ?? []) run({ type: kind, key, stopPropagation: () => { stopped = true; } });
    return stopped;
  }
}

/** A first view on a document of this file, as index.html stands before any script: Begin cannot be pressed, the session's parts and the panels are hidden. */
function stood(over: Partial<FirstViewDoors> = {}): { doc: Doc; view: FirstView; calls: string[] } {
  const ids = FIRST_VIEW_IDS;
  const doc = new Doc([...Object.values(ids), ...UNDER_FIRST_VIEW]);
  for (const id of [ids.view, ids.still, ids.sentence, ids.session, ids.howPanel, ids.creditsPanel]) doc.at(id).hidden = true;
  for (const id of [ids.begin, ids.onScreen]) {
    doc.at(id).setAttribute('aria-disabled', 'true');
    doc.at(id).setAttribute('aria-describedby', 'loading');
  }
  for (const id of [ids.how, ids.credits]) doc.at(id).setAttribute('aria-expanded', 'false');
  const calls: string[] = [];
  const view = new FirstView(doc as unknown as Document, {
    name: 'The name of the piece', still: null, keyLines: ['W  forward', 'P  pause'], credits: ['A heading', 'a row'], smooth: false,
    uncover: () => { calls.push('uncover'); },
    enterSession: () => { calls.push('enterSession'); return Promise.resolve(true); },
    pressed: () => { calls.push('pressed'); },
    setSmooth: (on) => { calls.push(`setSmooth ${on}`); },
    ...over,
  });
  view.stand();
  return { doc, view, calls };
}

describe('the first view\'s states', () => {
  const ids = FIRST_VIEW_IDS;

  function expectStarts(doc: Doc, state: 'loading' | 'ready' | 'entering'): void {
    for (const id of [ids.begin, ids.onScreen]) {
      expect(doc.at(id).getAttribute('aria-disabled'), id).toBe(state === 'ready' ? 'false' : 'true');
      expect(doc.at(id).getAttribute('aria-describedby'), id).toBe(state === 'loading' ? 'loading' : null);
      expect(doc.at(id).getAttribute('disabled'), id).toBe(null);
    }
  }

  function deferred() {
    const doc = new Doc([...Object.values(ids), ...UNDER_FIRST_VIEW]);
    for (const id of [ids.view, ids.still, ids.sentence, ids.session, ids.howPanel, ids.creditsPanel]) doc.at(id).hidden = true;
    const view = new FirstView(doc as unknown as Document, {
      name: 'Walk', still: 'page/landing.webp', keyLines: [], credits: [], smooth: false,
      uncover() {}, enterSession: async () => false, pressed() {}, setSmooth() {},
    });
    view.stand(true);
    expect(doc.at(ids.view).hidden).toBe(false);
    expect(doc.at(ids.still).hidden).toBe(false);
    expect(doc.at(ids.still).alt).toBe(copy.STILL_ALT_WORDS);
    expect(doc.at(ids.controls).hidden).toBe(true);
    expect(doc.focused).toBeNull();
    return { doc, view };
  }

  it('shows the controls once, whether admitted directly or restarting after the phone sentence', () => {
    for (const restart of [false, true]) {
      const { doc, view } = deferred();
      if (restart) {
        view.elsewhere();
        view.showControls();
        expect(doc.at(ids.controls).hidden).toBe(true);
        expect(doc.focused).toBeNull();
        expect(view.lateYes()).toBe(true);
      } else view.showControls();
      expect(view.state).toBe('loading');
      expect(doc.at(ids.session).hidden).toBe(!restart);
      expect(doc.at(ids.controls).hidden).toBe(false);
      expect(doc.focused).toBe(ids.begin);
      doc.at(ids.how).focus();
      view.showControls();
      expect(doc.focused).toBe(ids.how);
      expect(view.lateYes()).toBe(false);
      expect(doc.focused).toBe(ids.how);
    }
  });

  it('neither admission nor a late yes revives a failed first view', () => {
    const { doc, view } = deferred();
    view.failed();
    view.showControls();
    expect(view.lateYes()).toBe(false);
    expect(view.state).toBe('failed');
    expect(doc.at(ids.controls).hidden).toBe(true);
    expect(doc.at(ids.sentence).textContent).toBe(copy.CANNOT_START_WORDS);
    expect(doc.focused).toBeNull();
  });

  it('stands at once: the name, the buttons\' words, Begin with the focus and not yet to be pressed, the parts under it inert', () => {
    const { doc, view } = stood();
    expect(view.state).toBe('loading');
    expect(view.stands).toBe(true);
    expect(doc.at(ids.view).hidden).toBe(false);
    expect(doc.at(ids.name).textContent).toBe('The name of the piece');
    expect(doc.at(ids.begin).textContent).toBe(copy.BEGIN_WORDS);
    expect(doc.at(ids.how).textContent).toBe(copy.HOW_TO_MOVE_WORDS);
    expect(doc.at(ids.credits).textContent).toBe(copy.CREDITS_WORDS);
    expect(doc.at(ids.onScreen).textContent).toBe(copy.ON_THIS_SCREEN_WORDS);
    expect(doc.at(ids.smoothWords).textContent).toBe(copy.SMOOTH_TURNING_WORDS);
    expect(doc.at(ids.howPanel).textContent).toBe(howToMoveLines(['W  forward', 'P  pause']).join('\n'));
    expect(doc.at(ids.creditsPanel).textContent).toBe('A heading\na row');
    expect(doc.focused).toBe(ids.begin);
    expect(doc.at(ids.begin).getAttribute('aria-disabled')).toBe('true');
    expect(doc.at(ids.say).textContent).toBe('');
    for (const id of UNDER_FIRST_VIEW) expect(doc.at(id).getAttribute('inert'), id).toBe('');
    // No still is named: the picture stays hidden and is given no address.
    expect(doc.at(ids.still).hidden).toBe(true);
    expect(doc.at(ids.still).src).toBe('');
  });

  it('shows the still with its alt text where one is named', () => {
    const { doc } = stood({ still: 'page/landing.webp' });
    expect(doc.at(ids.still).hidden).toBe(false);
    expect(doc.at(ids.still).src).toBe('page/landing.webp');
    expect(doc.at(ids.still).alt).toBe(copy.STILL_ALT_WORDS);
  });

  it('a press while the world loads does nothing: the cover stays, no session is asked, the first view stands', () => {
    const { doc, view, calls } = stood();
    view.sessionOffered(true);
    expectStarts(doc, 'loading');
    doc.at(ids.begin).send('click');
    doc.at(ids.onScreen).send('click');
    expect(calls).toEqual([]);
    expect(view.state).toBe('loading');
    expectStarts(doc, 'loading');
    expect(doc.at(ids.view).hidden).toBe(false);
  });

  it('when the line goes with the world ready: Begin can be pressed, the live region says so, the cover stays and the focus is not moved', () => {
    const { doc, view, calls } = stood();
    doc.at(ids.how).focus();
    expect(view.lineGone(true)).toBe(true);
    expect(view.state).toBe('ready');
    expect(doc.at(ids.begin).getAttribute('aria-disabled')).toBe('false');
    expect(doc.at(ids.begin).getAttribute('aria-describedby')).toBe(null);
    expect(doc.at(ids.say).textContent).toBe(copy.READY_WORDS);
    expect(doc.focused).toBe(ids.how);
    expect(calls).toEqual(['setSmooth false']);
    expect(view.stands).toBe(true);
    // Asked again (the page calls it more than once): nothing changes.
    expect(view.lineGone(true)).toBe(true);
    expect(view.lineGone(false)).toBe(true);
    expect(view.state).toBe('ready');
  });

  it('the press takes the cover away, once, and the first view with it; no session is asked where none is offered', () => {
    const { doc, view, calls } = stood();
    view.sessionOffered(false);
    view.lineGone(true);
    calls.length = 0;
    doc.at(ids.begin).send('click');
    expect(calls).toEqual(['pressed', 'uncover']);
    expect(view.state).toBe('begun');
    expect(view.stands).toBe(false);
    expect(doc.at(ids.view).hidden).toBe(true);
    for (const id of UNDER_FIRST_VIEW) expect(doc.at(id).getAttribute('inert'), id).toBe(null);
    expect(view.lineGone(true)).toBe(false);
    doc.at(ids.begin).send('click');
    doc.at(ids.onScreen).send('click');
    expect(calls).toEqual(['pressed', 'uncover']);
  });

  it('where a session is offered: its parts show, and the small button starts the flat walk at its press and asks no session', () => {
    const offered = stood();
    expect(offered.doc.at(ids.session).hidden).toBe(true);
    offered.view.sessionOffered(true);
    expect(offered.doc.at(ids.session).hidden).toBe(false);

    const flat = stood();
    flat.view.sessionOffered(true);
    flat.doc.at(ids.onScreen).focus();
    flat.view.lineGone(true);
    expectStarts(flat.doc, 'ready');
    expect(flat.doc.focused).toBe(ids.onScreen);
    flat.calls.length = 0;
    flat.doc.at(ids.onScreen).send('click');
    expect(flat.calls).toEqual(['pressed', 'uncover']);
    expect(flat.view.state).toBe('begun');

    const none = stood();
    none.view.sessionOffered(false);
    expect(none.doc.at(ids.session).hidden).toBe(true);
    none.view.lineGone(true);
    expect(none.view.lateYes()).toBe(false); // Already loaded: show the option without loading again.
    expect(none.doc.at(ids.session).hidden).toBe(false);
    expectStarts(none.doc, 'ready');
  });

  /** A door to a session that the test answers: the ask stays open until `answer` is called. */
  const door = (calls: string[]): { enterSession: () => Promise<boolean>; answer: (entered: boolean) => Promise<void>; fail: () => Promise<void> } => {
    let settle: (entered: boolean) => void = () => undefined;
    let refuse: (fault: Error) => void = () => undefined;
    const asked = new Promise<boolean>((yes, no) => { settle = yes; refuse = no; });
    const settled = async (): Promise<void> => { await asked.then(() => undefined, () => undefined); await Promise.resolve(); await Promise.resolve(); };
    return {
      enterSession: () => { calls.push('enterSession'); return asked; },
      answer: (entered) => { settle(entered); return settled(); },
      fail: () => { refuse(new Error('the door itself failed')); return settled(); },
    };
  };

  it('requires both the end of loading and a returned picture, in either order', () => {
    for (const order of ['draw first', 'line first', 'already ready']) {
      const { doc, view, calls } = stood();
      view.sessionOffered(true);
      if (order === 'already ready') {
        view.lineGone(true);
        expectStarts(doc, 'ready');
      }
      view.pictureLost();
      if (order === 'draw first') view.pictureDrawn();
      if (order === 'line first') view.lineGone(true);
      expect(view.stands).toBe(true);
      expect(doc.at(ids.view).hidden).toBe(false);
      if (order !== 'draw first') expect(doc.at(ids.say).textContent).toBe(copy.PICTURE_WAIT_WORDS);
      for (const id of [ids.begin, ids.onScreen]) {
        expect(doc.at(id).getAttribute('aria-disabled')).toBe('true');
        doc.at(id).send('click');
      }
      const starts = () => calls.filter((c) => ['pressed', 'uncover', 'enterSession'].includes(c));
      expect(starts()).toEqual([]);
      if (order === 'draw first') view.lineGone(true);
      else view.pictureDrawn();
      expect(view.state).toBe('ready');
      expectStarts(doc, 'ready');
      expect(doc.at(ids.say).textContent).toBe(copy.READY_WORDS);
      expect(view.stands).toBe(true);
      expect(starts()).toEqual([]);
      doc.at(ids.onScreen).send('click');
      expect(starts()).toEqual(['pressed', 'uncover']);
    }
  });

  it('checks either press before the loss event and remembers that loss until a draw', () => {
    for (const first of [ids.begin, ids.onScreen]) {
      let lost = false;
      const { doc, view, calls } = stood({ pictureLost: () => lost });
      view.sessionOffered(true);
      view.lineGone(true);
      calls.length = 0;
      lost = true;
      doc.at(first).send('click');
      expect(calls).toEqual([]);
      expect(doc.at(ids.say).textContent).toBe(copy.PICTURE_WAIT_WORDS);
      lost = false;
      // No event has reached the view. Seeing the live context back cannot clear the hold.
      view.lineGone(true);
      for (const id of [ids.begin, ids.onScreen]) {
        expect(doc.at(id).getAttribute('aria-disabled')).toBe('true');
        doc.at(id).send('click');
      }
      expect(calls).toEqual([]);
      expect(view.stands).toBe(true);
      expect(doc.at(ids.say).textContent).toBe(copy.PICTURE_WAIT_WORDS);
      view.pictureDrawn();
      expectStarts(doc, 'ready');
      expect(doc.at(ids.say).textContent).toBe(copy.READY_WORDS);
      expect(calls.filter((c) => !c.startsWith('setSmooth'))).toEqual([]);
    }
  });

  it('does not reopen either door when a pending headset request is refused during loss', async () => {
    const calls: string[] = [];
    const pending = door(calls);
    const { doc, view } = stood({
      enterSession: pending.enterSession,
      pressed: () => { calls.push('pressed'); },
      uncover: () => { calls.push('uncover'); },
    });
    view.sessionOffered(true);
    view.lineGone(true);
    doc.at(ids.begin).send('click');
    expect(calls).toEqual(['pressed', 'enterSession']);
    view.pictureLost();
    await pending.answer(false);
    for (const id of [ids.begin, ids.onScreen]) {
      expect(doc.at(id).getAttribute('aria-disabled')).toBe('true');
      doc.at(id).send('click');
    }
    expect(doc.at(ids.say).textContent).toBe(copy.PICTURE_WAIT_WORDS);
    expect(view.stands).toBe(true);
    expect(calls).toEqual(['pressed', 'enterSession']);
    view.pictureDrawn();
    expectStarts(doc, 'ready');
    expect(doc.at(ids.say).textContent).toBe(copy.READY_WORDS);
    expect(calls).toEqual(['pressed', 'enterSession']);
    doc.at(ids.onScreen).send('click');
    expect(calls).toEqual(['pressed', 'enterSession', 'pressed', 'uncover']);
  });

  it('a returned picture cannot revive a failed start', () => {
    const { doc, view, calls } = stood();
    view.sessionOffered(true);
    view.lineGone(true);
    view.pictureLost();
    view.failed();
    calls.length = 0;
    view.pictureDrawn();
    view.lineGone(true);
    doc.at(ids.begin).send('click');
    doc.at(ids.onScreen).send('click');
    expect(view.state).toBe('failed');
    expect(doc.at(ids.controls).hidden).toBe(true);
    expect(doc.at(ids.sentence).hidden).toBe(false);
    expect(doc.at(ids.sentence).textContent).toBe(copy.CANNOT_START_WORDS);
    expect(calls).toEqual([]);
  });

  it('hands a granted session the live picture loss, or the remembered loss without a probe, exactly once', async () => {
    for (const grant of ['still lost', 'restored', 'no probe'] as const) {
      let lost = false;
      const calls: string[] = [];
      const reported: boolean[] = [];
      const pending = door(calls);
      const { doc, view } = stood({
        ...(grant === 'no probe' ? {} : { pictureLost: () => lost }),
        pressed: () => { calls.push('pressed'); },
        enterSession: pending.enterSession,
        uncover: (pictureLost) => { calls.push('uncover'); reported.push(pictureLost); },
      });
      view.sessionOffered(true);
      view.lineGone(true);
      doc.at(ids.begin).send('click');
      expect(view.state).toBe('entering');
      lost = true;
      view.pictureLost();
      expect(view.stands).toBe(true);
      expect(doc.at(ids.view).hidden).toBe(false);
      expect(doc.at(ids.say).textContent).toBe(copy.PICTURE_WAIT_WORDS);
      expect(calls).toEqual(['pressed', 'enterSession']);
      expect(reported).toEqual([]);
      // The context can return before the grant without a flat frame or another press.
      if (grant === 'restored') lost = false;
      await pending.answer(true);
      const begunOnce = () => {
        expect(reported, grant).toEqual([grant !== 'restored']);
        expect(calls, grant).toEqual(['pressed', 'enterSession', 'uncover']);
        expect(view.state).toBe('begun');
        expect(view.stands).toBe(false);
        expect(doc.at(ids.view).hidden).toBe(true);
        expect(doc.at(ids.say).textContent).toBe('');
        for (const id of UNDER_FIRST_VIEW) expect(doc.at(id).getAttribute('inert')).toBeNull();
      };
      begunOnce();
      lost = false;
      view.pictureDrawn();
      begunOnce();
    }
  });
  it('the walk waits for the walker in a headset too: Begin asks the session inside its press, and the cover stays until the session is entered; then it goes, once', async () => {
    const calls: string[] = [];
    const asked = door(calls);
    const { doc, view } = stood({ enterSession: asked.enterSession, uncover: () => { calls.push('uncover'); }, pressed: () => { calls.push('pressed'); } });
    view.sessionOffered(true);
    view.lineGone(true);
    doc.at(ids.begin).send('click');
    // Inside the press: the session is asked, and nothing is uncovered.
    expect(calls).toEqual(['pressed', 'enterSession']);
    expect(view.state).toBe('entering');
    expectStarts(doc, 'entering');
    expect(view.stands).toBe(true);
    expect(doc.at(ids.view).hidden).toBe(false);
    expect(doc.at(ids.begin).getAttribute('aria-disabled')).toBe('true');
    for (const id of UNDER_FIRST_VIEW) expect(doc.at(id).getAttribute('inert'), id).toBe('');
    // While the browser has not answered, a press of either button does nothing, and the line going again changes nothing.
    doc.at(ids.begin).send('click');
    doc.at(ids.onScreen).send('click');
    expect(view.lineGone(true)).toBe(true);
    expect(calls).toEqual(['pressed', 'enterSession']);
    // Entered: the cover goes and the first view with it.
    await asked.answer(true);
    expect(calls).toEqual(['pressed', 'enterSession', 'uncover']);
    expect(view.state).toBe('begun');
    expect(doc.at(ids.view).hidden).toBe(true);
    for (const id of UNDER_FIRST_VIEW) expect(doc.at(id).getAttribute('inert'), id).toBe(null);
  });

  it('a refused press: the cover stays and the walk waits, the first view stands as it stood, Begin can be pressed again, and the small button starts the flat walk', async () => {
    for (const how of ['refused', 'failed'] as const) {
      const calls: string[] = [];
      const asked = door(calls);
      const { doc, view, calls: turns } = stood({ enterSession: asked.enterSession, uncover: () => { calls.push('uncover'); }, pressed: () => { calls.push('pressed'); } });
      view.sessionOffered(true);
      view.lineGone(true);
      doc.at(ids.begin).focus();
      doc.at(ids.begin).send('click');
      expectStarts(doc, 'entering');
      expect(turns, how).toEqual(['setSmooth false']);
      doc.at(ids.smooth).checked = true;
      doc.at(ids.smooth).send('change');
      expect(turns, how).toEqual(['setSmooth false', 'setSmooth true']);
      expectStarts(doc, 'entering');
      if (how === 'refused') await asked.answer(false);
      else await asked.fail();
      expect(calls, how).toEqual(['pressed', 'enterSession']);
      expect(view.state, how).toBe('ready');
      expect(view.stands, how).toBe(true);
      expect(doc.at(ids.view).hidden, how).toBe(false);
      expect(doc.at(ids.begin).getAttribute('aria-disabled'), how).toBe('false');
      expectStarts(doc, 'ready');
      expect(doc.at(ids.smooth).checked, how).toBe(true);
      expect(turns, how).toEqual(['setSmooth false', 'setSmooth true']);
      expect(doc.focused, `${how}: the focus is not moved`).toBe(ids.begin);
      // The next press is taken: of the small button, the flat walk; and it is told as a press, so that the notice clears.
      doc.at(ids.onScreen).send('click');
      expect(calls, how).toEqual(['pressed', 'enterSession', 'pressed', 'uncover']);
      expect(view.state, how).toBe('begun');
      expect(doc.at(ids.view).hidden, how).toBe(true);
    }
  });

  it('a start that fails while a session is asked ends in the one sentence, and an answer that comes after it changes nothing', async () => {
    const calls: string[] = [];
    const asked = door(calls);
    const { doc, view } = stood({ enterSession: asked.enterSession, uncover: () => { calls.push('uncover'); }, pressed: () => { calls.push('pressed'); } });
    view.sessionOffered(true);
    view.lineGone(true);
    doc.at(ids.begin).send('click');
    view.failed();
    expect(view.state).toBe('failed');
    await asked.answer(true);
    expect(view.state).toBe('failed');
    expect(calls).toEqual(['pressed', 'enterSession']);
    expect(doc.at(ids.sentence).textContent).toBe(copy.CANNOT_START_WORDS);
  });

  it('the box of smooth turning takes the old box\'s state, and hands its own on once the world is ready', () => {
    expect(stood({ smooth: true }).doc.at(ids.smooth).checked).toBe(true);
    const { doc, view, calls } = stood({ smooth: false });
    expect(doc.at(ids.smooth).checked).toBe(false);
    // Set while the world loads: nothing is sent yet, the old box is not wired.
    doc.at(ids.smooth).checked = true;
    doc.at(ids.smooth).send('change');
    expect(calls).toEqual([]);
    view.lineGone(true);
    expect(calls).toEqual(['setSmooth true']);
    doc.at(ids.smooth).checked = false;
    doc.at(ids.smooth).send('change');
    expect(calls).toEqual(['setSmooth true', 'setSmooth false']);
  });

  it('a small button opens its panel and closes the other; Escape closes the open one and hands the focus back to its button', () => {
    const { doc } = stood();
    const open = (): string[] => [ids.howPanel, ids.creditsPanel].filter((id) => !doc.at(id).hidden);
    doc.at(ids.how).send('click');
    expect(open()).toEqual([ids.howPanel]);
    expect(doc.at(ids.how).getAttribute('aria-expanded')).toBe('true');
    doc.at(ids.credits).send('click');
    expect(open()).toEqual([ids.creditsPanel]);
    expect(doc.at(ids.how).getAttribute('aria-expanded')).toBe('false');
    expect(doc.at(ids.credits).getAttribute('aria-expanded')).toBe('true');
    doc.at(ids.howPanel).focus();
    expect(doc.key('keydown', 'Escape')).toBe(true);
    expect(open()).toEqual([]);
    expect(doc.at(ids.credits).getAttribute('aria-expanded')).toBe('false');
    expect(doc.focused).toBe(ids.credits);
    // The same button pressed twice: open, then closed.
    doc.at(ids.how).send('click');
    doc.at(ids.how).send('click');
    expect(open()).toEqual([]);
    // Escape with nothing open moves no focus.
    doc.at(ids.begin).focus();
    doc.key('keydown', 'Escape');
    expect(doc.focused).toBe(ids.begin);
  });

  it('no key reaches the walk while the first view stands, and every key does once the visitor has begun', () => {
    const { doc, view } = stood();
    for (const key of ['w', 'p', 'Enter', ' ', 'Tab', 'Escape']) {
      expect(doc.key('keydown', key), `keydown ${key}`).toBe(true);
      expect(doc.key('keyup', key), `keyup ${key}`).toBe(true);
    }
    view.lineGone(true);
    expect(doc.key('keydown', 'w')).toBe(true);
    doc.at(ids.begin).send('click');
    expect(doc.key('keydown', 'w')).toBe(false);
    expect(doc.key('keyup', 'w')).toBe(false);
  });

  it('a phone or a tablet: one sentence that names both ways in, and nothing to press', () => {
    const { doc, view, calls } = stood();
    doc.at(ids.how).send('click');
    view.elsewhere();
    expect(view.state).toBe('elsewhere');
    expect(doc.at(ids.controls).hidden).toBe(true);
    expect(doc.at(ids.howPanel).hidden).toBe(true);
    expect(doc.at(ids.sentence).hidden).toBe(false);
    expect(doc.at(ids.sentence).textContent).toBe(copy.WALKED_ELSEWHERE_WORDS);
    expect(copy.WALKED_ELSEWHERE_WORDS).toMatch(/a computer with keys and a mouse/);
    expect(copy.WALKED_ELSEWHERE_WORDS).toMatch(/a headset's own browser/);
    // The line going afterwards (the start ended) changes nothing, and the cover stays.
    expect(view.lineGone(false)).toBe(true);
    expect(view.state).toBe('elsewhere');
    doc.at(ids.begin).send('click');
    expect(calls).toEqual([]);
  });

  it('no WebGL or a failed start: one sentence and nothing to press, before the world is ready and after', () => {
    const before = stood();
    expect(before.view.lineGone(false)).toBe(true);
    expect(before.view.state).toBe('failed');
    expect(before.doc.at(ids.controls).hidden).toBe(true);
    expect(before.doc.at(ids.sentence).textContent).toBe(copy.CANNOT_START_WORDS);

    const after = stood();
    after.view.lineGone(true);
    after.view.failed();
    expect(after.view.state).toBe('failed');
    after.calls.length = 0;
    after.doc.at(ids.begin).send('click');
    expect(after.calls).toEqual([]);

    // Once the visitor has begun, a fault is the walk's to say: the first view is gone and stays gone.
    const begun = stood();
    begun.view.lineGone(true);
    begun.doc.at(ids.begin).send('click');
    begun.view.failed();
    begun.view.elsewhere();
    expect(begun.view.state).toBe('begun');
    expect(begun.doc.at(ids.sentence).hidden).toBe(true);
  });

  it('fails loudly on a page that lacks one of its parts', () => {
    const doc = new Doc(Object.values(ids).filter((id) => id !== ids.begin));
    const view = new FirstView(doc as unknown as Document, { name: 'n', still: null, keyLines: [], credits: [], smooth: false, uncover: () => undefined, enterSession: () => Promise.resolve(false), pressed: () => undefined, setSmooth: () => undefined });
    expect(() => view.stand()).toThrow(/no part with the id "begin"/);
  });
});

describe('How to move', () => {
  it('lays the keys as they are handed in under their head, then the headset\'s lines under theirs', () => {
    expect(howToMoveLines(['a', 'b'])).toEqual([copy.AT_A_COMPUTER_WORDS, 'a', 'b', '', copy.IN_A_HEADSET_WORDS, ...copy.HEADSET_LINES]);
  });

  it('the page hands in the lines of its own list of the keys, with the pause line, laid as the list lays them (src/main.ts)', () => {
    expect(read('src', 'main.ts')).toContain('keyLines: listInPanel([...keyLines(), PAUSE_LINE]),');
    // The same lines, laid the same way, as the walk's own list (src/capture/interface.ts).
    expect(withoutComments(read('src', 'capture', 'interface.ts'))).toContain("list.textContent = listInPanel([...keyLines(), ...(mode === 'live' ? [PAUSE_LINE] : [])]).join('\\n');");
  });

  it('the headset\'s lines name the sides the code gives: the hand that walks is the other hand, the hand that turns is the main hand', () => {
    const walks = copy.HEADSET_LINES.find((line) => /stick walks/.test(line));
    const turns = copy.HEADSET_LINES.find((line) => /stick turns/.test(line));
    expect(walks).toBeDefined();
    expect(turns).toBeDefined();
    expect(walks).toContain(`The ${OTHER_HAND} stick walks`);
    expect(turns).toContain(`The ${MAIN_HAND} stick turns`);
    expect(new Set([MAIN_HAND, OTHER_HAND])).toEqual(new Set(['left', 'right']));
    // The words of the turning line that name the box are the box's own words.
    expect(turns).toContain(copy.SMOOTH_TURNING_WORDS);
  });

  it('distinguishes holding the duck button from pressing the turn and pause buttons in the headset instructions', () => {
    const lines = howToMoveLines(['W  forward']);
    const headset = lines.indexOf(copy.IN_A_HEADSET_WORDS);
    expect(headset).toBeGreaterThan(0);
    expect(lines.slice(headset + 1).filter((line) => line.includes('button'))).toEqual([
      `Hold the lower face button on the ${MAIN_HAND} controller to duck. Release it to rise.`,
      `Press the upper button on the ${MAIN_HAND} controller to switch between snap and smooth turning.`,
      `Press the upper button on the ${OTHER_HAND} controller to pause. Press it again to resume.`,
    ]);
  });
});

// index.html, by text. The rules of the style block: each selector with what it sets.
const style = html.slice(html.indexOf('<style>') + '<style>'.length, html.indexOf('</style>'));
const rules: { selector: string; body: string }[] = [...style.matchAll(/^\s*([^{}\n]+?)\s*\{([^{}]*)\}\s*$/gm)].map((m) => ({ selector: m[1], body: m[2] }));
/** A rule of the first view: its selector names one of its parts. */
const ofFirstView = (selector: string): boolean => /#first|#begin\b|\.firstPanel\b/.test(selector);
const firstRules = rules.filter((rule) => ofFirstView(rule.selector));
const otherRules = rules.filter((rule) => !ofFirstView(rule.selector));
const coloursOf = (text: string): string[] => [...text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toLowerCase());
/** What a rule sets for one property, or null. */
const setBy = (body: string, property: string): string | null => new RegExp(`(?:^|;)\\s*${property}:\\s*([^;]+)`).exec(body)?.[1].trim() ?? null;

/** A plain colour as the style block writes one: a hash sign and three or six signs. */
const PLAIN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/;

/** The relative luminance of a plain colour (WCAG 2.1). Three signs are read as six, each sign twice. */
function luminance(colour: string): number {
  const written = colour.toLowerCase();
  const long = /^#[0-9a-f]{3}$/.test(written) ? `#${[...written.slice(1)].map((sign) => sign + sign).join('')}` : written;
  const six = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/.exec(long);
  if (!six) throw new Error(`"${colour}" is not a plain colour of three or six signs`);
  const [r, g, b] = six.slice(1).map((pair) => {
    const c = parseInt(pair, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** The contrast of two colours (WCAG 2.1): from 1 to 21. */
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('index.html: the first view\'s parts', () => {
  const body = html.slice(html.indexOf('<body>'), html.indexOf('</body>'));
  const view = body.slice(body.indexOf('<div id="firstView"'), body.indexOf('<p id="loading"'));

  it('holds every part the first view asks for, each once, the view hidden until the script shows it and before the loading line', () => {
    for (const id of Object.values(FIRST_VIEW_IDS)) expect(html.split(`id="${id}"`).length - 1, id).toBe(1);
    for (const id of UNDER_FIRST_VIEW) expect(html.split(`id="${id}"`).length - 1, id).toBe(1);
    expect(body).toContain('<div id="firstView" hidden>');
    expect(body.indexOf('id="firstView"')).toBeLessThan(body.indexOf('id="loading"'));
    expect(body.indexOf('id="loading"')).toBeLessThan(body.indexOf('<script'));
    for (const id of Object.values(FIRST_VIEW_IDS)) expect(view, id).toContain(`id="${id}"`);
  });

  it('the name is the one h1 of the page, and it is the first view\'s', () => {
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(view).toContain(`<h1 id="${FIRST_VIEW_IDS.name}"></h1>`);
    expect(html).not.toMatch(/<h[2-6]\b/);
  });

  it('Begin is a real button that cannot be pressed yet by aria-disabled, never by the disabled attribute', () => {
    const begin = /<button id="begin"[^>]*>/.exec(view)?.[0] ?? '';
    expect(begin).toContain('type="button"');
    expect(begin).toContain('aria-disabled="true"');
    expect(begin).toContain('aria-describedby="loading"');
    const onScreen = /<button id="onScreen"[^>]*>/.exec(view)?.[0] ?? '';
    expect(onScreen).toContain('type="button"');
    expect(onScreen).toContain('aria-disabled="true"');
    expect(onScreen).toContain('aria-describedby="loading"');
    expect(view).not.toMatch(/\sdisabled\b/);
    expect(read('src', 'capture', 'first-view.ts')).not.toMatch(/\.disabled\b|'disabled'/);
  });

  it('every control is a real button or a real box with its words in a label, and the live regions are polite', () => {
    expect(view.match(/<button\b/g)).toHaveLength(4);
    for (const id of ['begin', 'onScreen', 'how', 'credits']) expect(view, id).toMatch(new RegExp(`<button id="${id}" type="button"`));
    expect(view).toContain('<label><input id="firstSmooth" type="checkbox" /> <span id="firstSmoothWords"></span></label>');
    expect(view).toContain('<p id="firstSay" role="status"></p>');
    expect(view).toContain('<p id="firstSentence" hidden role="status"></p>');
    expect(view).not.toMatch(/aria-live="assertive"|role="alert"/);
    expect(view).not.toMatch(/\stabindex="[1-9-]/);
    // Each small button names the panel it opens, and each panel the button that names it.
    expect(view).toContain('<button id="how" type="button" aria-expanded="false" aria-controls="howPanel"></button>');
    expect(view).toContain('<button id="credits" type="button" aria-expanded="false" aria-controls="creditsPanel"></button>');
    expect(view).toContain('<pre id="howPanel" class="firstPanel" hidden role="region" aria-labelledby="how" tabindex="0"></pre>');
    expect(view).toContain('<pre id="creditsPanel" class="firstPanel" hidden role="region" aria-labelledby="credits" tabindex="0"></pre>');
  });

  it('the controls stand in the order they are met: Begin, the flat screen, smooth turning, How to move, Credits', () => {
    const order = ['id="begin"', 'id="onScreen"', 'id="firstSmooth"', 'id="how"', 'id="credits"'].map((part) => view.indexOf(part));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(order.every((at) => at >= 0)).toBe(true);
  });

  it('holds no word of its own: every part is empty until the script lays the words of src/copy.ts and the config', () => {
    const words = view.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    expect(words).toBe('');
    expect(view).toContain('<img id="firstStill" hidden alt="" />');
    expect(view).not.toMatch(/\ssrc=/);
  });

  it('holds no logo and no picture of its own: one img, with no address until the config names a still', () => {
    expect(html.match(/<img\b/g)).toHaveLength(1);
    expect(html).not.toMatch(/<svg\b|<picture\b|<canvas\b[^>]*id="logo/i);
    // The lead's word SP-15 of Dec 14, 2026: the config names the still, and index.html as written still holds one img with no address
    // of its own; the keys of the config's page are those the ground commit and the still commit laid and no other.
    expect([JSON.parse(read('config', 'showcase.json')).page.still, html.match(/<img\b[^>]*>/g)]).toEqual(['page/landing.png', ['<img id="firstStill" hidden alt="" />']]);
    expect(Object.keys(JSON.parse(read('config', 'showcase.json')).page)).toEqual(['note', 'colours', 'still', 'stillNote']);
  });
});

// The colours of the page (the lead's words SP-7 and SP-11 of Dec 14, 2026). STATED by the lead from
// kit/02-SUBJECT.md, row 357: the page's surfaces are never pure black or pure white. The colours stand in the
// config as keys of the page (config/showcase.json, page.colours). The page's cut of the config carries no key of
// that group, so index.html writes them as plain numbers, and this file holds the two equal, rule by rule.
//   The flash (#flash, #fff) is named and left as it is: it is the plan's set-back sign, and its colour is ruled
//   with that sign, not here. The see-through grounds of the old start panel, the keys and the hint stay as main
//   holds them (SP-11, point 8): what lies behind them shows through, and each is named below.
const colours = JSON.parse(read('config', 'showcase.json')).page.colours as Record<string, string>;
const KEYS = ['ground', 'words', 'quiet', 'raised'];
/** The rules that were pure black before the ground was laid: the five main held, then the four of the first view. */
const WERE_BLACK = ['html, body', '#stats', '#loading', '#stage.covered::after', '#probe', '#firstView', '#firstName', '#firstSentence, #firstSay', '#firstSession label'];
/** The one rule of pure white, and how it writes it. */
const FLASH = { selector: '#flash', written: '#fff' };
/** The rules whose ground is seen through, and how each writes it. */
const SEEN_THROUGH = { selectors: ['#startPanel', '#keys', '#hint'], written: 'rgba(0, 0, 0, 0.7)' };

/** Every colour a rule's body writes, by any of the ways a style can: a hash number, a function, or the two names. */
const written = (body: string): string[] => [
  ...[...body.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0].toLowerCase()),
  ...[...body.matchAll(/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\([^)]*\)/g)].map((m) => m[0].toLowerCase()),
  ...[...body.matchAll(/:\s*[^;]*?\b(black|white)\b/g)].map((m) => m[1]),
];
/** Whether a colour as written is pure black or pure white, see-through or not. */
const pure = (colour: string): boolean => {
  if (colour === 'black' || colour === 'white') return true;
  if (colour.startsWith('#')) {
    const signs = colour.slice(1);
    const six = signs.length <= 4 ? [...signs.slice(0, 3)].map((sign) => sign + sign).join('') : signs.slice(0, 6);
    return six === '000000' || six === 'ffffff';
  }
  const numbers = (/\(([^)]*)\)/.exec(colour)?.[1] ?? '').split(/[\s,/]+/).filter((one) => one !== '').slice(0, 3);
  if (/^rgba?\(/.test(colour)) return numbers.every((one) => /^0(?:\.0+)?%?$/.test(one)) || numbers.every((one) => /^(?:255|100%)$/.test(one));
  // Any other function is not read here: it is taken as a fault below, so that none passes unread.
  return true;
};
/** What a style block breaks of the page's colours, each fault in words; nothing where it holds. */
const faults = (text: string, keys: Record<string, string>): string[] => {
  const all = [...text.matchAll(/^\s*([^{}\n]+?)\s*\{([^{}]*)\}\s*$/gm)].map((m) => ({ selector: m[1], body: m[2] }));
  const values = KEYS.map((key) => keys[key]);
  const found: string[] = [];
  for (const rule of all) {
    for (const colour of written(rule.body)) {
      const named = (rule.selector === FLASH.selector && colour === FLASH.written) || (SEEN_THROUGH.selectors.includes(rule.selector) && colour === SEEN_THROUGH.written);
      if (pure(colour) && !named) found.push(`${rule.selector}: ${colour} is pure black or pure white`);
      if (ofFirstView(rule.selector) && !values.includes(colour)) found.push(`${rule.selector}: ${colour} is no key of the config's page`);
    }
  }
  for (const selector of WERE_BLACK) {
    const rule = all.find((one) => one.selector === selector);
    const ground = rule ? setBy(rule.body, 'background') : null;
    if (ground !== keys.ground) found.push(`${selector}: its ground is ${ground ?? 'not set'}, not the config's ${keys.ground}`);
  }
  return found;
};

describe('index.html: the first view\'s rules', () => {
  it('are found', () => {
    expect(firstRules.length).toBeGreaterThan(8);
    expect(otherRules.length).toBeGreaterThan(8);
  });

  it('Begin is at least 48 CSS pixels high, the small buttons and the box\'s label at least 44, each with its edge counted in', () => {
    const px = (selector: string): number => {
      const rule = firstRules.find((one) => one.selector === selector);
      const set = rule ? setBy(rule.body, 'min-height') : null;
      const read = set === null ? null : /^(\d+)px$/.exec(set);
      if (!read) throw new Error(`the rule "${selector}" sets no min-height in px`);
      return Number(read[1]);
    };
    expect(px('#begin')).toBeGreaterThanOrEqual(48);
    expect(px('#firstSession button, #firstSmall button')).toBeGreaterThanOrEqual(44);
    expect(px('#firstSession label')).toBeGreaterThanOrEqual(44);
    expect(setBy(firstRules.find((one) => one.selector === '#firstView button')?.body ?? '', 'box-sizing')).toBe('border-box');
    expect(setBy(firstRules.find((one) => one.selector === '#firstSession label')?.body ?? '', 'box-sizing')).toBe('border-box');
    // No rule of the first view takes a height away again.
    for (const rule of firstRules) expect(rule.body, rule.selector).not.toMatch(/(?:^|;)\s*(?:max-)?height:\s*\d+px/);
  });

  it('nothing in the first view moves or fades: no transition, no animation, no keyframes, in the whole style block', () => {
    expect(style).not.toMatch(/\btransition\b|\banimation\b|@keyframes|\bscroll-behavior\b/);
    for (const rule of firstRules) expect(rule.body, rule.selector).not.toMatch(/\bopacity\b|\btransform\b|\bfilter\b/);
  });

  it('no rule of the page is pure black or pure white, but the flash, which is named and left; every colour of the first view is a key of the config\'s page; each of the nine rules that were pure black wears the config\'s ground', () => {
    expect(faults(style, colours)).toEqual([]);
    // The nine, each by its own row.
    for (const selector of WERE_BLACK) expect(setBy(rules.find((rule) => rule.selector === selector)?.body ?? '', 'background'), selector).toBe(colours.ground);
    // The flash stands as main holds it, the one rule of pure white; the three see-through grounds are those three and no fourth.
    expect(setBy(rules.find((rule) => rule.selector === FLASH.selector)?.body ?? '', 'background')).toBe(FLASH.written);
    expect(rules.filter((rule) => written(rule.body).some((colour) => pure(colour))).map((rule) => rule.selector)).toEqual([FLASH.selector, ...SEEN_THROUGH.selectors]);
    // Every key is worn by the first view, so that none stands in the config unread.
    const own = new Set(firstRules.flatMap((rule) => written(rule.body)));
    expect([...own].sort()).toEqual(KEYS.map((key) => colours[key]).sort());
    // And none written another way.
    for (const rule of firstRules) expect(rule.body, rule.selector).not.toMatch(/\brgba?\(|\bhsla?\(|\bcolor-mix\(|\bgradient\(/);
  });

  it('by numbers: the letters against their ground reach 4.5 to 1 or more, in every rule that sets either', () => {
    const ground = setBy(firstRules.find((rule) => rule.selector === '#firstView')?.body ?? '', 'background');
    const letters = setBy(firstRules.find((rule) => rule.selector === '#firstView')?.body ?? '', 'color');
    expect(ground).toMatch(PLAIN);
    expect(letters).toMatch(PLAIN);
    const pairs: { where: string; letters: string; ground: string }[] = [];
    const grounds = new Set<string>([ground as string]);
    for (const rule of firstRules) {
      const back = setBy(rule.body, 'background');
      const front = setBy(rule.body, 'color');
      if (back !== null) {
        expect(back, `${rule.selector}: a ground of one plain colour`).toMatch(PLAIN);
        grounds.add(back);
      }
      if (front !== null) expect(front, `${rule.selector}: letters of one plain colour`).toMatch(PLAIN);
      if (back !== null || front !== null) pairs.push({ where: rule.selector, letters: front ?? (letters as string), ground: back ?? (ground as string) });
    }
    expect(pairs.length).toBeGreaterThan(3);
    for (const pair of pairs) expect(contrast(pair.letters, pair.ground), `${pair.where}: ${pair.letters} on ${pair.ground}`).toBeGreaterThanOrEqual(4.5);
    // Letters that take their colour from the view stand on each ground a rule lays: all of them reach it too.
    for (const one of grounds) expect(contrast(letters as string, one), `${letters} on ${one}`).toBeGreaterThanOrEqual(4.5);
  });

  it('by numbers: the focus outline reaches 3 to 1 or more against every ground of the first view, and every control shows it', () => {
    const focus = firstRules.find((rule) => rule.selector === '#firstView :focus-visible');
    expect(focus).toBeDefined();
    const outline = /^(\d+)px solid (#[0-9a-f]{3}(?:[0-9a-f]{3})?)$/.exec(setBy(focus?.body ?? '', 'outline') ?? '');
    expect(outline).not.toBeNull();
    expect(Number(outline?.[1])).toBeGreaterThanOrEqual(2);
    const grounds = new Set(firstRules.map((rule) => setBy(rule.body, 'background')).filter((one): one is string => one !== null));
    expect(grounds.size).toBeGreaterThan(0);
    for (const ground of grounds) expect(contrast(outline?.[2] ?? '', ground), `${outline?.[2]} on ${ground}`).toBeGreaterThanOrEqual(3);
    // No rule of the first view takes the outline away.
    for (const rule of firstRules) expect(rule.body, rule.selector).not.toMatch(/outline:\s*(?:none|0)\b/);
  });

  it('the numbers of the contrast are the standard\'s own: white on black is 21 to 1, a colour on itself 1 to 1', () => {
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 6);
    expect(contrast('#fff', '#000')).toBeCloseTo(21, 6);
    expect(contrast('#2a2820', '#2a2820')).toBe(1);
    expect(contrast('#777777', '#ffffff')).toBeLessThan(4.5);
  });

  it('the first view writes no rule of the loading line, the keys, the hint, the start panel or the stats', () => {
    // The rules as they stood at the cut (591606c928b4fc0045fe1d905c71d352b5992bae), by their selectors: none of them is a rule of the first view.
    for (const id of ['loading', 'keys', 'hint', 'startPanel', 'stats']) {
      const own = rules.filter((rule) => new RegExp(`#${id}\\b`).test(rule.selector));
      expect(own.length, id).toBeGreaterThan(0);
      for (const rule of own) expect(ofFirstView(rule.selector), rule.selector).toBe(false);
    }
  });
});

// The link from the Credits to the notices of the built site (the lead's word SP-10 of Dec 14, 2026, point 3): a
// part of its own under the lines, so that the lines stay the file's own and nothing else; shown with them, gone
// with them. Its address is the file the build writes (src/build/notices.ts). On a built site:
// tests/core/site.test.mjs (the name stands in the page alone, once) and tests/core/first-view-page.test.mjs.
describe('the link from the Credits to the notices of the built site', () => {
  const ids = FIRST_VIEW_IDS;

  it('stands in index.html once, after the panel of the Credits, hidden, a real link whose address is the file the build writes and no address beyond the site', async () => {
    const { NOTICES_FILE } = await import('../../src/build/notices.ts');
    const html = read('index.html');
    const link = `<a id="${ids.notices}" hidden href="${NOTICES_FILE}" target="_blank" rel="noopener"></a>`;
    expect(html.split(link).length - 1).toBe(1);
    expect(html.split(NOTICES_FILE).length - 1).toBe(1);
    // The lead's word SP-29 of Dec 14, 2026: index.html holds a second link, the one beside the sentence that says
    // why no headset session can start (tests/core/why-no-session.test.ts). The bare count went from 1 to 2. The
    // link to the notices is held once by its own mark, above and here by its id; the second by its own id: once,
    // inside the part of that sentence, hidden, and with no address as written.
    expect(html.split('<a ').length - 1).toBe(2);
    expect(html.split(`<a id="${ids.notices}"`).length - 1).toBe(1);
    const second = `<a id="${ids.whyLink}" hidden target="_blank" rel="noopener"></a>`;
    expect(html.split(second).length - 1).toBe(1);
    expect(html.split(`<a id="${ids.whyLink}"`).length - 1).toBe(1);
    expect(html.indexOf(second)).toBeGreaterThan(html.indexOf(`<p id="${ids.why}" hidden`));
    expect(html.indexOf(second)).toBeLessThan(html.indexOf('</p>', html.indexOf(`<p id="${ids.why}" hidden`)));
    expect([...html.matchAll(/<a [^>]*>/g)].filter((tag) => tag[0].includes('href')).map((tag) => tag[0])).toEqual([link.slice(0, -'</a>'.length)]);
    expect(html.indexOf(link)).toBeGreaterThan(html.indexOf(`<pre id="${ids.creditsPanel}"`));
    expect(html.indexOf(link)).toBeLessThan(html.indexOf('</div>', html.indexOf(`<pre id="${ids.creditsPanel}"`)));
    // No script of the page writes the name: the page's own file holds it, and that alone.
    for (const file of ['src/main.ts', 'src/capture/first-view.ts', 'src/copy.ts']) expect(read(...file.split('/')), file).not.toContain(NOTICES_FILE);
  });

  it('says the words of src/copy.ts; it is shown while the Credits are open and at no other time, and the lines of the Credits stay their own', () => {
    const { doc } = stood();
    const link = doc.at(ids.notices);
    link.hidden = true;
    expect(link.textContent).toBe(copy.NOTICES_LINK_WORDS);
    expect(copy.NOTICES_LINK_WORDS.length).toBeGreaterThan(0);
    doc.at(ids.how).send('click');
    expect(link.hidden, 'How to move is open').toBe(true);
    doc.at(ids.credits).send('click');
    expect([link.hidden, doc.at(ids.creditsPanel).hidden], 'the Credits are open').toEqual([false, false]);
    expect(doc.at(ids.creditsPanel).textContent).toBe('A heading\na row');
    doc.at(ids.how).send('click');
    expect([link.hidden, doc.at(ids.creditsPanel).hidden], 'the other button closed them').toEqual([true, true]);
    doc.at(ids.credits).send('click');
    doc.at(ids.credits).send('click');
    expect(link.hidden, 'the same button closed them').toBe(true);
    doc.at(ids.credits).send('click');
    link.focus();
    expect(doc.key('keydown', 'Escape')).toBe(true);
    expect([link.hidden, doc.at(ids.creditsPanel).hidden, doc.focused], 'Escape closed them and handed the focus back').toEqual([true, true, ids.credits]);
  });
});

// The colours of the page, further: the config's keys, the check against broken copies, and the words' contrast
// (the lead's word SP-11 of Dec 14, 2026, points 7 and 9). The helpers stand above the rules' cases.
describe('the page\'s colours, as keys of the config', () => {
  it('the config holds four colours of the page, each a plain number of six signs with its note, none of them pure black or pure white; the ground\'s note says that it is a starting number and where it is taken from', () => {
    expect(Object.keys(colours).filter((key) => key !== 'note' && !key.endsWith('Note')).sort()).toEqual([...KEYS].sort());
    for (const key of KEYS) {
      expect(colours[key], key).toMatch(/^#[0-9a-f]{6}$/);
      expect(pure(colours[key]), key).toBe(false);
      expect(typeof colours[`${key}Note`] === 'string' && colours[`${key}Note`].length > 40, `${key}Note`).toBe(true);
    }
    expect(new Set(KEYS.map((key) => colours[key])).size, 'four colours, no two alike').toBe(KEYS.length);
    expect(colours.groundNote).toMatch(/starting number/);
    expect(colours.groundNote).toContain('surround.belowColour');
    expect(colours.note, 'the flash is named where the colours stand').toContain('#flash');
  });

  it('the check itself refuses a broken copy of the style: a rule back at pure black, a second pure white, a colour of the first view that is no key, and a pure black written another way', () => {
    const change = (from: string, to: string): string => {
      expect(style.split(from).length - 1, from).toBe(1);
      return style.replace(from, to);
    };
    const name = `#firstName { margin: 0; padding: 4px 14px; background: ${colours.ground};`;
    expect(faults(change(name, name.replace(colours.ground, '#000')), colours)).toEqual(['#firstName: #000 is pure black or pure white', '#firstName: #000 is no key of the config\'s page', `#firstName: its ground is #000, not the config's ${colours.ground}`]);
    const hint = '#hint { position: fixed;';
    expect(faults(change(hint, `${hint} border-color: #ffffff;`), colours)).toEqual(['#hint: #ffffff is pure black or pure white']);
    const begin = '#begin { min-height: 48px;';
    expect(faults(change(begin, `${begin} color: #e9e2cf;`), colours)).toEqual(['#begin: #e9e2cf is no key of the config\'s page']);
    // Written another way, in a rule that is not one of the three named: the see-through black of those three is a fault anywhere else.
    const notice = '#notice { position: fixed;';
    for (const other of ['black', 'white', 'rgb(0 0 0)', 'rgb(255, 255, 255)', SEEN_THROUGH.written, '#0000', 'hsl(0 0% 0%)']) {
      expect(faults(change(notice, `${notice} outline-color: ${other};`), colours), other).toEqual([`#notice: ${other} is pure black or pure white`]);
    }
    // And a config with another ground: the nine no longer wear it.
    expect(faults(style, { ...colours, ground: '#201e19' }).filter((one) => one.includes('its ground is'))).toHaveLength(WERE_BLACK.length);
  });

  it('by numbers: the words of the first view reach 7 to 1 or more on every ground the first view lays, and no rule of the first view writes letters in the quiet tone, which is its edges\' colour', () => {
    const grounds = new Set(firstRules.map((rule) => setBy(rule.body, 'background')).filter((one): one is string => one !== null));
    const letters = new Set(firstRules.map((rule) => setBy(rule.body, 'color')).filter((one): one is string => one !== null));
    expect([...grounds].sort()).toEqual([colours.ground, colours.raised].sort());
    expect([...letters]).toEqual([colours.words]);
    for (const ground of grounds) expect(contrast(colours.words, ground), `${colours.words} on ${ground}`).toBeGreaterThanOrEqual(7);
    // The numbers by name, as the config stands: the words on the ground, the words on a button, and the quiet tone on the ground.
    const two = (ratio: number): number => Math.round(ratio * 100) / 100;
    expect([two(contrast(colours.words, colours.ground)), two(contrast(colours.words, colours.raised)), two(contrast(colours.quiet, colours.ground))]).toEqual([11.39, 9.77, 5.67]);
    // The quiet tone is worn as letters by one rule of the page alone, the stats line, a review tool that a plain address never shows.
    expect(rules.filter((rule) => setBy(rule.body, 'color') === colours.quiet).map((rule) => rule.selector)).toEqual(['#stats']);
  });
});

// The still in the phone's view and at a failed start (kit/02-SUBJECT.md, The page: "On a phone or tablet: the still,
// one sentence"; "No WebGL, or a failed start: the still and one sentence"; the lead's word SP-7 of Dec 14, 2026).
// The first view shows the still as it stands, and neither end takes it away. On the built page, in a window:
// tests/core/first-view-page.test.mjs.
describe('the still in the phone\'s view and at a failed start', () => {
  const ids = FIRST_VIEW_IDS;
  const stillNow = (doc: Doc) => [doc.at(ids.still).hidden, doc.at(ids.still).src, doc.at(ids.still).alt];
  const SHOWN = [false, 'page/landing.png', copy.STILL_ALT_WORDS];

  it('a phone or a tablet: the still stays shown with its alt text, beside the one sentence, and nothing is left to press', () => {
    const { doc, view } = stood({ still: 'page/landing.png' });
    expect(stillNow(doc)).toEqual(SHOWN);
    view.elsewhere();
    expect(view.state).toBe('elsewhere');
    expect(stillNow(doc)).toEqual(SHOWN);
    expect([doc.at(ids.sentence).hidden, doc.at(ids.sentence).textContent, doc.at(ids.controls).hidden]).toEqual([false, copy.WALKED_ELSEWHERE_WORDS, true]);
  });

  it('a failed start, while the world loads and after it was ready: the still stays shown, beside the one sentence', () => {
    for (const ready of [false, true]) {
      const { doc, view } = stood({ still: 'page/landing.png' });
      if (ready) expect(view.lineGone(true)).toBe(true);
      view.failed();
      expect(view.state, `ready ${ready}`).toBe('failed');
      expect(stillNow(doc), `ready ${ready}`).toEqual(SHOWN);
      expect([doc.at(ids.sentence).hidden, doc.at(ids.sentence).textContent, doc.at(ids.controls).hidden], `ready ${ready}`).toEqual([false, copy.CANNOT_START_WORDS, true]);
    }
  });

  it('where no still is named, neither end shows a picture or gives it an address', () => {
    for (const end of ['elsewhere', 'failed'] as const) {
      const { doc, view } = stood();
      view[end]();
      expect(stillNow(doc), end).toEqual([true, '', '']);
    }
  });
});

describe('model downloads while the first view stands', () => {
  function held<T>() {
    let give!: (value: T) => void;
    const promise = new Promise<T>(resolve => { give = resolve; });
    return { promise, give };
  }

  // Keep even cleared callbacks so a case can deliver them out of date.
  function clock() {
    const alarms: { run: () => void; active: boolean }[] = [];
    function later(run: () => void, ms: number): () => void {
      expect(ms).toBe(60_000);
      expect(alarms.some(a => a.active)).toBe(false);
      const alarm = { run, active: true };
      alarms.push(alarm);
      return () => { alarm.active = false; };
    }
    function finished() {
      expect(alarms.some(a => a.active)).toBe(false);
      for (const alarm of alarms) alarm.run();
    }
    return { alarms, later, finished };
  }

  it('uses the silence limit only for a live request made before Begin', () => {
    const page = withoutComments(read('src', 'capture', 'interface.ts'));
    const start = page.indexOf('new ModelsDrawer(');
    const ordinary = page.indexOf('return answer.arrayBuffer();', start);
    expect(start).toBeGreaterThan(-1);
    expect(ordinary).toBeGreaterThan(start);
    expect(page.match(/\bfirstModelBytes\(/g)).toHaveLength(1);
    const guarded = page.slice(start, ordinary);
    expect(guarded).toMatch(/if \(mode === 'live' && o\.firstPicture\?\.stands\) \{\s+return firstModelBytes\(address, fetch, /);
    expect(guarded).toContain('window.setTimeout(run, ms)');
    expect(guarded).toContain('window.clearTimeout(timer)');
    expect(MODEL_SILENCE_MS).toBe(60_000);
  });

  it('ends even an unanswered request that ignores abort and discards its late reply', async () => {
    const { alarms, later, finished } = clock();
    const reply = held<Response>(), discarded = held<void>();
    let signal!: AbortSignal;
    const bytes = firstModelBytes('held.glb', (address, { signal: s }) => {
      expect(address).toBe('held.glb');
      signal = s;
      expect(alarms).toHaveLength(1);
      return reply.promise;
    }, later);
    expect(signal.aborted).toBe(false);
    alarms[0]!.run();
    await expect(bytes).rejects.toThrow('model download stalled');
    expect(signal.aborted).toBe(true);
    reply.give(new Response(new ReadableStream<Uint8Array>({
      cancel() { discarded.give(); return Promise.reject(new Error('late cancellation')); },
    }, { highWaterMark: 0 })));
    await discarded.promise;
    expect(alarms).toHaveLength(1);
    finished();
  });

  it('renews on headers and real bytes only, and joins just the views in order', async () => {
    const { alarms, later, finished } = clock();
    const raw = new Uint8Array([99, 4, 5, 6, 98]);
    const parts = [raw.subarray(1, 3), new Uint8Array(0), raw.subarray(3, 4)];
    const counts: number[] = [];
    const body = new ReadableStream<Uint8Array>({
      pull(out) {
        counts.push(alarms.length);
        for (const alarm of alarms.slice(0, -1)) alarm.run();
        const part = parts.shift();
        if (part) out.enqueue(part);
        else out.close();
      },
    }, { highWaterMark: 0 });
    let signal!: AbortSignal;
    const bytes = await firstModelBytes('model.glb', async (_address, { signal: s }) => { signal = s; return new Response(body); }, later);
    expect(counts).toEqual([2, 3, 3, 4]);
    expect([...new Uint8Array(bytes)]).toEqual([4, 5, 6]);
    expect(body.locked).toBe(false);
    finished();
    expect(signal.aborted).toBe(false);
  });

  it('rejects instead of returning partial bytes, without waiting for stream cancellation', async () => {
    const { alarms, later, finished } = clock();
    const reading = held<void>();
    let sent = false, cancelled = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(out) {
        if (sent) { reading.give(); return; }
        sent = true;
        out.enqueue(new Uint8Array([8]));
      },
      cancel() { cancelled++; return new Promise<void>(() => {}); },
    }, { highWaterMark: 0 });
    let signal!: AbortSignal;
    const bytes = firstModelBytes('model.glb', async (_address, { signal: s }) => { signal = s; return new Response(body); }, later);
    await reading.promise;
    expect(alarms).toHaveLength(3);
    alarms[2]!.run();
    await expect(bytes).rejects.toThrow('model download stalled');
    expect(signal.aborted).toBe(true);
    expect(cancelled).toBe(1);
    expect(body.locked).toBe(false);
    finished();
  });

  it('keeps request, site and stream errors and clears the last timer on each', async () => {
    const request = new Error('no route'), stream = new Error('broken stream');
    const body = new ReadableStream<Uint8Array>({ start(out) { out.error(stream); } });
    for (const [ask, reason] of [
      [() => Promise.reject(request), request],
      [async () => new Response(null, { status: 503 }), 'the site answered 503'],
      [async () => new Response(body), stream],
    ] as const) {
      const { later, finished } = clock();
      let signal!: AbortSignal;
      const bytes = firstModelBytes('model.glb', (_address, { signal: s }) => { signal = s; return ask(); }, later);
      if (typeof reason === 'string') await expect(bytes).rejects.toThrow(reason);
      else await expect(bytes).rejects.toBe(reason);
      finished();
      expect(signal.aborted).toBe(false);
    }
    expect(body.locked).toBe(false);
  });

  it('keeps the bound around arrayBuffer when there is no stream', async () => {
    for (const stall of [false, true]) {
      const { alarms, later, finished } = clock();
      const began = held<void>(), reply = held<ArrayBuffer>();
      const answer = new Response(null);
      answer.arrayBuffer = () => { began.give(); return reply.promise; };
      let signal!: AbortSignal;
      const bytes = firstModelBytes('model.glb', async (_address, { signal: s }) => { signal = s; return answer; }, later);
      await began.promise;
      expect(alarms).toHaveLength(2);
      const data = new Uint8Array([7]).buffer;
      if (stall) {
        alarms[1]!.run();
        await expect(bytes).rejects.toThrow('model download stalled');
        reply.give(data);
        await reply.promise;
      } else {
        reply.give(data);
        await expect(bytes).resolves.toBe(data);
      }
      finished();
      expect(signal.aborted).toBe(stall);
    }
  });
});

describe('model downloads started on the ordinary walk after Begin', () => {
  function pending<T>() {
    let give!: (value: T) => void;
    const promise = new Promise<T>(resolve => { give = resolve; });
    return { promise, give };
  }

  it('keeps the opening timer first and uses only owned intervals, not the walk clock or both displays', () => {
    const page = withoutComments(read('src', 'capture', 'interface.ts'));
    const ordered = (...rows: string[]) => {
      let prev = -1;
      for (const row of rows) {
        const at = page.indexOf(row, prev + 1);
        expect(at, row).toBeGreaterThan(prev);
        prev = at;
      }
    };
    ordered('new ModelsDrawer(', "if (mode === 'live' && o.firstPicture?.stands) {",
      'return firstModelBytes(address, fetch, ', 'if (walkModels && diagnostic === null && !handed.loaded) return walkModels.read(address, fetch);',
      'if (!answer.ok) throw new Error(', 'return answer.arrayBuffer();');
    ordered('let diagnostic:', 'const handed: Handed', 'if (drawsWorld) {',
      "if (mode === 'live' && o.firstPicture && partAsked === null && !params.has('preset') && !params.has(TAKE_WORD))",
      'walkModels = new WalkModelReads();', 'startRun(seed, preset);');
    ordered('const sessionFrame =', 'pictureTime(true, elapsedSeconds)', 'if (seconds === null) return;',
      'if (walkModels && headset?.viewerReady) walkModels.frame(seconds);', 'walkFrameSeconds(seconds, resumed)');
    ordered('const stop = followDisplay(', 'if (session) return;', 'pictureTime(false, elapsed)', 'visibleTime(seconds)',
      'if (walking === null) return;', 'walkModels?.frame(walking);', 'pause.flatSeconds(elapsed)');
    expect(page.match(/walkModels\??\.frame\(/g)).toHaveLength(2);
    expect(page.match(/new WalkModelReads\(/g)).toHaveLength(1);
  });

  it('renews just the advancing read at headers and real bytes, even across a long frame', async () => {
    const walk = new WalkModelReads(), headers = pending<Response>();
    const reads = [pending<ReadableStreamDefaultController<Uint8Array>>(), pending<ReadableStreamDefaultController<Uint8Array>>()];
    let turn = 0, live!: AbortSignal, silent!: AbortSignal;
    const continuing = walk.read('near.glb', (_, { signal }) => { live = signal; return headers.promise; });
    const other = walk.read('still.glb', (_, { signal }) => { silent = signal; return pending<Response>().promise; });
    walk.frame(90); // Both started during the preceding interval.
    walk.frame(59);
    expect([live.aborted, silent.aborted]).toEqual([false, false]);
    headers.give(new Response(new ReadableStream<Uint8Array>({
      pull(out) { reads[turn++]!.give(out); },
    }, { highWaterMark: 0 })));
    const first = await reads[0]!.promise;
    walk.frame(1);
    await expect(other).rejects.toThrow('model download stalled');
    expect(silent.aborted).toBe(true);
    walk.frame(59);
    expect(live.aborted).toBe(false);
    first.enqueue(new Uint8Array([4, 8]));
    const second = await reads[1]!.promise;
    walk.frame(75);
    walk.frame(59);
    expect(live.aborted).toBe(false);
    second.close();
    expect([...new Uint8Array(await continuing)]).toEqual([4, 8]);
    walk.frame(90);
    expect(live.aborted).toBe(false);
  });

  it('keeps elapsed silence across hiding, loss and display changes; empty chunks do not renew', async () => {
    const walk = new WalkModelReads(), life = new AbortController();
    const tab = Object.assign(new EventTarget(), { hidden: false }), visible = visibleWalkTime(tab, life.signal);
    const flat = (seconds: number | null) => {
      if (seconds === null) return;
      const elapsed = visible(seconds);
      if (elapsed !== null) walk.frame(elapsed);
    };
    const sent = pending<void>(), empty = pending<void>(), consumed = pending<void>();
    let pulls = 0, cancelled = 0, observed!: AbortSignal;
    const body = new ReadableStream<Uint8Array>({
      pull(out) {
        if (++pulls === 1) out.enqueue(new Uint8Array([7]));
        else if (pulls === 2) {
          sent.give();
          return empty.promise.then(() => { out.enqueue(new Uint8Array(0)); });
        } else consumed.give();
      },
      cancel() { cancelled++; },
    }, { highWaterMark: 0 });
    const bytes = walk.read('paused.glb', async (_, { signal }) => { observed = signal; return new Response(body); });
    await sent.promise;
    flat(0);
    flat(35);
    tab.hidden = true;
    flat(240);
    tab.hidden = false;
    flat(240);
    tab.dispatchEvent(new Event('visibilitychange'));
    flat(240);
    const page = { session: false, lost: false, givenBacks: 0 };
    const loss = { ...page, lost: true }, back = { ...page, givenBacks: 1 };
    flat(graphicsFrame(page, loss, 500).elapsed);
    flat(graphicsFrame(loss, back, 500).elapsed);
    walk.frame(0); // First tracked frame after entry or a tracking gap.
    walk.frame(24);
    flat(graphicsFrame({ ...back, session: true }, back, 500).elapsed);
    empty.give();
    await consumed.promise; // The empty view has been read and the reader is waiting for more.
    expect(pulls).toBe(3);
    for (const dt of [NaN, Infinity, -15, 0]) walk.frame(dt);
    expect(observed.aborted).toBe(false);
    flat(1);
    await expect(bytes).rejects.toThrow('model download stalled');
    walk.frame(100);
    expect([cancelled, observed.aborted, body.locked]).toEqual([1, true, false]);
    life.abort();
  });

  function thing(unit: string, z: number): BuiltModel {
    const pose: BuiltModel['pose'] = { p: [0, 0, z], q: [0, 0, 0, 1] };
    const label = { part: unit + '.stone', piece: 'whole', unit, pose };
    return { ...label, is: 'model', standIn: false, file: 'public/' + unit + '.glb',
      failedStandIn: { ...label, is: 'standin', standIn: true, shape: { kind: 'box', size: [1, 1, 1] } } };
  }

  // Use the real demand and spare queues. Never open an address or pass invented bytes to the parser.
  function queue(ask: Parameters<WalkModelReads['read']>[1]) {
    const walk = new WalkModelReads(), calls: string[] = [];
    const drawer = new ModelsDrawer('https://walk.invalid/', address => {
      const file = new URL(address).pathname.slice(1);
      calls.push(file);
      return walk.read(file, ask);
    }, null, null, () => null);
    const show = (...models: BuiltModel[]) => drawer.show(models, undefined, [0, 0, 0]);
    return { walk, calls, drawer, show };
  }

  it('releases the newest wave after old demand goes silent, with no reread or substitute for a different piece', async () => {
    const old = thing('gate', 1), obsolete = thing('distant', 9), current = thing('hall', 2);
    let stalled!: AbortSignal, refused!: AbortSignal;
    const { walk, calls, drawer, show } = queue((file, { signal }) => {
      if (file === 'gate.glb') { stalled = signal; return pending<Response>().promise; }
      refused = signal;
      return Promise.reject(new Error('offline'));
    });
    show(old, obsolete);
    show(current);
    const ready = drawer.settled();
    walk.frame(0);
    walk.frame(59);
    expect(calls).toEqual(['gate.glb']);
    expect(drawer.loading).toBe(true);
    expect(drawer.substituteOf(old)).toBeNull();
    walk.frame(1);
    await ready;
    expect(drawer.describe().failed).toEqual([{ file: current.file, why: 'offline' }]);
    show(old, current);
    expect(drawer.fileCounts()).toEqual({ files: 2, loading: 0, failed: 2 });
    expect(drawer.describe().failed[0]).toEqual({ file: old.file, why: 'model download stalled' });
    expect(drawer.substituteOf(old)).toBe(old.failedStandIn);
    expect(drawer.substituteOf({ ...old, piece: 'other' })).toBeNull();
    expect(drawer.aheadFailures()).toEqual([]);
    walk.frame(0);
    walk.frame(100);
    expect([stalled.aborted, refused.aborted]).toEqual([true, false]);
    expect(calls).toEqual(['gate.glb', 'hall.glb']);
  });

  it('lets demand pass a silent spare and gives the now visible file its own chance, ignoring the late spare', async () => {
    const spare = thing('near', 1), other = thing('hall', 4);
    const late = pending<Response>(), demand = pending<Response>(), requested = pending<void>(), discarded = pending<void>();
    let prefetch!: AbortSignal, visible!: AbortSignal, tries = 0;
    const { walk, calls, drawer, show } = queue((file, { signal }) => {
      if (file === 'hall.glb') return Promise.reject(new Error('offline'));
      if (++tries === 1) { prefetch = signal; return late.promise; }
      visible = signal;
      requested.give();
      return demand.promise;
    });
    show();
    drawer.askAhead([spare, spare]);
    show(spare, other);
    show(other);
    await drawer.settled();
    expect(calls).toEqual(['near.glb', 'hall.glb']);
    expect(drawer.loading).toBe(false);
    show(spare);
    let settled = false;
    const ready = drawer.settled().then(() => { settled = true; });
    walk.frame(0);
    walk.frame(59);
    expect(drawer.loading).toBe(true);
    expect(drawer.aheadFailures()).toEqual([]);
    walk.frame(1);
    await requested.promise;
    expect([prefetch.aborted, visible.aborted]).toEqual([true, false]);
    expect(drawer.aheadFailures()).toEqual([{ file: spare.file, why: 'model download stalled' }]);
    expect(drawer.substituteOf(spare)).toBeNull();
    late.give(new Response(new ReadableStream<Uint8Array>({
      cancel() { discarded.give(); },
    }, { highWaterMark: 0 })));
    await discarded.promise;
    expect(settled).toBe(false);
    expect(drawer.fileCounts()).toEqual({ files: 1, loading: 1, failed: 0 });
    demand.give(new Response(null, { status: 503 }));
    await ready;
    show(spare);
    expect(drawer.describe().failed).toEqual([{ file: spare.file, why: 'the site answered 503' }]);
    expect(drawer.substituteOf(spare)).toBe(spare.failedStandIn);
    expect(calls).toEqual(['near.glb', 'hall.glb', 'near.glb']);
  });

  it('skips a repeated miss in the spare list without demanding an absent file', async () => {
    const one = thing('one', 1), two = thing('two', 2);
    const next = pending<void>();
    const { walk, calls, drawer, show } = queue(file => {
      if (file === 'one.glb') return pending<Response>().promise;
      next.give();
      return Promise.reject(new Error('offline'));
    });
    show();
    drawer.askAhead([one, one, two]);
    walk.frame(0);
    walk.frame(59);
    expect(calls).toEqual(['one.glb']);
    walk.frame(1);
    await next.promise;
    expect(calls).toEqual(['one.glb', 'two.glb']);
    expect(drawer.aheadFailures()[0]).toEqual({ file: one.file, why: 'model download stalled' });
    expect(drawer.substituteOf(one)).toBeNull();
    expect(drawer.fileCounts()).toEqual({ files: 0, loading: 0, failed: 0 });
  });
});

describe('returning to the desktop walk by keyboard', () => {
  it('places the walk before help and the headset controls and shows keyboard focus', () => {
    const order = ['view', 'keys', 'enter', 'smooth'].map(id => html.indexOf('id="' + id + '"'));
    expect(order.every((at, i) => at >= 0 && (i === 0 || order[i - 1]! < at))).toBe(true);
    expect(html).toMatch(/#view:focus-visible\s*\{[^}]*outline:\s*2px solid currentColor;/);
    expect(copy.WALK_VIEW_WORDS).toMatch(/\S/);
    expect(copy.WALK_VIEW_WORDS).not.toBe(copy.WALK_KEYS_WORDS);
  });

  // A model of the elements and their eligibility, not a simulation of browser focus traversal.
  it('keeps the walk reachable with hidden, short or scrolling help, except under cover or in a session', () => {
    let covered = true, session = false;
    let refresh!: () => void, keydown!: (e: KeyboardEvent) => void;
    const change = new Map<object, () => void>(), resize = new Map<object, () => void>();
    const stage = { classList: { contains: (name: string) => name === 'covered' && covered } };
    const doc = {
      activeElement: null as object | null, hidden: false, hasFocus: () => true,
      getElementById: (id: string) => id === 'stage' ? stage : null,
      defaultView: { addEventListener(type: string, fn: typeof keydown) { if (type === 'keydown') keydown = fn; } },
    };
    const node = (id: string, tag = 'pre') => {
      const attrs = new Map<string, string>();
      return {
        id, ownerDocument: doc, parentElement: id === 'view' ? stage : null,
        hidden: false, inert: false, clientHeight: 100, scrollHeight: 100, scrollTop: 0,
        focus: vi.fn(), blur: vi.fn(() => { doc.activeElement = null; }),
        matches: (selectors: string) => selectors.split(/,\s*/).includes(tag), closest: () => null,
        setAttribute: (k: string, v: string) => attrs.set(k, String(v)),
        removeAttribute: (k: string) => attrs.delete(k), getAttribute: (k: string) => attrs.get(k) ?? null,
        get tabIndex() { return Number(attrs.get('tabindex') ?? (tag === 'button' || tag === 'input' ? 0 : -1)); },
        set tabIndex(n: number) { attrs.set('tabindex', String(n)); },
      };
    };
    const view = node('view', 'canvas'), list = node('keys'), guide = node('keyGuide');
    const enter = node('enter', 'button'), smooth = node('smooth', 'input');
    const tabs = () => [view, list, enter, smooth].filter(el => el.tabIndex === 0).map(el => el.id);
    const allowed = (target: typeof view, code: string, repeat = false) => desktopKeyAllowed(
      { target, code, repeat } as unknown as KeyboardEvent, doc as unknown as Document);
    const page = (target: typeof view, key: string, shiftKey = false) => {
      const preventDefault = vi.fn();
      keydown({ target, key, shiftKey, preventDefault } as unknown as KeyboardEvent);
      return preventDefault.mock.calls.length;
    };
    const blocked = () => covered || session;
    const check = (overflow: boolean) => {
      expect(view.getAttribute('tabindex')).toBe(blocked() ? null : '0');
      expect(view.getAttribute('role')).toBe(blocked() ? null : 'region');
      expect(view.getAttribute('aria-label')).toBe(blocked() ? null : copy.WALK_VIEW_WORDS);
      expect(tabs()).toEqual([...(blocked() ? [] : ['view']), ...(overflow ? ['keys'] : []), 'enter', 'smooth']);
      expect(guide.hidden).toBe(!overflow);
      expect(list.getAttribute('aria-describedby')).toBe(overflow ? 'keyGuide' : null);
      expect(view.focus).not.toHaveBeenCalled();
      expect(enter.blur).not.toHaveBeenCalled();
      expect(smooth.blur).not.toHaveBeenCalled();
    };
    try {
      vi.stubGlobal('MutationObserver', class {
        constructor(private update: () => void) {}
        observe(target: object, options: MutationObserverInit) {
          expect(options.attributeFilter).toContain(target === stage ? 'class' : 'hidden');
          change.set(target, this.update);
        }
      });
      vi.stubGlobal('ResizeObserver', class {
        constructor(private update: (entries: unknown[]) => void) {}
        observe(target: object) { resize.set(target, () => this.update([{ target }])); }
      });
      list.hidden = true;
      const element = (el: typeof view) => el as unknown as HTMLElement;
      guideKeyList(element(list), element(guide), element(view), blocked, update => { refresh = update; });
      check(false);
      expect(allowed(view, 'Enter')).toBe(false);
      covered = false;
      change.get(stage)!();
      check(false); // Hidden help.
      doc.activeElement = enter;
      list.hidden = false;
      change.get(list)!();
      check(false); // All lines fit.
      expect(doc.activeElement).toBe(enter);
      for (const code of ['KeyW', 'KeyH', 'KeyP', 'Enter']) {
        expect(allowed(view, code)).toBe(true);
        expect(allowed(enter, code)).toBe(false);
        expect(allowed(smooth, code)).toBe(false);
      }
      for (const code of ['KeyP', 'Enter']) expect(allowed(view, code, true)).toBe(false);
      doc.activeElement = smooth;
      list.scrollHeight = 350;
      resize.get(list)!();
      check(true);
      expect(doc.activeElement).toBe(smooth);
      expect(page(view, 'Tab')).toBe(0);
      expect(page(enter, 'Tab', true)).toBe(0);
      expect(page(smooth, 'End')).toBe(0);
      expect(page(view, 'End')).toBe(1);
      expect(list.scrollTop).toBe(250);
      session = true;
      refresh();
      check(false);
      expect(doc.activeElement).toBe(smooth);
      expect(page(view, 'Home')).toBe(0);
      session = false;
      refresh();
      check(true);
      expect(doc.activeElement).toBe(smooth);
      doc.activeElement = view;
      list.hidden = true;
      change.get(list)!();
      check(false);
      expect(view.blur).not.toHaveBeenCalled();
      covered = true;
      change.get(stage)!();
      check(false);
      expect(view.blur).toHaveBeenCalledTimes(1);
      expect(doc.activeElement).toBeNull();
      expect(allowed(view, 'KeyP')).toBe(false);
    } finally { vi.unstubAllGlobals(); }
  });
});
