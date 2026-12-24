// A press that the browser refused (the lead's word SP-3 of Dec 14, 2026, point 3): where the walker presses a
// button that enters a headset and the browser gives no session, the page says so in one plain sentence in its
// notice, in the pattern of a failed start (src/main.ts): the sentence of src/copy.ts, then the fault's own
// message. The notice clears at the next press. A notice that holds another fault (a start that failed, a
// drawing that stopped) is never written over and never cleared from here.
//
// This file draws nothing and names no engine code: it is handed the notice, and asked at a press and at a refusal.
import { COULD_NOT_ENTER_WORDS, PICTURE_LOST_WORDS } from '../copy.ts';

/** The class the notice carries while it says a refused press over the first view (index.html): it lies over that view then. */
export const OVER_FIRST_VIEW = 'overFirstView';

/** What of the page's notice is read and set: `#notice` of index.html. */
export interface NoticeLike {
  hidden: boolean | string;
  textContent: string | null;
  classList: { add(name: string): void; remove(name: string): void };
}

/** The sentence of a refused press: the page's own words, then the fault's. */
export function refusedWords(message: string): string {
  return `${COULD_NOT_ENTER_WORDS} ${message}`;
}

/** The message of whatever was thrown, as the notice says it. */
export function messageOf(fault: unknown): string {
  return fault instanceof Error ? fault.message : String(fault);
}

/** The notice of a refused press, on the page's one notice. `overFirstView` says whether the first view stands now. */
export class RefusedPress {
  private shown: { node: NoticeLike; words: string } | null = null;
  private readonly notice: () => NoticeLike | null;
  private readonly overFirstView: () => boolean;

  constructor(notice: () => NoticeLike | null, overFirstView: () => boolean = () => false) {
    this.notice = notice;
    this.overFirstView = overFirstView;
  }

  /** A replacement node or another writer's sentence is not ours to remove. */
  private current(): NoticeLike | null {
    if (!this.shown) return null;
    const node = this.notice();
    if (node && node === this.shown.node && !node.hidden && node.textContent === this.shown.words) return node;
    this.shown = null;
    return null;
  }

  get stands(): boolean {
    return this.current() !== null;
  }

  /** Hand the same visible notice to a new instruction without briefly hiding it. */
  handOver(node: NoticeLike): boolean {
    if (this.current() !== node) return false;
    this.taken();
    node.classList.remove(OVER_FIRST_VIEW);
    return true;
  }

  pressed(): void {
    const notice = this.current();
    if (!notice) return;
    this.taken();
    notice.hidden = true;
    notice.textContent = '';
    notice.classList.remove(OVER_FIRST_VIEW);
  }

  /** The browser gave no session: the notice says so, unless it holds another fault already. */
  refused(fault: unknown): void {
    const notice = this.notice();
    if (!notice || (!notice.hidden && this.current() !== notice)) return;
    const words = refusedWords(messageOf(fault));
    notice.textContent = words;
    if (this.overFirstView()) notice.classList.add(OVER_FIRST_VIEW);
    else notice.classList.remove(OVER_FIRST_VIEW);
    notice.hidden = false;
    this.shown = { node: notice, words };
  }

  /** Another fault has taken the notice (src/main.ts, fail): it is no longer this file's to clear. */
  taken(): void {
    this.shown = null;
  }
}

/** The visitor's current prompt, temporarily covered while the shared canvas is lost. */
export class VisitorNotice {
  private ordinary: string | null = null;
  private shown: { node: NoticeLike; words: string } | null = null;

  constructor(
    private readonly notice: () => NoticeLike | null,
    private readonly press?: RefusedPress,
    private readonly firstStands: () => boolean = () => false,
  ) {}

  private current(): NoticeLike | null {
    const node = this.notice();
    if (this.shown && (!node || node !== this.shown.node || node.hidden || node.textContent !== this.shown.words)) {
      this.shown = null;
      this.ordinary = null;
    }
    return node;
  }

  tell(text: string | null): void {
    const node = this.current();
    if (!node) return;
    if (!node.hidden && !this.shown) {
      // Only a fresh in-play instruction may succeed a refusal, never a graphics event.
      if (text === null || text === PICTURE_LOST_WORDS || this.firstStands() || !this.press?.handOver(node)) return;
    }
    if (text !== PICTURE_LOST_WORDS) this.ordinary = text;
    if (this.shown?.words !== PICTURE_LOST_WORDS) this.write(node, text);
  }

  /** A return between samples may have no corresponding notice to remove. */
  restored(): void {
    if (this.shown?.words !== PICTURE_LOST_WORDS) return;
    const node = this.current();
    if (node && this.shown) this.write(node, this.ordinary);
  }

  private write(node: NoticeLike, words: string | null): void {
    if ((this.shown?.words ?? null) === words) return;
    this.shown = words === null ? null : { node, words };
    node.textContent = words ?? '';
    node.hidden = words === null;
  }
}
