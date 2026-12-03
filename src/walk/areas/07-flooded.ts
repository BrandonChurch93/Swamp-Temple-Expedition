// Area 7, the flooded room. Sources: kit/02-SUBJECT.md, The route (area 7), Mechanisms, Points the pictures do not settle (3, 11);
// world/layout.json, area 7, path and solids; creatures.small; settled SP8, SP15.
import type { AreaBuilder } from '../table.ts';

export function flooded(b: AreaBuilder): void {
  // The rings of the layout's list, in the order of the stops of the layout's path: ring 1 is the first the path comes to.
  const rings = b.moving('Ring').map((solid) => ({ solid, stop: b.stopOf(solid) })).sort((x, y) => x.stop - y.stop).map((r) => r.solid);
  const n = rings.length;
  const ring = (i: number) => `ring ${i + 1}`;

  // The state of the room is the count of catches that hold, none to all. No ring has a state of its own:
  // it runs back into its head when the hand lets go, right or wrong.
  const foot = b.state('foot', 'at the foot of the stair, waist-deep, at the kerb of the pool; no catch holds');
  const under = b.state('under', 'at the kerb, the head under the water; no catch holds', { at: foot });
  const holds = [under];
  for (let k = 1; k < n; k += 1) holds.push(b.state(`catch${k}`, `${k} of the ${n} catches ${k === 1 ? 'holds' : 'hold'}`));
  const open = b.state('open', `all ${n} catches hold, the far door sunk`);
  holds.push(open);

  const down = b.act(b.earlier('roots', 'far'), 'walk', foot);
  const duck = b.act(foot, 'duck', under);
  b.act(under, 'rise', foot);
  const order = { point: '3', reading: `${n} rings; the table takes their turn from the order of the stops of the path in world/layout.json, which stands for the order the murals show. Nothing in the table asks that the murals were uncovered first`, ruled: false };
  const outOfTurn = {
    point: 'the manager\'s call on a ring pulled out of its turn, Dec 2, 2026, 10:03 PM MT, as the lead passed it on, and inside it the lead\'s ruling of 10:05 PM MT on the ring let go', ruled: true,
    reading: 'the manager\'s call: a ring pulled in its turn drops its catch, and the catch holds. A ring pulled out of its turn lets every catch go at once, and the order starts again from the first ring. Nothing else happens: no flash, no set-back, no message. A right ring answers with its catch, so a walker who never read the murals still gets through by trying, and nobody is stuck. The lead\'s ruling inside it: a ring runs back into its head when the hand lets go, right or wrong; what a right pull leaves behind is its catch, so the state of the room is the count of catches that hold',
    where: ['| Ring heads and the far door |', '| Flash and set-back |'],
  };
  const pulls = [];
  const wrong = [];
  for (let k = 0; k < n; k += 1) {
    pulls.push(b.act(holds[k], 'pull', holds[k + 1], { thing: ring(k), turn: 'right', ...(k === 0 ? { open: order } : {}) }));
    // Any other ring is out of its turn: every catch lets go, and the count is none again.
    // With no catch holding, the rings above the surface are pulled from the foot of the stair, to no end.
    for (let j = 0; j < n; j += 1) {
      if (j !== k) wrong.push(b.act(k === 0 ? foot : holds[k], 'pull', foot, { thing: ring(j), turn: 'wrong', open: outOfTurn }));
    }
  }
  b.outline(down, duck, ...pulls);

  b.mechanism('Head under the water', [duck], 'the view goes to the world under the surface; the ring on the sunken head is found');
  b.mechanism(
    'Ring heads and the far door', pulls,
    `a ring pulled in its turn drops its catch, and the catch holds: the count of catches that hold goes up by one; when the last holds, the far door sinks and stays down. The ring runs back into its head when the hand lets go. ${rings.map((r, i) => `${ring(i)}: "${r.name}"`).join('; ')}`, order,
  );
  b.mechanism('Ring heads and the far door', wrong, 'a ring pulled out of its turn lets every catch go at once: the count is none again, and the next right ring is the first. The ring runs back into its head when the hand lets go. No flash, no set-back, no message', outOfTurn);
  b.small('small fish', duck);
  b.mechanism('Small reactions', [duck], 'the school of fish turns and scatters from the hand');
}
