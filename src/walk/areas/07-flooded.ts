// Area 7, the flooded room. Sources: kit/02-SUBJECT.md, The route (area 7), Mechanisms, Points the pictures do not settle (3, 11);
// world/layout.json, area 7, path and solids; creatures.small; settled SP8, SP15.
import type { AreaBuilder } from '../table.ts';

export function flooded(b: AreaBuilder): void {
  // The four rings, in the order of the stops of the layout's path.
  const rings = [
    b.solid('Ring under the surface'),
    b.solid('Ring, right wall far head (half in the water)'),
    b.solid('Ring, back wall right head'),
    b.solid('Ring, back wall left head'),
  ];

  const foot = b.state('foot', 'at the foot of the stair, waist-deep, at the kerb of the pool');
  const under = b.state('under', 'at the kerb, the head under the water');
  const one = b.state('one', 'one ring pulled');
  const two = b.state('two', 'two rings pulled');
  const three = b.state('three', 'three rings pulled');
  const open = b.state('open', 'four rings pulled, the far door sunk');

  const down = b.act(b.earlier('roots', 'far'), 'walk', foot);
  const duck = b.act(foot, 'duck', under);
  b.act(under, 'rise', foot);
  const order = { point: '3', reading: 'four rings; the table pulls them in the order of the stops of the path in world/layout.json, which stands for the order the murals show. What a pull out of that order does is in no source: the table has no row for it', ruled: false };
  const pulls = [
    b.act(under, 'pull', one, { thing: rings[0], open: order }),
    b.act(one, 'pull', two, { thing: rings[1] }),
    b.act(two, 'pull', three, { thing: rings[2] }),
    b.act(three, 'pull', open, { thing: rings[3] }),
  ];
  b.outline(down, duck, ...pulls);

  b.mechanism('Head under the water', [duck], 'the view goes to the world under the surface; the ring on the sunken head is found');
  b.mechanism('Ring heads and the far door', pulls, 'each pull draws its ring; after the fourth, in the murals\' order, the far door sinks and stays down', order);
  b.small('small fish', duck);
  b.mechanism('Small reactions', [duck], 'the school of fish turns and scatters from the hand');
}
