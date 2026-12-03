// Area 2, the boardwalk. Sources: kit/02-SUBJECT.md, The route (area 2), The pick-up messages;
// world/layout.json, area 2, path; messages.wayForward; settled SP6, SP7.
import type { AreaBuilder } from '../table.ts';

export function boardwalk(b: AreaBuilder): void {
  const machete = b.tool('machete');
  const lantern = b.tool('lantern');

  const curtain = b.state('curtain', 'before the first vine curtain, uncut');
  const cut = b.state('cut', 'past the cut curtain', { at: curtain });
  const end = b.state('end', 'at the broken end, facing the temple');

  const on = b.act(b.earlier('landing', 'run'), 'walk', curtain);
  b.act(curtain, 'walk back', b.earlier('landing', 'run'));
  const cutVines = b.act(curtain, 'cut', cut, { thing: 'curtain', needs: { withWalker: b.mustCarry(), inHand: [machete] }, wayForward: true });
  const toEnd = b.act(cut, 'walk', end);
  b.outline(on, cutVines, toEnd);

  const fall = b.mechanism('Vines that are cut', [cutVines], 'the curtain is cut through; the pieces fall and float; the way forward is open');

  for (const thing of [machete, lantern]) {
    b.message(thing, 'leftBehind', 'at the shut way forward, the thing never taken', 'the thing is taken');
  }

  const passes = b.beat('alligator', 'is first seen far off', end);

  b.sound(cutVines, 'Machete through air', 'Cuts a hanging vine');
  b.sound(fall, 'Cut vines drop');
  b.sound(passes, 'Alligator glides past', 'Alligator slides under');
}
