// The visitor's first view (kit/02-SUBJECT.md, The page; the lead's word SP-2 of Dec 14, 2026): the name of the
// piece, one main button "Begin the expedition", and small under it How to move and Credits. It stands from the
// moment the page's script runs, over the cover of the loading line, while the world loads behind it; the walk
// holds its start under that cover (./loading.ts, StartHold) and the cover goes at the visitor's press, so no
// tick runs before it. Begin cannot be pressed while the world loads; at the frame where the loading line goes
// it can, and a polite live region says so. Where the browser offers a headset session Begin asks it from the
// same press and the cover stays until the session is entered, so the walk's first tick is a frame of that
// session; a small button beside it starts the walk on the flat screen instead, and the box of smooth turning
// stands under it. On a phone or a tablet, and where the start has failed, it is the still and one
// sentence, with nothing to press.
//
// Where the browser has a headset interface and this page may not use it (./why-no-session.ts, case b; the
// lead's words SP-8, SP-28 and SP-29 of Dec 14, 2026) the first view says so in a sentence of its own, and where
// the page stands inside another page the link beside it, which index.html holds empty and hidden, is given the
// page's own address. No element is made here. The flat walk begins as it does elsewhere; on a screen that is
// touched alone the world is not loaded, and the phone's sentence is not said, since the page cannot tell a
// phone from a headset that was given no leave.
//
// Where it stands: at every address but those that hold a word the page itself reads (ADDRESS_WORDS): such an
// address is one of the review menu, and its page starts by itself, as it always did. A stray word that the
// place of a shared link added to the address changes nothing.
//
// This file names no engine code and draws nothing: the page's start (src/main.ts) hands it the document, the
// words that are not its own, and the doors. Its words are src/copy.ts's.
import {
  AT_A_COMPUTER_WORDS, BEGIN_WORDS, CANNOT_START_WORDS, CREDITS_WORDS, HEADSET_LINES, HOW_TO_MOVE_WORDS, IN_A_HEADSET_WORDS, NOTICES_LINK_WORDS,
  ON_THIS_SCREEN_WORDS, PICTURE_WAIT_WORDS, READY_WORDS, SMOOTH_TURNING_WORDS, STILL_ALT_WORDS, WALKED_ELSEWHERE_WORDS,
} from '../copy.ts';
import { BROWSER_REFUSED_WORDS, IN_ANOTHER_PAGE_WORDS, OPEN_BY_ITSELF_WORDS, POLICY_FORBIDS_WORDS } from '../copy.ts';
import { ownAddress } from './why-no-session.ts';

/**
 * The words of the address that the page reads: the mode and the review menu (./interface.ts, ./loading.ts,
 * ./catch-up.ts). Written out here and not imported, so that the page's start does not load the engine to
 * know them; tests/core/first-view.test.ts finds every word src/ reads and holds this list equal to it.
 */
export const ADDRESS_WORDS: readonly string[] = ['mode', 'tier', 'seed', 'stats', 'words', 'preset', 'scene', 'part', 'look', 'view', 'device', 'catchup', 'turn', 'take'];

/** Whether the first view stands at an address (location.search): unless it holds at least one of the page's own words. */
export function firstViewStands(search: string, words: readonly string[]): boolean {
  for (const word of new URLSearchParams(search).keys()) if (words.includes(word)) return false;
  return true;
}

/**
 * The two facts of a screen that is touched and has no mouse, as the browser's own media queries say them.
 * Where both hold and the browser offers no headset session, the page is on a phone or a tablet.
 */
export const TOUCH_ALONE: readonly string[] = ['(hover: none)', '(pointer: coarse)'];

/** Whether both hold. `matches` is the window's matchMedia, asked for one query. */
export function touchAlone(matches: (query: string) => boolean): boolean {
  return TOUCH_ALONE.every((query) => matches(query));
}

