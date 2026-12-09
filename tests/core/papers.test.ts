// The papers at the root of the repo (kit/01-BRIEF.md, deliverable 5; kit/06-ASSETS.md, Outside files): README.md,
// QUEST.md and CREDITS.md are there, and each command they name is one that package.json has. The papers hold no
// count of the register's rows (they point to parts/PARTS.json), so nothing here reads it. It reads text only.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..', '..');
const read = (file: string): string => readFileSync(resolve(ROOT, file), 'utf8');
const PAPERS = ['README.md', 'QUEST.md', 'CREDITS.md'];
const scripts = Object.keys((JSON.parse(read('package.json')) as { scripts: Record<string, string> }).scripts);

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
    const lacking = /Not in `package\.json` today: ([^.]+)\./.exec(text);
    expect(lacking).not.toBeNull();
    for (const [, name] of lacking![1].matchAll(/`([a-z:]+)`/g)) expect(scripts, name).not.toContain(name);
  });

  it('README.md names the four modes and the five parameters of the review menu, each with an example', () => {
    const text = read('README.md');
    for (const mode of ['live', 'autopilot', 'capture', 'probe']) expect(text, mode).toContain(`\`?mode=${mode}\``);
    for (const word of ['tier', 'seed', 'preset', 'view', 'stats']) expect(text, word).toMatch(new RegExp(`\\| \`${word}\` \\|.*\`\\?${word}=`));
  });
});
