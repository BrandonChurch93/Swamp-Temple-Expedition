// The spider's grey rig: its numbers (the config's `creatures.spider.build` and world/layout.json), its slot in the
// one state, and its pose at a tick as a function of that slot and the tick alone. The system (./system.ts) steps
// the slot; the drawing (./draw.ts) and the checks (./rig.test.ts) read the same pose, so what is checked is what
// is drawn. Nothing here reads a clock or draws a chance.
//
// The gait is driven by the ground and the target, not by a loop (kit/03-METHOD.md, The creatures): a foot stays
// where it was planted until its place under the body has moved away from it, then it steps to that place, and
// each leg is solved from its hip to its foot.
import type { Quat, Vec3, World } from '../../walk/contract.ts';
import type { Carrier } from '../../walk/geometry.ts';
import { floorAt } from '../../walk/state.ts';
import { add, bodyTurn, clamp, distFlat, ease, facing, headingOf, mix, mix3, quatAbout, quatTimes, solveLeg, sub, turned, type LegSolved } from '../math.ts';
import { actOf, areaOf, beatOf, buildOf, creatureOf, numberOf, numbersOf, pointsOf, routeIndex } from '../table.ts';

/** The spider's key in `creatures` of the config: the name of its system and of its slot. */
export const SPIDER = 'spider';

/** The pairs of legs a side: four, from the front to the back. */
export const PAIRS = 4;
/** The two sides: 0 is the left (-x of the body), 1 the right. */
export const SIDES = 2;
/** The front pairs that are raised to rear, to strike and to flinch. */
export const RAISED_PAIRS = 2;

export type SpiderAction = 'webs' | 'drop' | 'land' | 'come' | 'rear' | 'strike' | 'standOff' | 'flinch' | 'hurt' | 'fall' | 'fallen';

/** How the body is carried off its standing place: the offsets an action leaves, kept so that the next action starts from them. */
export interface Carry {
  /** Metres ahead of the body's place, along its heading. */
  aheadM: number;
  /** Metres to the body's own right of its place, across its heading: how far it goes over to its side as it falls. */
  asideM: number;
  /** Metres above its standing height. */
  upM: number;
  pitchDeg: number;
  rollDeg: number;
  /** How far the abdomen stands turned on its joint from the body's own line, in degrees, in the sense of `pitchDeg`: behind the body while it lags it, past it as it swings through. */
  abdomenDeg: number;
  /** How much of a hold's own life shows: the shake of the body and the working of the fangs (0 none of it, 1 all). */
  life01: number;
  /** How far each fang is spread out to its own side, in degrees. */
  fangDeg: number;
  /** For each leg: how far its foot is lifted off its planted place toward `held` (0 planted, 1 held). */
  lift: number[];
  /** For each leg: where its foot is held, in the body's own frame, as for a leg of the right side; a left leg mirrors it. */
  held: Vec3[];
}

/** A foot: where it is planted; and, while it steps, where from, where to and since which tick (`began` is -1 while planted). */
export interface Foot { p: Vec3; from: Vec3; to: Vec3; began: number }

/** The spider's part of the one state. Plain data. */
export interface SpiderSlot {
  action: SpiderAction;
  /** The tick at which the action began. */
  since: number;
  /** The carry at the tick the action began: the action leads on from it. */
  from: Carry;
  /** The tick at which it drops out of the webs after a set-back; -1 where no drop is set. */
  dropAt: number;
  /** Set while it waits up in the webs that have strained, for a walker who stands nearer than the fight's distance to where it lands (kit/addenda/008, rule 10). Left out otherwise. */
  waits?: true;
  /**
   * The tick at which that wait began. Left out otherwise. The wait has an end (the deputy's notes n3787, point 1,
   * and n3808, point 1, of Dec 10, 2026): once it has lasted a stand-off's length the spider drops all the same,
   * as soon as the walker stands clear of where its body comes down (`clearM`).
   */
  waitsSince?: number;
  /**
   * The tick since which a walker who stands short of his place, the spider come to him, has given nothing: his feet
   * still and his blade still. Held only while the spider stands so and the table is at the cut webs; a stand-off's
   * length of it and the spider tells the going to the rear itself (the deputy's note n3853). Left out otherwise.
   */
  quietSince?: number;
  /** True for a rear the spider began by itself, after it stood off and no hit came. */
  own: boolean;
  /** True for a strike that gets the walker if he is in reach as it lands. */
  catches: boolean;
  /** The body's standing place: the middle of the body, and its heading. */
  body: { p: Vec3; yawDeg: number };
  /** How far it has come up the hall from where it landed, in metres. */
  cameM: number;
  /** The eight feet: the left side's four from the front to the back, then the right side's. */
  feet: Foot[];
  /** True while the hand with the machete swings within the hit's reach, and while the lantern is held up to it as it stands reared: an act is reported as that begins. */
  near: boolean;
  lit: boolean;
  /** Where the middle of the machete's blade was at the tick before, to tell a swing from a blade that rests; null while no hand held it. */
  blade: Vec3 | null;
  /** Body frame paired with the last blade midpoint, including the strike before a hit may count. */
  carrier?: Required<Carrier>;
  /**
   * How far the hand has taken the blade within the hit's reach, in metres, tick on tick, since a hit may count (the spider
   * stands off, or has reared again by itself); what it goes out of reach is not counted. A sweep that long is a
   * hit too, at whatever speed (the deputy's note n3808, point 3: a hand at a desk must win with an ordinary sweep).
   * Left out where it is 0.
   */
  sweptM?: number;
  /** Feet at the last blade read while a hit could count. Only a continuing window can add sweep distance. */
  stood?: Vec3;
  /**
   * Set once the flood of the escape has risen (the lead's ruling of Dec 10, 2026, 5:29 PM MT, point 3: "The flood
   * takes the fallen spider"): the water has carried the fallen spider off. From then on it is not drawn, no hand can
   * hit or light it, and it stops nobody. Left out otherwise. The simplest form that holds the ruling: it is gone
   * when the walker comes back down the hall; how it is seen to go is left to the quality round.
   */
  taken?: true;
  /**
   * How often the spider has set this walker back in this visit (the deputy's note n3896 of Dec 10, 2026: a
   * mercy, as the log run has one). At `mercySetBacks` of them it gives way: it sets nobody back. Left out for
   * a walker it has never set back.
   */
  backs?: number;
}

