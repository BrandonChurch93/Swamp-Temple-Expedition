// The numbers of the hands, read from config/showcase.json (hands.build) by code: no number of the hands is
// written here. Each of them is the build's starting number (addendum 005, rule 23).
import { PUBLIC_DIR } from '../core/public-dir.ts';
import type { Pose, Vec3, World } from '../walk/contract.ts';

/** The unit of this folder, a key of `units` in the config, and the name of its slot in the one state. */
export const HANDS = 'hands';

export type HandName = 'main' | 'other';
export const HAND_NAMES: readonly HandName[] = ['main', 'other'];

/** hands.build.stones of the config: the numbers of the loose stones, and the list of where each lies when the world is made. */
export interface StonesBuild {
  acrossM: number;
  fallMps2: number;
  flightMostSeconds: number;
  speedOverTicks: number;
  /**
   * One entry a stone: the unit it lies in (a unit of the walk's table), and the x and z of its middle in the world.
   * `part`, where an entry names one: the row of ./parts.json its stone is drawn under; where it names none, the
   * stone's own row (./stones.ts, STONE_PART).
   */
  lie: { unit: string; at: [number, number]; part?: string }[];
}

/** hands.build of the config, as the hands read it. */
export interface HandsBuild {
  reachM: number;
  stowReachM: number;
  /** The loose stones (./stones.ts): how far across one is, how fast it gains speed in its fall, the longest it flies, the ticks the hand's own speed is measured over, and where each lies when the world is made. */
  stones: StonesBuild;
  journal: {
    widthM: number; depthM: number; belowM: number; yawDeg: number; tiltDeg: number; marginM: number;
    supportM: number; supportTurnDeg: number; overhangM: number;
    armRadiusM: number; wristPitchDeg: number; pressM: number;
    readSeconds: number; turnSeconds: number; bowRad: number; inkColour: Vec3;
    leafGapM: number; inkLiftM: number; doorScale: number;
  };
  oldToolSizeM: Vec3;
  spannerGrip: { curl01: number } & Record<HandName, Pose>;
  handSizeM: Vec3;
  macheteBladeM: Vec3;
  macheteGripM: Vec3;
  lanternBodyM: Vec3;
  sheathM: Vec3;
  beltHookM: Vec3;
  postHookM: Vec3;
  sheathAtM: Vec3;
  beltHookAtM: Vec3;
  bladeThing: string;
  lightThing: string;
  foundAt: Record<string, string>;
  postHookBelowTopM: number;
  postHookOutM: number;
  bladeInPostM: number;
  swingMinSpeedMps: number;
  lanternUpBelowEyesM: number;
  lanternHoldTurnDeg: number;
  /** How far, in degrees, the first bones of the fore and ring fingers are turned sideways from the middle finger in a hand shut whole, the little finger's twice as far (./rig.ts, bonesOf). */
  fingerPartDeg: number;
  wordsAboveM: number;
  wordsBesideM: number;
  wordsLineGapM: number;
  wordsFarSeconds: number;
  wordsFarAboveEyesM: number;
  wordsNearLeastM: number;
  wordsMoveMps: number;
  /**
   * The walker's arm behind each hand: the elbow the forearm aims at, a place on the body below his eyes, to the
   * hand's side of his middle and behind it (./rig.ts, elbowOf); and the shoulder his upper arm hangs from, a place
   * on the body as well, with the upper arm's length (./rig.ts, shoulderOf and elbowAt).
   */
  arm: { elbowBelowEyesM: number; elbowToSideM: number; elbowBehindM: number; shoulderToSideM: number; shoulderBelowEyesM: number; shoulderBehindM: number; upperArmM: number };
  /** The files of the built hands, each a path under the folder the site is served from. */
  models: { handRight: string; handLeft: string };
  /** The same hands as lighter files, by the name of the tier of the page that draws them: each a path under the folder the site is served from. */
  lighterModels: Record<string, { handRight: string; handLeft: string }>;
  /** How far a hand is shut on a thing of each kind, 0 (open) to 1 (shut round a grip). */
  gripCurl01: { blade: number; light: number; plain: number };
  /** The files of the built things the hands hold, each a path under the folder the site is served from: the blade on its grip, its sheath, the light, the hook on the belt and the hook on the mooring post; and, under the id of a plain thing of hands.items, that thing's file where it has one. */
  toolModels: { blade: string; sheath: string; light: string; beltHook: string; postHook: string } & Record<string, string>;
}

