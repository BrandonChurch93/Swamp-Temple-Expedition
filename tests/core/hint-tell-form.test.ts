// The form of the tells of the page's line (src/core/hints.json, tells; src/core/hint-line.ts, tellLine). The
// lead's ruling of Dec 10, 2026, 7:43 PM MT (the deputy's note n3856): the tells stand, as stand-ins, and "the
// tells get a case of their own, so the new list is no way round the form: at most two sentences each, a length
// bound, the same look as a message, every key a tell names is named on the page's keys list"; and "the keys'
// tell is never shown in a headset". The 33 rows keep their own case (src/core/hint-line.test.ts), unchanged.
//
// What is held here, of every tell: it is a stand-in; one or two sentences; at most 12 words (twice a row's six)
// and at most 60 characters; each sentence has the look of a message, by the one rule that every message of
// config/showcase.json and every row's sentence also meets; no key is named in it but the keys it lists; each key
// it lists stands in its sentence and on the page's list of keys (src/capture/desktop.ts, DESKTOP_KEYS, the list
// the page shows); and a tell that lists keys is given in no headset. The proof fails on broken copies.
//
// The page's list names "Left and Right arrows, held" and "I and K, held" from the engine's branch
// agent/core-turn-alone on: until that is on main the one test of the page's list is red, and only that one.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DESKTOP_KEYS, keyLines } from '../../src/capture/desktop.ts';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { HINTS, HintWatch, tellLine, type Hints, type TellRow } from '../../src/core/hint-line.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = readRawConfig(ROOT) as Record<string, any>;
const hz: number = CONFIG.clock.tickHz;

/** The bounds of a tell. A row is one sentence of at most six words; a tell is at most two such. */
const MOST_SENTENCES = 2;
const MOST_WORDS = 12;
const MOST_CHARACTERS = 60;

/** The look of a message: one sentence that opens with a capital, is made of words of letters with single spaces (a comma may close a word), and ends in one full stop. */
const MESSAGE_LOOK = /^[A-Z][A-Za-z]*(?:,? [A-Za-z]+)*\.$/;
/** A word that names a key or the mouse: the rows' own list (src/core/hint-line.test.ts), and the arrows and Shift. */
const KEY_WORD = /\b(key|keys|press|click|mouse|wheel|button|arrow|arrows|shift)\b/i;

const sentencesOf = (words: string): string[] => words.split(/(?<=\.) /);

/** Every text of a message that the config holds (as src/core/letters.test.ts lists them). */
function messageTexts(): string[] {
  const m = CONFIG.messages;
  const out: string[] = [];
  for (const item of m.items) for (const key of ['take', 'dropped', 'leftBehind']) if (typeof item[key] === 'string') out.push(item[key]);
  for (const item of m.neededLater) if (typeof item.dropped === 'string') out.push(item.dropped);
  return out;
}

/** What of a tell's own form does not hold, in words. */
function formFaults(tell: TellRow): string[] {
  const faults: string[] = [];
  if (tell.standIn !== true) faults.push('it is not a stand-in');
  const sentences = sentencesOf(tell.words);
  if (sentences.length > MOST_SENTENCES) faults.push(`${sentences.length} sentences, more than ${MOST_SENTENCES}`);
  for (const s of sentences) if (!MESSAGE_LOOK.test(s)) faults.push(`"${s}" has not the look of a message`);
  const words = tell.words.split(' ').length;
  if (words > MOST_WORDS) faults.push(`${words} words, more than ${MOST_WORDS}`);
  if (tell.words.length > MOST_CHARACTERS) faults.push(`${tell.words.length} characters, more than ${MOST_CHARACTERS}`);
  // The keys it lists stand in its sentence; taken out, no key is left named.
  let rest = tell.words;
  for (const key of tell.keys ?? []) {
    if (key.trim() === '' || !rest.includes(key)) faults.push(`the key "${key}" it lists is not in its sentence`);
    else rest = rest.replace(key, ' '.repeat(key.length));
  }
  const word = KEY_WORD.exec(rest);
  if (word) faults.push(`it names "${word[0]}", which is none of the keys it lists`);
  // A capital letter that stands alone is a key (W, H, I, K), but for the article that opens a sentence.
  for (const m of rest.matchAll(/\b[A-Z]\b/g)) {
    const opens = m.index === 0 || rest.slice(m.index - 2, m.index) === '. ';
    if (!(m[0] === 'A' && opens)) faults.push(`it names the key "${m[0]}", which is none of the keys it lists`);
  }
  return faults;
}

