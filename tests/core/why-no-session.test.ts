// Why no headset session can start at this address (src/capture/why-no-session.ts; the lead's words SP-8 and
// SP-28 of Dec 14, 2026), by text and by numbers, with a made browser. No page is opened and nothing is drawn.
// The first view tells three cases apart, and what is held here, by name:
//   (a) the browser has no headset interface, or it answers no: nothing is said, and the page is as it was;
//   (b) the browser has the interface and this page may not use it, by a policy that forbids the feature or by a
//       question the browser refuses: one sentence in the first view; inside another page it says so and the
//       link that index.html holds, empty and hidden, is given the page's own address as it reads at that
//       moment (the lead's word SP-29: no code makes an element); at the top page the sentence says only what
//       was read, a policy or a refusal, and no link shows; the flat walk begins at the press as elsewhere; on
//       a screen that is touched alone the world is not loaded and the phone's sentence is never said;
//   (c) the page is allowed and the browser answers yes: Begin asks the session, as it did;
//   - what a page inside a frame can know of its own address, and what the link then holds;
//   - the words stand in src/copy.ts, the part in index.html, and the page's start (src/main.ts) asks once.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FIRST_VIEW_IDS, FirstView, SESSION_ANSWER_MS, TOUCH_ALONE, UNDER_FIRST_VIEW, answeredWithin, notAllowedWords, touchAlone } from '../../src/capture/first-view.ts';
import type { FirstViewDoors } from '../../src/capture/first-view.ts';
import { answeredAfter } from '../../src/capture/first-view.ts';
import { SESSION_MODE } from '../../src/capture/headset.ts';
import { readHost } from '../../src/capture/host.ts';
import { notAllowedHere, ownAddress, sessionAnswer } from '../../src/capture/why-no-session.ts';
import type { SessionAnswer, XrAsked } from '../../src/capture/why-no-session.ts';
import * as copy from '../../src/copy.ts';

const ROOT = resolve(__dirname, '..', '..');
const read_ = (...parts: string[]): string => readFileSync(resolve(ROOT, ...parts), 'utf8');
const FEATURE = JSON.parse(read_('config', 'showcase.json')).host.xrCheck as string;

/** A made headset interface: it counts what it is asked, and answers as it is told to. */
function made(answer: () => Promise<unknown>): { xr: XrAsked; asked: string[] } {
  const asked: string[] = [];
  return { asked, xr: { isSessionSupported: (mode: string) => { asked.push(mode); return answer(); } } };
}
/** The refusal the text of WebXR names: a rejection whose name is SecurityError. */
const securityError = (): Error => Object.assign(new Error('the document is not allowed to use this feature'), { name: 'SecurityError' });

describe('what the browser says of a headset session (src/capture/why-no-session.ts)', () => {
  it('case (a), no headset interface at all: none, whatever the page\'s policy says, and nothing is asked', async () => {
    for (const allowed of [true, false, null]) {
      for (const xr of [undefined, null, {}, { isSessionSupported: 'yes' } as unknown as XrAsked]) {
        expect(await sessionAnswer(allowed, xr, SESSION_MODE), `${String(allowed)} ${JSON.stringify(xr)}`).toBe('none');
      }
    }
  });

  it('case (a), the browser answers no: no, where the policy allows the feature and where it could not be read; anything but a plain yes is no', async () => {
    for (const allowed of [true, null]) {
      for (const said of [false, undefined, null, 'true', 1]) {
        const browser = made(() => Promise.resolve(said));
        expect(await sessionAnswer(allowed, browser.xr, SESSION_MODE), `${String(allowed)} ${String(said)}`).toBe('no');
        expect(browser.asked).toEqual([SESSION_MODE]);
      }
    }
  });

  it('case (b) by a policy that forbids the feature: forbidden, and the browser is not asked, so it writes nothing into the console', async () => {
    for (const answer of [() => Promise.resolve(true), () => Promise.resolve(false), () => Promise.reject(securityError())]) {
      const browser = made(answer);
      expect(await sessionAnswer(false, browser.xr, SESSION_MODE)).toBe('forbidden');
      expect(browser.asked).toEqual([]);
    }
    // The policy as the page reads it inside a frame that was given no leave (src/capture/host.ts).
    const inFrame = readHost({ self: {}, top: {}, document: { permissionsPolicy: { allowsFeature: () => false } } }, FEATURE);
    expect([inFrame.topPage, inFrame.xr.allowed]).toEqual([false, false]);
    expect(await sessionAnswer(inFrame.xr.allowed, made(() => Promise.resolve(true)).xr, SESSION_MODE)).toBe('forbidden');
  });

  it('case (b) by a question the browser refuses: refused, told apart from the answer no; by the name the text of WebXR gives, by any other name, and where the question throws at once', async () => {
    for (const allowed of [true, null]) {
      const byName = made(() => Promise.reject(securityError()));
      expect(await sessionAnswer(allowed, byName.xr, SESSION_MODE), String(allowed)).toBe('refused');
      expect(byName.asked).toEqual([SESSION_MODE]);
      expect(await sessionAnswer(allowed, made(() => Promise.reject(new Error('another fault'))).xr, SESSION_MODE)).toBe('refused');
      expect(await sessionAnswer(allowed, made(() => Promise.reject('no words')).xr, SESSION_MODE)).toBe('refused');
      expect(await sessionAnswer(allowed, made(() => { throw securityError(); }).xr, SESSION_MODE)).toBe('refused');
    }
    // A browser that gives the page no way to read its policy (src/capture/host.ts: null) is asked, and its refusal is heard.
    const unread = readHost({ self: {}, top: {}, document: {} }, FEATURE);
    expect(unread.xr.allowed).toBe(null);
    expect(await sessionAnswer(unread.xr.allowed, made(() => Promise.reject(securityError())).xr, SESSION_MODE)).toBe('refused');
  });

  it('case (c), allowed and yes: yes, asked once, for the kind of session the walker enters', async () => {
    expect(SESSION_MODE).toBe('immersive-vr');
    for (const allowed of [true, null]) {
      const browser = made(() => Promise.resolve(true));
      expect(await sessionAnswer(allowed, browser.xr, SESSION_MODE), String(allowed)).toBe('yes');
      expect(browser.asked).toEqual(['immersive-vr']);
    }
  });

  it('case (b) is the two answers forbidden and refused, and no other', () => {
    const all: SessionAnswer[] = ['none', 'no', 'forbidden', 'refused', 'yes'];
    expect(all.filter((answer) => notAllowedHere(answer))).toEqual(['forbidden', 'refused']);
  });

  it('what a page inside a frame can know of its own address: all of it; the link holds it whole, with its search and its hash, and a document with no address of the web gets none', () => {
    for (const address of ['https://host.example/', 'https://host.example/app/index.html?shared=1&x=y#part', 'http://127.0.0.1:4173/?a=b', 'HTTPS://Host.Example/a']) {
      expect(ownAddress(address), address).toBe(address);
    }
    for (const address of ['about:srcdoc', 'about:blank', 'blob:https://host.example/3f6c', 'data:text/html,hello', 'file:///home/a/index.html', 'javascript:void 0', '', 'https://', 'https:///a', 'https://host.example/a b']) {
      expect(ownAddress(address), address).toBe(null);
    }
  });
});