const NUMBERS = ['reachM', 'stowReachM', 'postHookBelowTopM', 'postHookOutM', 'bladeInPostM', 'swingMinSpeedMps', 'lanternUpBelowEyesM', 'lanternHoldTurnDeg', 'fingerPartDeg', 'wordsAboveM', 'wordsBesideM', 'wordsLineGapM', 'wordsFarSeconds', 'wordsFarAboveEyesM', 'wordsNearLeastM', 'wordsMoveMps'] as const;
const SIZES = ['oldToolSizeM', 'handSizeM', 'macheteBladeM', 'macheteGripM', 'lanternBodyM', 'sheathM', 'beltHookM', 'postHookM'] as const;
const PLACES = ['sheathAtM', 'beltHookAtM'] as const;
const THINGS = ['bladeThing', 'lightThing'] as const;
const MODELS = ['handRight', 'handLeft'] as const;
const KINDS = ['blade', 'light', 'plain'] as const;
const TOOL_MODELS = ['blade', 'sheath', 'light', 'beltHook', 'postHook'] as const;
const STONES = ['acrossM', 'fallMps2', 'flightMostSeconds', 'speedOverTicks'] as const;
const ARM = ['elbowBelowEyesM', 'elbowToSideM', 'elbowBehindM', 'shoulderToSideM', 'shoulderBelowEyesM', 'shoulderBehindM', 'upperArmM'] as const;

const cache = new WeakMap<object, HandsBuild>();

