// Area 7a, the side room, which may be left out. Sources: kit/02-SUBJECT.md, The route (area 7a), Points the pictures do not settle (17);
// world/layout.json, area 7a, path; messages.noMessage.
import type { AreaBuilder } from '../table.ts';

export function sideroom(b: AreaBuilder): void {
  // The side doorway is reached from the ledge (kit/02-SUBJECT.md, The route, area 7; SP15), so the side room is
  // entered at any count of catches that hold: from every state of the flooded room in which the walker stands on
  // the ledge with his head up. The room he comes back to is the one he left, with its catches as they were.
  const ledge = b.placesOf('flooded');
  const last = ledge[ledge.length - 1];
  const word = (room: string): string => { const key = room.split('.').slice(1).join('.'); return key[0].toUpperCase() + key.slice(1); };
  const cells: string[] = [];
  const reads: string[] = [];
  const journals = [];
  const sideWays = [];
  for (const room of ledge) {
    // The states keep the short words `cell` and `read` where every catch holds, which is how the outline has it.
    const from = room === last ? '' : `, come from \`${room}\``;
    // The path's first point lies in the pool of the room before, at the side doorway. Made by a preset, the state stands where its words hold:
    // at the path's first stop inside the room's own bounds, up the steps (the lead's ruling of Dec 3, 2026, 9:00 AM MT). The preset makes the
    // cell of the outline, so that row names the stop.
    // The catches and the journal change the state, not where a thing was put down.
    const cell = b.state(room === last ? 'cell' : `cell${word(room)}`, `up the steps, out of the water, in the cell${from}`, {
      at: cells[0], ...(room === last ? { stop: b.stopInside() } : {}),
    });
    const read = b.state(room === last ? 'read' : `read${word(room)}`, `the journal read to its last page${from}`, { at: cell });
    const aside = b.act(room, 'turn aside', cell);
    const journal = b.act(cell, 'read', read, { thing: 'journal' });
    b.act(cell, 'walk back', room);
    const back = b.act(read, 'walk back', room);
    cells.push(cell);
    reads.push(read);
    journals.push(journal);
    if (room === last) sideWays.push(aside, journal, back);
  }
  // The way in climbs out of the pool of the room before: the lower steps, in the place of the cell, lie under its surface.
  b.wet(...cells, ...reads);
  b.optional(...sideWays);

  const pages = b.mechanism(
    'Loose things', journals, 'the journal is picked up and read; its pages turn; it has no pick-up message',
    { point: '17', reading: 'what the handwriting says has no ruling; the table holds only that its last page warns against taking the idol', ruled: false },
  );

  b.sound(pages, 'Journal picked up', 'Journal pages turn');
  // The things of the cell (world/inventory.json, Loose things): acts that change no state.
  b.free('close', { thing: 'journal', holds: reads, mechanism: 'Loose things', kit: '| Reads the journal', asks: 'the journal in a hand, open', what: 'the journal is shut', cues: ['Journal closed'] });
  b.free('pick up', { thing: 'old tools', holds: [...cells, ...reads], mechanism: 'Loose things', kit: '- Things the walker does not need', asks: 'a free hand', what: 'one of the old iron tools of the camp is picked up', cues: ['Old iron tools'] });
  b.free('drop', { thing: 'old tools', holds: [...cells, ...reads], mechanism: 'Loose things', kit: '- Things the walker does not need', asks: 'an old tool in a hand', what: 'an old iron tool is dropped or put down', cues: ['Old iron tools'] });
  b.free('shift', { thing: 'bones', holds: [...cells, ...reads], mechanism: 'Loose things', kit: '- Things the walker does not need', asks: 'a hand, or a thing in it', what: 'the bones are touched and shift', cues: ['Bones shift'] });
}
