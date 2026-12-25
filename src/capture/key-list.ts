// The list of the keys, laid inside its panel (the deputy's note n3905 B of Dec 10, 2026: "the controls list's
// first line runs to its panel's edge"). A row of the list is what a key is, two spaces or more, and what it
// does (./desktop.ts, keyLines; ./pause.ts). A row longer than the panel is wide goes on in the next line, under
// the words of its own row. The panel's letters are all one width (index.html, `#keys`: a monospace face, as
// wide as KEY_LIST_WIDTH of them), so a line of at most that many characters ends inside the panel.

import { PAGE_KEYS_WORDS, WALK_KEYS_WORDS, WALK_VIEW_WORDS } from '../copy.ts';

/** The most characters of one line of the list; index.html's `#keys` is as many letters wide. */
export const KEY_LIST_WIDTH = 96;

/**
 * The rows as the lines the panel shows: none longer than `most` characters. A row that fits is as it came.
 * What runs over goes on indented to where the row's own words began (after the first two spaces or more);
 * a word longer than the room is cut. Nothing is lost and nothing added but the breaks and the indents.
 */
export function listInPanel(rows: readonly string[], most: number = KEY_LIST_WIDTH): string[] {
  if (!Number.isSafeInteger(most) || most < 1) throw new Error(`listInPanel: the most characters of a line must be a whole number of 1 or more, got ${most}.`);
  const out: string[] = [];
  for (const row of rows) {
    if (row.length <= most) { out.push(row); continue; }
    const gap = /\S {2,}(?=\S)/.exec(row);
    // The indent leaves at least half the line for the words.
    const start = gap ? gap.index + gap[0].length : 0;
    const indent = start <= most / 2 ? start : 0;
    const lead = ' '.repeat(indent);
    let line = indent > 0 ? row.slice(0, indent) : '';
    let empty = true;
    const put = (): void => { out.push(line.replace(/\s+$/, '')); line = lead; empty = true; };
    for (let word of row.slice(indent).split(/\s+/).filter((w) => w !== '')) {
      if (!empty && line.length + 1 + word.length > most) put();
      while ((empty ? line.length : line.length + 1) + word.length > most) {
        const room = most - line.length - (empty ? 0 : 1);
        line += (empty ? '' : ' ') + word.slice(0, room);
        word = word.slice(room);
        put();
      }
      line += (empty ? '' : ' ') + word;
      empty = false;
    }
    if (!empty) put();
  }
  return out;
}

/** Keep some of the last lines in view on the next page. A short final page
 * stops at the foot, rather than hiding the last row under a guide. */
function listScroll(key: string, at: number, height: number, full: number): number | null {
  if (height <= 0 || full <= height) return null;
  const end = full - height;
  switch (key) {
    case 'Home': return 0;
    case 'End': return end;
    case 'PageUp': return Math.max(0, at - height * 0.75);
    case 'PageDown': return Math.min(end, at + height * 0.75);
    default: return null;
  }
}

/** The walk can keep focus. Do not take a key from another control or from
 * the view over the walk. A held paging key may repeat. */
export function pageKeyList(e: KeyboardEvent, list: HTMLElement, canvas: HTMLElement, blocked: () => boolean): void {
  if (!['PageUp', 'PageDown', 'Home', 'End'].includes(e.key) || e.defaultPrevented ||
      e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing || e.keyCode === 229) return;
  const doc = list.ownerDocument;
  if (list.hidden || list.inert || blocked() || !doc.hasFocus()) return;
  if (e.target !== list && e.target !== canvas && e.target !== doc.body && e.target !== doc.documentElement) return;
  if ((e.target as HTMLElement).isContentEditable) return;
  const next = listScroll(e.key, list.scrollTop, list.clientHeight, list.scrollHeight);
  if (next === null) return;
  e.preventDefault();
  list.scrollTop = next;
}

/** Once for the desktop's lifetime, beside attachDesktop. Observe layout
 * changes, not frames. The guide is a sibling: it cannot cover a line or
 * change the device's list, and revealing it does not resize the scrollport. */
export function guideKeyList(list: HTMLElement, guide: HTMLElement, canvas: HTMLElement, blocked: () => boolean,
  register?: (update: () => void) => void): void {
  const doc = list.ownerDocument;
  list.setAttribute('role', 'region');
  list.setAttribute('aria-label', WALK_KEYS_WORDS);
  guide.textContent = PAGE_KEYS_WORDS;
  const update = () => {
    // A keyboard route back from the headset controls, even when the list fits or is hidden.
    // Leave navigation to the browser. Neither a resize nor leaving a session should take focus.
    const unavailable = blocked();
    if (unavailable) {
      if (doc.activeElement === canvas) canvas.blur();
      canvas.removeAttribute('tabindex');
      canvas.removeAttribute('role');
      canvas.removeAttribute('aria-label');
    } else {
      canvas.setAttribute('role', 'region');
      canvas.setAttribute('aria-label', WALK_VIEW_WORDS);
      canvas.tabIndex = 0;
    }
    const overflow = !list.hidden && !list.inert && !unavailable && list.clientHeight > 0 && list.scrollHeight > list.clientHeight;
    guide.hidden = !overflow;
    list.tabIndex = overflow ? 0 : -1;
    if (overflow) list.setAttribute('aria-describedby', guide.id);
    else list.removeAttribute('aria-describedby');
    if (!overflow && doc.activeElement === list) list.blur();
  };
  const hint = doc.getElementById('hint'), stats = doc.getElementById('stats');
  const sizes = new ResizeObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === list) continue;
      const height = Math.ceil(entry.borderBoxSize[0].blockSize);
      // A longer tell can wrap beyond the usual allowance. Its top is 24px; allow another 8px below.
      // Change the observed list's size outside this delivery of size changes.
      doc.defaultView?.requestAnimationFrame(() => {
        if (entry.target === hint) list.style.setProperty('--tell-space', `${height + 32}px`);
        if (entry.target === stats) doc.body.style.setProperty('--stats-space', `${height}px`);
      });
    }
    update();
  });
  sizes.observe(list);
  if (hint) sizes.observe(hint, { box: 'border-box' });
  if (stats) sizes.observe(stats, { box: 'border-box' });
  const changes = new MutationObserver(update);
  changes.observe(list, { attributeFilter: ['hidden', 'inert'] });
  if (canvas.parentElement) changes.observe(canvas.parentElement, { attributeFilter: ['class'] });
  doc.defaultView?.addEventListener('keydown', (e) => pageKeyList(e, list, canvas, blocked));
  register?.(update);
  update();
}

/** Compare against the page itself so a steady hint needs no writes between ticks. */
export function writeDesktopHint(hint: Pick<HTMLElement, 'textContent' | 'hidden'>, line: string | null): void {
  const text = line ?? '';
  const hidden = line === null;
  if (hint.textContent !== text) hint.textContent = text;
  if (hint.hidden !== hidden) hint.hidden = hidden;
}
