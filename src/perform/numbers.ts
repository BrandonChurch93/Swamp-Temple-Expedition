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
  /** The wait for a settled hand (Performer.settled): its longest time where none is named, and the speed under which the hand counts as settled. */
  handSettledMostSeconds: number; handSettledUnderMps: number;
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
  takesFolder: string; landingTake: string; wholeTake: string;
  /** The stone take (./stone.ts): its name, the preset it starts from, and every number of its script. */
  stoneTake: string; stoneTakePreset: string;
  stoneBreathSeconds: number; stoneSetOffSeconds: number; stoneWalkMostSeconds: number; stoneWaitMostSeconds: number; stoneEyesLeadM: number;
  stoneTurnStillDegPerSecond: number; stoneTurnStillSeconds: number; stoneStowSlowTimes: number; stoneToolSlowMps: number; stoneStowSeconds: [number, number];
  stoneReachOverM: number; stoneArmShortM: number; stoneReachSlowTimes: number; stoneHandLeadsSeconds: number; stoneHandNearM: number; stoneHandSlowMps: number;
  stoneTakeSeconds: [number, number]; stoneLiftSlowTimes: number; stoneLiftedSeconds: number; stoneTossYawDeg: number; stoneLookFarM: number; stoneRestSlowTimes: number;
  stoneHeadRisenM: number; stoneFacedSeconds: number; stoneSwingMidM: [number, number, number]; stoneDrawBackM: number; stoneDrawBackSlowTimes: number; stoneBackSeconds: number;
  stoneSwingM: number; stoneSwingSeconds: number; stoneSwingRiseDeg: number; stoneSwingBowM: [number, number, number]; stoneLetGoOverMps: number; stoneWatchSeconds: number;
  stoneEyesFreeSeconds: number; stoneHoldSeconds: [number, number]; stoneHoldSlowTimes: number; stoneEndSeconds: number;
}

/** The stone take's numbers that are a length, a time, a speed or a share of a time: each is over 0. */
const STONE_OVER_0 = [
  'stoneBreathSeconds', 'stoneSetOffSeconds', 'stoneWalkMostSeconds', 'stoneWaitMostSeconds', 'stoneEyesLeadM', 'stoneTurnStillDegPerSecond', 'stoneTurnStillSeconds',
  'stoneStowSlowTimes', 'stoneToolSlowMps', 'stoneReachOverM', 'stoneArmShortM', 'stoneReachSlowTimes', 'stoneHandLeadsSeconds', 'stoneHandNearM', 'stoneHandSlowMps',
  'stoneLiftSlowTimes', 'stoneLiftedSeconds', 'stoneLookFarM', 'stoneRestSlowTimes', 'stoneHeadRisenM', 'stoneFacedSeconds', 'stoneDrawBackM', 'stoneDrawBackSlowTimes',
  'stoneBackSeconds', 'stoneSwingM', 'stoneSwingSeconds', 'stoneSwingRiseDeg', 'stoneLetGoOverMps', 'stoneWatchSeconds', 'stoneEyesFreeSeconds', 'stoneHoldSlowTimes', 'stoneEndSeconds',
] as const;
/** The wait for a settled hand: a time and a speed, each over 0 (a time of none would end every wait at once, a speed of none could never be gone under). */
const SETTLED_OVER_0 = ['handSettledMostSeconds', 'handSettledUnderMps'] as const;
const TEXTS = ['takesFolder', 'landingTake', 'wholeTake', 'stoneTake', 'stoneTakePreset'] as const;
const PAIRS = [
  'lookSeconds', 'stepBackStepTimes', 'wayLookFirstSeconds', 'wayLookSeconds', 'wayLookFootingSeconds', 'wayLookGapSeconds', 'wayLookAsidePaceTimes', 'wayLookFootingPaceTimes',
  'wayAfterLookPaceTimes', 'wayTrunkOffDeg', 'wayTrunkFarM', 'wayTrunkOverEyesM', 'wayWaterAheadM', 'wayWaterAsideM', 'wayFootingAheadM',
  'stoneStowSeconds', 'stoneTakeSeconds', 'stoneHoldSeconds',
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
  ...STONE_OVER_0, 'stoneTossYawDeg',
  ...SETTLED_OVER_0,
] as const;
/** The stone take's lists of three numbers: a place from his feet, and a bow in the world. */
const STONE_TRIPLES = ['stoneSwingMidM', 'stoneSwingBowM'] as const;
/** The stone take's pairs: a shortest and a longest time, in that order. */
const STONE_PAIRS = ['stoneStowSeconds', 'stoneTakeSeconds', 'stoneHoldSeconds'] as const;

const cache = new WeakMap<object, PerformBuild>();

/**
 * The stone take's keys beyond their kind (which the lists above hold): the three names of the takes are unlike,
 * the stone take's is a plain name (letters, digits, - and _: a file is named by it, and no list of it may read as
 * the whole take's), every length, time, speed and factor is over 0, the rise lies between the level and straight
 * up, the heading within a turn, each pair has its shortest first, and each triple has three numbers. A fault stops
 * the build here, by name.
 */
function stoneChecked(build: Record<string, unknown>): void {
  const fault = (key: string, why: string): never => { throw new Error(`The performer: performer.build.${key} ${why}.`); };
  const name = build.stoneTake as string;
  if (!/^[A-Za-z0-9_-]+$/.test(name)) fault('stoneTake', `(\`${name}\`) is no plain name of letters, digits, - and _`);
  if (name === build.landingTake || name === build.wholeTake || build.landingTake === build.wholeTake) fault('stoneTake', `(\`${name}\`), landingTake (\`${String(build.landingTake)}\`) and wholeTake (\`${String(build.wholeTake)}\`) are not three unlike names`);
  for (const key of STONE_OVER_0) if (!((build[key] as number) > 0)) fault(key, `(${String(build[key])}) is not over 0`);
  if (!((build.stoneSwingRiseDeg as number) < 90)) fault('stoneSwingRiseDeg', `(${String(build.stoneSwingRiseDeg)}) is not under 90`);
  if (Math.abs(build.stoneTossYawDeg as number) > 180) fault('stoneTossYawDeg', `(${String(build.stoneTossYawDeg)}) is not from -180 to 180`);
  if (!((build.stoneArmShortM as number) < (build.armReachM as number))) fault('stoneArmShortM', `(${String(build.stoneArmShortM)}) is not under armReachM`);
  for (const key of STONE_PAIRS) {
    const [least, most] = build[key] as [number, number];
    if (!(least > 0 && most >= least)) fault(key, `(${String(least)}, ${String(most)}) is no shortest over 0 and a longest no shorter`);
  }
  for (const key of STONE_TRIPLES) {
    const three = build[key];
    if (!Array.isArray(three) || three.length !== 3 || !three.every((x) => typeof x === 'number' && Number.isFinite(x))) fault(key, 'is no list of three numbers');
  }
  if (!(build.stoneSwingMidM as number[]).every((x) => x > 0)) fault('stoneSwingMidM', `(${(build.stoneSwingMidM as number[]).join(', ')}) has a number that is not over 0`);
}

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
  for (const key of SETTLED_OVER_0) if (!((build[key] as number) > 0)) throw new Error(`The performer: performer.build.${key} (${String(build[key])}) is not over 0.`);
  stoneChecked(build);
  const out = build as unknown as PerformBuild;
  cache.set(config, out);
  return out;
}
