// The spider as it is drawn: its built body (kit/06-ASSETS.md, Built assets), one skin over a skeleton, the whole
// file handed in once, with where the file's frame stands at the tick and its bones as the rig sets them
// (./skin.ts). No action of the file is played and no clock is read: the tick's state is all it is drawn from. The
// body's surface is the look's, put on by the name of the file's material; nothing here stands for a look.
// Beside the whole file a thinner one is handed for the tiers that draw fewer (`lighterFiles`): the same skin over
// the same skeleton with fewer hairs, so the same bones of the tick lay it.
//
// The boxes the spider was drawn as before its body was built stay beside the picture as measures alone: the body
// in two boxes, two fangs and two boxes a leg, each at its pose of the tick, every size the config's or
// world/layout.json's (./rig.ts). The fight and its tests measure the spider by them (`boxes`). They are not drawn,
// they are no things of the drawing contract and they carry no flag of a stand-in (the lead's ruling of Dec 9,
// 2026, 2:34 PM MT): the legs and the fangs are drawn by the built file, as the body is, and the three rows of
// ./parts.json name that file (tests/creatures/spider-rows.test.ts holds it).
import type { BoxShape, BuiltModel, DrawList, FolderDrawing, Pose, Vec3 } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import { mix3, quatAlong, scale, sub } from '../math.ts';
import body from './body.json';
import { PAIRS, SPIDER, bodyPieces, fangsOf, spiderNumbers, spiderPose, type SpiderSlot } from './rig.ts';
import { spiderSkin } from './skin.ts';

/** The id the built file is handed in under: the body's row of ./parts.json. The one file is one skin that holds the fangs and the legs too. */
export const SPIDER_PART = `${SPIDER}.body`;

/** The names the measured boxes go by: the body's two, the fangs, the legs. They are the ids of the three rows of ./parts.json, whose parts the built file draws; the boxes are measured, not drawn. */
export const SPIDER_BOXES = { body: `${SPIDER}.body`, fangs: `${SPIDER}.fangs`, legs: `${SPIDER}.legs` } as const;

/**
 * A box the spider is measured by at a tick: a piece of the rig, its sizes and its pose. It is no thing of the
 * drawing contract (../../core/draw.ts): it is never handed in to be drawn and it carries no flag of a stand-in.
 */
export interface MeasuredBox {
  is: 'measure';
  /** The name it goes by: one of `SPIDER_BOXES`. */
  part: string;
  /** The spider's unit: a key of `units` in config/showcase.json. */
  unit: string;
  /** The piece of the rig. */
  piece: string;
  shape: BoxShape;
  pose: Pose;
}

const SIDE_NAMES = ['L', 'R'] as const;

/** The file of the built body, as a path from the root of the repo: the folder ./body.json names and the config's path under it. */
export function modelFile(world: World): string {
  return `${body.under}/${spiderNumbers(world).model}`;
}

/**
 * The thinner file of the built body by tier (../../core/draw.ts, `files`): for every tier the body's record names
 * under `thin` (./body.json: the tiers of the config that take fewer samples than its fullest, the fewest first,
 * written by the record's script from the config), the one thinner file, whose path is the body's own with the name
 * of the first of them before its ending. The fullest tier is not named, so it draws the body's own file. The
 * config holds no key for the thinner file's path (the lead's note n2900, point 5: the spider's own file for that
 * tier), and the page carries a cut of the config without its tiers, so nothing of the tiers is read from the
 * config here; tests/creatures/spider-model.test.ts holds the record's names to the whole config. A record that
 * names no tier names no thinner file, and every tier then draws the body's own file.
 */
export function lighterFiles(world: World): Record<string, string> {
  const lighter = (body as unknown as { thin?: { tiers?: readonly string[] } }).thin?.tiers ?? [];
  if (lighter.length === 0) return {};
  const whole = modelFile(world);
  const ending = whole.slice(whole.lastIndexOf('.'));
  const thin = `${whole.slice(0, whole.length - ending.length)}.${lighter[0]}${ending}`;
  return Object.fromEntries(lighter.map((tier) => [tier, thin]));
}

export const drawing: FolderDrawing<SpiderSlot> = {
  slot: SPIDER,
  draw(slot, tick, world): DrawList {
    // The flood of the escape has taken the fallen spider (./rig.ts, `taken`): nothing of it is drawn.
    if (slot.taken) return [];
    const n = spiderNumbers(world);
    const skin = spiderSkin(spiderPose(slot, tick, world), n, body, world);
    const model: BuiltModel = { is: 'model', part: SPIDER_PART, unit: n.unit, standIn: false, file: modelFile(world), files: lighterFiles(world), pose: skin.pose, bones: skin.bones };
    return [model];
  },
};

/** The spider's measured boxes at a tick: what the fight and its tests measure it by. None is drawn. */
export function boxes(slot: SpiderSlot, tick: number, world: World): MeasuredBox[] {
  if (slot.taken) return [];
  const n = spiderNumbers(world);
  const pose = spiderPose(slot, tick, world);
  const out: MeasuredBox[] = [];
  const thing = (part: string, piece: string, size: Vec3, p: Vec3, q = pose.q): void => {
    out.push({ is: 'measure', part, unit: n.unit, piece, shape: { kind: 'box', size }, pose: { p, q } });
  };
  // The body in its two boxes (./rig.ts), the abdomen turned on its joint as it follows the body, then the fangs, folded ahead where the floor asks it.
  for (const piece of bodyPieces(pose.p, pose.q, pose.abdomenDeg, n)) thing(SPIDER_BOXES.body, piece.piece, piece.size, piece.p, piece.q);
  for (const fang of fangsOf(pose, n, world)) thing(SPIDER_BOXES.fangs, `fang.${SIDE_NAMES[fang.side]}`, n.fang, fang.p, fang.q);
  // The legs: the upper bone from the hip to the knee, the lower from the knee to where the leg's tip comes to.
  pose.legs.forEach((leg, i) => {
    const name = `${SIDE_NAMES[i < PAIRS ? 0 : 1]}${(i % PAIRS) + 1}`;
    const bone = (piece: string, from: Vec3, to: Vec3): void => {
      const way = sub(to, from);
      thing(SPIDER_BOXES.legs, `${piece}.${name}`, [n.legThickM, n.legThickM, Math.hypot(way[0], way[1], way[2])], mix3(from, to, 1 / 2), quatAlong(scale(way, 1)));
    };
    bone('upper', leg.hip, leg.knee);
    bone('lower', leg.knee, leg.tip);
  });
  return out;
}
