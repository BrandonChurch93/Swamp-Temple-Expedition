// The page's line of the next owed act as a line of words in the world, for a headset's session
// (src/core/hint-session.ts; the lead's ruling of Dec 10, 2026, 10:51 PM MT, the deputy's note n3927): where it
// stands and what it is, by node, with no page. That a session's frame draws it is held on the emulator by
// tests/core/hint-session-emulator.test.mjs.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { faultsOf, turnAboutY, type Pose } from '../../src/core/draw.ts';
import { HINT_WORDS_ID, HINT_WORDS_WHY, hintWordsAt, hintWordsOf, tableAtOf, unitOfState } from '../../src/core/hint-session.ts';
import type { Hints } from '../../src/core/hint-line.ts';
import { facing } from '../../src/walk/geometry.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as unknown as { units: Record<string, unknown>; messages: { readDistanceM: number; items: { thing: string }[]; neededLater: { thing: string }[] }; walk: { eyeHeightM: number }; engine: { wordsLetterHeightM: number } };
const hints = JSON.parse(readFileSync(resolve(ROOT, 'src', 'core', 'hints.json'), 'utf8')) as Hints;
const numbers = { readDistanceM: config.messages.readDistanceM, eyeHeightM: config.walk.eyeHeightM, letterHeightM: config.engine.wordsLetterHeightM };
const rigAt = (p: [number, number, number], yawDeg: number): Pose => ({ p, q: turnAboutY(yawDeg) });

describe('the line of the next owed act as words in the world, for a session', () => {
  it('stands before the rig the way it is turned, messages.readDistanceM away in plan, walk.eyeHeightM over it, for every quarter and between', () => {
    for (const yawDeg of [0, 90, 180, 270, 37, -112.5]) {
      const p: [number, number, number] = [3, -0.4, -7];
      const at = hintWordsAt(rigAt(p, yawDeg), numbers);
      const ahead = facing(yawDeg);
      expect(at[0], `x at ${yawDeg} degrees`).toBeCloseTo(p[0] + ahead[0] * numbers.readDistanceM, 9);
      expect(at[2], `z at ${yawDeg} degrees`).toBeCloseTo(p[2] + ahead[1] * numbers.readDistanceM, 9);
      expect(at[1], `y at ${yawDeg} degrees`).toBeCloseTo(p[1] + numbers.eyeHeightM, 9);
      expect(Math.hypot(at[0] - p[0], at[2] - p[2])).toBeCloseTo(numbers.readDistanceM, 9);
    }
  });

  it('is a line the drawing contract finds no fault in, for every row of src/core/hints.json: the row\'s sentence, of the unit of its state, with the letters of the world\'s words', () => {
    const units = Object.keys(config.units);
    for (const row of hints.rows) {
      for (const at of row.states) {
        const line = hintWordsOf(row.words, at, rigAt([0, 0, 0], 0), numbers);
        expect(line, `${row.act} in ${at}`).not.toBeNull();
        expect(line).toEqual({ is: 'words', id: HINT_WORDS_ID, unit: unitOfState(at), text: row.words, at: [0, numbers.eyeHeightM, -numbers.readDistanceM], letterHeightM: numbers.letterHeightM, why: HINT_WORDS_WHY });
        expect(units, `the unit of ${at}`).toContain(line!.unit);
        expect(faultsOf([line!], units), `${row.act} in ${at}`).toEqual([]);
      }
    }
  });

  it('is nothing where there is no sentence or the state has no table, and its id is no message\'s of the config', () => {
    expect(hintWordsOf(null, 'landing.dock', rigAt([0, 0, 0], 0), numbers)).toBeNull();
    expect(hintWordsOf('', 'landing.dock', rigAt([0, 0, 0], 0), numbers)).toBeNull();
    expect(hintWordsOf('Take the machete.', null, rigAt([0, 0, 0], 0), numbers)).toBeNull();
    expect(tableAtOf({ walker: { table: { at: 'landing.dock' } } })).toBe('landing.dock');
    for (const none of [null, undefined, {}, { walker: {} }, { walker: { table: {} } }, { walker: { table: { at: 7 } } }, { walker: { table: { at: '' } } }]) expect(tableAtOf(none)).toBeNull();
    const things = [...config.messages.items, ...config.messages.neededLater].map((m) => m.thing);
    expect(things.some((thing) => HINT_WORDS_ID === thing || HINT_WORDS_ID.startsWith(`${thing}.`))).toBe(false);
  });

  it('a broken copy fails: a line placed by the rig\'s point alone, with no turn, stands wrong for a rig turned a quarter', () => {
    const p: [number, number, number] = [0, 0, 0];
    const unturned = hintWordsAt(rigAt(p, 0), numbers);
    const turned = hintWordsAt(rigAt(p, 90), numbers);
    expect(Math.hypot(unturned[0] - turned[0], unturned[2] - turned[2])).toBeCloseTo(numbers.readDistanceM * Math.SQRT2, 9);
  });
});
