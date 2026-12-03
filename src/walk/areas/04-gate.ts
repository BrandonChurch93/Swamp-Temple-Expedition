// Area 4, the gate. Sources: kit/02-SUBJECT.md, The route (area 4), Mechanisms, Points the pictures do not settle (4, 5);
// world/layout.json, area 4, path; hands.items, hands.bothHandsFree; settled SP3, SP7.
import type { AreaBuilder } from '../table.ts';

export function gate(b: AreaBuilder): void {
  const machete = b.tool('machete');
  const lantern = b.tool('lantern');
  const disc = b.tool('disc');

  const vines = b.state('vines', 'on the forecourt, the door under its vines');
  const socket = b.state('socket', 'at the door, its vines off, the socket bare');
  const fitted = b.state('fitted', 'the disc in the socket, not yet turned');
  const open = b.state('open', 'the round door rolled aside', { open: { point: '5', reading: 'the round door is at the gate, and the temple inside is one straight line', ruled: true } });

  const on = b.act(b.earlier('causeway', 'open'), 'walk', vines);
  const cut = b.act(vines, 'cut', socket, { thing: 'vines', needs: { inHand: [machete] }, holdsWords: [disc] });
  // A walker who came without the disc goes back to the shallows for it; nothing he did is undone.
  b.act(socket, 'fetch', socket, { thing: disc, gives: disc });
  const fit = b.act(socket, 'fit', fitted, { thing: disc, needs: { inHand: [disc] }, uses: disc });
  const turn = b.act(fitted, 'turn', open, { thing: disc, needs: { riding: [machete, lantern] } });
  b.outline(
    on,
    { verb: 'set down', thing: disc }, { verb: 'hold', thing: machete }, cut, { verb: 'stow', thing: machete }, { verb: 'pick up', thing: disc },
    fit, turn,
  );

  b.mechanism('Vines that are cut', [cut], 'the vines are hacked off the door; the socket is bare');
  b.mechanism(
    'Stone disc, socket and round door', [fit, turn], 'fit: the disc sits in the socket. turn, with both hands: the door rolls aside and stays open until the idol is taken',
    { point: '4', reading: 'the door rolls to the walker\'s right going in', ruled: true },
  );
}
