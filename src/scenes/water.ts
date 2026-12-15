// The hand drawn through the water (src/walk/WALK.md, the acts that change no state: "a hand is drawn through
// the water; ripples spread from it"), once for every water of the world (the lead's ruling of Dec 3, 2026,
// 6:28 AM MT: the scenes report it, the walk only carries it). It is no unit's own: a water is a water of the
// ground of any unit, or one that moves (the rooms of the escape), so this is one system beside the units'.
// A hand counts as drawn through when it is under a surface, was under one a tick ago, and moves by its own
// going, not by the walker's, at `mps` or faster; the same hand is not said again for `againSeconds`. Its way
// is taken from where this system was shown it the tick before, kept in the slot, to where it is shown now, less
// his own step of this tick (the lead's ruling HR-9 of Dec 14, 2026): the walk carries him on a floor that moved
// after the systems have stepped (src/walk/state.ts), so what a floor carried him, the boat first of all, stays in
// the hand's way, one tick late. A hand held still against his body on the gliding boat is drawn through; one held
// at one place of the world is not; one that hangs still while he wades is not. A tick with no kept place says
// nothing. A set-back places him: the kept places are then his hands' at the point (`putBack`). The act
// is reported where the hand is, at the height of the surface, in the states the table's row holds in, and in
// no other. The two numbers and the row's verb and thing are kept in the build of the crossing, the first water
// on the way (`units.crossing.build.handThrough`). It imports no drawing.
import type { HandName, Shape, System, TickContext, Vec3, World } from '../walk/contract.ts';
import { inside, topOf } from '../walk/geometry.ts';
import { movingOf } from '../walk/state.ts';
import type { FreeRow } from '../walk/types.ts';
import { buildOf, type UnitBuild } from './area.ts';
import { UNIT as KEEPER } from './crossing/system.ts';
import { HAND_NAMES, handsNow } from './hands.ts';

/** Its slot in the state. */
export const NAME = 'waters';

export interface HandThroughBuild { verb: string; thing: string; mps: number; againSeconds: number }

/** For each hand: how many ticks are left until it may be said again. `shown`: where each hand was shown to this system at the tick before; not there before its first tick. */
export type WatersSlot = Record<HandName, number> & { shown?: Record<HandName, Vec3> };

export const handThroughOf = (world: World): HandThroughBuild => buildOf<UnitBuild & { handThrough: HandThroughBuild }>(world.sources, KEEPER).handThrough;

const rows = new WeakMap<object, FreeRow | undefined>();

/** The table's row of the act: the one that changes no state, with the verb and the thing of the build. */
export function handThroughRow(world: World): FreeRow | undefined {
  if (!rows.has(world.table)) {
    const { verb, thing } = handThroughOf(world);
    rows.set(world.table, world.table.free.find((f) => f.verb === verb && f.thing === thing));
  }
  return rows.get(world.table);
}

/** The height of the surface a point lies under, the highest of them; null where it lies under none. */
export function surfaceOver(waters: readonly { shape: Shape }[], p: Vec3): number | null {
  let top: number | null = null;
  for (const w of waters) {
    if (!inside(w.shape, p[0], p[2])) continue;
    const y = topOf(w.shape);
    if (p[1] < y && (top === null || y > top)) top = y;
  }
  return top;
}

/** Every water as it stood at the tick before: the waters of the ground and the ones that move. */
const watersOf = (tick: TickContext): { shape: Shape }[] => [...tick.world.ground.waters, ...movingOf(tick.world, tick.before).flatMap((m) => m.moving.waters)];

export const system: System<WatersSlot> = {
  name: NAME,
  make: () => ({ main: 0, other: 0 }),
  step: (slot, tick) => {
    const b = handThroughOf(tick.world);
    const row = handThroughRow(tick.world);
    const again = Math.max(1, Math.round(b.againSeconds / tick.world.tickSeconds));
    // The walker's own going in this tick: a hand that is only carried along by it is not drawn through.
    const went = [0, 1, 2].map((i) => tick.walker.feet[i] - tick.before.walker.feet[i]);
    let waters: { shape: Shape }[] | null = null;
    let next = slot;
    const shown = {} as Record<HandName, Vec3>;
    for (const h of handsNow(tick)) {
      let left = Math.max(0, slot[h.name] - 1);
      shown[h.name] = h.p;
      // From the place it was shown the tick before: what a floor carried him since is in it. No kept place: no way, and nothing said.
      // So on a floor that carries him the way is the hand's own move and the floor's carry together, less his own step: forward on the gliding boat they add up, back at the boat's speed they come to nothing; off such a floor it is the hand's own move, as before (the lead's ruling HR-11 of Dec 14, 2026).
      const from = slot.shown?.[h.name];
      const own = from === undefined ? 0 : Math.hypot(h.p[0] - from[0] - went[0], h.p[1] - from[1] - went[1], h.p[2] - from[2] - went[2]) / tick.world.tickSeconds;
      const at = tick.table().at;
      if (left === 0 && from !== undefined && own >= b.mps && row !== undefined && (row.holds === 'every state' || row.holds.includes(at))) {
        waters ??= watersOf(tick);
        const top = surfaceOver(waters, h.p);
        if (top !== null && surfaceOver(waters, h.was) !== null && tick.act({ verb: row.verb, ...(row.thing === undefined ? {} : { thing: row.thing }) }, { p: [h.p[0], top, h.p[2]] }).ok) left = again;
      }
      if (left !== slot[h.name]) next = { ...next, [h.name]: left };
    }
    const kept = slot.shown;
    if (kept === undefined || HAND_NAMES.some((name) => shown[name].some((v, i) => v !== kept[name][i]))) next = { ...next, shown };
    return next;
  },
  // A set-back places him and moves him nowhere: the kept places are his hands' at the point (the lead's ruling HR-9).
  putBack: (slot, back) => ({ ...slot, shown: { main: back.walker.hands.main.p, other: back.walker.hands.other.p } }),
};
