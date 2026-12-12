// The score line of `npm run clock` (tools/clock.mjs, tools/lib/clock-core.mjs). The lead, Dec 11, 2026, 8:37 PM MT,
// word for word: "The line may not say 5 for the project: no record stands above the lowest reading in hand, and that
// is the heart. Give the readings a list of their own, never the Units score column: unit, number, whose eye, when.
// The script reads both and prints: Project score: none yet, 1 of 14 units judged, alligator 5. Lowest in hand: heart
// 3, a reading, not a score. A test holds it." (The deputy's notes n4280 and n4285: the form of the list, the tie in
// the order of the Units table, "Lowest in hand: none." where there is no list or an empty one.)
//
// Every case reads a page of words written here, in the form of kit/PROGRESS.md; none reads the kit's own file, so no
// case turns with what the deputy writes there. The command is not started: it ticks kit/CLOCK.json when it runs.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { inHandSentence, newClock, plainLines, readReadings, readScores, scoreSentence } from '../../tools/lib/clock-core.mjs';

const UNITS = ['landing', 'boardwalk', 'crossing', 'causeway', 'gate', 'logrun', 'roots', 'flooded', 'sideroom', 'heart', 'escape', 'alligator', 'spider', 'hands'];
/** A page in the form of kit/PROGRESS.md: the Units table with `scores` ({ unit: 'cell of the Score column' }) and, where `readings` is a list of lines, the list of readings under its heading. */
const page = ({ scores = {}, readings = null, after = '' } = {}) => [
  '## Units', '',
  'Units and their pictures: `units` in `config/showcase.json`.', '',
  '| Unit | State | Rounds run | Score | Lowest of the five | Commit | What ended its loop |',
  '| --- | --- | --- | --- | --- | --- | --- |',
  ...UNITS.map((unit) => `| \`${unit}\`${unit === 'boardwalk' ? ' (the look sample)' : ''} | ${scores[unit] ? 'round 1 open' : 'not started'} | 0 | ${scores[unit] ?? ''} | | | |`),
  '', 'Score reads a number and its word, for example `6, clear`.', '',
  ...(readings === null ? [] : ['### Readings', '', 'What an eye read of a unit that has no score yet. A reading is no score.', '', ...readings, '']),
  '### Parts', '', after, '',
].join('\n');
const ALLIGATOR = { alligator: '5 (the lowest reading in hand, that of walk; the ceiling is 6: no stand-in; never a pass)' };
const TODAY = ['- `heart`: 3, the deputy, Dec 11, 2026, 8:49 PM MT', '- `escape`: 4, the deputy, Dec 11, 2026, 8:45 PM MT', '- `boardwalk`: 4, walk, Dec 11, 2026, 7:18 PM MT'];
/** The score line as the command prints it: the line of `plainLines` that begins "Project score:". */
const scoreLine = (text) => plainLines(newClock({ hours: 48 }), readScores(text)).filter((line) => line.startsWith('Project score:'));

describe('the score line of npm run clock: the lead\'s two sentences', () => {
  it('prints them word for word: one unit judged, one unit lowest in hand', () => {
    expect(scoreLine(page({ scores: ALLIGATOR, readings: TODAY }))).toEqual(['Project score: none yet, 1 of 14 units judged, alligator 5. Lowest in hand: heart 3, a reading, not a score.']);
  });

  it('does not say 5 for the project, nor any number, while a unit of the table has no score', () => {
    const line = scoreLine(page({ scores: ALLIGATOR, readings: TODAY }))[0];
    expect(line).not.toMatch(/Project score: [0-9]/);
    expect(line).not.toContain('so far');
    expect(scoreSentence(readScores(page({ scores: { ...ALLIGATOR, spider: '6, clear' } })))).toBe('Project score: none yet, 2 of 14 units judged, alligator 5, spider 6.');
    expect(scoreSentence(readScores(page()))).toBe('Project score: none yet, 0 of 14 units judged.');
  });

  it('on a tie names each unit, in the order of the Units table, whatever the order of the list', () => {
    const tie = ['- `escape`: 3, the deputy, Dec 11, 2026, 8:45 PM MT', '- `boardwalk`: 4, walk, Dec 11, 2026, 7:18 PM MT', '- `heart`: 3, the deputy, Dec 11, 2026, 8:49 PM MT'];
    expect(scoreLine(page({ scores: ALLIGATOR, readings: tie }))).toEqual(['Project score: none yet, 1 of 14 units judged, alligator 5. Lowest in hand: heart 3, escape 3, readings, not scores.']);
    expect(inHandSentence(readScores(page({ readings: [...tie].reverse() })))).toBe('Lowest in hand: heart 3, escape 3, readings, not scores.');
  });

  it('with no list of readings, or an empty one, says none', () => {
    expect(scoreLine(page({ scores: ALLIGATOR }))).toEqual(['Project score: none yet, 1 of 14 units judged, alligator 5. Lowest in hand: none.']);
    expect(scoreLine(page({ scores: ALLIGATOR, readings: [] }))).toEqual(['Project score: none yet, 1 of 14 units judged, alligator 5. Lowest in hand: none.']);
    expect(readReadings(page({ scores: ALLIGATOR }))).toEqual({ found: false, readings: [], unread: [], lowest: [] });
    expect(readReadings(page({ scores: ALLIGATOR, readings: [] }))).toEqual({ found: true, readings: [], unread: [], lowest: [] });
    expect(inHandSentence(null)).toBe('Lowest in hand: none.');
  });
});

