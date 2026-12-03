// The reach shapes of the far folders in the form of src/scenes/reach.ts: at every state of the table for an area,
// each act of the walker on a thing of the scene has a shape that says the scene reports it, each act of gripping
// has none that says so, and no shape stands for a creature. A broken copy that calls a scene's act the hands' fails.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { World } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { actsFrom } from '../../walk/step.ts';
import type { Reach, ReachOf } from '../reach.ts';
import { systems } from '../systems.ts';
import * as flooded from '../flooded/system.ts';
import * as heart from '../heart/system.ts';
import * as roots from '../roots/system.ts';
import * as sideroom from '../sideroom/system.ts';
import { creatureWords, slotAt, statesOf, thingsOf, type Mechanism, type Seen } from './blockout.ts';
import * as logrun from './system.ts';
import { GRIPPING } from './takes.ts';
import { BY_WALKER } from './words.ts';

const sources = readWalkSources(resolve(__dirname, '../../..'));
const world = makeWorld(sources, systems);
const seed = sources.config.seed;

interface Folder { UNIT: string; mechanism: Mechanism<Seen>; reach: ReachOf<never> }
const folders = [logrun, roots, flooded, sideroom, heart] as unknown as Folder[];

function reachFaults(of: (folder: Folder, slot: Seen, w: World) => Reach[]): { faults: string[]; scene: number; hands: number } {
  const faults: string[] = [];
  let [scene, hands] = [0, 0];
  const creatures = creatureWords(sources);
  for (const folder of folders) {
    const parts = thingsOf(sources, folder.UNIT).map((t) => t.part);
    for (const state of statesOf(world.table, sources, folder.UNIT)) {
      const list = of(folder, slotAt(folder.mechanism, world, seed, state.id), world);
      for (const r of list) {
        if (r.unit !== folder.UNIT) faults.push(`${state.id}: a shape of ${folder.UNIT} says its unit is ${r.unit}`);
        if (!parts.includes(r.part)) faults.push(`${state.id}: ${r.part} is no part of ${folder.UNIT}`);
        if (creatures.some((c) => r.thing.toLowerCase().includes(c))) faults.push(`${state.id}: a shape stands for a creature, ${r.thing}`);
        if (GRIPPING.includes(r.verb) !== (r.by === 'hands')) faults.push(`${state.id}: ${r.verb} ${r.thing} is given as the ${r.by}' to report`);
      }
      for (const row of actsFrom(world.table, state.id)) {
        if (row.by !== BY_WALKER || row.thing === undefined || creatures.some((c) => row.thing!.toLowerCase().includes(c))) continue;
        const mine = list.filter((r) => r.verb === row.verb && r.thing === row.thing);
        if (GRIPPING.includes(row.verb)) { hands += mine.length; continue; }
        if (mine.length === 0) faults.push(`${state.id}: no shape stands for ${row.verb} ${row.thing}`);
        scene += mine.length;
      }
    }
  }
  return { faults, scene, hands };
}

describe('the reach shapes of the far folders', () => {
  it('stand, in the form of src/scenes/reach.ts, for every act of the walker on a thing of the scene at every state of the table, and say who reports it', () => {
    const got = reachFaults((folder, slot, w) => folder.reach(slot as never, w));
    expect(got.faults).toEqual([]);
    expect(got.scene).toBeGreaterThan(0);
    expect(got.hands).toBeGreaterThan(0);
  });
  it('fail on a broken copy: a scene\'s act given as the hands\', and a folder that hands in none', () => {
    expect(reachFaults((folder, slot, w) => folder.reach(slot as never, w).map((r) => ({ ...r, by: 'hands' as const }))).faults).not.toEqual([]);
    expect(reachFaults(() => []).faults).not.toEqual([]);
  });
});
