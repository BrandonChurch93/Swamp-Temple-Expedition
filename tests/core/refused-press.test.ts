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

describe('one headset entry for the button and the API', () => {
  function wait() {
    let finish!: () => void, fail!: (fault: Error) => void;
    const done = new Promise<void>((resolve, reject) => { finish = resolve; fail = reject; });
    return { done, finish, fail };
  }

  function page() {
    const calls: string[] = [];
    const noticeOf = notice();
    const press = new RefusedPress(() => noticeOf);
    const visits: { request: ReturnType<typeof wait>; bind: ReturnType<typeof wait>; end(): void; exit: ReturnType<typeof wait> }[] = [];
    const door = headsetDoor(async (frame, ended, side) => {
      calls.push('request ' + side);
      const visit = { request: wait(), bind: wait(), end: ended, exit: wait() };
      visits.push(visit);
      await visit.request.done;
      calls.push('bind');
      await visit.bind.done;
      frame(0);
      return { leave: () => { calls.push('leave'); return visit.exit.done; } };
    }, () => calls.push('frame'), () => 'right', active => calls.push(active ? 'opened' : 'left'));
    const click = () => door.press(() => { calls.push('pressed'); press.pressed(); },
      e => { calls.push('refused'); press.refused(e); });
    const open = async () => {
      const result = door.enter();
      const next = visits[visits.length - 1];
      next.request.finish();
      next.bind.finish();
      expect(await result).toMatchObject({ inSession: true, way: expect.any(String) });
      return next;
    };
    return { calls, visits, noticeOf, door, click, open };
  }

  for (const first of ['button', 'API']) {
    it(`requests synchronously from the ${first}, sharing both request and binding without a second notice`, async () => {
      const { calls, visits, noticeOf, door, click } = page();
      if (first === 'button') click();
      const request = door.enter();
      const prefix = first === 'button' ? ['pressed'] : [];
      expect(calls).toEqual([...prefix, 'request right']);
      click();
      expect(door.enter()).toBe(request);
      visits[0].request.finish();
      await visits[0].request.done;
      expect(calls).toEqual([...prefix, 'request right', 'bind']);
      click();
      expect(door.enter()).toBe(request);
      visits[0].bind.finish();
      const result = await request;
      expect(result).toMatchObject({ inSession: true, way: expect.any(String) });
      click();
      expect(await door.enter()).toEqual(result);
      expect(calls).toEqual([...prefix, 'request right', 'bind', 'frame', 'opened']);
      expect(noticeOf.hidden).toBe(true);
      expect(visits).toHaveLength(1);
    });
  }

  for (const stage of ['request', 'bind'] as const) {
    it(`reports a real ${stage} failure once and accepts a new gesture`, async () => {
      const { calls, visits, noticeOf, door, click } = page();
      click();
      const fault = new Error('Not granted.');
      const failed = door.enter();
      if (stage === 'bind') {
        visits[0].request.finish();
        await visits[0].request.done;
      }
      click();
      visits[0][stage].fail(fault);
      await expect(failed).rejects.toBe(fault);
      expect(calls.filter(c => c === 'refused')).toHaveLength(1);
      expect(noticeOf.textContent).toBe(refusedWords(fault.message));
      click();
      expect(noticeOf.hidden).toBe(true);
      expect(visits).toHaveLength(2);
      const next = door.enter();
      visits[1].request.finish();
      visits[1].bind.finish();
      expect(await next).toMatchObject({ inSession: true });
      visits[0].end();
      expect(calls).not.toContain('left');
    });
  }

  it('keeps the replacement when the old leave resolves after its end event', async () => {
    const { open, door, calls, visits } = page();
    const old = await open();
    const leaving = door.leave();
    old.end();
    const next = await open();
    old.end();
    old.exit.finish();
    expect(await leaving).toEqual({ inSession: true });
    expect(await door.enter()).toMatchObject({ inSession: true });
    expect(visits).toHaveLength(2);
    expect(calls.filter(c => c === 'left')).toHaveLength(1);
    next.end();
    next.end();
    expect(await door.leave()).toEqual({ inSession: false });
    expect(calls.filter(c => c === 'left')).toHaveLength(2);
  });

  it('ignores an old end arriving after successful leave and a new entry', async () => {
    const { open, door, calls, visits } = page();
    const old = await open();
    const leaving = door.leave();
    old.exit.finish();
    expect(await leaving).toEqual({ inSession: false });
    const next = await open();
    old.end();
    expect(await door.enter()).toMatchObject({ inSession: true });
    expect(visits).toHaveLength(2);
    expect(calls.filter(c => c === 'left')).toHaveLength(1);
    const failure = new Error('Cannot leave.');
    const failed = door.leave();
    next.exit.fail(failure);
    await expect(failed).rejects.toBe(failure);
    expect(await door.enter()).toMatchObject({ inSession: true });
    expect(visits).toHaveLength(2);
    next.end();
    expect(calls.filter(c => c === 'left')).toHaveLength(2);
  });
});

