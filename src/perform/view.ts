// What the performer has in view (the lead's rulings of Dec 3, 2026, 6:38 AM MT): a thing is in the frame as he
// takes it, and the spider is in the frame as it begins to drop. The frame is the one the capture draws from his
// head: formats.captureFovDegrees wide (addendum 005, rule 19), as high as the preview's shape makes it. No
// picture is drawn here: a place in the frame is a sum from the head's pose.
import type { Pose, Quat, Shape, Vec3, World, WorldState } from '../walk/contract.ts';
import { movingOf, slotOf } from '../walk/state.ts';
import { HANDS, HAND_NAMES } from '../hands/numbers.ts';
import { gripPoint, isRound, sizeOf } from '../hands/places.ts';
import { drawing as handsDrawing, partOf as handsPartOf } from '../hands/draw.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { add, turned } from '../creatures/math.ts';
import { SPIDER, bodyBoxes, spiderNumbers, spiderPose, standing, type SpiderAction, type SpiderPose, type SpiderSlot } from '../creatures/spider/rig.ts';
import { spiderShapes } from '../creatures/reach.ts';
import { handsRead } from '../creatures/hands.ts';
import { CUT, cutBuildOf, cutRow } from '../scenes/cut.ts';
import { grown, shapeOf, thingOf, within } from '../scenes/area.ts';
import { gapTo, turnedBy } from '../walk/geometry.ts';
import { less } from './motion.ts';
import { buildOf } from './numbers.ts';

/** A place in the frame: `x` to the right and `y` up from its middle, each 1 at the frame's edge; `ahead` is false for a point behind the head. */
export interface Framed { x: number; y: number; ahead: boolean }

/** The tangents of half the view's width and of half its height. */
export function viewOf(world: Pick<World, 'sources'>): { halfWide: number; halfHigh: number } {
  const formats = (world.sources.config as unknown as { formats?: { captureFovDegrees?: number; preview?: { width?: number; height?: number } } }).formats;
  const wide = formats?.captureFovDegrees;
  const width = formats?.preview?.width;
  const height = formats?.preview?.height;
  if (typeof wide !== 'number' || typeof width !== 'number' || typeof height !== 'number' || !(wide > 0) || !(width > 0) || !(height > 0)) throw new Error('The performer: formats.captureFovDegrees or formats.preview is missing from config/showcase.json.');
  const halfWide = Math.tan((wide * Math.PI) / 360);
  return { halfWide, halfHigh: (halfWide * height) / width };
}

/** Where a point of the world stands in the frame drawn from a head. */
export function framed(world: Pick<World, 'sources'>, head: Pose, at: Vec3): Framed {
  const [x, y, z, w] = head.q;
  const d = less(at, head.p);
  // The point in the head's own frame: turned back by the head's turn.
  const cx = y * d[2] - z * d[1];
  const cy = z * d[0] - x * d[2];
  const cz = x * d[1] - y * d[0];
  const own: Vec3 = [
    d[0] - 2 * (w * cx - (y * cz - z * cy)),
    d[1] - 2 * (w * cy - (z * cx - x * cz)),
    d[2] - 2 * (w * cz - (x * cy - y * cx)),
  ];
  const view = viewOf(world);
  const far = -own[2];
  if (!(far > 0)) return { x: Infinity, y: Infinity, ahead: false };
  return { x: own[0] / far / view.halfWide, y: own[1] / far / view.halfHigh, ahead: true };
}

/** True for a place inside the frame, `edge01` of the half frame kept free at each side. */
export const inFrame = (f: Framed, edge01 = 0): boolean => f.ahead && Math.abs(f.x) <= 1 - edge01 && Math.abs(f.y) <= 1 - edge01;

/** A thing seen: where it stood in the frame, and where each line of words that showed beside it stood. */
export interface Seen { tick: number; what: string; at: Vec3; framed: Framed; lines: Framed[] }

/** The action through which its body and its eyes stay in his frame: the strike. The rig's own name. */
export const STRIKE: SpiderAction = 'strike';

/**
 * The spider's eyes for a pose of its body: the top of the front of its front piece, in the middle. The rig has no
 * eyes of their own yet; where it gains them, they are read here.
 */
export function spiderEyes(world: World, pose: { p: Vec3; q: Quat }): Vec3 {
  const front = bodyBoxes(spiderNumbers(world))[0];
  return add(pose.p, turned(pose.q, [0, front.size[1] / 2, front.at[2] - front.size[2] / 2]));
}

/** One strike of the spider: the tick it starts, its ticks, and at how many of them its body and its eyes stood in his frame. */
export interface Strike { tick: number; ticks: number; body: number; eyes: number }

/** The spider's action in which it shrinks from the light. The rig's own name. */
const SHRINKS: SpiderAction = 'flinch';
/** The spider's actions in which it rears and in which it comes after him. The rig's own names. */
const REARS: SpiderAction = 'rear';
const COMES: SpiderAction = 'come';
/**
 * A rear begun where the table has the spider rear: its first tick, its length, where its eyes stand in his frame at
 * its last tick, and whether it shrank from the light at its end; and at that last tick: how much of his frame's
 * width it takes as it is drawn (`drawnSpanM`, `spanShare`), where each of his hands stands in his frame, where the
 * highest of its legs' joints as they are drawn stands in his frame (`drawnTop`), and how far the lantern he holds up
 * is from the middle of its body's ball, in metres (infinite where he holds none up).
 */
export interface Reared { tick: number; ticks: number; eyes: Framed; shrank: boolean; wide: number; hands: Framed[]; top: Framed; lightM: number }

/**
 * How far before the spider's place the camera of the picture of the spider would stand if it saw as wide as his
 * frame does and showed the spider as wide as that picture does: as far as that camera stands before the place
 * (world/layout.json: the camera of the spider's area whose picture is the first of `creatures.spider.pictures`,
 * by `keys`), times what its width of view is of his own (`formats.captureFovDegrees`). Null where the layout has
 * no such camera.
 */
export function picturedFarM(world: Pick<World, 'sources'>): number | null {
  const config = world.sources.config as unknown as { creatures: Record<string, { area?: string; pictures?: string[] }>; keys?: Record<string, { now?: string; file?: string }> };
  const picture = config.creatures[SPIDER]?.pictures?.[0];
  const key = picture === undefined ? undefined : config.keys?.[picture];
  const area = world.sources.layout.areas.find((a) => (a as { id?: string }).id === config.creatures[SPIDER]?.area) as { cameras?: { picture?: string; picture_size?: number[]; p?: number[]; vfov_deg?: number }[] } | undefined;
  const camera = (area?.cameras ?? []).find((c) => key !== undefined && (c.picture === key.now || c.picture === key.file) && Array.isArray(c.p) && c.p.length === 3 && Array.isArray(c.picture_size) && c.picture_size.length === 2 && typeof c.vfov_deg === 'number');
  if (!camera?.p || !camera.picture_size || camera.vfov_deg === undefined) return null;
  const at = spiderNumbers(world as World).fight;
  const halfWide = (Math.tan((camera.vfov_deg * Math.PI) / 360) * camera.picture_size[0]) / camera.picture_size[1];
  return (Math.hypot(camera.p[0] - at[0], camera.p[2] - at[2]) * halfWide) / viewOf(world).halfWide;
}

/** The span the plan gives the spider, in metres (`creatures.spider.build.legSpanM`): what the picture of it is read by. */
const plannedSpanM = (world: Pick<World, 'sources'>): number => (world.sources.config as unknown as { creatures: Record<string, { build: { legSpanM: number } }> }).creatures[SPIDER].build.legSpanM;

