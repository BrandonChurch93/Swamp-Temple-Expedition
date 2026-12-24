// The page's start (kit/05-ARCHITECTURE.md, The config; Modes). The whole config is checked when the site
// is built, and a config that fails its startup check builds no site (vite.config.ts). The page carries
// the cut of it that it reads (src/core/page-config.ts) and reads it strictly: a key that is not there
// is a loud failure on the page, never a silent undefined.
import { build, page } from 'virtual:showcase-facts';
import { COVERED, FILES_EVERY_MS, LOADING_FILES_ID, LOADING_ID, STAGE_ID, drawnThroughMark, firstFrameAfter, loadingFilesLine, loadingShown, type FileCounts } from './capture/loading.ts';
import { ADDRESS_WORDS, FirstView, SESSION_ANSWER_MS, answeredAfter, answeredWithin, firstViewStands, notAllowedWords, touchAlone } from './capture/first-view.ts';
import { keyLines } from './capture/desktop.ts';
import { SESSION_MODE, TURNS } from './capture/headset.ts';
import { readHost } from './capture/host.ts';
import { listInPanel } from './capture/key-list.ts';
import { PAUSE_LINE } from './capture/pause.ts';
import { RefusedPress, VisitorNotice, messageOf } from './capture/refused-press.ts';
import { CANNOT_START_WORDS, LOADING_WORDS, NO_DOOR_WORDS, PICTURE_LOST_WORDS, STARTS_BY_ITSELF_WORDS, WALKED_ELSEWHERE_WORDS } from './copy.ts';
import { notAllowedHere, sessionAnswer, type SessionAnswer, type XrAsked } from './capture/why-no-session.ts';
import { strict } from './core/page-config.ts';
import { cueVoice } from './capture/cue-voice.ts';
import { CueSounds, PACKS_ADDRESS, readPackIndex } from './capture/cue-sound.ts';

// The pack index, where the repo holds one (kit/12-SOUND.md, 10): text, taken into the code at build time. None: a silent world.
const packIndexes = import.meta.glob('../audio/packs.json', { eager: true, import: 'default' }) as Record<string, unknown>;

/**
 * The visitor's first view (./capture/first-view.ts), where the address holds no word the page itself reads; null at
 * an address of the review menu, whose page starts by itself. It stands at once, over the cover, while the world
 * loads; the cover goes at the visitor's press. Null too where the page's cut of the config or its parts fail
 * it: then the start below fails loudly, as it always did.
 */
function firstViewOf(): FirstView | null {
  if (!firstViewStands(location.search, ADDRESS_WORDS)) return null;
  try {
    const config = strict(page.config);
    const view = new FirstView(document, {
      name: config.name,
      still: page.still,
      // The lines the page's own list of the keys holds on the visitor's walk (./capture/interface.ts), laid as it lays them.
      keyLines: listInPanel([...keyLines(), PAUSE_LINE]),
      credits: page.credits,
      smooth: config.walk.turn.headset === TURNS[1],
      pictureLost: () => drawingSide()?.isContextLost() ?? false,
      uncover: (pictureLost) => {
        filesGo();
        document.getElementById(STAGE_ID)?.classList.remove(COVERED);
        if (pictureLost) tell(PICTURE_LOST_WORDS);
        walkUncovered?.();
      },
      // The door that exists (./capture/interface.ts, enterHeadset), asked inside the press. Refused or failed, the
      // notice says so (./capture/refused-press.ts) and the console as before; the first view stands and the walk waits.
      enterSession: () => {
        const door = (window as unknown as { showcase?: { enterHeadset?: () => Promise<unknown> } }).showcase?.enterHeadset;
        const asked = door ? door() : Promise.reject(new Error(NO_DOOR_WORDS));
        return asked.then(() => true, (e: unknown) => {
          console.warn(`showcase: No session was entered. ${messageOf(e)}`);
          refusedPress.refused(e);
          return false;
        });
      },
      pressed: () => refusedPress.pressed(),
      // The old box (index.html, `#smooth`) is the one the walk hears: it is set, and its change is sent.
      setSmooth: (on) => {
        const old = document.getElementById('smooth') as HTMLInputElement | null;
        if (!old || old.checked === on) return;
        old.checked = on;
        old.dispatchEvent(new Event('change'));
      },
    });
    view.stand(true);
    return view;
  } catch (e) {
    console.error(e);
    return null;
  }
}
/**
 * A press that the browser refused (./capture/refused-press.ts): one sentence in the notice, gone at the next press.
 * Made before the first view, whose doors name it; it reads `first` only when a press is refused, long after.
 */
