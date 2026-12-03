// The spider as grey stand-ins (src/core/draw.ts): the body in two boxes, two fangs, and two boxes a leg, each at
// its pose of the tick. Every size is the config's or world/layout.json's (./rig.ts). The surface of the spider is
// the quality team's, in a later phase; nothing here stands for a look.
import type { DrawList, FolderDrawing, StandIn, Vec3 } from '../../core/draw.ts';
import { add, mix3, quatAlong, scale, sub, turned } from '../math.ts';
import { PAIRS, SPIDER, spiderNumbers, spiderPose, type SpiderSlot } from './rig.ts';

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
    // The body: the front piece and the abdomen, along the body's own z (ahead is less than nothing).
    const [across, high, long] = n.body;
    const front = long * n.thoraxLength01;
    const local = (v: Vec3): Vec3 => add(pose.p, turned(pose.q, v));
    thing(SPIDER_PARTS.body, 'thorax', [across * (1 - n.thoraxLength01), high * (1 - n.thoraxLength01), front], local([0, 0, -(long - front) / 2]));
    thing(SPIDER_PARTS.body, 'abdomen', [across, high, long - front], local([0, 0, front / 2]));
    // The fangs: under the front of the body, so that they show to the walker when it rears.
    for (let side = 0; side < SIDE_NAMES.length; side += 1) {
      const x = (side === 0 ? -1 : 1) * n.fang[0] * 2;
      thing(SPIDER_PARTS.fangs, `fang.${SIDE_NAMES[side]}`, n.fang, local([x, -(high * (1 - n.thoraxLength01) + n.fang[1]) / 2, -(long - n.fang[2]) / 2]));
    }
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
