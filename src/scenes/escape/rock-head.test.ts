// Whose move the escape's water counts (./system.ts, `ownM`; the lead's ruling EC-32 of Dec 15, 2026): what he carries
// himself along the way with the stick or the keys, and nothing his head does inside the rig. Held here from the side
// of one who stands: one who stands in a room of the escape and rocks his head is set back by the water no later than
// one who stands still in that room, at the first set-back and at the one after it. Three rows: the two of the stair
// top (the hall of roots), fore and aft, and one on a level floor (the heart).
// On the stair top the rocking one may be set back SOONER than the still one, and that is no fault (the lead's ruling
// EC-28 row 1 of Dec 14, 2026): his rocking takes his feet off the top onto the first step, 0.2 m lower. Never later.
// The rooms, their presets and the way are the escape's own lists (src/walk/escapelists.ts); the seed is the config's.
// The reach of the head and the ticks of one rocking are this file's own rows, the ones measured for the ruling
// (MEASURED before the rule, Dec 14, 2026: at these three rows the rocking one was set back later, or not within the
// still one's ticks, since a head that rocked forward held the water).
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../walk/state.ts';
import { turned } from '../../walk/geometry.ts';
import { escapeWayOf, stretchOf } from '../../walk/escapelists.ts';
import { systems } from '../systems.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const way = escapeWayOf(world);
const still = stillInputs(world);
/** How many set-backs of each are held against each other. */
const BACKS = 2;

/** The ticks from his start to his first set-back, and from each set-back to the next, of one who stands in the room and rocks his head (reach 0: he is still). Stops at `most` ticks without one. */
function backsOf(roomAt: number, reachM: number, everyTicks: number, most: readonly number[]): number[] {
  const room = way.rooms[roomAt];
  const pts = stretchOf(way.points, room.atM, roomAt + 1 < way.rooms.length ? way.rooms[roomAt + 1].atM : way.outM);
  let state = makeState(world, sources.config.seed, room.preset);
  const from = [state.walker.feet[0], state.walker.feet[2]];
  const last = pts[pts.length - 1];
  const len = Math.hypot(last[0] - from[0], last[1] - from[1]);
  const fore = [(last[0] - from[0]) / len, (last[1] - from[1]) / len];
  const backs: number[] = [];
  let since = 0;
  while (backs.length < BACKS) {
    since += 1;
    if (since > most[backs.length]) { backs.push(Infinity); break; }
    const s = reachM * Math.sin((2 * Math.PI * since) / everyTicks);
    const [hx, hz] = turned(fore[0] * s, fore[1] * s, -state.walker.rig.yawDeg);
    const step = stepState(world, state, { ...still, head: { p: [still.head.p[0] + hx, still.head.p[1], still.head.p[2] + hz], q: still.head.q } });
    state = step.state;
    if (step.events.some((e) => e.kind === 'setBack')) { backs.push(since); since = 0; }
  }
  return backs;
}

describe('one who rocks his head in a room of the escape is set back no later than one who stands still there', () => {
  const stillOf = new Map<number, number[]>();
  const stood = (roomAt: number): number[] => {
    if (!stillOf.has(roomAt)) stillOf.set(roomAt, backsOf(roomAt, 0, 60, [1e6, 1e6]));
    return stillOf.get(roomAt)!;
  };
  const stairTop = way.rooms.findIndex((r) => r.preset === 'setback.escape.stairTop');
  const heart = way.rooms.findIndex((r) => r.preset === 'setback.escape.altar');
  for (const [name, roomAt, reachM, everyTicks] of [
    ['the stair top', stairTop, 0.06, 120],
    ['the stair top', stairTop, 0.15, 240],
    ['a level floor, the heart', heart, 0.06, 60],
  ] as const) {
    it(`${name}: fore and aft ${reachM} m, once in ${everyTicks} ticks`, () => {
      expect(roomAt).toBeGreaterThanOrEqual(0);
      const base = stood(roomAt);
      expect(base).toHaveLength(BACKS);
      expect(base.every((n) => Number.isFinite(n) && n > 0)).toBe(true);
      const rocks = backsOf(roomAt, reachM, everyTicks, base);
      console.log(`rock-head: ${name}, ${reachM} m once in ${everyTicks} ticks: still ${JSON.stringify(base)}, rocking ${JSON.stringify(rocks.map((n) => (Number.isFinite(n) ? n : 'later')))}`);
      const faults = rocks.flatMap((n, i) => (n <= base[i] ? [] : [`set-back ${i + 1}: the still one after ${base[i]} ticks, the rocking one ${Number.isFinite(n) ? `after ${n}` : `not within ${base[i]}`}`]));
      expect(faults).toEqual([]);
      expect(rocks).toHaveLength(BACKS);
    });
  }
});
