// The numbers of the performer, read from config/showcase.json (performer.build) by code: no number of the
// performer is written here. Each of them is the build's starting number (addendum 005, rule 23).
import type { World } from '../walk/contract.ts';

/**
 * A pass of the blade through vines that are cut, as it is drawn across their face: from where to where (metres to
 * the side of the hand with the blade from the point of the face straight before him, and metres over his eyes),
 * how the hand's way bows beside the straight one (to that side, and up), and how fast it is beside the scene's pass.
 */
export interface PassRow { from: [number, number]; to: [number, number]; bow: [number, number]; times: number }

/** performer.build of the config, as the performer reads it. */
export interface PerformBuild {
  headSettleSeconds: number; headMaxYawDeg: number; headMaxPitchDeg: number; aimEaseSeconds: number;
  bodyFollowsBeyondDeg: number; bodyTurnPerSecond: number; bodyTurnMaxDegPerSecond: number; bodyTurnChangeDegPerSecond2: number;
  gainMps2: number; brakeMps2: number; steerMps2: number; strollShare01: number; passWithinM: number; arriveWithinM: number;
  stepRiseM: number; breathM: number; breathSeconds: number; idleHeadDeg: number; idleHandM: number; armSwingM: number;
  handSettleSeconds: number; swingSettleSeconds: number; reachSecondsPerM: number; reachLeastSeconds: number; reachBulge01: number; reachVary01: number;
  armReachM: number; standOffM: number; gripWithin01: number; liftM: number; duckM: number;
  swingSpeedTimes: number; swingLengthM: number; walkLookDownDeg: number;
  clearHeadHandM: number; clearHandsM: number; clearWorldM: number;
  smoothFeetMps2: number; smoothTurnDegPerSecond2: number; smoothHeadDegPerSecond2: number; smoothHandMps2: number;
  roundTo: number; paceVary01: number; wanderDeg: number; heldSeconds: number;
  lookSeconds: [number, number];
  feelVeerMostDeg: number; brakeWayShare01: number; stepBackMostSteps: number; cutRopeShortOfReachM: number; cutRopeDropM: number;
  comeSeconds: number; wayOnSeconds: number; headActSeconds: number; bendBelowM: number; glanceCarryLowerM: number; readCarryLowerM: number; carryLowerM: number;
  stepBackStepTimes: [number, number]; logSlacksM: number[];
  curtainStandBackM: number; curtainPasses: PassRow[];
  curtainHandUnderM: number; curtainEyesLowShare01: number; curtainEyesAsideM: number; curtainPassSmoothTimes: number;
  wayLookFirstSeconds: [number, number]; wayLookSeconds: [number, number]; wayLookFootingSeconds: [number, number]; wayLookGapSeconds: [number, number];
  wayLookAsidePaceTimes: [number, number]; wayLookFootingPaceTimes: [number, number]; wayAfterLookPaceTimes: [number, number];
  wayTrunkOffDeg: [number, number]; wayTrunkFarM: [number, number]; wayTrunkTallTimes: number; wayTrunkMostShare01: number; wayTrunkOverEyesM: [number, number];
  wayWaterAheadM: [number, number]; wayWaterAsideM: [number, number]; wayFootingAheadM: [number, number]; wayLookSolidMostShare01: number;
  rideOnSeconds: number;
  takesFolder: string; landingTake: string; wholeTake: string;
}

