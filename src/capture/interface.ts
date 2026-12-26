// The frame interface (kit/05-ARCHITECTURE.md, The frame interface; Modes): one object on window,
// `window.showcase`. Every helper command and the final render draw through it, in `capture`.
//
// Two scenes can stand behind it, and the address says which (`scene`):
//   world      the world, grey: the one state, made and stepped through the seam of ./world.ts, drawn from
//              the lists of the folders by the drawer of stand-ins. It is what live and autopilot draw once a
//              folder hands over a thing to draw.
//   testscene  the heavy test scene of Phase 0. It is what capture and probe draw unless the address asks
//              for the world, so that `npm run still`, `budget` and `determinism` measure what they measured,
//              until the world has a heavy view of its own.
// What is not built says so in what a call returns (`placeholder`, `standIn`, `notBuilt`); no call returns
// a number, camera, shot or event that was not computed.
import { PICTURE_LOST_WORDS } from '../copy.ts';
import { FixedClock } from '../core/clock.ts';
import { finalSize, type PageConfig, type PageData } from '../core/page-config.ts';
import { FrameRenderer, viewHeightDegrees, type DrawableScene } from '../core/renderer.ts';
import { STANDIN_VIEWS, StandInWorld, type SessionCover } from '../core/standins.ts';
import type { LookWithout } from '../core/look-hook.ts';
import { ModelsDrawer } from '../core/models.ts';
import { distanceToBox, eyesLookingAt, lightWalkerOf, lookCamera, type ViewCamera } from '../core/view-camera.ts';
import { isTierName, samplesOf, shutterSeconds, type TierName } from '../core/sampler.ts';
import { HintWatch } from '../core/hint-line.ts';
import { hintWordsOf, sessionWordsHeightM, tableAtOf } from '../core/hint-session.ts';
import { againDarkStrength, EndingLine, endingWordsOf, poseOnRig, SESSION_PASS_DARK, sessionSaysOf, standingOf, ticksOfSeconds, type SessionSaysKind } from '../core/ending-session.ts';
import { sessionStrength } from '../core/session-flash.ts';
import { sessionFrameTimes, type SessionDrawn } from '../core/session-measure.ts';
import { boxNameAt, HEADSET_SET, SessionSpare, spareValuesOf, type SessionSpared, type SpareSet } from '../core/session-spare.ts';
import { AGAIN_DARK_COLOUR, clearSessionEnding, Ending, FirstWalkEnding, SessionEnding, sessionRestingWords } from './ending.ts';
import { ReachCue, restPressed, TurnLine, walkFrameSeconds } from './session-controls.ts';
import { MAIN_HAND_SIDE, type Side } from './hand-side.ts';
import { Flash, SESSION_FLASH_COLOUR } from './flash.ts';
import { Pause, PAUSE_KEY, PAUSE_LINE } from './pause.ts';
import { guideKeyList, listInPanel, writeDesktopHint } from './key-list.ts';
import { nearest, presetList, START_PRESET, type Preset } from './presets.ts';
import { FrameLists, listOfDraw, sha256Hex } from './record-list.ts';
import { wordsNumbers } from '../core/words.ts';
import { StartHold, WalkModelReads, firstModelBytes, keepLoadingFrame, loadingProgress, type FileCounts } from './loading.ts';
import { afterRest, followDisplay, stopwatch, visibleWalkTime } from './realtime.ts';
import { graphicsFrame, shownFrameText, shownFrameTimer } from './frame-times.ts';
import { hostLines, readHost } from './host.ts';
import { fittedSize, windowBuffer } from './window.ts';
import { attachDesktop, DesktopDevice, keyLines, keyTurnPerTick } from './desktop.ts';
import { desktopKeyAllowed } from './desktop.ts';
import { enterSession, HeadsetDevice, sessionOffered, sidesFor, TURN_WORD, TURNS, type SessionManagerLike } from './headset.ts';
import { catchUpOf } from './catch-up.ts';
import { EYE_MARK, eyeDrawn } from './eye-drawn.ts';
import type { TickInputs } from '../walk/contract.ts';
import { headingOf, yawOf } from '../walk/geometry.ts';
import type { Standing, Vec3 } from '../core/draw.ts';
import { endOfTake, handedText, hasEnded, isPacked, isSiteTake, TAKE_WORD, textOfTake, type Handed } from './handed.ts';
import { checkWritten, DrawingRefused, sceneByDefault, WorldRun, type PictureLeave, type WorldSeam, type WrittenInput } from './world.ts';
import { visitorTicks } from './wild-cues.ts';
import type { FirstViewState } from './first-view.ts';
import keptAhead from './things-ahead.json';

/** The devices the address can ask for (`device`). */
const DEVICES: readonly string[] = ['desktop', 'headset'];
const HELD_UP = "The still is of a view beside no picture that names its folder's own unit: what that folder hands in is drawn held up into the walker's own view, as its drawing gives it (`heldUp`), in place of how the state has it; the state is not moved (the row's own words of its camera; the lead's note n2145, point 6: what falls outside the frame is not seen).";
const HANDS_OUT = "The still sits beside a picture and is made as the picture was made: the walker's hands, the tools and the messages are not drawn in it, and the walker's own light is (kit/04-LOOK.md, 4. The lens and camera; kit/02-SUBJECT.md, the test views).";
const HEADSET_WAY = "The page's own renderer enters a session through WebXR itself: the session is asked of navigator.xr, from a press of the button or by enterHeadset(), and given to the renderer's own xr manager, on the page's one context. Each eye is drawn from the device's own head pose on the rig of the state. Where a look draws the sample of the flat view, it draws each eye of a session too: the look's own sample for the eye and the frame's last pass after it, with the look's grade, in buffers of the eye's own size. What an eye does not get there that the flat view gets: more than one sample a pixel, the shutter and the lens of a sample, what the flat view gathers over frames, and the vignette. Where no look draws, the grey world is drawn straight into the session's layer with no full-screen pass: no grade and no pass of a look run there. The set-back's sign is laid over the eyes after them, by the drawer: a cover in the page's own dark at the flat page's own strength, a dip to the dark and never the flat page's white. Walking and turning take a controller's sticks; bare hands reach and grab. The SDK (@iwsdk/core) is installed and is not in the page: the page imports nothing of @iwsdk/core. The emulator of the tests (iwer) is a dev dependency of its own, not the SDK's. The hands, and what they hold, are drawn where the device has them at every drawn frame of a session; the walk's state reads the device at a tick alone. Not built: a switch for a left-handed walker; for an eye of a session, more than one sample a pixel and what the flat view gathers over frames.";

export type Mode = 'live' | 'autopilot' | 'capture' | 'probe';
export const MODES: readonly Mode[] = ['live', 'autopilot', 'capture', 'probe'];

type RunKind = 'page' | 'take' | 'still';

/** A take can have no inputs and its record can outlast the run. */
export function desktopInputAllowed(mode: Mode, kind: RunKind, inSession: boolean, inputCount: number): boolean {
  return mode === 'live' && kind === 'page' && !inSession && inputCount === 0;
}

/** The panel and the API share one request, made inside the gesture. Each visit owns its own end callback. */
export function headsetDoor(
  enterSession: (frame: (elapsed: number) => void, ended: () => void, side: Side) => Promise<{ leave(): Promise<void> }>,
  sessionFrame: (elapsed: number) => void, mainSideAsked: () => Side, changed: (active: boolean) => void,
) {
  const entered = () => ({ inSession: true, way: HEADSET_WAY });
  let pending: Promise<ReturnType<typeof entered>> | null = null;
  let current: (() => Promise<{ inSession: boolean }>) | null = null;

  const start = async (pressed?: () => void) => {
    pressed?.();
    let session: { leave(): Promise<void> } | null = null;
    let ended = false;
    const sessionLeft = () => {
      ended = true;
      if (current !== leave) return;
      current = null;
      changed(false);
    };
    const refreshKeyList = () => {
      // A successful leave can settle before its end event, or much later.
      if (!session) return sessionLeft();
      if (ended) throw new Error('The session ended before entry.');
      current = leave;
      changed(true);
    };
    const leave = async () => {
      if (session) await session.leave();
      session = null;
      refreshKeyList();
      return { inSession: false };
    };
    session = await enterSession(sessionFrame, () => { session = null; sessionLeft(); }, mainSideAsked());
    refreshKeyList();
    return entered();
  };

  const enter = (pressed?: () => void) => {
    if (pending) return pending;
    if (current) return Promise.resolve(entered());
    // Publish the promise before calling out, even if a listener re-enters synchronously.
    let begin!: () => void;
    pending = new Promise<ReturnType<typeof entered>>((resolve) => {
      begin = () => resolve(start(pressed));
    }).finally(() => { pending = null; });
    begin();
    return pending;
  };
  return {
    enter,
    press(pressed: () => void, refused: (fault: unknown) => void) {
      if (!pending && !current) void enter(pressed).catch(refused);
    },
    async leave() {
      if (!current) return { inSession: false };
      const result = await current();
      return current !== null ? { inSession: true } : result;
    },
  };
}

/** Only a running tick takes a pose. Frames and queued presses cannot change the grip we return with. */
export class LiveHands {
  private last: TickInputs | null = null;
  private seeded = false;

  constructor(private readonly desktop: DesktopDevice | null) {}

  take(inSession: boolean, written: boolean, sample: () => TickInputs, mapDesktop?: (input: TickInputs) => TickInputs): TickInputs | null {
    if (inSession) this.last = sample();
    else if (this.desktop?.touched) {
      this.last = this.desktop.take();
      if (!written && mapDesktop) return mapDesktop(this.last);
    } else if (written) return null;
    return this.last;
  }

  left(): void {
    this.desktop?.returnFromSession(this.last?.grip);
    if (!this.last) return;
    this.seeded = true;
    this.last = { ...this.last, move: { forward: 0, right: 0, run: false }, turnDeg: 0 };
  }

  again(): void {
    if (this.seeded) this.desktop?.restart();
    this.seeded = false;
    this.last = null;
  }
}

/** Only the flat page's accepted end key starts fresh desktop input, not every new run. */
export class VisitorEnding extends Ending {
  constructor(private readonly activeDesktop: () => DesktopDevice | null) {
    super();
  }

  override again(code: string, ended: boolean): boolean {
    if (!super.again(code, ended)) return false;
    this.activeDesktop()?.restart();
    return true;
  }
}

/** The diagnostic views. The names are fixed by the architecture. */
export const DIAGNOSTICS = ['standins', 'ids', 'albedo', 'normals', 'depth', 'texels', 'light', 'fires', 'water', 'colliders', 'path', 'messages'] as const;

/** A scene that stands in for the world until the world is built. */
export interface StandInScene extends DrawableScene {
  readonly seed: number;
  describe(): Record<string, unknown>;
  piecesDocument(): Record<string, unknown>;
}

export interface BuildFacts {
  commit: string | null;
  dirty: boolean | null;
  configSha256?: string;
  versions: Record<string, string>;
  /** Packages that are installed and have no code in the page, with their versions. */
  installedNotInPage?: Record<string, string>;
}

export interface StartOptions {
  /** The page's cut of the config, read strictly (src/core/page-config.ts). */
  config: PageConfig;
  /** What the whole config's check found at build time. */
  page: PageData;
  build: BuildFacts;
  fail(text: string): never;
  /** Words for the visitor that name no fault, shown on the page until `null` takes them away. Where the page gives none, they go to the console. */
  tell?(text: string | null): void;
  /** A graphics return, not a request to dismiss the visitor's current prompt. */
  pictureRestored?(): void;
  /** What happened in a tick of the visitor's walk or of a take that is played (the run's events of that tick), for the page's sound (./cue-sound.ts). Called only where something happened. */
  happened?(events: readonly unknown[]): void;
  /** The set-back's flash: how strongly the page covers the whole picture, from 0 (not at all) to 1. Where the page gives none, nothing flashes. */
  flash?(strength: number): void;
  /**
   * The walker's press of the page's button that enters a headset, and what came of it where the browser gave no
   * session: called with null at the press, and with the fault where the session was refused, so that the page
   * can say so in its notice and take the words away at the next press (./refused-press.ts; the lead's word SP-3
   * of Dec 14, 2026, point 3). Where the page gives none, a refusal goes to the console alone, as it did.
   */
  refused?(fault: unknown): void;
  /**
   * The count of the world's model files, for the page's loading line (./loading.ts, filesLine; the lead's word
   * SP-6 of Dec 14, 2026, point 2): called once, when the world's drawing stands, with a reader that counts the
   * files of the shown list as they are at that moment. It is never called where the page draws no world.
   */
  files?(read: () => FileCounts | null): void;
  /**
   * Whether the page still covers the scene (../main.ts: the loading line stands, and the cover with it). While it
   * answers true the visitor's walk holds its start (./loading.ts, StartHold): no tick runs and the device hears no
   * mouse. Where the page gives none, the walk begins with the display's first frame, as it did.
   */
  covered?(): boolean;
  /** Only the visitor's first view. Review and other callers keep the normal notice. */
  firstPicture?: {
    readonly stands: boolean;
    readonly waitingForPicture: boolean;
    pictureLost(): void;
    pictureDrawn(): void;
  };
  /** Null first view means the page starts itself. A missing reader gives no permission to read ahead. */
  walkStart?(): { ready: boolean; first: FirstViewState | null };
  onWalkUncovered?(arm: () => void): void;
  /** The stand-in scene and the diagnostic views it can draw. The interface never imports it itself. */
  loadStandIn(seed: number): Promise<{ scene: StandInScene; diagnostics: readonly string[] }>;
  /** The seam to the one state (./world.ts), or null where the page has none to hand over yet. */
  loadWorld?(): Promise<WorldSeam | null>;
}

/** Take the kept rows in walk order, leaving the order within each unit and all file choices intact. */
export function aheadFor(mode: Mode, drawsWorld: boolean, page: Pick<StartOptions, 'walkStart' | 'covered'>) {
  if (mode !== 'live' || !drawsWorld) return [];
  const start = page.walkStart?.();
  if (!start?.ready || (start.first !== null && start.first !== 'begun') || page.covered?.()) return [];
  return ['boardwalk', 'causeway', 'gate', 'heart', 'escape'].flatMap(unit =>
    keptAhead.things.filter(row => row.unit === unit));
}

/** The first normal picture after uncover can be on either display, even before a tick has run. */
export function walkDrawGate(
  mode: Mode, drawsWorld: boolean, partAsked: string | null,
  o: Pick<StartOptions, 'walkStart' | 'covered' | 'onWalkUncovered'>,
  status: () => { diagnostic: string | null; lost: boolean; stopped: boolean; viewerReady?: boolean },
  send: (rows: ReturnType<typeof aheadFor>) => void,
): () => void {
  let phase: 'waiting' | 'armed' | 'started' = 'waiting';
  if (mode === 'live' && drawsWorld && partAsked === null) {
    o.onWalkUncovered?.(() => { if (phase === 'waiting') phase = 'armed'; });
  }
  return () => {
    if (phase !== 'armed') return;
    const { diagnostic, lost, stopped, viewerReady } = status();
    if (diagnostic !== null || lost || stopped || viewerReady === false) return;
    const rows = aheadFor(mode, drawsWorld, o);
    if (!rows.length) return;
    phase = 'started';
    send(rows);
  };
}

/** The scenes the address can ask for. */
export const SCENES = ['world', 'testscene'] as const;

export interface Take {
  preset?: string;
  seed?: number;
  /** The inputs, each at its tick number. */
  inputs?: { tick: number; [k: string]: unknown }[];
  /** How many frames the take holds, when its maker knows. */
  frames?: number;
}

/**
 * The word of the address that names the part a look is of: `npm run look -- --part <id>` gives it, with the id of
 * the part's row in parts/PARTS.json, which is the `part` of the things a folder hands the drawer (src/core/draw.ts).
 */
export const PART_WORD = 'part';
/** The word in the address that marks a look, as `npm run look` gives it beside the part: `look=1`. With it, the still of a view is the look of the part. */
export const LOOK_WORD = 'look';
export const LOOK_MARK = '1';