/** The spider's numbers: the config's and world/layout.json's, read once for a world. */
export interface SpiderNumbers {
  unit: string;
  /** The size of the body: across, high, long. */
  body: Vec3;
  /** The middle of the body where it hangs in the webs, where it lands, and at its place in the fight. */
  webs: Vec3;
  landed: Vec3;
  fight: Vec3;
  /** The walker's place in the fight, and how far the two places are apart. */
  walkerFight: Vec3;
  fightGapM: number;
  /** The floor of the hall, and the height of the middle of the body above it as it stands. */
  floorY: number;
  standM: number;
  /**
   * How far under the stand the layout gives its solid the body is carried as it stands and walks. What the fight
   * lifts or lowers it by (the rear, the stand-off, the strike, the flinch) is counted from the layout's stand, so
   * each of those carries it this much higher than from where it stands.
   */
  standLowerM: number;
  /** The file of the built body, as a path under the folder the build copies into the site (./body.json, `under`). */
  model: string;
  /** The heading up the hall, from where it lands to its place in the fight; and how far that is. */
  upHallDeg: number;
  travelM: number;
  hips: Vec3[];
  homes: Vec3[];
  upperM: number;
  lowerM: number;
  legThickM: number;
  /** The limits of the knee: the least and the greatest angle between the two bones of a leg, in degrees. */
  kneeMinDeg: number;
  kneeMaxDeg: number;
  thoraxLength01: number;
  fang: Vec3;
  stepTicks: number;
  stepLiftM: number;
  stepTriggerM: number;
  stepLead01: number;
  stepForcedReach01: number;
  comeSpeedMps: number;
  turnDegPerSecond: number;
  dropTicks: number;
  hangLiftM: number;
  hangIn01: number;
  landTicks: number;
  landDipM: number;
  rearTicks: number;
  rearRiseTicks: number;
  rearPitchDeg: number;
  rearLiftM: number;
  rearFeet: Vec3[];
  /** Where each foot's place under the body is while the spider rears, as `homes`: the feet of the hind pairs stand spread out, each at its own angle; a raised pair's place is the stand's. */
  rearHomes: Vec3[];
  strikeTicks: number;
  strikeOutTicks: number;
  strikeHoldTicks: number;
  strikeLungeM: number;
  strikePitchDeg: number;
  strikeFeet: Vec3[];
  strikeReachM: number;
  standOffLowerM: number;
  standOffTicks: number;
  hitReachM: number;
  hitSwingMps: number;
  /** After how many set-backs by the spider in one visit it gives way and sets nobody back (`creatures.spider.build.mercySetBacks`). */
  mercySetBacks: number;
  hurtTicks: number;
  hurtBackM: number;
  hurtPitchDeg: number;
  flinchTicks: number;
  flinchBackM: number;
  flinchFeet: Vec3[];
  lightReachM: number;
  lightHeightM: number;
  fallTicks: number;
  fallRollDeg: number;
  /** Metres to its own right that the body comes to lie from where it stood, as it falls: beside the walker's way, never on it. */
  fallAsideM: number;
  fallFeet: Vec3[];
  /** The shake of a hold: how far up and down, how far in pitch and roll, and the lengths of its two swings in ticks. */
  tremorM: number;
  tremorDeg: number;
  tremorTicks: number[];
  /** The fangs: how far they are bared, how far they swing as they work, the ticks of one swing and how far out of step the two work. */
  fangBareDeg: number;
  fangWorkDeg: number;
  fangWorkTicks: number;
  fangWorkApart01: number;
  /** How far a raised leg swings past its place in a rear or a cower, as a share of its way there. */
  followOver01: number;
  /** For each leg: how many ticks after the body it starts into a change of pose. */
  legLagTicks: number[];
  /** How many ticks after the body the abdomen starts into a change of pose. */
  abdomenLagTicks: number;
  /** How far the abdomen swings past its place when it has come to it, as a share of its way there. */
  abdomenOver01: number;
  /** The table's own names for what starts each action. */
  states: { webs: string; rears: string; opening: string; fallen: string };
  /** The two acts of the table that are done to the spider, which its system reports: the row's id, its words, and the tools it asks for in a hand. */
  hit: { act: string; verb: string; thing: string; tools: string[] };
  light: { act: string; verb: string; thing: string; tools: string[] };
  /**
   * The table's going from the cut webs to the rear, which the walk tells by the walker's place. The spider's system
   * reports it too, once it has come as far as it may to a walker who backs no farther (the deputy's note n3808, point 2).
   */
  meets: { act: string; verb: string };
  /** How far from where its body comes down the walker's feet are clear of it, seen from above: half the body's greater side and half the walker's width. */
  clearM: number;
  /** How long a path of the blade within the hit's reach is a hit, at whatever speed: as far as from the body's middle to where a leg starts (`hipRadiusM`). */
  sweepM: number;
  /** The first words of the lines of `does`, by the action each starts. */
  setBackWhat: string;
  setBackPoint: Vec3;
  /**
   * Where the flood begins along the route (../table.ts, `routeIndex`): the first state of the first later part of
   * the table that runs back through the spider's hall (a state of another unit whose room is the hall's unit). From
   * that state on the water rises, and it takes the fallen spider.
   */
  floodFrom: number;
}

/** The first words of the spider's lines in `does` of the config, by which the table and this folder find them. */
export const SPIDER_DOES = { drops: 'drops', comes: 'comes', rears: 'rears', strikes: 'strikes', standsOff: 'stands off', flinches: 'flinches', falls: 'falls' } as const;

const fail = (what: string): never => { throw new Error(`The spider: ${what}`); };
const v3 = (p: readonly number[] | undefined, what: string): Vec3 => (p && p.length === 3 ? [p[0], p[1], p[2]] : fail(`${what} is not a point of three numbers in world/layout.json.`));

const made = new WeakMap<World, SpiderNumbers>();

