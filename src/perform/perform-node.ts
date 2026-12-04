// `npm run perform`: the world as the folders hand it in, read from disk. Node only.
import { readWalkSources } from '../walk/sources-node.ts';
import { makeWorld } from '../walk/state.ts';
import { gatherSystems } from '../walk/systems.ts';
import type { World } from '../walk/contract.ts';
import { bodyWatch, skinWatch, type SkinRows } from './checks.ts';
import { buildOf } from './numbers.ts';
import { perform, takeNames, type Performed } from './take.ts';

export function worldOf(root: string): World {
  return makeWorld(readWalkSources(root), gatherSystems());
}

export function names(root: string): { all: string[]; first: string; minPlayMinutes: number; wholeTake: string } {
  const world = worldOf(root);
  return { all: takeNames(world), first: buildOf(world).landingTake, minPlayMinutes: (world.sources.config.walk as unknown as { minPlayMinutes: number }).minPlayMinutes, wholeTake: buildOf(world).wholeTake };
}

/** The creatures' measure of a dressed skin against the walker's body, where it is on this tree: read only where the
 *  file lies, so that a tree without it still plays. Its `skinWatch(world, root)` reads the built body's file once
 *  and hands back the measure of one tick (creatures_builder and perform_builder, Dec 3, 2026). */
const skinModules = import.meta.glob('../creatures/skin-node.ts', { eager: true }) as Record<string, { skinWatch?: (world: World, root: string) => SkinRows }>;

/** The measure of the skins for this world, or null where this tree has none. */
export function skinRowsOf(world: World, root: string): SkinRows | null {
  for (const module of Object.values(skinModules)) if (typeof module.skinWatch === 'function') return module.skinWatch(world, root);
  return null;
}

/** A take as it is played from the disk, with what the skins of the dressed creatures came to (its lines for the
 *  report and whether one of them met him) and the lines of the hands inside his own body, which fail nothing. */
export function runPerform(root: string, name: string, seed?: number): Performed & { skin: { measured: boolean; lines: string[]; faults: string[] }; body: { lines: string[] } } {
  const world = worldOf(root);
  const skin = skinWatch(skinRowsOf(world, root));
  const body = bodyWatch(world);
  const run = perform(world, name, seed ?? world.sources.config.seed, (was, inputs, state) => { skin.see(was, inputs, state); body.see(was, inputs, state); });
  body.end();
  return { ...run, skin: { measured: skin.measured, lines: skin.lines(), faults: skin.faults() }, body: { lines: body.lines() } };
}