/** How wide the spider stands in a pose as it is drawn: across its body, over the knees and the tips of its legs, in metres. */
export function drawnSpanM(pose: SpiderPose): number {
  const across = turned(pose.q, [1, 0, 0]);
  const at = pose.legs.flatMap((leg) => [leg.knee, leg.tip]).map((point) => (point[0] - pose.p[0]) * across[0] + (point[1] - pose.p[1]) * across[1] + (point[2] - pose.p[2]) * across[2]);
  return at.length === 0 ? 0 : Math.max(...at) - Math.min(...at);
}

/** The highest of its legs' joints in a pose as it is drawn: a knee or a tip. The body's own place where it has no legs. */
export function drawnTop(pose: SpiderPose): Vec3 {
  return pose.legs.flatMap((leg) => [leg.knee, leg.tip]).reduce<Vec3>((top, point) => (point[1] > top[1] ? [point[0], point[1], point[2]] : top), [pose.p[0], pose.p[1], pose.p[2]]);
}

/** That width at the last tick of a rear at its place, where the table has it rear. */
export function rearedSpanM(world: World): number {
  const n = spiderNumbers(world);
  return drawnSpanM(spiderPose(standing(world, REARS, 0, { p: n.fight, yawDeg: n.upHallDeg }, n.travelM), n.rearTicks - 1, world));
}

/**
 * How far before the reared spider he stands for it to be as wide in his frame as the picture has it: `picturedFarM`,
 * by what its width as it is drawn reared is of the span the plan gives it. A spider drawn narrower than the plan's
 * span is stood nearer to, one drawn wider further from. Null where the layout has no camera for the picture.
 */
export function picturedStandM(world: World): number | null {
  const far = picturedFarM(world);
  return far === null ? null : (far * rearedSpanM(world)) / plannedSpanM(world);
}

/** How much of his frame's width a span of `spanM` takes, seen from `farM` before it. */
export function spanShare(world: Pick<World, 'sources'>, farM: number, spanM: number): number {
  return spanM / (2 * farM * viewOf(world).halfWide);
}
/** The fight as he sees it: each such rear, and of the ticks the spider comes after him, at how many its eyes stand at the middle of his frame's height. */
export interface Fight { rears: Reared[]; come: { ticks: number; mid: number } }
/** As near the middle of the frame's height as counts for looking a thing in the eyes: half of the middle third. */
const MID = 1 / 6;
/** How much of the half frame is to be free over its eyes as a rear ends, for his head to have gone up with it: a quarter. */
const OVER = 1 / 4;

/**
 * Whether he stands so far from the spider that its whole strike lies in his frame while he looks it in the eyes
 * as they stand reared: the eyes at the far end of the strike rise from his own no further under the reared ones
 * than half his frame is high. `riseUp`, `riseFar`: how the reared eyes and the eyes at the strike's far end rise
 * from his, in radians.
 */
export function strikeInFrame(world: Pick<World, 'sources'>, riseUp: number, riseFar: number): boolean {
  return Math.tan(Math.min(Math.PI / 2 - 1e-6, Math.max(0, riseUp - riseFar))) < viewOf(world).halfHigh;
}
/**
 * His look in the fight beside the picture of the spider (the cut list's line of it: "there it rears, and the
 * head goes up with it"): at the last tick of each rear before the lantern (one that ends in its shrinking from the
 * light) its eyes stand in his frame with a quarter of the half frame free about them; and as it comes after him he
 * looks it in the eyes: they stand at the middle of his frame's height at most of those ticks.
 *
 * At the first of those rears, which he sees from his far stand (the deputy's notes n3049 and n3055 of Dec 7, 2026:
 * "make his head follow the spider's eyes as it is drawn reared there, not by a stored height"): its eyes as they
 * are drawn stand at the middle of his frame's height, and the highest of its raised legs' joints as they are drawn
 * stands in his frame.
 */
export function fightLookFaults(watch: Fight): string[] {
  const out: string[] = [];
  const lit = watch.rears.filter((rear) => rear.shrank);
  if (lit.length === 0) out.push('the spider never rears before the lantern and shrinks from it');
  for (const rear of lit) if (!inFrame(rear.eyes, OVER)) out.push(`the rear from tick ${rear.tick}: at its last tick its eyes stand at x ${rear.eyes.x.toFixed(2)}, y ${rear.eyes.y.toFixed(2)} of his frame (1 is the edge): his head has not gone up with it`);
  if (lit.length > 0 && inFrame(lit[0].eyes, OVER)) {
    const first = lit[0];
    if (!(Math.abs(first.eyes.y) <= MID)) out.push(`the first rear before the lantern, from tick ${first.tick}: at its last tick its eyes stand at y ${first.eyes.y.toFixed(2)} of his frame, off the middle of its height: his head does not follow its eyes as it is drawn reared`);
    if (!inFrame(first.top)) out.push(`the first rear before the lantern, from tick ${first.tick}: at its last tick the highest of its raised legs stands at x ${first.top.x.toFixed(2)}, y ${first.top.y.toFixed(2)} of his frame (1 is the edge): it does not stand whole in his frame`);
  }
  if (!(watch.come.ticks > 0)) out.push('the spider never comes after him');
  else if (!(watch.come.mid * 2 > watch.come.ticks)) out.push(`as it comes after him its eyes stand at the middle of his frame's height at ${watch.come.mid} of ${watch.come.ticks} ticks: he does not look it in the eyes`);
  return out;
}

/**
 * Where he stands in the fight beside the picture of the spider (the deputy's note n3049 of Dec 7, 2026: "the
 * lantern fills the lower left and the spider is too near to read; stand back so its span reads as in `S08`"). At
 * the last tick of each rear that ends in its shrinking from the light: the spider as it is drawn takes no more of
 * his frame's width than it does reared from where its strike just reaches (`creatures.spider.build.strikeReachM`),
 * and neither of his hands stands in his frame (the lantern hangs under the hand that holds it). And at the first
 * of them it is as wide as the picture has it (`picturedStandM`), within what a body's width (`walk.bodyWidthM`)
 * nearer makes it; or, where the lantern's light does not reach its body from so far
 * (`creatures.spider.build.lightReachM` and the body's ball), he holds the lantern at the far end of its reach,
 * within two bodies' widths (the one he keeps in hand for the light to count, and one more).
 */
export function fightStandFaults(world: World, watch: Fight): string[] {
  const out: string[] = [];
  const lit = watch.rears.filter((rear) => rear.shrank);
  if (lit.length === 0) return ['the spider never rears before the lantern and shrinks from it'];
  const reared = rearedSpanM(world);
  const most = spanShare(world, spiderNumbers(world).strikeReachM, reared);
  for (const rear of lit) {
    if (!(rear.wide <= most)) out.push(`the rear from tick ${rear.tick}: at its last tick it takes ${rear.wide.toFixed(2)} of his frame's width, over ${most.toFixed(2)}: he stands within its strike, too near to read it`);
    const shown = rear.hands.filter((hand) => inFrame(hand)).length;
    if (shown > 0) out.push(`the rear from tick ${rear.tick}: at its last tick ${shown} of his hands stand in his frame: they do not rest low`);
  }
  const far = picturedStandM(world);
  if (far === null) out.push('the layout has no camera for the picture of the spider');
  else {
    const body = (world.sources.config as unknown as { walk: { bodyWidthM: number } }).walk.bodyWidthM;
    const pictured = spanShare(world, far - body, reared);
    const n = spiderNumbers(world);
    const ball = spiderShapes(standing(world, REARS, 0, { p: n.fight, yawDeg: n.upHallDeg }, n.travelM), n.rearTicks - 1, world).find((b) => b.verb === n.light.verb && b.thing === n.light.thing);
    const reachM = n.lightReachM + (ball?.radiusM ?? 0);
    if (!(lit[0].wide <= pictured) && !(lit[0].lightM >= reachM - 2 * body)) out.push(`the first rear before the lantern, from tick ${lit[0].tick}: it takes ${lit[0].wide.toFixed(2)} of his frame's width, over the picture's ${pictured.toFixed(2)}, and the lantern is ${lit[0].lightM.toFixed(2)} m from the middle of its body, where its light reaches ${reachM.toFixed(2)} m: he has not stood back`);
  }
  return out;
}

