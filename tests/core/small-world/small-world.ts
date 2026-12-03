// The small world of the engine's own tests (the lead's brief of Dec 3, 2026): a few stand-ins through the
// drawing contract, until the folders of the units deliver theirs. A room with a floor from an outline, two
// walls, a pool of water, a pillar, a log that swings with the tick, a box to take, and one line of words.
// Every size here is the test's own and stands in no world: nothing of it ships.
import { NO_TURN, turnAboutY, type DrawList, type FolderDrawing, type PlanPoint, type Vec3 } from '../../../src/core/draw.ts';
import type { ColliderPicture } from '../../../src/core/standins.ts';

export interface SmallPart {
  /** How many ticks one swing of the log takes. */
  swingTicks: number;
  /** Whether the box has been taken: its words go when it has. */
  taken: boolean;
}

export const SMALL_FLOOR: PlanPoint[] = [[-4, -10], [4, -10], [4, 2], [-4, 2]];
export const SMALL_POOL: PlanPoint[] = [[-4, -16], [4, -16], [4, -10], [-4, -10]];
export const SMALL_PATH: Vec3[] = [[0, 0, 0], [0, 0, -6], [2, 0, -9], [2, -0.4, -14]];

export function smallWorld(unit: string): FolderDrawing<SmallPart> {
  return {
    slot: 'small',
    draw(part, tick) {
      const swing = turnAboutY((360 * (tick % part.swingTicks)) / part.swingTicks);
      const list: DrawList = [
        { is: 'standin', part: 'small.floor', unit, standIn: true, shape: { kind: 'floor', outline: SMALL_FLOOR, thicknessM: 0.3 }, pose: { at: [0, 0, 0], turn: NO_TURN } },
        { is: 'standin', part: 'small.walls', unit, standIn: true, shape: { kind: 'wall', outline: [[-4, 2], [-4, -10], [4, -10]], heightM: 3, thicknessM: 0.4, closed: false }, pose: { at: [0, 0, 0], turn: NO_TURN } },
        { is: 'standin', part: 'small.pool', unit, standIn: true, shape: { kind: 'water', outline: SMALL_POOL, depthM: 1 }, pose: { at: [0, -0.4, 0], turn: NO_TURN } },
        { is: 'standin', part: 'small.bed', unit, standIn: true, shape: { kind: 'box', size: [8, 0.2, 6] }, pose: { at: [0, -1.5, -13], turn: NO_TURN } },
        { is: 'standin', part: 'small.pillar', unit, standIn: true, shape: { kind: 'cylinder', size: [0.8, 3, 0.8], axis: 'y' }, pose: { at: [2.5, 1.5, -7], turn: NO_TURN } },
        { is: 'standin', part: 'small.log', piece: 'trunk', unit, standIn: true, shape: { kind: 'cylinder', size: [0.45, 0.45, 1.6], axis: 'z' }, pose: { at: [-1.5, 1.2, -6], turn: swing } },
        { is: 'standin', part: 'small.log', piece: 'spike', unit, standIn: true, shape: { kind: 'box', size: [0.75, 0.05, 0.05] }, pose: { at: [-1.5, 1.2, -6], turn: swing } },
        { is: 'standin', part: 'small.box', unit, standIn: true, shape: { kind: 'box', size: [0.4, 0.4, 0.4] }, pose: { at: [0.8, 0.2, -3], turn: turnAboutY(30) } },
      ];
      return part.taken ? list : [...list, { is: 'words', id: 'small.take', unit, text: 'Take the box.', at: [0.8, 1.1, -3], letterHeightM: 0.06, why: 'the box was never picked up' }];
    },
  };
}

/** What stops the walker in the small world, as the `colliders` view is handed it. */
export const SMALL_COLLIDERS: ColliderPicture[] = [
  { shape: { kind: 'wall', outline: [[-4, 2], [-4, -10], [4, -10]], heightM: 3, thicknessM: 0.4, closed: false }, pose: { at: [0, 0, 0], turn: NO_TURN } },
  { shape: { kind: 'cylinder', size: [0.8, 3, 0.8], axis: 'y' }, pose: { at: [2.5, 1.5, -7], turn: NO_TURN } },
];
