// The list of the keys of the config that src/walk/ reads (./config-paths.ts) is held to the code: the world made
// from the config cut down to the list steps to the same bytes as the world made from the whole config, and a
// list that lacks one of its paths does not (src/core/draw.ts, THE KEYS OF THE CONFIG A FOLDER READS).
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { arrivalOf } from './arrival.ts';
import { scatterOf } from './scatter.ts';
import { configPaths } from './config-paths.ts';
import { freeFigures } from './free.ts';
import { logList, logRunOf } from './logline.ts';
import { playList, takeOf } from './play.ts';
import { readWalkSources } from './sources-node.ts';
import type { WalkConfig } from './sources.ts';
import { makeState, makeWorld, setBackPresets, tableAt } from './state.ts';
import { standInLogs } from './testlogs.ts';
import { testWorld, testWorldList } from './testworld.ts';
import { spiderDropTicks, standingRiseMps, waterNext } from './timing.ts';
import { wordsPlace } from './words.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const whole = sources.config;

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
const isObject = (v: unknown): v is { [key: string]: Json } => v !== null && typeof v === 'object' && !Array.isArray(v);

/** The config cut down to a list of paths, by code, its keys in the config's own order. A path the config lacks fails. */
function cutTo(config: unknown, paths: readonly string[]): WalkConfig {
  for (const path of paths) {
    let at: unknown = config;
    for (const key of path.split('.')) {
      if (!isObject(at) || !Object.hasOwn(at, key)) throw new Error(`The config has no \`${path}\`.`);
      at = at[key];
    }
  }
  const cut = (value: { [key: string]: Json }, before: string): { [key: string]: Json } => {
    const out: { [key: string]: Json } = {};
    for (const [key, v] of Object.entries(value)) {
      const here = `${before}${key}`;
      if (paths.includes(here)) out[key] = JSON.parse(JSON.stringify(v)) as Json;
      else if (isObject(v) && paths.some((p) => p.startsWith(`${here}.`))) out[key] = cut(v, `${here}.`);
    }
    return out;
  };
  return cut(JSON.parse(JSON.stringify(config)) as { [key: string]: Json }, '') as unknown as WalkConfig;
}

/**
 * All that the walk makes of a config, as bytes: the table, the state and the events of the test world's list
 * (it walks, climbs, wades, turns, runs, is stopped and is set back), the state at the preset of every unit and of
 * every set-back point, a walker through the stand-in logs, and what the lines on timing and on the words give.
 */
function made(config: WalkConfig): string {
  const s = { ...sources, config };
  const tw = testWorld(s);
  const world = makeWorld(s, [tw.system]);
  const played = playList(world, testWorldList(tw));
  const run = logRunOf(s);
  const logs = makeWorld(s, [standInLogs(run, run.swing)]);
  const room = { fromYM: 0, eyesYM: config.walk.eyeHeightM, seconds: config.messages.returnSeconds };
  const rise = standingRiseMps(world, room);
  const far: [number, number, number] = [config.messages.dropFarM + config.messages.readDistanceM, 0, 0];
  return JSON.stringify({
    seed: config.seed,
    tickSeconds: world.tickSeconds,
    table: world.table,
    ground: world.ground,
    state: played.state,
    events: played.events,
    steps: played.steps,
    take: takeOf(world, testWorldList(tw), played, '').take,
    units: Object.keys(whole.units).map((unit) => tableAt(world, config.seed, unit)),
    setBacks: setBackPresets(world).map((x) => makeState(world, config.seed, x.name)),
    run,
    logs: (({ state, events }) => ({ state, events }))(playList(logs, logList(run, 0))),
    // The water one tick on at the room's rise, and at a rise that would take it to his eyes in that tick: the second is held under them.
    timing: [spiderDropTicks(world), rise, waterNext(world, room.fromYM, room.eyesYM, 1, rise, room.eyesYM), waterNext(world, room.fromYM, room.eyesYM, 1, (room.eyesYM - room.fromYM) / world.tickSeconds, room.eyesYM)],
    words: wordsPlace(world.table.numbers, far, [0, config.walk.eyeHeightM, 0]),
    // The figures of the lists of free walkers (./free.ts), as the lists read them.
    free: freeFigures(world),
    // The timetable of the landing's arrival (./arrival.ts), as the animal's code reads it.
    arrival: arrivalOf(world),
    // The timetable of the two alligators of the escape (./scatter.ts), as the animal's code reads it.
    scatter: scatterOf(world),
  });
}

/** What a config makes, or the words it fails with. */
function madeOrFails(config: WalkConfig): string {
  try {
    return made(config);
  } catch (e) {
    return `fails: ${(e as Error).message}`;
  }
}

describe('the keys of the config that the walk reads', () => {
  const all = made(whole);

  it('are each a path of the config, named once, and none is a note', () => {
    expect(new Set(configPaths).size).toBe(configPaths.length);
    expect(() => cutTo(whole, configPaths)).not.toThrow();
    // No path lies inside another: the smaller one would be carried twice.
    for (const p of configPaths) expect(configPaths.filter((q) => q.startsWith(`${p}.`)), p).toEqual([]);
    // The one note the table reads is the sentence on where a thing comes back (messages.neededLaterNote).
    expect(configPaths.filter((p) => /note$/i.test(p))).toEqual(['messages.neededLaterNote']);
  });

  it('fail in words when a path names a key the config does not have', () => {
    const absent = `${configPaths[0]}.absent`;
    expect(Object.hasOwn(whole, absent)).toBe(false);
    for (const path of ['absent', absent, 'walk.build.absent', 'walk.absent.walkSpeedMps']) {
      expect(() => cutTo(whole, [...configPaths, path]), path).toThrow(`The config has no \`${path}\`.`);
    }
  });

  it('carry the same world: the cut and the whole config step to the same bytes of state and events', () => {
    const cut = cutTo(whole, configPaths);
    expect(JSON.stringify(cut).length).toBeLessThan(JSON.stringify(whole).length);
    expect(made(cut)).toBe(all);
  });

  it('name every unit that an area of the layout belongs to, every thing of the hands, and every number of walk.build', () => {
    for (const unit of new Set(sources.layout.areas.map((a) => a.unit))) expect(configPaths, unit).toContain(`units.${unit}.area`);
    for (const thing of Object.keys(whole.hands.items)) for (const key of ['name', 'hand', 'ridesAt']) expect(configPaths, thing).toContain(`hands.items.${thing}.${key}`);
    for (const key of Object.keys(whole.walk.build)) if (!/note$/i.test(key)) expect(configPaths, key).toContain(`walk.build.${key}`);
  });

  it('are each read: with any one path taken out, the walk fails or makes another world', () => {
    const idle = configPaths.filter((out) => madeOrFails(cutTo(whole, configPaths.filter((p) => p !== out))) === all);
    expect(idle).toEqual([]);
  });
});
