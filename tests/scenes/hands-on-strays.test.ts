// The near half with the hands, by a walker who does not keep to the way (tests/scenes/hands-walk.ts): before
// every point he strays off it, as a named stream of src/core/random.ts has it, and comes to the point from there.
import { describe, expect, it } from 'vitest';
import { allActs } from '../../src/walk/table.ts';
import { actsIn, refusedIn } from './checks.ts';
import { isNear, NEAR, outline, route, Walk } from './hands-walk.ts';

describe('the near half of the route, with the hands: off the way', () => {
  it('takes a walker who strays off the way through the door all the same: the table goes with him wherever he comes from', () => {
    // Before every point of the way he heads off it, up to 5 m to any side, as the stream has it: over the dock's
    // edge, off the broken end, round the posts, back the way he came. Then he makes for the point from there.
    const walk = new Walk({ strays: 'strays/3' });
    const want = outline(walk.of);
    expect(walk.along(route(), () => !isNear(walk.at))).toBeNull();
    expect(walk.strayed.length).toBeGreaterThan(NEAR.length);
    expect(walk.at).toBe(want.walker.at);
    expect(walk.tools).toEqual(want.walker.tools);
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);
    // The rows of the outline, each once and in its order, whatever else the table did on the way; and he fell once, and was set back.
    const done = actsIn(walk.events);
    const rows = want.acts.map((a) => a.id).filter((id): id is string => id !== undefined && done.includes(id));
    expect(rows).toEqual(want.acts.map((a) => a.id).filter((id) => id !== undefined && allActs(walk.of.table).some((row) => row.id === id)));
    expect(done.filter((id) => rows.includes(id))).toEqual(rows);
    expect(walk.events.filter((e) => e.kind === 'setBack').length).toBe(1);
  }, 120_000);
});