/**
 * How long the page waits for the browser to say whether it offers a headset session, in milliseconds: a
 * browser that has not said by then is taken as one that offers none. No setting: nothing of the walk turns on
 * it, only how long a phone waits for its one sentence; a desktop never waits for it (src/main.ts).
 */
export const SESSION_ANSWER_MS = 2000;

/** The answer that was asked, or `otherwise` where it has not come within `ms`. A failed ask is `otherwise` too. `later` is the window's setTimeout. */
export function answeredWithin<T>(asked: Promise<T>, ms: number, otherwise: T, later: (run: () => void, ms: number) => unknown): Promise<T> {
  return new Promise<T>((answer) => {
    later(() => answer(otherwise), ms);
    asked.then(answer, () => answer(otherwise));
  });
}

/**
 * The answer that was asked, where it came after `ms`: null where it came within `ms`, and where the ask failed.
 * It never ends where the answer never comes. `later` is the window's setTimeout. The bound of answeredWithin
 * stands as it stood: what has not been said by then is taken as none. But a browser may be slow once, and a
 * headset's own browser may count as a screen that is touched alone: so the answer that comes after the bound is
 * still heard, as long as the visitor has not begun (FirstView, lateYes and lateRefusal; the lead's word SP-30
 * of Dec 14, 2026, point 5). Asked for before answeredWithin on the same answer, its bound runs out first: an
 * answer that comes between the two is heard twice and never lost, and hearing it twice changes nothing.
 */
export function answeredAfter<T>(asked: Promise<T>, ms: number, later: (run: () => void, ms: number) => unknown): Promise<T | null> {
  return new Promise<T | null>((answer) => {
    let passed = false;
    later(() => { passed = true; }, ms);
    asked.then((said) => answer(passed ? said : null), () => answer(null));
  });
}

/** The ids of the first view's parts in index.html. */
export const FIRST_VIEW_IDS = {
  view: 'firstView', name: 'firstName', still: 'firstStill', sentence: 'firstSentence', controls: 'firstControls',
  begin: 'begin', session: 'firstSession', onScreen: 'onScreen', smooth: 'firstSmooth', smoothWords: 'firstSmoothWords',
  how: 'how', credits: 'credits', say: 'firstSay', howPanel: 'howPanel', creditsPanel: 'creditsPanel', notices: 'firstNotices',
  why: 'firstWhy', whyWords: 'firstWhyWords', whyLink: 'firstWhyLink',
} as const;

/**
 * The one sentence of case (b) (./why-no-session.ts), by what the page has read and by nothing else:
 *   inside another page: that the address is shown inside another page and cannot start a headset session there;
 *   at the top page, the policy read as forbidding the feature: that the page's policy does not allow it;
 *   at the top page, the question refused: that the browser refused the question, and no cause.
 */
export function notAllowedWords(answer: 'forbidden' | 'refused', inFrame: boolean): string {
  if (inFrame) return IN_ANOTHER_PAGE_WORDS;
  return answer === 'forbidden' ? POLICY_FORBIDS_WORDS : BROWSER_REFUSED_WORDS;
}

/** The parts of the page that lie under the first view: while it stands they take no key and no pointer, and no reader meets them. */
export const UNDER_FIRST_VIEW: readonly string[] = ['stage', 'keys', 'hint', 'startPanel', 'stats'];

/**
 * Where the first view is: the world loads; it is ready and Begin can be pressed; Begin was pressed where a
 * session is offered, and the browser has not yet said whether it gives one (the walk waits: SP-3, point 2); the
 * visitor has begun, and the first view is gone; the walk is walked elsewhere (a phone or a tablet); the start
 * has failed. The last three are ends: nothing follows them.
 */
export type FirstViewState = 'loading' | 'ready' | 'entering' | 'begun' | 'elsewhere' | 'failed';