/** The spider's numbers for a world. Every one of them comes from the config or from world/layout.json. */
export function spiderNumbers(world: World): SpiderNumbers {
  const kept = made.get(world);
  if (kept) return kept;
  const { config, layout } = world.sources;
  const creature = creatureOf(world, SPIDER);
  const b = buildOf(world, SPIDER);
  const n = (key: string): number => numberOf(b, SPIDER, key);
  const ticks = (key: string): number => Math.max(1, Math.round(n(key) * config.clock.tickHz));
  const areaId = areaOf(world, SPIDER);
  const area = layout.areas.find((a) => a.id === areaId) ?? fail(`world/layout.json has no area \`${areaId}\`.`);
  const solids = area.solids.filter((s) => s.moves && s.travel !== undefined && s.size !== undefined);
  if (solids.length !== 1) fail(`area ${area.id} of world/layout.json has ${solids.length} solids that move and travel; the spider is the one.`);
  const body = v3(solids[0].size, 'the size of the spider');
  const webs = v3(solids[0].centre, 'the centre of the spider');
  const travel = v3(solids[0].travel, 'the travel of the spider');
  // The body is carried lower than the layout's solid stands, by the build's own number: the low stand of its sheet.
  const standLowerM = n('standLowerM');
  const model = typeof b.model === 'string' && b.model !== '' ? b.model : fail('creatures.spider.build.model is not a path in the config.');
  const landed: Vec3 = [webs[0], webs[1] + travel[1] - standLowerM, webs[2]];
  const fight: Vec3 = [webs[0] + travel[0], landed[1], webs[2] + travel[2]];
  const floorY = (area as unknown as { floor_y?: number }).floor_y;
  if (typeof floorY !== 'number') fail(`area ${area.id} of world/layout.json has no floor_y.`);
  const row = world.table.areas.flatMap((a) => a.setBacks).find((r) => r.area === area.id) ?? fail(`the table has no set-back in area ${area.id}.`);
  const point = v3(row.point, 'the set-back point of the spider');
  const at = area.path.findIndex((p) => distFlat(v3(p.p, 'a point of the path'), point) === 0);
  const walkerFight = at >= 0 && area.path[at + 1] ? v3(area.path[at + 1].p, 'the walker\'s place in the fight') : fail('the path of the hall has no point after the cut webs: the walker\'s place in the fight.');
  const standM = landed[1] - (floorY as number);
  const angles = numbersOf(b, SPIDER, 'legAnglesDegrees', PAIRS);
  const spanM = n('legSpanM');
  const hipM = n('hipRadiusM');
  const around = (radiusM: number, y: number): Vec3[] => {
    const out: Vec3[] = [];
    for (let side = 0; side < SIDES; side += 1) for (const a of angles) {
      const r = (a * Math.PI) / 180;
      out.push([(side === 0 ? -1 : 1) * Math.sin(r) * radiusM, y, -Math.cos(r) * radiusM]);
    }
    return out;
  };
  const homes = around(spanM / 2, -standM);
  // While it rears the hind pairs stand spread out: each foot at its own angle, as far from the body's middle as the config says for its pair.
  const rearStand = numbersOf(b, SPIDER, 'rearStandRadiusM', PAIRS - RAISED_PAIRS);
  const rearHomes = homes.map((home, leg): Vec3 => {
    const pair = leg % PAIRS;
    if (pair < RAISED_PAIRS) return home;
    const k = rearStand[pair - RAISED_PAIRS] / (spanM / 2);
    return [home[0] * k, home[1], home[2] * k];
  });
  const curlIn = n('fallCurlIn01');
  const strikes = beatOf(world, SPIDER, SPIDER_DOES.strikes);
  const flinches = beatOf(world, SPIDER, SPIDER_DOES.flinches);
  const stepBack = 'act' in strikes.on ? actOf(world, strikes.on.act) : fail('the beat of the strike hangs on no act of the table.');
  const lightAct = 'act' in flinches.on ? actOf(world, flinches.on.act) : fail('the beat of the flinch hangs on no act of the table.');
  const hitAct = world.table.areas.flatMap((a) => a.acts).find((a) => a.hits === SPIDER) ?? fail('the table has no act that hits the spider.');
  // The flood: the part of the table that comes back through the hall after the spider's own (its states stand in the hall's room under another unit).
  const hall = world.table.areas.findIndex((a) => a.area === areaId);
  if (hall < 0) fail(`the table has no part for area ${areaId}, the spider's hall.`);
  const hallUnit = world.table.areas[hall].unit;
  const back = world.table.areas.find((a, i) => i > hall && a.states.some((s) => s.room === hallUnit && s.unit !== hallUnit)) ?? fail(`the table has no later part that runs back through the hall \`${hallUnit}\`: the flood that takes the fallen spider.`);
  const floodFrom = routeIndex(world, back.states[0].id);
  const stateOf = (starts: string): string => { const beat = beatOf(world, SPIDER, starts); return 'state' in beat.on ? beat.on.state : fail(`the beat "${starts}" hangs on no state of the table.`); };
  const rearsAt = stateOf(SPIDER_DOES.rears);
  const meetsAct = world.table.areas.flatMap((a) => a.acts).find((a) => a.from === stateOf(SPIDER_DOES.drops) && a.to === rearsAt && a.thing === undefined) ?? fail('the table has no going from the cut webs to the rear.');
  const standOff = beatOf(world, SPIDER, SPIDER_DOES.standsOff);
  if (standOff.lastsSeconds === undefined) fail('the table gives the stand-off no length.');
  const numbers: SpiderNumbers = {
    unit: creature.unit,
    body, webs, landed, fight, walkerFight,
    fightGapM: distFlat(fight, walkerFight),
    floorY: floorY as number,
    standM,
    standLowerM,
    model,
    upHallDeg: headingOf(fight[0] - landed[0], fight[2] - landed[2]),
    travelM: distFlat(fight, landed),
    hips: around(hipM, 0),
    homes,
    upperM: n('upperLegM'),
    lowerM: n('lowerLegM'),
    legThickM: n('legThickM'),
    kneeMinDeg: n('kneeMinDegrees'),
    kneeMaxDeg: n('kneeMaxDegrees'),
    thoraxLength01: n('thoraxLength01'),
    fang: v3(numbersOf(b, SPIDER, 'fangM', 3), 'fangM'),
    stepTicks: ticks('stepSeconds'),
    stepLiftM: n('stepLiftM'),
    stepTriggerM: n('stepTriggerM'),
    stepLead01: n('stepLead01'),
    stepForcedReach01: n('stepForcedReach01'),
    comeSpeedMps: n('comeSpeedMps'),
    turnDegPerSecond: n('turnDegreesPerSecond'),
    dropTicks: ticks('dropSeconds'),
    hangLiftM: n('hangLiftM'),
    hangIn01: n('hangIn01'),
    landTicks: ticks('landSeconds'),
    landDipM: n('landDipM'),
    rearTicks: ticks('rearSeconds'),
    rearRiseTicks: ticks('rearRiseSeconds'),
    rearPitchDeg: n('rearPitchDegrees'),
    rearLiftM: n('rearLiftM'),
    rearFeet: pointsOf(b, SPIDER, 'rearFeetM', RAISED_PAIRS),
    rearHomes,
    strikeTicks: ticks('strikeSeconds'),
    strikeOutTicks: ticks('strikeOutSeconds'),
    strikeHoldTicks: ticks('strikeHoldSeconds'),
    strikeLungeM: n('strikeLungeM'),
    strikePitchDeg: n('strikePitchDegrees'),
    strikeFeet: pointsOf(b, SPIDER, 'strikeFeetM', RAISED_PAIRS),
    strikeReachM: n('strikeReachM'),
    standOffLowerM: n('standOffLowerM'),
    standOffTicks: Math.round((standOff.lastsSeconds as number) * config.clock.tickHz),
    hitReachM: n('hitReachM'),
    hitSwingMps: n('hitSwingMps'),
    mercySetBacks: n('mercySetBacks'),
    hurtTicks: ticks('hurtSeconds'),
    hurtBackM: n('hurtBackM'),
    hurtPitchDeg: n('hurtPitchDegrees'),
    flinchTicks: ticks('flinchSeconds'),
    flinchBackM: n('flinchBackM'),
    flinchFeet: pointsOf(b, SPIDER, 'flinchFeetM', RAISED_PAIRS),
    lightReachM: n('lightReachM'),
    lightHeightM: n('lightHeightM'),
    fallTicks: ticks('fallSeconds'),
    fallRollDeg: n('fallRollDegrees'),
    fallAsideM: n('fallAsideM'),
    fallFeet: homes.map((h): Vec3 => [Math.abs(h[0]) * curlIn, n('fallCurlUpM'), h[2] * curlIn]),
    tremorM: n('tremorM'),
    tremorDeg: n('tremorDegrees'),
    tremorTicks: numbersOf(b, SPIDER, 'tremorSeconds', SWINGS).map((seconds) => seconds * config.clock.tickHz),
    fangBareDeg: n('fangBareDegrees'),
    fangWorkDeg: n('fangWorkDegrees'),
    fangWorkTicks: n('fangWorkSeconds') * config.clock.tickHz,
    fangWorkApart01: n('fangWorkApart01'),
    followOver01: n('followOver01'),
    legLagTicks: numbersOf(b, SPIDER, 'legLagSeconds', SIDES * PAIRS).map((seconds) => Math.round(seconds * config.clock.tickHz)),
    abdomenLagTicks: Math.round(n('abdomenLagSeconds') * config.clock.tickHz),
    abdomenOver01: n('abdomenOver01'),
    states: { webs: stateOf(SPIDER_DOES.drops), rears: stateOf(SPIDER_DOES.rears), opening: stepBack.to, fallen: stateOf(SPIDER_DOES.falls) },
    hit: { act: hitAct.id, verb: hitAct.verb, thing: hitAct.thing ?? fail('the hit names no thing.'), tools: hitAct.needs?.inHand ?? [] },
    light: { act: lightAct.id, verb: lightAct.verb, thing: lightAct.thing ?? fail('the light names no thing.'), tools: lightAct.needs?.inHand ?? [] },
    meets: { act: meetsAct.id, verb: meetsAct.verb },
    clearM: (Math.max(body[0], body[2]) + config.walk.bodyWidthM) / 2,
    sweepM: hipM,
    setBackWhat: row.what,
    setBackPoint: point,
    floodFrom,
  };
  if (numbers.tremorTicks.some((ticks) => !(ticks > 0)) || !(numbers.fangWorkTicks > 0)) fail('creatures.spider.build: a swing of the shake and of the fangs is to be longer than nothing.');
  // A leg that lags the body has come to the far end of the strike before the strike turns back, and hangs let down before it lands.
  if (numbers.legLagTicks.some((lag) => lag < 0 || lag > numbers.strikeHoldTicks || lag >= numbers.dropTicks || lag >= numbers.landTicks)) fail('creatures.spider.build: no leg is to lag by less than nothing, by more than the strike holds, or by as long as the drop.');
  if (!(numbers.followOver01 >= 0 && numbers.followOver01 < 1)) fail('creatures.spider.build.followOver01: a raised leg is to swing past its place by a share of its way, from nothing to less than the whole.');
  if (numbers.strikeOutTicks + numbers.strikeHoldTicks >= numbers.strikeTicks) fail('creatures.spider.build: the strike\'s way out and its hold are to be shorter than the strike.');
  if (!(Math.max(...numbers.legLagTicks) < numbers.rearRiseTicks)) fail('creatures.spider.build: the leg that lags most is to start into the rise of a rear before the rise is over.');
  if (!(numbers.abdomenLagTicks >= 0 && numbers.abdomenLagTicks < numbers.rearRiseTicks)) fail('creatures.spider.build.abdomenLagSeconds: the abdomen is to start into the rise of a rear no sooner than the body and before the rise is over.');
  if (!(numbers.abdomenOver01 >= 0 && numbers.abdomenOver01 < 1)) fail('creatures.spider.build.abdomenOver01: the abdomen is to swing past its place by a share of its way, from nothing to less than the whole.');
  if (numbers.rearRiseTicks > numbers.rearTicks) fail('creatures.spider.build: the rise is to be no longer than the rear.');
  if (!(Number.isInteger(numbers.mercySetBacks) && numbers.mercySetBacks >= 1)) fail('creatures.spider.build.mercySetBacks: a whole number of set-backs, one or more.');
  made.set(world, numbers);
  return numbers;
}

