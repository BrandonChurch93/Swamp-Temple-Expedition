// Area 7a, the side room, which may be left out. Sources: kit/02-SUBJECT.md, The route (area 7a), Points the pictures do not settle (17);
// world/layout.json, area 7a, path; messages.noMessage.
import type { AreaBuilder } from '../table.ts';

export function sideroom(b: AreaBuilder): void {
  const cell = b.state('cell', 'up the steps, out of the water, in the cell');
  const read = b.state('read', 'the journal read to its last page');

  const room = b.earlier('flooded', 'open');
  const aside = b.act(room, 'turn aside', cell, {
    open: {
      point: 'the side room\'s doorway is on the ledge: a mark of the table\'s for Phase 2', ruled: false,
      reading: 'the side room is entered from the ledge at any count of rings pulled; the table has its rows from the last ring state only, and the rows from the others come in Phase 2',
      where: ['- Area 7: The stair comes down into waist-deep water'],
    },
  });
  const journal = b.act(cell, 'read', read, { thing: 'journal' });
  b.act(cell, 'walk back', room);
  const back = b.act(read, 'walk back', room);
  b.optional(aside, journal, back);

  const pages = b.mechanism(
    'Loose things', [journal], 'the journal is picked up and read; its pages turn; it has no pick-up message',
    { point: '17', reading: 'what the handwriting says has no ruling; the table holds only that its last page warns against taking the idol', ruled: false },
  );

  b.sound(pages, 'Journal picked up', 'Journal pages turn');
  // The things of the cell (world/inventory.json, Loose things): acts that change no state.
  b.free('close', { thing: 'journal', holds: [read], mechanism: 'Loose things', kit: '| Reads the journal', asks: 'the journal in a hand, open', what: 'the journal is shut', cues: ['Journal closed'] });
  b.free('pick up', { thing: 'old tools', holds: [cell, read], mechanism: 'Loose things', kit: '- Things the walker does not need', asks: 'a free hand', what: 'one of the old iron tools of the camp is picked up', cues: ['Old iron tools'] });
  b.free('drop', { thing: 'old tools', holds: [cell, read], mechanism: 'Loose things', kit: '- Things the walker does not need', asks: 'an old tool in a hand', what: 'an old iron tool is dropped or put down', cues: ['Old iron tools'] });
  b.free('shift', { thing: 'bones', holds: [cell, read], mechanism: 'Loose things', kit: '- Things the walker does not need', asks: 'a hand, or a thing in it', what: 'the bones are touched and shift', cues: ['Bones shift'] });
}
