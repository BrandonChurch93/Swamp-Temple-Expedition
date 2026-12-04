// The order in which the shapes of one frame are drawn.
//
// The drawing library orders the shapes of a frame by numbers it gives each shape and each material when it is
// made. A built model's shapes and materials are made when its file has been read, and the files of a list are
// read side by side: which is made first hangs on how the reading of the files overlaps, and that is another
// order in every browser process. Where two faces lie at one depth the one drawn later shows, and where shapes
// that are drawn over one another stand at one place the later one lies on top: so a frame was not the same
// bytes in two processes (the lead's note of 8:54 PM MT, Dec 3, 2026).
//
// Here a shape of a built model is given its rank from the list it is drawn from: the place of its thing in the
// list, then its place in its file. The same list gives the same order, whenever its files came. A shape without
// a rank (a stand-in, the look's own) keeps the library's numbers and is drawn before the ranked ones where
// nothing else tells them apart.
interface Ranks {
  /** The place of the shape among the ranked shapes of the list. */
  shape: number;
  /** The place of its material: the rank of the first shape of the list that wears it. */
  material: number;
}

/** What the drawing library hands to an order: one shape of the frame, as it lists it. */
export interface DrawItem {
  id: number;
  object: object;
  material: { id: number };
  materialVariant?: number;
  groupOrder: number;
  renderOrder: number;
  z: number;
}

const ranks = new WeakMap<object, Ranks>();

/** Gives a shape its rank for the frames to come: its own place, and the place of its material. */
export function rank(shape: object, own: number, material: number): void {
  const has = ranks.get(shape);
  if (has === undefined) {
    ranks.set(shape, { shape: own, material });
  } else {
    has.shape = own;
    has.material = material;
  }
}

/** Takes a shape's rank away: it is ordered by the library's numbers again. */
export function unrank(shape: object): void {
  ranks.delete(shape);
}

/** The rank a shape has, if any. */
export const rankOf = (shape: object): Readonly<Ranks> | undefined => ranks.get(shape);

/** Solid shapes: by group and asked order, then by material (so that one material is drawn in one go), then near to far. */
export function solidOrder(a: DrawItem, b: DrawItem): number {
  if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder;
  if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
  const ra = ranks.get(a.object);
  const rb = ranks.get(b.object);
  if ((ra === undefined) !== (rb === undefined)) return ra === undefined ? -1 : 1;
  const ma = ra === undefined ? a.material.id : ra.material;
  const mb = rb === undefined ? b.material.id : rb.material;
  if (ma !== mb) return ma - mb;
  const va = a.materialVariant ?? 0;
  const vb = b.materialVariant ?? 0;
  if (va !== vb) return va - vb;
  if (a.z !== b.z) return a.z - b.z;
  return ra === undefined || rb === undefined ? a.id - b.id : ra.shape - rb.shape;
}

/** Shapes that are seen through: by group and asked order, then far to near. */
export function seenThroughOrder(a: DrawItem, b: DrawItem): number {
  if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder;
  if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
  if (a.z !== b.z) return b.z - a.z;
  const ra = ranks.get(a.object);
  const rb = ranks.get(b.object);
  if ((ra === undefined) !== (rb === undefined)) return ra === undefined ? -1 : 1;
  return ra === undefined || rb === undefined ? a.id - b.id : ra.shape - rb.shape;
}
