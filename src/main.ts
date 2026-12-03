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
  await startShowcase({
    loaded,
    facts,
    build,
    fail,
    // The heavy test scene of Phase 0 stands in for the world. This is the only place that imports it.
    loadStandIn: async (seed) => {
      const { createTestScene, TESTSCENE_DIAGNOSTICS } = await import('./testscene/index.ts');
      const scene = createTestScene(seed, { fovDegrees: loaded.config.formats.captureFovDegrees, eyeHeightM: loaded.config.walk.eyeHeightM });
      return { scene, diagnostics: TESTSCENE_DIAGNOSTICS };
    },
  });
}

start().catch((e: unknown) => {
  // A helper command waits on window.showcase.ready: a failed start must reject it, never hang it.
  const w = window as unknown as { showcase?: { ready: Promise<unknown> } };
  if (!w.showcase || !w.showcase.ready) {
    const ready = Promise.reject(e instanceof Error ? e : new Error(String(e)));
    ready.catch(() => undefined);
    w.showcase = { ready };
  }
  const notice = document.getElementById('notice');
  if (notice && notice.hidden) {
    notice.hidden = false;
    notice.textContent = `Swamp Temple Expedition cannot start. ${e instanceof Error ? e.message : String(e)}`;
  }
  console.error(e);
});
