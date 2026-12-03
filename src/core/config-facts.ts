// The facts the config loader is handed, read from disk. Node only: the page never imports this file.
// vite.config.ts makes them at build time; the tests and the tools read them through it too.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ConfigFacts } from './config.ts';

function sha256Of(file: string): string | null {
  if (!existsSync(file)) return null;
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

/** Reads the facts for a parsed config from the repo at `root`. */
export function readConfigFacts(root: string, raw: unknown): ConfigFacts {
  const files: Record<string, string | null> = {};
  const cfg = (raw ?? {}) as Record<string, any>;
  const paths = new Set<string>();
  for (const group of [cfg.keys, cfg.keysPending]) {
    if (group && typeof group === 'object') {
      for (const k of Object.values(group) as any[]) if (k && typeof k.file === 'string') paths.add(k.file);
    }
  }
  for (const which of ['layout', 'inventory']) {
    const p = cfg.world?.[which]?.path;
    if (typeof p === 'string') paths.add(p);
  }
  for (const p of paths) files[p] = sha256Of(resolve(root, p));

  let soundIds: string[] | null = null;
  try {
    const cues = JSON.parse(readFileSync(resolve(root, 'sound', 'cues.json'), 'utf8'));
    const ids = new Set<string>();
    for (const c of cues.cues ?? []) if (c && typeof c.id === 'string') ids.add(c.id);
    soundIds = [...ids];
  } catch {
    soundIds = null;
  }

  const packDir = resolve(root, cfg.elevenlabs?.sourceRepo?.path ?? 'audio/private', cfg.elevenlabs?.sourceRepo?.folders?.packs ?? 'packs');
  let soundPacks = false;
  try {
    soundPacks = existsSync(packDir) && readdirSync(packDir).some((f) => !f.startsWith('.'));
  } catch {
    soundPacks = false;
  }
  return { files, soundIds, soundPacks };
}

export function readRawConfig(root: string): unknown {
  return JSON.parse(readFileSync(resolve(root, 'config', 'showcase.json'), 'utf8'));
}
