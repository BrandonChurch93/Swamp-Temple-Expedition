// The list of the keys of the config that src/hands/ reads (./config-paths.ts) is held to the code: the hands in
// a world made from the config cut down to the walk's list and this one step and draw to the same bytes as in a
// world made from the whole config, and with any one path of this list taken out they do not (src/core/draw.ts,
// THE KEYS OF THE CONFIG A FOLDER READS). Each test here fails on a broken copy of what it guards.
import { describe, expect, it } from 'vitest';
import { faultsOf, type DrawList } from '../core/draw.ts';
import type { Pose, Vec3 } from '../walk/contract.ts';
import { configPaths as walkPaths } from '../walk/config-paths.ts';
import type { WalkConfig, WalkSources } from '../walk/sources.ts';
import type { ToolRow } from '../walk/types.ts';
import { configPaths } from './config-paths.ts';
import { drawing } from './draw.ts';
import { buildOf } from './numbers.ts';
import { bodyOf, gripPoint, ridePoint } from './places.ts';
import { Walk, sources, ticksUntil } from './testing.ts';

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

/** All that the hands make of a config, as bytes: at every tick of a walk that takes, swings, puts away, lets down and picks up, what is drawn and the hands' part of the state. */
function made(config: WalkConfig): string {
  const from: WalkSources = { ...sources, config };
  const w = new Walk({ sources: from });
  const frames: unknown[] = [];
  // The hands held up into his own view (./held-up.ts) are made at every kept tick too: their keys are read here.
  const keep = (): void => { frames.push([drawing.draw(w.hands, w.state.tick, w.world), w.hands, w.table, drawing.heldUp(w.hands, w.state.tick, w.world)]); };
  const tools: ToolRow[] = w.world.table.tools.filter((t) => t.mustCarry);
  const gripOf = (id: string): Vec3 => gripPoint(w.world, tools.find((t) => t.id === id) as ToolRow, w.hands.things[id].pose as Pose);
  keep();
  w.to(tools[0].foundIn);
  keep();
  w.tick({ main: { at: gripOf(tools[0].id), closed: true } }); keep();
  w.tick({ other: { at: gripOf(tools[1].id), closed: true } }); keep();
  const n = buildOf(w.world);
  const at = w.hands.hands.main.pose.p;
  w.tick({ main: { at: [at[0], at[1], at[2] - n.swingMinSpeedMps * w.world.tickSeconds * 2] } }); keep();
  w.tick({ main: { at: ridePoint(w.world, tools[0], bodyOf(w.state.walker)) as Vec3 } }).tick({ main: { closed: false } }); keep();
  const feet = w.state.walker.feet;
  w.tick({ other: { at: [feet[0], feet[1] + n.reachM * 2, feet[2] - 1] } }).tick({ other: { closed: false } }); keep();
  w.wait(ticksUntil(w.world, w.world.table.numbers.dropSeconds)); keep();
  w.tick({ other: { at: gripOf(tools[1].id), closed: true } }); keep();
  return JSON.stringify(frames);
}

const madeOrFails = (config: WalkConfig): string => {
  try {
    return made(config);
  } catch (e) {
    return `fails: ${(e as Error).message}`;
  }
};

describe('the keys of the config that the hands read', () => {
  const all = made(whole);
  const both = [...walkPaths.filter((p) => !configPaths.some((q) => p === q || p.startsWith(`${q}.`))), ...configPaths];

  it('are each a path of the config, named once, and none inside another', () => {
    expect(new Set(configPaths).size).toBe(configPaths.length);
    expect(() => cutTo(whole, configPaths)).not.toThrow();
    for (const p of configPaths) expect(configPaths.filter((q) => q.startsWith(`${p}.`)), p).toEqual([]);
  });

  it('carry the same hands: with the walk\'s list, the cut and the whole config step and draw to the same bytes', () => {
    const cut = cutTo(whole, both);
    expect(JSON.stringify(cut).length).toBeLessThan(JSON.stringify(whole).length);
    expect(made(cut)).toBe(all);
    // The page holds every thing drawn to the units of the config it carries (src/core/draw.ts): the cut has the hands' unit.
    const units = Object.keys((cut as unknown as { units: object }).units);
    const lists = (JSON.parse(all) as [DrawList, unknown, unknown, unknown][]).map((frame) => frame[0]);
    expect(lists.length).toBeGreaterThan(0);
    for (const list of lists) expect(faultsOf(list, units)).toEqual([]);
  });

  it('are each read: with any one path carried by no list, the hands fail or make another walk', () => {
    // A path that the walk's list names as well is taken out of that list too: the page carries what any list names.
    const without = (out: string): string[] => both.filter((p) => p !== out && !p.startsWith(`${out}.`));
    const idle = configPaths.filter((out) => madeOrFails(cutTo(whole, without(out))) === all);
    expect(idle).toEqual([]);
    // The numbers of the hands' own are in no other list: without them the hands say in words what is missing.
    const own = configPaths.filter((p) => !walkPaths.some((q) => q === p || q.startsWith(`${p}.`) || p.startsWith(`${q}.`)));
    expect(own.length).toBeGreaterThan(0);
    // That holds for the engine's height of a letter too: the hands bear the lack of no path, and name the one that lacks.
    for (const out of own) expect(madeOrFails(cutTo(whole, without(out))), out).toMatch(/^fails: /);
    const engines = own.filter((p) => p.startsWith('engine.'));
    expect(engines.length).toBeGreaterThan(0);
    for (const out of engines) expect(madeOrFails(cutTo(whole, without(out))), out).toContain(out);
  });
});