describe('the score line of npm run clock: a reading is never a score', () => {
  it('the score sentence never takes a reading for a score: a unit with a reading is not judged', () => {
    const scores = readScores(page({ scores: ALLIGATOR, readings: TODAY }));
    expect(scores.judged.map((u) => u.unit)).toEqual(['alligator']);
    expect(scores.units.find((u) => u.unit === 'heart').score).toBeNull();
    expect(scores.lowest.unit).toBe('alligator');
    // Thirteen readings and one score: still one unit judged, and still no score for the project.
    const all = UNITS.filter((unit) => unit !== 'alligator').map((unit) => `- \`${unit}\`: 6, the deputy, Dec 11, 2026, 8:49 PM MT`);
    expect(scoreSentence(readScores(page({ scores: ALLIGATOR, readings: all })))).toBe('Project score: none yet, 1 of 14 units judged, alligator 5.');
    // With no score at all and readings in hand: none judged.
    expect(scoreLine(page({ readings: TODAY }))).toEqual(['Project score: none yet, 0 of 14 units judged. Lowest in hand: heart 3, a reading, not a score.']);
  });

  it('a reading under the lowest score never changes the first sentence', () => {
    const first = scoreSentence(readScores(page({ scores: ALLIGATOR })));
    for (const readings of [TODAY, ['- `heart`: 1, the deputy, Dec 11, 2026, 8:49 PM MT'], ['- `alligator`: 2, the deputy, Dec 11, 2026, 8:49 PM MT'], []]) {
      expect(scoreSentence(readScores(page({ scores: ALLIGATOR, readings })))).toBe(first);
    }
    // Every unit scored: the project's score is the lowest score (rule 3), as it was, and a lower reading does not move it.
    const whole = Object.fromEntries(UNITS.map((unit) => [unit, unit === 'gate' ? '7, strong' : '8, strong']));
    expect(scoreLine(page({ scores: whole, readings: ['- `heart`: 3, the deputy, Dec 11, 2026, 8:49 PM MT'] }))).toEqual(['Project score: 7. Lowest scene: gate (7, strong). Lowest in hand: heart 3, a reading, not a score.']);
  });

  it('the lowest in hand never takes a score for a reading', () => {
    // The alligator's 5 stands in the table and is under every reading: it is not named as in hand.
    const high = ['- `heart`: 6, the deputy, Dec 11, 2026, 8:49 PM MT', '- `escape`: 7, the deputy, Dec 11, 2026, 8:45 PM MT'];
    expect(inHandSentence(readScores(page({ scores: ALLIGATOR, readings: high })))).toBe('Lowest in hand: heart 6, a reading, not a score.');
  });
});

