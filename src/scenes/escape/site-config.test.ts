// The boat's speed in the config of the built site (the lead's ruling of Dec 3, 2026, 7:25 AM MT). The page carries
// only the keys of config/showcase.json that the folders' lists name (src/build/page-cut.ts), and the temple goes
// down by `boatSpeedMps` of the escape's build (sinking.ts): the key reaches the page, in the cut as the build makes
// it and in the site as it is built, and the temple goes down on the page as it does from the whole config. Each
// test also shows a broken copy failing. The site is the one `npm run build` wrote: run it before the full test.
import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { cutToPaths, gatherConfigPaths, pathsForFolders } from '../../build/page-cut.ts';
import { readRawConfig } from '../../core/config-facts.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildWalkTable } from '../../walk/table.ts';
import { configPaths } from './config-paths.ts';
import { sinkingOf } from './sinking.ts';
import { UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
/** The key the temple's going down reads, as a path of the config. */
const KEY = 'boatSpeedMps';
const BUILD = `units.${UNIT}.build`;
/** The folder the build writes the site's code into, and the start of the name of the file that holds the page's world. */
const SITE_CODE = 'dist/assets';
const WORLD_FILE = /^_virtual_showcase-world-[\w-]+\.js$/;

type Build = Record<string, { build?: Record<string, unknown> }>;
const speedIn = (config: unknown): unknown => ((config as { units?: Build }).units ?? {})[UNIT]?.build?.[KEY];
const whole = speedIn(sources.config);

/** What is wrong with a config the page would carry: the key, and the temple's going down from it against the whole config's. */
function speedFaults(config: unknown): string[] {
  const faults: string[] = [];
  if (typeof whole !== 'number' || !(whole > 0)) faults.push(`config/showcase.json has no ${BUILD}.${KEY}`);
  if (speedIn(config) !== whole) faults.push(`${BUILD}.${KEY} is ${String(speedIn(config))} on the page and ${String(whole)} in config/showcase.json`);
  const cut = { ...sources, config } as unknown as WalkSources;
  const want = sinkingOf({ sources, table: buildWalkTable(sources) });
  let got: { endM: number } | undefined;
  try { got = sinkingOf({ sources: cut, table: buildWalkTable(cut) }); } catch { got = undefined; }
  if (got === undefined || got.endM !== want.endM) faults.push(`the temple is down at ${String(got?.endM)} m of the way out on the page, and at ${want.endM} m from config/showcase.json`);
  return faults;
}

describe('the boat\'s speed in the config of the page', () => {
  it('is in the cut the build makes from every folder\'s list, and the temple goes down from it as from the whole config', async () => {
    const paths = pathsForFolders(await gatherConfigPaths(ROOT));
    expect(speedFaults(cutToPaths(readRawConfig(ROOT), paths))).toEqual([]);
  });
  it('fails on a broken copy: the lists without every path that carries the key, which leave the walk\'s one key of that object', async () => {
    const paths = pathsForFolders(await gatherConfigPaths(ROOT));
    // A path carries the key when it names the key itself or an object the key lies in (a list that names `units` whole carries it too).
    const carries = (p: string) => `${BUILD}.${KEY}` === p || `${BUILD}.${KEY}`.startsWith(`${p}.`);
    expect(paths.filter(carries)).toContain(BUILD);
    const without = paths.filter((p) => !carries(p));
    expect(without.some((p) => p.startsWith(`${BUILD}.`))).toBe(true);
    expect(speedFaults(cutToPaths(readRawConfig(ROOT), without))).not.toEqual([]);
  });
  it('is named by the escape\'s own list, whole or as the key itself', () => {
    const names = (list: readonly string[]) => list.some((p) => p === BUILD || p === `${BUILD}.${KEY}`);
    expect(names(configPaths)).toBe(true);
    expect(names(configPaths.filter((p) => p !== BUILD && p !== `${BUILD}.${KEY}`))).toBe(false);
  });
  it('is in the site as it is built, and a copy of that site\'s config without the key is caught', async () => {
    const folder = resolve(ROOT, SITE_CODE);
    const files = existsSync(folder) ? readdirSync(folder).filter((name) => WORLD_FILE.test(name)) : [];
    expect(files.length, `${SITE_CODE} holds one file of the page's world: run npm run build before the full test`).toBe(1);
    const built = (await import(/* @vite-ignore */ pathToFileURL(resolve(folder, files[0])).href)) as { sources: { config: { units: Build } } };
    expect(speedFaults(built.sources.config)).toEqual([]);
    const { [KEY]: _speed, ...rest } = built.sources.config.units[UNIT].build!;
    expect(speedFaults({ ...built.sources.config, units: { ...built.sources.config.units, [UNIT]: { ...built.sources.config.units[UNIT], build: rest } } })).not.toEqual([]);
  });
});
