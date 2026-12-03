// The page's start (kit/05-ARCHITECTURE.md, The config; Modes). The config is checked first: a failure
// is shown loudly on the page and nothing else starts.
import { build, facts, rawConfig } from 'virtual:showcase-facts';
import { ConfigError, loadConfig } from './core/config.ts';

function fail(text: string): never {
  const notice = document.getElementById('notice');
  if (notice) {
    notice.hidden = false;
    notice.textContent = text;
  }
  throw new Error(text);
}

async function start(): Promise<void> {
  let loaded;
  try {
    loaded = loadConfig(rawConfig, facts);
  } catch (e) {
    if (e instanceof ConfigError) fail(`Swamp Temple Expedition cannot start: config/showcase.json fails ${e.failures.length} check(s).\n` + e.failures.map((f) => `- ${f.code}: ${f.message}`).join('\n'));
    throw e;
  }
  for (const w of loaded.warnings) console.warn(`config: ${w.code}: ${w.message}`);
  const { startShowcase } = await import('./capture/interface.ts');
  await startShowcase({ loaded, facts, build, fail });
}

void start();
