// Area 4, the gate. Sources: kit/02-SUBJECT.md, The route (area 4), Mechanisms, Points the pictures do not settle (4, 5);
// world/layout.json, area 4, path; hands.items, hands.bothHandsFree; settled SP3, SP7.
import type { AreaBuilder } from '../table.ts';

export function gate(b: AreaBuilder): void {
  const machete = b.tool('machete');
  const lantern = b.tool('lantern');
  const disc = b.tool('disc');

  const vines = b.state('vines', 'on the forecourt, the door under its vines');
  const socket = b.state('socket', 'at the door, its vines off, the socket bare', { at: vines });
  const fitted = b.state('fitted', 'the disc in the socket, not yet turned', { at: vines });
  // The way back for the disc: the same places as on the way in, with what was cut still cut.
  const backCauseway = b.state('backCauseway', 'walked back for the disc: on the causeway, at the cut vines', { room: 'causeway', at: b.earlier('causeway', 'vines') });
  const backFlight = b.state('backFlight', 'walked back for the disc: on the flight', { room: 'causeway', at: b.earlier('causeway', 'flight') });
  const backShallows = b.state('backShallows', 'walked back for the disc: in the shallows by the causeway steps', { room: 'crossing', at: b.earlier('crossing', 'shallows') });
  const open = b.state('open', 'the round door rolled aside', { at: vines, open: { point: '5', reading: 'the round door is at the gate, and the temple inside is one straight line', ruled: true } });

  const on = b.act(b.earlier('causeway', 'open'), 'walk', vines);
  const cut = b.act(vines, 'cut', socket, { thing: 'vines', needs: { inHand: [machete] }, holdsWords: [disc] });
  // A walker without the disc walks back to where it lies; nothing he did is undone.
  b.act(socket, 'walk back', backCauseway);
  b.act(backCauseway, 'walk back', backFlight);
  b.act(backFlight, 'walk back', backShallows);
  b.act(backShallows, 'take', backShallows, { thing: disc, gives: disc });
  b.act(backShallows, 'climb', backFlight);
  b.act(backFlight, 'walk', backCauseway);
  b.act(backCauseway, 'walk', socket);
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
