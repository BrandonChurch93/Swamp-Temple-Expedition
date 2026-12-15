// The one new hand-over of src/capture/interface.ts, read as text: no page, no device. By the lead's ruling of
// Dec 14, 2026, 3:57 PM MT, point 6, stage one: "The page is handed what the voice needs each tick (the head's pose,
// the state after the tick) by one new hand-over beside the old one, in the visitor's mode only; the old hand-over of
// events stays untouched. ... A take that is played back stays silent in the page: the film's sound is made by the
// mix, not by the page."
//
// The first sentence on a take that is played back is withdrawn by the lead's ruling SB-22 of Dec 14, 2026, A1: "a
// played take sounds in the page no less than it does on main. ... Why: main sounds a played take, and a side line
// takes no sound from the page that main has. The film's sound is still made by the mix, not by the page." So a take
// that is played is handed its ticks as a walk is, and sounds through the live voice; the old voice is not brought
// back beside it.
//
// The head's pose is not handed apart: it stands in the state after the tick (walker.head), which
// src/sound/of-walk.ts reads. Stage one joins nothing to the page: src/main.ts hands no `stepped` yet.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..', '..');
const text = readFileSync(resolve(ROOT, 'src', 'capture', 'interface.ts'), 'utf8');
const rows = text.split('\n');

/** The old hand-over, word for word as main held it at 65ccb543d. */
const OLD_DECLARED = [
  "  /** What happened in a tick of the visitor's walk or of a take that is played (the run's events of that tick), for the page's sound (./cue-sound.ts). Called only where something happened. */",
  '  happened?(events: readonly unknown[]): void;',
];
const OLD_CALLED = [
  '    // What happened in the tick just made goes to the page, for its sound (./cue-sound.ts): read from the run, after',
  '    // the tick, and nothing is written.',
  '    if (visitorMode && o.happened) {',
  '      clock.onTick(() => {',
  '        if (run === null) return;',
  '        const events = run.eventsAt(run.tick);',
  '        if (events.length) o.happened!(events);',
  '      });',
  '    }',
];
const NEW_CALLED = [
  '    if (visitorMode && o.stepped) {',
  '      clock.onTick(() => {',
  '        if (run === null) return;',
  '        o.stepped!(run.tick, run.state, run.eventsAt(run.tick));',
  '      });',
  '    }',
];

/** The row at which a run of rows stands, each row whole; fails unless it stands exactly once. */
function standsAt(run: readonly string[]): number {
  const found: number[] = [];
  for (let i = 0; i + run.length <= rows.length; i += 1) if (run.every((row, n) => rows[i + n] === row)) found.push(i);
  expect(found).toHaveLength(1);
  return found[0];
}