/**
 * The watch of what he has in view. It is shown every tick and keeps: each pick-up (a thing that no hand held and
 * that did not ride on him comes into a hand), with where its grip stood in the frame at the tick before; and
 * each start of the spider's drop, with where its body stood in the frame at that tick; of the ticks of its
 * fall, at how many its body stood in the frame; and the same of the ticks it waits up in the webs that have strained;
 * and each strike, with at how many of its ticks its body and its eyes stood in the frame (the lead's note of
 * Dec 3, 2026, 10:04 AM MT: its body and eyes stay in the frame through the strike; the feet may pass the edge).
 */
/** One tick at which the spider waits up in the webs that have strained: his head and where its body is. */
export interface WaitRow { tick: number; head: Pose; at: Vec3 }

/**
 * How he has what waits over him at a tick: `seen`, its body in his frame; `under`, where he stands so near under it
 * that no head tilts so far (he cuts on the line of the way, the lead's note n2930, point 3 (3)): its body straight
 * over the upper edge of his frame, between its sides, and his head raised as far as it goes
 * (performer.build.headMaxPitchDeg, within the idle sway of a head, idleHeadDeg); or `lost`, neither.
 */
export function waitSight(world: Pick<World, 'sources'>, head: Pose, at: Vec3): 'seen' | 'under' | 'lost' {
  const f = framed(world, head, at);
  if (inFrame(f)) return 'seen';
  const n = buildOf(world);
  const upDeg = (Math.asin(Math.max(-1, Math.min(1, turned(head.q, [0, 0, -1])[1]))) * 180) / Math.PI;
  return f.ahead && Math.abs(f.x) <= 1 && f.y > 1 && upDeg >= n.headMaxPitchDeg - n.idleHeadDeg ? 'under' : 'lost';
}

/** What is wrong with his look at what waits over him: each run of ticks at which he has lost it, and a wait he never sees it in. */
export function waitFaults(world: Pick<World, 'sources'>, rows: readonly WaitRow[]): string[] {
  const out: string[] = [];
  const lost = rows.filter((row) => waitSight(world, row.head, row.at) === 'lost');
  if (lost.length > 0) out.push(`while the spider waits up in the strained webs its body is out of his frame and his head is not raised to it at ${lost.length} of ${rows.length} ticks, first at tick ${lost[0].tick}`);
  if (rows.length > 0 && !rows.some((row) => waitSight(world, row.head, row.at) === 'seen')) out.push('while the spider waits up in the strained webs its body is in his frame at no tick');
  return out;
}

export function viewWatch(world: World): { see: (was: WorldState, inputs: unknown, state: WorldState) => void; pickUps: Seen[]; drops: Seen[]; fall: { ticks: number; seen: number }; waits: { ticks: number; seen: number; rows: WaitRow[] }; strikes: Strike[]; fight: Fight } {
  const pickUps: Seen[] = [];
  const drops: Seen[] = [];
  const fall = { ticks: 0, seen: 0 };
  const waits: { ticks: number; seen: number; rows: WaitRow[] } = { ticks: 0, seen: 0, rows: [] };
  const strikes: Strike[] = [];
  const fight: Fight = { rears: [], come: { ticks: 0, mid: 0 } };
  const rearsAt = spiderNumbers(world).states.rears;
  const see = (was: WorldState, _inputs: unknown, state: WorldState): void => {
    const before = slotOf<HandsSlot>(was, HANDS);
    const now = slotOf<HandsSlot>(state, HANDS);
    for (const tool of world.table.tools) {
      const held = (slot: HandsSlot): boolean => HAND_NAMES.some((h) => slot.hands[h].holds === tool.id);
      const thing = before.things[tool.id];
      if (!held(now) || held(before) || !thing?.pose || (thing.place !== 'found' && thing.place !== 'down')) continue;
      const at = gripPoint(world, tool, thing.pose);
      const lines = before.messages.filter((m) => m.thing === tool.id && m.showing && m.at !== null).map((m) => framed(world, was.walker.head, m.at as Vec3));
      pickUps.push({ tick: state.tick, what: tool.id, at, framed: framed(world, was.walker.head, at), lines });
    }
    const spiderWas = was.slots[SPIDER] as SpiderSlot | undefined;
    const spider = state.slots[SPIDER] as SpiderSlot | undefined;
    // Up in the webs that have strained it waits for him to stand off (addendum 008, rule 10): in plain sight.
    if (spider && spider.waits) {
      waits.ticks += 1;
      const at = spiderPose(spider, state.tick, world).p;
      if (inFrame(framed(world, state.walker.head, at))) waits.seen += 1;
      waits.rows.push({ tick: state.tick, head: { p: [...state.walker.head.p] as Vec3, q: [...state.walker.head.q] as Quat }, at: [...at] as Vec3 });
    }
    if (spider && spider.action === 'drop') {
      fall.ticks += 1;
      if (inFrame(framed(world, state.walker.head, spiderPose(spider, state.tick, world).p))) fall.seen += 1;
    }
    if (spider && spiderWas && spider.action === 'drop' && spiderWas.action !== 'drop') {
      const at = spiderPose(spider, state.tick, world).p;
      drops.push({ tick: state.tick, what: SPIDER, at, framed: framed(world, state.walker.head, at), lines: [] });
    }
    if (spider && spider.action === STRIKE) {
      if (spiderWas?.action !== STRIKE) strikes.push({ tick: state.tick, ticks: 0, body: 0, eyes: 0 });
      const strike = strikes[strikes.length - 1];
      const pose = spiderPose(spider, state.tick, world);
      strike.ticks += 1;
      if (inFrame(framed(world, state.walker.head, pose.p))) strike.body += 1;
      if (inFrame(framed(world, state.walker.head, spiderEyes(world, pose)))) strike.eyes += 1;
    }
    // The fight as he sees it: its rears where the table has it rear, and its coming after him.
    if (spider && spider.action === REARS && (spiderWas?.action === REARS ? fight.rears.length > 0 && fight.rears[fight.rears.length - 1].tick + fight.rears[fight.rears.length - 1].ticks === state.tick : state.walker.table.at === rearsAt)) {
      if (spiderWas?.action !== REARS) fight.rears.push({ tick: state.tick, ticks: 0, eyes: { x: Infinity, y: Infinity, ahead: false }, shrank: false, wide: Infinity, hands: [], top: { x: Infinity, y: Infinity, ahead: false }, lightM: Infinity });
      const rear = fight.rears[fight.rears.length - 1];
      rear.ticks += 1;
      const pose = spiderPose(spider, state.tick, world);
      rear.eyes = framed(world, state.walker.head, spiderEyes(world, pose));
      rear.wide = spanShare(world, Math.hypot(state.walker.head.p[0] - pose.p[0], state.walker.head.p[2] - pose.p[2]), drawnSpanM(pose));
      rear.hands = HAND_NAMES.map((hand) => framed(world, state.walker.head, state.walker.hands[hand].p));
      rear.top = framed(world, state.walker.head, drawnTop(pose));
      const light = handsRead(state, world).light;
      const lightBall = spiderShapes(spider, state.tick, world, pose).find((b) => b.verb === spiderNumbers(world).light.verb && b.thing === spiderNumbers(world).light.thing);
      rear.lightM = light && lightBall ? Math.hypot(light[0] - lightBall.centre[0], light[1] - lightBall.centre[1], light[2] - lightBall.centre[2]) : Infinity;
    }
    if (spider && spiderWas?.action === REARS && spider.action === SHRINKS && fight.rears.length > 0 && fight.rears[fight.rears.length - 1].tick + fight.rears[fight.rears.length - 1].ticks === state.tick) fight.rears[fight.rears.length - 1].shrank = true;
    if (spider && spider.action === COMES) {
      fight.come.ticks += 1;
      const eyes = framed(world, state.walker.head, spiderEyes(world, spiderPose(spider, state.tick, world)));
      if (inFrame(eyes) && Math.abs(eyes.y) <= MID) fight.come.mid += 1;
    }
  };
  return { see, pickUps, drops, fall, waits, strikes, fight };
}