/** hands.build, checked once a config: a key that is missing or is no number of its kind stops the build here, by name. */
export function buildOf(world: Pick<World, 'sources'>): HandsBuild {
  const config = world.sources.config as unknown as { units?: Record<string, unknown>; hands: { build?: Record<string, unknown>; items: Record<string, unknown> } };
  const known = cache.get(config);
  if (known) return known;
  // Every thing the hands draw names this unit, and the drawing contract holds it to the units of the config the
  // page carries (src/core/draw.ts, faultsOf): a config without it stops here, by name, and not on the page.
  if (!config.units || !Object.hasOwn(config.units, HANDS)) throw new Error(`The hands: config/showcase.json holds no unit \`${HANDS}\` (\`units.${HANDS}\`), which every thing the hands draw names as its unit.`);
  const from = config.hands.build;
  if (from === null || typeof from !== 'object') throw new Error('The hands: config/showcase.json holds no `hands.build`.');
  const wrong: string[] = [];
  const number = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
  const spanner = from.spannerGrip as HandsBuild['spannerGrip'] | undefined;
  if (!spanner || !number(spanner.curl01) || spanner.curl01 < 0 || spanner.curl01 > 1 || !HAND_NAMES.every((hand) => {
    const wrist = spanner[hand];
    return wrist && Array.isArray(wrist.p) && wrist.p.length === 3 && wrist.p.every(number) &&
      Array.isArray(wrist.q) && wrist.q.length === 4 && wrist.q.every(number) && Math.abs(Math.hypot(...wrist.q) - 1) <= 1e-6;
  })) wrong.push('spannerGrip');
  const journal = from.journal as Partial<HandsBuild['journal']> | undefined;
  if (!journal || !number(journal.yawDeg) || !number(journal.tiltDeg) || !number(journal.supportTurnDeg) ||
    !Array.isArray(journal.inkColour) || journal.inkColour.length !== 3 || !journal.inkColour.every((v) => number(v) && v >= 0 && v <= 1) ||
    ![journal.widthM, journal.depthM, journal.belowM, journal.marginM, journal.supportM, journal.overhangM,
      journal.armRadiusM, journal.wristPitchDeg, journal.pressM,
      journal.readSeconds, journal.turnSeconds, journal.bowRad, journal.leafGapM, journal.inkLiftM, journal.doorScale].every((v) => number(v) && v! > 0) ||
    journal.wristPitchDeg! > 90 || journal.pressM! > journal.supportM! ||
    journal.bowRad! >= 1 || journal.inkLiftM! >= journal.leafGapM! || journal.doorScale! * 1327 >= 54) wrong.push('journal');
  for (const key of NUMBERS) if (!(number(from[key]) && (from[key] as number) > 0)) wrong.push(key);
  for (const key of SIZES) if (!(Array.isArray(from[key]) && (from[key] as unknown[]).length === 3 && (from[key] as unknown[]).every((v) => number(v) && (v as number) > 0))) wrong.push(key);
  for (const key of PLACES) if (!(Array.isArray(from[key]) && (from[key] as unknown[]).length === 3 && (from[key] as unknown[]).every(number))) wrong.push(key);
  for (const key of THINGS) if (!(typeof from[key] === 'string' && Object.hasOwn(config.hands.items, from[key] as string))) wrong.push(key);
  const foundAt = from.foundAt;
  if (foundAt === null || typeof foundAt !== 'object' || !Object.entries(foundAt as object).every(([id, how]) => Object.hasOwn(config.hands.items, id) && (how === 'top' || how === 'hook'))) wrong.push('foundAt');
  const models = from.models as Record<string, unknown> | null | undefined;
  if (models === null || typeof models !== 'object' || !MODELS.every((key) => typeof models[key] === 'string' && (models[key] as string).length > 0)) wrong.push('models');
  const lighter = from.lighterModels as Record<string, Record<string, unknown> | null> | null | undefined;
  const lighterFiles = lighter === null || typeof lighter !== 'object' ? null : Object.values(lighter).map((files) => (files === null || typeof files !== 'object' ? [] : MODELS.map((key) => files[key])));
  if (lighterFiles === null || !lighterFiles.every((files) => files.length === MODELS.length && files.every((file) => typeof file === 'string' && file.length > 0))) wrong.push('lighterModels');
  const curl = from.gripCurl01 as Record<string, unknown> | null | undefined;
  if (curl === null || typeof curl !== 'object' || !KINDS.every((key) => number(curl[key]) && (curl[key] as number) >= 0 && (curl[key] as number) <= 1)) wrong.push('gripCurl01');
  const toolModels = from.toolModels as Record<string, unknown> | null | undefined;
  if (toolModels === null || typeof toolModels !== 'object' || !TOOL_MODELS.every((key) => Object.hasOwn(toolModels, key)) || !Object.values(toolModels).every((file) => typeof file === 'string' && file.length > 0)) wrong.push('toolModels');
  const stones = from.stones as Record<string, unknown> | null | undefined;
  const lies = (v: unknown): boolean => Array.isArray(v) && v.every((e: { unit?: unknown; at?: unknown; part?: unknown } | null) => e !== null && typeof e === 'object' && typeof e.unit === 'string' && e.unit.length > 0 && Array.isArray(e.at) && e.at.length === 2 && e.at.every(number) && (e.part === undefined || (typeof e.part === 'string' && e.part.length > 0)));
  if (stones === null || typeof stones !== 'object' || !STONES.every((key) => number(stones[key]) && (stones[key] as number) > 0) || !Number.isInteger(stones.speedOverTicks) || !lies(stones.lie)) wrong.push('stones');
  const arm = from.arm as Record<string, unknown> | null | undefined;
  if (arm === null || typeof arm !== 'object' || !ARM.every((key) => number(arm[key]) && (arm[key] as number) > 0)) wrong.push('arm');
  if (wrong.length) throw new Error(`The hands: \`hands.build\` of config/showcase.json does not hold ${wrong.map((k) => `\`${k}\``).join(', ')} as the hands read ${wrong.length === 1 ? 'it' : 'them'}.`);
  // The table of the unit's built files, which the look asks for by name (`units.hands.build.models`, a path from
  // the root of the repo): every file the hands draw lies beside it, or the look would dress it from no table.
  const table = (config.units[HANDS] as { build?: { models?: unknown } } | null)?.build?.models;
  if (typeof table !== 'string' || !table.startsWith(`${PUBLIC_DIR}/`)) throw new Error(`The hands: \`units.${HANDS}.build.models\` of config/showcase.json names no table of the unit's built files under \`${PUBLIC_DIR}/\`.`);
  const folderOf = (path: string) => path.slice(0, path.lastIndexOf('/'));
  const astray = [...MODELS.map((key) => (models as Record<string, string>)[key]), ...(lighterFiles as string[][]).flat(), ...Object.values(toolModels as Record<string, string>)].filter((file) => folderOf(`${PUBLIC_DIR}/${file}`) !== folderOf(table));
  if (astray.length) throw new Error(`The hands: ${astray.map((f) => `\`${f}\``).join(', ')} of \`hands.build\` ${astray.length === 1 ? 'does' : 'do'} not lie beside the table \`units.${HANDS}.build.models\` names (\`${table}\`).`);
  const build = from as unknown as HandsBuild;
  cache.set(config, build);
  return build;
}