describe('the score line of npm run clock: the list as it is read', () => {
  it('reads unit, number, whose eye, when', () => {
    expect(readReadings(page({ readings: TODAY }), UNITS).readings).toEqual([
      { unit: 'heart', number: 3, numberText: '3', eye: 'the deputy', when: 'Dec 11, 2026, 8:49 PM MT' },
      { unit: 'escape', number: 4, numberText: '4', eye: 'the deputy', when: 'Dec 11, 2026, 8:45 PM MT' },
      { unit: 'boardwalk', number: 4, numberText: '4', eye: 'walk', when: 'Dec 11, 2026, 7:18 PM MT' },
    ]);
    // The form of the deputy's note n4280, with the day and no time.
    expect(readReadings('### Readings\n- `heart`: 3, the deputy, Dec 11, 2026\n').readings).toEqual([{ unit: 'heart', number: 3, numberText: '3', eye: 'the deputy', when: 'Dec 11, 2026' }]);
  });

  it('ends the list at the next heading: a line of the same form after it is no reading', () => {
    const text = page({ scores: ALLIGATOR, readings: TODAY, after: '- `gate`: 1, the deputy, Dec 11, 2026, 8:49 PM MT' });
    expect(readReadings(text, UNITS).readings.map((r) => r.unit)).toEqual(['heart', 'escape', 'boardwalk']);
    expect(scoreLine(text)).toEqual(['Project score: none yet, 1 of 14 units judged, alligator 5. Lowest in hand: heart 3, a reading, not a score.']);
    // And with no heading of the list at all, such a line is no reading.
    expect(scoreLine(page({ scores: ALLIGATOR, after: '- `gate`: 1, the deputy, Dec 11, 2026, 8:49 PM MT' }))[0]).toContain('Lowest in hand: none.');
  });

  it('says so where a line of the list is not in the form, or names a unit a second time, and reads the rest', () => {
    const bent = ['- `heart`: three, the deputy, Dec 11, 2026, 8:49 PM MT', '- `escape`: 4, the deputy, Dec 11, 2026, 8:45 PM MT', '- `escape`: 2, walk, Dec 11, 2026, 8:50 PM MT', '- gate: 1, the deputy, Dec 11, 2026'];
    const read = readReadings(page({ readings: bent }), UNITS);
    expect(read.readings.map((r) => `${r.unit} ${r.number}`)).toEqual(['escape 4']);
    expect(read.unread).toEqual([bent[0], bent[2], bent[3]]);
    const lines = plainLines(newClock({ hours: 48 }), readScores(page({ scores: ALLIGATOR, readings: bent })));
    expect(lines.filter((line) => line.startsWith('Readings not read:'))).toEqual([`Readings not read: 3 lines of the list of readings in kit/PROGRESS.md are not in the form "- \`unit\`: number, whose eye, when", or name a unit a second time: "${bent[0]}" / "${bent[2]}" / "${bent[3]}"`]);
    // A list read whole says nothing more than the two sentences.
    expect(plainLines(newClock({ hours: 48 }), readScores(page({ scores: ALLIGATOR, readings: TODAY }))).some((line) => line.startsWith('Readings not read:'))).toBe(false);
  });

  it('with no Units table says what it said, and still names what is in hand', () => {
    expect(plainLines(newClock({ hours: 48 }), null).filter((line) => line.startsWith('Project score:'))).toEqual(['Project score: none yet. Lowest scene: none yet (no Units table found). Lowest in hand: none.']);
    expect(scoreLine('### Readings\n- `heart`: 3, the deputy, Dec 11, 2026\n')).toEqual(['Project score: none yet. Lowest scene: none yet (no Units table found). Lowest in hand: heart 3, a reading, not a score.']);
  });
});

describe('the score line of npm run clock: in the command', () => {
  const code = readFileSync(rootPath('tools', 'clock.mjs'), 'utf8');
  it('reads kit/PROGRESS.md once, for both lists, and prints the lines of plainLines', () => {
    expect(code).toContain("const PROGRESS_FILE = rootPath('kit', 'PROGRESS.md');");
    expect(code).toContain("const scores = existsSync(PROGRESS_FILE) ? readScores(readFileSync(PROGRESS_FILE, 'utf8')) : null;");
    expect(code).toContain('const lines = plainLines(state, scores);');
    expect(code).toContain('for (const line of lines) console.log(line);');
    // The numbers as JSON give the project no score until every unit has one, and name the lowest in hand apart.
    expect(code).toContain('projectScore: scores && scores.units.length > 0 && scores.judged.length === scores.units.length ? scores.lowest.score : null, lowestInHand: scores ? scores.readings.lowest : []');
  });
});
