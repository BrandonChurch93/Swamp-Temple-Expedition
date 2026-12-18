// The height of the line of words in a headset's session (the lead's ruling SS-3 of Dec 14, 2026, thing 5): the
// rule, in node. In a session the height of the line of the next owed act over the rig's floor is taken from the
// wearer's own head, read from the device at the moment the line appears, held between a lowest and a highest
// height, less a drop; it does not follow the head afterwards. The three numbers are keys of the config beside
// messages.readDistanceM. Flat modes and every capture stay as they are. What is held here:
//   - the rule (src/core/hint-session.ts, sessionWordsHeightM) and the three keys with their starting numbers;
//   - a head at walk.eyeHeightM keeps the line exactly where it stands today, to the last bit;
//   - the lines of the page that read the head once (src/capture/interface.ts), read as text.
// A head at 1.20 m and one at 1.80 m in the headset emulator: tests/core/hint-height-emulator.test.mjs.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { turnAboutY } from '../../src/core/draw.ts';
import { hintWordsAt, hintWordsOf, sessionWordsHeightM } from '../../src/core/hint-session.ts';

const root = resolve(import.meta.dirname, '..', '..');
const read = (path: string): string => readFileSync(resolve(root, path), 'utf8');
const config = JSON.parse(read('config/showcase.json'));
const keys = { lowestM: config.messages.headsetLineLowestM as number, highestM: config.messages.headsetLineHighestM as number, dropM: config.messages.headsetLineDropM as number };

describe('the height of the line of words in a session', () => {
  it('the three numbers are keys of the config beside messages.readDistanceM, each with a note that says they are starting numbers and that comfort in a real headset is UNKNOWN', () => {
    expect(keys).toEqual({ lowestM: 0.9, highestM: 1.9, dropM: 0 });
    for (const key of ['headsetLineLowestM', 'headsetLineHighestM', 'headsetLineDropM']) {
      const note = config.messages[`${key}Note`];
      expect(typeof note, key).toBe('string');
      expect(note, key).toMatch(/starting number/);
      expect(note, key).toMatch(/UNKNOWN/);
    }
    expect(typeof config.messages.readDistanceM).toBe('number');
  });

  it('is the head\'s own height between the lowest and the highest: 1.20 m and 1.80 m each get their own', () => {
    expect(sessionWordsHeightM(1.2, keys)).toBe(1.2);
    expect(sessionWordsHeightM(1.8, keys)).toBe(1.8);
    for (let h = keys.lowestM; h <= keys.highestM; h += 0.013) expect(sessionWordsHeightM(h, keys)).toBe(h);
  });

  it('is held at the lowest for a lower head and at the highest for a higher one', () => {
    for (const h of [0, 0.3, 0.89, keys.lowestM]) expect(sessionWordsHeightM(h, keys), String(h)).toBe(keys.lowestM);
    for (const h of [keys.highestM, 1.91, 2.4, 30]) expect(sessionWordsHeightM(h, keys), String(h)).toBe(keys.highestM);
  });

  it('is less by the drop, after the holding', () => {
    const dropped = { ...keys, dropM: 0.15 };
    expect(sessionWordsHeightM(1.5, dropped)).toBe(1.5 - 0.15);
    expect(sessionWordsHeightM(0.2, dropped)).toBe(keys.lowestM - 0.15);
    expect(sessionWordsHeightM(2.6, dropped)).toBe(keys.highestM - 0.15);
  });

  it('a head at walk.eyeHeightM keeps the line exactly where it stands today, to the last bit', () => {
    const eye: number = config.walk.eyeHeightM;
    expect(eye).toBeGreaterThan(keys.lowestM);
    expect(eye).toBeLessThan(keys.highestM);
    expect(sessionWordsHeightM(eye, keys)).toBe(eye);
    const today = { readDistanceM: config.messages.readDistanceM as number, eyeHeightM: eye, letterHeightM: config.engine.wordsLetterHeightM as number };
    for (const rig of [{ p: [0, 0, 0], q: turnAboutY(0) }, { p: [3.1, -0.7, 40.6], q: turnAboutY(137) }, { p: [-12.25, 2.375, -6.5], q: turnAboutY(-41.5) }] as const) {
      const now = hintWordsAt({ p: [...rig.p], q: rig.q }, { ...today, eyeHeightM: sessionWordsHeightM(eye, keys) });
      const was = hintWordsAt({ p: [...rig.p], q: rig.q }, today);
      for (const i of [0, 1, 2]) expect(Object.is(now[i], was[i]), `axis ${i}`).toBe(true);
      expect(hintWordsOf('Words.', 'landing.dock', { p: [...rig.p], q: rig.q }, { ...today, eyeHeightM: sessionWordsHeightM(eye, keys) })).toEqual(hintWordsOf('Words.', 'landing.dock', { p: [...rig.p], q: rig.q }, today));
    }
  });
});

describe('where the page reads the head (src/capture/interface.ts, read as text)', () => {
  const page = read('src/capture/interface.ts');

  it('once, at the tick the line appears or its sentence changes, from the device; and never while no session\'s line shows', () => {
    expect(page).toContain('if (sessionHint === null) sessionHintHeightM = null;');
    expect(page).toContain('else if (sessionHint !== before) sessionHintHeightM = sessionHeightNow();');
    expect(page).toMatch(/const head = headset\?\.head\(\) \?\? null;\n\s+return head \? sessionWordsHeightM\(head\.p\[1\], \{ lowestM: config\.messages\.headsetLineLowestM, highestM: config\.messages\.headsetLineHighestM, dropM: config\.messages\.headsetLineDropM \}\) : config\.walk\.eyeHeightM;/);
  });

  it('outside a session the line\'s height is walk.eyeHeightM as before: the page hands the read height only where one was read', () => {
    expect(page).toContain('eyeHeightM: sessionHintHeightM ?? config.walk.eyeHeightM, letterHeightM: config.engine.wordsLetterHeightM });');
    // The three keys are read in that one place.
    for (const key of ['headsetLineLowestM', 'headsetLineHighestM', 'headsetLineDropM']) expect(page.match(new RegExp(key, 'g'))?.length, key).toBe(1);
  });
});

it('drops both copies of the hint on a display change even when no tick runs', () => {
  const page = read('src/capture/interface.ts');
  const start = page.indexOf('clearVisitHint = () => {');
  expect(start).toBeGreaterThan(0);
  const reset = page.slice(start, page.indexOf('};', start));
  for (const name of ['sessionHint', 'sessionHintAt', 'sessionHintHeightM']) expect(reset).toContain(name + ' = null;');
  expect(reset).toContain('hintLine.clear();');
  expect(reset).toContain('if (hint) writeDesktopHint(hint, null);');
  expect(reset).not.toMatch(/\b(?:clock|watch)\b/);
  const change = page.slice(page.indexOf('sessionFrame, mainSideAsked, active => {'), page.indexOf('const afterSession = sessionLeft;'));
  expect(change).toMatch(/clearVisitHint\(\);\s*session = active \? true : null;/);
  expect(page).toContain('const onPage = session === null && hint !== null');
});