const refusedPress: RefusedPress = new RefusedPress(() => first?.state === 'failed' ? null : document.getElementById('notice'), () => Boolean(first && first.stands));
const first: FirstView | null = firstViewOf();
// Listen on the canvas itself. A restore is not a new picture.
if (first) document.getElementById('view')?.addEventListener('webglcontextlost', () => first.pictureLost());
/**
 * The old start panel (index.html, `#startPanel`: the button that enters a headset, and its box). A walker cannot
 * enter a session before the world is ready (the lead's word SP-3 of Dec 14, 2026, point 1): the panel takes no
 * press and no key until then. Where the first view stands the panel lies under it, inert until the visitor has
 * begun (./capture/first-view.ts, UNDER_FIRST_VIEW), which is after the world is ready; elsewhere it is made
 * inert here, and let go when the world is ready (start(), below). A world that fails leaves it inert.
 */
const startPanel = document.getElementById('startPanel');
if (!first) startPanel?.setAttribute('inert', '');
/** Where the page stands, by its own reading (./capture/host.ts): the top page or inside a frame, and what its policy says of the feature a session needs. Null where no first view stands. */
const host = first ? readHost({ self: window.self, top: window.top, document: document as unknown as Parameters<typeof readHost>[0]['document'] }, strict(page.config).host.xrCheck) : null;
/** What the browser says of a headset session at this page, asked once (./capture/why-no-session.ts): none where no first view stands. */
const answer: Promise<SessionAnswer> = host ? sessionAnswer(host.xr.allowed, (navigator as unknown as { xr?: XrAsked }).xr, SESSION_MODE) : Promise.resolve('none');
/**
 * The same answer where it came after the bound (./capture/first-view.ts, answeredAfter): null where it came
 * within it, and where no first view stands. Asked for before the two below, so that its bound runs out first:
 * an answer that either of the two no longer hears is heard here. An answer may come between two of the three
 * bounds: a yes that comes after the bound of offered is told as a yes here alone, and the gate of start reads
 * that it came (yesCameLate, below). As long as the visitor has not pressed Begin it is still heard (below; the
 * lead's word SP-30 of Dec 14, 2026, point 5).
 */
const late: Promise<SessionAnswer | null> = first && host ? answeredAfter(answer, SESSION_ANSWER_MS, (run, ms) => setTimeout(run, ms)) : Promise.resolve(null);
/** Whether the browser offers this page a headset session, said within a bound (./capture/first-view.ts); false where no first view stands. */
const offered: Promise<boolean> = first
  ? answeredWithin(answer.then((said) => said === 'yes'), SESSION_ANSWER_MS, false, (run, ms) => setTimeout(run, ms))
  : Promise.resolve(false);
/**
 * Case (b) (./capture/why-no-session.ts), said within the same bound: 'forbidden' or 'refused' where the browser has a
 * headset interface that this page may not use, null in every other case and where the answer has not come. Then the
 * first view says so in one sentence, and where the page stands inside another page the link beside it is given the
 * page's own address, read at that moment (the lead's words SP-8, SP-28 and SP-29 of Dec 14, 2026).
 */
const notAllowed: Promise<'forbidden' | 'refused' | null> = answeredWithin(answer.then((said) => (notAllowedHere(said) ? said : null)), SESSION_ANSWER_MS, null, (run, ms) => setTimeout(run, ms));
/** Lays the sentence of case (b), and beside it the link with the page's own address of this moment: the one place that reads the address. */
function sayWhy(why: 'forbidden' | 'refused' | null): void {
  if (!first || !host) return;
  if (why) first.notAllowed(why, !host.topPage, () => location.href);
}
if (first && host) void notAllowed.then(sayWhy);
/** True once a yes came after the bound on a page that had said the phone's sentence: the world is loaded there after all (the gate of start, and startAgain, below). */
let heardYes = false;
/**
 * True once a yes came after the bound, whatever the first view then did with it. Read by the gate of start
 * alone: a yes that came after offered had said no, while start still waited on notAllowed, has shown the
 * session's parts and is heard no second time (the reader's row; the lead's word SP-37 of Dec 15, 2026).
 */
let yesCameLate = false;
if (first && host) void late.then((said) => {
  if (said === 'yes') {
    yesCameLate = true;
    if (!first.lateYes()) return;
    heardYes = true;
    startAgain();
  } else if (said !== null && notAllowedHere(said) && first.lateRefusal()) sayWhy(said);
});
if (first) void offered.then((yes) => first.sessionOffered(yes));
/** True once the world is ready: the loading line that goes after it leaves a walk to begin, the one that goes without it a failed start. */
let worldCame = false;
// Arm the next visible draw, not the ready promise or the press that requests a session.
let walkUncovered: (() => void) | undefined;

