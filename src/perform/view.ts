// What the performer has in view (the lead's rulings of Dec 3, 2026, 6:38 AM MT): a thing is in the frame as he
// takes it, and the spider is in the frame as it begins to drop. The frame is the one the capture draws from his
// head: formats.captureFovDegrees wide (addendum 005, rule 19), as high as the preview's shape makes it. No
// picture is drawn here: a place in the frame is a sum from the head's pose.
import type { Pose, Quat, Vec3, World, WorldState } from '../walk/contract.ts';
import { slotOf } from '../walk/state.ts';
import { HANDS, HAND_NAMES } from '../hands/numbers.ts';
import { gripPoint } from '../hands/places.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { add, turned } from '../creatures/math.ts';
import { SPIDER, bodyBoxes, spiderNumbers, spiderPose, type SpiderAction, type SpiderSlot } from '../creatures/spider/rig.ts';
import { less } from './motion.ts';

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

/**
 * The watch of what he has in view. It is shown every tick and keeps: each pick-up (a thing that no hand held and
 * that did not ride on him comes into a hand), with where its grip stood in the frame at the tick before; and
 * each start of the spider's drop, with where its body stood in the frame at that tick; of the ticks of its
 * fall, at how many its body stood in the frame; and the same of the ticks it waits up in the webs that have strained;
 * and each strike, with at how many of its ticks its body and its eyes stood in the frame (the lead's note of
 * Dec 3, 2026, 10:04 AM MT: its body and eyes stay in the frame through the strike; the feet may pass the edge).
 */
export function viewWatch(world: World): { see: (was: WorldState, inputs: unknown, state: WorldState) => void; pickUps: Seen[]; drops: Seen[]; fall: { ticks: number; seen: number }; waits: { ticks: number; seen: number }; strikes: Strike[] } {
  const pickUps: Seen[] = [];
  const drops: Seen[] = [];
  const fall = { ticks: 0, seen: 0 };
  const waits = { ticks: 0, seen: 0 };
  const strikes: Strike[] = [];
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
      if (inFrame(framed(world, state.walker.head, spiderPose(spider, state.tick, world).p))) waits.seen += 1;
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
  };
  return { see, pickUps, drops, fall, waits, strikes };
}