// A document of this file, as index.html stands before any script: parts by their ids. It has no way to make an
// element: a first view that tried would fail here.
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
  send(kind: string): void { for (const run of this.heard.get(kind) ?? []) run({ type: kind }); }
}
class Doc {
  focused: string | null = null;
  readonly parts = new Map<string, Part>();
  readonly defaultView = { addEventListener: (): void => undefined };
  constructor(ids: readonly string[]) { for (const id of ids) this.parts.set(id, new Part(this, id)); }
  getElementById(id: string): Part | null { return this.parts.get(id) ?? null; }
  at(id: string): Part {
    const part = this.parts.get(id);
    if (!part) throw new Error(`no part ${id}`);
    return part;
  }
}

const ids = FIRST_VIEW_IDS;
/** A first view on a document of this file: the parts that index.html hides are hidden, the sentence of case (b) and its link among them. */
function stood(): { doc: Doc; view: FirstView; calls: string[] } {
  const doc = new Doc([...Object.values(ids), ...UNDER_FIRST_VIEW]);
  for (const id of [ids.view, ids.still, ids.sentence, ids.why, ids.whyLink, ids.session, ids.howPanel, ids.creditsPanel, ids.notices]) doc.at(id).hidden = true;
  doc.at(ids.begin).setAttribute('aria-disabled', 'true');
  for (const id of [ids.how, ids.credits]) doc.at(id).setAttribute('aria-expanded', 'false');
  for (const id of [ids.whyLink, ids.notices]) { doc.at(id).setAttribute('target', '_blank'); doc.at(id).setAttribute('rel', 'noopener'); }
  const calls: string[] = [];
  const doors: FirstViewDoors = {
    name: 'The name of the piece', still: null, keyLines: ['W  forward'], credits: ['a row'], smooth: false,
    uncover: () => { calls.push('uncover'); },
    enterSession: () => { calls.push('enterSession'); return Promise.resolve(true); },
    pressed: () => { calls.push('pressed'); },
    setSmooth: () => undefined,
  };
  const view = new FirstView(doc as unknown as Document, doors);
  view.stand();
  return { doc, view, calls };
}
const OWN = 'https://host.example/app/?shared=1#part';
const own = (): string => OWN;
/** The part of case (b) as a visitor meets it: whether it shows, its sentence, and its link (whether it shows, its words, its address or null). */
function why(doc: Doc): { shown: boolean; words: string; link: { shown: boolean; words: string; href: string | null } } {
  const link = doc.at(ids.whyLink);
  return { shown: !doc.at(ids.why).hidden, words: doc.at(ids.whyWords).textContent, link: { shown: !link.hidden, words: link.textContent, href: link.getAttribute('href') } };
}
const SILENT = { shown: false, words: '', link: { shown: false, words: '', href: null } };

