// Area 7a, the side room, which may be left out. Sources: kit/02-SUBJECT.md, The route (area 7a), Points the pictures do not settle (17);
// world/layout.json, area 7a, path; messages.noMessage.
import type { AreaBuilder } from '../table.ts';

export function sideroom(b: AreaBuilder): void {
  const cell = b.state('cell', 'up the steps, out of the water, in the cell');
  const read = b.state('read', 'the journal read to its last page');

  const room = b.earlier('flooded', 'open');
  const aside = b.act(room, 'turn aside', cell);
  const journal = b.act(cell, 'read', read, { thing: 'journal' });
  b.act(cell, 'walk back', room);
  const back = b.act(read, 'walk back', room);
  b.optional(aside, journal, back);

  b.mechanism(
    'Loose things', [journal], 'the journal is picked up and read; its pages turn; it has no pick-up message',
    { point: '17', reading: 'what the handwriting says has no ruling; the table holds only that its last page warns against taking the idol', ruled: false },
  );
}
