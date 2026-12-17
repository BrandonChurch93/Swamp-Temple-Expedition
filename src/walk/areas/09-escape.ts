// Area 9, the escape. Sources: kit/02-SUBJECT.md, The route (area 9), How danger works, Points the pictures do not settle (6, 12, 18);
// world/layout.json, area 9, path, obstacles and changes; danger.causes; messages.neededLater; creatures; settled SP12, SP13, SP16.
import type { AreaBuilder } from '../table.ts';

export function escape(b: AreaBuilder): void {
  const idol = b.tool('idol');
  const inside = (room: string) => ({ noReach: true, room });

  // Each room is one obstacle: its point, the way through it, and (after the first) the room behind its point.
  const altar = b.state('altar', 'at the altar, the idol in the hand, the water bursting in', inside('heart'));
  const heart = b.state('heart', 'on the way out of the heart, the water rising', inside('heart'));
  const farDoor = b.state('farDoor', 'at the far door of the flooded room', inside('flooded'));
  const behindFarDoor = b.state('behindFarDoor', 'turned back through the far door', inside('heart'));
  const flooded = b.state('flooded', 'along the ledge, chest-deep and climbing', inside('flooded'));
  const stairTop = b.state('stairTop', 'at the top of the flooded room stair', inside('roots'));
  const behindStairTop = b.state('behindStairTop', 'turned back down the stair', inside('flooded'));
  const roots = b.state('roots', 'down the hall of roots as it comes down, knee-deep', inside('roots'));
  const hallDoor = b.state('hallDoor', 'at the log run\'s door from the hall', inside('logrun'));
  const behindHallDoor = b.state('behindHallDoor', 'turned back into the hall', inside('roots'));
  const logrun = b.state('logrun', 'down the log run, the logs dead or fallen, the round door rolling to its last gap', {
    ...inside('logrun'), open: { point: '6', reading: 'the escape passes through the log run; the logs are not a trap', ruled: true },
  });
  const forecourt = b.state('forecourt', 'through the gap, the door shut behind, on the forecourt', { room: 'gate' });
  const flight = b.state('flight', 'down the causeway, which holds, at the boat', {
    room: 'causeway', dropPlace: forecourt, open: { point: '12', reading: 'the boat waits at the foot of the causeway flight', ruled: true },
  });
  const boat = b.state('boat', 'in the boat as it is carried off', { noReach: true, room: 'crossing' });
  // Looking back does not put the crossing bed within reach of the boat.
  const away = b.state('away', 'the last look back done: the crown of the tree above the water, the idol in the hand', { noReach: true, room: 'crossing' });

  const take = b.act(b.earlier('heart', 'freed'), 'take', altar, { thing: idol, gives: idol });
  const run = [
    b.act(altar, 'run', heart), b.act(heart, 'run', farDoor, { line: 'out' }),
    b.act(farDoor, 'run', flooded), b.act(flooded, 'run', stairTop, { line: 'out' }),
    b.act(stairTop, 'run', roots), b.act(roots, 'run', hallDoor, { line: 'out' }),
    b.act(hallDoor, 'run', logrun),
  ];
  const squeeze = b.act(logrun, 'squeeze through', forecourt, { thing: 'gap' });
  const out = b.act(forecourt, 'run', flight);
  const board = b.act(flight, 'board', boat, { thing: 'boat' });
  const look = b.act(boat, 'look back', away, { needs: { inHand: [idol] } });
  // Turning back is the passing of the room's point the other way, from the point itself or from further on in the room.
  for (const [point, behind, room] of [[farDoor, behindFarDoor, flooded], [stairTop, behindStairTop, roots], [hallDoor, behindHallDoor, logrun]]) {
    b.act(point, 'turn back', behind, { line: 'back' });
    b.act(room, 'turn back', behind, { line: 'back' });
    b.act(behind, 'run', point, { line: 'out' });
  }
  b.outline({ verb: 'stow', thing: b.tool('machete') }, take, ...run, squeeze, out, board, look);

  // A walker who turns back through a doorway and is caught behind it stands at the point of the room he turned back from.
  const caught = [
    ...b.setBack([heart], altar),
    ...b.setBack([flooded, behindFarDoor], farDoor),
    ...b.setBack([roots, behindStairTop], stairTop),
    ...b.setBack([logrun, behindHallDoor], hallDoor),
  ];

  const flood = b.mechanism('Idol and the flood', [take], 'the idol is lifted out; one deep shock goes through the stone; the tree groans, roots tear at the walls, water bursts in through the seams and starts to rise');
  // The collapse, in the order the kit gives it: each row at the state where it happens, set off by the act that brings the walker there.
  const where = ['| Collapse, sinking and the wave |'];
  const nearest = (reading: string) => ({ point: 'a reading of the table\'s on where a part of the collapse falls', ruled: false, reading: `the line named here gives the order and names no state for this part; the table takes the nearest: ${reading}`, where });
  const falls = b.mechanism(
    'Collapse, sinking and the wave', run, 'room by room as the walker runs: blocks fall and break on the floor or drop into the water, small debris patters down, roots whip and snap overhead, the building shudders. Nothing that falls lands on the walker. The world gives the cue of what a block meets, at the place of contact',
    nearest('what falls goes with every run inside the temple, from the altar to the round door'),
  );
  b.mechanism('Collapse, sinking and the wave', [run[2]], 'the flooded room climbs to chest-deep');
  // The blocks of the hall: world/layout.json has how far they fall, the unit's own number how long the fall takes.
  const roof = b.mechanism('Collapse, sinking and the wave', [run[4]], 'the hall of roots comes down: its roof breaks open, and its blocks fall', undefined, b.unitSeconds('blockFallSeconds'));
  const torrent = b.mechanism(
    'Collapse, sinking and the wave', [run[4]], 'a torrent through a wall of the hall may hit the walker; no state of the walk changes',
    {
      point: 'the manager\'s call on the torrent of the escape, Dec 2, 2026, 9:31 PM MT, as the lead passed it on', ruled: true,
      reading: 'The torrent may hit the walker. It is no set-back, and the world moves neither the walker\'s body nor the view for it.',
      where: ['- Nothing that falls in the escape lands on the walker', '- The walker is moved only by their own walking and by the set-back'],
    },
  );
  const rolls = b.mechanism('Stone disc, socket and round door', [run[6]], 'the door follows the walker: it rolls as he comes down the log run, and is at its last gap as he reaches it; it never shuts him in');
  const shuts = b.mechanism('Stone disc, socket and round door', [squeeze], 'the door slams shut behind the walker, and never opens again');
  const sinks = b.mechanism('Collapse, sinking and the wave', [squeeze], 'outside, the temple sinks behind the walker until only the crown of the tree shows');
  const bubbles = b.mechanism(
    'Collapse, sinking and the wave', [out], 'giant air bubbles break the surface where the temple went down',
    nearest('the bubbles follow the sinking as the walker runs down the causeway to the boat'),
  );
  // The wave, in the order of addendum 009, rule 8: all three come after the one act of boarding, each at its own
  // moment of the boat's way, so the escape's system gives their cues and the walk gives none at the act (`later`).
  const born = b.mechanism('Collapse, sinking and the wave', [board], 'the water turns and carries the boat off from the flight, and one wave is born at the round door and rolls out after it, over the causeway and through the trees');
  const reaches = b.mechanism('Collapse, sinking and the wave', [board], 'the wave\'s front reaches the temple-side end of the boat: the hull lifts and knocks');
  const settles = b.mechanism('Collapse, sinking and the wave', [board], 'the wave has passed the boat: the last bubbles rise as the water settles');
  b.later(born, reaches, settles);
  // What falls: none of its cues sounds at the tick a run begins. The escape's system gives each at the tick and the place of
  // its own event, as it gives the wave's three (the lead's ruling of Dec 4, 2026, 5:00 AM MT, on addendum 009, rule 8).
  // The mark is its own, not the wave's: a cue of the wave is a moment the route waits for, and a block that falls is not.
  b.atEvents(falls);
  b.mechanism('Flash and set-back', caught, 'the picture flashes; the walker stands at the point of the room furthest toward the way out that he has come into, the idol in the hand; that room\'s water starts again; what he did stays done');

  b.message(idol, 'dropped', 'let go outside the round door and down for messages.dropSeconds, above the thing; once more, at reading distance, beyond messages.dropFarM', 'picked up. Under the water of the escape it shows no words and is back in the hand after messages.returnSeconds');

  const scatter = b.beat('alligator', 'in the escape two alligators', boat, { point: '18', reading: 'two alligators scatter: the big one and one more; the dark shapes in the wave are logs and wreckage', ruled: true });
  // What the build does (the lead's ruling of Dec 4, 2026, 3:55 AM MT; addendum 009, rule 9): the two lie at their
  // rests when he boards, and C05 falls when the wave has come in sight from the boat, at the start of the walk's
  // timetable (../scatter.ts). Its metre and the two speeds are read here from the config and the layout.
  const told = b.scatterTold();
  scatter.then = `both lie at their rests until the wave is in sight from the boat (kit/addenda/009-the-layouts-seventh-pass.md, rule 9). They make off, and the cue falls, when it has come in sight: when the boat has gone ${told.startBoatM} m along its line (walk.build.scatter.startBoatM; src/walk/scatter.ts refuses a start that lies before the first metre at which the wave is in sight). The two keep their timetable in the boat's metres, so a tuned boat speed moves their speeds with it: at units.${told.unit}.build.boatSpeedMps, ${told.boatSpeedMps} m/s, the second animal makes off at ${told.speedsMps[0].toFixed(2)} m/s and the big one at ${told.speedsMps[1].toFixed(2)} m/s`;
  b.small('fireflies', boat);
  // The bats, after the burst: one now and then in the hall of roots and in the log run as the walker runs through them.
  const bats = {
    point: '23', ruled: false,
    reading: 'ruled, on the line named here: after the burst one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder\'s',
    where: ['- The bats live in the vault of the hall of roots'],
  };
  for (const state of [roots, logrun]) b.sound(b.small('bats', state, bats, 'one bat now and then crosses high up'), 'One bat passes');

  // The cues, by their names in the sound list.
  b.sound(take, 'Idol lifted free');
  b.sound(flood, 'The chamber answers', 'The tree groans', 'Roots tear at the walls', 'Water bursts through a seam');
  b.sound(falls, 'Block falls and breaks on the floor', 'Block falls into water', 'Small debris patters down', 'Roots whip and snap overhead', 'Shudder');
  b.sound(roof, 'Roof breaks open');
  b.sound(torrent, 'A wall gives way to water');
  b.sound(rolls, 'Round door rolling');
  b.sound(shuts, 'Round door slams shut');
  b.sound(sinks, 'The temple sinks');
  b.sound(bubbles, 'Giant air bubbles break the surface');
  b.sound(born, 'The wave');
  b.sound(board, 'Stepping into the boat', 'Boat deck');
  b.sound(reaches, 'Wave reaches the boat');
  b.sound(scatter, 'Alligators thrash away');
  b.sound(settles, 'Last bubbles');
  // The beds that the flood starts. The sound list gives them to the escape and names no event that ends them: where each ends is a reading.
  const ends = (reading: string) => ({ point: 'a reading of the table\'s on where a bed of the escape starts and ends, which the lead ruled on Dec 2, 2026, 10:48 PM MT to be marked', ruled: false, reading, where });
  const indoors = ends('the sound list gives these beds to the escape and names no event that ends them. Their words are of water rushing through stone corridors, of water round the legs and of grit from the ceiling, all of them inside: the table ends them where the round door slams shut behind the walker');
  for (const name of ['Flood roar', 'Rising water', 'Falling grit']) b.bed(name, take, [squeeze], indoors);
  b.bed('Collapse rumble', take, [look], ends('the sound list names no event that ends this bed. The temple still sinks once the walker is outside, so the table lets the rumble run on, and ends it at the last look back, where the bed of the end starts'));
  b.bed('After', look, [], ends(`the sound list has ${b.cueWords('After')}. The table starts it at the act of the last look back, and it runs to the end of the walk`));
  // The water rises in every room of the escape: every state in which it can get the walker, the obstacle's and its point's (wet.test.ts).
  b.wet(...new Set(caught.flatMap((r) => [r.to, r.from])));
}