import { headsetDoor } from '../../src/capture/interface.ts';
import { VisitorNotice } from '../../src/capture/refused-press.ts';
import { AGAIN_KEY, ENDED_WORDS, Ending } from '../../src/capture/ending.ts';
import { PAUSE_KEY, PAUSED_WORDS, Pause } from '../../src/capture/pause.ts';
import { PICTURE_LOST_WORDS } from '../../src/copy.ts';

describe('the visitor notice when the picture returns', () => {
  function visitor() {
    const n = notice();
    const words = new VisitorNotice(() => n);
    const shown = (text: string) => expect([n.hidden, n.textContent]).toEqual([false, text]);
    const clear = () => expect([n.hidden, n.textContent]).toEqual([true, '']);
    return { n, words, shown, clear };
  }

  it('recovers the one end instruction without a second announcement from the walk, unless restarted', () => {
    const { words, shown, clear } = visitor();
    const end = new Ending();
    const first = end.after(true);
    expect(first).toBe(ENDED_WORDS);
    words.tell(first);
    shown(ENDED_WORDS);
    words.tell(PICTURE_LOST_WORDS);
    shown(PICTURE_LOST_WORDS);
    words.tell(PICTURE_LOST_WORDS);
    words.restored();
    shown(ENDED_WORDS);
    expect(end.after(true)).toBeNull();
    words.restored();
    shown(ENDED_WORDS);

    words.tell(PICTURE_LOST_WORDS);
    expect(end.again(AGAIN_KEY, true)).toBe(true);
    words.tell(null);
    shown(PICTURE_LOST_WORDS);
    words.restored();
    clear();
    expect(end.after(false)).toBeNull();
    words.tell(end.after(true));
    shown(ENDED_WORDS);
  });

  it('keeps the current pause whether made before or during loss, but not a pause released under it', () => {
    for (const before of [true, false]) {
      const { words, shown, clear } = visitor();
      const pause = new Pause();
      const clock = { step: () => 0, resume: () => undefined };
      const toggle = () => {
        const line = pause.press(PAUSE_KEY, clock);
        if (line === undefined) throw new Error('Pause did not handle its key');
        words.tell(line);
      };
      if (before) {
        toggle();
        shown(PAUSED_WORDS);
        // A loss and return between samples gave no loss notice.
        words.restored();
        shown(PAUSED_WORDS);
      }
      words.tell(PICTURE_LOST_WORDS);
      if (!before) toggle();
      shown(PICTURE_LOST_WORDS);
      words.restored();
      shown(PAUSED_WORDS);
      words.tell(PICTURE_LOST_WORDS);
      toggle();
      expect(pause.held).toBe(false);
      shown(PICTURE_LOST_WORDS);
      words.restored();
      clear();
    }
  });

  it('clears a loss handed over at grant even without a second loss report or underlying instruction', () => {
    const { words, shown, clear } = visitor();
    words.tell(PICTURE_LOST_WORDS);
    shown(PICTURE_LOST_WORDS);
    words.restored();
    clear();
    words.restored();
    clear();
  });

  it('leaves a refusal to its next press, even for a loss followed by repeated returns', () => {
    const { n, words, shown, clear } = visitor();
    const press = new RefusedPress(() => n, () => true);
    const fault = new Error('No session was granted.');
    press.refused(fault);
    const refusal = refusedWords(fault.message);
    shown(refusal);
    words.restored();
    shown(refusal);
    words.tell(PICTURE_LOST_WORDS);
    shown(refusal);
    words.restored();
    words.restored();
    shown(refusal);
    expect(n.classes.has(OVER_FIRST_VIEW)).toBe(true);
    press.pressed();
    clear();
    expect(n.classes.has(OVER_FIRST_VIEW)).toBe(false);
    words.restored();
    clear();
  });

  it('does not reclaim the notice from a fault that took it during loss', () => {
    const { n, words, shown } = visitor();
    words.tell(PAUSED_WORDS);
    words.tell(PICTURE_LOST_WORDS);
    shown(PICTURE_LOST_WORDS);
    n.textContent = CANNOT_START_WORDS;
    words.restored();
    shown(CANNOT_START_WORDS);
    words.restored();
    shown(CANNOT_START_WORDS);
  });
});