/** No carry: the body stands at its place, every foot planted. */
export function noCarry(n: SpiderNumbers): Carry {
  return { aheadM: 0, asideM: 0, upM: 0, pitchDeg: 0, rollDeg: 0, abdomenDeg: 0, life01: 0, fangDeg: 0, lift: new Array<number>(SIDES * PAIRS).fill(0), held: n.homes.map((h): Vec3 => [Math.abs(h[0]), h[1], h[2]]) };
}

/**
 * The way of a leg that follows through: it starts from rest, is at its place when the body is (`x` 1), swings
 * past it by `over01` of its way and comes back to rest there, as a weight on a spring does. With no swing past
 * it is the plain ease.
 */
export function followThrough(x: number, over01: number): number {
  if (over01 <= 0) return ease(x);
  if (x <= 0) return 0;
  // A spring's answer to a step: how fast it dies against how fast it swings gives the share it swings past by.
  const dies = -Math.log(over01) / Math.PI;
  const swings = Math.PI - Math.atan(1 / dies);
  return 1 - Math.exp(-dies * swings * x) * (Math.cos(swings * x) + dies * Math.sin(swings * x));
}

/**
 * How late the abdomen starts into a change of pose, as a share of the rise of a rear: by a number of its own
 * (`creatures.spider.build.abdomenLagSeconds`, named by the lead's note of Dec 3, 2026, 6:46 AM MT), and by no leg's.
 */
export function abdomenLate01(n: SpiderNumbers): number {
  return n.abdomenLagTicks / n.rearRiseTicks;
}

/**
 * The carry on its way from `a` to `b`, `t` ticks into a change of pose that takes `ticks`: the body leads, and
 * each leg starts its own lag behind it, so that the two sides are no mirror and no two legs move in unison.
 * Where the change `follows`, a leg that is raised by it follows through. The abdomen follows through in every
 * change: it lags the body's pitch, swings past it and comes to rest, and what it was turned by before settles the same way.
 */
function blend(a: Carry, b: Carry, t: number, ticks: number, n: SpiderNumbers, follows = false): Carry {
  const k = ease(t / ticks);
  const legK = (leg: number): number => {
    const x = (t - n.legLagTicks[leg]) / ticks;
    return follows && b.lift[leg] > 0 ? followThrough(x, n.followOver01) : ease(x);
  };
  return {
    aheadM: mix(a.aheadM, b.aheadM, k), asideM: mix(a.asideM, b.asideM, k), upM: mix(a.upM, b.upM, k), pitchDeg: mix(a.pitchDeg, b.pitchDeg, k), rollDeg: mix(a.rollDeg, b.rollDeg, k),
    abdomenDeg: mix(a.abdomenDeg, b.abdomenDeg, followThrough(t / ticks, n.abdomenOver01)) + (b.pitchDeg - a.pitchDeg) * (followThrough(t / ticks - abdomenLate01(n), n.abdomenOver01) - k),
    life01: mix(a.life01, b.life01, k), fangDeg: mix(a.fangDeg, b.fangDeg, k),
    lift: a.lift.map((x, leg) => mix(x, b.lift[leg], legK(leg))),
    held: a.held.map((x, leg) => mix3(x, b.held[leg], legK(leg))),
  };
}

