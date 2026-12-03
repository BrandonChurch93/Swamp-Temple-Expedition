// Area 8, the heart. Sources: kit/02-SUBJECT.md, The route (area 8), Mechanisms; world/layout.json, area 8, path; hands.items.
import type { AreaBuilder } from '../table.ts';

export function heart(b: AreaBuilder): void {
  const machete = b.tool('machete');

  const chamber = b.state('chamber', 'up the steps, in the chamber under the tree');
  const altar = b.state('altar', 'at the altar, the idol held in the roots');
  const freed = b.state('freed', 'the roots cut away, the idol free to take', { at: altar });

  const into = b.act(b.earlier('flooded', 'open'), 'walk', chamber);
  const across = b.act(chamber, 'walk', altar);
  const cut = b.act(altar, 'cut', freed, { thing: 'roots', needs: { inHand: [machete] } });
  b.found(b.tool('idol'), freed);
  b.outline(into, across, cut);

  b.mechanism('Idol and the flood', [cut], 'the roots round the idol are cut away');
  b.small('insects', chamber);
}
