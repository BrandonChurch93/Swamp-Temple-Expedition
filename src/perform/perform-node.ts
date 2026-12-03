// `npm run perform`: the world as the folders hand it in, read from disk. Node only.
import { readWalkSources } from '../walk/sources-node.ts';
import { makeWorld } from '../walk/state.ts';
import { gatherSystems } from '../walk/systems.ts';
import type { World } from '../walk/contract.ts';
import { buildOf } from './numbers.ts';
import { perform, takeNames, type Performed } from './take.ts';

export function worldOf(root: string): World {
  return makeWorld(readWalkSources(root), gatherSystems());
}

export function names(root: string): { all: string[]; first: string; minPlayMinutes: number; wholeTake: string } {
  const world = worldOf(root);
  return { all: takeNames(world), first: buildOf(world).landingTake, minPlayMinutes: (world.sources.config.walk as unknown as { minPlayMinutes: number }).minPlayMinutes, wholeTake: buildOf(world).wholeTake };
}

export function runPerform(root: string, name: string, seed?: number): Performed {
  const world = worldOf(root);
  return perform(world, name, seed ?? world.sources.config.seed);
}