/** How far a leg has let its foot down from where it hangs drawn up, `t` ticks into the drop: 0 drawn up, 1 down at the floor. */
function letDown(n: SpiderNumbers, t: number, leg: number): number {
  return ease((t - n.legLagTicks[leg]) / n.dropTicks);
}

/** A carry with the front pairs held at the given places and the rest planted. */
function frontHeld(n: SpiderNumbers, feet: Vec3[], rest: Omit<Carry, 'lift' | 'held'>): Carry {
  const base = noCarry(n);
  const raised = (leg: number): boolean => leg % PAIRS < RAISED_PAIRS;
  return { ...rest, lift: base.lift.map((_, leg) => (raised(leg) ? 1 : 0)), held: base.held.map((h, leg) => (raised(leg) ? feet[leg % PAIRS] : h)) };
}

/** The carry of the body at a tick: where the action that runs has brought it from the carry it began with. */
export function carryAt(slot: SpiderSlot, tick: number, n: SpiderNumbers): Carry {
  const t = Math.max(0, tick - slot.since);
  // Low and still, and alive in it: the hold of the stand-off.
  const low: Carry = { ...noCarry(n), upM: n.standLowerM - n.standOffLowerM, life01: 1 };
  switch (slot.action) {
    case 'webs':
      return { ...noCarry(n), upM: n.webs[1] - n.landed[1] };
    case 'drop': {
      const k = Math.min(1, t / n.dropTicks);
      return { ...noCarry(n), upM: (n.webs[1] - n.landed[1]) * (1 - k * k) };
    }
    case 'land': {
      const k = Math.min(1, t / n.landTicks);
      const base = noCarry(n);
      // The body lands on the feet that are down; each foot that lags touches the floor its own few ticks after it.
      return {
        ...base, upM: -n.landDipM * Math.sin(Math.PI * k),
        lift: base.lift.map((_, leg) => 1 - letDown(n, n.dropTicks + t, leg)),
        held: n.homes.map((h): Vec3 => [Math.abs(h[0]) * n.hangIn01, h[1] + n.hangLiftM, h[2] * n.hangIn01]),
      };
    }
    case 'come':
      return blend(slot.from, noCarry(n), t, n.rearRiseTicks, n);
    case 'rear':
      return blend(slot.from, frontHeld(n, n.rearFeet, { aheadM: 0, asideM: 0, upM: n.rearLiftM + n.standLowerM, pitchDeg: n.rearPitchDeg, rollDeg: 0, abdomenDeg: 0, life01: 1, fangDeg: n.fangBareDeg }), t, n.rearRiseTicks, n, true);
    case 'strike': {
      const far = frontHeld(n, n.strikeFeet, { aheadM: n.strikeLungeM, asideM: 0, upM: n.standLowerM - n.standOffLowerM, pitchDeg: n.strikePitchDeg, rollDeg: 0, abdomenDeg: 0, life01: 0, fangDeg: n.fangBareDeg });
      const held = n.strikeOutTicks + n.strikeHoldTicks;
      if (t <= held) return blend(slot.from, far, t, n.strikeOutTicks, n);
      // The way back down ends with the strike for the leg that lags most, so that the stand-off begins from a pose that has come to rest.
      // It turns back from the pose it has come to by then: the legs are at the far end, the abdomen is where its own way out has left it.
      return blend(blend(slot.from, far, held, n.strikeOutTicks, n), { ...low, held: far.held }, t - held, Math.max(1, n.strikeTicks - held - Math.max(...n.legLagTicks)), n);
    }
    case 'standOff':
      return blend(slot.from, low, t, n.rearRiseTicks, n);
    case 'hurt': {
      const k = Math.min(1, t / n.hurtTicks);
      const c = blend(slot.from, { ...low, life01: 0, held: slot.from.held }, t, n.hurtTicks / 2, n);
      const knock = Math.sin(Math.PI * k);
      // The abdomen takes the knock its own share of it after the body: left behind as the body is thrown, still thrown as the body comes back.
      const after = Math.sin(Math.PI * clamp(t / n.hurtTicks - abdomenLate01(n), 0, 1));
      return { ...c, aheadM: c.aheadM - n.hurtBackM * knock, pitchDeg: c.pitchDeg + n.hurtPitchDeg * knock, abdomenDeg: c.abdomenDeg + n.hurtPitchDeg * (after - knock) };
    }
    case 'flinch': {
      const cower = frontHeld(n, n.flinchFeet, { aheadM: -n.flinchBackM, asideM: 0, upM: n.standLowerM - n.standOffLowerM, pitchDeg: 0, rollDeg: 0, abdomenDeg: 0, life01: 1, fangDeg: 0 });
      // A sharp began: it is in the cower as fast as a strike snaps out, and holds it.
      return blend(slot.from, cower, t, n.strikeOutTicks, n, true);
    }
    case 'fall':
    case 'fallen': {
      const down: Carry = { aheadM: 0, asideM: n.fallAsideM, upM: n.body[1] / 2 - n.standM, pitchDeg: 0, rollDeg: n.fallRollDeg, abdomenDeg: 0, life01: 0, fangDeg: 0, lift: new Array<number>(SIDES * PAIRS).fill(1), held: n.fallFeet };
      // An uneven give: the legs that lag the body curl in after it, also once it lies fallen, and then lie still.
      return blend(slot.from, down, t, n.fallTicks, n);
    }
  }
}

/**
 * How far a leg has buckled at a tick of a hit: 0 not at all, 1 wholly (kit/03-METHOD.md, The creatures, point 5:
 * bend, buckle and stumble on a hit, not a rigid shove). A stand-in: each leg gives way its own lag behind the
 * body, its knee sinking from up and out toward straight out to its side, and has caught itself again as the hurt
 * ends, so that no two give together and the pose the next action leads on from is whole. Outside a hurt no leg
 * is buckled. It needs no number of its own: a share of the knee's way, and the lags the legs have.
 */
export function buckle01(slot: SpiderSlot, tick: number, leg: number, n: SpiderNumbers): number {
  if (slot.action !== 'hurt') return 0;
  return Math.sin(Math.PI * clamp((tick - slot.since - n.legLagTicks[leg]) / (n.hurtTicks - Math.max(...n.legLagTicks)), 0, 1));
}

/** How far each leg has buckled at a tick: the way a pose is asked for it (`buckle01`, or another from a test that shows a check failing). */
export type BuckleOf = (slot: SpiderSlot, tick: number, leg: number, n: SpiderNumbers) => number;

/**
 * The foot that stumbles at this tick of a hit, and where it steps to; null where none does (kit/03-METHOD.md, The
 * creatures, point 5: bend, buckle and stumble on a hit, not a rigid shove). A stand-in: as the body is thrown back
 * its hindmost foot (of two as far back, the one whose leg lags less) steps back with it, as far as the hit throws
 * the body from where the foot stands, and with the next step it comes home, so that it stands at its place again as
 * the hurt ends. It steps only where both steps have room in the hurt, and only a foot that stands on the floor. It
 * needs no number of its own, and it is told from the tick the hurt began, by no clock of its own. `feet` are the
 * feet of this tick, a step that has run its length planted; the slot's own are those of the tick before.
 */
