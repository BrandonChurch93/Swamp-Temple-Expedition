// Area 2a, the crossing. Sources: kit/02-SUBJECT.md, The route (area 2a), How danger works, Creatures;
// world/layout.json, area 2a, path and obstacles; danger.causes; settled SP2, SP5.
import type { AreaBuilder } from '../table.ts';

export function crossing(b: AreaBuilder): void {
  const disc = b.tool('disc');

  const climb = b.state('climb', 'going down off the broken end');
  // Three stops on one reachable bed (kit/02-SUBJECT.md, The pick-up messages).
  const water = b.state('water', 'wading the middle, waist-deep', { dropPlace: climb });
  const shallows = b.state('shallows', 'in the shallows by the causeway steps', { dropPlace: climb });

  const end = b.earlier('boardwalk', 'end');
  const down = b.act(end, 'climb down', climb);
  const wade = b.act(climb, 'wade', water);
  const across = b.act(water, 'wade', shallows);
  const takeDisc = b.act(shallows, 'take', shallows, { thing: disc, gives: disc });
  b.found(disc, shallows);
  b.outline(down, wade, across, { verb: 'stow', thing: b.tool('machete') }, { verb: 'stow', thing: b.tool('lantern') }, takeDisc);

  // The fall gets him in every state in which he can stand on the broken end: also once he has waded and come
  // back up (kit/02-SUBJECT.md, line 266, has that fall with no bound; addendum 013, rule 2; the lead's ruling of
  // Dec 3, 2026, 8:44 PM MT). A drop of more than a step is there only onto the floor a fall ends on.
  const fall = b.setBack([climb, water, shallows], end, {
    point: 'a reading of the lead\'s on the stone disc at a set-back, Dec 2, 2026; read by the manager, Dec 2, 2026, 10:03 PM MT', ruled: true,
    reading: `the line names the tools and the idol, and the disc is neither. At a set-back a disc in the hands stays in the hands; a disc that is down stays where it was set down; a disc out of reach comes back by the rule of messages.returnSeconds, as always, to the place messages.neededLaterNote gives: "${b.comesBack(disc)}" The step moves nothing`,
    where: ['- The tools come back with the walker'],
  });
  b.mechanism('Flash and set-back', fall, 'the picture flashes; the walker stands at the broken end again', {
    point: 'the crossing\'s set-back, which world/inventory.json does not list for this area', ruled: true,
    reading: `the row stays: the line named here and danger.causes hold (the manager's ruling of Dec 2, 2026, 9:51 PM MT, as the lead passed it on), and the cue of this set-back in the sound list speaks for it: ${b.setBackCueWords()}`,
    where: ['| Flash and set-back |'],
  });
  b.mechanism('Stone disc, socket and round door', [takeDisc], 'the disc is lifted out of the shallows, in two hands');

  b.message(disc, 'dropped', 'set down and down for messages.dropSeconds, above the thing; the count waits while the walker cuts within reach; once more, at reading distance, beyond messages.dropFarM', 'picked up; at once where it cannot be reached');

  const brush = b.small('things under the water', wade, {
    point: '24', ruled: false,
    reading: 'ruled, on the line named here: two or three times as the walker wades; the table sets it off by the first wade. Open is only where and when, which stay the builder\'s',
    where: ['| Things that brush past under the water'],
  });
  // The sound list has two cues of the alligator for the crossing, and the table one beat of it there: both stand on that beat, as a reading.
  const eyes = b.beat('alligator', 'its eyes shine once more in the crossing', across, {
    point: 'a reading of the table\'s on the alligator\'s two cues of the crossing, which the lead ruled on Dec 2, 2026, 10:48 PM MT to stand and to be marked', ruled: false,
    reading: `the sound list has two cues of the alligator for the crossing, ${b.cueWords('Alligator breathes out')} and ${b.cueWords('Alligator bellow')}, and the table has one beat of the alligator there, its eyes shining once more as the walker wades. Both cues stand on that one beat; which comes when in the wade stays the builder's`,
    where: ['| Big alligator |'],
  });

  b.sound(down, 'Climbing down into the water');
  // The wade has no cue of its own: its steps are the walk's, picked by the water's depth at his feet (../steps.ts; the lead's ruling of Dec 4, 2026, 6:11 AM MT).
  // The first lifting of the disc, and only that: a disc picked up again sets this cue off nowhere.
  b.sound(takeDisc, 'Stone disc lifted out of the shallows');
  b.sound(brush, 'Something brushes past your legs');
  b.sound(eyes, 'Alligator breathes out', 'Alligator bellow');
  // He stands in the water from the foot of the climb down: the first stop of the unit's path lies under its surface (wet.test.ts).
  b.wet(climb, water, shallows);
}