/**
 * One pass of the blade through vines that are cut, as the scene counts it (src/scenes/cut.ts): the hand that holds
 * the blade moving at the unit's swingMps or faster within reach of the vines, from where it starts to where it
 * slows or leaves.
 */
export interface Pass {
  unit: string;
  /** The state of the table it began in: the one the cut leaves from. */
  state: string;
  /** The tick it begins at, and its ticks. */
  tick: number;
  ticks: number;
  /** How far his feet stood from the vines' own face as it began, flat, in metres. */
  standM: number;
  /** Of its ticks, at how many the hand's own point stood in his frame, and at how many the grip of the tool did, from end to end. */
  hand: number;
  grip: number;
}

/**
 * The watch of the passes through the vines that are cut (the lead's note n2180 of Dec 4, 2026, 12:51 AM MT, point
 * 3a). It is shown every tick and keeps each pass that begins while the table stands before the cut of its unit,
 * to its last tick: where he stood, and at how many of its ticks the hand and the grip stood in his frame. No
 * picture is drawn: the frame is the sum of ./view.ts from his head's pose.
 */
export function passWatch(world: World): { see: (was: WorldState, inputs: unknown, state: WorldState) => void; passes: Pass[] } {
  const units = Object.entries(world.sources.config.units as unknown as Record<string, { build?: { cut?: unknown } }>).filter(([, unit]) => unit.build?.cut !== undefined).map(([unit]) => {
    const build = cutBuildOf(world.sources, unit);
    const vines = shapeOf(thingOf(world.sources, unit, CUT));
    return { unit, build, row: cutRow(world, unit).row, vines, reach: grown(vines, build.reachM), open: null as Pass | null };
  });
  const passes: Pass[] = [];
  const see = (was: WorldState, _inputs: unknown, state: WorldState): void => {
    const before = slotOf<HandsSlot>(was, HANDS);
    const now = slotOf<HandsSlot>(state, HANDS);
    for (const of of units) {
      const tools = of.row.needs?.inHand ?? [];
      const hand = HAND_NAMES.find((h) => {
        const holds = before.hands[h].holds;
        if (holds === null || !tools.includes(holds)) return false;
        const [p, q] = [state.walker.hands[h].p, was.walker.hands[h].p];
        return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / world.tickSeconds >= of.build.swingMps && within(of.reach, p);
      });
      if (hand === undefined) { of.open = null; continue; }
      if (of.open === null) {
        if (was.walker.table.at !== of.row.from) continue;
        of.open = { unit: of.unit, state: of.row.from, tick: state.tick, ticks: 0, standM: gapTo(of.vines, state.walker.feet[0], state.walker.feet[2]), hand: 0, grip: 0 };
        passes.push(of.open);
      }
      const at = state.walker.hands[hand].p;
      // The grip of the blade lies about the hand's point: one end where the blade leaves it, the other as far to the other side.
      const top = now.blade !== null && now.blade.hand === hand ? now.blade.from : at;
      const ends: Vec3[] = [top, [2 * at[0] - top[0], 2 * at[1] - top[1], 2 * at[2] - top[2]]];
      of.open.ticks += 1;
      if (inFrame(framed(world, state.walker.head, at))) of.open.hand += 1;
      if (ends.every((end) => inFrame(framed(world, state.walker.head, end)))) of.open.grip += 1;
    }
  };
  return { see, passes };
}

/**
 * What is wrong with the passes of a take, in words, for the units named (every unit whose vines are cut, where none
 * is named); nothing where each of them has the passes its build asks, he stood `standBackM` from the vines' face
 * as each began, within `withinM`, and the hand and the grip of the tool stood in his frame at every tick of each.
 */
export function passFaults(world: World, passes: readonly Pass[], standBackM: number, withinM: number, only?: readonly string[]): string[] {
  const units = only ?? Object.entries(world.sources.config.units as unknown as Record<string, { build?: { cut?: unknown } }>).filter(([, unit]) => unit.build?.cut !== undefined).map(([unit]) => unit);
  const out: string[] = [];
  for (const unit of units) {
    const of = passes.filter((pass) => pass.unit === unit);
    const asked = cutBuildOf(world.sources, unit).swings;
    if (of.length !== asked) out.push(`${unit}: ${of.length} passes, its build asks ${asked}`);
    of.forEach((pass, i) => {
      const name = `${unit}, pass ${i + 1} (tick ${pass.tick}, ${pass.ticks} ticks)`;
      if (!(Math.abs(pass.standM - standBackM) <= withinM)) out.push(`${name}: he stands ${pass.standM.toFixed(3)} m from the vines, not ${standBackM} m`);
      if (pass.hand < pass.ticks) out.push(`${name}: the hand is in his view at ${pass.hand} of its ticks`);
      if (pass.grip < pass.ticks) out.push(`${name}: the grip is in his view at ${pass.grip} of its ticks`);
    });
  }
  return out;
}

/** A look beside the way as he walks: a run of ticks at which his feet go on and his head is turned off the way they go, to one side. */
export interface WayLook {
  /** The state of the table it began in. */
  state: string;
  /** The tick it begins at, and its ticks. */
  tick: number;
  ticks: number;
  side: 'left' | 'right';
  /** How his head is tilted at its middle tick, in degrees: under 0 is down. */
  pitchDeg: number;
  /** At how many of its ticks a near plain face is in his view (`nearFace`). */
  faceTicks: number;
  /**
   * The near plain faces that come into his view while it lasts: by the name of the solid, the ticks, counted from
   * its first, at which that solid is one (`nearFaces`) and was none at the first tick of the look. A face that is
   * in his view before he turns his head (what he walks toward) is not brought in by the look and is not here.
   */
  came: Record<string, number[]>;
  /** At how many of its ticks the middle of his view lies on a carved head that stands upright beside the causeway (`onCarvedHead`). */
  headTicks: number;
}

/** The carved heads that stand upright beside the causeway, as world/layout.json has them: the solids of the kind `statue` of that unit that are taller than they are wide. */
export function carvedHeads(world: World): { centre: number[]; size: number[] }[] {
  const areas = (world.sources.layout as unknown as { areas: { unit?: string; solids?: { kind?: string; centre: number[]; size: number[] }[] }[] }).areas;
  return areas.filter((area) => area.unit === 'causeway').flatMap((area) => (area.solids ?? []).filter((x) => x.kind === 'statue' && x.size[1] > Math.max(x.size[0], x.size[2])));
}