/** What the page's start hands to the first view. */
export interface FirstViewDoors {
  /** The name of the piece (the config's `name`): the one heading. */
  name: string;
  /** The address of the still, where the config names one; null where it names none. */
  still: string | null;
  /** The lines of the keys, as the code gives them, laid for a panel. */
  keyLines: readonly string[];
  /** The lines of the Credits, cut from CREDITS.md at build time. */
  credits: readonly string[];
  /** Whether smooth turning is on at the start: the old box's own state at this address. */
  smooth: boolean;
  /** The canvas can already be lost before its event reaches the page. */
  pictureLost?(): boolean;
  /** Takes the cover of the scene away: the walk begins at the next frame. */
  uncover(pictureLost: boolean): void;
  /**
   * Asks a headset session through the door that exists; called inside the press itself. Answers whether the
   * session was entered; a refusal is said on the page by the door's own side (src/capture/refused-press.ts).
   */
  enterSession(): Promise<boolean>;
  /** A press that was taken, of Begin or of the small button: what a refused press before it wrote is cleared. */
  pressed(): void;
  /** Sets the old box of smooth turning and sends its change. */
  setSmooth(on: boolean): void;
}

/** The lines of How to move: the keys as the code gives them under their head, then the headset's under theirs. */
export function howToMoveLines(keyLines: readonly string[]): string[] {
  return [AT_A_COMPUTER_WORDS, ...keyLines, '', IN_A_HEADSET_WORDS, ...HEADSET_LINES];
}

/** The first view, on a document that holds its parts (index.html). */
export class FirstView {
  private now: FirstViewState = 'loading';
  private offered = false;
  private waiting = false;
  private starting = false;
  private readonly doc: Document;
  private readonly doors: FirstViewDoors;

  constructor(doc: Document, doors: FirstViewDoors) {
    this.doc = doc;
    this.doors = doors;
  }

  /** Where the first view is. */
  get state(): FirstViewState {
    return this.now;
  }

  /** True until the visitor has begun: the first view stands, and the cover of the scene with it. */
  get stands(): boolean {
    return this.now !== 'begun';
  }

  private part<T extends HTMLElement = HTMLElement>(id: string): T {
    const found = this.doc.getElementById(id);
    if (!found) throw new Error(`The page has no part with the id "${id}": the first view needs it (index.html).`);
    return found as T;
  }

  /**
   * Lays the words and shows the first view; the parts under it take nothing while it stands. Begin takes
   * focus when the controls appear but cannot be pressed yet. Keys go to the first view alone until the
   * visitor has begun, so no key reaches the walk before the press.
   */
  stand(deferControls = false): void {
    const ids = FIRST_VIEW_IDS;
    this.part(ids.name).textContent = this.doors.name;
    const begin = this.part<HTMLButtonElement>(ids.begin);
    begin.textContent = BEGIN_WORDS;
    this.part(ids.onScreen).textContent = ON_THIS_SCREEN_WORDS;
    this.part(ids.smoothWords).textContent = SMOOTH_TURNING_WORDS;
    this.part(ids.how).textContent = HOW_TO_MOVE_WORDS;
    this.part(ids.credits).textContent = CREDITS_WORDS;
    this.part(ids.howPanel).textContent = howToMoveLines(this.doors.keyLines).join('\n');
    this.part(ids.creditsPanel).textContent = this.doors.credits.join('\n');
    // The link to the notices of the built site is a part of its own under the lines: it is shown with them and goes with them.
    this.part(ids.notices).textContent = NOTICES_LINK_WORDS;
    if (this.doors.still !== null) {
      const still = this.part<HTMLImageElement>(ids.still);
      still.alt = STILL_ALT_WORDS;
      still.src = this.doors.still;
      still.hidden = false;
    }
    const smooth = this.part<HTMLInputElement>(ids.smooth);
    smooth.checked = this.doors.smooth;
    smooth.addEventListener('change', () => { if (this.now === 'ready' || this.now === 'entering') this.doors.setSmooth(smooth.checked); });

    begin.addEventListener('click', () => this.begin(this.offered));
    this.part(ids.onScreen).addEventListener('click', () => this.begin(false));
    this.panel(ids.how, ids.howPanel);
    this.panel(ids.credits, ids.creditsPanel);

    const win = this.doc.defaultView;
    if (win) {
      const key = (e: KeyboardEvent): void => {
        if (!this.stands) return;
        // The walk hears no key while the first view stands; the browser's own doing of the key (Tab, Enter, Space) goes on.
        e.stopPropagation();
        if (e.type === 'keydown' && e.key === 'Escape') this.closePanels(true);
      };
      win.addEventListener('keydown', key, true);
      win.addEventListener('keyup', key, true);
    }

    for (const id of UNDER_FIRST_VIEW) this.doc.getElementById(id)?.setAttribute('inert', '');
    this.part(ids.controls).hidden = true;
    this.part(ids.view).hidden = false;
    if (!deferControls) this.showControls();
  }

