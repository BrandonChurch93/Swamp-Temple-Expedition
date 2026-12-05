// The spider as it is drawn: its built body (kit/06-ASSETS.md, Built assets), one skin over a skeleton, the whole
// file handed in once, with where the file's frame stands at the tick and its bones as the rig sets them
// (./skin.ts). No action of the file is played and no clock is read: the tick's state is all it is drawn from. The
// body's surface is the look's, put on by the name of the file's material; nothing here stands for a look.
// Beside the whole file a thinner one is handed for the tiers that draw fewer (`lighterFiles`): the same skin over
// the same skeleton with fewer hairs, so the same bones of the tick lay it.
//
// The grey boxes the spider was drawn as before its body was built stay as what they always were beside the
// picture: the body in two boxes, two fangs and two boxes a leg, each at its pose of the tick, every size the
// config's or world/layout.json's (./rig.ts). The fight and its tests measure the spider by them (`boxes`); they
// are not drawn.
import type { BuiltModel, DrawList, FolderDrawing, StandIn, Vec3 } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import { mix3, quatAlong, scale, sub } from '../math.ts';
import body from './body.json';
import { PAIRS, SPIDER, bodyPieces, fangsOf, spiderNumbers, spiderPose, type SpiderSlot } from './rig.ts';
import { spiderSkin } from './skin.ts';

/** The id of the spider's part: the row of ./parts.json. */
export const SPIDER_PART = `${SPIDER}.body`;

/** The names the grey boxes go by: the body's two, the fangs, the legs. They are no rows of ./parts.json: the boxes are measured, not drawn. */
export const SPIDER_BOXES = { body: `${SPIDER}.body`, fangs: `${SPIDER}.fangs`, legs: `${SPIDER}.legs` } as const;

const SIDE_NAMES = ['L', 'R'] as const;

/** The file of the built body, as a path from the root of the repo: the folder ./body.json names and the config's path under it. */
export function modelFile(world: World): string {
  return `${body.under}/${spiderNumbers(world).model}`;
}

/**
 * The thinner file of the built body by tier (../../core/draw.ts, `files`): for every tier of the config that takes
 * fewer samples than its fullest one, the one thinner file, whose path is the body's own with the name of the
 * lightest tier before its ending. The fullest tier is not named, so it draws the body's own file. The config holds
 * no key for the thinner file's path (the lead's note n2900, point 5: the spider's own file for that tier), so the
 * path is made of what the config does hold; ./body.json holds the file's bytes under `thin`. The page carries a
 * cut of the config (../config-paths.ts names the tiers for it); a config without its tiers names no thinner file,
 * and every tier then draws the body's own file.
 */
export function lighterFiles(world: World): Record<string, string> {
  const named = (world.sources.config as unknown as { tiers?: unknown }).tiers;
  if (typeof named !== 'object' || named === null) return {};
  const tiers = Object.entries(named as Record<string, unknown>)
    .flatMap(([name, tier]) => (typeof tier === 'object' && tier !== null && typeof (tier as { samples?: unknown }).samples === 'number' ? [{ name, samples: (tier as { samples: number }).samples }] : []))
    .sort((a, b) => a.samples - b.samples);
  const fullest = tiers.length === 0 ? 0 : tiers[tiers.length - 1].samples;
  const lighter = tiers.filter((tier) => tier.samples < fullest);
  if (lighter.length === 0) return {};
  const whole = modelFile(world);
  const ending = whole.slice(whole.lastIndexOf('.'));
  const thin = `${whole.slice(0, whole.length - ending.length)}.${lighter[0].name}${ending}`;
  return Object.fromEntries(lighter.map((tier) => [tier.name, thin]));
}

export const drawing: FolderDrawing<SpiderSlot> = {
  slot: SPIDER,
  draw(slot, tick, world): DrawList {
    const n = spiderNumbers(world);
    const skin = spiderSkin(spiderPose(slot, tick, world), n, body, world);
    const model: BuiltModel = { is: 'model', part: SPIDER_PART, unit: n.unit, standIn: false, file: modelFile(world), files: lighterFiles(world), pose: skin.pose, bones: skin.bones };
    return [model];
  },
};

/** The spider's grey boxes at a tick: what the fight and its tests measure it by. */
export function boxes(slot: SpiderSlot, tick: number, world: World): StandIn[] {
  const n = spiderNumbers(world);
  const pose = spiderPose(slot, tick, world);
  const out: StandIn[] = [];
  const thing = (part: string, piece: string, size: Vec3, p: Vec3, q = pose.q): void => {
    out.push({ is: 'standin', part, unit: n.unit, standIn: true, piece, shape: { kind: 'box', size }, pose: { p, q } });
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