/**
 * How long the engine takes to let a line of words come and to let it go, in whole ticks: its keys
 * `engine.wordsFadeInSeconds` and `engine.wordsFadeOutSeconds` (the lead's note n2550, point 1, Dec 4, 2026).
 * The hands count each line's ticks against them and hold no length of their own: a config that does not hold a
 * key as a number of seconds, 0 or more, is refused by name.
 */
export function fadeTicksOf(world: Pick<World, 'sources' | 'tickSeconds'>): { comes: number; goes: number } {
  const engine = (world.sources.config as unknown as { engine?: Record<string, unknown> }).engine;
  const ticks = (key: string): number => {
    const seconds = engine?.[key];
    if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) throw new Error(`The hands: \`engine.${key}\` of config/showcase.json is not a number of seconds, 0 or more, and the hands count the ticks of a line of words against it.`);
    return Math.round(seconds / world.tickSeconds);
  };
  return { comes: ticks('wordsFadeInSeconds'), goes: ticks('wordsFadeOutSeconds') };
}

/**
 * The height of a capital letter of a message: the engine's key `engine.wordsLetterHeightM`, which the reading
 * test of Phase 2 sets (the lead's ruling, Dec 3, 2026, 2:49 AM MT, point 2). The hands put no number of their
 * own in its place: a config that does not hold the key as a length above 0 is refused by name.
 */
export function letterHeightOf(world: Pick<World, 'sources'>): number {
  const engine = (world.sources.config as unknown as { engine?: { wordsLetterHeightM?: unknown } }).engine;
  const height = engine?.wordsLetterHeightM;
  if (typeof height !== 'number' || !Number.isFinite(height) || height <= 0) throw new Error('The hands: `engine.wordsLetterHeightM` of config/showcase.json is not a length above 0, and the hands put no letter height of their own in its place.');
  return height;
}

/**
 * How far from a thing that waits its take message shows, in metres: `messages.takeWithinM` of the config (the
 * lead's ruling of Dec 11, 2026, 9:41 AM MT, ASK 27, term 2). Measured flat from the walker's eyes to where a
 * hand takes the thing; farther off the message does not show. A first value that keeps the cases that read the
 * take words where the walker of the hands' stand-in world starts; the end may move it. `messages.readDistanceM`
 * keeps its other uses. The hands put no number of their own in its place: a config that does not hold the key
 * as a length above 0 is refused by name.
 */
export function takeWithinOf(world: Pick<World, 'sources'>): number {
  const messages = (world.sources.config as unknown as { messages?: { takeWithinM?: unknown } }).messages;
  const within = messages?.takeWithinM;
  if (typeof within !== 'number' || !Number.isFinite(within) || within <= 0) throw new Error('The hands: `messages.takeWithinM` of config/showcase.json is not a length above 0, and the hands put no distance of their own in its place.');
  return within;
}
