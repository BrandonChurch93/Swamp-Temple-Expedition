import { describe, expect, it } from 'vitest';
import { OVER_FIRST_VIEW, RefusedPress, messageOf, refusedWords, type NoticeLike } from '../../src/capture/refused-press.ts';
import { CANNOT_START_WORDS, COULD_NOT_ENTER_WORDS } from '../../src/copy.ts';
import { readFileSync } from 'node:fs';

// A press that the browser refused (the lead's word SP-3 of Dec 14, 2026, point 3), by a notice of the test's own:
// no browser is opened here. The page's own run of it is in tests/core/first-view-page.test.mjs.

const root = new URL('../../', import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, root), 'utf8');

/** A notice of the test's own: hidden and empty, as index.html gives it. */
function notice(): NoticeLike & { classes: Set<string> } {
  const classes = new Set<string>();
  return { hidden: true, textContent: '', classes, classList: { add: (n) => { classes.add(n); }, remove: (n) => { classes.delete(n); } } };
}

describe('a refused press says one plain sentence in the page\'s notice', () => {
  it('the sentence is the page\'s own words, then one space, then the fault\'s own message, as a failed start is said', () => {
    expect(COULD_NOT_ENTER_WORDS).toBe('Swamp Temple Expedition could not enter the headset.');
    expect(refusedWords('The session was refused.')).toBe('Swamp Temple Expedition could not enter the headset. The session was refused.');
    expect(messageOf(new Error('no'))).toBe('no');
    expect(messageOf('a string thrown')).toBe('a string thrown');
    // The pattern of a failed start, in src/main.ts: the words, a space, the message.
    expect(read('src/main.ts')).toContain('notice.textContent = `${CANNOT_START_WORDS} ${e instanceof Error ? e.message : String(e)}`;');
    expect(CANNOT_START_WORDS.endsWith('.')).toBe(true);
  });

  it('a stubbed refusal writes the sentence and shows the notice; the next press takes it away', () => {
    const n = notice();
    const press = new RefusedPress(() => n);
    press.pressed();
    expect(n.hidden).toBe(true);
    press.refused(new Error('Stubbed: the browser gave no session.'));
    expect(n.hidden).toBe(false);
    expect(n.textContent).toBe('Swamp Temple Expedition could not enter the headset. Stubbed: the browser gave no session.');
    expect(press.stands).toBe(true);
    press.pressed();
    expect(n.hidden).toBe(true);
    expect(n.textContent).toBe('');
    expect(press.stands).toBe(false);
  });

  it('a second refusal writes its own message over the first', () => {
    const n = notice();
    const press = new RefusedPress(() => n);
    press.refused(new Error('one'));
    press.refused(new Error('two'));
    expect(n.textContent).toBe(`${COULD_NOT_ENTER_WORDS} two`);
    press.pressed();
    expect(n.hidden).toBe(true);
  });

  it('a notice that holds another fault is never written over and never cleared', () => {
    const n = notice();
    const press = new RefusedPress(() => n);
    n.hidden = false;
    n.textContent = `${CANNOT_START_WORDS} The world did not load.`;
    press.refused(new Error('refused'));
    press.pressed();
    expect(n.hidden).toBe(false);
    expect(n.textContent).toBe(`${CANNOT_START_WORDS} The world did not load.`);
    expect(press.stands).toBe(false);
  });

  it('a fault that takes the notice after a refusal keeps it at the next press', () => {
    const n = notice();
    const press = new RefusedPress(() => n);
    press.refused(new Error('refused'));
    // src/main.ts, fail: the notice is the fault's from here on.
    press.taken();
    n.textContent = 'The drawing stopped.';
    press.pressed();
    expect(n.hidden).toBe(false);
    expect(n.textContent).toBe('The drawing stopped.');
  });

  it('while the first view stands the notice lies over it, and not otherwise', () => {
    let stands = true;
    const n = notice();
    const press = new RefusedPress(() => n, () => stands);
    press.refused(new Error('one'));
    expect(n.classes.has(OVER_FIRST_VIEW)).toBe(true);
    press.pressed();
    expect(n.classes.has(OVER_FIRST_VIEW)).toBe(false);
    stands = false;
    press.refused(new Error('two'));
    expect(n.classes.has(OVER_FIRST_VIEW)).toBe(false);
    // The class has one rule in index.html, and the notice's own rule is as it was.
    const html = read('index.html');
    expect(html).toContain(`#notice.${OVER_FIRST_VIEW} { z-index: 1; }`);
    expect(html.split(`#notice.${OVER_FIRST_VIEW}`).length - 1).toBe(1);
  });

  it('a page with no notice is left alone', () => {
    const press = new RefusedPress(() => null);
    press.refused(new Error('one'));
    press.pressed();
    expect(press.stands).toBe(false);
  });

  it('the page hands both buttons to it: the first view\'s doors and the old panel\'s button', () => {
    const main = read('src/main.ts');
    expect(main).toContain('refusedPress.refused(e);');
    expect(main).toContain('pressed: () => refusedPress.pressed(),');
    expect(main).toContain('refused: (fault) => (fault === null ? refusedPress.pressed() : refusedPress.refused(fault)),');
    expect(main).toContain('refusedPress.taken();');
    const face = read('src/capture/interface.ts');
    expect(face).toContain('o.refused?.(null);');
    expect(face).toContain('o.refused?.(e);');
    // The console's note of a refusal stays as it was.
    expect(face).toContain('note(`No session was entered. ${(e as Error).message}`);');
  });
});