export function stumbles(slot: SpiderSlot, feet: readonly Foot[], tick: number, world: World, n: SpiderNumbers): { leg: number; to: Vec3 } | null {
  if (slot.action !== 'hurt' || n.stepTicks + n.stepTicks > n.hurtTicks) return null;
  const t = tick - slot.since;
  if (t !== 0 && t !== n.stepTicks) return null;
  const ahead = facing(slot.body.yawDeg);
  const behind = (leg: number): number => {
    const home = homeOf(world, n, slot.body, leg);
    return (slot.body.p[0] - home[0]) * ahead[0] + (slot.body.p[2] - home[2]) * ahead[2];
  };
  const leg = feet.map((_, at) => at).sort((a, b) => behind(b) - behind(a) || n.legLagTicks[a] - n.legLagTicks[b] || a - b)[0];
  /** Where a foot that stands at `from` stumbles to: as far back as the hit throws the body, on the floor there. */
  const out = (from: Vec3): Vec3 => {
    const [x, z] = [from[0] - ahead[0] * n.hurtBackM, from[2] - ahead[2] * n.hurtBackM];
    return [x, floorUnder(world, n, x, z), z];
  };
  if (feet[leg].began >= 0) return null;
  if (t === 0) return carryAt(slot, tick, n).lift[leg] <= 0 ? { leg, to: out(feet[leg].p) } : null;
  const was = slot.feet[leg];
  const stumbled = out(was.from);
  return was.began === slot.since && was.to.every((v, i) => v === stumbled[i]) ? { leg, to: homeOf(world, n, slot.body, leg) } : null;
}

/** How long a held pose lasts where nothing ends it sooner, in ticks; nothing for an action that is no hold. */
export function holdTicks(action: SpiderAction, n: SpiderNumbers): number | null {
  if (action === 'rear') return n.rearTicks;
  if (action === 'standOff') return n.standOffTicks;
  if (action === 'flinch') return n.flinchTicks;
  return null;
}

/**
 * The leg whose foot plants again at this tick of a hold, or -1 (kit/03-METHOD.md, The creatures, point 2: life in
 * held poses, feet re-planting). A stand-in: once the pose has been come to (the rise of a rear), one foot that
 * stands on the floor lifts in a step of the gait and is set down again at its place under the body; then all
 * stand for as long as a step lasts, and the next one goes, in the order of the legs' lags, so that no two go
 * together and the two sides are no mirror. None begins that would not be down again as the hold runs out, and
 * none while another foot is in the air. It is told from the tick the action began, and from no clock of its own.
 *
 * The place of a hold is its own (`holdHomes`): while the spider rears the hind feet stand spread out. A foot the
 * hold keeps on the floor that stands farther from its place than a step of the gait is triggered at goes before
 * the others, the farthest first, one step after the other from the tick the hold began: so the hind feet step out
 * as the body rises, one at a time, and step home again in the stand-off after; no planted foot is moved.
 */
export function plantsAgain(slot: SpiderSlot, feet: readonly Foot[], tick: number, n: SpiderNumbers): number {
  const lasts = holdTicks(slot.action, n);
  const t = tick - slot.since;
  if (lasts === null || t + n.stepTicks > lasts || feet.some((f) => f.began >= 0)) return -1;
  const lift = carryAt(slot, tick, n).lift;
  const down = lift.map((_, leg) => leg).filter((leg) => lift[leg] <= 0).sort((a, b) => n.legLagTicks[a] - n.legLagTicks[b] || a - b);
  // A foot that stands off its place in this hold goes first: one the pose come to keeps on the floor, the farthest first, a step after a step.
  const kept = carryAt(slot, slot.since + n.rearRiseTicks, n).lift;
  const places = holdHomes(slot.action, n);
  const turnOf = bodyTurn(slot.body.yawDeg, 0, 0);
  const off = (leg: number): number => {
    const h = turned(turnOf, places[leg]);
    return Math.hypot(feet[leg].p[0] - slot.body.p[0] - h[0], feet[leg].p[2] - slot.body.p[2] - h[2]);
  };
  const astray = down.filter((leg) => kept[leg] <= 0 && off(leg) > n.stepTriggerM).sort((a, b) => off(b) - off(a) || n.legLagTicks[a] - n.legLagTicks[b] || a - b);
  if (astray.length > 0) return t % n.stepTicks === 0 ? astray[0] : -1;
  if (t < n.rearRiseTicks) return -1;
  const turn = (t - n.rearRiseTicks) / (n.stepTicks + n.stepTicks);
  if (!Number.isInteger(turn)) return -1;
  return down.length > 0 ? down[turn % down.length] : -1;
}

/** The floor under a point: the walk's ground where a folder has handed one in there, the hall's own height otherwise. */
export function floorUnder(world: World, n: SpiderNumbers, x: number, z: number): number {
  return floorAt(world.ground, x, z) ?? n.floorY;
}

/** The places of the feet in a hold, in the body's own frame: the reared ones while the spider rears, the stand's in every other. */
export function holdHomes(action: SpiderAction, n: SpiderNumbers): readonly Vec3[] {
  return action === 'rear' ? n.rearHomes : n.homes;
}

/** Where a foot's place under the body is, on the floor, for a body that stands at `p` with a heading; `reared` gives the place it has while the spider rears (`rearHomes`). */
export function homeOf(world: World, n: SpiderNumbers, body: { p: Vec3; yawDeg: number }, leg: number, reared = false): Vec3 {
  const h = turned(bodyTurn(body.yawDeg, 0, 0), (reared ? n.rearHomes : n.homes)[leg]);
  const x = body.p[0] + h[0];
  const z = body.p[2] + h[2];
  return [x, floorUnder(world, n, x, z), z];
}

/** Where a foot of the gait is at a tick: planted, or on the arc of its step. */
export function gaitFoot(foot: Foot, tick: number, n: SpiderNumbers): Vec3 {
  if (foot.began < 0) return foot.p;
  const k = Math.min(1, Math.max(0, (tick - foot.began) / n.stepTicks));
  const at = mix3(foot.from, foot.to, ease(k));
  return [at[0], at[1] + n.stepLiftM * Math.sin(Math.PI * k), at[2]];
}

/** One leg as it stands at a tick. */
export interface LegPose extends LegSolved {
  hip: Vec3;
  /** Where the foot is asked to be. */
  foot: Vec3;
  /** True while the foot bears on the floor: it may not slide then. */
  planted: boolean;
  /** The way the knee is held at this tick: it lies in the plane of the hip, the foot and this, on this side. */
  pole: Vec3;
}

