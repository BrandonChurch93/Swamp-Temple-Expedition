// Area 8, the heart. Sources: kit/02-SUBJECT.md, The route (area 8), Mechanisms; world/layout.json, area 8, path; hands.items.
import type { AreaBuilder } from '../table.ts';

export function heart(b: AreaBuilder): void {
  const machete = b.tool('machete');

  const chamber = b.state('chamber', 'up the steps, in the chamber under the tree');
  const altar = b.state('altar', 'at the altar, the idol held in the roots', { dropPlace: chamber });
  const freed = b.state('freed', 'the roots cut away, the idol free to take', { at: altar });

  const into = b.act(b.earlier('flooded', 'open'), 'walk', chamber);
  const across = b.act(chamber, 'walk', altar);
  const cut = b.act(altar, 'cut', freed, { thing: 'roots', needs: { inHand: [machete] } });
  b.found(b.tool('idol'), freed);
  b.outline(into, across, cut);

  const letGo = b.mechanism('Idol and the flood', [cut], 'the roots round the idol are cut away: their fibres creak and part, and the idol is free to take');
  b.small('insects', chamber);

  b.sound(cut, 'Machete through air', 'Cuts a hanging root');
  // The cutting of the roots; the lifting is the act that takes the idol (the escape's first row).
  b.sound(letGo, 'Roots let go of the idol');
  // The way in comes through the water at the foot of the steps: the first stop of the unit's path lies under its surface (wet.test.ts).
  b.wet(chamber);
}