describe('who owns a headset refusal on the visitor notice', () => {
  it('yields after entry to a real instruction, not to loss, return or an empty update', () => {
    for (const instruction of [ENDED_WORDS, PAUSED_WORDS]) {
      const n = notice();
      const press = new RefusedPress(() => n);
      const words = new VisitorNotice(() => n, press, instruction === ENDED_WORDS ? undefined : () => false);
      const fault = new Error('Session unavailable.');
      press.refused(fault);
      const refused = () => {
        expect(press.stands).toBe(true);
        expect([n.hidden, n.textContent]).toEqual([false, refusedWords(fault.message)]);
      };
      words.tell(null);
      refused();
      words.tell(PICTURE_LOST_WORDS);
      refused();
      words.restored();
      refused();
      const end = new Ending();
      if (instruction === ENDED_WORDS) {
        words.tell(end.after(true));
        expect(end.after(true)).toBeNull();
      } else words.tell(PAUSED_WORDS);
      expect([n.hidden, n.textContent]).toEqual([false, instruction]);
      expect(press.stands).toBe(false);
      press.pressed();
      expect([n.hidden, n.textContent]).toEqual([false, instruction]);
      words.tell(null);
      expect([n.hidden, n.textContent]).toEqual([true, '']);
    }
  });

  it('preserves the first-view refusal until a fresh press even when ordinary words arrive', () => {
    const n = notice();
    const first = () => true;
    const press = new RefusedPress(() => n, first);
    const words = new VisitorNotice(() => n, press, first);
    const fault = new Error('Session unavailable.');
    press.refused(fault);
    for (const text of [PAUSED_WORDS, PICTURE_LOST_WORDS, ENDED_WORDS, null]) {
      words.tell(text);
      expect([n.hidden, n.textContent]).toEqual([false, refusedWords(fault.message)]);
    }
    words.restored();
    expect([n.hidden, n.textContent]).toEqual([false, refusedWords(fault.message)]);
    expect(n.classes.has(OVER_FIRST_VIEW)).toBe(true);
    expect(press.stands).toBe(true);
    press.pressed();
    expect([n.hidden, n.textContent]).toEqual([true, '']);
    expect(n.classes.has(OVER_FIRST_VIEW)).toBe(false);
  });

  it('does not mistake a replacement fault for a refusal that can yield to a prompt', () => {
    const n = notice();
    const press = new RefusedPress(() => n);
    const words = new VisitorNotice(() => n, press);
    press.refused(new Error('Session unavailable.'));
    expect(press.stands).toBe(true);
    // The same handoff as fail() after entry.
    press.taken();
    n.hidden = false;
    n.textContent = CANNOT_START_WORDS;
    words.tell(ENDED_WORDS);
    expect([n.hidden, n.textContent]).toEqual([false, CANNOT_START_WORDS]);
    press.pressed();
    expect([n.hidden, n.textContent]).toEqual([false, CANNOT_START_WORDS]);
  });
});
