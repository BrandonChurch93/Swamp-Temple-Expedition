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
});