const TEXTS = ['takesFolder', 'landingTake', 'wholeTake'] as const;
const PAIRS = [
  'lookSeconds', 'stepBackStepTimes', 'wayLookFirstSeconds', 'wayLookSeconds', 'wayLookFootingSeconds', 'wayLookGapSeconds', 'wayLookAsidePaceTimes', 'wayLookFootingPaceTimes',
  'wayAfterLookPaceTimes', 'wayTrunkOffDeg', 'wayTrunkFarM', 'wayTrunkOverEyesM', 'wayWaterAheadM', 'wayWaterAsideM', 'wayFootingAheadM',
] as const;
const LISTS = ['logSlacksM'] as const;
const NUMBERS = [
  'headSettleSeconds', 'headMaxYawDeg', 'headMaxPitchDeg', 'aimEaseSeconds', 'bodyFollowsBeyondDeg', 'bodyTurnPerSecond', 'bodyTurnMaxDegPerSecond',
  'bodyTurnChangeDegPerSecond2', 'gainMps2', 'brakeMps2', 'steerMps2', 'strollShare01', 'passWithinM', 'arriveWithinM', 'stepRiseM', 'breathM', 'breathSeconds',
  'idleHeadDeg', 'idleHandM', 'armSwingM', 'handSettleSeconds', 'swingSettleSeconds', 'reachSecondsPerM', 'reachLeastSeconds', 'reachBulge01', 'reachVary01',
  'armReachM', 'standOffM', 'gripWithin01', 'liftM', 'duckM', 'swingSpeedTimes', 'swingLengthM', 'walkLookDownDeg', 'clearHeadHandM', 'clearHandsM', 'clearWorldM',
  'smoothFeetMps2', 'smoothTurnDegPerSecond2', 'smoothHeadDegPerSecond2', 'smoothHandMps2', 'roundTo', 'paceVary01', 'wanderDeg', 'heldSeconds',
  'feelVeerMostDeg', 'brakeWayShare01', 'stepBackMostSteps', 'cutRopeShortOfReachM', 'cutRopeDropM', 'comeSeconds', 'wayOnSeconds', 'headActSeconds', 'bendBelowM', 'glanceCarryLowerM', 'readCarryLowerM', 'carryLowerM', 'curtainStandBackM',
  'curtainHandUnderM', 'curtainEyesLowShare01', 'curtainEyesAsideM', 'curtainPassSmoothTimes', 'wayTrunkTallTimes', 'wayTrunkMostShare01', 'wayLookSolidMostShare01',
  'rideOnSeconds',
] as const;

const cache = new WeakMap<object, PerformBuild>();

/** performer.build, checked once a config: a key that is missing or is no number of its kind stops the build here, by name. */
export function buildOf(world: Pick<World, 'sources'>): PerformBuild {
  const config = world.sources.config as unknown as { performer?: { build?: Record<string, unknown> } };
  const found = cache.get(config);
  if (found) return found;
  const build = config.performer?.build;
  if (!build) throw new Error('The performer: config/showcase.json has no performer.build.');
  for (const key of NUMBERS) if (typeof build[key] !== 'number' || !Number.isFinite(build[key])) throw new Error(`The performer: performer.build.${key} is no number.`);
  for (const key of TEXTS) if (typeof build[key] !== 'string' || build[key] === '') throw new Error(`The performer: performer.build.${key} is no text.`);
  for (const key of PAIRS) {
    const pair = build[key];
    if (!Array.isArray(pair) || pair.length !== 2 || !pair.every((x) => typeof x === 'number' && Number.isFinite(x))) throw new Error(`The performer: performer.build.${key} is no pair of numbers.`);
  }
  for (const key of LISTS) {
    const list = build[key];
    if (!Array.isArray(list) || list.length === 0 || !list.every((x) => typeof x === 'number' && Number.isFinite(x))) throw new Error(`The performer: performer.build.${key} is no list of numbers.`);
  }
  const pairOf = (x: unknown): boolean => Array.isArray(x) && x.length === 2 && x.every((v) => typeof v === 'number' && Number.isFinite(v));
  const passes = build.curtainPasses;
  if (!Array.isArray(passes) || passes.length === 0 || !passes.every((row: Partial<PassRow> | null) => row !== null && typeof row === 'object' && pairOf(row.from) && pairOf(row.to) && pairOf(row.bow) && typeof row.times === 'number' && row.times > 0)) {
    throw new Error('The performer: performer.build.curtainPasses is no list of passes (from, to and bow: pairs of numbers; times: a number over 0).');
  }
  const out = build as unknown as PerformBuild;
  cache.set(config, out);
  return out;
}