describe('the first view in the three cases', () => {
  it('case (a): nothing is said; the part of the sentence stays hidden and empty, its link hidden, empty and with no address, and the phone\'s page is the phone\'s as it was', () => {
    const computer = stood();
    computer.view.sessionOffered(false);
    expect(why(computer.doc)).toEqual(SILENT);
    expect([computer.doc.at(ids.controls).hidden, computer.doc.at(ids.session).hidden]).toEqual([false, true]);
    const phone = stood();
    phone.view.sessionOffered(false);
    phone.view.elsewhere();
    expect([phone.doc.at(ids.sentence).hidden, phone.doc.at(ids.sentence).textContent]).toEqual([false, copy.WALKED_ELSEWHERE_WORDS]);
    expect(why(phone.doc)).toEqual(SILENT);
  });

  it('case (b) inside another page, by a forbidden policy and by a refused question alike: one sentence says so, and the link beside it shows with its words and the page\'s own address, whole; it opens as index.html wrote it', () => {
    for (const answer of ['forbidden', 'refused'] as const) {
      const { doc, view } = stood();
      view.sessionOffered(false);
      view.notAllowed(answer, true, own);
      expect(why(doc), answer).toEqual({ shown: true, words: copy.IN_ANOTHER_PAGE_WORDS, link: { shown: true, words: copy.OPEN_BY_ITSELF_WORDS, href: OWN } });
      // How it opens is the file's word, and the script lays nothing over it.
      expect([doc.at(ids.whyLink).getAttribute('target'), doc.at(ids.whyLink).getAttribute('rel')]).toEqual(['_blank', 'noopener']);
      expect([...doc.at(ids.whyLink).attributes.keys()].sort()).toEqual(['href', 'rel', 'target']);
      // Said again, it is laid again and not twice.
      view.notAllowed(answer, true, own);
      expect(why(doc)).toEqual({ shown: true, words: copy.IN_ANOTHER_PAGE_WORDS, link: { shown: true, words: copy.OPEN_BY_ITSELF_WORDS, href: OWN } });
    }
    // The lead's words for it: the address is shown inside another page and cannot start a headset session.
    expect(copy.IN_ANOTHER_PAGE_WORDS).toMatch(/^This address is shown inside another page\b/);
    expect(copy.IN_ANOTHER_PAGE_WORDS).toMatch(/\bcannot start a headset session\b/);
  });

  it('the address the link is given is the page\'s own, read from the page at that moment and not before: it is asked once at each saying, and a page whose address has changed since gets the address it has then', () => {
    const { doc, view } = stood();
    const read: string[] = [];
    let now = 'https://host.example/app/';
    const address = (): string => { read.push(now); return now; };
    expect(read, 'nothing is read while the first view stands and says nothing').toEqual([]);
    now = 'https://host.example/app/?shared=1#part';
    view.notAllowed('forbidden', true, address);
    expect([read, why(doc).link.href]).toEqual([['https://host.example/app/?shared=1#part'], 'https://host.example/app/?shared=1#part']);
    now = 'https://host.example/app/?shared=1#later';
    view.notAllowed('forbidden', true, address);
    expect([read.length, why(doc).link.href]).toEqual([2, 'https://host.example/app/?shared=1#later']);
    // The page's start hands in the page's own location, to be read then (src/main.ts).
    expect(read_('src', 'main.ts')).toContain('first.notAllowed(why, !host.topPage, () => location.href);');
    // At the top page no link shows, and the address is not read at all.
    const top = stood();
    top.view.notAllowed('forbidden', false, address);
    expect(read.length).toBe(2);
  });

  it('case (b): the flat walk stays usable; the first view stands as it stood, the session\'s parts stay away, and Begin starts the walk on the flat screen at its press and asks no session', () => {
    const { doc, view, calls } = stood();
    doc.at(ids.how).send('click');
    view.sessionOffered(false);
    view.notAllowed('forbidden', true, own);
    expect(view.state).toBe('loading');
    expect([doc.at(ids.controls).hidden, doc.at(ids.session).hidden, doc.at(ids.howPanel).hidden], 'the controls stand, an open panel stays open').toEqual([false, true, false]);
    expect([doc.at(ids.sentence).hidden, doc.at(ids.sentence).textContent], 'the one sentence of an end is not said').toEqual([true, '']);
    expect(view.lineGone(true)).toBe(true);
    expect([view.state, doc.at(ids.begin).getAttribute('aria-disabled'), doc.at(ids.why).hidden]).toEqual(['ready', 'false', false]);
    doc.at(ids.begin).send('click');
    expect(calls).toEqual(['pressed', 'uncover']);
    expect([view.state, doc.at(ids.view).hidden]).toEqual(['begun', true]);
    // Once the visitor has begun nothing more is said, and the address is not read.
    doc.at(ids.whyWords).textContent = '';
    let read = 0;
    view.notAllowed('refused', true, () => { read += 1; return OWN; });
    expect([doc.at(ids.whyWords).textContent, read]).toEqual(['', 0]);
  });

  it('case (b) inside another page, where the page has no address that opens by itself: the sentence alone; the link stays hidden and empty and holds no address, and one that was laid before is taken back', () => {
    const { doc, view } = stood();
    view.notAllowed('forbidden', true, () => 'about:srcdoc');
    expect(why(doc)).toEqual({ shown: true, words: copy.IN_ANOTHER_PAGE_WORDS, link: SILENT.link });
    view.notAllowed('forbidden', true, own);
    expect(why(doc).link).toEqual({ shown: true, words: copy.OPEN_BY_ITSELF_WORDS, href: OWN });
    view.notAllowed('forbidden', true, () => 'blob:https://host.example/3f6c');
    expect(why(doc)).toEqual({ shown: true, words: copy.IN_ANOTHER_PAGE_WORDS, link: SILENT.link });
  });

  it('case (b) at the top page: each sentence says only what was read. A policy read as forbidding: the sentence of the policy. A refused question: that the browser refused, and no cause. Neither speaks of another page, and no link shows', () => {
    const forbidden = stood();
    forbidden.view.notAllowed('forbidden', false, own);
    expect(why(forbidden.doc)).toEqual({ shown: true, words: copy.POLICY_FORBIDS_WORDS, link: SILENT.link });
    const refused = stood();
    refused.view.notAllowed('refused', false, own);
    expect(why(refused.doc)).toEqual({ shown: true, words: copy.BROWSER_REFUSED_WORDS, link: SILENT.link });
    expect(copy.POLICY_FORBIDS_WORDS).toMatch(/\bpolicy\b/);
    expect(copy.BROWSER_REFUSED_WORDS).toMatch(/\bbrowser refused\b/);
    // The refusal's sentence names no cause: no policy, no frame, no other page.
    expect(copy.BROWSER_REFUSED_WORDS).not.toMatch(/policy|because|another page|frame|allow/i);
    for (const words of [copy.POLICY_FORBIDS_WORDS, copy.BROWSER_REFUSED_WORDS]) {
      expect(words).not.toMatch(/another page/);
      expect(words).toMatch(/\bheadset session\b/);
    }
    // The three sentences are three, and which is said is one rule (notAllowedWords).
    expect(new Set([copy.IN_ANOTHER_PAGE_WORDS, copy.POLICY_FORBIDS_WORDS, copy.BROWSER_REFUSED_WORDS]).size).toBe(3);
    expect([notAllowedWords('forbidden', true), notAllowedWords('refused', true), notAllowedWords('forbidden', false), notAllowedWords('refused', false)])
      .toEqual([copy.IN_ANOTHER_PAGE_WORDS, copy.IN_ANOTHER_PAGE_WORDS, copy.POLICY_FORBIDS_WORDS, copy.BROWSER_REFUSED_WORDS]);
  });

  it('case (b) on a screen that is touched alone: the phone\'s sentence is never shown; the sentence of case (b) and its link stand, nothing else is left to press, and no later end says it either', () => {
    expect(TOUCH_ALONE).toEqual(['(hover: none)', '(pointer: coarse)']);
    expect([touchAlone(() => true), touchAlone((query) => query === '(hover: none)'), touchAlone((query) => query === '(pointer: coarse)'), touchAlone(() => false)]).toEqual([true, false, false, false]);
    const { doc, view, calls } = stood();
    doc.at(ids.credits).send('click');
    view.sessionOffered(false);
    view.notAllowed('refused', true, own);
    view.notWalkedHere();
    expect(view.state).toBe('elsewhere');
    expect([doc.at(ids.controls).hidden, doc.at(ids.creditsPanel).hidden, doc.at(ids.notices).hidden]).toEqual([true, true, true]);
    expect(why(doc)).toEqual({ shown: true, words: copy.IN_ANOTHER_PAGE_WORDS, link: { shown: true, words: copy.OPEN_BY_ITSELF_WORDS, href: OWN } });
    const sentence = doc.at(ids.sentence);
    expect([sentence.hidden, sentence.textContent]).toEqual([true, '']);
    // The phone's call after it, the line going with no world, and a failed start: none of them says the phone's sentence.
    view.elsewhere();
    expect(view.lineGone(false)).toBe(true);
    view.failed();
    expect([view.state, sentence.hidden, sentence.textContent]).toEqual(['elsewhere', true, '']);
    expect(why(doc).words).not.toContain(copy.WALKED_ELSEWHERE_WORDS);
    doc.at(ids.begin).send('click');
    expect(calls).toEqual([]);
    // It ends the loading alone: once the world is ready, or after another end, it changes nothing.
    const ready = stood();
    ready.view.lineGone(true);
    ready.view.notWalkedHere();
    expect([ready.view.state, ready.doc.at(ids.controls).hidden]).toEqual(['ready', false]);
  });

  it('case (c), allowed and yes: nothing is said; the session\'s parts show and Begin asks the session inside its press, as it did', async () => {
    const { doc, view, calls } = stood();
    view.sessionOffered(true);
    expect(why(doc)).toEqual(SILENT);
    expect(doc.at(ids.session).hidden).toBe(false);
    view.lineGone(true);
    doc.at(ids.begin).send('click');
    expect(calls).toEqual(['pressed', 'enterSession']);
    expect(view.state).toBe('entering');
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    expect([view.state, calls]).toEqual(['begun', ['pressed', 'enterSession', 'uncover']]);
  });

  it('an answer that comes after the bound, a yes or a refusal: the two answers that end at the bound stay as case (a), the session\'s parts hidden and nothing said of case (b); what hears the late answer itself is held below (the lead\'s word SP-30, point 5)', async () => {
    const { doc, view } = stood();
    const waits: (() => void)[] = [];
    const later = (run: () => void): void => { waits.push(run); };
    let answer: (said: SessionAnswer) => void = () => undefined;
    const asked = new Promise<SessionAnswer>((say) => { answer = say; });
    // As src/main.ts derives the two from the one answer.
    const offered = answeredWithin(asked.then((said) => said === 'yes'), SESSION_ANSWER_MS, false, later);
    const notAllowed = answeredWithin(asked.then((said) => (notAllowedHere(said) ? said : null)), SESSION_ANSWER_MS, null, later);
    void offered.then((yes) => view.sessionOffered(yes));
    void notAllowed.then((said) => { if (said) view.notAllowed(said, true, own); });
    for (const run of waits) run();
    answer('yes');
    expect([await offered, await notAllowed]).toEqual([false, null]);
    await Promise.resolve();
    expect([doc.at(ids.session).hidden, why(doc)]).toEqual([true, SILENT]);
    // The same with a refusal that comes late.
    let refuse: (said: SessionAnswer) => void = () => undefined;
    const second = new Promise<SessionAnswer>((say) => { refuse = say; });
    const lateWaits: (() => void)[] = [];
    const lateNotAllowed = answeredWithin(second.then((said) => (notAllowedHere(said) ? said : null)), SESSION_ANSWER_MS, null, (run) => { lateWaits.push(run); });
    lateWaits[0]();
    refuse('refused');
    expect(await lateNotAllowed).toBe(null);
  });
});

