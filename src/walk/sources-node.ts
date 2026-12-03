// Reads the walk's sources from disk. Node only: for the tests, the tools and the script that writes the copy.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadConfig } from '../core/config.ts';
import { readConfigFacts, readRawConfig } from '../core/config-facts.ts';
import type { SoundCue, WalkConfig, WalkSources, WorldInventory, WorldLayout } from './sources.ts';

/** Loads and checks the config with the loader of src/core, then reads the world files it names. */
export function readWalkSources(root: string): WalkSources {
  const raw = readRawConfig(root);
  const config = loadConfig(raw, readConfigFacts(root, raw)).config as WalkConfig;
  const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
  return {
    config,
    layout: read(config.world.layout.path) as WorldLayout,
    inventory: read(config.world.inventory.path) as WorldInventory,
    cues: (read(config.elevenlabs.list.file) as { cues: SoundCue[] }).cues,
  };
}
