// Nothing under src/walk/ reads a wall clock or draws a number that is not from the seed
// (kit/05-ARCHITECTURE.md, Determinism): this test searches every file of the folder for the three names.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const FOLDER = resolve(__dirname);
// Written in two halves each, so that this file does not hold what it searches for.
const NAMES = [['Math', 'random'], ['Date', 'now'], ['performance', 'now']].map((halves) => halves.join('.'));

function filesUnder(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

/** The places where a text holds one of the names, written however the dot is spaced. */
function found(text: string): string[] {
  const tight = text.replace(/\s+/g, '');
  return NAMES.filter((name) => tight.includes(name));
}

// The four hooks of the runner, and the walk of every state, each in two halves for the same reason.
const HOOKS = [['before', 'All'], ['before', 'Each'], ['after', 'All'], ['after', 'Each']].map((halves) => halves.join(''));
const WALK_OF_EVERY_STATE = ['exp', 'lore'].join('');

/** The text of each hook of a test file, from its name to the bracket that closes it. */
function hooksOf(text: string): string[] {
  const hooks: string[] = [];
  const start = new RegExp(`\\b(${HOOKS.join('|')})\\s*\\(`, 'g');
  for (let m = start.exec(text); m; m = start.exec(text)) {
    let depth = 0;
    let end = m.index + m[0].length - 1;
    for (; end < text.length; end++) {
      if (text[end] === '(') depth++;
      else if (text[end] === ')' && --depth === 0) break;
    }
    hooks.push(text.slice(m.index, end + 1));
  }
  return hooks;
}

/** The hooks of a text that walk every state. */
const slowHooks = (text: string): string[] => hooksOf(text).filter((hook) => new RegExp(`\\b${WALK_OF_EVERY_STATE}\\s*\\(`).test(hook));

describe('the walk has no clock but its ticks', () => {
  const files = filesUnder(FOLDER);

  it('finds the files of the folder, this one and the folders under it', () => {
    expect(files.length).toBeGreaterThan(20);
    expect(files).toContain(resolve(FOLDER, 'clock.test.ts'));
    expect(files.some((f) => relative(FOLDER, f).includes('areas'))).toBe(true);
    expect(files.some((f) => f.endsWith('.mjs'))).toBe(true);
  });

  it('no file under src/walk/ names the wall clock or the unseeded draw', () => {
    const faults = files.flatMap((f) => found(readFileSync(f, 'utf8')).map((name) => `${relative(FOLDER, f)}: ${name}`));
    expect(faults).toEqual([]);
  });

  it('the search finds each name where it stands, spaced or not', () => {
    for (const name of NAMES) {
      expect(found(`const t = ${name}();`)).toEqual([name]);
      expect(found(`const t = ${name.replace('.', '\n  .')}();`)).toEqual([name]);
    }
    expect(found('const t = tick * world.tickSeconds;')).toEqual([]);
  });

  // The runner gives a hook a far shorter limit than it gives a test, and one walk of every state takes seconds:
  // on a slow, busy machine two of them in a hook ran past it. So a hook makes the tables, and the walk is made
  // once, inside the first test that asks for it (walk.test.ts, once).
  it('no hook of a test under src/walk/ walks every state', () => {
    const tests = files.filter((f) => f.endsWith('.test.ts'));
    expect(tests.length).toBeGreaterThan(10);
    expect(tests.flatMap((f) => hooksOf(readFileSync(f, 'utf8'))).length).toBeGreaterThan(0);
    expect(tests.flatMap((f) => slowHooks(readFileSync(f, 'utf8')).map(() => relative(FOLDER, f)))).toEqual([]);
  });

  it('the search finds a hook that walks every state, and passes one that does not', () => {
    for (const hook of HOOKS) {
      const slow = `${hook}(() => {\n  table = buildWalkTable(src);\n  all = ${WALK_OF_EVERY_STATE}(table, seed);\n})`;
      expect(slowHooks(`${slow};\nit('x', () => {});`)).toEqual([slow]);
      expect(slowHooks(`${hook}(() => {\n  table = buildWalkTable(src);\n});\nit('x', () => { ${WALK_OF_EVERY_STATE}(table, seed); });`)).toEqual([]);
    }
  });
});
