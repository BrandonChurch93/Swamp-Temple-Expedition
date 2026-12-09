// The papers at the root of the repo (kit/01-BRIEF.md, deliverable 5; kit/06-ASSETS.md, Outside files): README.md,
// QUEST.md and CREDITS.md are there, and each command and each count of parts they give is the one that
// package.json and parts/PARTS.json give. It reads text only and draws nothing.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..', '..');
const read = (file: string): string => readFileSync(resolve(ROOT, file), 'utf8');
const PAPERS = ['README.md', 'QUEST.md', 'CREDITS.md'];
const scripts = Object.keys((JSON.parse(read('package.json')) as { scripts: Record<string, string> }).scripts);

interface Row { state: string; mark: string | null; method: string }
const register = JSON.parse(read('parts/PARTS.json')) as { units: Record<string, { parts: Row[] }> };
const rows = Object.values(register.units).flatMap((unit) => unit.parts);
/** The rows of a kind: an ended row is told by its mark, every other row by its state. */
const count = (list: Row[], kind: string): number =>
  list.filter((row) => (row.mark === 'ended' ? 'ended' : row.state) === kind).length;

describe('the papers at the root of the repo', () => {
  it('are there, each with a heading and words under it', () => {
    for (const paper of PAPERS) {
      const text = read(paper);
      expect(text.startsWith('# '), paper).toBe(true);
      expect(text.split('\n').length, paper).toBeGreaterThan(10);
    }
  });

  it('name no command that package.json lacks', () => {
    for (const paper of PAPERS) {
      for (const [, name] of read(paper).matchAll(/npm run ([a-z:]+)/g)) expect(scripts, `${paper}: npm run ${name}`).toContain(name);
    }
  });

  it('README.md names every command of package.json, and says which planned ones are not there', () => {
    const text = read('README.md');
    for (const name of scripts) expect(text.includes(name === 'test' ? 'npm test' : `npm run ${name}`), name).toBe(true);
    expect(text).toContain(`these are the ${scripts.length} commands of \`package.json\``);
    const lacking = /Not in `package\.json` today: ([^.]+)\./.exec(text);
    expect(lacking).not.toBeNull();
    for (const [, name] of lacking![1].matchAll(/`([a-z:]+)`/g)) expect(scripts, name).not.toContain(name);
  });

  it('README.md names the four modes and the five parameters of the review menu, each with an example', () => {
    const text = read('README.md');
    for (const mode of ['live', 'autopilot', 'capture', 'probe']) expect(text, mode).toContain(`\`?mode=${mode}\``);
    for (const word of ['tier', 'seed', 'preset', 'view', 'stats']) expect(text, word).toMatch(new RegExp(`\\| \`${word}\` \\|.*\`\\?${word}=`));
  });

  it('give the counts of parts as parts/PARTS.json has them', () => {
    const whole = `\`parts/PARTS.json\` holds ${rows.length} rows: ${count(rows, 'built')} built, ${count(rows, 'stand-in')} stand-in, ${count(rows, 'ended')} ended, ${count(rows, 'fallback')} fallback.`;
    expect(read('README.md')).toContain(whole);
    expect(read('QUEST.md')).toContain(whole);
  });

  it('QUEST.md gives the rows of each method as parts/PARTS.json has them', () => {
    const text = read('QUEST.md');
    for (const method of new Set(rows.map((row) => row.method))) {
      const of = rows.filter((row) => row.method === method);
      expect(text, method).toContain(`| ${method} | ${of.length} | ${count(of, 'built')} | ${count(of, 'stand-in')} | ${count(of, 'ended')} |`);
    }
  });
});