/**
 * The word of the address that leaves the floating words out of the picture: `words=off`, in capture mode only.
 * The state and the list are untouched (`info().scene.words` still counts the lines); nothing of them is drawn,
 * so that the same tick drawn on a page with the words and on a page without them differs by the letters alone.
 */
export const WORDS_WORD = 'words';
export const WORDS_OFF = 'off';

const NOT_BUILT: Record<string, string> = {
  world: 'The world (src/world/, src/scenes/) is not built: Phase 0 builds the engine base only. The heavy test scene stands in for it, flagged.',
  walker: 'The walker and the state of the walk (src/walk/) are not built: state() holds the clock, the seed and the preset only.',
  performer: 'The performer\'s part on the page is not built: src/perform/ makes his takes (npm run perform) and the page plays one only in the world, where it is handed in. Here autopilot plays the stand-in scene\'s own move, and inputs() steps the clock and handles no input.',
  film: 'The film (src/film/) is not built: film() and filmState() are placeholders with no frame count, shot or camera.',
  sound: 'No sound event exists: events() is empty and says so.',
  headset: 'No session in a headset is entered while the heavy test scene stands in: it is drawn to the page only. Where the world is drawn, the page\'s own renderer enters a session through WebXR itself. The SDK (@iwsdk/core) is installed and is not in the page.',
  controls: 'Mouse and keys do not move a walker yet: there is none.',
};

function toBase64(bytes: Uint8Array): string {
  let out = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk) as unknown as number[]);
  return btoa(out);
}

