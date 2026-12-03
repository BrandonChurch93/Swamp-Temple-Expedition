// Area 2a, the crossing. Sources: kit/02-SUBJECT.md, The route (area 2a), How danger works, Creatures;
// world/layout.json, area 2a, path and obstacles; danger.causes; settled SP2, SP5.
import type { AreaBuilder } from '../table.ts';

export function crossing(b: AreaBuilder): void {
  const disc = b.tool('disc');

  const climb = b.state('climb', 'going down off the broken end');
  const water = b.state('water', 'wading the middle, waist-deep');
  const shallows = b.state('shallows', 'in the shallows by the causeway steps');

  const end = b.earlier('boardwalk', 'end');
  const down = b.act(end, 'climb down', climb);
  const wade = b.act(climb, 'wade', water);
  const across = b.act(water, 'wade', shallows);
  const takeDisc = b.act(shallows, 'take', shallows, { thing: disc, gives: disc });
  b.found(disc, shallows);
  b.outline(down, wade, across, { verb: 'stow', thing: b.tool('machete') }, { verb: 'stow', thing: b.tool('lantern') }, takeDisc);

  const fall = b.setBack([climb], end);
  b.mechanism('Flash and set-back', fall, 'the picture flashes; the walker stands at the broken end again');
  b.mechanism('Stone disc, socket and round door', [takeDisc], 'the disc is lifted out of the shallows, in two hands');

  b.message(disc, 'dropped', 'set down and down for messages.dropSeconds; the count waits while the walker cuts within reach', 'picked up; at once where it cannot be reached');

  b.small('things under the water', wade, { point: '24', reading: 'two or three times in the middle of the crossing, set off by the first wade; where and when stay the builder\'s', ruled: false });
  b.beat('alligator', 2, across);
}