/**
 * The count of the world's model files beside the loading line (index.html, `#loadingFiles`; ./capture/loading.ts,
 * filesLine; the lead's word SP-6 of Dec 14, 2026, point 2). The walk's start hands the reader over when the
 * world's drawing stands (./capture/interface.ts, StartOptions.files); while the line stands a timer writes the
 * count into its own element, which is no live region: a screen reader is not told each change. With the line the
 * count goes too, but for one case: where a file did not load and the first view still covers the scene, it stays
 * and says how many, until the visitor's press takes the cover away.
 */
let readFiles: (() => FileCounts | null) | null = null;
let filesTimer: number | null = null;
let lineStands = true;
/** Writes the count as it is now, under the line where the line stands; answers how many files failed. */
function countFiles(dismissing = false): number {
  // Ignore late timer callbacks. A failed start has only its still and sentence, not a final file count.
  if (!lineStands || first?.state === 'failed' || (dismissing && first && !worldCame)) return 0;
  const counts = readFiles ? readFiles() : null;
  const count = document.getElementById(LOADING_FILES_ID);
  const line = document.getElementById(LOADING_ID);
  const words = loadingFilesLine(counts, {
    first: first?.stands === true,
    waiting: !dismissing && lineStands && line !== null && !line.hidden,
    worldCame,
  });
  if (count && words !== '') {
    if (line && !line.hidden) count.style.top = `${line.getBoundingClientRect().bottom}px`;
    if (count.textContent !== words) count.textContent = words;
    count.hidden = false;
  }
  return counts ? counts.failed : 0;
}
/** The count goes: its element is hidden and its timer stopped. */
function filesGo(): void {
  if (filesTimer !== null) window.clearInterval(filesTimer);
  filesTimer = null;
  const count = document.getElementById(LOADING_FILES_ID);
  if (count) count.hidden = true;
}

function fail(text: string): never {
  // A terminal fault owns even a sentence identical to the one we last displayed.
  visitorNotice = null;
  // Remove only our own refusal before giving up its notice. Ignore later session answers.
  if (first && first.stands) {
    if (refusedPress.stands) refusedPress.pressed();
    first.failed();
    // A fatal draw need not settle readiness. Dismiss the line and its timer now, under the cover.
    loaded();
    throw new Error(text);
  }
  refusedPress.taken();
  const notice = document.getElementById('notice');
  if (notice) {
    notice.hidden = false;
    notice.textContent = text;
  }
  throw new Error(text);
}

