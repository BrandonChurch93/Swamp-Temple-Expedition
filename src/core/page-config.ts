// The cut of the config that the page carries (the lead's item 6, Dec 2, 2026). The built site holds only
// what the page reads: these keys and nothing else of config/showcase.json. No note, no quoted words, no
// address. The whole config is checked where the whole file can be read: at build time (vite.config.ts,
// which fails the build on any startup failure), in the tools and in the tests.
//
// A key the cut lacks cannot be read in silence: PageConfig has no open keys, so the code does not
// type-check; cutForPage() fails the build when the config lacks a key of the cut; and the page reads the
// cut through strict(), which throws on a key that is not there instead of answering undefined.

export interface PageConfig {
  name: string;
  seed: number;
  /** The browser feature a headset session needs; the page asks whether it is allowed to it (src/capture/host.ts). */
  host: { xrCheck: string };
  clock: { tickHz: number; physicsSubsteps: number; captureFps: number; maxCatchUpTicks: number };
  formats: {
    preview: { width: number; height: number; fps: number };
    sceneStill: { width: number; height: number };
    /** The caps of the drawing buffer where the drawing fills the window (live and autopilot). */
    window: { maxPixelRatio: number; maxPixels: number };
    captureFovDegrees: number;
  };
  tiers: { rough: { samples: number }; preview: { samples: number }; film: { samples: number } };
  film: { fps: number; shutterDegrees: number; finalResolution: string };
  walk: { eyeHeightM: number; bodyWidthM: number; turn: { headset: string; snapDegrees: number; smoothDegreesPerSecond: number } };
  messages: { readDistanceM: number; headsetLineLowestM: number; headsetLineHighestM: number; headsetLineDropM: number };
  /** The engine's own numbers (addendum 005, rule 23). */
  engine: {
    standInGreyMiddle01: number;
    standInGreyUp01: number;
    standInGreyRight01: number;
    standInGreyBack01: number;
    standInGreyWater01: number;
    standInRigGreyShare01: number;
    standInRoundSidesCount: number;
    cameraNearM: number;
    cameraFarM: number;
    desktopMouseDegreesPerPixel: number;
    desktopPitchLimitDegrees: number;
    desktopLoweredHeadM: number;
    desktopHandSideM: number;
    desktopHandDownM: number;
    desktopHandNearM: number;
    desktopHandFarM: number;
    desktopHandWheelStepM: number;
    desktopHandRestDownM: number;
    desktopHandRestNearM: number;
    windowResizeRestMs: number;
    probeFramesCount: number;
    wordsLetterHeightM: number;
    wordsColourRed01: number;
    wordsColourGreen01: number;
    wordsColourBlue01: number;
    wordsShadowReachLetterHeights: number;
    wordsShadowDropLetterHeights: number;
    wordsShadowStrength01: number;
    wordsShadowSpreadTimes: number;
    wordsStrongerShadow01: number;
    wordsStrongerShadowWholeAtGround01: number;
    wordsStrongerShadowStrength01: number;
    wordsStrongerShadowSpreadTimes: number;
    wordsStrongerShadowReachLetterHeights: number;
    wordsStrongerShadowSoftTimes: number;
    wordsStrongerLeastPx: number;
    wordsPictureLetterHeightPx: number;
    wordsPictureMaxWidthPx: number;
    wordsSheetSharperSteps: number;
    wordsFadeInSeconds: number;
    wordsFadeOutSeconds: number;
    headsetStickDeadZone01: number;
    headsetSnapStick01: number;
    headsetGripClosed01: number;
    /** The greatest strength of the set-back's sign in a headset's session, as a share of the flat page's own (src/core/session-flash.ts). */
    headsetFlashStrength01: number;
    /** The end of the walk in a headset's session (src/capture/ending.ts, SessionEnding; ./ending-session.ts): the hold that starts it again, when its line is laid anew, and the dark of the start-again. */
    headsetAgainHoldSeconds: number;
    headsetEndingAwayDegrees: number;
    headsetEndingAwaySeconds: number;
    headsetAgainDarkSeconds: number;
    /** The buttons of a session (src/capture/headset.ts): the speed the head is lowered by, the read and the margin of the lift, how long a higher head is held before the lift comes down, and how long the line of the turn stands. */
    headsetLowerMps: number;
    headsetLiftSeconds: number;
    headsetLiftMarginM: number;
    headsetLiftBackSeconds: number;
    headsetTurnLineSeconds: number;
    /** What a frame of a session spares (./session-spare.ts): the far limit of the models, how often the sun's shadow map is drawn, whether the water's mirror is drawn, whether the lighter files of a session are drawn. */
    headsetFarLimitM: number;
    headsetShadowEveryFrames: number;
    headsetMirror: number;
    headsetLighterModels: number;
    /** What a frame of a session spares under the roof (./session-spare-roof.ts): the far limit of the models in a room, whether the mirror of a room's water is drawn. */
    headsetRoomFarLimitM: number;
    headsetRoomMirror: number;
    /** How many megabytes of whole frames a page at rest keeps (src/core/sampler.ts, keptFrames). */
    windowKeptFramesMostMb: number;
  };
  /** The units by id, with the one fact of each that the page reads. */
  units: Record<string, { lookSample: boolean }>;
  /** The names of the views. */
  views: string[];
}

