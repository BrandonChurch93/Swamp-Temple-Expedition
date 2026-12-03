// The dressed creatures against the walker's body, for a play in node (the lead's word of Dec 3, 2026, 11:58 AM MT:
// a take in which a dressed creature touches the walker fails; the performer's checks call this at every tick).
// It reads the file of each built body once, from the disk; nothing of the page imports this file.
//
// Dressed today: the alligator (./alligator/touch.ts). The spider is a stand-in and gives no row.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { World, WorldState } from '../walk/contract.ts';
import { modelFile } from './alligator/draw.ts';
import { alligatorNumbers } from './alligator/rig.ts';
import { readSkin, skinClearM } from './alligator/touch.ts';

/** A dressed creature at a tick: its unit, and the least distance in metres between its skin as its rig poses it and the walker's body; nothing or less where they meet. */
export interface SkinRow { creature: string; clearM: number }

/**
 * Reads the built bodies under `root`, the root of the repo, and gives what is asked of every tick of a play: one
 * row for each dressed creature that is drawn at the state's tick. The same state gives the same rows.
 */
export function skinWatch(world: World, root: string): (state: WorldState) => SkinRow[] {
  const skin = readSkin(new Uint8Array(readFileSync(resolve(root, modelFile(world)))));
  const creature = alligatorNumbers(world).unit;
  return (state) => {
    const clearM = skinClearM(world, state, skin);
    return clearM === null ? [] : [{ creature, clearM }];
  };
}
