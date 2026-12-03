// Area 3, the causeway. Sources: kit/02-SUBJECT.md, The route (area 3), What the walker can do;
// world/layout.json, area 3, path; hands.bothHandsFree; settled SP7.
import type { AreaBuilder } from '../table.ts';

export function causeway(b: AreaBuilder): void {
  const machete = b.tool('machete');
  const disc = b.tool('disc');

  const flight = b.state('flight', 'out of the water, on the flight');
  const vines = b.state('vines', 'before the thick vines that close the way');
  const open = b.state('open', 'past the cut vines, between the heads', { at: vines });

  const out = b.act(b.earlier('crossing', 'shallows'), 'climb', flight);
  const up = b.act(flight, 'walk', vines);
  const cut = b.act(vines, 'cut', open, { thing: 'vines', needs: { inHand: [machete] }, holdsWords: [disc] });
  // The disc is carried in two hands: it is set down within reach while the machete works, and picked up again.
  b.outline(
    out, up,
    { verb: 'set down', thing: disc }, { verb: 'hold', thing: machete }, cut, { verb: 'stow', thing: machete }, { verb: 'pick up', thing: disc },
  );

  const fall = b.mechanism('Vines that are cut', [cut], 'the thick vines are cut through; the causeway is open');
  // The walker coming near sets it off, not the cut.
  const snake = b.small('snake', up);
  b.mechanism('Small reactions', [up], 'the snake moves off');

  b.sound(out, 'Climbing out');
  b.sound(cut, 'Machete through air', 'Chops thick vine');
  b.sound(fall, 'Cut vines drop');
  b.sound(snake, 'Snake slides over stone', 'Snake slips into the water');
  // The lower steps of the flight lie under the surface: the leg of the route that leads in passes through water in this state's place.
  b.wet(flight);
}
