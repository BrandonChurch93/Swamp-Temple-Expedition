// The order of a frame's shapes (./draw-order.ts): ranked shapes by the rank the list gave them, the others by the
// drawing library's own numbers, and neither by the moment a shape was made.
import { describe, expect, it } from 'vitest';
import { rank, rankOf, seenThroughOrder, solidOrder, unrank, type DrawItem } from './draw-order.ts';

const item = (id: number, materialId: number, z = 0, more: Partial<DrawItem> = {}): DrawItem => ({ id, object: {}, material: { id: materialId }, groupOrder: 0, renderOrder: 0, z, ...more });
const ids = (list: DrawItem[]): number[] => list.map((one) => one.id);

describe('the order of a frame\'s shapes', () => {
  it('draws ranked shapes by their rank, whatever numbers they were made with', () => {
    // Made in one order (the ids), listed in the other (the ranks): two shapes at one depth, each with a material of its own.
    const late = item(9, 9);
    const early = item(5, 5);
    rank(late.object, 0, 0);
    rank(early.object, 1, 1);
    expect(ids([early, late].sort(solidOrder))).toEqual([9, 5]);
    expect(ids([early, late].sort(seenThroughOrder))).toEqual([9, 5]);
    // The same two with the ranks the other way round: the order follows the ranks.
    rank(late.object, 1, 1);
    rank(early.object, 0, 0);
    expect(ids([late, early].sort(solidOrder))).toEqual([5, 9]);
    expect(ids([late, early].sort(seenThroughOrder))).toEqual([5, 9]);
    expect(rankOf(late.object)).toEqual({ shape: 1, material: 1 });
    // Without a rank a shape is ordered by the library's numbers again.
    unrank(late.object);
    unrank(early.object);
    expect(rankOf(late.object)).toBeUndefined();
    expect(ids([late, early].sort(solidOrder))).toEqual([5, 9]);
  });

  it('keeps the library\'s order for shapes without a rank, and draws them before ranked ones that nothing else tells apart', () => {
    // Solid: by material, then near to far, then by the shape's number.
    expect(ids([item(4, 2, 1), item(3, 1, 9), item(2, 2, 0.5), item(1, 2, 0.5)].sort(solidOrder))).toEqual([3, 1, 2, 4]);
    // Seen through: far to near, then by the shape's number.
    expect(ids([item(4, 2, 1), item(3, 1, 9), item(2, 2, 0.5), item(1, 2, 0.5)].sort(seenThroughOrder))).toEqual([3, 4, 1, 2]);
    // The asked order and the group go before all else, for both.
    const asked = [item(1, 1, 0, { renderOrder: 2 }), item(2, 1, 0, { renderOrder: 1 }), item(3, 1, 0, { groupOrder: -1, renderOrder: 5 })];
    expect(ids([...asked].sort(solidOrder))).toEqual([3, 2, 1]);
    expect(ids([...asked].sort(seenThroughOrder))).toEqual([3, 2, 1]);
    const ranked = item(1, 1);
    rank(ranked.object, 0, 0);
    expect(ids([ranked, item(7, 7)].sort(solidOrder))).toEqual([7, 1]);
    expect(ids([ranked, item(7, 7)].sort(seenThroughOrder))).toEqual([7, 1]);
    // Depth still orders shapes that are seen through, ranked or not.
    expect(ids([ranked, item(7, 7, -3)].sort(seenThroughOrder))).toEqual([1, 7]);
  });
});