  /** Offer Begin once the page knows the walk can be played here. */
  showControls(): void {
    if (this.now !== 'loading') return;
    const controls = this.part(FIRST_VIEW_IDS.controls);
    if (!controls.hidden) return;
    controls.hidden = false;
    this.part(FIRST_VIEW_IDS.begin).focus();
  }

  /** One small button and its panel: a press opens it and closes the other, the next press closes it. */
  private panel(buttonId: string, panelId: string): void {
    const button = this.part(buttonId);
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') === 'true';
      this.closePanels(false);
      if (!open) {
        button.setAttribute('aria-expanded', 'true');
        this.part(panelId).hidden = false;
        if (panelId === FIRST_VIEW_IDS.creditsPanel) this.part(FIRST_VIEW_IDS.notices).hidden = false;
      }
    });
  }

  /** Closes the panel that is open; with `handBack` the focus goes to the button that opened it. */
  private closePanels(handBack: boolean): void {
    const ids = FIRST_VIEW_IDS;
    for (const [buttonId, panelId] of [[ids.how, ids.howPanel], [ids.credits, ids.creditsPanel]] as const) {
      const button = this.part(buttonId);
      if (button.getAttribute('aria-expanded') !== 'true') continue;
      button.setAttribute('aria-expanded', 'false');
      this.part(panelId).hidden = true;
      if (panelId === ids.creditsPanel) this.part(ids.notices).hidden = true;
      if (handBack) button.focus();
    }
  }

  /**
   * The browser has said whether it offers a headset session to this page. Where it does: Begin asks the
   * session from its press, and under it stand the button of the flat screen and the box of smooth turning.
   */
  sessionOffered(yes: boolean): void {
    this.offered = yes;
    this.part(FIRST_VIEW_IDS.session).hidden = !yes;
  }

  /**
   * The loading line has gone (src/main.ts, loaded()). `worldCame` says whether the world is ready: then Begin
   * can be pressed and the live region says so, the focus staying where it is; otherwise the start has failed.
   * Answers whether the cover stays: it does until the visitor has begun.
   */
  lineGone(worldCame: boolean): boolean {
    if (this.now === 'loading') {
      if (worldCame) this.ready();
      else this.failed();
    }
    return this.stands;
  }

  /** A loss is sticky across a restore event, even if both happen between flat frames. */
  get waitingForPicture(): boolean {
    return this.waiting;
  }

  pictureLost(): void {
    if (this.waiting || (this.now !== 'loading' && this.now !== 'ready' && this.now !== 'entering')) return;
    this.waiting = true;
    this.startButtons();
  }

  /** Only the flat loop after a successful draw can release the hold. Never replay a press. */
  pictureDrawn(): void {
    if (!this.waiting || this.doors.pictureLost?.()) return;
    this.waiting = false;
    this.startButtons();
  }

  private startButtons(): void {
    const ids = FIRST_VIEW_IDS;
    for (const id of [ids.begin, ids.onScreen]) {
      const button = this.part(id);
      button.setAttribute('aria-disabled', String(this.now !== 'ready' || this.waiting));
      if (this.now !== 'loading') button.removeAttribute('aria-describedby');
    }
    const say = this.part(ids.say);
    const words = this.waiting ? PICTURE_WAIT_WORDS : this.now === 'ready' ? READY_WORDS : '';
    if (say.textContent !== words) say.textContent = words;
  }

  private ready(): void {
    // Keep the loading guard through the old box's synchronous change listeners.
    this.doors.setSmooth(this.part<HTMLInputElement>(FIRST_VIEW_IDS.smooth).checked);
    if (this.now !== 'loading') return;
    this.offerStarts();
  }

  private offerStarts(): void {
    if (this.doors.pictureLost?.()) this.pictureLost();
    if (this.now !== 'loading' && this.now !== 'entering') return;
    this.now = 'ready';
    this.startButtons();
  }

  /**
   * The press that begins. Nothing while the world loads, nothing while a session is asked, and nothing after an
   * end. On the flat screen the cover goes at the press. Where a session is asked (`withSession`) it is asked
   * inside the press, and the cover stays until the browser has answered: entered, the cover goes and the walk's
   * first tick is run by a frame of the session; refused, the first view stands as it stood, Begin can be pressed
   * again, and the small button beside it starts the walk on the flat screen. So the walk's clock never runs
   * before the walker's own start (the lead's word SP-3 of Dec 14, 2026, point 2).
   */
  private begin(withSession: boolean): void {
    if (this.now !== 'ready' || this.waiting || this.starting) return;
    this.starting = true;
    try {
      if (this.doors.pictureLost?.()) this.pictureLost();
      if (this.waiting || this.now !== 'ready') return;
      this.doors.pressed();
      if (this.waiting || this.now !== 'ready') return;
      if (!withSession) {
        this.go();
        return;
      }
      this.now = 'entering';
      this.startButtons();
      void this.doors.enterSession().then((entered) => entered, () => false).then((entered) => {
        if (this.now !== 'entering') return;
        // A granted session can suspend flat frames. This press was already accepted.
        if (entered) this.go();
        else this.offerStarts();
      });
    } finally {
      this.starting = false;
    }
  }

  /** The visitor has begun: the first view goes, the parts under it take keys and the pointer again, and the cover goes. */
  private go(): void {
    const lost = this.doors.pictureLost?.() ?? this.waiting;
    this.now = 'begun';
    this.waiting = false;
    this.part(FIRST_VIEW_IDS.say).textContent = '';
    this.closePanels(false);
    this.part(FIRST_VIEW_IDS.view).hidden = true;
    for (const id of UNDER_FIRST_VIEW) this.doc.getElementById(id)?.removeAttribute('inert');
    this.doors.uncover(lost);
  }

  /** The still and one sentence, and nothing to press. */
  private sentence(words: string): void {
    this.closePanels(false);
    this.part(FIRST_VIEW_IDS.controls).hidden = true;
    const sentence = this.part(FIRST_VIEW_IDS.sentence);
    sentence.textContent = words;
    sentence.hidden = false;
  }

  /** A phone or a tablet: the walk is walked elsewhere, and the world is not loaded here. */
  elsewhere(): void {
    if (this.now !== 'loading') return;
    this.now = 'elsewhere';
    this.sentence(WALKED_ELSEWHERE_WORDS);
  }

  /**
   * Case (b) of ./why-no-session.ts: the browser has a headset interface, and this page may not use it. One
   * sentence says so (notAllowedWords), in a part of its own, a polite live region. `inFrame` says whether the
   * page stands inside another page: there the link that index.html holds beside the sentence, empty and hidden,
   * is given the page's own address, read at this moment by `address` (the page's location.href), and its words,
   * and is shown; it opens the address in a tab of its own, as index.html says. Where the page is the top page,
   * or its address is none that opens by itself (./why-no-session.ts, ownAddress), the link stays empty and
   * hidden and holds no address. No element is made. Nothing else of the first view changes: Begin, the small
   * buttons and the panels stand as they stood, and the flat walk begins at the press. Said again, it is laid
   * again, once, with the address of that moment. Nothing once the visitor has begun.
   */
  notAllowed(answer: 'forbidden' | 'refused', inFrame: boolean, address: () => string): void {
    if (this.now === 'begun' || this.now === 'failed') return;
    const link = this.part<HTMLAnchorElement>(FIRST_VIEW_IDS.whyLink);
    const own = inFrame ? ownAddress(address()) : null;
    this.part(FIRST_VIEW_IDS.whyWords).textContent = notAllowedWords(answer, inFrame);
    if (own !== null) {
      link.setAttribute('href', own);
      link.textContent = OPEN_BY_ITSELF_WORDS;
    } else {
      link.removeAttribute('href');
      link.textContent = '';
    }
    link.hidden = own === null;
    this.part(FIRST_VIEW_IDS.why).hidden = false;
  }

  /**
   * Case (b) on a screen that is touched alone: the world is not loaded here, as on a phone, and nothing is left
   * to press but the link of the sentence that notAllowed() laid. The phone's sentence is not said: such a page
   * may be a headset's, and the sentence of case (b) is the one that is true of it.
   */
  notWalkedHere(): void {
    if (this.now !== 'loading') return;
    this.now = 'elsewhere';
    this.closePanels(false);
    this.part(FIRST_VIEW_IDS.controls).hidden = true;
  }

  /** Whether the phone's sentence is what the first view says now: the start ended there, and the world is not loaded. */
  private get phones(): boolean {
    return this.now === 'elsewhere' && this.part(FIRST_VIEW_IDS.sentence).textContent === WALKED_ELSEWHERE_WORDS;
  }

  /** The phone's sentence goes, and with it its part. */
  private unsay(): void {
    const sentence = this.part(FIRST_VIEW_IDS.sentence);
    sentence.hidden = true;
    sentence.textContent = '';
  }

  /**
   * A yes that came after the bound (answeredAfter): the browser offers this page a headset session after all.
   * It is heard as long as the visitor has not pressed Begin, and lays case (c): the session's parts show, and
   * Begin asks the session from its press. Where the phone's sentence stands, on a screen that is touched alone,
   * the sentence goes, the controls come back with Begin holding the focus, and the first view waits for the
   * world again: then the answer is true, and the page must load the world now (src/main.ts). Everywhere else
   * the answer is false. Nothing once Begin has been pressed, and nothing after any other end.
   */
  lateYes(): boolean {
    if (this.now === 'loading' || this.now === 'ready') {
      this.sessionOffered(true);
      return false;
    }
    if (!this.phones) return false;
    this.unsay();
    this.now = 'loading';
    this.sessionOffered(true);
    this.showControls();
    return true;
  }

  /**
   * A refusal that came after the bound (answeredAfter): case (b) after all. The answer says whether the sentence
   * of case (b) is to be laid now (notAllowed): true as long as the visitor has not pressed Begin, and where the
   * phone's sentence stands; there the phone's sentence goes first, since the sentence of case (b) is the one
   * that is true of such a page, and nothing is left to press but its link. False once Begin has been pressed,
   * and after any other end: then nothing changes.
   */
  lateRefusal(): boolean {
    if (this.now === 'loading' || this.now === 'ready') return true;
    if (!this.phones) return false;
    this.unsay();
    return true;
  }

  /** No WebGL, or a failed start, before the visitor has begun. */
  failed(): void {
    if (this.now !== 'loading' && this.now !== 'ready' && this.now !== 'entering') return;
    this.now = 'failed';
    this.waiting = false;
    this.startButtons();
    this.part(FIRST_VIEW_IDS.why).hidden = true;
    this.sentence(CANNOT_START_WORDS);
  }
}
