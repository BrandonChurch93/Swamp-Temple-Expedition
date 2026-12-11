// kit/05-ARCHITECTURE.md, Determinism: no Math.random, Date.now or performance.now in anything that
// reaches a pixel or a decision. The engine keeps them out of src/ altogether, but for the one file
// that follows real time in `live` and measures in `probe` (src/capture/realtime.ts), which hands the
// clock elapsed seconds and never touches the state or a pixel.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = resolve(__dirname, '..', '..', 'src');
const ALLOWED = new Set(['capture/realtime.ts']);
const BANNED = [/Math\s*\.\s*random/, /Date\s*\.\s*now/, /performance\s*\.\s*now/, /new\s+Date\s*\(/];
// The lead's order of Dec 10, 2026: the other counters of real time a file under src/ could reach are
// banned as well, process.hrtime (and its bigint), process.uptime, and console.time with its fellows
// (timeEnd, timeLog, timeStamp). No file is allowed them: ALLOWED gains no entry without the lead's word.
BANNED.push(/process\s*\.\s*hrtime/, /process\s*\.\s*uptime/, /console\s*\.\s*time/);

function filesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...filesUnder(p));
    else if (/\.(ts|js|mjs)$/.test(name) && !/\.test\.ts$/.test(name)) out.push(p);
  }
  return out;
}

describe('no wall clock and no unseeded random on the way to a pixel', () => {
  it('src/ holds none of them outside the one real-time file', () => {
    const hits: string[] = [];
    for (const file of filesUnder(SRC)) {
      const rel = relative(SRC, file).split('\\').join('/');
      if (ALLOWED.has(rel)) continue;
      const lines = readFileSync(file, 'utf8').split('\n');
      lines.forEach((line, i) => {
        const code = line.replace(/\/\/.*$/, '');
        for (const re of BANNED) if (re.test(code)) hits.push(`${rel}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(hits).toEqual([]);
  });
});
