// The list of the keys of the config that src/creatures/ reads (./config-paths.ts) is held to the config and to
// the code: every number a creature keeps under `build` has its note and stands in the list, every path of the
// list is in the config, the creatures read the same from the config cut down to the lists as from the whole,
// and a list that lacks one of its paths does not (src/core/draw.ts, THE KEYS OF THE CONFIG A FOLDER READS).
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { cutToPaths } from '../build/page-cut.ts';
import { configPaths as walkPaths } from '../walk/config-paths.ts';
import { readWalkSources } from '../walk/sources-node.ts';
import type { WalkConfig } from '../walk/sources.ts';
import { makeWorld } from '../walk/state.ts';
import { configPaths } from './config-paths.ts';
import { systems } from './systems.ts';
import { ALLIGATOR, alligatorNumbers } from './alligator/rig.ts';
import { SPIDER, spiderNumbers } from './spider/rig.ts';
import { lighterFiles } from './spider/draw.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const whole = sources.config;
const CREATURES = [SPIDER, ALLIGATOR];
const NOTE = 'Note';
const builds = (id: string): Record<string, unknown> => (whole.creatures[id] as unknown as { build: Record<string, unknown> }).build;
const numbersOf = (id: string): string[] => Object.keys(builds(id)).filter((key) => !key.endsWith(NOTE) && key !== 'note');

/** All that the creatures read of a config, as bytes: the numbers of both, and the files the spider hands by tier. */
function made(config: WalkConfig): string {
  const world = makeWorld({ ...sources, config }, systems);
  return JSON.stringify({ spider: spiderNumbers(world), alligator: alligatorNumbers(world), files: lighterFiles(world) });
}

const cut = (paths: readonly string[]): WalkConfig => cutToPaths(whole, [...new Set([...walkPaths, ...paths])]) as unknown as WalkConfig;

describe('the keys of the config the creatures read', () => {
  it('every number of a creature\'s `build` has a note beside it that names it the build\'s starting number, and stands in the list', () => {
    for (const id of CREATURES) {
      const build = builds(id);
      expect(numbersOf(id).length).toBeGreaterThan(0);
      for (const key of numbersOf(id)) {
        expect(build[`${key}${NOTE}`], `creatures.${id}.build.${key}${NOTE}`).toMatch(/starting number \(addendum 005, rule 23\)/);
        expect(configPaths, `creatures.${id}.build.${key}`).toContain(`creatures.${id}.build.${key}`);
      }
      expect(build.note, `creatures.${id}.build.note`).toMatch(/starting number/);
      // And no key of a `build` is a note of a number that is not there.
      for (const key of Object.keys(build)) if (key.endsWith(NOTE)) expect(numbersOf(id)).toContain(key.slice(0, -NOTE.length));
    }
    // Broken: a number without its note is caught by the same reading.
    const bare = { ...builds(SPIDER) };
    delete bare[`${numbersOf(SPIDER)[0]}${NOTE}`];
    expect(numbersOf(SPIDER).filter((key) => typeof bare[`${key}${NOTE}`] !== 'string')).toEqual([numbersOf(SPIDER)[0]]);
  });

  it('every path of the list is in the config, and none is listed twice', () => {
    expect(() => cutToPaths(whole, configPaths)).not.toThrow();
    expect(new Set(configPaths).size).toBe(configPaths.length);
    // Broken: a path the config does not have fails by its name.
    expect(() => cutToPaths(whole, [...configPaths, `creatures.${SPIDER}.build.notThere`])).toThrow(/notThere/);
  });

  it('the creatures read the same from the config cut down to the lists as from the whole config', () => {
    expect(made(cut(configPaths))).toBe(made(whole));
  });

  it('the spider hands its thinner file from the page\'s cut of the config as from the whole: the cut holds no tiers, and none is read from it', () => {
    const worldOf = (config: WalkConfig) => makeWorld({ ...sources, config }, systems);
    const page = cut(configPaths);
    expect((page as unknown as { tiers?: unknown }).tiers).toBeUndefined();
    const files = lighterFiles(worldOf(whole));
    expect(Object.keys(files).length).toBeGreaterThan(0);
    expect(lighterFiles(worldOf(page))).toEqual(files);
    // Broken: the old way, which read the tiers from the config. On the whole config it names the same tiers; on the page's cut it stops.
    const theOldWay = (config: WalkConfig): string[] => {
      const tiers = Object.entries((config as unknown as { tiers: Record<string, { samples?: number }> }).tiers).filter(([, tier]) => typeof tier === 'object' && typeof tier.samples === 'number');
      const most = Math.max(...tiers.map(([, tier]) => tier.samples as number));
      return tiers.filter(([, tier]) => (tier.samples as number) < most).map(([name]) => name);
    };
    expect(theOldWay(whole).sort()).toEqual(Object.keys(files).sort());
    expect(() => theOldWay(page)).toThrow();
  });

  it('a list that lacks one of its paths does not: each path of the creatures\' own is read', () => {
    const own = configPaths.filter((path) => !walkPaths.includes(path));
    expect(own.length).toBeGreaterThan(numbersOf(SPIDER).length + numbersOf(ALLIGATOR).length);
    const full = made(whole);
    const unread: string[] = [];
    for (const path of own) {
      let same = false;
      try { same = made(cut(configPaths.filter((p) => p !== path))) === full; } catch { same = false; }
      if (same) unread.push(path);
    }
    expect(unread).toEqual([]);
  });
});