/** The keys a tell lists that the page's list of keys does not name: a row of the list names a key where it is that key, or opens with it and a comma ("I and K, held"). */
const offTheList = (tell: TellRow, list: readonly { with: string }[]): string[] =>
  (tell.keys ?? []).filter((key) => !list.some((row) => row.with === key || row.with.startsWith(`${key}, `)));

/** A state in which a tell shows: its first state, and its count reached where it waits on one. */
const stateFor = (tell: TellRow, at = tell.states[0]): unknown => ({
  walker: { table: { at, tools: {} } },
  slots: tell.when ? { [tell.when.slot]: { [tell.when.count]: tell.when.atLeast } } : {},
});

const TELLS = HINTS.tells ?? [];
const KEYS = TELLS.find((t) => t.tell === 'keys that turn the view')!;
const LOGS = TELLS.find((t) => t.tell === 'logs hang still')!;

describe('the form of the tells of the page\'s line', () => {
  it('there are the two tells that were ordered, each named once, each a stand-in', () => {
    expect(TELLS.map((t) => t.tell).sort()).toEqual(['keys that turn the view', 'logs hang still']);
    for (const tell of TELLS) expect(tell.standIn, tell.tell).toBe(true);
  });

  it('every tell is at most two sentences, at most 12 words and 60 characters, each sentence with the look of a message, and names no key but its own', () => {
    for (const tell of TELLS) expect(formFaults(tell), tell.tell).toEqual([]);
    expect(sentencesOf(LOGS.words)).toEqual(['The logs hang still now.', 'Walk through.']);
    expect(sentencesOf(KEYS.words)).toEqual(['Left and Right arrows turn, I and K look up and down.']);
    expect(LOGS.keys ?? []).toEqual([]);
    expect(KEYS.keys).toEqual(['Left and Right arrows', 'I and K']);
  });

  it('the look is a message\'s: every message of the config and every row\'s sentence meets the same rule, and what is no message does not', () => {
    const messages = messageTexts();
    expect(messages.length).toBeGreaterThanOrEqual(8);
    for (const text of messages) expect(text, text).toMatch(MESSAGE_LOOK);
    for (const row of HINTS.rows) expect(row.words, row.act).toMatch(MESSAGE_LOOK);
    for (const not of ['take the machete.', 'Take the machete', 'Take the machete!', 'Take  the machete.', 'Take the machete. ', 'Take 2 things.', 'Take the machete..', 'Take the machete, .', 'Take: the machete.', 'TAKE the "machete".', '']) expect(not, not).not.toMatch(MESSAGE_LOOK);
  });

  it('every key a tell names is named on the page\'s list of keys', () => {
    // The list the page shows is DESKTOP_KEYS, line by line.
    const lines = keyLines();
    expect(lines.length).toBe(DESKTOP_KEYS.length);
    DESKTOP_KEYS.forEach((row, i) => expect(lines[i].startsWith(row.with), row.with).toBe(true));
    for (const tell of TELLS) expect(offTheList(tell, DESKTOP_KEYS), tell.tell).toEqual([]);
  });

  it('a tell that names keys is never given in a headset; one that names none is', () => {
    for (const tell of TELLS) {
      const named = (tell.keys?.length ?? 0) > 0;
      for (const at of tell.states) {
        expect(tellLine(HINTS, stateFor(tell, at)), `${tell.tell} in ${at}`).toBe(tell.words);
        expect(tellLine(HINTS, stateFor(tell, at), false), `${tell.tell} in ${at}`).toBe(tell.words);
        expect(tellLine(HINTS, stateFor(tell, at), true), `${tell.tell} in ${at}, in a headset`).toBe(named ? null : tell.words);
      }
    }
    expect(KEYS.keys!.length).toBeGreaterThan(0);
    // The watcher the page asks: in a headset the keys' tell is not given at the first tick nor at any later one.
    const watch = new HintWatch();
    const start = stateFor(KEYS);
    for (const tick of [0, 1, hz, HINTS.afterSeconds * hz, HINTS.afterSeconds * hz * 10]) {
      expect(watch.shown(start, tick, hz, true), `tick ${tick}`).toBe(null);
      expect(watch.shown(start, tick, hz), `tick ${tick}`).toBe(KEYS.words);
    }
    // Whatever tell names a key is passed over there, not this one by its name.
    const other: Hints = { ...HINTS, tells: [{ tell: 'another', states: ['landing.dock'], words: 'H hides this.', keys: ['H'], standIn: true }] };
    expect(tellLine(other, { walker: { table: { at: 'landing.dock', tools: {} } } })).toBe('H hides this.');
    expect(tellLine(other, { walker: { table: { at: 'landing.dock', tools: {} } } }, true)).toBe(null);
  });

  it('fails on broken copies of a tell', () => {
    const broken = (tell: TellRow, change: Partial<TellRow>): string => formFaults({ ...tell, ...change }).join('\n');
    expect(broken(LOGS, { words: 'The logs hang still now. Walk through. Go on.' })).toContain('3 sentences, more than 2');
    expect(broken(LOGS, { words: 'The logs do not go to and fro now. Walk on up it.' })).toBe('13 words, more than 12');
    expect(broken(LOGS, { words: 'The logs that swung hang altogether motionless. Walk straightforwardly through.' })).toBe('79 characters, more than 60');
    expect(broken(LOGS, { words: 'The logs hang still now! Walk through.' })).toContain('has not the look of a message');
    expect(broken(LOGS, { words: 'the logs hang still now. Walk through.' })).toContain('has not the look of a message');
    expect(broken(LOGS, { words: 'The logs hang still now.  Walk through.' })).toContain('has not the look of a message');
    expect(broken(LOGS, { standIn: false })).toContain('it is not a stand-in');
    // A key named that the tell does not list.
    expect(broken(LOGS, { words: 'The logs hang still now. Press W.' })).toContain('it names "Press"');
    expect(broken(LOGS, { words: 'The logs hang still. Hold W.' })).toContain('it names the key "W"');
    expect(broken(KEYS, { keys: ['Left and Right arrows'] })).toContain('it names the key "I"');
    expect(broken(KEYS, { keys: ['I and K'] })).toContain('it names "arrows"');
    expect(broken(KEYS, { keys: [] })).toContain('it names "arrows"');
    // A key listed that the sentence does not hold.
    expect(broken(KEYS, { keys: ['Left and Right arrows', 'I and K', 'J and L'] })).toContain('the key "J and L" it lists is not in its sentence');
    // The article that opens a sentence is no key; the same letter elsewhere is.
    expect(broken(LOGS, { words: 'A log hangs still now. Walk through.' })).toBe('');
    expect(broken(LOGS, { words: 'The logs hang still. Hold A.' })).toContain('it names the key "A"');
    // The page's list: a key that is not on it; and the list as it stood before the keys were built names neither.
    const built = [{ with: 'W A S D, or the Up and Down arrows' }, { with: 'Left and Right arrows, held' }, { with: 'I and K, held' }, { with: 'H' }];
    const before = [{ with: 'W A S D, or the arrow keys' }, { with: 'Shift, held' }, { with: 'H' }];
    expect(offTheList(KEYS, built)).toEqual([]);
    expect(offTheList(KEYS, before)).toEqual(['Left and Right arrows', 'I and K']);
    expect(offTheList({ ...KEYS, keys: ['I and K', 'J and L'] }, built)).toEqual(['J and L']);
    expect(offTheList({ ...KEYS, keys: ['Left'] }, built)).toEqual(['Left']);
    expect(offTheList({ ...KEYS, keys: ['H'] }, built)).toEqual([]);
  });
});
