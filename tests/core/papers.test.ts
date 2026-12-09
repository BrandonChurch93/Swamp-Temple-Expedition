// The papers at the root of the repo (kit/01-BRIEF.md, deliverable 5; kit/06-ASSETS.md, Outside files): README.md,
// QUEST.md and CREDITS.md are there, and each command they name is one that package.json has. A figure that another
// file of the repo holds (a package's version, a value of the config, a list of the page's code) stands in a paper
// only as that file has it, and the cases below hold the two equal. The papers hold no count of the register's rows
// and no sum of the ledger (they name the file and its key), so nothing here reads those. It reads text only.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..', '..');
const read = (file: string): string => readFileSync(resolve(ROOT, file), 'utf8');
const PAPERS = ['README.md', 'QUEST.md', 'CREDITS.md'];
const pack = JSON.parse(read('package.json')) as Record<'scripts' | 'dependencies' | 'devDependencies' | 'engines', Record<string, string>>;
const scripts = Object.keys(pack.scripts);
const lock = (JSON.parse(read('package-lock.json')) as { packages: Record<string, { version: string } | undefined> }).packages;
const config = JSON.parse(read('config/showcase.json')) as {
  seed: number;
  clock: { tickHz: number };
  film: { maxSeconds: number };
  method: { scenery: string };
  tiers: Record<'rough' | 'preview' | 'film', { samples: number }>;
  budgets: { rough: { triangles: number; drawCalls: number; textureMb: number; note: string }; site: { totalMb: number; largestFileMb: number; firstLoadMb: number } };
};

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

  it('CREDITS.md gives each package in the version package-lock.json holds, and names every package package.json asks for', () => {
    const given = [...read('CREDITS.md').matchAll(/`([^`]+)`(?: \([^)]*\))?(?: \|)? (\d+\.\d+\.\d+)/g)];
    for (const [, name, version] of given) expect(lock[`node_modules/${name}`]?.version, name).toBe(version);
    const names = given.map(([, name]) => name);
    for (const name of Object.keys({ ...pack.dependencies, ...pack.devDependencies })) expect(names, name).toContain(name);
  });

  it('README.md gives the figures of the config and the lists of the page as those files hold them', () => {
    const text = read('README.md');
    expect(text).toContain(`at most ${config.film.maxSeconds} seconds`);
    expect(text).toContain(`\`rough\` (${config.tiers.rough.samples} sample a pixel, the default), \`preview\` (${config.tiers.preview.samples}) or \`film\` (${config.tiers.film.samples})`);
    expect(text).toContain(`the seed is the config's, ${config.seed}.`);
    expect(text).toContain(`Node ${pack.engines.node.replace('>=', '')} or newer`);
    const code = read('src/capture/interface.ts');
    expect(text).toContain(`a whole number from 0 to ${/whole number from 0 to (\d+)/.exec(code)![1]}`);
    expect(text).toContain(`${/export const DIAGNOSTICS = \[([^\]]+)\]/.exec(code)![1].replace(/'/g, '`')}.`);
    const keys = [...read('src/capture/desktop.ts').matchAll(/\{ with: '([^']+)'/g)];
    expect(keys.length).toBeGreaterThan(0);
    for (const [, key] of keys) expect(text, key).toContain(`| ${key} |`);
  });

  it('QUEST.md gives the figures of the config as config/showcase.json holds them', () => {
    const text = read('QUEST.md');
    const { rough, site } = config.budgets;
    expect(text).toContain(`${rough.triangles.toLocaleString('en-US')} triangles, ${rough.drawCalls} draw calls, ${rough.textureMb} MB of textures`);
    expect(text).toContain(`"${rough.note}"`);
    expect(text).toContain(`${site.totalMb} MB in all, ${site.largestFileMb} MB the largest file, ${site.firstLoadMb} MB the first load`);
    expect(text).toContain(`ticks at ${config.clock.tickHz} ticks a second`);
    expect(text).toContain(`the state steps ${config.clock.tickHz} times a second`);
    expect(text).toContain(`\`method.scenery\` in \`config/showcase.json\` is \`${config.method.scenery}\``);
    expect(text).toContain(`rough tier (${config.tiers.rough.samples} sample)`);
    expect(text).toContain(`preview tier (${config.tiers.preview.samples} samples)`);
    expect(text).toContain(`film tier (${config.tiers.film.samples} samples)`);
  });
});