describe('the words, the part and the page\'s start', () => {
  const html = read_('index.html');
  const main = read_('src', 'main.ts');
  const SENTENCES = [copy.IN_ANOTHER_PAGE_WORDS, copy.POLICY_FORBIDS_WORDS, copy.BROWSER_REFUSED_WORDS];

  it('the four lines stand in src/copy.ts, three plain sentences and a label; no script holds them as letters', () => {
    expect(SENTENCES).toEqual([
      'This address is shown inside another page, and there it cannot start a headset session.',
      'The policy of this page does not allow it to start a headset session.',
      'This browser refused to say whether a headset session can start at this address.',
    ]);
    expect(copy.OPEN_BY_ITSELF_WORDS).toBe('Open this address in a tab of its own');
    for (const words of SENTENCES) expect(words).toMatch(/^[A-Z][A-Za-z ,']+\.$/);
    expect(copy.OPEN_BY_ITSELF_WORDS).toMatch(/^[A-Z][A-Za-z ]+$/);
    for (const file of ['src/main.ts', 'src/capture/first-view.ts', 'src/capture/why-no-session.ts', 'index.html']) {
      for (const words of [...SENTENCES, copy.OPEN_BY_ITSELF_WORDS]) expect(read_(...file.split('/')).includes(words), `${file}: ${words}`).toBe(false);
    }
  });

  it('index.html holds the part once, hidden, a polite live region between the one sentence and the controls; in it the place of the words, empty, and the link, empty and hidden, with no address as written; it opens with the same words as the link to the notices', () => {
    const link = `<a id="${ids.whyLink}" hidden target="_blank" rel="noopener"></a>`;
    const part = `<p id="${ids.why}" hidden role="status"><span id="${ids.whyWords}"></span> ${link}</p>`;
    expect(html.split(part).length - 1).toBe(1);
    for (const id of [ids.why, ids.whyWords, ids.whyLink]) expect(html.split(`id="${id}"`).length - 1, id).toBe(1);
    const at = html.indexOf(part);
    expect(at).toBeGreaterThan(html.indexOf(`<p id="${ids.sentence}"`));
    expect(at).toBeLessThan(html.indexOf(`<div id="${ids.controls}"`));
    const tag = /<a id="firstWhyLink"[^>]*>/.exec(html)?.[0] ?? '';
    expect(tag).not.toMatch(/href/);
    const notices = /<a id="firstNotices"[^>]*>/.exec(html)?.[0] ?? '';
    const opens = (one: string): (string | undefined)[] => [/ target="([^"]*)"/.exec(one)?.[1], / rel="([^"]*)"/.exec(one)?.[1]];
    expect(opens(tag)).toEqual(opens(notices));
    expect(opens(tag)).toEqual(['_blank', 'noopener']);
  });

  it('no code makes the link: the first view and the page\'s start make no element and lay no markup (the kept rule of tests/core/over-canvas.test.ts)', () => {
    for (const file of ['src/main.ts', 'src/capture/first-view.ts', 'src/capture/why-no-session.ts']) {
      expect(read_(...file.split('/')), file).not.toMatch(/createElement|insertAdjacent|innerHTML|outerHTML|\.append\(|\.appendChild\(|\.prepend\(|cloneNode/);
    }
  });

  it('index.html: the sentence and its link wear the page\'s ground and words and no other colour, the link is at least 48 CSS pixels high with its edge counted in, and the rule that hides a hidden part of the first view outranks the link\'s own', () => {
    const colours = JSON.parse(read_('config', 'showcase.json')).page.colours as Record<string, string>;
    const style = html.slice(html.indexOf('<style>') + '<style>'.length, html.indexOf('</style>'));
    const rules = [...style.matchAll(/^\s*([^{}\n]+?)\s*\{([^{}]*)\}\s*$/gm)].map((m) => ({ selector: m[1], body: m[2] }));
    const setBy = (body: string, property: string): string | null => new RegExp(`(?:^|;)\\s*${property}:\\s*([^;]+)`).exec(body)?.[1].trim() ?? null;
    const own_ = rules.filter((rule) => rule.selector.includes(`#${ids.why}`));
    expect(own_.map((rule) => rule.selector)).toEqual([`#${ids.why}`, `#${ids.why} a`]);
    const [sentence, link] = own_.map((rule) => rule.body);
    expect([setBy(sentence, 'background'), setBy(sentence, 'color')]).toEqual([colours.ground, colours.words]);
    expect([setBy(link, 'background'), setBy(link, 'color')]).toEqual([null, colours.words]);
    expect(Number(/^(\d+)px$/.exec(setBy(link, 'min-height') ?? '')?.[1])).toBeGreaterThanOrEqual(48);
    expect([setBy(link, 'box-sizing'), setBy(link, 'display')]).toEqual(['border-box', 'inline-block']);
    for (const body of [sentence, link]) expect(body).not.toMatch(/text-decoration|outline|opacity|transform|filter|(?:^|;)\s*(?:max-)?height:/);
    // The link's rule sets a display of its own: the rule of the hidden parts must win over it. Ids, then classes
    // and attributes, then tags: (1, 1, 0) for the hidden parts against (1, 0, 1) for the link.
    const hides = rules.find((rule) => rule.selector.split(',').map((one) => one.trim()).includes(`#${ids.view} [hidden]`));
    expect(hides && setBy(hides.body, 'display')).toBe('none');
    const weight = (selector: string): number[] => [(selector.match(/#/g) ?? []).length, (selector.match(/\.|\[/g) ?? []).length, (selector.match(/(?:^|\s)[a-z]/g) ?? []).length];
    expect([weight(`#${ids.view} [hidden]`), weight(`#${ids.why} a`)]).toEqual([[1, 1, 0], [1, 0, 1]]);
  });

  it('the page\'s start asks the browser once and tells the three cases apart from that one answer, each within the bound; on a screen touched alone case (b) is asked before the phone\'s sentence is said (src/main.ts)', () => {
    expect(SESSION_ANSWER_MS).toBe(2000);
    expect(main.split('sessionAnswer(').length - 1).toBe(1);
    expect(main).toContain('sessionAnswer(host.xr.allowed, (navigator as unknown as { xr?: XrAsked }).xr, SESSION_MODE)');
    expect(main).not.toMatch(/\bsessionOffered\(readHost|\bisSessionSupported\b/);
    expect(main).toContain('answeredWithin(answer.then((said) => said === \'yes\'), SESSION_ANSWER_MS, false, (run, ms) => setTimeout(run, ms))');
    expect(main).toContain('answeredWithin(answer.then((said) => (notAllowedHere(said) ? said : null)), SESSION_ANSWER_MS, null, (run, ms) => setTimeout(run, ms))');
    expect(main).toContain('if (why) first.notAllowed(why, !host.topPage, () => location.href);');
    expect(main.split('location.href').length - 1, 'the address is read in that one place').toBe(1);
    const phone = main.slice(main.indexOf('touchAlone((query) => window.matchMedia(query).matches) && !(await offered)'));
    const order = ['const why = host ? await notAllowed : null;', 'if (host && why) {', 'first.notWalkedHere();', 'throw new Error(notAllowedWords(why, !host.topPage));', 'first.elsewhere();', 'throw new Error(WALKED_ELSEWHERE_WORDS);'].map((row) => phone.indexOf(row));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(main.split('first.elsewhere()').length - 1).toBe(1);
  });
});

// The lead's word SP-30 of Dec 14, 2026, point 5: as long as Begin has not been pressed, an answer that comes
// after the bound of 2,000 ms is still heard: a late yes lays case (c), a late refusal lays case (b). After Begin
// nothing changes. The ground: a headset's own browser may count as a screen that is touched alone, and if its
// answer is slow once the walker would be left at the phone's sentence with nothing to press.
describe('an answer that comes after the bound is still heard, as long as Begin has not been pressed', () => {
  const main = read_('src', 'main.ts');
  /** The phone's page as the bound leaves it on a screen that is touched alone: no session offered, the phone's sentence, nothing to press. */
  function phones(): ReturnType<typeof stood> {
    const page = stood();
    page.view.sessionOffered(false);
    page.view.elsewhere();
    page.view.lineGone(false);
    return page;
  }

  it('answeredAfter: null where the answer came within the bound and where the ask failed, the answer itself where it came after; it asks one wait of the bound, and never ends where no answer comes', async () => {
    const waits: { run: () => void; ms: number }[] = [];
    const later = (run: () => void, ms: number): void => { waits.push({ run, ms }); };
    expect(await answeredAfter(Promise.resolve('yes'), SESSION_ANSWER_MS, later)).toBe(null);
    expect(waits.map((wait) => wait.ms)).toEqual([SESSION_ANSWER_MS]);
    // The bound running out after the answer changes nothing.
    waits[0].run();
    expect(await answeredAfter(Promise.reject(new Error('no answer')), SESSION_ANSWER_MS, later)).toBe(null);
    for (const said of ['yes', 'refused', 'no', 'none'] as const) {
      let answer: (said: SessionAnswer) => void = () => undefined;
      const slow = answeredAfter(new Promise<SessionAnswer>((say) => { answer = say; }), SESSION_ANSWER_MS, later);
      waits[waits.length - 1].run();
      answer(said);
      expect(await slow).toBe(said);
    }
    // A failed ask after the bound is null too; and with no answer nothing is ever said.
    let fail: (e: Error) => void = () => undefined;
    const failing = answeredAfter(new Promise<SessionAnswer>((_, no) => { fail = no; }), SESSION_ANSWER_MS, later);
    waits[waits.length - 1].run();
    fail(new Error('no answer'));
    expect(await failing).toBe(null);
    let ended = false;
    void answeredAfter(new Promise<SessionAnswer>(() => undefined), SESSION_ANSWER_MS, later).then(() => { ended = true; });
    waits[waits.length - 1].run();
    for (let n = 0; n < 5; n += 1) await Promise.resolve();
    expect(ended).toBe(false);
  });

  it('a late yes before the press, while the world loads and once it is ready: case (c) is laid; the session\'s parts show, nothing is said, Begin asks the session inside its press, and the page is told to start nothing', async () => {
    for (const worldReady of [false, true]) {
      const { doc, view, calls } = stood();
      view.sessionOffered(false);
      if (worldReady) view.lineGone(true);
      expect(doc.at(ids.session).hidden).toBe(true);
      expect(view.lateYes(), 'the world is loading or loaded already').toBe(false);
      expect([doc.at(ids.session).hidden, why(doc), view.state]).toEqual([false, SILENT, worldReady ? 'ready' : 'loading']);
      if (!worldReady) view.lineGone(true);
      doc.at(ids.begin).send('click');
      expect(calls).toEqual(['pressed', 'enterSession']);
    }
  });

  it('a late refusal before the press: case (b) is to be laid, and the page lays it as it lays one that came in time; the flat walk begins at the press all the same', () => {
    for (const worldReady of [false, true]) {
      const { doc, view, calls } = stood();
      view.sessionOffered(false);
      if (worldReady) view.lineGone(true);
      expect(view.lateRefusal()).toBe(true);
      view.notAllowed('refused', true, own);
      expect(why(doc)).toEqual({ shown: true, words: copy.IN_ANOTHER_PAGE_WORDS, link: { shown: true, words: copy.OPEN_BY_ITSELF_WORDS, href: OWN } });
      expect([doc.at(ids.session).hidden, doc.at(ids.controls).hidden, view.state]).toEqual([true, false, worldReady ? 'ready' : 'loading']);
      if (!worldReady) view.lineGone(true);
      doc.at(ids.begin).send('click');
      expect([calls, view.state]).toEqual([['pressed', 'uncover'], 'begun']);
    }
  });

  it('after Begin nothing changes: once the visitor has begun, while a session is asked, and after a failed start, a late yes and a late refusal are not heard', async () => {
    // Begun on the flat screen.
    const begun = stood();
    begun.view.sessionOffered(false);
    begun.view.lineGone(true);
    begun.doc.at(ids.begin).send('click');
    expect(begun.view.state).toBe('begun');
    expect([begun.view.lateYes(), begun.view.lateRefusal()]).toEqual([false, false]);
    expect([begun.doc.at(ids.session).hidden, why(begun.doc), begun.view.state, begun.calls]).toEqual([true, SILENT, 'begun', ['pressed', 'uncover']]);
    // While a session is asked: the press has been made.
    const entering = stood();
    entering.view.sessionOffered(true);
    entering.view.lineGone(true);
    entering.doc.at(ids.begin).send('click');
    expect(entering.view.state).toBe('entering');
    expect([entering.view.lateYes(), entering.view.lateRefusal(), entering.view.state, why(entering.doc)]).toEqual([false, false, 'entering', SILENT]);
    // A failed start says its own sentence, and that stands.
    const failed = stood();
    failed.view.sessionOffered(false);
    failed.view.lineGone(false);
    expect(failed.view.state).toBe('failed');
    expect([failed.view.lateYes(), failed.view.lateRefusal()]).toEqual([false, false]);
    expect([failed.doc.at(ids.session).hidden, failed.doc.at(ids.sentence).textContent, failed.doc.at(ids.controls).hidden, why(failed.doc)]).toEqual([true, copy.CANNOT_START_WORDS, true, SILENT]);
  });

  it('on a screen that is touched alone, where the phone\'s sentence stands: a late yes takes the sentence away, brings the controls back with Begin holding the focus, shows the session\'s parts, and tells the page to load the world now; then Begin asks the session', () => {
    const { doc, view, calls } = phones();
    const sentence = doc.at(ids.sentence);
    expect([view.state, sentence.hidden, sentence.textContent, doc.at(ids.controls).hidden]).toEqual(['elsewhere', false, copy.WALKED_ELSEWHERE_WORDS, true]);
    doc.focused = null;
    expect(view.lateYes(), 'the page must load the world now').toBe(true);
    expect([view.state, sentence.hidden, sentence.textContent, doc.at(ids.controls).hidden, doc.at(ids.session).hidden, doc.focused]).toEqual(['loading', true, '', false, false, ids.begin]);
    expect([why(doc), view.stands]).toEqual([SILENT, true]);
    // The world is not there yet: Begin takes no press. Once it is, Begin asks the session.
    doc.at(ids.begin).send('click');
    expect(calls).toEqual([]);
    expect(view.lineGone(true)).toBe(true);
    expect(view.state).toBe('ready');
    doc.at(ids.begin).send('click');
    expect(calls).toEqual(['pressed', 'enterSession']);
    // Heard a second time, it starts nothing again.
    const twice = phones();
    expect([twice.view.lateYes(), twice.view.lateYes()]).toEqual([true, false]);
  });

  it('on a screen that is touched alone, where the phone\'s sentence stands: a late refusal takes the phone\'s sentence away and case (b) is laid; nothing is left to press but its link, and no world is asked for', () => {
    const { doc, view, calls } = phones();
    expect(view.lateRefusal()).toBe(true);
    view.notAllowed('refused', true, own);
    const sentence = doc.at(ids.sentence);
    expect([view.state, sentence.hidden, sentence.textContent, doc.at(ids.controls).hidden]).toEqual(['elsewhere', true, '', true]);
    expect(why(doc)).toEqual({ shown: true, words: copy.IN_ANOTHER_PAGE_WORDS, link: { shown: true, words: copy.OPEN_BY_ITSELF_WORDS, href: OWN } });
    doc.at(ids.begin).send('click');
    expect(calls).toEqual([]);
    // Where case (b) stood there already (it came in time), neither late answer changes it or starts a world.
    const there = stood();
    there.view.sessionOffered(false);
    there.view.notAllowed('forbidden', true, own);
    there.view.notWalkedHere();
    const before = why(there.doc);
    expect([there.view.lateYes(), there.view.lateRefusal()]).toEqual([false, false]);
    expect([there.view.state, why(there.doc), there.doc.at(ids.controls).hidden, there.doc.at(ids.session).hidden]).toEqual(['elsewhere', before, true, true]);
  });

  it('an answer that comes between the two bounds is heard twice and not lost, and the second hearing changes nothing (as src/main.ts derives the three from the one answer)', async () => {
    for (const said of ['yes', 'refused'] as const) {
      const { doc, view } = stood();
      const waits: (() => void)[] = [];
      const later = (run: () => void): void => { waits.push(run); };
      let answer: (said: SessionAnswer) => void = () => undefined;
      const asked = new Promise<SessionAnswer>((say) => { answer = say; });
      const addresses: string[] = [];
      const sayWhy = (why: 'forbidden' | 'refused' | null): void => { if (why) view.notAllowed(why, true, () => { addresses.push(OWN); return OWN; }); };
      const late = answeredAfter(asked, SESSION_ANSWER_MS, later);
      const offered = answeredWithin(asked.then((heard) => heard === 'yes'), SESSION_ANSWER_MS, false, later);
      const notAllowed = answeredWithin(asked.then((heard) => (notAllowedHere(heard) ? heard : null)), SESSION_ANSWER_MS, null, later);
      void offered.then((yes) => view.sessionOffered(yes));
      void notAllowed.then(sayWhy);
      const starts: boolean[] = [];
      void late.then((heard) => {
        if (heard === 'yes') starts.push(view.lateYes());
        else if (heard !== null && notAllowedHere(heard) && view.lateRefusal()) sayWhy(heard);
      });
      // The bound of the late answer runs out first, since it was asked for first; the answer comes before the other two run out.
      expect(waits.length).toBe(3);
      waits[0]();
      answer(said);
      expect([await late, await offered, await notAllowed]).toEqual(said === 'yes' ? ['yes', true, null] : ['refused', false, 'refused']);
      for (let n = 0; n < 5; n += 1) await Promise.resolve();
      waits[1]();
      waits[2]();
      if (said === 'yes') expect([doc.at(ids.session).hidden, why(doc), starts, view.state]).toEqual([false, SILENT, [false], 'loading']);
      else expect([doc.at(ids.session).hidden, why(doc), addresses.length, view.state]).toEqual([true, { shown: true, words: copy.IN_ANOTHER_PAGE_WORDS, link: { shown: true, words: copy.OPEN_BY_ITSELF_WORDS, href: OWN } }, 2, 'loading']);
    }
  });

  it('the page\'s start (src/main.ts): the late answer is asked for before the two of the bound, from the same one answer and the window\'s own timer; a late yes on the phone\'s page starts the world once more, past the gate of the screen that is touched alone; a late refusal is laid by the one place that reads the address', () => {
    const lateRow = 'const late: Promise<SessionAnswer | null> = first && host ? answeredAfter(answer, SESSION_ANSWER_MS, (run, ms) => setTimeout(run, ms)) : Promise.resolve(null);';
    expect(main.split(lateRow).length - 1).toBe(1);
    expect(main.split('answeredAfter(').length - 1).toBe(1);
    expect(main.indexOf(lateRow)).toBeGreaterThan(main.indexOf('const answer: Promise<SessionAnswer>'));
    expect(main.indexOf(lateRow)).toBeLessThan(main.indexOf('const offered: Promise<boolean>'));
    expect(main.indexOf('const offered: Promise<boolean>')).toBeLessThan(main.indexOf('const notAllowed: Promise<'));
    expect(main.split('sessionAnswer(').length - 1, 'the browser is asked once').toBe(1);
    // What hears it.
    const heard = main.slice(main.indexOf('void late.then((said) => {'), main.indexOf('/** True once the world is ready'));
    expect(main.split('if (first && host) void late.then((said) => {').length - 1, 'heard wherever a first view stands and the host is read').toBe(1);
    const order = ['if (said === \'yes\') {', 'if (!first.lateYes()) return;', 'heardYes = true;', 'startAgain();', '} else if (said !== null && notAllowedHere(said) && first.lateRefusal()) sayWhy(said);'].map((row) => heard.indexOf(row));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(main.split('first.lateYes()').length - 1).toBe(1);
    expect(main.split('first.lateRefusal()').length - 1).toBe(1);
    // The gate of the screen that is touched alone lets the second start through, and that alone.
    expect(main).toContain('touchAlone((query) => window.matchMedia(query).matches) && !(await offered) && !heardYes) {');
    expect(main.split('heardYes = ').length - 1, 'laid as false, and set in the one place').toBe(2);
    expect(main).toContain('let heardYes = false;');
    // The start once more: what the first end laid is taken back, and the same end stands behind both starts.
    const again = main.slice(main.indexOf('function startAgain(): void {'));
    const steps = ['delete (window as unknown as { showcase?: unknown }).showcase;', 'if (line) line.hidden = false;', 'lineStands = true;', 'start().catch((e: unknown) => {\n    loaded();\n    ended(e);\n  });'].map((row) => again.indexOf(row));
    expect(steps.every((at) => at > 0)).toBe(true);
    expect([...steps].sort((a, b) => a - b)).toEqual(steps);
    expect(main.split('start().catch((e: unknown) => {').length - 1, 'the first start and the start once more').toBe(2);
    expect(main.split('ended(e);').length - 1, 'both end the same way').toBe(2);
    expect(main).toContain('\nstart().catch((e: unknown) => {\n  loaded();\n  ended(e);\n});\n');
    expect(main.split('startAgain()').length - 1, 'named once and called once').toBe(2);
    // One place reads the address, and both the answer in time and the late one are laid by it.
    expect(main.split('location.href').length - 1).toBe(1);
    expect(main).toContain('if (first && host) void notAllowed.then(sayWhy);');
    expect(main.split('sayWhy(').length - 1).toBe(2);
  });

  it('a yes that comes between the second bound and the third, on a screen that is touched alone (the reader\'s row; the lead\'s word SP-37 of Dec 15, 2026): the bound of offered has said no, the late yes has shown the session\'s parts and is heard no second time, and the start must not lay the phone\'s sentence over them: it goes on to load the world, the controls stay, and Begin asks the session once the world is there. The rows of src/main.ts that hear the late answer, and the gate of its start, are run here as they stand, with a yes in each window of the three bounds, with none, and with a refusal in the same window', async () => {
    // The page's own rows, taken as text and run: what hears the late answer, with what is laid above it, and the
    // gate at the head of start(). A copy of them made here would hold only itself: the case above this one copied
    // how the three are derived and left the gate out, and so it did not see this window. The three answers are
    // derived here as there, which the rows held by text (below, and at the end of the first three cases) say of src/main.ts.
    // The rows are found by their words and never by their numbers, and a miss is red (the lead's word SP-40 of Dec
    // 15, 2026). Four rows bound the two pieces: where the first piece begins and ends, where the gate begins, and
    // where the world's loading begins after it. Each must stand in src/main.ts once and only once: where one is
    // not found, or is found more than once, the case fails here and names it.
    const bounds = ['let heardYes = false;', 'if (first) void offered.then((yes) => first.sessionOffered(yes));', '  if (first && touchAlone((query) => window.matchMedia(query).matches) && !(await offered)', '  const config = strict(page.config);\n  for (const w of page.warnings)'];
    for (const row of bounds) expect(main.split(row).length - 1, `how often src/main.ts holds a row that this case looks for: ${JSON.stringify(row)}`).toBe(1);
    const ends = bounds.map((row) => main.indexOf(row));
    expect(ends.every((at) => at > 0)).toBe(true);
    expect([...ends].sort((a, b) => a - b), 'the four stand in this order').toEqual(ends);
    const LOADS = 'the start goes on to load the world';
    const names = ['first', 'host', 'late', 'offered', 'notAllowed', 'touchAlone', 'window', 'startAgain', 'sayWhy', 'notAllowedHere', 'notAllowedWords', 'WALKED_ELSEWHERE_WORDS'];
    const pageRows = new Function(...names, `${main.slice(ends[0], ends[1])}\nreturn async () => {\n${main.slice(ends[2], ends[3])}  return ${JSON.stringify(LOADS)};\n};`) as (...given: unknown[]) => () => Promise<string>;
    const turns = async (): Promise<void> => { for (let n = 0; n < 12; n += 1) await Promise.resolve(); };

    /** One page on a screen that is touched alone, at the top: the answer is handed in the window named, and what the walker then has is told. */
    async function walked(said: SessionAnswer | null, when: 'after the first bound' | 'after the second bound' | 'after the third bound'): Promise<{ ended: string; again: number; second: string | null; has: unknown[]; begin: string[] }> {
      const { doc, view, calls } = stood();
      const waits: (() => void)[] = [];
      const later = (run: () => void): void => { waits.push(run); };
      let answer: (said: SessionAnswer) => void = () => undefined;
      const asked = new Promise<SessionAnswer>((say) => { answer = say; });
      const host = { topPage: true };
      const sayWhy = (why: 'forbidden' | 'refused' | null): void => { if (why) view.notAllowed(why, !host.topPage, own); };
      // In the order of src/main.ts: the three bounds, what lays case (b), what hears the late answer, what hears offered, and the start.
      const late = answeredAfter(asked, SESSION_ANSWER_MS, later);
      const offered = answeredWithin(asked.then((heard) => heard === 'yes'), SESSION_ANSWER_MS, false, later);
      const notAllowed = answeredWithin(asked.then((heard) => (notAllowedHere(heard) ? heard : null)), SESSION_ANSWER_MS, null, later);
      void notAllowed.then(sayWhy);
      let again = 0;
      const start = pageRows(view, host, late, offered, notAllowed, touchAlone, { matchMedia: () => ({ matches: true }) }, () => { again += 1; }, sayWhy, notAllowedHere, notAllowedWords, copy.WALKED_ELSEWHERE_WORDS);
      void offered.then((yes) => view.sessionOffered(yes));
      const first = start().then((went) => went, (e: unknown) => (e as Error).message);
      expect(waits.length).toBe(3);
      const bounds = when === 'after the first bound' ? 1 : when === 'after the second bound' ? 2 : 3;
      for (let n = 0; n < bounds; n += 1) waits[n]();
      await turns();
      if (said !== null) answer(said);
      await turns();
      for (let n = bounds; n < 3; n += 1) waits[n]();
      const ended = await first;
      await turns();
      // Where the late yes told the page to start once more, the start runs again as startAgain runs it.
      const second = again > 0 ? await start().then((went) => went, (e: unknown) => (e as Error).message) : null;
      const sentence = doc.at(ids.sentence);
      const has = [view.state, sentence.hidden ? null : sentence.textContent, !doc.at(ids.controls).hidden, !doc.at(ids.session).hidden, why(doc)];
      // Then the world is there, where it was loaded, and Begin is pressed.
      if ([ended, second].includes(LOADS)) view.lineGone(true);
      doc.at(ids.begin).send('click');
      return { ended, again, second, has, begin: calls };
    }

    // The window of the reader's row: the walker has the controls with the session's parts, and the world loading.
    expect(await walked('yes', 'after the second bound')).toEqual({ ended: LOADS, again: 0, second: null, has: ['loading', null, true, true, SILENT], begin: ['pressed', 'enterSession'] });
    // The windows beside it, as they were: within the bound of offered the gate is not entered; after all three the phone's sentence stood and the start runs once more.
    expect(await walked('yes', 'after the first bound')).toEqual({ ended: LOADS, again: 0, second: null, has: ['loading', null, true, true, SILENT], begin: ['pressed', 'enterSession'] });
    expect(await walked('yes', 'after the third bound')).toEqual({ ended: copy.WALKED_ELSEWHERE_WORDS, again: 1, second: LOADS, has: ['loading', null, true, true, SILENT], begin: ['pressed', 'enterSession'] });
    // No answer at all: the phone's page, its sentence and nothing to press. A refusal in the reader's window: case (b), and the phone's sentence is not said.
    expect(await walked(null, 'after the third bound')).toEqual({ ended: copy.WALKED_ELSEWHERE_WORDS, again: 0, second: null, has: ['elsewhere', copy.WALKED_ELSEWHERE_WORDS, false, false, SILENT], begin: [] });
    expect(await walked('refused', 'after the second bound')).toEqual({ ended: copy.BROWSER_REFUSED_WORDS, again: 0, second: null, has: ['elsewhere', null, false, false, { shown: true, words: copy.BROWSER_REFUSED_WORDS, link: { shown: false, words: '', href: null } }], begin: [] });

    // The gate's rows, by text. The yes is marked before the first view is asked, whatever it answers; the gate reads
    // the mark where the phone's sentence would be laid, in that one place, and the world's loading follows the gate.
    const heard = main.slice(main.indexOf('void late.then((said) => {'), main.indexOf('/** True once the world is ready'));
    const order = ['if (said === \'yes\') {', 'yesCameLate = true;', 'if (!first.lateYes()) return;', 'heardYes = true;', 'startAgain();'].map((row) => heard.indexOf(row));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(main).toContain('let yesCameLate = false;');
    expect(main.split('yesCameLate = ').length - 1, 'laid as false, and set in the one place').toBe(2);
    expect(main.split('!yesCameLate').length - 1, 'read in the one place').toBe(1);
    expect(main).toContain('touchAlone((query) => window.matchMedia(query).matches) && !(await offered) && !heardYes) {');
    const gate = main.slice(ends[2], ends[3]);
    const rows = ['const why = host ? await notAllowed : null;', 'if (host && why) {', 'first.notWalkedHere();', 'throw new Error(notAllowedWords(why, !host.topPage));', '    if (!yesCameLate) {\n      first.elsewhere();\n      throw new Error(WALKED_ELSEWHERE_WORDS);\n    }\n  }\n'].map((row) => gate.indexOf(row));
    expect(rows.every((at) => at > 0)).toBe(true);
    expect([...rows].sort((a, b) => a - b)).toEqual(rows);
    expect(gate.endsWith('    }\n  }\n'), 'nothing stands between the gate and the loading of the world').toBe(true);
  });
});
