// The page's start (kit/05-ARCHITECTURE.md, The config; Modes). The whole config is checked when the site
// is built, and a config that fails its startup check builds no site (vite.config.ts). The page carries
// the cut of it that it reads (src/core/page-config.ts) and reads it strictly: a key that is not there
// is a loud failure on the page, never a silent undefined.
import { build, page } from 'virtual:showcase-facts';
import { COVERED, LOADING_ID, STAGE_ID, drawnThroughMark, firstFrameAfter, loadingShown } from './capture/loading.ts';
import { strict } from './core/page-config.ts';
import { cueVoice } from './capture/cue-voice.ts';
import { CueSounds, PACKS_ADDRESS, readPackIndex } from './capture/cue-sound.ts';
import { liveSound } from './sound/page.ts';

// The pack index, where the repo holds one (kit/12-SOUND.md, 10): text, taken into the code at build time. None: a silent world.
const packIndexes = import.meta.glob('../audio/packs.json', { eager: true, import: 'default' }) as Record<string, unknown>;

function fail(text: string): never {
  const notice = document.getElementById('notice');
  if (notice) {
    notice.hidden = false;
    notice.textContent = text;
  }
  throw new Error(text);
}

/** Words for the visitor that name no fault: they stand in the notice until `null` takes them away. A fault's words are never taken away. */
let told: string | null = null;
function tell(text: string | null): void {
  const notice = document.getElementById('notice');
  if (!notice) return;
  if (text !== null) {
    told = text;
    notice.hidden = false;
    notice.textContent = text;
  } else if (told !== null && notice.textContent === told) {
    told = null;
    notice.hidden = true;
    notice.textContent = '';
  }
}

/**
 * A sound at a cue (src/capture/cue-sound.ts): what the walk is handed to tell the page what happened in a tick.
 * Nothing where the world is silent: no pack stood at build time, or the repo holds no index, or the index is
 * wrong (said once in the console). Then no file is ever asked for.
 */
function cueSounds(): ((events: readonly unknown[]) => void) | undefined {
  if (page.silentWorld) return undefined;
  let sounds: CueSounds;
  try {
    sounds = new CueSounds(readPackIndex(Object.values(packIndexes)[0]));
  } catch (e) {
    console.warn(`showcase: the world is silent. ${(e as Error).message}`);
    return undefined;
  }
  if (sounds.silent) return undefined;
  const play = cueVoice(PACKS_ADDRESS, (text) => console.warn(`showcase: ${text}`));
  return (events) => {
    for (const slice of sounds.after(events)) play(slice);
  };
}

/** The set-back's flash: how strongly the whole picture is covered, from 0 (not at all) to 1 (src/capture/flash.ts). */
function flash(strength: number): void {
  const cover = document.getElementById('flash');
  if (cover) cover.style.opacity = String(strength);
}

/**
 * The loading line of index.html goes: the first frame after the world is ready has come, or the world has failed, or this is no person's page (./capture/loading.ts).
 * The cover of the scene goes with it, never before and never after: while the line stands the window is the line on black.
 */
function loaded(): void {
  const line = document.getElementById(LOADING_ID);
  if (line) line.hidden = true;
  document.getElementById(STAGE_ID)?.classList.remove(COVERED);
}
if (!loadingShown(location.search)) loaded();

/** The drawing side of the page's one canvas, where it has one: the engine made it, and asking again hands the same one. */
function drawingSide(): WebGL2RenderingContext | null {
  const canvas = document.getElementById('view') as HTMLCanvasElement | null;
  return canvas ? canvas.getContext('webgl2') : null;
}

async function start(): Promise<void> {
  const config = strict(page.config);
  for (const w of page.warnings) console.warn(`config: ${w.code}: ${w.message}`);
  const { startShowcase } = await import('./capture/interface.ts');
  // The live voice of the visitor's own walk (./sound/page.ts). Where it is handed over, the cues are its own and the flat voice of cues is handed nothing.
  const stepped = liveSound(page.silentWorld, (text) => console.warn(`showcase: ${text}`));
  await startShowcase({
    config,
    page,
    build,
    fail,
    tell,
    happened: stepped ? undefined : cueSounds(),
    stepped,
    flash,
    // The walk holds its start while the cover of the loading line stands (./capture/loading.ts, StartHold).
    covered: () => document.getElementById(STAGE_ID)?.classList.contains(COVERED) === true,
    // The heavy test scene of Phase 0 stands in for the world. This is the only place that imports it.
    loadStandIn: async (seed) => {
      const { createTestScene, TESTSCENE_DIAGNOSTICS } = await import('./testscene/index.ts');
      const scene = createTestScene(seed, { fovDegrees: config.formats.captureFovDegrees, eyeHeightM: config.walk.eyeHeightM });
      return { scene, diagnostics: TESTSCENE_DIAGNOSTICS };
    },
    // The one state of the world, through the seam of src/capture/world.ts.
    loadWorld: async () => (await import('./capture/walked.ts')).loadWorld(config),
  });
  const ready = (window as unknown as { showcase?: { ready?: Promise<unknown> } }).showcase?.ready;
  // At a person's page the line stays until the first frame after the world is ready for which the drawing side
  // has caught up (./capture/loading.ts): ready is told, and the drawing may be long behind it. A world that
  // fails takes the line away at once. Elsewhere the line went at the start already.
  if (ready && loadingShown(location.search)) firstFrameAfter(ready, (then) => { requestAnimationFrame(() => then()); }, () => drawnThroughMark(drawingSide())).then(loaded, loaded);
  else if (ready) ready.then(loaded, loaded);
  else loaded();
}

start().catch((e: unknown) => {
  loaded();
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