/**
 * Whether the middle of his view lies on one of `heads` as his head is turned: one no further off than the far end
 * of performer.build.wayTrunkFarM, whose width holds the line his head points along. Measured by code from the
 * layout; no picture is drawn.
 */
export function onCarvedHead(world: World, state: WorldState, heads: readonly { centre: number[]; size: number[] }[]): boolean {
  const n = buildOf(world);
  const head = state.walker.head;
  const [x, y, z, w] = head.q;
  const toward = Math.atan2(-2 * (x * z + w * y), 2 * (x * x + y * y) - 1);
  for (const one of heads) {
    const d: [number, number] = [one.centre[0] - head.p[0], one.centre[2] - head.p[2]];
    const far = Math.hypot(d[0], d[1]);
    const half = Math.max(one.size[0], one.size[2]) / 2;
    if (far > n.wayTrunkFarM[1] || far <= half) continue;
    const turn = Math.atan2(d[0], d[1]) - toward;
    if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) <= Math.asin(half / far)) return true;
  }
  return false;
}

/**
 * Whether a near plain face is in his view as his head is turned: a solid that stands over his eyes, no further off
 * than the far end of performer.build.wayTrunkFarM, and fills more of the width of his view than `most` of it
 * (performer.build.wayLookSolidMostShare01). Measured from the solids of the scene by code; no picture is drawn.
 */
export function nearFace(world: World, state: WorldState, solids: readonly Shape[], most: number): boolean {
  return nearFaces(world, state, solids.map((shape) => ({ id: '', shape })), most).length > 0;
}

/** The solids that are a near plain face in his view as his head is turned (`nearFace`), by name. */
export function nearFaces(world: World, state: WorldState, solids: readonly { id: string; shape: Shape }[], most: number): string[] {
  const n = buildOf(world);
  const halfView = Math.atan(viewOf(world).halfWide);
  const head = state.walker.head;
  const [x, y, z, w] = head.q;
  const toward = Math.atan2(-2 * (x * z + w * y), 2 * (x * x + y * y) - 1);
  const out: string[] = [];
  for (const { id, shape } of solids) {
    const [half, high] = shape.kind === 'box' ? [Math.max(shape.size[0], shape.size[2]) / 2, shape.size[1]] : [shape.radiusM, shape.heightM];
    if (shape.centre[1] + high / 2 < head.p[1]) continue;
    const d: [number, number] = [shape.centre[0] - head.p[0], shape.centre[2] - head.p[2]];
    const far = Math.hypot(d[0], d[1]);
    if (far - half > n.wayTrunkFarM[1]) continue;
    const wide = far <= half ? Math.PI : Math.asin(half / far);
    const turn = Math.atan2(d[0], d[1]) - toward;
    const off = Math.atan2(Math.sin(turn), Math.cos(turn));
    if (Math.min(halfView, off + wide) - Math.max(-halfView, off - wide) > most * 2 * halfView) out.push(id);
  }
  return out;
}

/**
 * The watch of his looks beside the way (the lead's notes n2135, point 3, and n2260, points 2 and 5). It is shown
 * every tick and keeps each run of ticks at which his feet go on and his head is turned off the way they go by the
 * least a trunk beside the way stands off it (performer.build.wayTrunkOffDeg) or more, to one side: the state of
 * the table it began in, its ticks, its side, and how his head is tilted at its middle. A run shorter than half
 * the least look (performer.build.wayLookSeconds) is none: a head that leads into a bend. `states` are the states
 * of the table in the order it came to them. No picture is drawn.
 */
export function wayWatch(world: World): { see: (was: WorldState, inputs: unknown, state: WorldState) => void; looks: WayLook[]; states: string[] } {
  const n = buildOf(world);
  const least = Math.cos((n.wayTrunkOffDeg[0] * Math.PI) / 180);
  const looks: WayLook[] = [];
  const states: string[] = [];
  let open: { state: string; tick: number; side: 'left' | 'right'; pitches: number[]; faceTicks: number; headTicks: number; first: Set<string>; came: Record<string, number[]> } | null = null;
  const heads = carvedHeads(world);
  const still = world.ground.solids.map((s) => ({ id: s.id, shape: s.shape }));
  const close = (): void => {
    if (open !== null && open.pitches.length * world.tickSeconds >= n.wayLookSeconds[0] / 2) {
      looks.push({ state: open.state, tick: open.tick, ticks: open.pitches.length, side: open.side, pitchDeg: open.pitches[Math.floor(open.pitches.length / 2)], faceTicks: open.faceTicks, headTicks: open.headTicks, came: open.came });
    }
    open = null;
  };
  const see = (was: WorldState, _inputs: unknown, state: WorldState): void => {
    const at = state.walker.table.at;
    if (states[states.length - 1] !== at) states.push(at);
    const [dx, dz] = [state.walker.feet[0] - was.walker.feet[0], state.walker.feet[2] - was.walker.feet[2]];
    const went = Math.hypot(dx, dz);
    const [x, y, z, w] = state.walker.head.q;
    // Where his head's turn carries "ahead" (-z).
    const ahead: Vec3 = [-2 * (x * z + w * y), 2 * (w * x - y * z), 2 * (x * x + y * y) - 1];
    const flat = Math.hypot(ahead[0], ahead[2]);
    if (!(went > n.arriveWithinM * world.tickSeconds) || !(flat > 0) || (dx * ahead[0] + dz * ahead[2]) / (went * flat) > least) { close(); return; }
    const side = dx * ahead[2] - dz * ahead[0] > 0 ? 'right' : 'left';
    if (open !== null && open.side !== side) close();
    const solids = [...still, ...movingOf(world, state).flatMap((m) => m.moving.shapes.filter((s) => s.solid).map((s) => ({ id: s.id, shape: s.shape })))];
    const faces = nearFaces(world, state, solids, n.wayLookSolidMostShare01);
    if (open === null) open = { state: at, tick: state.tick, side, pitches: [], faceTicks: 0, headTicks: 0, first: new Set(faces), came: {} };
    open.pitches.push((Math.asin(Math.min(1, Math.max(-1, ahead[1]))) * 180) / Math.PI);
    if (faces.length > 0) open.faceTicks += 1;
    for (const id of faces) if (!open.first.has(id)) (open.came[id] ??= []).push(open.pitches.length - 1);
    if (onCarvedHead(world, state, heads)) open.headTicks += 1;
  };
  return { see, looks, states };
}

/**
 * What is wrong with his looks on the walk up to vines he cuts, in words: those begun in `state`, the state of the
 * table the cut leaves from, and in the state before it, before `tick`. Nothing where he looks down at the water
 * to his left and to his right, each at least as steeply as the furthest place of the water that is tried lies
 * under eyes that are their height over it (performer.build.wayWaterAheadM, wayWaterAsideM), and up at a trunk.
 */
export function wayFaults(world: World, watch: { looks: readonly WayLook[]; states: readonly string[] }, state: string, tick: number): string[] {
  const n = buildOf(world);
  const before = watch.states[watch.states.indexOf(state) - 1];
  const looks = watch.looks.filter((look) => (look.state === state || look.state === before) && look.tick < tick);
  const downDeg = (-Math.atan(world.sources.config.walk.eyeHeightM / Math.hypot(n.wayWaterAheadM[1], n.wayWaterAsideM[1])) * 180) / Math.PI;
  const out: string[] = [];
  for (const side of ['left', 'right'] as const) {
    if (!looks.some((look) => look.side === side && look.pitchDeg <= downDeg)) out.push(`no look down at the water to his ${side} on the walk up to \`${state}\``);
  }
  if (!looks.some((look) => look.pitchDeg > 0)) out.push(`no look up at a trunk on the walk up to \`${state}\``);
  return out;
}