describe('the hand-over of the live voice in the page (src/capture/interface.ts)', () => {
  it('leaves the old hand-over of events as it was, word for word: declared once, called once', () => {
    standsAt(OLD_DECLARED);
    standsAt(OLD_CALLED);
    expect(text.match(/o\.happened\b/g)).toHaveLength(2);
    expect(text.match(/\bhappened\?\(/g)).toHaveLength(1);
  });

  it('declares the new hand-over once, beside the old one: the tick, the state after it, the events of the tick', () => {
    const declared = rows.filter((row) => /^\s*stepped\?\(/.test(row));
    expect(declared).toEqual(['  stepped?(tick: number, state: unknown, events: readonly unknown[]): void;']);
    const at = rows.indexOf(declared[0]);
    expect(at).toBeGreaterThan(standsAt(OLD_DECLARED));
    // Only the note of the new one lies between the two.
    const between = rows.slice(standsAt(OLD_DECLARED) + OLD_DECLARED.length, at);
    expect(between.every((row) => /^\s*(\/\*\*|\*)/.test(row))).toBe(true);
  });

  it('calls it once, at every tick, in the visitor\'s mode only, straight after the old one', () => {
    expect(text.match(/o\.stepped\b/g)).toHaveLength(2);
    const at = standsAt(NEW_CALLED);
    const old = standsAt(OLD_CALLED);
    const between = rows.slice(old + OLD_CALLED.length, at);
    expect(between.length).toBeGreaterThan(0);
    expect(between.every((row) => /^\s*\/\//.test(row))).toBe(true);
    // The visitor's mode is the page's own word for the walk of a visitor and of a take that is played.
    expect(text).toContain("const visitorMode = mode === 'live' || mode === 'autopilot';");
  });

  // Until the lead's ruling SB-22 of Dec 14, 2026, A1, this case read: 'hands nothing under a take that is played
  // back, which stays silent in the page, nor before a run stands', and held the row with `handed.loaded` in it.
  it('hands nothing before a run stands, and holds back for nothing else', () => {
    const at = standsAt(NEW_CALLED);
    expect(rows[at + 2]).toBe('        if (run === null) return;');
    // `loaded` is set where a take is handed in; the set-back's flash and the ending still ask it, the live voice does not.
    expect(text).toContain('handed.loaded = true;');
  });

  // The lead's ruling SB-22 of Dec 14, 2026, A1: "One new case in tests/sound/hand-over.test.ts, red before and green
  // after: a take is played and the live voice is handed its ticks."
  it('a take is played and the live voice is handed its ticks: the hand-over asks nowhere whether a take is loaded, and stands in the mode a take is played in', () => {
    // The block is found by its first row alone and read to its closing row, so that this case reads red on its own
    // ground where the block asks for a take.
    const at = standsAt([NEW_CALLED[0]]);
    const block = rows.slice(at, rows.indexOf('    }', at) + 1).join('\n');
    expect(block.includes('o.stepped!(run.tick, run.state, run.eventsAt(run.tick));')).toBe(true);
    // Red before: the block held `handed.loaded ||`, and a take that was played handed nothing.
    expect(block.includes('handed'), 'the hand-over of the live voice asks whether a take is loaded').toBe(false);
    expect(block.includes('loaded'), 'the hand-over of the live voice asks whether a take is loaded').toBe(false);
    // The one thing it holds back for is a run that does not stand yet.
    expect(block.match(/\breturn\b/g)).toHaveLength(1);
    // A take is played in autopilot, and autopilot is the visitor's mode: the hand-over stands there.
    expect(text).toContain("const visitorMode = mode === 'live' || mode === 'autopilot';");
    expect(text).toContain("const takeAsked = mode === 'autopilot' && drawsWorld ? params.get(TAKE_WORD) : null;");
    // The old hand-over never asked it either: under a take that is played both are handed alike.
    const old = standsAt(OLD_CALLED);
    expect(rows.slice(old, old + OLD_CALLED.length).join('\n').includes('handed')).toBe(false);
  });

  it('writes nothing to the run and hands only what the run holds after the tick', () => {
    const at = standsAt(NEW_CALLED);
    const block = rows.slice(at, at + NEW_CALLED.length).join('\n');
    expect(block).not.toMatch(/run\.(step|write|set|push)|=\s*run\b|run\.\w+\s*=[^=]/);
    expect(block.match(/run\.(tick|state|eventsAt)\b/g)).toEqual(['run.tick', 'run.state', 'run.eventsAt', 'run.tick']);
  });

  // Stage two, released by the lead on Dec 14, 2026 (4:34 PM MT, point 8). Until then this case read: 'is not yet
  // joined to the page: src/main.ts hands no stepped (stage two, on the lead\'s word)'.
  it('is joined to the page: src/main.ts makes stepped once, from the build\'s word of a silent world, hands it over once, and where it hands it the flat voice of cues is handed nothing', () => {
    const main = readFileSync(resolve(ROOT, 'src', 'main.ts'), 'utf8');
    const rowsOf = (row: string) => main.split(`\n${row}\n`).length - 1;
    expect(rowsOf("import { liveSound } from './sound/page.ts';")).toBe(1);
    expect(rowsOf('  const stepped = liveSound(page.silentWorld, (text) => console.warn(`showcase: ${text}`));')).toBe(1);
    expect(rowsOf('    happened: stepped ? undefined : cueSounds(),')).toBe(1);
    expect(rowsOf('    stepped,')).toBe(1);
    expect(main.split('liveSound').length - 1).toBe(2);
    // The page's first script reaches for nothing else of src/sound, and makes no sound by a door of its own.
    expect(main.match(/from '\.\/sound\/[^']+'/g)).toEqual(["from './sound/page.ts'"]);
    expect(main).not.toMatch(/\bfetch\(|AudioContext|new Audio\b/);
  });
});
