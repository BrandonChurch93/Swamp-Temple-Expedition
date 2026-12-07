// Area 4, the gate. Sources: kit/02-SUBJECT.md, The route (area 4), Mechanisms, Points the pictures do not settle (4, 5);
// world/layout.json, area 4, path; hands.items, hands.bothHandsFree; settled SP3, SP7.
import { WORKING_PICK, type AreaBuilder } from '../table.ts';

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
  const lift = b.act(backShallows, 'take', backShallows, { thing: disc, gives: disc });
  const outAgain = b.act(backShallows, 'climb', backFlight);
  b.act(backFlight, 'walk', backCauseway);
  b.act(backCauseway, 'walk', socket);
  const fit = b.act(socket, 'fit', fitted, { thing: disc, needs: { inHand: [disc] }, uses: disc });
  const turn = b.act(fitted, 'turn', open, { thing: disc, needs: { riding: [machete, lantern] }, open: { point: '4', reading: 'the door rolls to the walker\'s right going in', ruled: true } });
  b.outline(
    on,
    { verb: 'set down', thing: disc }, { verb: 'hold', thing: machete }, cut, { verb: 'stow', thing: machete }, { verb: 'pick up', thing: disc },
    fit, turn,
  );

  const fall = b.mechanism('Vines that are cut', [cut], 'the vines are hacked off the door; the socket is bare');
  const seats = b.mechanism('Stone disc, socket and round door', [fit], 'the disc is set into the socket and seats there');
  // The turn has a length, in the order of the cues: it grinds while the hands turn, locks when turned home, and then the door opens by itself.
  const opens = b.mechanism(
    'Stone disc, socket and round door', [turn],
    'with both hands: the disc grinds for as long as the hands turn it; turned home, it locks; then the door opens by itself: the counterweights shift, the door breaks its seal, rolls aside and stops, and it stays open until the idol is taken. If the hands let go before the disc locks, it stays where it was turned to, and the turning is taken up again',
    {
      point: 'the lead\'s reading of Dec 2, 2026, 10:20 PM MT on the turn of the disc, from the order of the cues in the sound list; a reading, and no ruling of the kit', ruled: false,
      reading: 'the turn has a length: the disc is turned until it locks, and a disc let go before that stays where it was turned to. The table has one act for the whole turn; how far the disc is turned is a number for the config in Phase 2',
      where: ['- A thing that is cut, opened, lit or taken stays so'],
    },
  );

  b.sound(cut, 'Machete through air', 'Chops thick vine');
  b.sound(fall, 'Cut vines drop');
  // A walker who never lifted the disc lifts it here for the first time, out of the same shallows.
  b.sound(lift, 'Stone disc lifted out of the shallows');
  b.sound(outAgain, 'Climbing out');
  b.sound(seats, 'Disc set into the socket');
  // The hands let go before the disc locks (the sound list, and addendum 006, rule 11): it comes to rest where it was turned to, and the state stays.
  b.free('let go', {
    thing: disc, holds: [fitted], mechanism: 'Stone disc, socket and round door', kit: '| Finds, carries, fits and turns the stone disc',
    asks: 'the disc in the socket, turned some way by both hands and not yet locked',
    what: `the hands let go of the disc before it locks: the grinding ends, and the disc comes to rest where it was turned to. A disc let go in the socket before it was turned at all gives no cue (${WORKING_PICK})`,
    cues: ['Disc comes to rest'],
  });
  b.sound(opens, 'Disc turning', 'Disc locks', 'Counterweights shift', 'Round door breaks its seal', 'Round door rolling', 'Round door stops');
  // The flight walked back over stands where the causeway's does, its lower steps under the surface.
  b.wet(backShallows, backFlight);
}