/**
 * What is wrong along the span of his looks on the walk up to vines he cuts (the lead's note n2340, point 4), in
 * words: those of `wayFaults`. Nothing where no look has a near plain face in his view (`nearFace`) for as long as
 * a look itself is counted from: half the least look (performer.build.wayLookSeconds). Shorter than that the face
 * is in his view only as his head turns away from it.
 */
/**
 * What is wrong with his look at a carved head on the causeway (the lead's note n2340, point 5), in words. Nothing
 * where, among his looks begun in the states of the unit `causeway`, one keeps the middle of his view on a carved
 * head that stands upright beside the way for as long as the shortest look beside the way lasts (the low end of
 * performer.build.wayLookSeconds), as he walks: long enough to read as a look and not as a glance.
 */
export function headLookFaults(world: World, watch: { looks: readonly WayLook[] }): string[] {
  const n = buildOf(world);
  const looks = watch.looks.filter((look) => look.state.startsWith('causeway.'));
  const most = Math.max(0, ...looks.map((look) => look.headTicks)) * world.tickSeconds;
  return most >= n.wayLookSeconds[0] ? [] : [`no look of his on the causeway rests on a carved head as he passes it: ${most.toFixed(2)} s at the most, of ${looks.length} looks`];
}

/** His looks on the causeway that rest on a carved head as long as `headLookFaults` asks. */
export function headLooks(world: World, watch: { looks: readonly WayLook[] }): WayLook[] {
  const n = buildOf(world);
  return watch.looks.filter((look) => look.state.startsWith('causeway.') && look.headTicks * world.tickSeconds >= n.wayLookSeconds[0]);
}

/**
 * What is wrong with his looks aside along their whole span, over a whole take (the lead's note n2370, point 3), in
 * words. `log` is his own record of the looks he began on the way (`Performer.wayLooks.log`): those at a trunk, at
 * the water and at a carved head are judged, each by the runs of the watch that fall into its ticks. Nothing where
 * no near plain face that the look brought into his view (`WayLook.came`) is in it for half as long as the shortest
 * look beside the way lasts (the low end of performer.build.wayLookSeconds) or longer. Judged by the world as it is
 * and by the turn of his head, tick by tick; no picture is drawn.
 */
export function asideSpanFaults(world: World, watch: { looks: readonly WayLook[] }, log: readonly { tick: number; until: number; kind: string }[]): string[] {
  const n = buildOf(world);
  const out: string[] = [];
  for (const one of log) {
    // No look aside: his footing, the thing in his hands, and the look along the line of sight of a picture (`picture`), which goes ahead.
    if (one.kind === 'footing' || one.kind === 'held' || one.kind === 'picture') continue;
    const until = one.until < 0 ? Infinity : one.until;
    for (const look of watch.looks) {
      if (look.tick > until || look.tick + look.ticks <= one.tick) continue;
      const ticks = new Set(Object.values(look.came).flat());
      const seconds = ticks.size * world.tickSeconds;
      if (seconds >= n.wayLookSeconds[0] / 2) out.push(`the look aside at the ${one.kind} from tick ${one.tick} has a near plain face come into his view for ${seconds.toFixed(2)} s of the ${(look.ticks * world.tickSeconds).toFixed(2)} s his head is turned: ${Object.keys(look.came).join(', ')}`);
    }
  }
  return out;
}

/** What the watch of the carried thing keeps: the spans of ticks at which both of his hands carry one thing, the ticks of those at which the middle of his view lies on that thing's face, and the states of the table with the tick each began at. */
export interface Carry {
  spans: { thing: string; from: number; to: number }[];
  onFace: number[];
  states: { tick: number; at: string }[];
  /**
   * Each time he lets go of a thing both of his hands carried: the first tick it is out of his hands (`from`), the
   * tick both hands hold it again (`to`, -1 while they do not), where his feet stood at `from`, the first tick
   * after `from` at which the table stands in another state than at `from` (`cut`: the cut's end; -1 while it
   * does not), the furthest his feet went from where they stood in plan before the cut's end (`wentM`), the
   * furthest the thing lay from his feet in plan in that time (`layM`), and how far it lay from his feet in plan
   * at the last tick before both hands held it again (`takenM`). Where the table never steps on while it lies,
   * the two furthest are of the whole time it lies. The lead's note n3043 of Dec 5, 2026, Ask B: the line of
   * n2930, point 3 (5), on his feet "holds for the cut alone".
   */
  downs: { thing: string; from: number; to: number; feet: Vec3; cut: number; wentM: number; layM: number; takenM: number }[];
  /**
   * At each tick both of his hands carry one thing: his head, and the thing as the hands draw it at that tick
   * (the pose of its part in the hands' own drawing, src/hands/draw.ts: where it is seen, which need not be the
   * place the state keeps for it). Read by `carriedLowFaults`.
   */
  drawn: CarriedRow[];
}

/** One tick of the thing both hands carry: his head, and the thing as it is drawn. */
export interface CarriedRow { tick: number; thing: string; head: Pose; pose: Pose }

/** How many points stand for the rim of a round thing's one face. */
const RIM_POINTS = 32;

/**
 * The points that stand for a carried thing where it is drawn: of a round thing (the stone disc) the rim of its
 * upper and of its lower face, of any other the corners of its box; its size is the one the hands read from
 * world/layout.json.
 */
export function carriedPoints(world: World, thing: string, pose: Pose): Vec3[] {
  const tool = world.table.tools.find((one) => one.id === thing);
  if (tool === undefined) return [];
  const size = sizeOf(world, tool);
  const local: Vec3[] = [];
  if (isRound(world, tool)) {
    const r = Math.max(size[0], size[2]) / 2;
    for (const up of [size[1] / 2, -size[1] / 2]) for (let k = 0; k < RIM_POINTS; k += 1) local.push([Math.cos((k / RIM_POINTS) * 2 * Math.PI) * r, up, Math.sin((k / RIM_POINTS) * 2 * Math.PI) * r]);
  } else for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) local.push([(x * size[0]) / 2, (y * size[1]) / 2, (z * size[2]) / 2]);
  return local.map((v) => { const d = turnedBy(v, pose.q); return [pose.p[0] + d[0], pose.p[1] + d[1], pose.p[2] + d[2]]; });
}

/** How far above the flat his head looks, in degrees (below it: less than 0). */
export const pitchOf = (head: Pose): number => { const [x, y, z, w] = head.q; return (Math.asin(Math.min(1, Math.max(-1, 2 * (w * x - y * z)))) * 180) / Math.PI; };

/**
 * What is wrong with how low he carries the thing in both hands (the lead's notes n3030 of Dec 5, 2026, point 3:
 * "hands and what they carry rest low; at most a tip shows at the frame's lower edge", and n3044, Ask B: "the
 * disc carried low behind a new key", performer.build.carryLowerM), in words. Judged at every tick he carries it
 * and his look is no lower than his look on the way: performer.build.walkLookDownDeg below the flat and the idle
 * drift of his head (performer.build.idleHeadDeg) more. There no point of the thing as it is drawn stands in his
 * frame. Where he looks lower he looks at the thing or at where he sets it: as he takes it up, sets it down,
 * fits it, and at his one look at it, for which he lifts it. Nothing where it is so; each span of ticks at which
 * it stands in his frame is named, and a take that has no such tick at all is named too. `roomM`, where it is
 * given, is filled with the least the drawn thing could rise before a point of it entered his frame, at the ticks
 * judged, by steps of `stepM`: the room the key's value has.
 */
