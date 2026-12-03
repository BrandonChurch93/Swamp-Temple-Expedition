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
    room: 'causeway', open: { point: '12', reading: 'the boat waits at the foot of the causeway flight', ruled: true },
  });
  const boat = b.state('boat', 'in the boat as it is carried off', { noReach: true, room: 'crossing' });
  const away = b.state('away', 'the last look back done: the crown of the tree above the water, the idol in the hand', { room: 'crossing' });

  const take = b.act(b.earlier('heart', 'freed'), 'take', altar, { thing: idol, gives: idol });
  const run = [
    b.act(altar, 'run', heart), b.act(heart, 'run', farDoor),
    b.act(farDoor, 'run', flooded), b.act(flooded, 'run', stairTop),
    b.act(stairTop, 'run', roots), b.act(roots, 'run', hallDoor),
    b.act(hallDoor, 'run', logrun),
  ];
  const squeeze = b.act(logrun, 'squeeze through', forecourt, { thing: 'gap' });
  const out = b.act(forecourt, 'run', flight);
  const board = b.act(flight, 'board', boat, { thing: 'boat' });
  const look = b.act(boat, 'look back', away, { needs: { inHand: [idol] } });
  for (const [point, behind] of [[farDoor, behindFarDoor], [stairTop, behindStairTop], [hallDoor, behindHallDoor]]) {
    b.act(point, 'turn back', behind);
    b.act(behind, 'run', point);
  }
  b.outline({ verb: 'stow', thing: b.tool('machete') }, take, ...run, squeeze, out, board, look);

  // A walker who turns back through a doorway and is caught behind it stands at the point of the room he turned back from.
  const caught = [
    ...b.setBack([heart], altar),
    ...b.setBack([flooded, behindFarDoor], farDoor),
    ...b.setBack([roots, behindStairTop], stairTop),
    ...b.setBack([logrun, behindHallDoor], hallDoor),
  ];

  b.mechanism('Idol and the flood', [take], 'the idol is lifted out; the tree groans, roots tear at the walls, water bursts in and starts to rise');
  b.mechanism('Collapse, sinking and the wave', [take], 'room by room as the walker runs: the flooded room climbs, the hall comes down, the temple sinks behind him to the crown of the tree, one wave rolls out. Nothing that falls lands on the walker');
  b.mechanism(
    'Collapse, sinking and the wave', [run[4]], 'a torrent through a wall of the hall may hit the walker; no state of the walk changes',
    {
      point: 'the manager\'s call on the torrent of the escape, Dec 2, 2026, 9:31 PM MT, as the lead passed it on', ruled: true,
      reading: 'The torrent may hit the walker. It is no set-back, and the world moves neither the walker\'s body nor the view for it.',
      where: ['- Nothing that falls in the escape lands on the walker', '- The walker is moved only by their own walking and by the set-back'],
    },
  );
  b.mechanism('Stone disc, socket and round door', [run[6], squeeze], 'the door follows the walker: it rolls as he comes down the log run, is at its last gap as he reaches it, and shuts behind him; it never opens again and never shuts him in');
  b.mechanism('Flash and set-back', caught, 'the picture flashes; the walker stands at the point of the room furthest toward the way out that he has come into, the idol in the hand; that room\'s water starts again; what he did stays done');

  b.message(idol, 'dropped', 'let go outside the round door and down for messages.dropSeconds, above the thing; once more, at reading distance, beyond messages.dropFarM', 'picked up. Under the water of the escape it shows no words and is back in the hand after messages.returnSeconds');

  b.beat('alligator', 'in the escape two alligators', boat, { point: '18', reading: 'two alligators scatter: the big one and one more; the dark shapes in the wave are logs and wreckage', ruled: true });
  b.small('fireflies', boat);
  // The bats, after the burst: one now and then in the hall of roots and in the log run as the walker runs through them.
  const bats = {
    point: '23', ruled: false,
    reading: 'ruled, on the line named here: after the burst one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder\'s',
    where: ['- The bats live in the vault of the hall of roots'],
  };
  for (const state of [roots, logrun]) b.small('bats', state, bats, 'one bat now and then crosses high up');
}
