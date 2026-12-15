// What the walk's folder hands the engine to draw (src/core/draw.ts): nothing of its own, and the walker's mark on
// the water with the rings he has left behind (./marks.ts). The engine gathers this file by its place, as it gathers a unit's, a creature's and the
// hands'; `marks` is its member for the marks on the water, which it lays into the picture of the tick and of
// which the look draws the water's answer. The member is handed the walk's own slot of the state and nothing else.
import type { FolderDrawing } from '../core/draw.ts';
import type { World } from './contract.ts';
import { marksOf, WALKER_SLOT, type WalkerWater, type WalkerWaterMark } from './marks.ts';

export const drawing: FolderDrawing<WalkerWater | undefined> & { marks(part: WalkerWater | undefined, tick: number, world: World): readonly WalkerWaterMark[] } = {
  slot: WALKER_SLOT,
  draw: () => [],
  marks: (part, tick, world) => marksOf(part, tick, world),
};