export function carriedLowFaults(world: World, rows: readonly CarriedRow[], room?: { stepM: number; leastM: number; tick: number }): string[] {
  const n = buildOf(world);
  const lowest = -(n.walkLookDownDeg + n.idleHeadDeg);
  const out: string[] = [];
  let judged = 0;
  let span: { thing: string; from: number; to: number; most: number; of: number } | null = null;
  const close = (): void => { if (span !== null) out.push(`\`${span.thing}\`, carried in both hands, stands in his frame from tick ${span.from} to ${span.to} at a look no lower than his look on the way (${lowest.toFixed(1)} degrees): ${span.most} of the ${span.of} points of it as it is drawn, at the most`); span = null; };
  if (room !== undefined) { room.leastM = Infinity; room.tick = -1; }
  for (const row of rows) {
    if (pitchOf(row.head) < lowest) { close(); continue; }
    judged += 1;
    const points = carriedPoints(world, row.thing, row.pose);
    const seen = (raise: number): number => points.filter((at) => inFrame(framed(world, row.head, [at[0], at[1] + raise, at[2]]))).length;
    const inside = seen(0);
    if (inside === 0) {
      close();
      if (room !== undefined && room.stepM > 0) {
        let raise = room.stepM;
        while (raise < room.leastM && seen(raise) === 0) raise += room.stepM;
        if (raise < room.leastM) { room.leastM = raise; room.tick = row.tick; }
      }
      continue;
    }
    if (room !== undefined) { room.leastM = 0; room.tick = row.tick; }
    if (span !== null && span.thing === row.thing && span.to === row.tick - 1) { span.to = row.tick; span.most = Math.max(span.most, inside); } else { close(); span = { thing: row.thing, from: row.tick, to: row.tick, most: inside, of: points.length }; }
  }
  close();
  if (judged === 0) out.push('at no tick does he carry a thing in both hands at a look no lower than his look on the way');
  return out;
}

/**
 * The watch of the thing he carries in both hands (the lead's note n2410 of Dec 4, 2026, 6:11 AM MT). It is shown
 * every tick. The middle of his view lies on the thing's face where the line from his eyes, the way his head is
 * turned, meets the height of the thing's middle no further from that middle than half the thing's lesser width
 * (its size in world/layout.json, as the hands read it): the thing is carried flat. No picture is drawn.
 */
export function carryWatch(world: World): Carry & { see: (was: WorldState, inputs: unknown, state: WorldState) => void } {
  const spans: Carry['spans'] = [];
  const onFace: number[] = [];
  const states: Carry['states'] = [];
  const half = new Map(world.table.tools.map((tool) => { const size = sizeOf(world, tool); return [tool.id, Math.min(size[0], size[2]) / 2]; }));
  const downs: Carry['downs'] = [];
  const drawn: Carry['drawn'] = [];
  const see = (_was: WorldState, _inputs: unknown, state: WorldState): void => {
    const at = state.walker.table.at;
    if (states[states.length - 1]?.at !== at) states.push({ tick: state.tick, at });
    const slot = slotOf<HandsSlot>(state, HANDS);
    const id = slot.hands[HAND_NAMES[0]].holds;
    const both = id !== null && HAND_NAMES.every((name) => slot.hands[name].holds === id);
    const feet = state.walker.feet;
    const before = spans[spans.length - 1];
    const down = downs[downs.length - 1];
    if (!both && before !== undefined && before.to === state.tick - 1) downs.push({ thing: before.thing, from: state.tick, to: -1, feet: [feet[0], feet[1], feet[2]], cut: -1, wentM: 0, layM: 0, takenM: 0 });
    else if (down !== undefined && down.to < 0) {
      if (both && id === down.thing) down.to = state.tick;
      else {
        const lies = slot.things[down.thing]?.pose;
        if (down.cut < 0 && at !== states.filter((one) => one.tick <= down.from).pop()?.at) down.cut = state.tick;
        if (down.cut < 0) down.wentM = Math.max(down.wentM, Math.hypot(feet[0] - down.feet[0], feet[2] - down.feet[2]));
        if (lies && down.cut < 0) down.layM = Math.max(down.layM, Math.hypot(feet[0] - lies.p[0], feet[2] - lies.p[2]));
        if (lies) down.takenM = Math.hypot(feet[0] - lies.p[0], feet[2] - lies.p[2]);
      }
    }
    if (id === null || !both) return;
    const last = spans[spans.length - 1];
    if (last !== undefined && last.thing === id && last.to === state.tick - 1) last.to = state.tick; else spans.push({ thing: id, from: state.tick, to: state.tick });
    const pose = slot.things[id]?.pose;
    if (!pose) return;
    const part = handsPartOf(id);
    const seen = handsDrawing.draw(slot, state.tick, world).find((one) => one.is !== 'words' && one.part === part);
    if (seen !== undefined && seen.is !== 'words') {
      const head = state.walker.head;
      drawn.push({ tick: state.tick, thing: id, head: { p: [head.p[0], head.p[1], head.p[2]], q: [head.q[0], head.q[1], head.q[2], head.q[3]] }, pose: { p: [seen.pose.p[0], seen.pose.p[1], seen.pose.p[2]], q: [seen.pose.q[0], seen.pose.q[1], seen.pose.q[2], seen.pose.q[3]] } });
    }
    const [x, y, z, w] = state.walker.head.q;
    // Where his head's turn carries "ahead" (-z).
    const ahead: Vec3 = [-2 * (x * z + w * y), 2 * (w * x - y * z), 2 * (x * x + y * y) - 1];
    const eye = state.walker.head.p;
    if (!(ahead[1] < 0) || !(eye[1] > pose.p[1])) return;
    const far = (eye[1] - pose.p[1]) / -ahead[1];
    if (Math.hypot(eye[0] + ahead[0] * far - pose.p[0], eye[2] + ahead[2] * far - pose.p[2]) <= (half.get(id) ?? 0)) onFace.push(state.tick);
  };
  return { see, spans, onFace, states, downs, drawn };
}

/**
 * What is wrong with his looks on the way while both of his hands carry one thing (the lead's note n2410, points
 * 1 and 2), in words: of the looks of his record (`Performer.wayLooks.log`), judged by the spans the watch saw.
 * Nothing where no look down at the water or at his footing lies in such a span, and where his record has one look
 * at the thing he carries, at which the middle of his view lies on the thing's face for as long as a look is
 * counted from: half the shortest look at his footing (performer.build.wayLookFootingSeconds).
 */
