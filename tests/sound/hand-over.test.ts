// The one new hand-over of src/capture/interface.ts, read as text: no page, no device. By the lead's ruling of
// Dec 14, 2026, 3:57 PM MT, point 6, stage one: "The page is handed what the voice needs each tick (the head's pose,
// the state after the tick) by one new hand-over beside the old one, in the visitor's mode only; the old hand-over of
// events stays untouched. ... A take that is played back stays silent in the page: the film's sound is made by the
// mix, not by the page."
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
  '        if (handed.loaded || run === null) return;',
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

  it('hands nothing under a take that is played back, which stays silent in the page, nor before a run stands', () => {
    const at = standsAt(NEW_CALLED);
    expect(rows[at + 2]).toBe('        if (handed.loaded || run === null) return;');
    // The same words keep the set-back's flash from a played take; `loaded` is set where a take is handed in.
    expect(text).toContain('handed.loaded = true;');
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
