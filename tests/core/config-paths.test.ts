// The cut of the config that the folders' code reads on the page (src/build/page-cut.ts; addendum 005, rule 9).
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { START_PRESET } from '../../src/capture/presets.ts';
import { cutToPaths, findConfigPathFiles, gatherConfigPaths, pathsForFolders, UNTIL_A_LIST } from '../../src/build/page-cut.ts';
import type { WalkConfig } from '../../src/walk/sources.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../src/walk/state.ts';
import { smallSources, smallSystem } from './small-world/system.ts';

const ROOT = resolve(__dirname, '..', '..');
const raw = readRawConfig(ROOT) as Record<string, unknown>;

/** A root of the test's own, with folders that name what they read. */
function madeRoot(name: string, files: Record<string, string>): string {
  const root = resolve(ROOT, 'out', 'work', 'tmp', 'config-paths', name);
  rmSync(root, { recursive: true, force: true });
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(resolve(root, path, '..'), { recursive: true });
    writeFileSync(resolve(root, path), text);
  }
  return root;
}

describe('the keys of the config the folders read on the page', () => {
  it('finds every config-paths.ts by its place, and reads its list with its types stripped', async () => {
    const root = madeRoot('found', {
      'src/hands/config-paths.ts': "export const configPaths: readonly string[] = ['hands.items', 'messages.dropSeconds'];\n",
      'src/scenes/gate/config-paths.ts': "export const configPaths = ['units'] as const;\n",
      'src/scenes/dock/config-paths.ts': "export const configPaths: readonly string[] = ['walk.eyeHeightM'];\n",
      'src/scenes/dock/deeper/config-paths.ts': "export const configPaths = ['seed'];\n",
    });
    expect(findConfigPathFiles(root).map((f) => f.slice(root.length + 1).split('\\').join('/'))).toEqual(['src/hands/config-paths.ts', 'src/scenes/dock/config-paths.ts', 'src/scenes/gate/config-paths.ts']);
    const lists = await gatherConfigPaths(root);
    expect(lists).toEqual({ hands: ['hands.items', 'messages.dropSeconds'], scenes: ['walk.eyeHeightM', 'units'] });
    expect(pathsForFolders(lists)).toEqual(['hands.items', 'messages.dropSeconds', 'units', 'walk.eyeHeightM']);
    // A folder with no list of its own is carried by its line of the bridge; once it has a list, the line no longer counts.
    const bridge = { walk: ['walk', 'seed'] };
    expect(pathsForFolders(lists, bridge)).toEqual(['hands.items', 'messages.dropSeconds', 'seed', 'units', 'walk', 'walk.eyeHeightM']);
    expect(pathsForFolders({ ...lists, walk: ['walk.walkSpeedMps'] }, bridge)).toEqual(['hands.items', 'messages.dropSeconds', 'units', 'walk.eyeHeightM', 'walk.walkSpeedMps']);
  });

  it('is loud about a list that imports, a file with no list, and a path the config lacks', async () => {
    await expect(gatherConfigPaths(madeRoot('imports', { 'src/hands/config-paths.ts': "import { x } from './x.ts';\nexport const configPaths = [x];\n" }))).rejects.toThrow(/src\/hands\/config-paths\.ts imports another file/);
    await expect(gatherConfigPaths(madeRoot('none', { 'src/hands/config-paths.ts': 'export const paths = [];\n' }))).rejects.toThrow(/exports no list named `configPaths`/);
    await expect(gatherConfigPaths(madeRoot('odd', { 'src/hands/config-paths.ts': "export const configPaths = ['hands items'];\n" }))).rejects.toThrow(/exports no list named `configPaths`/);
    expect(() => cutToPaths(raw, ['walk.eyeHeightM', 'walk.noSuchKey'])).toThrow(/lacks `walk\.noSuchKey`/);
  });

  it('cuts the config to the paths and nothing else, a longer path under a whole object adding nothing', () => {
    const cut = cutToPaths(raw, ['walk.eyeHeightM', 'clock', 'clock.tickHz', 'elevenlabs.list.file']) as { walk: object; clock: object; elevenlabs: { list: object } };
    expect(Object.keys(cut).sort()).toEqual(['clock', 'elevenlabs', 'walk']);
    expect(Object.keys(cut.walk)).toEqual(['eyeHeightM']);
    expect(cut.clock).toEqual(raw.clock);
    expect(Object.keys(cut.elevenlabs)).toEqual(['list']);
    expect(Object.keys(cut.elevenlabs.list)).toEqual(['file']);
  });

  it('keeps the keys in the order the config has them, whatever the order of the paths', () => {
    const tops = Object.keys(raw);
    const units = Object.keys(raw.units as object);
    const backwards = [...units].reverse().map((u) => `units.${u}.area`).filter((p) => (raw.units as Record<string, { area?: unknown }>)[p.split('.')[1]].area !== undefined);
    const cut = cutToPaths(raw, [...backwards, ...[...tops].reverse().filter((t) => t !== 'units')]) as { units: object };
    expect(Object.keys(cut)).toEqual(tops);
    expect(Object.keys(cut.units)).toEqual(units.filter((u) => backwards.includes(`units.${u}.area`)));
    expect(Object.keys(cut.units).length).toBeGreaterThan(1);
  });

  it('the repo as it stands: the cut the page carries makes the walk the same state as the whole config does', async () => {
    const lists = await gatherConfigPaths(ROOT);
    // The walk has its own list, and no line of the bridge stands for it.
    expect(lists.walk?.length).toBeGreaterThan(0);
    expect(UNTIL_A_LIST.walk).toBeUndefined();
    const paths = pathsForFolders(lists);
    const whole = smallSources(readWalkSources(ROOT));
    const cut = { ...whole, config: cutToPaths(raw, paths) as unknown as WalkConfig };
    const end = (sources: typeof whole): string => {
      const world = makeWorld(sources, [smallSystem(sources.cues[0].id)]);
      let state = makeState(world, sources.config.seed, START_PRESET);
      const events: unknown[] = [];
      for (let t = 0; t < 3 * sources.config.clock.tickHz; t += 1) {
        const stepped = stepState(world, state, { ...stillInputs(world), move: { forward: 1, right: t % 7 === 0 ? 1 : 0, run: t > 90 }, grip: { main: t > 100, other: false }, turnDeg: t === 30 ? 45 : 0 });
        state = stepped.state;
        events.push(...stepped.events);
      }
      return JSON.stringify({ state, events, other: makeState(world, sources.config.seed, Object.keys(sources.config.units)[1]) });
    };
    expect(end(cut)).toBe(end(whole));
    // No key of the config's own that the cut was not asked for.
    for (const key of Object.keys(cut.config)) expect(paths.some((p) => p.split('.')[0] === key)).toBe(true);
  });
});