export async function startShowcase(o: StartOptions): Promise<void> {
  const config = o.config;
  const params = new URLSearchParams(location.search);
  const note = (text: string) => console.warn(`showcase: ${text}`);

  // The address: mode, and the review menu (tier, seed, preset, view, stats). A bad value is repaired, with a note.
  const modeAsked = nearest(params.get('mode'), MODES, 'live');
  if (modeAsked.repaired) note(`mode "${params.get('mode')}" is not a mode; using "${modeAsked.value}".`);
  const mode = modeAsked.value as Mode;
  const tierAsked = nearest(params.get('tier'), ['rough', 'preview', 'film'], 'rough');
  if (tierAsked.repaired) note(`tier "${params.get('tier')}" is not a tier; using "${tierAsked.value}".`);
  let tier = tierAsked.value as TierName;
  let seed = config.seed;
  if (params.has('seed')) {
    const n = Number(params.get('seed'));
    if (Number.isInteger(n) && n >= 0 && n <= 0xffffffff) seed = n;
    else note(`seed "${params.get('seed')}" is not a whole number from 0 to 4294967295; using the config's seed ${config.seed}.`);
  }
  const stats = mode !== 'capture' && params.has('stats') && params.get('stats') !== '0';
  // The floating words are drawn unless a capture is asked for the picture without them.
  const wordsAsked = params.get(WORDS_WORD);
  const wordsOff = mode === 'capture' && wordsAsked === WORDS_OFF;
  if (wordsAsked !== null && !wordsOff) {
    note(mode === 'capture'
      ? `${WORDS_WORD} "${wordsAsked}" is not known (${WORDS_OFF}); the floating words are drawn.`
      : `${WORDS_WORD}=${WORDS_OFF} holds in capture mode only; the floating words are drawn.`);
  }

  const canvas = document.getElementById('view') as HTMLCanvasElement | null;
  if (!canvas) o.fail('The page has no canvas with the id "view".');
  let renderer: FrameRenderer;
  try {
    renderer = new FrameRenderer(canvas!);
  } catch (e) {
    o.fail(`Swamp Temple Expedition cannot be drawn here. ${(e as Error).message}`);
  }

  // Which scene stands behind the interface. The world is drawn in live and autopilot once a folder hands over
  // a thing to draw; capture and probe keep the heavy test scene unless the address asks for the world.
  const visitorMode = mode === 'live' || mode === 'autopilot';
  const seam: WorldSeam | null = o.loadWorld ? await o.loadWorld() : null;
  // The presets: the config's units, the set-back points by the names the state's own code gives them, and the
  // states that a preset of their own name starts the world in, by those names.
  const lookSample = Object.entries(config.units).find(([, u]) => u.lookSample)?.[0] ?? null;
  const presets: Preset[] = presetList(Object.keys(config.units), lookSample, seam ? [...seam.setBacks, ...(seam.enters ?? [])] : []);
  const presetAsked = nearest(params.get('preset'), presets.map((p) => p.name), START_PRESET);
  if (presetAsked.repaired) note(`preset "${params.get('preset')}" is not a preset; using "${presetAsked.value}".`);
  let preset = presetAsked.value;
  const sceneAsked = params.get('scene');
  // The part a look is of. A part is a thing of the world, so a page that is given one draws the world for it,
  // in capture too, where it has a world with things to draw; the address may still ask for the test scene.
  const partAsked = params.get(PART_WORD) || null;
  // The mark of a look: with it and a part, the still of a view is drawn of that part (../core/view-camera.ts, lookCamera).
  const lookAsked = partAsked !== null && params.get(LOOK_WORD) === LOOK_MARK;
  let drawsWorld = sceneByDefault(mode, seam) === 'world' || (partAsked !== null && sceneByDefault('live', seam) === 'world');
  if (sceneAsked === 'world') {
    drawsWorld = seam !== null;
    if (!seam) note('scene "world" was asked for, and this page has no state of the world to draw yet; showing the heavy test scene.');
  } else if (sceneAsked === 'testscene') drawsWorld = false;
  else if (sceneAsked !== null && sceneAsked !== '') note(`scene "${sceneAsked}" is not a scene (${SCENES.join(', ')}); using "${drawsWorld ? 'world' : 'testscene'}".`);

  /**
   * What a frame of a headset's session spares (../core/session-spare.ts; the lead's rulings SS-26, SS-27 and SS-28
   * of Dec 15, 2026): the config's four keys as they are in force on this page. Nothing but a frame of a session reads it.
   */
  const spare = new SessionSpare(spareValuesOf(config.engine));
  /** Whether a session stands: given below, where the session is held. */
  let sessionStands: () => boolean = () => false;
  let walkModels: WalkModelReads | null = null;
  const grey = drawsWorld
    ? new StandInWorld({
        fovWidthDegrees: config.formats.captureFovDegrees,
        nearM: config.engine.cameraNearM,
        farM: config.engine.cameraFarM,
        greyMiddle01: config.engine.standInGreyMiddle01,
        greyUp01: config.engine.standInGreyUp01,
        greyRight01: config.engine.standInGreyRight01,
        greyBack01: config.engine.standInGreyBack01,
        greyWater01: config.engine.standInGreyWater01,
        rigGreyShare01: config.engine.standInRigGreyShare01,
        roundSides: config.engine.standInRoundSidesCount,
        ...(wordsOff ? {} : { words: wordsNumbers(config.engine, config.clock.tickHz) }),
        // The ticks of a second: where the particles of a source are at a tick is reckoned by it (../core/particles.ts).
        tickHz: config.clock.tickHz,
      // The drawer's last argument: it asks the page's tier by its name each time it lays the list, and draws a thing from the file it names for that tier.
      }, new ModelsDrawer(new URL('.', window.location.href).href, async (address) => {
        // A file of the site itself. A failed spare read does not use up the visible list's one chance.
        if (mode === 'live' && o.firstPicture?.stands) {
          return firstModelBytes(address, fetch, (run, ms) => {
            const timer = window.setTimeout(run, ms);
            return () => window.clearTimeout(timer);
          });
        }
        if (walkModels && diagnostic === null && !handed.loaded) return walkModels.read(address, fetch);
        const answer = await fetch(address);
        if (!answer.ok) throw new Error(`the site answered ${answer.status}`);
        return answer.arrayBuffer();
      // The drawer's own last word: on a visitor's page the files are asked for a unit at a time, the nearest to the walker first (kit/02-SUBJECT.md, Progressive loading), by the box the layout gives the unit; a helper's page asks for all at once, as it waits for all.
      }, seam?.look?.dressModel ? (thing, object) => seam.look!.dressModel!(thing, object) : null, () => tier, visitorMode ? (unit, from) => {
        const boxes = seam?.viewCameras?.unitBoxes;
        return boxes !== undefined && Object.hasOwn(boxes, unit) ? distanceToBox(from, boxes[unit]) : null;
      // While a session runs and the key asks it, a thing that names a lighter file for a session is drawn from it (engine.headsetLighterModels).
      } : null, () => (sessionStands() && spare.values.lighterModels ? HEADSET_SET : null)), seam?.look ?? null)
    : null;
  // The page's loading line counts the world's files by this reader (StartOptions, files).
  if (grey) o.files?.(() => grey.modelFiles());
  /** The run of the world: the state at a tick. It keeps the state once a second of ticks, so that a tick out of order is near. */
  let run: WorldRun<unknown, unknown> | null = null;
  /**
   * The page's one copy of the stand-in parts of its list as it opened, with its sum: taken at the first show and
   * made once (./record-list.ts, FrameLists). A frame of a take tells its own stand-in parts against it.
   */
  const frameLists = new FrameLists(sha256Hex);
  /** What a device does when the walk is made anew: a headset's lift is one walk's (./headset.ts, again). Nothing until a device says so. */
  let walkMadeAnew: () => void = () => undefined;
  let runKind: RunKind = 'page';
  const startRun = (withSeed: number, withPreset: string, kind: RunKind): void => {
    run = new WorldRun(seam!, withSeed, withPreset, config.clock.tickHz);
    grey!.seed = withSeed;
    walkMadeAnew();
    runKind = kind;
    if (kind === 'page') take = null;
    // A walk made anew, a start-again among them: a session that keeps the sun's shadow map draws it anew in its next frame.
    spare.again();
  };
  /**
   * The camera of the judged view a still is being drawn of, while it is drawn; null at every other time: a
   * frame, a still of a view with no camera of its own and the walk in a window are seen from the walker's eyes.
   */
  let viewCamera: ViewCamera | null = null;
  /**
   * True while a still that sits beside a picture is drawn (kit/04-LOOK.md, 4. The lens and camera: "the walker's
   * hands and tools out of frame, the walker's own light in it"): the list is made without what the hands' folder
   * hands in, its messages among it. False at every other time: a still with no picture beside it, a frame of a
   * take and the walker's own eyes hold them as the walker holds them.
   */
  let handsOut = false;
  /**
   * While such a still is drawn: where a walker stands whose light it is lit by, at the camera's place in plan and
   * facing the way the camera looks ("The carried light is placed for each still at that still's own camera:
   * where it rides on a walker standing at the camera's place in plan"). Null at every other time: the light is
   * where the state has it.
   */
  let standing: (Standing & { eyesY?: number }) | null = null;
  /**
   * While a still beside no picture is drawn whose view names a place (`views.<view>.place`; the lead's notes
   * n2145, point 6, and n2160, point 1b): where the walker stands whose eyes, hands, tools and light the still
   * shows, in place of the state's own. Null at every other time. `placeLook` is the point he looks at, where the
   * place names one; null where he looks straight ahead.
   */
  let stood: Standing | null = null;
  let placeLook: Vec3 | null = null;
  /**
   * While a still beside no picture is drawn whose view names a unit (`views.<view>.unit`): that unit. The folder
   * of the unit hands in its part held up into the walker's own view, where its drawing knows how (`heldUp`,
   * src/core/draw.ts; the hands' own view shows the hands). Null at every other time.
   */
  let shows: string | null = null;
  const carriedLightOf = (at: readonly number[] | null | undefined, by?: 'state' | 'eyes' | 'stands', held = false): Record<string, unknown> =>
    at === undefined
      ? {}
      : {
          carriedLight: {
            at,
            from: standing
              ? by === 'state'
                ? "the hands' part of the state: the lantern is not on the walker, and the light is at the lantern where it hangs or lies"
                : by === 'stands'
                  ? "a walker standing on the floor at the camera's place in plan, facing as the camera looks: the place the walker's still of the pair has it"
                  : "a walker whose eyes are at the camera, facing as the camera looks"
              : stood
                ? "the hands' part of a walker standing at the view's place: the lantern that is seen"
                : held
                  ? "the hands' part of the state, held up into the walker's own view: the lantern that is seen"
                  : "the hands' part of the state",
            ...(standing ? { standing, by: by ?? null } : {}),
          },
        };
  const leaves = (): { hands?: boolean; standing?: Standing & { eyesY?: number }; stood?: Standing; shows?: string } | undefined => (handsOut ? { hands: true, ...(standing ? { standing } : {}) } : stood || shows !== null ? { ...(stood ? { stood } : {}), ...(shows !== null ? { shows } : {}) } : undefined);
  /**
   * The look of the part the address named, for the still that is being drawn: where its camera stands. It starts
   * at the camera of the view, or at the walker's eyes where the view has none, and is turned and brought to the
   * part (../core/view-camera.ts, lookCamera). Where the list draws nothing of the part, or the part lies all
   * around the camera, the view is drawn as it is, and the record says which.
   */
  const lookOfPart = (camera: ViewCamera | null): { camera: ViewCamera | null; says: Record<string, unknown> } => {
    showWorld();
    const ball = grey!.ballOfPart(partAsked!);
    if (!ball) return { camera: null, says: { part: partAsked, drawn: false, why: 'The list the picture is drawn from draws nothing of this part at this tick: the view is drawn whole.' } };
    const aspect = renderer!.width / renderer!.height;
    const eyes = seam!.picture(run!.state, leaves()).eyes;
    const from = camera ? camera.p : (eyes.p as [number, number, number]);
    const vfovDeg = camera ? camera.vfovDeg : viewHeightDegrees(config.formats.captureFovDegrees, aspect);
    const at = lookCamera(from, vfovDeg, aspect, ball);
    const says = { part: partAsked, drawn: true, middle: ball.middle, radiusM: ball.radiusM, from: camera ? `the camera of ${camera.key}` : "the walker's eyes", ...at };
    if (!at.lookAt) return { camera: null, says: { ...says, why: "The camera stands inside the part's ball: the part lies around it, and the view is drawn whole." } };
    return { camera: { key: camera ? camera.key : 'eyes', area: camera ? camera.area : '', p: at.p, lookAt: at.lookAt, vfovDeg }, says };
  };
  /** The sentence of the next owed act while a session in a headset runs, as the tick left it; null on the flat page and where none is owed. */
  let sessionHint: string | null = null;
  /**
   * The height of that line over the rig's floor, in a session: the wearer's own head's, as the device had it at the
   * tick the line appeared or its sentence changed, held between the config's lowest and highest, less its drop
   * (../core/hint-session.ts, sessionWordsHeightM; the lead's ruling SS-3 of Dec 14, 2026, thing 5). It is read
   * once and does not follow the head. Null while no session's line shows: the line's height is then walk.eyeHeightM.
   */
  let sessionHintHeightM: number | null = null;
  /**
   * The line of the walk's end while a session in a headset runs (./ending.ts, SessionEnding; ../core/ending-session.ts):
   * its sentence and where it stands in the world, as the tick left them; null on the flat page and before the end.
   */
  let sessionEnding: { text: string; at: [number, number, number] } | null = null;
  /**
   * Where the line of the next owed act stands in the world while a session runs, as the tick left it (the lead's
   * ruling SS-12 of Dec 14, 2026, point 5): laid before the walker's HEAD, the way the head is turned, laid level,
   * as the end's line is laid (../core/ending-session.ts, EndingLine), and laid anew by the end's two keys. Null on
   * the flat page and where no such line shows: the line then stands before the rig, as it did.
   */
  let sessionHintAt: [number, number, number] | null = null;
  /**
   * The line of a session's button (./ending.ts; ./session-controls.ts): the rest's while the walk is held, or the
   * line that names the way of turning for a time after it was changed; its words and where it stands in the world.
   * Null on the flat page and where neither stands. It stands in the place of the line of a next owed act.
   */
  let sessionSays: { kind: SessionSaysKind; text: string; at: [number, number, number] } | null = null;
  /**
   * How far over the state's rig a session's eyes are stood (./headset.ts, raisedM): the lift of a wearer whose
   * head stands low, less what the button that lowers the head has it lower. Nothing on the flat page, under a
   * take that autopilot plays and where neither is. Answers nothing until the device and the session stand (below).
   */
  let raisedOfSession: () => number = () => 0;
  /**
   * The buttons of a session that are pressed once (./headset.ts, presses), read at each frame of the session
   * before its ticks are made, and the line they lay, set after them; and what is put away when the session is
   * left. They do nothing until the device and the session stand (below), and nothing outside a visitor's page.
   */
  let buttonsOfFrame: () => boolean = () => false;
  let saysOfFrame: () => void = () => undefined;
  let sessionLeft: () => void = () => undefined;
  /** Drop only the words and placement from the previous display, not the wait for the next act. */
  let clearVisitHint: () => void = () => undefined;
  /** How many ticks of the dark of a start-again made in a session are still to come (engine.headsetAgainDarkSeconds); none at every other time. */
  let againDarkLeft = 0;
  /**
   * Where the device has the hands at its newest frame, while a session in a headset runs and the device makes the
   * ticks: the picture then draws the hands, and what they hold, there (./world.ts, PictureLeave.tracked; the
   * hands' folder, src/hands/tracked.ts), at every drawn frame and not only at each tick. Undefined on the flat
   * page, under a take that autopilot plays, and in a still that leaves something out: those draw the state's own.
   * The state is never written by it: the walk reads the device at a tick alone (clock.onTick, below). It answers
   * nothing until the device and the session stand (below, where the headset is made).
   */
  let handsOfFrame: () => PictureLeave | undefined = () => undefined;
  /** Hands the drawer what stands in the world at the tick the run is at: from the walker's eyes, or from the camera of the judged view. */
  /** What the newest picture drew from the device's own frame: the slots drawn so, and the hands' poses it was handed, in the rig's frame. None on the flat page. */
  let handsShown: { slots: readonly string[]; device: PictureLeave['tracked'] | null } = { slots: [], device: null };
  /** Where the walker's eyes stand in the newest picture: the area a frame of a session is in is found by it (../core/session-spare.ts, boxNameAt). */
  let eyesShown: readonly number[] | null = null;
  const showWorld = (): void => {
    const ofFrame = handsOfFrame();
    const taken = seam!.picture(run!.state, ofFrame ?? leaves());
    handsShown = { slots: taken.tracked ?? [], device: taken.tracked ? ofFrame?.tracked ?? null : null };
    eyesShown = taken.eyes.p;
    // In a headset's session the line of the next owed act stands in the world, one more line of words (../core/hint-session.ts): no session, nothing added.
    // At the walk's end the session's line is the end's own, where the tick laid it: it stands in the place of the line of a next owed act.
    const ended = sessionEnding ? endingWordsOf(sessionEnding.text, tableAtOf(run!.state), sessionEnding.at, config.engine.wordsLetterHeightM) : null;
    const hinted = hintWordsOf(sessionHint, tableAtOf(run!.state), taken.rig ?? taken.eyes, { readDistanceM: config.messages.readDistanceM, eyeHeightM: sessionHintHeightM ?? config.walk.eyeHeightM, letterHeightM: config.engine.wordsLetterHeightM });
    // A button's line (the rest, the turn) stands in the place of the line of a next owed act; that line, where the tick laid it before the head, stands there and not before the rig.
    const says = sessionSays ? sessionSaysOf(sessionSays.kind, sessionSays.text, tableAtOf(run!.state), sessionSays.at, config.engine.wordsLetterHeightM) : null;
    const said = ended ?? says ?? (hinted && sessionHintAt ? { ...hinted, at: sessionHintAt } : hinted);
    // The rig a session stands its eyes on, higher by the wearer's lift and lower by the button that lowers the head: what he sees is what the walk reads.
    const raisedM = raisedOfSession();
    const stood = raisedM !== 0 && taken.rig ? { ...taken, rig: { ...taken.rig, p: [taken.rig.p[0], taken.rig.p[1] + raisedM, taken.rig.p[2]] as [number, number, number] } } : taken;
    const picture = said ? { ...stood, things: [...stood.things, said] } : stood;
    // From the camera of the judged view; or from the eyes of a walker at the view's place, turned to the point the place names; or from the walker's eyes.
    grey!.show(viewCamera ? { ...picture, eyes: eyesLookingAt(viewCamera.p, viewCamera.lookAt), viewHeightDegrees: viewCamera.vfovDeg } : placeLook ? { ...picture, eyes: eyesLookingAt(picture.eyes.p, placeLook) } : picture);
    frameLists.shown(grey!);
  };
  /**
   * A drawing that was refused, as state() names it beside the walk's state: the refusal's words, its tick, and
   * the name of the part the fault was found in (the first, with every one in `parts`; null where the refusal
   * names no part), with the slot of the folder that handed the list over.
   */
  type DrawingFault = { words: string; tick: number; part: string | null; parts: string[]; slot: string | null };
  const faultOf = (e: unknown, tick: number): DrawingFault =>
    e instanceof DrawingRefused
      ? { words: e.message, tick: e.tick, part: e.parts[0] ?? null, parts: [...e.parts], slot: e.slot }
      : { words: (e as Error).message, tick, part: null, parts: [], slot: null };
  const displayLife = new AbortController();
  /** The fault that stopped the page's own drawing (live, autopilot): it stands from then on. */
  let stoppedBy: DrawingFault | null = null;
  const askAheadAfterDraw = walkDrawGate(mode, drawsWorld, partAsked, o,
    () => ({
      diagnostic, lost: renderer!.lost, stopped: stoppedBy !== null,
      // The first usable frame can have zero elapsed time, just like a menu redraw.
      viewerReady: session === null || headset?.viewerReady === true,
    }),
    rows => grey!.askAhead(rows));
  /**
   * The fault of the drawing at the tick the run is at, or null where the list is whole. The state is the walk's
   * and is made whatever the folders draw of it; a list the contract refuses is no reason to hide the state, and
   * is never passed over: state() names it. Anything else that fails is thrown as before.
   */
  const faultNow = (): DrawingFault | null => {
    try {
      showWorld();
      return null;
    } catch (e) {
      if (e instanceof DrawingRefused) return faultOf(e, run!.tick);
      throw e;
    }
  };
  /**
   * Waits for the files of the built models that stand in the world at this tick: a frame or a still that is
   * asked for is drawn with every one of them, so that it is the same frame on every load.
   */
  const modelsSettled = async (): Promise<void> => {
    if (!drawsWorld) return;
    showWorld();
    await grey!.settled();
  };

  let standIn = drawsWorld ? { scene: grey as StandInScene, diagnostics: [...STANDIN_VIEWS, ...grey!.viewsOfLook()] as readonly string[] } : await o.loadStandIn(seed);
  let scene: StandInScene = standIn.scene;
  const clock = new FixedClock({ tickHz: config.clock.tickHz, physicsSubsteps: config.clock.physicsSubsteps, captureFps: config.clock.captureFps, maxCatchUpTicks: config.clock.maxCatchUpTicks });
  let format = { name: 'preview', width: config.formats.preview.width, height: config.formats.preview.height };
  renderer!.setSize(format.width, format.height);

  // How the canvas is shown. In the modes a visitor sees (live, autopilot) the drawing fills the window and
  // is drawn at the size it is shown. In capture and probe the picture keeps its fixed size and is fitted.
  const fillsWindow = visitorMode;
  // The two caps of the buffer in a window, from the config (formats.window).
  const windowCaps = { maxPixelRatio: config.formats.window.maxPixelRatio, maxPixels: config.formats.window.maxPixels };
  const stage = canvas!.parentElement ?? document.body;
  let buffersNew = true;
  /** capture and probe: centred by the page's style, fitted inside the window, never larger than its own pixels. */
  const fitToWindow = (): void => {
    const shown = fittedSize(renderer!.width, renderer!.height, stage.clientWidth, stage.clientHeight, window.devicePixelRatio);
    canvas!.style.width = `${shown.width}px`;
    canvas!.style.height = `${shown.height}px`;
  };
  /** live and autopilot: the buffer follows the window. True where the buffers were made anew. */
  const fillWindow = (): boolean => {
    const cssWidth = stage.clientWidth;
    const cssHeight = stage.clientHeight;
    canvas!.style.width = '100%';
    canvas!.style.height = '100%';
    // A window of no size (a hidden tab on some machines): the buffers stay as they are until it has one.
    if (!(cssWidth > 0) || !(cssHeight > 0)) return false;
    const buffer = windowBuffer(cssWidth, cssHeight, window.devicePixelRatio, { ...windowCaps, maxSide: renderer!.maxSide });
    if (buffer.width === renderer!.width && buffer.height === renderer!.height && format.name === 'window') return false;
    // setSize disposes the old targets before it makes the new ones; the scene's own follow at its next draw.
    renderer!.setSize(buffer.width, buffer.height);
    format = { name: 'window', width: buffer.width, height: buffer.height };
    buffersNew = true;
    return true;
  };
  if (fillsWindow) fillWindow();
  else fitToWindow();
  let diagnostic: string | null = null;
  /** The light group the view of the light shows alone (kit/04-LOOK.md, 9: one light group at a time), where one was asked for. */
  let lightGroup: string | null = null;
  let take: (Take & { id: string | null }) | null = null;
  let lastRgb: Uint8Array | null = null;
  let lastRecord: Record<string, unknown> | null = null;
  let inputsRun = 0;

  const builtDiagnostics = () => DIAGNOSTICS.filter((d) => standIn.diagnostics.includes(d));
  const setDiagnostic = (name: string | null, group: string | null = null): { diagnostic: string | null; standIn: boolean; lightGroup?: string | null } => {
    if (name === null || name === '' || name === 'none') {
      diagnostic = null;
      lightGroup = null;
      return { diagnostic, standIn: false };
    }
    if (!(DIAGNOSTICS as readonly string[]).includes(name)) throw new Error(`"${name}" is not a diagnostic view. The views are: ${DIAGNOSTICS.join(', ')}.`);
    if (!standIn.diagnostics.includes(name)) {
      throw new Error(
        drawsWorld
          ? `The diagnostic view "${name}" is not built yet: it shows a surface or a light of the world (kit/04-LOOK.md, 9), and the grey world has neither. Built on the grey world: ${builtDiagnostics().join(', ')}.`
          : `The diagnostic view "${name}" is not built yet: it shows a thing of the world (kit/04-LOOK.md, 9), and the world is not built. Built on the stand-in scene: ${builtDiagnostics().join(', ')}.`,
      );
    }
    diagnostic = name;
    // A group is the look's to know: it is handed on as it was given, and the look says where it is none of its own.
    lightGroup = group === null || group === '' ? null : String(group);
    return { diagnostic, standIn: scene.standIn, ...(lightGroup === null ? {} : { lightGroup }) };
  };
  if (params.has('view')) {
    try {
      setDiagnostic(params.get('view'));
    } catch (e) {
      note(`${(e as Error).message} Showing the clean picture.`);
    }
  }

  const tierSamples = () => config.tiers[tier].samples;
  const shutter = () => shutterSeconds(config.film.fps, config.film.shutterDegrees);

  /** Draws the scene at a time and keeps the pixels. The one way a picture is made, in every mode. */
  /** The built models the drawer left out of the picture as it stands, each with its file, its node where it names one, and why. */
  const modelsLeftOut = (): { file: string; node?: string; why: string }[] => {
    const models = (scene.describe().modelsDrawn ?? null) as { failed: { file: string; node?: string; why: string }[] } | null;
    return models ? models.failed : [];
  };
  /** What the look left out for itself for the picture as it stands, each with the look's words: a file it could not load (a sheet it binds to a model; file), or a built sheet of water it draws no surface for (part, the id of its part, and piece where the part is in several sheets). */
  const lookLeftOut = (): LookWithout[] => {
    const models = (scene.describe().modelsDrawn ?? null) as { lookWithout?: LookWithout[] } | null;
    return models?.lookWithout ? [...models.lookWithout] : [];
  };
  /**
   * `gathers` is true for the frames the page draws by itself, one after the other, in the flat view of a
   * visitor's page, and for no frame that is asked for through the interface: those frames gather over time what
   * a frame of the film tier gathers at once (the frame renderer's `gather`, over `tiers.film.samples` frames).
   */
  const drawAt = (seconds: number, what: Record<string, unknown>, gathers = false): Record<string, unknown> => {
    // The world is drawn from the state at the tick the run stands at, and from nothing else.
    if (drawsWorld) showWorld();
    renderer!.draw(scene, { time: seconds, samples: samplesOf(tierSamples()), shutter: shutter(), tier, diagnostic, lightGroup, gather: gathers ? { over: config.tiers.film.samples, least: config.tiers.preview.samples, mostMb: config.engine.windowKeptFramesMostMb } : null });
    lastRgb = mode === 'capture' ? renderer!.readRgb() : null;
    // Where no pixels are read back, the first frame in new buffers is checked all the same: a refused call is loud.
    // That holds after a graphics context was lost and given back too: the first frame in it and the first in
    // every new size after it are checked. What three.js made before the loss it deletes by the old context's
    // handles when it is dropped later (a stand-in whose model came in, a line of words that ended, buffers of
    // an old size); the graphics side refuses each such call, and the frame renderer lays that to no frame
    // (its `givenBack`), so the check speaks of the frame's own calls alone.
    if (mode !== 'capture' && buffersNew) renderer!.checkGraphics();
    buffersNew = false;
    lastRecord = {
      ...what,
      seconds,
      width: renderer!.width,
      height: renderer!.height,
      format: format.name,
      tier,
      samples: diagnostic ? 1 : tierSamples(),
      // Where the frame was laid into what the frames before it gathered: over how many frames the mean runs.
      ...(gathers && !diagnostic ? { gathersOver: config.tiers.film.samples } : {}),
      diagnostic,
      seed: scene.seed,
      preset,
      scene: scene.name,
      standIn: scene.standIn,
      drawCalls: renderer!.lastFrame.calls,
      triangles: renderer!.lastFrame.triangles,
      // The part the look is of, where the address named one: what the picture's list holds of it, and its own pixels in this picture.
      ...(partAsked === null ? {} : { part: partNow(true) }),
      // Each built model the list names that this picture of the world does not hold, with the reason: a file that
      // failed, a node, a skin or a bone its file lacks, a surface the look does not dress (ModelsDrawer.describe, `failed`).
      // In the record of a still and of a frame of a take: a page that follows a clock, and the probe, are not asked each frame.
      ...(drawsWorld && (what.kind === 'still' || what.kind === 'frame') ? { modelsLeftOut: modelsLeftOut(), lookLeftOut: lookLeftOut() } : {}),
      // The list this picture was drawn from, as the drawer holds it now, in the record of a still: its stand-in parts
      // and every part with its counts, with the word that says the list is this draw's (./record-list.ts, `listOf`).
      // A still of a view puts the page's own run back before it returns, so no later call can tell this list. The
      // record of a frame of a take says by the same word that its list is of the page as it opened, and carries none.
      ...listOfDraw(what.kind, drawsWorld ? grey : null),
    };
    return lastRecord;
  };

  const viewNames = () => [...config.views, 'testscene'];

  /**
   * What the picture holds of the part the page was given: whether the list it is drawn from has a thing of that
   * part at the tick it stands at, and then its unit and how many pieces it has there. Null where no part was given.
   * With `counted`, for the record of a picture that was just drawn: how many of its pixels are the part's own
   * (src/core/standins.ts, ownPixels), of how many; a part the list does not hold has none, and that is counted too.
   */
  const partNow = (counted = false): Record<string, unknown> | null => {
    if (partAsked === null) return null;
    if (!drawsWorld) return { id: partAsked, inList: false, why: 'The page draws the heavy test scene, which holds no part of the world.' };
    showWorld();
    const found = grey!.partsOfList().find((p) => p.part === partAsked);
    const pixels = counted
      ? { ownPixels: grey!.ownPixels(renderer!.renderer, partAsked, renderer!.width, renderer!.height), ofPixels: renderer!.width * renderer!.height }
      : {};
    // A part that is built is in the list as a stand-in is: `standIn` says whether a stand-in of it is drawn, a stand-in piece
    // or a built model that carries the stand-in flag (src/core/standins.ts, partsOfList), `models` how many built models the list names of it,
    // `sheets` how many built sheets of water (src/core/draw.ts, BuiltWater): each of the two is told where the list names one and left out where it names none.
    // `sources` how many sources of particles (src/core/draw.ts, Particles), told and left out the same way.
    // `undrawnSources` how many of them no look line draws, told where there is one: the part is a stand-in's while there is (the lead's ruling of Dec 11, 2026, 4:54 AM MT).
    return found
      ? { id: partAsked, inList: true, unit: found.unit, pieces: found.pieces, standIn: found.pieces > 0 || found.flaggedModels > 0 || (found.undrawnSources ?? 0) > 0, ...(found.models > 0 ? { models: found.models } : {}), ...(found.sheets > 0 ? { sheets: found.sheets } : {}), ...(found.sources ? { sources: found.sources } : {}), ...(found.undrawnSources ? { undrawnSources: found.undrawnSources } : {}), ...pixels }
      : { id: partAsked, inList: false, why: 'The list the picture is drawn from holds no stand-in and no built model of this part at this tick.', ...pixels };
  };

  // Where the page stands: read from the browser each time it is asked, never kept and never guessed.
  // It asks a policy object only: no headset session is started or asked for.
  const host = () => readHost({ self: window.self, top: window.top, document: document as unknown as Parameters<typeof readHost>[0]['document'] }, config.host.xrCheck);

  /**
   * The frames the display loop of live and autopilot has drawn and handed to the display, the size of the last
   * one, how many frames stand gathered in it (the frame renderer's `gather`; none where it does not gather),
   * how many of them in a row, up to the last, were gathered at rest (`rest`: the eyes stood where they stood the
   * frame before and the scene told what moved by itself), how many frames at rest in a row are kept whole
   * (`whole`: at most one round of a frame's places in the pixel; where a whole round is kept, a pixel at rest in
   * all of it shows the plain mean of the round and stands still), how many times the graphics side refused the
   * buffer of those frames (`refused`: the page then keeps none at that size and shows what it gathers),
   * and how many times the graphics context was taken from the page while it drew by itself (`lost`).
   */
  const shown = { frames: 0, width: 0, height: 0, gathered: 0, rest: 0, whole: 0, refused: 0, lost: 0 };
  const countShown = (): void => {
    shown.frames += 1;
    shown.width = renderer!.width;
    shown.height = renderer!.height;
    shown.gathered = renderer!.gatheredFrames;
    shown.rest = renderer!.gatheredAtRest;
    shown.whole = renderer!.keptWhole;
    shown.refused = renderer!.keptRefused;
  };

  // The desktop's mouse and keys, where the walker walks the world himself: in live, or where the address asks
  // for them (`device=desktop`, which also takes the mouse as it moves, without the page holding it: the tests).
  const deviceAsked = params.get('device');
  if (deviceAsked !== null && !DEVICES.includes(deviceAsked)) note(`device "${deviceAsked}" is not a device (${DEVICES.join(', ')}); ${mode === 'live' ? 'using "desktop".' : 'using none.'}`);
  // The proofs' switch for the most ticks of one drawn frame: the page's own frame of a live page at a desktop
  // alone takes it; the session of a headset, capture, a take and the film run with the config's.
  const catchUp = catchUpOf(location.search, mode, deviceAsked, config.clock.maxCatchUpTicks);
  if (catchUp.note) note(catchUp.note);
  // The headset, where the walker walks the world himself (live) or the address asks for it (`device=headset`):
  // its session is entered from a press of the page's button or by enterHeadset(), never by a word of the
  // address, and what the session tracks makes the ticks. The world is drawn into the session (./headset.ts).
  // How the stick turns the walker: as walk.turn.headset has it, or the other way where the walker switched it
  // on by the address (`turn=smooth`; walk.turn.smoothNote). A bad value is repaired, with a note.
  const turnAsked = nearest(params.get(TURN_WORD), TURNS, config.walk.turn.headset);
  if (turnAsked.repaired) note(`${TURN_WORD} "${params.get(TURN_WORD)}" is not a way to turn (${TURNS.join(', ')}); using "${turnAsked.value}".`);
  const headset = drawsWorld && (deviceAsked === 'headset' || mode === 'live')
    ? new HeadsetDevice({
        turn: turnAsked.value,
        snapDegrees: config.walk.turn.snapDegrees,
        smoothDegreesPerSecond: config.walk.turn.smoothDegreesPerSecond,
        tickHz: config.clock.tickHz,
        stickDeadZone01: config.engine.headsetStickDeadZone01,
        snapStick01: config.engine.headsetSnapStick01,
        gripClosed01: config.engine.headsetGripClosed01,
        lower: { mps: config.engine.headsetLowerMps, toHeadM: config.engine.desktopLoweredHeadM },
        lift: { seconds: config.engine.headsetLiftSeconds, marginM: config.engine.headsetLiftMarginM, eyeHeightM: config.walk.eyeHeightM, mps: config.engine.headsetLowerMps, backSeconds: config.engine.headsetLiftBackSeconds },
      })
    : null;
  let session: true | null = null;
  const reachCue = mode === 'live' && headset ? new ReachCue(config.walk.eyeHeightM, config.engine.headsetLiftMarginM) : null;
  let refreshKeyList: () => void = () => undefined;
  sessionStands = () => session !== null;
  /**
   * The side of the walker's main hand, read once when a session is entered (the lead's ruling SS-10 of Dec 14,
   * 2026, point 6). Until a control of the start page gives it, it comes from the constant (./hand-side.ts).
   */
  const mainSideAsked = (): Side => MAIN_HAND_SIDE;
  /** The pause of the visitor's walk (./pause.ts): one for the page's key and for the rest's button of a session. */
  const pause = new Pause();
  /**
   * True at the one tick at which the lift has come to rest at another size than it rested at last, risen or come
   * down, down to none: the lines of words that stand are laid anew at the height of his eyes then. `liftRestedAtM`
   * is the size it rested at last; none at the first tick of a walk.
   */
  let liftRestedNow = false;
  let liftRestedAtM = 0;
  /** What was drawn into the session so far: its frames, the passes the last one was made of, and the cover that one was laid with (the name of its pass, how strong, its colour); null where it laid none. */
  const sessionShown = { frames: 0, passes: [] as readonly string[], cover: null as SessionCover | null, drew: null as SessionDrawn | null, spared: null as SessionSpared | null };
  /** The real time from one frame of a session to the next, as the session's own frames give it (../core/session-measure.ts). */
  const sessionTimes = sessionFrameTimes();
  const desktop = drawsWorld && deviceAsked !== 'headset' && (mode === 'live' || deviceAsked === 'desktop')
    ? new DesktopDevice({
        eyeHeightM: config.walk.eyeHeightM,
        mouseDegreesPerPixel: config.engine.desktopMouseDegreesPerPixel,
        pitchLimitDegrees: config.engine.desktopPitchLimitDegrees,
        loweredHeadM: config.engine.desktopLoweredHeadM,
        handSideM: config.engine.desktopHandSideM,
        handDownM: config.engine.desktopHandDownM,
        handNearM: config.engine.desktopHandNearM,
        handFarM: config.engine.desktopHandFarM,
        handWheelStepM: config.engine.desktopHandWheelStepM,
        handRestDownM: config.engine.desktopHandRestDownM,
        handRestNearM: config.engine.desktopHandRestNearM,
        keyTurnDegreesPerTick: keyTurnPerTick(config.walk.turn.smoothDegreesPerSecond, config.clock.tickHz),
      }, () => session === null && run ? seam?.discTurn?.(run.state) ?? 0 : 0)
    : null;
  if (desktop) {
    const list = document.getElementById('keys');
    if (list) {
      // The pause's key stands in the list where the pause is: on the visitor's own walk (./pause.ts).
      // Laid inside the panel: no line longer than the panel is wide (./key-list.ts).
      list.textContent = listInPanel([...keyLines(), ...(mode === 'live' ? [PAUSE_LINE] : [])]).join('\n');
      list.hidden = mode !== 'live';
      const guide = document.getElementById('keyGuide');
      if (mode === 'live' && guide) guideKeyList(list, guide, canvas!, () => session !== null || o.covered?.() === true,
        (update) => { refreshKeyList = update; });
    }
    attachDesktop(desktop, canvas!, {
      free: deviceAsked === 'desktop',
      onList: () => { if (list) list.hidden = !list.hidden; },
      // Cancelling a hand press also cancels the usual move out of the headset controls.
      // Leave other controls alone. The next key belongs to the walk; never replay a key.
      onHandPress: () => {
        if (mode !== 'live' || session !== null || handed.loaded || o.covered?.()) return;
        const active = document.activeElement;
        if (!(active instanceof HTMLElement) || !active.matches('button#enter, input#smooth[type="checkbox"]')) return;
        const panel = document.getElementById('startPanel');
        if (!panel?.contains(active) || active.closest('[hidden], [inert]') || active.getClientRects().length === 0) return;
        active.blur();
      },
    });
  }

  /** The take autopilot was handed in the address: its file, whether it is loaded, and the tick it ends at. */
  const handed: Handed = { file: null, loaded: false, endTick: 0, fault: null, packed: null, bytes: null };
  /** The height a line of words that appears in a session now stands at over the rig's floor: by the wearer's own head, as the device has it at its newest frame. */
  // The lift is counted in (the lead's SS-13 of Dec 14, 2026, point 2): the device's head stands at the height of his eyes as the walk has them standing (./headset.ts, head).
  // What the button lowers the head by, which lasts only while it is held, is not counted.
  const sessionHeightNow = (): number => {
    const head = headset?.head() ?? null;
    return head ? sessionWordsHeightM(head.p[1], { lowestM: config.messages.headsetLineLowestM, highestM: config.messages.headsetLineHighestM, dropM: config.messages.headsetLineDropM }) : config.walk.eyeHeightM;
  };
  raisedOfSession = () => (session !== null && headset && headset.touched && !handed.loaded ? headset.raisedM : 0);
  // From here the device, the session and the handed take stand: a frame of a session draws the hands where the device has them.
  handsOfFrame = () => {
    if (session === null || !headset || !headset.touched || handed.loaded || leaves() !== undefined) return undefined;
    const tracked = headset.hands();
    return tracked ? { tracked } : undefined;
  };
  let firstEnding: FirstWalkEnding | undefined;
  if (drawsWorld) {
    // Only the ordinary visit supplies this picture. Keep one queue across restarts and display changes.
    if (mode === 'live' && o.firstPicture && partAsked === null && !params.has('preset') && !params.has(TAKE_WORD)) {
      walkModels = new WalkModelReads();
    }
    startRun(seed, preset, 'page');
    // Only the ordinary page supplies a first picture. Its panel need not still be visible.
    firstEnding = new FirstWalkEnding(run, mode === 'live' && drawsWorld && !!o.firstPicture &&
      partAsked === null && !params.has('preset') && !handed.loaded && !params.has(TAKE_WORD));
    // A look of a part is taken where its unit starts: with a part and no preset in the address, the walker
    // stands at the preset of the part's unit, where the state has one. The camera of a view is not built.
    if (partAsked !== null && params.get('preset') === null) {
      showWorld();
      const unitOfPart = grey!.partsOfList().find((p) => p.part === partAsked)?.unit;
      if (unitOfPart !== undefined && unitOfPart !== preset && presets.some((p) => p.name === unitOfPart) && seam!.presetLacks(unitOfPart) === null) {
        preset = unitOfPart;
        startRun(seed, preset, 'page');
        // The page opens where the part's unit starts: the show above was made to find that unit, and is not the opening's.
        frameLists.reopened();
      }
    }
    // The clock beats the ticks; the state is made by the run. A tick is made from the list of inputs, or
    // from a device once it is in the walker's hands (./desktop.ts): from its first key or move of the mouse.
    // Outside live, an explicit headset probe can still drive without a session.
    const liveHands = mode === 'live' && headset ? new LiveHands(desktop) : null;
    const sampleHeadset = () => headset!.take(seam!.still(run!.state) as TickInputs);
    const mapDesktop = (input: TickInputs): TickInputs =>
      desktopInputAllowed(mode, runKind, session !== null, run!.inputCount) && seam?.desktopInput
        ? seam.desktopInput(run!.state, input) as TickInputs : input;
    clock.onTick(() => {
      // A take handed to autopilot is played to its end and held there; no device moves the walker meanwhile.
      if (handed.loaded) {
        if (!hasEnded(handed, run!.tick)) run!.goTo(run!.tick + 1);
        return;
      }
      // An explicitly loaded take owns every tick, even when its input list is empty.
      if (runKind === 'take') {
        run!.goTo(run!.tick + 1);
        return;
      }
      if (liveHands) {
        const input = liveHands.take(session !== null && !!headset?.touched, run!.inputCount > 0, sampleHeadset, mapDesktop);
        if (input) run!.drive(input);
        else run!.goTo(run!.tick + 1);
      } else if (headset && headset.touched && (session !== null || !desktop)) run!.drive(headset.take(seam!.still(run!.state) as TickInputs) as unknown);
      else if (desktop && desktop.touched) run!.drive(mapDesktop(desktop.take()));
      else run!.goTo(run!.tick + 1);
    });
    // The lift of a session (./headset.ts): at the one tick at which it has come to rest at a new size, risen
    // after the read or come down on its way back, the lines of words that stand are laid anew at the height of his
    // eyes as the walk now has them. While it moves nothing is laid anew: between the lift's first tick and its
    // rest a line is laid anew once, at the rest, and not more (the lead's ruling SS-20 of Dec 14, 2026, point 1).
    if (headset) {
      clock.onTick(() => {
        const lift = headset.lift;
        liftRestedNow = lift.rests && lift.nowM !== liftRestedAtM;
        if (lift.rests) liftRestedAtM = lift.nowM;
      });
      // A walk made anew begins with no lift and a new read (the lead's ruling SS-19 of Dec 14, 2026, point 2 (a)).
      // A start-again made in a session is made at the tick its eyes go to the page's own dark, whole
      // (againDarkLeft, below): the lift is gone inside the dark.
      walkMadeAnew = () => {
        reachCue?.clear();
        liveHands?.again();
        headset.again();
        liftRestedNow = false;
        liftRestedAtM = 0;
      };
    }
    // The end of the walk (./ending.ts): where the table stands in its last state the visitor is told so once, and
    // one key starts the walk again from the start. A take that autopilot plays is held at its end, as before.
    // The line of the next owed act (../core/hint-line.ts), a desktop's in live alone and never under a take: after
    // the tick is made it reads the state and writes none. H hides it with the keys.
    // While a session in a headset runs it gives no tell that names keys (the lead's ruling of 7:43 PM MT, Dec 10, 2026).
    // In a headset's session the same sentence is handed to the drawer as words in the world (showWorld, above): the
    // page's own line is not seen there. The flat page's line is asked and written as before, and only where it was.
    const hint = desktop && mode === 'live' ? document.getElementById('hint') : null;
    if (hint || (headset && mode === 'live')) {
      const watch = new HintWatch(undefined, config.messages.readDistanceM, config.engine.desktopLoweredHeadM);
      // Where the session's line is laid (the lead's ruling SS-12 of Dec 14, 2026, point 5): before the head, by the end's line's own rule and its two keys.
      const hintLine = new EndingLine({ awayDegrees: config.engine.headsetEndingAwayDegrees, awayTicks: ticksOfSeconds(config.engine.headsetEndingAwaySeconds, config.clock.tickHz) });
      clearVisitHint = () => {
        sessionHint = null;
        sessionHintAt = null;
        sessionHintHeightM = null;
        hintLine.clear();
        if (hint) writeDesktopHint(hint, null);
      };
      const discCue = desktop ? () => desktop.discCue() : undefined;
      clock.onTick(() => {
        const onPage = session === null && hint !== null && document.getElementById('keys')?.hidden === false;
        const words = handed.loaded || run === null || !(onPage || session !== null) ? null :
          watch.shown(run.state, run.tick, config.clock.tickHz, session !== null,
            session !== null ? headset : null, onPage ? discCue : undefined);
        const before = sessionHint;
        sessionHint = session !== null ? words : null;
        // The line's height is read from the wearer's head at the tick the line appears or says another sentence, and at no other.
        if (sessionHint === null) sessionHintHeightM = null;
        else if (sessionHint !== before) sessionHintHeightM = sessionHeightNow();
        // The lift has changed the height of his eyes while a line stands: the line is laid anew at the new height, once the lift rests.
        if (sessionHint !== null && liftRestedNow) sessionHintHeightM = sessionHeightNow();
        // Laid before the head at the tick the line appears or says another sentence, and anew once the head has looked away long enough; between those it keeps its place on the rig.
        const stands = sessionHint !== null ? standingOf(run!.state) : null;
        if (stands === null) {
          hintLine.clear();
          sessionHintAt = null;
        } else {
          if (sessionHint !== before || liftRestedNow) hintLine.clear();
          sessionHintAt = hintLine.after(stands.head, stands.floorY, { readDistanceM: config.messages.readDistanceM, eyeHeightM: sessionHintHeightM ?? config.walk.eyeHeightM, letterHeightM: config.engine.wordsLetterHeightM }, stands.rig).at;
        }
        if (hint) {
          const line = onPage ? words : null;
          writeDesktopHint(hint, line);
        }
      });
    }
    // What happened in the tick just made goes to the page, for its sound (./cue-sound.ts): read from the run, after
    // the tick, and nothing is written.
    if (visitorMode && o.happened) {
      const tell = visitorTicks(events => o.happened!(events));
      clock.onTick(() => tell(run));
    }
    // A set-back made in the tick: a session that keeps the sun's shadow map draws it anew in its next frame
    // (../core/session-spare.ts). Read from the run, after the tick; nothing is written.
    if (headset) {
      clock.onTick(() => {
        if (run !== null && run.eventsAt(run.tick).some((e) => (e as { kind?: unknown } | null)?.kind === 'setBack')) spare.again();
      });
    }
    if (visitorMode) {
      const ending = new VisitorEnding(() => session === null ? desktop : null);
      const endedNow = (): boolean => !handed.loaded && run !== null && seam!.ended?.(run.state) === true;
      clock.onTick(() => {
        const words = ending.after(endedNow());
        if (words !== null) {
          firstEnding?.ended(run, session === null && desktop?.touched === true &&
            diagnostic === null && clock.followsRealTime);
          (o.tell ?? note)(words);
        }
      });
      // The set-back's sign (./flash.ts): the page is handed how strongly to cover the picture, where it changed.
      const flash = new Flash();
      clock.onTick(() => {
        if (handed.loaded || run === null) return;
        const strength = flash.after(seam!.flash?.(run.state) ?? 0);
        if (strength !== null) o.flash?.(strength);
      });
      window.addEventListener('keydown', (e) => {
        if (!desktopKeyAllowed(e, document) || session !== null) return;
        if (!ending.again(e.code, endedNow())) return;
        preset = START_PRESET;
        firstEnding?.accepted(run, 'Enter');
        startRun(seed, preset, 'page');
        firstEnding?.landed(run);
        o.tell?.(null);
      });
      // The end in a headset's session (the lead's ruling SS-2 of Dec 14, 2026, thing 3): the page's words are not seen
      // there and no key is at hand. From the same tick the page tells its own words at, the end's sentence stands
      // in the world as one more line of words, before the walker's head (../core/ending-session.ts); while both
      // controllers' triggers are down it says the second sentence, and held through the config's length they start
      // the walk again as the key does: the run is made anew at the start's preset, in the same session, with no
      // load of the page. The eyes go to the page's own dark at that tick and come back over the config's count.
      if (headset) {
        const hz = config.clock.tickHz;
        const held = new SessionEnding(ticksOfSeconds(config.engine.headsetAgainHoldSeconds, hz));
        const line = new EndingLine({ awayDegrees: config.engine.headsetEndingAwayDegrees, awayTicks: ticksOfSeconds(config.engine.headsetEndingAwaySeconds, hz) });
        clock.onTick(() => {
          if (againDarkLeft > 0) againDarkLeft -= 1;
          const stands = session !== null && endedNow() ? standingOf(run!.state) : null;
          if (stands === null) {
            sessionEnding = clearSessionEnding(held, line);
            return;
          }
          if (liftRestedNow) line.clear();
          if (headset.takeTriggerBreak()) held.after(true, false);
          const told = held.after(true, headset.bothTriggersDown());
          if (told.again) {
            preset = START_PRESET;
            firstEnding?.accepted(run, 'triggers');
            startRun(seed, preset, 'page');
            firstEnding?.landed(run);
            o.tell?.(null);
            line.clear();
            sessionEnding = null;
            againDarkLeft = ticksOfSeconds(config.engine.headsetAgainDarkSeconds, hz);
            return;
          }
          // Where it stands: laid before the head at the tick it first shows, and anew once he has looked away long enough; its height by the wearer's own head at the tick it is laid.
          // Between those it keeps its place on the rig: the boat of the end carries the walker on, and the line with him.
          const laid = line.after(stands.head, stands.floorY, { readDistanceM: config.messages.readDistanceM, eyeHeightM: sessionHeightNow(), letterHeightM: config.engine.wordsLetterHeightM }, stands.rig);
          sessionEnding = { text: told.words ?? '', at: laid.at };
        });
        // The buttons of a session that are pressed once (the lead's rulings SS-10 of Dec 14, 2026, points 4 and 5,
        // and SS-12, points 7 and 8). The other hand's upper face button holds the walk and lets it go on, by the
        // rule of the page's own key (./pause.ts; ./session-controls.ts, restPressed): the clock follows no real
        // time, so no tick runs; the session's frames go on, each eye drawn from the device's head as before. While
        // it is held a line of words stands in the world before the head (./ending.ts, sessionRestingWords). The
        // main hand's upper face button changes the way of turning (the device does that itself, ./headset.ts), and
        // a line names the new way for engine.headsetTurnLineSeconds. One line stands at a time: the end's, else
        // the rest's, else the turn's, else the returning wearer's lift cue, else the line of the next owed act.
        const turnLine = new TurnLine(ticksOfSeconds(config.engine.headsetTurnLineSeconds, hz));
        const saysLine = new EndingLine({ awayDegrees: config.engine.headsetEndingAwayDegrees, awayTicks: ticksOfSeconds(config.engine.headsetEndingAwaySeconds, hz) });
        /** The words of the line that was laid last; null where none stands. */
        let saysText: string | null = null;
        const saysNumbers = (): { readDistanceM: number; eyeHeightM: number; letterHeightM: number } => ({ readDistanceM: config.messages.readDistanceM, eyeHeightM: sessionHeightNow(), letterHeightM: config.engine.wordsLetterHeightM });
        const saysNone = (): void => {
          saysLine.clear();
          saysText = null;
          sessionSays = null;
        };
        /** Retire the lift cue even while a button's words take precedence. */
        const saysWhat = (): { kind: SessionSaysKind; text: string } | null => {
          if (session === null || run === null || handed.loaded) return null;
          const settle = reachCue?.shown(headset.lift) ?? null;
          if (pause.held) return { kind: 'rest', text: sessionRestingWords(sidesFor(headset.mainSide).other) };
          const turn = turnLine.shown;
          if (turn !== null) return { kind: 'turn', text: turn };
          return settle !== null && run.inputCount === 0 && !endedNow() ? { kind: 'settle', text: settle } : null;
        };
        // After a tick: the turn's line has one tick less; a line that stands is carried by the rig and laid anew by the end's rule. A line that is new is laid by the frame (below).
        clock.onTick(() => {
          turnLine.after();
          const what = saysWhat();
          if (what === null) return saysNone();
          if (what.text !== saysText || sessionSays === null) return;
          if (liftRestedNow) saysLine.clear();
          const stands = standingOf(run!.state);
          if (stands) sessionSays = { ...what, at: saysLine.after(stands.head, stands.floorY, saysNumbers(), stands.rig).at };
        });
        buttonsOfFrame = () => {
          const pressed = headset.presses();
          if (session === null || handed.loaded || run === null) return false;
          // Read the tracked height before this frame's ticks, including a frame under a hold.
          if (reachCue?.watching) reachCue.tracked(headset.head()?.p[1], headset.lift);
          if (pressed.turn > 0) {
            turnLine.changed(headset.turn === TURNS[1]);
            // The start panel's box says the way the device turns by: it follows a change made in a session.
            const box = document.getElementById('smooth') as HTMLInputElement | null;
            if (box) box.checked = headset.turn === TURNS[1];
          }
          let resumed = false;
          for (let press = 0; press < pressed.rest; press += 1) {
            if (!restPressed({ live: mode === 'live', underTake: handed.loaded, hasRun: true, held: pause.held, ended: seam!.ended?.(run.state) === true })) continue;
            // The page's own words name a key and are not seen in a session: they are not told. Words the page told for a pause made by its key are taken away where the button lets the walk go.
            if (pause.press(PAUSE_KEY, clock, desktop) === null) o.tell?.(null);
            // Keep any release in this batch, even when two presses leave the same final state.
            if (!pause.held) resumed = true;
          }
          return resumed;
        };
        // At a frame: a line that is new, or says other words than the one laid last, is laid before the head as the device has it at this frame, on the rig of the state.
        saysOfFrame = () => {
          const what = saysWhat();
          if (what === null) return saysNone();
          if (what.text === saysText && sessionSays !== null) return;
          const stands = standingOf(run!.state);
          const head = headset.head();
          if (!stands || !head) return saysNone();
          saysLine.clear();
          const laid = saysLine.after(poseOnRig(stands.rig, head), stands.floorY, saysNumbers(), stands.rig);
          saysText = what.text;
          sessionSays = { ...what, at: laid.at };
        };
        // The session is left: no line of a button stands on the flat page, and a walk that the session held goes on.
        sessionLeft = () => {
          reachCue?.clear();
          liveHands?.left();
          turnLine.clear();
          saysNone();
          sessionEnding = clearSessionEnding(held, line);
          if (pause.held && pause.press(PAUSE_KEY, clock, desktop) === null) o.tell?.(null);
        };
      }
    }
    // A pause on one key (./pause.ts), on the visitor's own walk alone: not under a take that autopilot plays, not
    // in a headset's session, and not at the end, where the walk stands already and Enter starts it again. While
    // it holds, the clock follows no real time: no tick runs and no frame is drawn, so the picture stands.
    if (mode === 'live') {
      window.addEventListener('keydown', (e) => {
        if (!desktopKeyAllowed(e, document)) return;
        if (e.repeat || handed.loaded || run === null || session !== null) return;
        if (!pause.held && seam!.ended?.(run.state) === true) return;
        const words = pause.pressFlat(e.code, clock, desktop);
        if (words === null) o.tell?.(null);
        else if (words !== undefined) (o.tell ?? note)(words);
      });
    }
  }
  /** The headset as info() tells it. */
  const headsetNow = (): Record<string, unknown> => ({
    name: 'headset', used: headset!.touched, inSession: session !== null, frames: headset!.frames,
    drawnInto: sessionShown.frames > 0, framesDrawn: sessionShown.frames, passes: [...sessionShown.passes],
    colour: grey!.sessionColour,
    // What the last frame of the session cost (the lead's ruling SS-10 of Dec 14, 2026, point C5): the draw calls and
    // triangles of the frame and of each eye, as the stats line has them of a flat frame; the buffers an eye is drawn
    // through, null where no look draws the eyes; and the real time from one frame of the session to the next. On the
    // emulator that time is the time of the machine the browser runs on, and no measure of a headset.
    drew: sessionShown.drew ? { calls: sessionShown.drew.calls, triangles: sessionShown.drew.triangles, eyes: sessionShown.drew.eyes.map((eye) => ({ ...eye })) } : null,
    eyeBuffers: renderer?.eyeBuffers ?? null,
    frameTimes: sessionTimes.says(),
    // What a frame of the session spares (../core/session-spare.ts): the values in force, and of the last frame how
    // many models the far limit left out of the eyes and whether it drew the sun's shadow map; those two null before
    // a frame is drawn and where no look draws the eyes. It only reports.
    spared: { ...spare.values, hidden: sessionShown.spared?.hidden ?? null, shadowDrawn: sessionShown.spared?.shadowDrawn ?? null },
    way: HEADSET_WAY, turn: headset!.turn, turnWord: `${TURN_WORD}=${TURNS.join('|')}`,
    // The buttons of a session: the side of the main hand as the session entered last was told, how far the eyes are stood over the state's rig, the lift, whether the walk rests, and the line a button laid.
    mainSide: headset!.mainSide, raisedM: raisedOfSession(), lift: headset!.lift, resting: session !== null && pause.held,
    says: sessionSays ? { kind: sessionSays.kind, text: sessionSays.text, at: [...sessionSays.at] } : null,
    hintAt: sessionHintAt ? [...sessionHintAt] : null,
  });
  /** How many of an eye's most frequent colours headsetEyes() names. No setting: what a test reads. */
  const EYE_COLOURS = 12;
  const eyesAsked: ((eyes: Record<string, unknown>) => void)[] = [];
  // The flat page and the session share one canvas. Its return count also catches a loss between frames.
  let graphics = { session: false, lost: false, givenBacks: visitorMode ? renderer!.givenBacks : 0 };
  const pictureTime = (inSession: boolean, elapsed: number): number | null => {
    const current = { session: inSession, lost: renderer!.lost, givenBacks: renderer!.givenBacks };
    const frame = graphicsFrame(graphics, current, elapsed, clock.tickSeconds);
    graphics = current;
    const first = o.firstPicture?.stands ? o.firstPicture : null;
    if (first && (current.lost || frame.restore)) first.pictureLost();
    if (!inSession && current.lost) pause.clearFlatResume();
    if (frame.countLoss) {
      shown.lost += 1;
      if (current.lost && !first) {
        const words = PICTURE_LOST_WORDS;
        if (o.tell) o.tell(words);
        else note(words);
      }
    }
    if (frame.restore) {
      renderer!.givenBack();
      buffersNew = true;
      // The old shadow map went with the context. The next flat draw still owes its graphics check.
      if (inSession) spare.begin();
      if (!first) {
        if (o.pictureRestored) o.pictureRestored();
        else o.tell?.(null);
      }
    }
    return frame.elapsed;
  };
  /** One frame of the session, after the device was read: the ticks of real time, then the picture, each eye. */
  const sessionFrame = (elapsedSeconds: number): void => {
    firstEnding?.excludeDeparture(); // A frame can precede the entry notification.
    const seconds = visitorMode ? pictureTime(true, elapsedSeconds) : elapsedSeconds;
    if (seconds !== null) sessionTimes.add(elapsedSeconds);
    // The buttons that are pressed once are read first: a press that holds the walk holds it before this frame's ticks.
    const resumed = buttonsOfFrame();
    if (seconds === null) return;
    if (walkModels && headset?.viewerReady) walkModels.frame(seconds);
    elapsedSeconds = walkFrameSeconds(seconds, resumed);
    // live and autopilot follow real time in whole ticks, by the session's own frames; capture steps only when asked.
    if (visitorMode) clock.follow(elapsedSeconds);
    saysOfFrame();
    showWorld();
    // A tick in follow can restart the walk without resetting the page clock.
    const worldSeconds = secondsNow();
    // The set-back's sign in the session's own picture (./flash.ts; ../core/session-flash.ts): the flat page's cover
    // is no part of what a session draws, so the drawer lays a cover of its own over the eyes, at the strength the
    // state has at this tick. Its colour is the page's own dark and not the flat page's white (the lead's ruling
    // SS-12 of Dec 14, 2026, point 10): in a session the sign is a dip to the dark, whole at the frame that first
    // shows the new place where the walk lays a flash for the set-back. That at a set-back for which the walk lays
    // none the eyes move with no dip is the walk's rule (the lead's ruling SS-17, point 6): on this line the walk
    // lays a flash at every set-back, and no case holds that half in a session until the walk of
    // agent/setback-once and this sign stand on one tree (./flash.ts, at SESSION_FLASH_COLOUR).
    // Where the flat page is handed a strength and nowhere else: on a visitor's walk, and not under a take that
    // autopilot plays.
    // The greatest strength of the sign in a session is the config's (engine.headsetFlashStrength01): at 1, the flat page's own strength.
    const sign = visitorMode && !handed.loaded && run !== null ? { strength: sessionStrength(seam!.flash?.(run.state) ?? 0, config.engine.headsetFlashStrength01), colour: SESSION_FLASH_COLOUR } : null;
    // The dark of a start-again made in this session (../core/ending-session.ts): the same cover in the page's own dark,
    // whole at the tick of the start-again and less at each tick after it. A set-back's sign, where one stands, goes before it.
    const dark = againDarkLeft > 0 ? { strength: againDarkStrength(againDarkLeft, ticksOfSeconds(config.engine.headsetAgainDarkSeconds, config.clock.tickHz)), colour: AGAIN_DARK_COLOUR, as: SESSION_PASS_DARK } : null;
    const cover = sign !== null && sign.strength > 0 ? sign : dark ?? sign;
    const three = renderer!.renderer;
    // three lays the eyes of the session under a draw only while this is on: the flat view never sees them.
    three.xr.enabled = true;
    try {
      const gl = three.getContext();
      const bytesOf = (eye: { viewport: { x: number; y: number; z: number; w: number } }): Uint8Array => {
        const rgba = new Uint8Array(eye.viewport.z * eye.viewport.w * 4);
        gl.readPixels(eye.viewport.x, eye.viewport.y, eye.viewport.z, eye.viewport.w, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
        return rgba;
      };
      // Where the eyes are asked the frame is drawn twice, at the one tick and the one pose: first over a clear of
      // the mark's colour and read, then as every frame is drawn. A pixel that nothing draws holds the clear's
      // colour both times; one that is drawn black does not (./eye-drawn.ts). The frame is counted once.
      let marked: Uint8Array[] | null = null;
      // What this frame spares, asked once and handed to both draws: the area is the one the walker's eyes stand in, by the layout's boxes.
      grey!.spareInSession(spare.frame(eyesShown === null ? null : boxNameAt(seam?.viewCameras?.unitBoxes ?? {}, eyesShown)));
      if (eyesAsked.length) {
        grey!.drawInSession(renderer!, worldSeconds, tier, EYE_MARK, cover);
        marked = three.xr.getCamera().cameras.map(bytesOf);
      }
      sessionShown.passes = grey!.drawInSession(renderer!, worldSeconds, tier, null, cover);
      sessionShown.spared = grey!.sessionSpared;
      // What the drawer says it laid over the eyes, read back from the drawer and not from what it was asked for.
      sessionShown.cover = grey!.sessionCover;
      // What the graphics side counted for that draw: its draw calls and triangles, whole and eye by eye.
      sessionShown.drew = grey!.sessionDrew;
      sessionShown.frames += 1;
      if (marked) {
        const eyes = three.xr.getCamera().cameras.map((eye, at) => {
          const [x, y, w, h] = [eye.viewport.x, eye.viewport.y, eye.viewport.z, eye.viewport.w];
          const rgba = bytesOf(eye);
          const drawn = eyeDrawn(rgba, marked![at]);
          let mark = 0x811c9dc5;
          const counted = new Map<number, number>();
          for (let i = 0; i < rgba.length; i += 4) {
            for (let c = 0; c < 3; c += 1) mark = Math.imul(mark ^ rgba[i + c], 0x01000193) >>> 0;
            const colour = (rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2];
            counted.set(colour, (counted.get(colour) ?? 0) + 1);
          }
          // The colours that fill most of the eye, as the layer holds them: red, green, blue of 255, and how many pixels.
          const colours = [...counted.entries()].sort((p, q) => q[1] - p[1] || p[0] - q[0]).slice(0, EYE_COLOURS).map(([c, n]) => [c >> 16, (c >> 8) & 255, c & 255, n]);
          // Where the eye stands in the world, as it was drawn: the device's head pose of this frame, on the rig.
          const m = eye.matrixWorld.elements;
          return { part: [x, y, w, h], pixels: w * h, drawn, mark: mark.toString(16), colours, at: [m[12], m[13], m[14]] };
        });
        // The hands as this frame drew them: the slots drawn where the device has the hands at this frame, the poses
        // the device gave, and the ball each part of those slots fills as drawn (../core/standins.ts, partsOfList).
        const hands = { slots: [...handsShown.slots], device: handsShown.device, parts: handsShown.slots.length ? grey!.partsOfList().filter((p) => handsShown.slots.includes(p.unit)).map((p) => ({ part: p.part, ball: p.ball })) : [] };
        // The cover of this frame beside its passes: the strength the pass it names was laid with, and its colour (the lead's ruling SS-17 of Dec 14, 2026, point 7).
        const laid = sessionShown.cover ? { pass: sessionShown.cover.pass, strength: sessionShown.cover.strength, colour: [...sessionShown.cover.colour] } : null;
        const answer = { eyes, passes: [...sessionShown.passes], cover: laid, framesDrawn: sessionShown.frames, tick: run!.tick, hands };
        for (const resolve of eyesAsked.splice(0)) resolve(answer);
      }
    } finally {
      three.xr.enabled = false;
    }
    askAheadAfterDraw();
  };
  // A session can change without a change of size or cover. Publish only the current visit.
  const door = headsetDoor((frame, ended, side) => {
    if (!headset) throw new Error('No headset stands behind this page: open it in live, or with scene=world and device=headset.');
    // The savings count the session's frames from its first, which draws the sun's shadow map.
    spare.begin();
    return enterSession(headset, renderer!.renderer.xr as unknown as SessionManagerLike, frame, ended, side, () => grey?.stopAhead(), displayLife.signal);
  }, sessionFrame, mainSideAsked, active => {
    // The first frame on the other display may draw before the next tick.
    clearVisitHint();
    session = active ? true : null;
    if (!active) return sessionLeft();
    firstEnding?.excludeDeparture(); // Entry also counts if no tracked frame follows.
    if (!handed.loaded && run?.inputCount === 0) reachCue?.entered();
    pause.clearFlatResume();
    refreshKeyList();
    // Even a session without a tracked frame can suspend the flat display loop.
    if (visitorMode) graphics.session = true;
  });
  // Keep the end action already chosen above and refresh once it finishes.
  const afterSession = sessionLeft;
  sessionLeft = () => {
    afterSession();
    refreshKeyList();
  };
  const enterHeadset = door.enter;
  /**
   * Sets the savings of a session on the open page (../core/session-spare.ts; the lead's ruling SS-28 of Dec 15,
   * 2026, row 4): the far limit, the shadow number, the mirror, each where it is named. Under the guard of
   * enterHeadset. Nothing calls it but a test or a helper: a page it is not called on holds the config's keys.
   */
  const spareHeadset = (to: SpareSet): Record<string, unknown> => {
    if (!headset) throw new Error('No headset stands behind this page: open it in live, or with scene=world and device=headset.');
    if (to === null || typeof to !== 'object' || Array.isArray(to)) throw new Error('spareHeadset() takes what to set: { farLimitM, shadowEveryFrames, mirror }, each left out where it stays.');
    for (const name of Object.keys(to)) if (!['farLimitM', 'shadowEveryFrames', 'mirror'].includes(name)) throw new Error(`spareHeadset() sets farLimitM, shadowEveryFrames and mirror; "${name}" is none of them.`);
    return { ...spare.set(to) };
  };
  // The start panel: one button that enters, shown only where the browser says it can give such a session, and
  // beside it the one control by which the walker switches smooth turning on (walk.turn.smoothNote). A session is
  // asked only from a press of the button.
  if (headset && visitorMode) {
    const panel = document.getElementById('startPanel');
    const button = document.getElementById('enter');
    const smooth = document.getElementById('smooth') as HTMLInputElement | null;
    if (panel && button) {
      button.addEventListener('click', () => {
        door.press(() => { o.refused?.(null); }, (e) => {
          note(`No session was entered. ${(e as Error).message}`);
          o.refused?.(e);
        });
      });
      if (smooth) {
        smooth.checked = headset.turn === TURNS[1];
        smooth.addEventListener('change', () => headset.setTurn(smooth.checked ? TURNS[1] : TURNS[0]));
      }
      void sessionOffered(host().xr.allowed).then((yes) => { panel.hidden = !yes; });
    }
  }

  /** The tick and the time the answers speak of: the state's own where the world is drawn, the clock's otherwise. */
  const tickNow = (): number => (run ? run.tick : clock.tick);
  const secondsNow = (): number => tickNow() / config.clock.tickHz;
  /** Why a preset is not built on this page, in one line; null where it is. */
  const presetLacks = (name: string): string | null => {
    if (!seam) return 'This page has no state of the world.';
    return seam.presetLacks(name);
  };
  const presetsNow = (): Preset[] => presets.map((p) => {
    const why = presetLacks(p.name);
    return why === null ? { ...p, built: true } : { ...p, built: false, why };
  });
  const notBuilt = (): Record<string, string> => {
    if (!drawsWorld) return { ...NOT_BUILT };
    // Of the lines of the heavy test scene, the world keeps those that still hold: it has a walker, and a desktop moves him.
    const { world: _world, walker: _walker, controls: _controls, ...rest } = NOT_BUILT;
    return {
      ...rest,
      look: 'The world is drawn grey: every thing in it is a stand-in, plain and unlit, flagged in the list it is drawn from. No material, light, water or fog of the world is built.',
      performer: `The performer's part on the page is not built beyond this: autopilot plays a take of his that is handed in, as a file of the site named in the address (${TAKE_WORD}=<file>, a take as npm run perform and npm run walk write it). The page makes no take. With none handed in, autopilot plays the list of inputs it is given, and with none the walker stands.`,
      headset: HEADSET_WAY,
      ...(desktop ? {} : headset ? {} : { controls: 'No device stands behind this page: open it in live, or with device=desktop or device=headset in the address, and until then a list of inputs moves the walker.' }),
      ...(seam!.drawings.length === 0 ? { things: 'No folder hands over a thing to draw yet (no draw.ts under src/scenes/, src/creatures/ or src/hands/): the world is empty.' } : {}),
    };
  };

  const showcase = {
    /** Resolves to info() when everything a frame needs is loaded. Set below. */
    ready: null as unknown as Promise<Record<string, unknown>>,

    /** Only on request, for this page alone. Neither the current world nor proof of unaided play. */
    firstDeparture: () => firstEnding?.readDeparture() ?? null,

    info(): Record<string, unknown> {
      const final = finalSize(config);
      return {
        name: config.name,
        mode,
        frameRate: { film: config.film.fps, preview: config.formats.preview.fps, capture: config.clock.captureFps },
        tickHz: config.clock.tickHz,
        physicsSubsteps: config.clock.physicsSubsteps,
        // The most ticks the page's own frame runs, and whether the address lifted it for a proof (./catch-up.ts).
        catchUp: { word: catchUp.word, most: catchUp.most, configured: catchUp.configured, lifted: catchUp.lifted, asked: catchUp.asked },
        format: { ...format },
        host: host(),
        // What the display loop has shown: how many frames, and the size of the last. A helper that waits for a
        // frame waits on this count, never on wall time. In capture and probe the loop does not run: zero.
        shown: { ...shown },
        // What the last frame of the flat view drew, as the stats line has it: its draw calls and triangles over all
        // its passes and samples, and how many samples; zeros before one is drawn. A frame of a session is read
        // beside it at world.device.drew (the lead's ruling SS-10 of Dec 14, 2026, point C5).
        lastFrame: renderer ? { ...renderer.lastFrame } : null,
        window: fillsWindow ? { fills: true, cssWidth: stage.clientWidth, cssHeight: stage.clientHeight, devicePixelRatio: window.devicePixelRatio, caps: { ...windowCaps } } : { fills: false },
        formats: { preview: { ...config.formats.preview }, sceneStill: { ...config.formats.sceneStill }, final },
        tier: { name: tier, samples: tierSamples() },
        tiers: { rough: config.tiers.rough.samples, preview: config.tiers.preview.samples, film: config.tiers.film.samples },
        shutterSeconds: shutter(),
        diagnostic,
        diagnostics: { names: [...DIAGNOSTICS], built: builtDiagnostics(), notBuilt: DIAGNOSTICS.filter((d) => !standIn.diagnostics.includes(d)) },
        preset,
        presets: presetsNow(),
        seed: scene.seed,
        // Which scene stands behind the interface, and how each is reached.
        world: {
          drawn: drawsWorld,
          state: seam !== null,
          drawings: seam ? [...seam.drawings] : [],
          reachedBy: { world: 'scene=world', testscene: 'scene=testscene' },
          // The device whose mouse and keys make the ticks once it is used, and the lines of its keys: the list as
          // its panel lays it (./key-list.ts), the very lines `#keys` shows, a long row going on in the next line.
          device: headset && (session !== null || !desktop) ? headsetNow() : desktop ? { name: 'desktop', used: desktop.touched, keys: listInPanel(keyLines()) } : null,
          // The headset beside the desktop, where the page offers both: what its session is and what was drawn into it.
          headset: headset ? headsetNow() : null,
          // The first ordinary ending survives a restart, not a reload. No inputs or world state are kept here.
          firstEnding: firstEnding?.read() ?? null,
          byDefault: { live: sceneByDefault('live', seam), autopilot: sceneByDefault('autopilot', seam), capture: sceneByDefault('capture', seam), probe: sceneByDefault('probe', seam) },
          // The part the address named for a look, and what the picture's list holds of it; null where it named none.
          part: partNow(),
          // The take autopilot was handed in the address, where one was: its file, the tick it ends at, whether it has ended, and whether its file came packed with gzip, with its bytes as they came.
          autopilot: { word: TAKE_WORD, take: handed.file, loaded: handed.loaded, endTick: handed.loaded ? handed.endTick : null, ended: hasEnded(handed, tickNow()), fault: handed.fault, packed: handed.packed ?? null, bytes: handed.bytes ?? null },
        },
        hashes: {
          commit: o.build.commit,
          commitDirty: o.build.dirty,
          config: o.build.configSha256 ?? null,
          layout: o.page.hashes.layout,
          inventory: o.page.hashes.inventory,
        },
        versions: { ...o.build.versions },
        // Installed, and not in the page: the page imports nothing of them (tests/core/site.test.mjs holds the built site to it).
        installedNotInPage: { ...(o.build.installedNotInPage ?? {}) },
        // The stand-ins: of the world, every flagged part of the list the picture is drawn from; of the test scene, the scene itself.
        standIns: drawsWorld
          ? (showWorld(), grey!.standInParts().map((s) => ({ ...s, flaggedIn: 'the list the picture is drawn from (standIn: true), the standins view and every record of a drawn frame' })))
          : [{ part: scene.name, standsInFor: 'the whole world', flaggedIn: 'the standins view and every record of a drawn frame (standIn: true)' }],
        scene: scene.describe(),
        // The letters of a message at the distance it is read from, in the frame as it is drawn now: what the reading test sets.
        words: {
          letterHeightM: config.engine.wordsLetterHeightM,
          readDistanceM: config.messages.readDistanceM,
          capitalPxAtReadDistance: (config.engine.wordsLetterHeightM * format.width) / (2 * config.messages.readDistanceM * Math.tan((config.formats.captureFovDegrees * Math.PI) / 360)),
          fixedToScreen: false,
          // Whether the floating words are drawn now: not where the address or `setWords` turned them off.
          drawn: drawsWorld ? grey!.wordsShown : false,
        },
        graphics: renderer!.describe(),
        take: take ? { id: take.id, preset: take.preset ?? preset, seed: take.seed ?? scene.seed, inputs: take.inputs?.length ?? 0, frames: take.frames ?? null } : null,
        silentWorld: o.page.silentWorld,
        warnings: o.page.warnings.map((w) => ({ ...w })),
        notBuilt: notBuilt(),
      };
    },

    /** A format by its name in the config (preview, sceneStill, final) or a size in real pixels. */
    setFormat(f: string | { width: number; height: number; name?: string }): Record<string, unknown> {
      if (fillsWindow) throw new Error(`In ${mode} the drawing follows the window, so it takes no format. setFormat answers in capture and probe.`);
      let next: { name: string; width: number; height: number };
      if (typeof f === 'string') {
        if (f === 'preview') next = { name: f, width: config.formats.preview.width, height: config.formats.preview.height };
        else if (f === 'sceneStill') next = { name: f, width: config.formats.sceneStill.width, height: config.formats.sceneStill.height };
        else if (f === 'final') {
          const size = finalSize(config);
          if (!size) throw new Error(`film.finalResolution ("${config.film.finalResolution}") gives no size.`);
          next = { name: f, ...size };
        } else throw new Error(`"${f}" is not a format. The formats are: preview, sceneStill, final, or a size { width, height }.`);
      } else if (f && Number.isInteger(f.width) && Number.isInteger(f.height)) {
        next = { name: f.name ?? `${f.width}x${f.height}`, width: f.width, height: f.height };
      } else throw new Error('setFormat takes a format\'s name or a size { width, height } in whole pixels.');
      renderer!.setSize(next.width, next.height);
      format = next;
      buffersNew = true;
      fitToWindow();
      return { ...format };
    },

    setTier(name: string): Record<string, unknown> {
      firstEnding?.excludeDeparture();
      if (!isTierName(name)) throw new Error(`"${String(name)}" is not a tier. The tiers are: rough, preview, film.`);
      tier = name;
      return { name: tier, samples: tierSamples() };
    },

    setDiagnostic(name: string | null, group: string | null = null) {
      firstEnding?.excludeDeparture();
      return setDiagnostic(name, group);
    },

    /**
     * Turns the floating words off or on in the page, in capture mode: what `words=off` of the address does, at a
     * call. Off, a line of the list is counted and not drawn; the state is the same. The frames drawn after it
     * are without the words, or with them.
     */
    setWords(on: boolean): { words: boolean } {
      if (typeof on !== 'boolean') throw new Error('setWords takes true (the floating words are drawn) or false (they are not).');
      if (mode !== 'capture') throw new Error(`setWords holds in capture mode only; this page is in ${mode} mode, and the floating words are drawn.`);
      if (!drawsWorld) throw new Error('setWords turns the floating words of the world off and on; this page draws the test scene, which has none.');
      return { words: grey!.setWords(on, wordsNumbers(config.engine, config.clock.tickHz)) };
    },

    /** A take is a preset, a seed and a list of inputs. Loads everything its frames need before one is drawn. */
    async loadTake(t: Take): Promise<Record<string, unknown>> {
      firstEnding?.exclude();
      if (!t || typeof t !== 'object') throw new Error('loadTake takes a take: { preset, seed, inputs }.');
      const wantSeed = t.seed ?? config.seed;
      if (!Number.isInteger(wantSeed) || wantSeed < 0 || wantSeed > 0xffffffff) throw new Error(`A take's seed is a whole number from 0 to 4294967295; got ${String(t.seed)}.`);
      const wantPreset = t.preset ?? START_PRESET;
      if (!presets.some((p) => p.name === wantPreset)) throw new Error(`The take names the preset "${wantPreset}", which is not a preset. The presets are: ${presets.map((p) => p.name).join(', ')}.`);
      const inputs = t.inputs ?? [];
      if (!Array.isArray(inputs)) throw new Error('A take\'s inputs are a list.');
      let lastTick = -1;
      inputs.forEach((input, i) => {
        if (!input || !Number.isInteger(input.tick) || input.tick < 0) throw new Error(`Input ${i} of the take has no tick number (a whole number, 0 or more).`);
        if (input.tick < lastTick) throw new Error(`Input ${i} of the take is at tick ${input.tick}, before the input ahead of it (${lastTick}): the list is in tick order.`);
        lastTick = input.tick;
      });
      if (t.frames !== undefined && (!Number.isInteger(t.frames) || t.frames < 1)) throw new Error(`A take's frame count is a whole number, 1 or more; got ${String(t.frames)}.`);
      if (drawsWorld) {
        // The take's state: made anew from its preset and seed, with its inputs as the whole list.
        startRun(wantSeed, wantPreset, 'take');
        run!.add(inputs as WrittenInput[]);
      } else if (wantSeed !== scene.seed) {
        standIn = await o.loadStandIn(wantSeed);
        scene = standIn.scene;
      }
      preset = wantPreset;
      clock.reset();
      clock.step(0);
      inputsRun = 0;
      const id = await sha256Hex(JSON.stringify({ preset: wantPreset, seed: wantSeed, inputs, frames: t.frames ?? null }));
      take = { preset: wantPreset, seed: wantSeed, inputs, frames: t.frames, id };
      if (drawsWorld) {
        showWorld();
        return { id, preset: wantPreset, presetBuilt: presetLacks(wantPreset) === null, presetLacks: presetLacks(wantPreset), seed: wantSeed, inputs: inputs.length, inputsHandled: inputs.length, frames: t.frames ?? null, standIn: scene.standIn, scene: scene.name };
      }
      return {
        id,
        preset: wantPreset,
        presetBuilt: false,
        presetLacks: 'The page draws the heavy test scene, which no preset changes.',
        seed: wantSeed,
        inputs: inputs.length,
        inputsHandled: 0,
        frames: t.frames ?? null,
        standIn: true,
        scene: scene.name,
        note: `${NOT_BUILT.walker} ${NOT_BUILT.performer}`,
      };
    },

    /** Draws one clean frame of the take and resolves when it is drawn. Time is the frame index over clock.captureFps. */
    async frame(index: number): Promise<Record<string, unknown>> {
      firstEnding?.exclude();
      if (!take) throw new Error('No take is loaded: call loadTake(take) before frame(index).');
      const tick = clock.tickOfFrame(index);
      if (take.frames !== undefined && index >= take.frames) throw new Error(`The take holds ${take.frames} frames; frame ${index} is past its end.`);
      // The world's frame is drawn from the state at its tick, reached from the take's start by its inputs: in any order, the same state.
      if (run) run.goTo(tick);
      await modelsSettled();
      const record = drawAt(index / config.clock.captureFps, { kind: 'frame', index, tick, take: take.id });
      // The stand-in parts of this frame's own list, against the page's copy of its opening list (./record-list.ts,
      // standInsOfDraw): read from the drawer in the same step as the draw, before the sum is awaited.
      const standIns = drawsWorld ? await frameLists.ofDraw(grey!) : null;
      if (standIns !== null) record.standInsOfDraw = standIns;
      return record;
    },

    /**
     * Draws the still of a view of `views`. Until the world stands, every view is the stand-in scene, flagged.
     * `at.tick` takes another tick of the view's own state in capture mode: the world made anew from the state's
     * preset, at the tick given in place of the state's. For choosing a tick; the record says which was asked for
     * and whether it is the state's, and a still at another tick is a working one, never the view's judged one.
     * The record of a still of the world, like that of a frame of it, names in `modelsLeftOut` each built model of
     * the list that the picture does not hold, with the reason ({ file, node?, why }); a picture that holds them all
     * names none. Beside it, `lookLeftOut` names what the look left out for itself: a part it draws no surface for ({ part, piece?, why }), or a file it could not load ({ file, why }): the
     * model that wears it is drawn, in what the look gave it first. A still that sits beside a picture (a view whose `beside` names a key of the config) is drawn without
     * the walker's hands, tools and messages, and its record names in `handsLeftOut` the parts left out, how many lines of
     * words, why, and in `waiting` the parts of the hands' folder that stay because they are not on the walker
     * (they wait on a post or a hook, or lie in the world); every other still carries null there. Where a folder hands in the place of the light the
     * walker carries, the record says in `carriedLight` where it stands and how the place was found: in a still
     * beside a picture on a walker standing at the camera's place in plan, in every other from the state.
     */
    async still(view: string, at: { tick?: number } = {}): Promise<Record<string, unknown>> {
      firstEnding?.exclude();
      if (!viewNames().includes(view)) throw new Error(`"${String(view)}" is not a view. The views are: ${viewNames().join(', ')}.`);
      if (at === null || typeof at !== 'object' || Array.isArray(at)) throw new Error('still(view, at) takes `at` as { tick }, or nothing.');
      const strange = Object.keys(at).filter((key) => key !== 'tick');
      if (strange.length > 0) throw new Error(`still(view, at) knows \`tick\` alone, and was given: ${strange.join(', ')}.`);
      const asked = at.tick === undefined ? null : at.tick;
      if (asked !== null) {
        if (!Number.isInteger(asked) || asked < 0) throw new Error(`still(view, { tick }) takes a whole number of 0 or more for the tick, and was given ${String(asked)}.`);
        if (!drawsWorld) throw new Error('still(view, { tick }) takes a tick of the world: this page draws the heavy test scene, which has no state.');
        if (mode !== 'capture') throw new Error('still(view, { tick }) answers in capture mode only: a page that follows a clock keeps its own run.');
      }
      const own = view === 'testscene';
      if (drawsWorld) {
        if (own) throw new Error('The view "testscene" is the heavy test scene\'s own: open the page with scene=testscene to draw it.');
        // A judged view is drawn from its own camera, as world/layout.json carries it for the picture it is set beside.
        const camera = seam!.viewCameras?.cameras[view] ?? null;
        const lacks = seam!.viewCameras?.without[view] ?? null;
        // And of the world in the state its picture shows, where the view names one (`views.<view>.state`): made
        // anew from the state's preset with the config's seed and no inputs, at the state's tick. No still is
        // drawn of another state in its place: a state that cannot be reached stops the still, in words.
        const unread = seam!.viewCameras?.statesWithout[view] ?? null;
        if (unread) throw new Error(`The state of the view "${view}" cannot be read: ${unread} (views.${view}.state of the config: { preset, tick }).`);
        // Only where the page draws on request: a page that follows a clock keeps its own run under its loop.
        const state = mode === 'capture' ? seam!.viewCameras?.states[view] ?? null : null;
        if (state) {
          if (!presets.some((p) => p.name === state.preset)) throw new Error(`The view "${view}" names the preset "${state.preset}" for its state, which is not a preset. The presets are: ${presets.map((p) => p.name).join(', ')}.`);
          const why = presetLacks(state.preset);
          if (why !== null) throw new Error(`The view "${view}" names the preset "${state.preset}" for its state, which is not built: ${why}`);
        }
        if (asked !== null && !state) throw new Error(`The view "${view}" names no state: a tick is taken from the preset of a view's state, and this view has none.`);
        // A still beside no picture may name the place it is taken from (`views.<view>.place`): a walker stands
        // there, and the still is his eyes, his hands and tools and his light. Like the state, only where the page draws on request.
        const placeUnread = seam!.viewCameras?.placesWithout?.[view] ?? null;
        if (placeUnread) throw new Error(`The place of the view "${view}" cannot be read: ${placeUnread} (views.${view}.place of the config: { ofView }, or { p: [x, z], lookAt: [x, y, z] }, or the two by the layout's names: { pathStop: { area, stop }, lookAtSolid: { area, name } }).`);
        const place = mode === 'capture' ? seam!.viewCameras?.places?.[view] ?? null : null;
        const pageRun = run;
        const pageKind = runKind;
        viewCamera = camera;
        // A still that sits beside a picture is drawn without the walker's hands, tools and messages, and its record names them.
        handsOut = seam!.viewCameras?.handsLeftOut?.includes(view) ?? false;
        // A still beside no picture shows the things of its view's own unit held up, where that unit's folder knows how.
        shows = mode === 'capture' && !handsOut ? seam!.viewCameras?.ownUnits?.[view] ?? null : null;
        try {
          if (state) {
            startRun(config.seed, state.preset, 'still');
            run!.goTo(asked ?? state.tick);
          }
          if (handsOut) {
            // The walker whose light the still is lit by stands at the still's own camera, and faces as it looks.
            const eyes = camera ? eyesLookingAt(camera.p, camera.lookAt) : seam!.picture(run!.state).eyes;
            standing = lightWalkerOf(seam!.viewCameras, view, eyes, yawOf(eyes.q), headingOf);
          } else if (place) {
            // Where the place leaves the spot or the look to the state, the state's own walker gives it.
            const own = seam!.picture(run!.state);
            const [x, z] = place.at ?? [(own.walker?.feet ?? own.eyes.p)[0], (own.walker?.feet ?? own.eyes.p)[2]];
            const yawDeg = place.look === null ? yawOf(own.eyes.q) : 'along' in place.look ? headingOf(place.look.along[0], place.look.along[1]) : headingOf(place.look.point[0] - x, place.look.point[2] - z);
            stood = { x, z, yawDeg };
            placeLook = place.look !== null && 'point' in place.look ? place.look.point : null;
          }
          await modelsSettled();
          // A look of a part (the address has the part and the mark of a look): the camera is turned to the part
          // and brought to where the part fills the picture. The state of the world is the view's, untouched.
          const lookOf = lookAsked ? lookOfPart(camera) : undefined;
          if (lookOf && lookOf.camera) viewCamera = lookOf.camera;
          const feet = stood ? seam!.picture(run!.state, leaves()).stoodAt : undefined;
          const held = shows !== null ? seam!.picture(run!.state, leaves()).heldUp : undefined;
          const where = camera
            ? `From the camera of ${camera.key} in area ${camera.area} of the layout.`
            : stood
              ? `From the eyes of a walker who stands at the view's place (x ${stood.x}, z ${stood.z}, facing ${stood.yawDeg} degrees), ${config.walk.eyeHeightM} m over the floor there${placeLook ? `, looking at the point ${JSON.stringify(placeLook)}` : ', looking straight ahead'}; the hands, the tools and the light are his.`
              : `The camera of the view "${view}" is not built${lacks ? ` (${lacks})` : ''}: from the walker's eyes.`;
          const record = drawAt(secondsNow(), {
            kind: 'still',
            view,
            tick: tickNow(),
            standIn: scene.standIn,
            standsInFor: null,
            camera,
            state,
            // The tick asked for in place of the state's, and whether it is the state's own: null where none was asked.
            tickAsked: asked,
            ofState: state ? asked === null || asked === state.tick : null,
            note: state
              ? asked === null || asked === state.tick
                ? `${where} The world in the state the view names: the preset "${state.preset}" with the config's seed and no inputs, at tick ${state.tick}.`
                : `${where} NOT the state the view names: the preset "${state.preset}" with the config's seed and no inputs, at tick ${asked}, the tick asked for; the view's state is at tick ${state.tick}. A working still, never the view's judged one.`
              : `${where} The view "${view}" names no state: this is the world at the tick it stands at.`,
            ...(lookOf === undefined ? {} : { look: lookOf.says }),
            // The place the still is taken from, where the view names one: the walker who stands there, his feet, and the point he looks at.
            ...(stood ? { place: { ...place, standing: stood, feet, lookAt: placeLook } } : {}),
            // What is drawn held up into the walker's own view in place of how the state has it, with the reason; left out where nothing is.
            ...(held === undefined ? {} : { heldUp: { slots: held, unit: shows, why: HELD_UP } }),
            // What of the hands' folder the still does not hold, with the reason; null where the view draws them.
            handsLeftOut: handsOut ? { ...seam!.picture(run!.state, leaves()).handsLeftOut, why: HANDS_OUT } : null,
            // Where the carried light stands in the still, and how its place was found; left out where no folder hands one in.
            ...carriedLightOf(seam!.picture(run!.state, leaves()).carriedLight, seam!.picture(run!.state, leaves()).carriedBy, held !== undefined),
          });
          // What the drawer itself drew from: its camera's place and turn and the height of its view, read back from it.
          return Object.assign(record, { drawnFrom: grey!.cameraNow() });
        } finally {
          viewCamera = null;
          handsOut = false;
          standing = null;
          stood = null;
          placeLook = null;
          shows = null;
          // The page's own run stands again, at its own tick: the still of a view moves nothing of it.
          if (state) {
            run = pageRun;
            runKind = pageKind;
            grey!.seed = pageRun ? pageRun.seed : seed;
          }
        }
      }
      return drawAt(clock.seconds, {
        kind: 'still',
        view,
        tick: clock.tick,
        standIn: true,
        standsInFor: own ? null : view,
        note: own ? 'The heavy test scene of Phase 0.' : `The view "${view}" is not built: its camera, state and tick are the world's. This is the heavy test scene standing in, at its own camera.`,
      });
    },

    /**
     * Enters an immersive session through WebXR with the page's own renderer; from its first frame what it tracks
     * makes the ticks and the world is drawn into it. The page's button calls this from a press; the tests call it.
     */
    enterHeadset(): Promise<Record<string, unknown>> {
      return enterHeadset();
    },

    /**
     * Sets what a frame of a session spares on this page (the lead's ruling SS-28 of Dec 15, 2026, row 4): of
     * `farLimitM`, `shadowEveryFrames` and `mirror` the ones named, as the keys engine.headsetFarLimitM,
     * engine.headsetShadowEveryFrames and engine.headsetMirror hold them; the rest stays. Answers the values in
     * force. A test's and a helper's: the page calls it nowhere.
     */
    spareHeadset(to: SpareSet): Record<string, unknown> {
      firstEnding?.exclude();
      return spareHeadset(to);
    },

    /**
     * What the eyes of the session hold after its next frame, read from the session's layer: for each eye its
     * part of the layer, how many of its pixels were drawn, and a number that differs where the pixels differ.
     * A pixel is drawn where it does not hold the colour of the layer's clear: that frame is drawn twice, over
     * two clears, so that a pixel drawn black is told from one that nothing drew (./eye-drawn.ts). Beside the
     * passes that frame was made of, `cover` says what was laid over the eyes: the name of its pass, the strength
     * the shader was handed and the colour; null where the frame laid none.
     */
    headsetEyes(): Promise<Record<string, unknown>> {
      if (!session) throw new Error('No session runs: enterHeadset() first.');
      return new Promise((resolve) => eyesAsked.push(resolve));
    },

    /** Leaves the session entered by enterHeadset(). */
    async leaveHeadset(): Promise<Record<string, unknown>> {
      return door.leave();
    },

    step(ticks: number): Record<string, unknown> {
      firstEnding?.exclude();
      clock.step(ticks);
      return { tick: tickNow(), seconds: secondsNow() };
    },

    /** The state as plain data at the current tick. */
    state(): Record<string, unknown> {
      if (run) {
        // Where the drawing of this tick is refused, the state is given all the same, with the fault beside it;
        // whether a stand-in is drawn is then not known, since no list was taken for this tick.
        const fault = faultNow() ?? stoppedBy;
        return {
          tick: run.tick,
          seconds: secondsNow(),
          followsRealTime: clock.followsRealTime,
          seed: run.seed,
          preset: run.preset,
          presetBuilt: presetLacks(run.preset) === null,
          presetLacks: presetLacks(run.preset),
          scene: scene.name,
          standIn: fault ? null : scene.standIn,
          inputsRun: run.inputCount,
          ...seam!.plain(run.state),
          ...(fault ? { fault } : {}),
        };
      }
      return {
        tick: clock.tick,
        seconds: clock.seconds,
        followsRealTime: clock.followsRealTime,
        seed: scene.seed,
        preset,
        scene: scene.name,
        standIn: true,
        walker: null,
        hands: null,
        mechanisms: null,
        creatures: null,
        messages: null,
        escape: null,
        inputsRun,
        notBuilt: [NOT_BUILT.walker],
        ...(stoppedBy ? { fault: stoppedBy } : {}),
      };
    },

    /** Runs a list of inputs, each at its tick number. With no walker yet, the clock is stepped to each tick and no input is handled. */
    inputs(list: { tick: number; [k: string]: unknown }[]): Record<string, unknown> {
      firstEnding?.exclude();
      if (run) {
        // Each input holds from its tick: the state is stepped to that tick, and the ticks after it are made with it.
        const written = checkWritten(list, run.tick, 'The inputs');
        clock.step(0);
        run.add(written);
        for (const input of written) run.goTo(input.tick);
        return { ran: written.length, handled: written.length, unhandled: 0, tick: run.tick, seconds: secondsNow(), placeholder: false };
      }
      if (!Array.isArray(list)) throw new Error('inputs takes a list of inputs, each with its tick number.');
      let lastTick = clock.tick;
      list.forEach((input, i) => {
        if (!input || !Number.isInteger(input.tick) || input.tick < 0) throw new Error(`Input ${i} has no tick number (a whole number, 0 or more).`);
        if (input.tick < lastTick) throw new Error(`Input ${i} is at tick ${input.tick}, and the clock is already at tick ${lastTick}: an input cannot run in the past.`);
        lastTick = input.tick;
      });
      for (const input of list) {
        clock.step(input.tick - clock.tick);
        inputsRun += 1;
      }
      return { ran: list.length, handled: 0, unhandled: list.length, tick: clock.tick, seconds: clock.seconds, placeholder: true, reason: NOT_BUILT.performer };
    },

    /** The take's sound events, for `npm run mix`. None exists yet. */
    events(): Record<string, unknown> {
      if (run) {
        // Of a take whose length is known, every tick to its end is made first, and the run is put back where it stood.
        if (take?.frames !== undefined) {
          const here = run.tick;
          run.goTo(Math.max(here, clock.tickOfFrame(take.frames - 1)));
          run.goTo(here);
        }
        return { placeholder: false, take: take?.id ?? null, through: run.madeThrough, events: run.events(), sound: NOT_BUILT.sound };
      }
      return { placeholder: true, take: take?.id ?? null, events: [], reason: NOT_BUILT.sound };
    },

    /** The film: frame count, shots, key frames. Not built: no number is given. */
    film(): Record<string, unknown> {
      return { placeholder: true, frameCount: null, fps: config.film.fps, shots: [], keyFrames: [], reason: NOT_BUILT.film };
    },

    /** The camera and shot of a frame of the film, without drawing. Not built. */
    filmState(frame: number): Record<string, unknown> {
      if (!Number.isInteger(frame) || frame < 0) throw new Error(`A frame index is a whole number, 0 or more; got ${String(frame)}.`);
      return { placeholder: true, frame, camera: null, shot: null, reason: NOT_BUILT.film };
    },

    // Beside the architecture's members, for the helper commands in tools/lib/capture.mjs:

    /** The last drawn frame as 8-bit RGB, rows from the top, in base64, with its record. Capture mode only. */
    pixels(): { base64: string; width: number; height: number; record: Record<string, unknown> | null } {
      if (!lastRgb) throw new Error(mode === 'capture' ? 'Nothing is drawn yet: call frame(index) or still(view) first.' : 'pixels() answers in capture mode only.');
      return { base64: toBase64(lastRgb), width: renderer!.width, height: renderer!.height, record: lastRecord };
    },

    /** The stand-in scene's own calls. They go when the world stands. */
    testscene: {
      pieces: () => (drawsWorld && showWorld(), scene.piecesDocument()),
      /** Each part the list holds as it stands, stand-in or built, with the ball it fills as drawn now (src/core/standins.ts, partsOfList). None in the heavy test scene. */
      parts: () => (drawsWorld ? (showWorld(), grey!.partsOfList()) : []),
      describe: () => (drawsWorld && showWorld(), scene.describe()),
    },
  };

  (window as unknown as { showcase: typeof showcase }).showcase = showcase;

  const statsEl = document.getElementById('stats');
  const say = (text: string) => {
    if (stats && statsEl) {
      statsEl.hidden = false;
      statsEl.textContent = text;
    }
  };

  if (!fillsWindow) window.addEventListener('resize', fitToWindow);

  if (mode === 'capture') {
    clock.step(0);
    // Everything a frame needs is loaded before one is drawn: the first draw compiles every program.
    showcase.ready = Promise.resolve().then(() => showcase.info());
    return;
  }

  if (mode === 'probe') {
    const el = document.getElementById('probe');
    const run = async () => {
      clock.step(0);
      const times: number[] = [];
      const frames = config.engine.probeFramesCount;
      for (let i = 0; i < frames + 2; i += 1) {
        const watch = stopwatch();
        drawAt(i / config.clock.captureFps, { kind: 'probe', index: i });
        // Reading one pixel back makes the graphics side finish the frame before the watch is read.
        const gl = renderer!.renderer.getContext();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        if (i >= 2) times.push(watch());
        await new Promise((r) => requestAnimationFrame(() => r(null)));
      }
      times.sort((a, b) => a - b);
      const g = renderer!.describe();
      const software = /swiftshader|llvmpipe|software/i.test(g.renderer);
      const lines = [
        'Swamp Temple Expedition: probe',
        `drawn by: ${g.renderer}${software ? ' (software: not a graphics card)' : ''}`,
        `scene: ${scene.name} (${scene.standIn ? 'stand-in' : 'no stand-in in it'}), ${renderer!.width}x${renderer!.height}, tier ${tier} (${tierSamples()} sample${tierSamples() === 1 ? '' : 's'})`,
        `frames measured: ${times.length}`,
        `seconds a frame: median ${times[Math.floor(times.length / 2)].toFixed(4)}, best ${times[0].toFixed(4)}, worst ${times[times.length - 1].toFixed(4)}`,
        `frames a second (median): ${(1 / times[Math.floor(times.length / 2)]).toFixed(1)}`,
        ...hostLines(host()),
        `commit: ${o.build.commit ?? 'unknown'}`,
      ];
      if (el) {
        el.hidden = false;
        el.textContent = lines.join('\n');
      }
      return showcase.info();
    };
    showcase.ready = run();
    return;
  }

  // live and autopilot: the ticks follow real time in whole ticks; a slow machine runs slow and never skips.
  // The drawing fills the window. When the window's size has rested, the buffers are made anew at that size.
  clock.resume();
  const takeAsked = mode === 'autopilot' && drawsWorld ? params.get(TAKE_WORD) : null;
  /** Fetches the take the address names from the site's own files and has autopilot play it. A fault is said, and the walker stands. */
  const playHanded = async (file: string): Promise<void> => {
    handed.file = file;
    try {
      if (!isSiteTake(file)) throw new Error('it is no path of a file of the site (plain names with a slash between, ending in .json, or in .json.gz for a packed file)');
      const answer = await fetch(new URL(file, window.location.href));
      if (!answer.ok) throw new Error(`the site answered ${answer.status}`);
      // A plain file or one packed with gzip, told by its bytes: the take inside is the same.
      const bytes = new Uint8Array(await answer.arrayBuffer());
      handed.packed = isPacked(bytes);
      handed.bytes = bytes.length;
      let read: { take?: Take };
      try {
        read = JSON.parse(await textOfTake(bytes)) as { take?: Take };
      } catch (e) {
        throw new Error((e as Error).message.startsWith('it is packed') ? (e as Error).message : `it is no JSON (${(e as Error).message})`);
      }
      if (!read || typeof read !== 'object' || !read.take) throw new Error('it holds no take (a file as npm run perform and npm run walk write it has one under "take")');
      const end = endOfTake(read.take, (index) => clock.tickOfFrame(index));
      if (end === null) throw new Error('its take names no count of frames and holds no input at a tick, so it has no end');
      await showcase.loadTake(read.take);
      handed.endTick = end;
      handed.loaded = true;
      // loadTake stops the clock at the take's start; autopilot follows real time from there.
      clock.resume();
    } catch (e) {
      handed.fault = `The take "${file}" is not played: ${(e as Error).message}.`;
      note(handed.fault);
    }
  };
  if (mode === 'autopilot' && takeAsked === null) note(notBuilt().performer);
  if (drawsWorld && seam!.drawings.length === 0) note(notBuilt().things);
  drawAt(0, { kind: 'live' });
  if (o.firstPicture?.stands && renderer!.lost) o.firstPicture.pictureLost();
  countShown();
  window.addEventListener('resize', afterRest(() => void fillWindow(), config.engine.windowResizeRestMs));
  // The real time from one shown frame to the next, for the stats line only: it never reaches the state or a pixel.
  const shownTimer = shownFrameTimer();
  const startHold = new StartHold(o.covered);
  const prepareLoading = loadingProgress(() => grey!.modelFiles(), () => grey!.prepareModels());
  let startPending = true;
  const visibleTime = mode === 'live' && drawsWorld ? visibleWalkTime(document, displayLife.signal) : null;
  const stop = followDisplay((elapsed) => {
    // While a session runs its own frames beat the ticks and draw: the flat view rests.
    if (session) return;
    const seconds = pictureTime(false, elapsed);
    if (seconds === null) return;
    shownTimer.passed(elapsed);
    const walking = visibleTime ? visibleTime(seconds) : seconds;
    if (walking === null) return;
    walkModels?.frame(walking);
    // The walk holds its start while the page covers the scene (the loading line stands; ./loading.ts, StartHold):
    // nothing happens to a walker who sees nothing. No tick runs and the device hears no mouse, as under a pause
    // (./pause.ts). Let go, the device hears again unless a pause holds the clock meanwhile.
    const waits = startHold.frame();
    if (waits && desktop) desktop.held = startHold.held || !clock.followsRealTime;
    // The page's own frame follows in its one line, as it stood. While the walk waits the time handed to it is
    // nought: the clock then runs no tick and carries nothing over (../core/clock.ts, follow).
    elapsed = waits ? 0 : walking;
    elapsed = pause.flatSeconds(elapsed);
    const ran = clock.follow(elapsed, catchUp.most);
    if (ran > 0 || clock.followsRealTime) {
      // The models and sheets settle without another draw. Use the cover just polled, not waits alone:
      // the first uncovered frame still waits. Once settled, draw even under cover for firstFrameAfter.
      let drawing = false;
      try {
        if (waits && startHold.held && startPending && mode === 'live' && drawsWorld) {
          const tick = tickNow();
          const keeping = keepLoadingFrame({ mode, drawsWorld, covered: startHold.held, pending: startPending, buffersNew, tick });
          // A resize or restore also prepares the arrivals, in drawAt itself. Remember them but don't lay twice.
          if (keeping || (buffersNew && tick === 0)) prepareLoading(keeping);
          if (keeping) return;
        }
        drawing = true;
        const first = o.firstPicture?.stands ? o.firstPicture : null;
        const returning = first?.waitingForPicture;
        const checkedByDraw = buffersNew;
        drawAt(secondsNow(), { kind: mode }, visitorMode);
        if (first) {
          if (renderer!.lost || renderer!.givenBacks !== graphics.givenBacks) first.pictureLost();
          else if (returning) {
            // A press or event may have noticed a loss before the loop sampled it.
            if (!checkedByDraw) renderer!.checkGraphics();
            if (!renderer!.lost) first.pictureDrawn();
          }
        }
      } catch (e) {
        // A frame the graphics side refused is never shown as if it were whole: the drawing stops and says why.
        // What was drawn last stays on the canvas under the notice; state() names the fault from here on.
        stop();
        displayLife.abort();
        stoppedBy = faultOf(e, tickNow());
        grey?.stopAhead();
        o.fail(`Swamp Temple Expedition stopped drawing. ${(e as Error).message}`);
        if (!drawing) return;
      }
      countShown();
      const sinceShown = shownTimer.shown();
      askAheadAfterDraw();
      // The time given is the display's own: from the frame shown before this one to this one. Timing the
      // call that hands a frame over would read a few milliseconds also where the drawing takes seconds.
      if (stats) say(`${mode} · tick ${tickNow()} · ${tier} · ${renderer!.width}x${renderer!.height} · ${renderer!.lastFrame.calls} draws · ${renderer!.lastFrame.triangles} triangles · ${shownFrameText(sinceShown)} · ${drawsWorld ? `the world, grey: ${grey!.standInParts().length} stand-in parts` : 'stand-in scene'}${handed.file === null ? '' : ` · ${handedText(handed, tickNow())}`}`);
    }
  });
  // Ready once the built models that stand at the start are loaded, and the take that was handed in, where one was.
  const initialModels = modelsSettled();
  if (mode === 'live' && drawsWorld) {
    // Observe both outcomes without replacing the promise that passes failures on to the page.
    const settled = () => { startPending = false; };
    void initialModels.then(settled, settled);
  }
  showcase.ready = initialModels.then(() => (takeAsked === null ? undefined : playHanded(takeAsked))).then(() => showcase.info());
}
