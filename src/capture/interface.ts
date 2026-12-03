// The frame interface (kit/05-ARCHITECTURE.md, The frame interface). Being built: this first file only
// says so. The next commit puts window.showcase here.
import type { ConfigFacts, LoadedConfig } from '../core/config.ts';

export interface StartOptions {
  loaded: LoadedConfig;
  facts: ConfigFacts;
  build: { commit: string | null; dirty: boolean | null; versions: Record<string, string> };
  fail(text: string): never;
}

export async function startShowcase(_options: StartOptions): Promise<void> {
  console.warn('The frame interface is not built yet in this commit.');
}