/** The spider as it stands at a tick. */
export interface SpiderPose {
  /** The middle of the body, and its turn. */
  p: Vec3;
  q: Quat;
  yawDeg: number;
  carry: Carry;
  legs: LegPose[];
  /** How far each fang stands spread out to its own side at this tick, in degrees: bared, and working. */
  fangDeg: number[];
  /** How far the abdomen stands turned on its joint at this tick, in degrees: what the carry asks, as far as the floor lets it. */
  abdomenDeg: number;
}

/** A box of the body in the body's own frame: its piece, its size and its middle. */
export interface OwnBox { piece: string; size: Vec3; at: Vec3 }

/** The body in two boxes, in its own frame: the front piece and the abdomen, along the body's own z (ahead is less than nothing). */
export function bodyBoxes(n: SpiderNumbers): OwnBox[] {
  const [across, high, long] = n.body;
  const front = long * n.thoraxLength01;
  return [
    { piece: 'thorax', size: [across * (1 - n.thoraxLength01), high * (1 - n.thoraxLength01), front], at: [0, 0, -(long - front) / 2] },
    { piece: 'abdomen', size: [across, high, long - front], at: [0, 0, front / 2] },
  ];
}

/** A box of the body as it stands in the world: its piece, its size, its middle and its turn. */
export interface BodyPiece { piece: string; size: Vec3; p: Vec3; q: Quat }

/**
 * The body's boxes as they stand in the world, for a body whose middle is at `p`, turned by `q`: the front piece
 * goes with the body, and the abdomen is turned on its joint (where the two boxes meet, at the body's own line) by
 * `abdomenDeg` more.
 */
export function bodyPieces(p: Vec3, q: Quat, abdomenDeg: number, n: SpiderNumbers): BodyPiece[] {
  const [thorax, abdomen] = bodyBoxes(n);
  const joint: Vec3 = [0, 0, abdomen.at[2] - abdomen.size[2] / 2];
  const turn = quatTimes(q, quatAbout('x', abdomenDeg));
  return [
    { piece: thorax.piece, size: thorax.size, p: add(p, turned(q, thorax.at)), q },
    { piece: abdomen.piece, size: abdomen.size, p: add(add(p, turned(q, joint)), turned(turn, sub(abdomen.at, joint))), q: turn },
  ];
}

/** How deep a point of the world lies inside the body's boxes as they stand, each grown by `grownM`: nothing or less where it is outside them all. */
export function insideBodyM(pieces: readonly BodyPiece[], at: Vec3, grownM: number): number {
  let deep = -Infinity;
  for (const piece of pieces) {
    const own = turned([-piece.q[0], -piece.q[1], -piece.q[2], piece.q[3]], sub(at, piece.p));
    deep = Math.max(deep, Math.min(...piece.size.map((size, axis) => size / 2 + grownM - Math.abs(own[axis]))));
  }
  return deep;
}

/** The corners of a box, from its middle: the rig's own. */
export const CORNERS: Vec3[] = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z): Vec3 => [x / 2, y / 2, z / 2])));
/** Into how many pieces a lower leg is cut where it is measured against the body, and how often a foot in the air is moved out of it: the rig's own. */
const LEG_PIECES = 8;
/** Of how many swings the shake of a hold is made, and into how many ways (up, pitch, roll) it is set out of step: the rig's own. */
const SWINGS = 2;
const SHAKE_WAYS = 3;
const CLEAR_TRIES = 8;
/** How often the share of its turn that the floor leaves the abdomen is halved to find it: the rig's own. */
const FLOOR_HALVINGS = 24;
/** The ends of the abdomen along the body, as the signs of its corners: the far end (away from the joint), and both. The rig's own. */
const FAR_END: readonly number[] = [1];
const BOTH_ENDS: readonly number[] = [-1, 1];

/** A quarter of a turn, in degrees: the body's own right stands that far from its heading. */
const QUARTER_TURN_DEGREES = 90;