/** What the page is handed at build time: the cut, and what the whole config's check found. */
export interface PageData {
  config: PageConfig;
  /** The warnings of the startup check, made at build time over the whole config. */
  warnings: { code: string; message: string }[];
  /** True where the build has no sound packs: the world is silent, and that is not a failure. */
  silentWorld: boolean;
  /** The sha256 of the two world files as they stood at build time; null where one was missing. */
  hashes: { layout: string | null; inventory: string | null };
  /** The still of the first view: the path under the public folder that the config's `page.still` names; null where it names none (src/build/page-still.ts). */
  still: string | null;
  /** The lines of the first view's Credits, cut from CREDITS.md at build time (src/build/credits.ts). */
  credits: string[];
}

/**
 * The smallest side a picture may have, in pixels (src/core/renderer.ts refuses a smaller one).
 * No setting: it is the bound below which a size is a slip of the hand and no picture, and nothing of the experience turns on it.
 */
export const SMALLEST_SIDE = 16;

/** The keys of the cut that hold one value, by their path, with the type each must have. */
export const PAGE_PATHS: Record<string, 'number' | 'string'> = {
  name: 'string',
  seed: 'number',
  'host.xrCheck': 'string',
  'clock.tickHz': 'number',
  'clock.physicsSubsteps': 'number',
  'clock.captureFps': 'number',
  'clock.maxCatchUpTicks': 'number',
  'formats.preview.width': 'number',
  'formats.preview.height': 'number',
  'formats.preview.fps': 'number',
  'formats.sceneStill.width': 'number',
  'formats.sceneStill.height': 'number',
  'formats.window.maxPixelRatio': 'number',
  'formats.window.maxPixels': 'number',
  'formats.captureFovDegrees': 'number',
  'tiers.rough.samples': 'number',
  'tiers.preview.samples': 'number',
  'tiers.film.samples': 'number',
  'film.fps': 'number',
  'film.shutterDegrees': 'number',
  'film.finalResolution': 'string',
  'walk.eyeHeightM': 'number',
  'walk.bodyWidthM': 'number',
  'walk.turn.headset': 'string',
  'walk.turn.snapDegrees': 'number',
  'walk.turn.smoothDegreesPerSecond': 'number',
  'messages.readDistanceM': 'number',
  'messages.headsetLineLowestM': 'number',
  'messages.headsetLineHighestM': 'number',
  'messages.headsetLineDropM': 'number',
  'engine.standInGreyMiddle01': 'number',
  'engine.standInGreyUp01': 'number',
  'engine.standInGreyRight01': 'number',
  'engine.standInGreyBack01': 'number',
  'engine.standInGreyWater01': 'number',
  'engine.standInRigGreyShare01': 'number',
  'engine.standInRoundSidesCount': 'number',
  'engine.cameraNearM': 'number',
  'engine.cameraFarM': 'number',
  'engine.desktopMouseDegreesPerPixel': 'number',
  'engine.desktopPitchLimitDegrees': 'number',
  'engine.desktopLoweredHeadM': 'number',
  'engine.desktopHandSideM': 'number',
  'engine.desktopHandDownM': 'number',
  'engine.desktopHandNearM': 'number',
  'engine.desktopHandFarM': 'number',
  'engine.desktopHandWheelStepM': 'number',
  'engine.desktopHandRestDownM': 'number',
  'engine.desktopHandRestNearM': 'number',
  'engine.windowResizeRestMs': 'number',
  'engine.probeFramesCount': 'number',
  'engine.wordsLetterHeightM': 'number',
  'engine.wordsColourRed01': 'number',
  'engine.wordsColourGreen01': 'number',
  'engine.wordsColourBlue01': 'number',
  'engine.wordsShadowReachLetterHeights': 'number',
  'engine.wordsShadowDropLetterHeights': 'number',
  'engine.wordsShadowStrength01': 'number',
  'engine.wordsShadowSpreadTimes': 'number',
  'engine.wordsStrongerShadow01': 'number',
  'engine.wordsStrongerShadowWholeAtGround01': 'number',
  'engine.wordsStrongerShadowStrength01': 'number',
  'engine.wordsStrongerShadowSpreadTimes': 'number',
  'engine.wordsStrongerShadowReachLetterHeights': 'number',
  'engine.wordsStrongerShadowSoftTimes': 'number',
  'engine.wordsStrongerLeastPx': 'number',
  'engine.wordsPictureLetterHeightPx': 'number',
  'engine.wordsPictureMaxWidthPx': 'number',
  'engine.wordsSheetSharperSteps': 'number',
  'engine.wordsFadeInSeconds': 'number',
  'engine.wordsFadeOutSeconds': 'number',
  'engine.headsetStickDeadZone01': 'number',
  'engine.headsetSnapStick01': 'number',
  'engine.headsetGripClosed01': 'number',
  'engine.headsetFlashStrength01': 'number',
  'engine.headsetAgainHoldSeconds': 'number',
  'engine.headsetEndingAwayDegrees': 'number',
  'engine.headsetEndingAwaySeconds': 'number',
  'engine.headsetAgainDarkSeconds': 'number',
  'engine.headsetLowerMps': 'number',
  'engine.headsetLiftSeconds': 'number',
  'engine.headsetLiftMarginM': 'number',
  'engine.headsetLiftBackSeconds': 'number',
  'engine.headsetTurnLineSeconds': 'number',
  'engine.headsetFarLimitM': 'number',
  'engine.headsetShadowEveryFrames': 'number',
  'engine.headsetMirror': 'number',
  'engine.headsetLighterModels': 'number',
  'engine.headsetRoomFarLimitM': 'number',
  'engine.headsetRoomMirror': 'number',
  'engine.windowKeptFramesMostMb': 'number',
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function at(root: unknown, path: string): unknown {
  let v: unknown = root;
  for (const part of path.split('.')) {
    if (!isRecord(v) || !Object.prototype.hasOwnProperty.call(v, part)) return undefined;
    v = v[part];
  }
  return v;
}

function put(root: Record<string, unknown>, path: string, value: unknown): void {
  const parts = path.split('.');
  let o = root;
  for (const part of parts.slice(0, -1)) {
    if (!isRecord(o[part])) o[part] = {};
    o = o[part] as Record<string, unknown>;
  }
  o[parts[parts.length - 1]] = value;
}

/**
 * Cuts the whole config down to what the page reads. Throws, and so fails the build, when the config
 * lacks a key of the cut or holds a value of the wrong kind there.
 */
export function cutForPage(whole: unknown): PageConfig {
  const faults: string[] = [];
  const cut: Record<string, unknown> = {};
  for (const [path, kind] of Object.entries(PAGE_PATHS)) {
    const v = at(whole, path);
    if (v === undefined) faults.push(`\`${path}\` is missing`);
    else if (typeof v !== kind || (kind === 'number' && !Number.isFinite(v))) faults.push(`\`${path}\` is not a ${kind}`);
    else put(cut, path, v);
  }
  const units: Record<string, { lookSample: boolean }> = {};
  const wholeUnits = at(whole, 'units');
  if (!isRecord(wholeUnits)) faults.push('`units` is missing');
  else for (const [id, u] of Object.entries(wholeUnits)) units[id] = { lookSample: isRecord(u) && u.lookSample === true };
  const wholeViews = at(whole, 'views');
  if (!isRecord(wholeViews)) faults.push('`views` is missing');
  if (faults.length) throw new Error(`The page's cut of config/showcase.json cannot be made (${faults.length}):\n${faults.map((f) => `- ${f}`).join('\n')}`);
  cut.units = units;
  cut.views = Object.keys(wholeViews as Record<string, unknown>);
  return cut as unknown as PageConfig;
}

/** Names a caller may ask any object for without meaning a key of the config (a promise check, a JSON writer). */
const QUIET = new Set(['then', 'toJSON']);

/**
 * The same data, read strictly: asking for a key that is not there throws, with the key's path, instead
 * of answering undefined. Writing is refused too.
 */
export function strict<T extends object>(data: T, path = 'config'): T {
  return new Proxy(data, {
    get(target, key, receiver) {
      if (typeof key === 'symbol') return Reflect.get(target, key, receiver);
      if (!(key in target)) {
        if (QUIET.has(key)) return undefined;
        throw new Error(`The page's cut of the config has no key \`${path}.${key}\`. The built site carries only the keys named in src/core/page-config.ts: add the key there (PageConfig and cutForPage) if the page is to read it.`);
      }
      const value = Reflect.get(target, key, receiver) as unknown;
      return value !== null && typeof value === 'object' ? strict(value as object, `${path}.${key}`) : value;
    },
    set(_target, key) {
      throw new Error(`The config is read only: \`${path}.${String(key)}\` cannot be set.`);
    },
    deleteProperty(_target, key) {
      throw new Error(`The config is read only: \`${path}.${String(key)}\` cannot be deleted.`);
    },
  });
}

/** The pixel size the final is made at, from film.finalResolution. Null where it reads "Ask before final render". */
export function finalSize(config: { film: { finalResolution: string } }): { width: number; height: number } | null {
  const text = config.film.finalResolution;
  if (/4K/i.test(text)) return { width: 3840, height: 2160 };
  if (/1440/.test(text)) return { width: 2560, height: 1440 };
  if (/1080/.test(text)) return { width: 1920, height: 1080 };
  return null;
}
