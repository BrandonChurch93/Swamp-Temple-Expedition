// A press that the browser refused (the lead's word SP-3 of Dec 14, 2026, point 3): where the walker presses a
// button that enters a headset and the browser gives no session, the page says so in one plain sentence in its
// notice, in the pattern of a failed start (src/main.ts): the sentence of src/copy.ts, then the fault's own
// message. The notice clears at the next press. A notice that holds another fault (a start that failed, a
// drawing that stopped) is never written over and never cleared from here.
//
// This file draws nothing and names no engine code: it is handed the notice, and asked at a press and at a refusal.
import { COULD_NOT_ENTER_WORDS } from '../copy.ts';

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
  private shown = false;
  private readonly notice: () => NoticeLike | null;
  private readonly overFirstView: () => boolean;

  constructor(notice: () => NoticeLike | null, overFirstView: () => boolean = () => false) {
    this.notice = notice;
    this.overFirstView = overFirstView;
  }

  /** True while the notice holds the sentence of a refused press. */
  get stands(): boolean {
    return this.shown;
  }

  /** A press of a button that begins or enters: the sentence of the refusal before it, where it stands, is taken away. */
  pressed(): void {
    if (!this.shown) return;
    this.shown = false;
    const notice = this.notice();
    if (!notice) return;
    notice.hidden = true;
    notice.textContent = '';
    notice.classList.remove(OVER_FIRST_VIEW);
  }

  /** The browser gave no session: the notice says so, unless it holds another fault already. */
  refused(fault: unknown): void {
    const notice = this.notice();
    if (!notice || (!notice.hidden && !this.shown)) return;
    notice.textContent = refusedWords(messageOf(fault));
    if (this.overFirstView()) notice.classList.add(OVER_FIRST_VIEW);
    else notice.classList.remove(OVER_FIRST_VIEW);
    notice.hidden = false;
    this.shown = true;
  }

  /** Another fault has taken the notice (src/main.ts, fail): it is no longer this file's to clear. */
  taken(): void {
    this.shown = false;
  }
}