/** The pose at a tick: a function of the slot, the tick and the world, and of nothing else. */
export function spiderPose(slot: SpiderSlot, tick: number, world: World, buckleOf: BuckleOf = buckle01): SpiderPose {
  const n = spiderNumbers(world);
  const carry = carryAt(slot, tick, n);
  // On a hit the legs buckle, each its own share. The body has nowhere to sink to: where it stands off it lies on the floor already.
  const buckled = Array.from({ length: SIDES * PAIRS }, (_, leg) => buckleOf(slot, tick, leg, n));
  // The life of a hold: the body shakes by two swings that do not fall in step, each way of the shake out of step with the others.
  const swing = (ticks: number, shift01: number): number => Math.sin(2 * Math.PI * (tick / ticks + shift01));
  const shake = (way: number): number => (carry.life01 * n.tremorTicks.reduce((sum, ticks, i) => sum + swing(ticks, (way * (i + 1)) / SHAKE_WAYS), 0)) / n.tremorTicks.length;
  const q = bodyTurn(slot.body.yawDeg, carry.pitchDeg + n.tremorDeg * shake(1), carry.rollDeg + n.tremorDeg * shake(2));
  const right = facing(slot.body.yawDeg - QUARTER_TURN_DEGREES);
  let p = add(add(slot.body.p, [0, carry.upM + n.tremorM * shake(0), 0]), [facing(slot.body.yawDeg)[0] * carry.aheadM + right[0] * carry.asideM, 0, facing(slot.body.yawDeg)[2] * carry.aheadM + right[2] * carry.asideM]);
  const inAir = slot.action === 'webs' || slot.action === 'drop';
  // On the floor the body lies on it, never in it: as it pitches or rolls, its lowest corner carries it.
  if (!inAir) {
    let under = 0;
    for (const box of bodyBoxes(n)) for (const c of CORNERS) {
      const at = add(p, turned(q, [box.at[0] + c[0] * box.size[0], box.at[1] + c[1] * box.size[1], box.at[2] + c[2] * box.size[2]]));
      under = Math.max(under, floorUnder(world, n, at[0], at[2]) - at[1]);
    }
    if (under > 0) p = add(p, [0, under, 0]);
  }
  // The abdomen turns on its joint as far as the floor lets its far end go: the body is carried as above, and the
  // abdomen's end never goes into the floor to follow it. Where the turn then puts the abdomen's near edge under
  // the floor (a body that lies nose down on that edge), the whole body is carried by that much more.
  let abdomenDeg = carry.abdomenDeg;
  if (!inAir && abdomenDeg !== 0) {
    const underAt = (deg: number, ends: readonly number[]): number => {
      const piece = bodyPieces(p, q, deg, n)[1];
      let most = -Infinity;
      for (const c of CORNERS) {
        if (!ends.includes(Math.sign(c[2]))) continue;
        const at = add(piece.p, turned(piece.q, [c[0] * piece.size[0], c[1] * piece.size[1], c[2] * piece.size[2]]));
        most = Math.max(most, floorUnder(world, n, at[0], at[2]) - at[1]);
      }
      return most;
    };
    if (underAt(abdomenDeg, FAR_END) > 0) {
      let free = 0;
      let held = 1;
      for (let i = 0; i < FLOOR_HALVINGS; i += 1) {
        const share = (free + held) / 2;
        if (underAt(abdomenDeg * share, FAR_END) > 0) held = share;
        else free = share;
      }
      abdomenDeg *= free;
    }
    const under = underAt(abdomenDeg, BOTH_ENDS);
    if (under > 0) p = add(p, [0, under, 0]);
  }
  const pieces = bodyPieces(p, q, abdomenDeg, n);
  // In the webs and in the drop the feet hang under the body: drawn up and in, and let down to the floor as it lands.
  const letOf = (leg: number): number => (slot.action === 'drop' ? letDown(n, tick - slot.since, leg) : 0);
  // No knee goes past its limits: the rig keeps them itself, and a foot they do not let a leg reach is missed, in the open.
  const knee = { minDeg: n.kneeMinDeg, maxDeg: n.kneeMaxDeg };
  const legs: LegPose[] = [];
  for (let leg = 0; leg < SIDES * PAIRS; leg += 1) {
    const side = leg < PAIRS ? -1 : 1;
    const hip = add(p, turned(q, n.hips[leg]));
    // The knee is held up and out to the side, also when the body rears; as the body rolls down in its fall the knees fold up over it.
    // A leg that buckles lets its knee sink from up and out toward straight out to its side.
    const folded = n.fallRollDeg === 0 ? 0 : Math.min(1, Math.abs(carry.rollDeg / n.fallRollDeg));
    const out = turned(bodyTurn(slot.body.yawDeg, 0, 0), [side * (1 - folded), 1 - buckled[leg] * (1 - folded), 0]);
    const g = inAir ? null : gaitFoot(slot.feet[leg], tick, n);
    const lift = carry.lift[leg];
    if (g && lift <= 0) {
      legs.push({ hip, foot: g, planted: slot.feet[leg].began < 0, pole: out, ...solveLeg(hip, g, n.upperM, n.lowerM, out, knee) });
      continue;
    }
    // A foot in the air: where the pose asks it, moved out to its own side by `outM` of the body's own frame.
    const footAt = (outM: number): Vec3 => {
      if (!g) {
        const home = n.homes[leg];
        const let01 = letOf(leg);
        const inK = mix(n.hangIn01, 1, let01);
        return add(p, turned(q, [home[0] * inK + side * outM, home[1] + n.hangLiftM * (1 - let01), home[2] * inK]));
      }
      const held = carry.held[leg];
      const at = add(mix3(g, add(p, turned(q, [side * Math.abs(held[0]), held[1], held[2]])), lift), turned(q, [side * outM, 0, 0]));
      // A foot that is carried is carried over the floor, never through it: as the body rolls down, the feet of its low side come to lie on the floor.
      return [at[0], Math.max(at[1], floorUnder(world, n, at[0], at[2])), at[2]];
    };
    // No leg goes into the spider's own body: a foot in the air whose lower leg would lie in it is moved out until the leg is clear.
    let outM = 0;
    let foot = footAt(outM);
    let solved = solveLeg(hip, foot, n.upperM, n.lowerM, out, knee);
    for (let i = 0; i < CLEAR_TRIES; i += 1) {
      let deep = -Infinity;
      for (let k = 0; k <= LEG_PIECES; k += 1) deep = Math.max(deep, insideBodyM(pieces, mix3(solved.knee, solved.tip, k / LEG_PIECES), n.legThickM / 2));
      if (deep <= 0) break;
      outM += deep + n.legThickM / 2;
      foot = footAt(outM);
      solved = solveLeg(hip, foot, n.upperM, n.lowerM, out, knee);
    }
    legs.push({ hip, foot, planted: false, pole: out, ...solved });
  }
  const fangDeg = Array.from({ length: SIDES }, (_, side) => carry.fangDeg + n.fangWorkDeg * carry.life01 * swing(n.fangWorkTicks, side * n.fangWorkApart01));
  return { p, q, yawDeg: slot.body.yawDeg, carry, legs, fangDeg, abdomenDeg };
}

/** A fang at a pose: its side, its middle and its turn. */
export interface FangPose { side: number; p: Vec3; q: Quat }

/**
 * The two fangs at a pose: hung under the front of the body, so that they show to the walker when it rears, and
 * folded ahead about where they hang by as much as the floor asks, so that they never lie in it.
 */
export function fangsOf(pose: SpiderPose, n: SpiderNumbers, world: World): FangPose[] {
  const thorax = bodyBoxes(n)[0];
  const [thick, long, deep] = n.fang;
  // The body's own up and its own back, as high as each stands in the world.
  const up = turned(pose.q, [0, 1, 0])[1];
  const behind = turned(pose.q, [0, 0, 1])[1];
  const out: FangPose[] = [];
  for (let side = 0; side < SIDES; side += 1) {
    // Spread to its side it hangs as much lower as its upper edge would else rise into the body, and reaches as much less far down.
    const spread = (Math.abs(pose.fangDeg[side]) * Math.PI) / 180;
    const hung = add(pose.p, turned(pose.q, [(side === 0 ? -1 : 1) * thick * 2, -thorax.size[1] / 2 - (thick / 2) * Math.sin(spread), -(n.body[2] - deep) / 2]));
    const reach = long * Math.cos(spread) + (thick / 2) * Math.sin(spread);
    // The room under where it hangs, less the fang's own thickness, as a part of its reach.
    const room = Math.max(0, hung[1] - floorUnder(world, n, hung[0], hung[2]) - (thick + deep) / 2) / reach;
    const foldDeg = up <= room ? 0 : ((Math.atan2(behind, up) + Math.acos(Math.min(1, room / Math.hypot(up, behind)))) * 180) / Math.PI;
    // Folded ahead as the floor asks, then spread out to its own side: bared as it rears, working in a hold.
    const q = quatTimes(quatTimes(pose.q, quatAbout('x', foldDeg)), quatAbout('z', (side === 0 ? -1 : 1) * pose.fangDeg[side]));
    out.push({ side, p: add(hung, turned(q, [0, -long / 2, 0])), q });
  }
  return out;
}

/** The slot of a spider that stands whole at a place with every foot planted under it. */
export function standing(world: World, action: SpiderAction, tick: number, body: { p: Vec3; yawDeg: number }, cameM: number): SpiderSlot {
  const n = spiderNumbers(world);
  const feet: Foot[] = [];
  for (let leg = 0; leg < SIDES * PAIRS; leg += 1) {
    const home = homeOf(world, n, body, leg);
    feet.push({ p: home, from: home, to: home, began: -1 });
  }
  return { action, since: tick, from: noCarry(n), dropAt: -1, own: false, catches: false, body: { p: [body.p[0], body.p[1], body.p[2]], yawDeg: body.yawDeg }, cameM, feet, near: false, lit: false, blade: null };
}

/** The way from one point to another on the floor, as a heading; the fallback where they are the same. */
export function headingTo(from: Vec3, to: Vec3, fallback: number): number {
  const d = sub(to, from);
  return Math.hypot(d[0], d[2]) > 0 ? headingOf(d[0], d[2]) : fallback;
}