export function carryFaults(world: World, watch: Carry, log: readonly { tick: number; until: number; kind: string }[]): string[] {
  const n = buildOf(world);
  const out: string[] = [];
  const span = (tick: number): Carry['spans'][number] | undefined => watch.spans.find((one) => one.from <= tick && tick <= one.to);
  for (const one of log) {
    const carried = span(one.tick);
    if ((one.kind === 'water' || one.kind === 'footing') && carried !== undefined) out.push(`he looks down at ${one.kind === 'water' ? 'the water' : 'his footing'} from tick ${one.tick} while both of his hands carry \`${carried.thing}\``);
    if (one.kind !== 'held') continue;
    const until = one.until < 0 ? Infinity : one.until;
    const seconds = watch.onFace.filter((tick) => tick >= one.tick && tick <= until).length * world.tickSeconds;
    if (seconds < n.wayLookFootingSeconds[0] / 2) out.push(`the look at the thing he carries from tick ${one.tick} has the middle of his view on its face for ${seconds.toFixed(2)} s only`);
  }
  for (const thing of new Set(watch.spans.map((one) => one.thing))) {
    const looks = log.filter((one) => one.kind === 'held' && span(one.tick)?.thing === thing).length;
    if (looks !== 1) out.push(`his record has ${looks} looks on the way at \`${thing}\`, which he carries in both hands: one is asked`);
  }
  return out;
}

/**
 * What is wrong where he sets down the thing both of his hands carry to cut what bars the way (walk_builder's place
 * 2; the lead's note n2930 of Dec 5, 2026, point 3 (5)), in words: of each time he let it go and took it up again
 * with a step of the table between (the cut). Nothing where he set it down at his stand before what he cuts: from
 * the tick it is out of his hands to the cut's end his feet go no further than a step (walk.stepLengthM) from
 * where they stood, so that he does not walk on from it to his stand; it lies no further from his feet than that
 * step and the reach of an arm (performer.build.armReachM) in that time; and at the last tick before both hands
 * hold it again it lies no further from his feet than that: where he stepped away from it after the cut, for
 * the breath at the way he opened, he walked back to it (the lead's note n3043 of Dec 5, 2026, Ask B: the line
 * on his feet "holds for the cut alone"; "walks back to the disc, takes it up"). Where he never sets it down and
 * takes it up again about a step of the table, that is named.
 */
export function downFaults(world: World, watch: Carry): string[] {
  const step = world.sources.config.walk.stepLengthM;
  const reach = step + buildOf(world).armReachM;
  const out: string[] = [];
  const about = watch.downs.filter((one) => one.to >= 0 && watch.states.some((state) => state.tick > one.from && state.tick <= one.to));
  if (about.length === 0) out.push('at no place does he set down the thing both of his hands carry, have the table step on, and take it up again');
  for (const one of about) {
    const where = `he sets \`${one.thing}\` down at tick ${one.from} (in \`${watch.states.filter((state) => state.tick <= one.from).pop()?.at}\`) and takes it up again at tick ${one.to}`;
    if (one.wentM > step) out.push(`${where}: up to the cut's end his feet go ${one.wentM.toFixed(2)} m from where they stood as he set it down, further than a step (${step} m): it was not set down at his stand before what he cuts`);
    if (one.layM > reach) out.push(`${where}: up to the cut's end it lies ${one.layM.toFixed(2)} m from his feet at the most, further than a step and an arm's reach (${reach.toFixed(2)} m)`);
    if (one.takenM > reach) out.push(`${where}: as he takes it up it lies ${one.takenM.toFixed(2)} m from his feet, further than a step and an arm's reach (${reach.toFixed(2)} m): he did not walk back to it`);
  }
  return out;
}

/**
 * What is wrong with what he sees as he takes up again a thing he set down at his stand (the lead's note n2930 of
 * Dec 5, 2026, point 3 (5), its look), in words: of each thing the watch saw him set down and take up again, the
 * taking up the view's watch saw in that time. Nothing where its grip stands in his frame at that tick no nearer
 * the frame's edge than a quarter of the way from the middle to the edge: it lies before him to be seen, not at
 * the lower edge under his chin. Where he takes up again no thing he set down, that is named.
 */
export function retakeFaults(pickUps: readonly Seen[], watch: Carry): string[] {
  const out: string[] = [];
  const again = watch.downs.filter((one) => one.to >= 0);
  if (again.length === 0) out.push('he takes up again no thing that both of his hands set down');
  for (const one of again) {
    const seen = pickUps.filter((s) => s.what === one.thing && s.tick > one.from && s.tick <= one.to).pop();
    if (seen === undefined) { out.push(`no taking up of \`${one.thing}\` was seen between tick ${one.from} and tick ${one.to}`); continue; }
    if (!inFrame(seen.framed, 1 / 4)) out.push(`\`${one.thing}\`, set down at tick ${one.from}, is taken up again at tick ${seen.tick} with its grip at x ${seen.framed.x.toFixed(2)}, y ${seen.framed.y.toFixed(2)} of his frame (1 is the edge): nearer the edge than a quarter, or outside`);
  }
  return out;
}

/**
 * What is wrong with the time of his one look at the thing both of his hands carry (the lead's note n2930 of Dec 5,
 * 2026, point 3 (5): the look has its own place in time and waits for no turn among his other looks), in words: of
 * the looks of the kind `held` of his record, judged by the spans the watch saw. The look is due once he has
 * carried the thing for the longest look of a stop and the longest gap between two looks
 * (performer.build.lookSeconds, wayLookGapSeconds). Nothing where it begins no sooner than that after both hands
 * took the thing up, where no look in turn at what stands tall (the kind `trunk`) is begun between the tick it is
 * due and the tick it begins, and where it is let go no later than the shortest look beside the way (wayLookSeconds) before the hands let the thing go:
 * no act at the leg's end cuts it short.
 */
export function heldTimeFaults(world: World, watch: Carry, log: readonly { tick: number; until: number; kind: string }[]): string[] {
  const n = buildOf(world);
  const dt = world.tickSeconds;
  const due = n.lookSeconds[1] + n.wayLookGapSeconds[1];
  const out: string[] = [];
  for (const one of log) {
    if (one.kind !== 'held') continue;
    const span = watch.spans.find((s) => s.from <= one.tick && one.tick <= s.to);
    if (span === undefined) { out.push(`the look at the thing he carries from tick ${one.tick} lies in no span in which both of his hands carry a thing`); continue; }
    const after = (one.tick - span.from) * dt;
    if (after < due - dt) out.push(`the look at \`${span.thing}\` from tick ${one.tick} begins ${after.toFixed(2)} s after both hands took it up: sooner than it is due (${due.toFixed(2)} s)`);
    const first = log.find((other) => other.kind === 'trunk' && other.tick < one.tick && (other.tick - span.from) * dt >= due);
    if (first !== undefined) out.push(`the look at \`${span.thing}\` from tick ${one.tick} begins ${after.toFixed(2)} s after both hands took it up, after a look in turn at what stands tall (from tick ${first.tick}) that began when it was due already (${due.toFixed(2)} s): it waited for a turn`);
    const left = (span.to - (one.until < 0 ? span.to : one.until)) * dt;
    if (left < n.wayLookSeconds[0]) out.push(`the look at \`${span.thing}\` from tick ${one.tick} is let go ${left.toFixed(2)} s before his hands let the thing go: nearer to that than the shortest look beside the way lasts (${n.wayLookSeconds[0]} s)`);
  }
  return out;
}

export function waySpanFaults(world: World, watch: { looks: readonly WayLook[]; states: readonly string[] }, state: string, tick: number): string[] {
  const n = buildOf(world);
  const before = watch.states[watch.states.indexOf(state) - 1];
  const out: string[] = [];
  for (const look of watch.looks) {
    if ((look.state !== state && look.state !== before) || look.tick >= tick) continue;
    const seconds = look.faceTicks * world.tickSeconds;
    if (seconds >= n.wayLookSeconds[0] / 2) out.push(`the look to his ${look.side} from tick ${look.tick} has a near plain face in his view for ${seconds.toFixed(2)} s of its ${(look.ticks * world.tickSeconds).toFixed(2)} s`);
  }
  return out;
}
