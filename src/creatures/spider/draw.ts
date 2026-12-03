// The spider as grey stand-ins (src/core/draw.ts): the body in two boxes, two fangs, and two boxes a leg, each at
// its pose of the tick. Every size is the config's or world/layout.json's (./rig.ts). The surface of the spider is
// the quality team's, in a later phase; nothing here stands for a look.
import type { DrawList, FolderDrawing, StandIn, Vec3 } from '../../core/draw.ts';
import { add, mix3, quatAlong, scale, sub, turned } from '../math.ts';
import { PAIRS, SPIDER, bodyBoxes, fangsOf, spiderNumbers, spiderPose, type SpiderSlot } from './rig.ts';

/** The ids of the spider's parts: the rows of ./parts.json. */
export const SPIDER_PARTS = { body: `${SPIDER}.body`, fangs: `${SPIDER}.fangs`, legs: `${SPIDER}.legs` } as const;

const SIDE_NAMES = ['L', 'R'] as const;

export const drawing: FolderDrawing<SpiderSlot> = {
  slot: SPIDER,
  draw(slot, tick, world): DrawList {
    const n = spiderNumbers(world);
    const pose = spiderPose(slot, tick, world);
    const out: StandIn[] = [];
    const thing = (part: string, piece: string, size: Vec3, p: Vec3, q = pose.q): void => {
      out.push({ is: 'standin', part, unit: n.unit, standIn: true, piece, shape: { kind: 'box', size }, pose: { p, q } });
    };
    // The body in its two boxes (./rig.ts), then the fangs, folded ahead where the floor asks it.
    for (const box of bodyBoxes(n)) thing(SPIDER_PARTS.body, box.piece, box.size, add(pose.p, turned(pose.q, box.at)));
    for (const fang of fangsOf(pose, n, world)) thing(SPIDER_PARTS.fangs, `fang.${SIDE_NAMES[fang.side]}`, n.fang, fang.p, fang.q);
    // The legs: the upper bone from the hip to the knee, the lower from the knee to where the leg's tip comes to.
    pose.legs.forEach((leg, i) => {
      const name = `${SIDE_NAMES[i < PAIRS ? 0 : 1]}${(i % PAIRS) + 1}`;
      const bone = (piece: string, from: Vec3, to: Vec3): void => {
        const way = sub(to, from);
        thing(SPIDER_PARTS.legs, `${piece}.${name}`, [n.legThickM, n.legThickM, Math.hypot(way[0], way[1], way[2])], mix3(from, to, 1 / 2), quatAlong(scale(way, 1)));
      };
      bone('upper', leg.hip, leg.knee);
      bone('lower', leg.knee, leg.tip);
    });
    return out;
  },
};