let visitorNotice: VisitorNotice | null = new VisitorNotice(
  () => first?.state === 'failed' ? null : document.getElementById('notice'),
  refusedPress,
  () => Boolean(first && first.stands),
);
function tell(text: string | null): void {
  visitorNotice?.tell(text);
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
 * The cover of the scene goes with it, never before and never after: while the line stands the window is the line on the page's ground (config/showcase.json, page.colours.ground).
 */
function loaded(): void {
  const line = document.getElementById(LOADING_ID);
  // The count of the files is written once more as the line goes, and its timer stops.
  const failedFiles = lineStands ? countFiles(true) : 0;
  if (line) line.hidden = true;
  lineStands = false;
  if (filesTimer !== null) window.clearInterval(filesTimer);
  filesTimer = null;
  // Where the first view stands the cover stays, and the walk holds its start under it, until the visitor's press.
  if (first && first.lineGone(worldCame)) {
    if (failedFiles === 0) filesGo();
    return;
  }
  filesGo();
  document.getElementById(STAGE_ID)?.classList.remove(COVERED);
  if (!first && worldCame) walkUncovered?.();
}
if (!loadingShown(location.search)) loaded();
// Where no first view stands and the line stays (mode=live), the walk starts by itself, and the line says so.
else if (!first) {
  const line = document.getElementById(LOADING_ID);
  if (line) line.textContent = `${LOADING_WORDS} ${STARTS_BY_ITSELF_WORDS}`;
}

/** The drawing side of the page's one canvas, where it has one: the engine made it, and asking again hands the same one. */
function drawingSide(): WebGL2RenderingContext | null {
  const canvas = document.getElementById('view') as HTMLCanvasElement | null;
  return canvas ? canvas.getContext('webgl2') : null;
}

async function start(): Promise<void> {
  // A phone or a tablet (a screen that is touched and has no mouse, in a browser that offers no headset session):
  // the world is not loaded there. The first view says its one sentence, and the start ends with the same words.
  if (first && touchAlone((query) => window.matchMedia(query).matches) && !(await offered) && !heardYes) {
    // Case (b) on such a screen: the page may be a headset's that was given no leave. The sentence of case (b)
    // stands (above), the phone's is not said, and the start ends with the words of case (b).
    const why = host ? await notAllowed : null;
    if (host && why) {
      first.notWalkedHere();
      throw new Error(notAllowedWords(why, !host.topPage));
    }
    // A yes that came between the bound of offered and the bound of notAllowed: the browser offers a session
    // after all, and the first view has shown the session's parts. The phone's sentence is not laid over
    // them: the start leaves the gate, and the world is loaded as on any page that is offered a session.
    if (!yesCameLate) {
      first.elsewhere();
      throw new Error(WALKED_ELSEWHERE_WORDS);
    }
  }
  const config = strict(page.config);
  for (const w of page.warnings) console.warn(`config: ${w.code}: ${w.message}`);
  first?.showControls();
  const { startShowcase } = await import('./capture/interface.ts');
  await startShowcase({
    config,
    page,
    build,
    fail,
    tell,
    pictureRestored: () => visitorNotice?.restored(),
    happened: cueSounds(),
    flash,
    // A press of the old panel's button, and its refusal by the browser (./capture/refused-press.ts): null is the press.
    refused: (fault) => (fault === null ? refusedPress.pressed() : refusedPress.refused(fault)),
    ...(first ? { firstPicture: first } : {}),
    // The count beside the loading line: read by a timer while the line stands (countFiles, above).
    files: (read) => {
      readFiles = read;
      // Where the line never stood (no person's page) it went at the start, above, and no timer is set.
      if (lineStands) filesTimer = window.setInterval(countFiles, FILES_EVERY_MS);
    },
    // The walk holds its start while the cover of the loading line stands (./capture/loading.ts, StartHold).
    covered: () => document.getElementById(STAGE_ID)?.classList.contains(COVERED) === true,
    walkStart: () => ({ ready: worldCame, first: first?.state ?? null }),
    onWalkUncovered: (arm) => { walkUncovered = arm; },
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
  // The world ready is told apart from the world failed before the line goes (loaded(), above).
  if (ready) ready.then(() => { worldCame = true; if (!first) startPanel?.removeAttribute('inert'); }, () => undefined);
  // At a person's page the line stays until the first frame after the world is ready for which the drawing side
  // has caught up (./capture/loading.ts): ready is told, and the drawing may be long behind it. A world that
  // fails takes the line away at once. Elsewhere the line went at the start already.
  if (ready && loadingShown(location.search)) firstFrameAfter(ready, (then) => { requestAnimationFrame(() => then()); }, () => drawnThroughMark(drawingSide())).then(loaded, loaded);
  else if (ready) ready.then(loaded, loaded);
  else loaded();
}

/** The start has failed, and the line is gone (loaded(), by the two that call this): what the page says and holds then. */
function ended(e: unknown): void {
  // A helper command waits on window.showcase.ready: a failed start must reject it, never hang it.
  const w = window as unknown as { showcase?: { ready: Promise<unknown> } };
  if (!w.showcase || !w.showcase.ready) {
    const ready = Promise.reject(e instanceof Error ? e : new Error(String(e)));
    ready.catch(() => undefined);
    w.showcase = { ready };
  }
  // Where the first view still stands it has said its one sentence (loaded(), above): the notice stays for the review menu.
  const notice = first && first.stands ? null : document.getElementById('notice');
  if (notice && notice.hidden) {
    visitorNotice = null;
    notice.hidden = false;
    notice.textContent = `${CANNOT_START_WORDS} ${e instanceof Error ? e.message : String(e)}`;
  }
  console.error(e);
}
/**
 * The start once more, after a yes that came late on a page that had said the phone's sentence (above): the first
 * start ended there with the world not loaded. What that end laid is taken back, the rejected promise of the page
 * and the hidden loading line, and the world is loaded as on any page that is offered a session.
 */
function startAgain(): void {
  delete (window as unknown as { showcase?: unknown }).showcase;
  const line = document.getElementById(LOADING_ID);
  if (line) line.hidden = false;
  lineStands = true;
  start().catch((e: unknown) => {
    loaded();
    ended(e);
  });
}
start().catch((e: unknown) => {
  loaded();
  ended(e);
});
