# The walk on paper

This file is made from the data under `src/walk/` by `node src/walk/write-copy.mjs`. It is not written by hand: a test fails when it is stale.

The table has 11 areas, 63 states, 96 acts, 28 mechanisms, 9 set-backs, 8 messages, 29 creature beats. The walk starts in `landing.boat` and ends in `escape.away`.

How to read it. A state is where the walker stands and what is done so far. An act is what the walker does there; it leads to the next state. The step of the table takes a state and an act and gives the next state and what happened. An act is written as the words of its input with its id beside it, `verb thing` (`state:verb:thing`).

What `caught` is. It is no act of the walker's: it is the row by which a set-back gets him, in the states its set-back names. In the world the picture flashes once, for 0.5 s, and the walker stands at the set-back's point, in the state the row leads to (cue U05). There is no health bar and no end of the walk. A thing with a place to ride that was down or out of reach rides again; the idol is in the hand; a fight starts again with the creature whole. A set-back with more rows than one is one obstacle, for states that differ only in what is already done.

## The things the walker carries

- The machete (`machete`). Found in `landing.dock`. It rides at the sheath on the hip; held, it fills one hand. The way forward is shut without it. Where it cannot be reached, it comes back after 8 s to: the sheath on the hip.
- The lantern (`lantern`). Found in `landing.dock`. It rides at the hook on the belt, where it keeps lighting; held, it fills one hand. The way forward is shut without it. Where it cannot be reached, it comes back after 8 s to: the hook on the belt.
- The stone disc (`disc`). Found in `crossing.shallows`. It has no place to ride; held, it fills both hands, so both must be free before it is taken or picked up: the things that ride are stowed first. Where it cannot be reached, it comes back after 8 s to: on the ground in front of the walker, within reach.
- The jade idol (`idol`). Found in `heart.freed`. It has no place to ride; held, it fills one hand. Where it cannot be reached, it comes back after 8 s to: the walker's hand: the hand that held it, or the other if that one is full.

The way forward: The first vine curtain cannot be cut through until the walker has the machete and the lantern.

The hand inputs, which hold in every state: `stow`, `hold`, `set down`, `pick up`, `lose` and `wait`. `stow` puts a thing where it rides, `hold` takes it in the hand, `set down` lays it within reach, `pick up` takes it up again, `lose` lets it go where it cannot be reached, and `wait` lets seconds pass.

The hands. The walker has 2 hands. `hold`, `pick up` and an act that takes a thing are refused while the hands it needs are full. A thing that comes back to a hand by itself (the idol) takes the hand that held it, or the other if that one is full; if both are full, what the first hand holds goes to the place where it rides, or is let fall where it has no such place, and the thing takes that hand.

Where a thing lies. A thing set down lies in the state it was set down in, and `pick up` is good only in that place; states that are the same place say so. A walker who has gone on walks back to it by the rows named `walk back`. Under the water of the escape, and in the boat as it is carried off, a thing let go cannot be reached. A reading of the table's own, which the kit's list of such places does not name: a thing that lies where no row of the walker's leads back is out of reach too, so it shows no words and comes back, and nobody is stuck.

The times: the dropped words show after 3 s, and once more beyond 4 m; a thing that cannot be reached is back after 8 s, with no words; words are read at 1.5 m. A set-back is one flash of 0.5 s (cue U05 on the return). The spider falls after 3 or 4 hits; the seed draws which.

## Area 1 · The landing (`landing`)

States:

- `landing.boat`: in the boat as it drifts in.
- `landing.dock`: on the platform, at the mooring post and the hook.
- `landing.run`: on the first run of the boardwalk.

What the walker does to move on:

- In `landing.boat`:
  - `step off` (`landing.boat:step off`): leads to `landing.dock`.
- In `landing.dock`:
  - `take machete` (`landing.dock:take:machete`): the walker stays in `landing.dock`. It puts the machete in the hand.
  - `take lantern` (`landing.dock:take:lantern`): the walker stays in `landing.dock`. It puts the lantern in the hand.
  - `walk` (`landing.dock:walk`): leads to `landing.run`.
- In `landing.run`:
  - `walk back` (`landing.run:walk back`): leads to `landing.dock`.
  - `walk` (`landing.run:walk`): leads to `boardwalk.curtain`.

The outline here: `step off` (`landing.boat:step off`); `take machete` (`landing.dock:take:machete`); `take lantern` (`landing.dock:take:lantern`); `walk` (`landing.dock:walk`).

Mechanisms:

- Machete in the mooring post. Set off by `take machete` (`landing.dock:take:machete`). It changes: out of the post, in the hand.
- Lantern hooks. Set off by `take lantern` (`landing.dock:take:lantern`), the hand input `stow` and the hand input `hold`. It changes: take: off the post hook, in the hand. stow: on the belt hook, still lighting. hold: off the belt, held up.
- Machete sheath. Set off by the hand input `stow` and the hand input `hold`. It changes: stow: in the sheath. hold: drawn.
- Small reactions. Set off by `step off` (`landing.boat:step off`). It changes: frogs jump.

Pick-up messages:

- `machete.take`, "Take the machete." It shows: from the start, beside the thing. It clears: the thing is taken.
- `lantern.take`, "Take the lantern." It shows: from the start, beside the thing. It clears: the thing is taken.
- `machete.dropped`, "Pick up your machete." It shows: let go and down for messages.dropSeconds, above the thing; once more, at reading distance, beyond messages.dropFarM; and at the shut way forward, toward the thing. It clears: picked up; at once where it cannot be reached.
- `lantern.dropped`, "Pick up your lantern." It shows: let go and down for messages.dropSeconds, above the thing; once more, at reading distance, beyond messages.dropFarM; and at the shut way forward, toward the thing. It clears: picked up; at once where it cannot be reached.

Creature beats:

- The alligator, as the walker comes to `landing.boat`: its wake crosses the water at the landing.
- The frogs, as the walker comes to `landing.dock`: jump as the walker comes near.
- The fireflies, as the walker comes to `landing.run`: start up at the landing; drift among the trunks at dusk. They are glow, not lights: each is a small bright point that lights nothing round it, so none belongs to a light group.

Open points:

- The beats of the alligator: "The landing wake" (kit/02-SUBJECT.md, line 485). The reading taken: the wake crosses behind the boat; the walker turns to see it. It stands as named, beside the lines of the kit it reads.

## Area 2 · The boardwalk (`boardwalk`)

States:

- `boardwalk.curtain`: before the first vine curtain, uncut.
- `boardwalk.cut`: past the cut curtain (the same place as `boardwalk.curtain`).
- `boardwalk.end`: at the broken end, facing the temple.

What the walker does to move on:

- In `boardwalk.curtain`:
  - `walk back` (`boardwalk.curtain:walk back`): leads to `landing.run`.
  - `cut curtain` (`boardwalk.curtain:cut:curtain`): leads to `boardwalk.cut`. It asks for machete and lantern with the walker, in a hand or where it rides; machete in a hand. This is the way forward that is shut.
- In `boardwalk.cut`:
  - `walk` (`boardwalk.cut:walk`): leads to `boardwalk.end`.
- In `boardwalk.end`:
  - `climb down` (`boardwalk.end:climb down`): leads to `crossing.climb`.

The outline here: `walk` (`landing.run:walk`); `cut curtain` (`boardwalk.curtain:cut:curtain`); `walk` (`boardwalk.cut:walk`).

Mechanisms:

- Vines that are cut. Set off by `cut curtain` (`boardwalk.curtain:cut:curtain`). It changes: the curtain is cut through; the pieces fall and float; the way forward is open.

Pick-up messages:

- `machete.leftBehind`, "Your machete is still in the mooring post." It shows: at the shut way forward, the thing never taken. It clears: the thing is taken.
- `lantern.leftBehind`, "Your lantern is still on its hook at the dock." It shows: at the shut way forward, the thing never taken. It clears: the thing is taken.

Creature beats:

- The alligator, as the walker comes to `boardwalk.end`: is first seen far off, then glides past just below the broken end of the boardwalk, its eyes shining back in the lantern, and slides under.

Open points:

- None.

## Area 2a · The crossing (`crossing`)

States:

- `crossing.climb`: going down off the broken end.
- `crossing.water`: wading the middle, waist-deep.
- `crossing.shallows`: in the shallows by the causeway steps.

What the walker does to move on:

- In `crossing.climb`:
  - `wade` (`crossing.climb:wade`): leads to `crossing.water`.
- In `crossing.water`:
  - `wade` (`crossing.water:wade`): leads to `crossing.shallows`.
- In `crossing.shallows`:
  - `take disc` (`crossing.shallows:take:disc`): the walker stays in `crossing.shallows`. It asks for both hands free: what they hold is stowed or set down first. It puts the disc in the hands.
  - `climb` (`crossing.shallows:climb`): leads to `causeway.flight`.

The outline here: `climb down` (`boardwalk.end:climb down`); `wade` (`crossing.climb:wade`); `wade` (`crossing.water:wade`); `stow machete` (the hands); `stow lantern` (the hands); `take disc` (`crossing.shallows:take:disc`).

Mechanisms:

- Flash and set-back. Set off by `caught` (`crossing.climb:caught`). It changes: the picture flashes; the walker stands at the broken end again.
- Stone disc, socket and round door. Set off by `take disc` (`crossing.shallows:take:disc`). It changes: the disc is lifted out of the shallows, in two hands.

Set-backs:

- The crossing (the alligator; falling in off the path). The cause: a fall off the broken end into the water beside the path (cue U04). It gets the walker in `crossing.climb` and puts the walker in `boardwalk.end`, at the point [0, -0.7, 40.6] of `boardwalk`.

Pick-up messages:

- `disc.dropped`, "Pick up the stone disc." It shows: set down and down for messages.dropSeconds, above the thing; the count waits while the walker cuts within reach; once more, at reading distance, beyond messages.dropFarM. It clears: picked up; at once where it cannot be reached.

Creature beats:

- The things under the water, at `wade` (`crossing.climb:wade`): in the crossing, two or three times as the walker wades (cue C06): a swirl or a line of ripples that passes close by his legs, and under it a dark shape that is never seen whole. It is never the alligator and never touches hard enough to move him. What it is stays unnamed on purpose. Where and when are the builder's, logged.
- The alligator, at `wade` (`crossing.water:wade`): its eyes shine once more in the crossing, off to one side.

Open points:

- The set-back "The crossing (the alligator; falling in off the path)": "a reading of the lead's on the stone disc at a set-back, Dec 2, 2026; read by the manager, Dec 2, 2026, 10:03 PM MT" (kit/02-SUBJECT.md, line 314). The reading taken: the line names the tools and the idol, and the disc is neither. At a set-back a disc in the hands stays in the hands; a disc that is down stays where it was set down; a disc out of reach comes back by the rule of messages.returnSeconds, as always, to the place messages.neededLaterNote gives: "The stone disc comes back on the ground in front of the walker, within reach." The step moves nothing. It stands as named, beside the lines of the kit it reads.
- The beats of the things under the water: point 24 (kit/02-SUBJECT.md, lines 484 and 126). The reading taken: ruled, on the line named here: two or three times as the walker wades; the table sets it off by the first wade. Open is only where and when, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.

## Area 3 · The causeway (`causeway`)

States:

- `causeway.flight`: out of the water, on the flight.
- `causeway.vines`: before the thick vines that close the way.
- `causeway.open`: past the cut vines, between the heads (the same place as `causeway.vines`).

What the walker does to move on:

- In `causeway.flight`:
  - `walk` (`causeway.flight:walk`): leads to `causeway.vines`.
- In `causeway.vines`:
  - `cut vines` (`causeway.vines:cut:vines`): leads to `causeway.open`. It asks for machete in a hand. While it is done, the dropped words of the disc wait.
- In `causeway.open`:
  - `walk` (`causeway.open:walk`): leads to `gate.vines`.

The outline here: `climb` (`crossing.shallows:climb`); `walk` (`causeway.flight:walk`); `set down disc` (the hands); `hold machete` (the hands); `cut vines` (`causeway.vines:cut:vines`); `stow machete` (the hands); `pick up disc` (the hands).

Mechanisms:

- Vines that are cut. Set off by `cut vines` (`causeway.vines:cut:vines`). It changes: the thick vines are cut through; the causeway is open.
- Small reactions. Set off by `walk` (`causeway.flight:walk`). It changes: the snake moves off.

Creature beats:

- The snake, at `walk` (`causeway.flight:walk`): slides off a statue into the water.

Open points:

- None.

## Area 4 · The gate (`gate`)

States:

- `gate.vines`: on the forecourt, the door under its vines.
- `gate.socket`: at the door, its vines off, the socket bare (the same place as `gate.vines`).
- `gate.fitted`: the disc in the socket, not yet turned (the same place as `gate.vines`).
- `gate.backCauseway`: walked back for the disc: on the causeway, at the cut vines (in the room of `causeway`; the same place as `causeway.vines`).
- `gate.backFlight`: walked back for the disc: on the flight (in the room of `causeway`; the same place as `causeway.flight`).
- `gate.backShallows`: walked back for the disc: in the shallows by the causeway steps (in the room of `crossing`; the same place as `crossing.shallows`).
- `gate.open`: the round door rolled aside (the same place as `gate.vines`).

What the walker does to move on:

- In `gate.vines`:
  - `cut vines` (`gate.vines:cut:vines`): leads to `gate.socket`. It asks for machete in a hand. While it is done, the dropped words of the disc wait.
- In `gate.socket`:
  - `walk back` (`gate.socket:walk back`): leads to `gate.backCauseway`.
- In `gate.backCauseway`:
  - `walk back` (`gate.backCauseway:walk back`): leads to `gate.backFlight`.
- In `gate.backFlight`:
  - `walk back` (`gate.backFlight:walk back`): leads to `gate.backShallows`.
- In `gate.backShallows`:
  - `take disc` (`gate.backShallows:take:disc`): the walker stays in `gate.backShallows`. It asks for both hands free: what they hold is stowed or set down first. It puts the disc in the hands.
  - `climb` (`gate.backShallows:climb`): leads to `gate.backFlight`.
- In `gate.backFlight`:
  - `walk` (`gate.backFlight:walk`): leads to `gate.backCauseway`.
- In `gate.backCauseway`:
  - `walk` (`gate.backCauseway:walk`): leads to `gate.socket`.
- In `gate.socket`:
  - `fit disc` (`gate.socket:fit:disc`): leads to `gate.fitted`. It asks for disc in a hand. The disc stays there and is not carried on.
- In `gate.fitted`:
  - `turn disc` (`gate.fitted:turn:disc`): leads to `gate.open`. It asks for machete and lantern riding, the hands free.
- In `gate.open`:
  - `walk` (`gate.open:walk`): leads to `logrun.sill`.

The outline here: `walk` (`causeway.open:walk`); `set down disc` (the hands); `hold machete` (the hands); `cut vines` (`gate.vines:cut:vines`); `stow machete` (the hands); `pick up disc` (the hands); `fit disc` (`gate.socket:fit:disc`); `turn disc` (`gate.fitted:turn:disc`).

Mechanisms:

- Vines that are cut. Set off by `cut vines` (`gate.vines:cut:vines`). It changes: the vines are hacked off the door; the socket is bare.
- Stone disc, socket and round door. Set off by `fit disc` (`gate.socket:fit:disc`) and `turn disc` (`gate.fitted:turn:disc`). It changes: fit: the disc sits in the socket. turn, with both hands: the door rolls aside and stays open until the idol is taken.

Open points:

- The state `gate.open`: point 5 (kit/02-SUBJECT.md, lines 447 and 471). The reading taken: the round door is at the gate, and the temple inside is one straight line. The kit rules it so.
- The mechanism "Stone disc, socket and round door": point 4 (kit/02-SUBJECT.md, lines 446 and 470). The reading taken: the door rolls to the walker's right going in. The kit rules it so.

## Area 5 · The log run (`logrun`)

States:

- `logrun.sill`: on the sill just inside the round door, all 3 logs swinging ahead.
- `logrun.cut1`: on the sill side, 1 of the 3 logs down, 2 still swinging (the same place as `logrun.sill`).
- `logrun.cut2`: on the sill side, 2 of the 3 logs down, 1 still swinging (the same place as `logrun.sill`).
- `logrun.cut3`: all 3 logs down (the same place as `logrun.sill`).
- `logrun.logs`: beside the 3 logs that still swing, along a wall, in one go.
- `logrun.logs1`: beside the 2 logs that still swing, along a wall, in one go.
- `logrun.logs2`: beside the one log that still swings, along a wall, in one go.
- `logrun.past`: past the last log and the piers.

What the walker does to move on:

- In `logrun.sill`:
  - `cut rope` (`logrun.sill:cut:rope`): leads to `logrun.cut1`. It asks for machete in a hand.
  - `go` (`logrun.sill:go`): leads to `logrun.logs`.
- In `logrun.logs`:
  - `go` (`logrun.logs:go`): leads to `logrun.past`.
- In `logrun.cut1`:
  - `cut rope` (`logrun.cut1:cut:rope`): leads to `logrun.cut2`. It asks for machete in a hand.
  - `go` (`logrun.cut1:go`): leads to `logrun.logs1`.
- In `logrun.logs1`:
  - `go` (`logrun.logs1:go`): leads to `logrun.past`.
- In `logrun.cut2`:
  - `cut rope` (`logrun.cut2:cut:rope`): leads to `logrun.cut3`. It asks for machete in a hand.
  - `go` (`logrun.cut2:go`): leads to `logrun.logs2`.
- In `logrun.logs2`:
  - `go` (`logrun.logs2:go`): leads to `logrun.past`.
- In `logrun.cut3`:
  - `walk` (`logrun.cut3:walk`): leads to `logrun.past`.
- In `logrun.past`:
  - `walk` (`logrun.past:walk`): leads to `roots.curtains`.

The outline here: `walk` (`gate.open:walk`); `hold machete` (the hands); `hold lantern` (the hands); `cut rope` (`logrun.sill:cut:rope`); `go` (`logrun.cut1:go`); `go` (`logrun.logs1:go`).

Mechanisms:

- Spiked logs on ropes. Set off by `cut rope` (`logrun.sill:cut:rope`), `cut rope` (`logrun.cut1:cut:rope`) and `cut rope` (`logrun.cut2:cut:rope`). It changes: always swinging, each opposite to the one before. cut: one rope is cut and its log drops, stays down and is walked round; the others swing on.
- Flash and set-back. Set off by `caught` (`logrun.logs:caught`), `caught` (`logrun.logs1:caught`) and `caught` (`logrun.logs2:caught`). It changes: the picture flashes; the walker stands on the sill again; the logs that swing swing on, and a cut log stays down.

Set-backs:

- The spiked logs. The cause: a swinging log (cue U03). It gets the walker in `logrun.logs` and puts the walker in `logrun.sill`, at the point [0, 0, -0.6] of `logrun`.
- The spiked logs. The cause: a swinging log (cue U03). It gets the walker in `logrun.logs1` and puts the walker in `logrun.cut1`, at the point [0, 0, -0.6] of `logrun`.
- The spiked logs. The cause: a swinging log (cue U03). It gets the walker in `logrun.logs2` and puts the walker in `logrun.cut2`, at the point [0, 0, -0.6] of `logrun`.

Open points:

- None.

## Area 6 · The hall of roots (`roots`)

States:

- `roots.curtains`: at the near end, the roots hanging over the murals.
- `roots.murals`: the roots cut, the murals uncovered (the same place as `roots.curtains`).
- `roots.thin`: before the thin roots across the hall.
- `roots.webs`: before the webs at the far end.
- `roots.cutWebs`: at the cut webs, the spider whole and up in them (the same place as `roots.webs`).
- `roots.rears`: backed to the near end, the spider reared before a strike (the same place as `roots.curtains`).
- `roots.opening`: stepped back, the strike past (the same place as `roots.curtains`).
- `roots.fallen`: the spider fallen (the same place as `roots.curtains`).
- `roots.far`: through the cut webs, at the way on.
- `roots.backInLogRun`: walked back into the far end of the log run, past the logs (in the room of `logrun`; the same place as `logrun.past`).

What the walker does to move on:

- In `roots.curtains`:
  - `cut roots` (`roots.curtains:cut:roots`): leads to `roots.murals`. It asks for machete in a hand.
- In `roots.murals`:
  - `light murals` (`roots.murals:light:murals`): the walker stays in `roots.murals`. It asks for lantern in a hand.
  - `walk` (`roots.murals:walk`): leads to `roots.thin`.
- In `roots.curtains`:
  - `walk` (`roots.curtains:walk`): leads to `roots.thin`.
- In `roots.thin`:
  - `cut thin roots` (`roots.thin:cut:thin roots`): leads to `roots.webs`. It asks for machete in a hand.
- In `roots.webs`:
  - `cut webs` (`roots.webs:cut:webs`): leads to `roots.cutWebs`. It asks for machete in a hand.
- In `roots.cutWebs`:
  - `back` (`roots.cutWebs:back`): leads to `roots.rears`.
- In `roots.rears`:
  - `step back` (`roots.rears:step back`): leads to `roots.opening`.
  - `light spider` (`roots.rears:light:spider`): the walker stays in `roots.rears`. It asks for lantern in a hand.
- In `roots.opening`:
  - `hit spider` (`roots.opening:hit:spider`): leads to `roots.rears`. It asks for machete in a hand. It is a hit on the spider; at the last hit it leads to `roots.fallen`.
- In `roots.fallen`:
  - `walk` (`roots.fallen:walk`): leads to `roots.far`.
- In `roots.murals`:
  - `walk back` (`roots.murals:walk back`): leads to `roots.backInLogRun`.
- In `roots.backInLogRun`:
  - `walk` (`roots.backInLogRun:walk`): leads to `roots.murals`.
- In `roots.far`:
  - `walk` (`roots.far:walk`): leads to `flooded.foot`.

The outline here: `walk` (`logrun.past:walk`); `cut roots` (`roots.curtains:cut:roots`); `light murals` (`roots.murals:light:murals`); `walk` (`roots.murals:walk`); `cut thin roots` (`roots.thin:cut:thin roots`); `cut webs` (`roots.webs:cut:webs`); `back` (`roots.cutWebs:back`); `step back` (`roots.rears:step back`); `hit spider` (`roots.opening:hit:spider`); `step back` (`roots.rears:step back`); `hit spider` (`roots.opening:hit:spider`); `step back` (`roots.rears:step back`); `hit spider` (`roots.opening:hit:spider`); `step back` (`roots.rears:step back`) (if the creature still stands); `hit spider` (`roots.opening:hit:spider`) (if the creature still stands); `walk` (`roots.fallen:walk`).

Mechanisms:

- Root curtains over the murals. Set off by `cut roots` (`roots.curtains:cut:roots`). It changes: the roots fall; the murals show the order of the rings.
- Webs and the spider's drop. Set off by `cut webs` (`roots.webs:cut:webs`). It changes: the webs are cut into; the spider drops out of them.
- Flash and set-back. Set off by `caught` (`roots.rears:caught`) and `caught` (`roots.opening:caught`). It changes: the picture flashes; the walker stands at the cut webs; the spider is whole and up in the webs again; hits landed before do not count; what was cut stays cut.
- Small reactions. Set off by `cut roots` (`roots.curtains:cut:roots`) and `walk` (`roots.curtains:walk`). It changes: the bats burst out, once.

Set-backs:

- The spider. The cause: the spider's strike (cue U03). It gets the walker in `roots.rears` and `roots.opening` and puts the walker in `roots.cutWebs`, at the point [0, 0, -25.6] of `roots`.

Creature beats:

- The bats, at `cut roots` (`roots.curtains:cut:roots`) and `walk` (`roots.curtains:walk`): They burst out once, from over the near end of the hall, at the walker's first cut into the hanging roots there (the path stop at z -14.6) or when he passes z -17.0, whichever comes first (cue L11), and leave through the roof holes.
- The bats, as the walker comes to `roots.murals`, `roots.thin`, `roots.webs`, `roots.cutWebs`, `roots.fallen`, `roots.far` and `roots.backInLogRun`: After that one bat now and then crosses high up, in the hall of roots or the log run (cue L12).
- The insects, at `light murals` (`roots.murals:light:murals`): are drawn to the lantern when it is held up; drift in the light shafts.
- The spider, as the walker comes to `roots.cutWebs`: drops out of the webs when they are cut into.
- The spider, at `back` (`roots.cutWebs:back`): comes up the hall after the walker, who backs to the near end by the murals: the fight is there, the walker at z -16.0 and the spider at z -18.5, 2.5 m off, as S08 has it.
- The spider, as the walker comes to `roots.rears`: rears before each strike.
- The spider, at `step back` (`roots.rears:step back`): strikes.
- The spider, at `light spider` (`roots.rears:light:spider`): flinches from lantern light.
- The spider, as the walker comes to `roots.fallen`: falls after the last hit.

Open points:

- The beats of the bats: point 23 (kit/02-SUBJECT.md, lines 483 and 136). The reading taken: ruled, on the line named here: the burst comes at the first cut into the hanging roots at the near end or as the walker passes them, whichever comes first, and after it one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.

## Area 7 · The flooded room (`flooded`)

States:

- `flooded.foot`: at the foot of the stair, waist-deep, at the kerb of the pool; no catch holds.
- `flooded.under`: at the kerb, the head under the water; no catch holds (the same place as `flooded.foot`).
- `flooded.catch1`: 1 of 4 catches hold.
- `flooded.catch2`: 2 of 4 catches hold.
- `flooded.catch3`: 3 of 4 catches hold.
- `flooded.open`: all 4 catches hold, the far door sunk.

What the walker does to move on:

- In `flooded.foot`:
  - `duck` (`flooded.foot:duck`): leads to `flooded.under`.
- In `flooded.under`:
  - `rise` (`flooded.under:rise`): leads to `flooded.foot`.
  - `pull ring 1` (`flooded.under:pull:ring 1`): leads to `flooded.catch1`. It is in its turn.
- In `flooded.foot`:
  - `pull ring 2` (`flooded.foot:pull:ring 2`): the walker stays in `flooded.foot`. It is out of its turn.
  - `pull ring 3` (`flooded.foot:pull:ring 3`): the walker stays in `flooded.foot`. It is out of its turn.
  - `pull ring 4` (`flooded.foot:pull:ring 4`): the walker stays in `flooded.foot`. It is out of its turn.
- In `flooded.catch1`:
  - `pull ring 2` (`flooded.catch1:pull:ring 2`): leads to `flooded.catch2`. It is in its turn.
  - `pull ring 1` (`flooded.catch1:pull:ring 1`): leads to `flooded.foot`. It is out of its turn.
  - `pull ring 3` (`flooded.catch1:pull:ring 3`): leads to `flooded.foot`. It is out of its turn.
  - `pull ring 4` (`flooded.catch1:pull:ring 4`): leads to `flooded.foot`. It is out of its turn.
- In `flooded.catch2`:
  - `pull ring 3` (`flooded.catch2:pull:ring 3`): leads to `flooded.catch3`. It is in its turn.
  - `pull ring 1` (`flooded.catch2:pull:ring 1`): leads to `flooded.foot`. It is out of its turn.
  - `pull ring 2` (`flooded.catch2:pull:ring 2`): leads to `flooded.foot`. It is out of its turn.
  - `pull ring 4` (`flooded.catch2:pull:ring 4`): leads to `flooded.foot`. It is out of its turn.
- In `flooded.catch3`:
  - `pull ring 4` (`flooded.catch3:pull:ring 4`): leads to `flooded.open`. It is in its turn.
  - `pull ring 1` (`flooded.catch3:pull:ring 1`): leads to `flooded.foot`. It is out of its turn.
  - `pull ring 2` (`flooded.catch3:pull:ring 2`): leads to `flooded.foot`. It is out of its turn.
  - `pull ring 3` (`flooded.catch3:pull:ring 3`): leads to `flooded.foot`. It is out of its turn.
- In `flooded.open`:
  - `turn aside` (`flooded.open:turn aside`): leads to `sideroom.cell`.
  - `walk` (`flooded.open:walk`): leads to `heart.chamber`.

The outline here: `walk` (`roots.far:walk`); `duck` (`flooded.foot:duck`); `pull ring 1` (`flooded.under:pull:ring 1`); `pull ring 2` (`flooded.catch1:pull:ring 2`); `pull ring 3` (`flooded.catch2:pull:ring 3`); `pull ring 4` (`flooded.catch3:pull:ring 4`).

Mechanisms:

- Head under the water. Set off by `duck` (`flooded.foot:duck`). It changes: the view goes to the world under the surface; the ring on the sunken head is found.
- Ring heads and the far door. Set off by `pull ring 1` (`flooded.under:pull:ring 1`), `pull ring 2` (`flooded.catch1:pull:ring 2`), `pull ring 3` (`flooded.catch2:pull:ring 3`) and `pull ring 4` (`flooded.catch3:pull:ring 4`). It changes: a ring pulled in its turn drops its catch, and the catch holds: the count of catches that hold goes up by one; when the last holds, the far door sinks and stays down. The ring runs back into its head when the hand lets go. ring 1: "Ring under the surface"; ring 2: "Ring, right wall far head (half in the water)"; ring 3: "Ring, back wall right head"; ring 4: "Ring, back wall left head".
- Ring heads and the far door. Set off by `pull ring 2` (`flooded.foot:pull:ring 2`), `pull ring 3` (`flooded.foot:pull:ring 3`), `pull ring 4` (`flooded.foot:pull:ring 4`), `pull ring 1` (`flooded.catch1:pull:ring 1`), `pull ring 3` (`flooded.catch1:pull:ring 3`), `pull ring 4` (`flooded.catch1:pull:ring 4`), `pull ring 1` (`flooded.catch2:pull:ring 1`), `pull ring 2` (`flooded.catch2:pull:ring 2`), `pull ring 4` (`flooded.catch2:pull:ring 4`), `pull ring 1` (`flooded.catch3:pull:ring 1`), `pull ring 2` (`flooded.catch3:pull:ring 2`) and `pull ring 3` (`flooded.catch3:pull:ring 3`). It changes: a ring pulled out of its turn lets every catch go at once: the count is none again, and the next right ring is the first. The ring runs back into its head when the hand lets go. No flash, no set-back, no message.
- Small reactions. Set off by `duck` (`flooded.foot:duck`). It changes: the school of fish turns and scatters from the hand.

Creature beats:

- The small fish, at `duck` (`flooded.foot:duck`): one school turns together under the surface and scatters from the walker's hand.

Open points:

- The act `pull ring 1` (`flooded.under:pull:ring 1`): point 3 (kit/02-SUBJECT.md, lines 445 and 469). The reading taken: 4 rings; the table takes their turn from the order of the stops of the path in world/layout.json, which stands for the order the murals show. Nothing in the table asks that the murals were uncovered first. The kit leaves it open; this reading is the table's.
- An act out of its turn (`pull`): "the manager's call on a ring pulled out of its turn, Dec 2, 2026, 10:03 PM MT, as the lead passed it on, and inside it the lead's ruling of 10:05 PM MT on the ring let go" (kit/02-SUBJECT.md, lines 102 and 106). The reading taken: the manager's call: a ring pulled in its turn drops its catch, and the catch holds. A ring pulled out of its turn lets every catch go at once, and the order starts again from the first ring. Nothing else happens: no flash, no set-back, no message. A right ring answers with its catch, so a walker who never read the murals still gets through by trying, and nobody is stuck. The lead's ruling inside it: a ring runs back into its head when the hand lets go, right or wrong; what a right pull leaves behind is its catch, so the state of the room is the count of catches that hold. It stands as named, beside the lines of the kit it reads.
- The act `turn aside` (`flooded.open:turn aside`): "the side room's doorway is on the ledge: a mark of the table's for Phase 2" (kit/02-SUBJECT.md, line 83). The reading taken: the side room is entered from the ledge at any count of rings pulled; the table has its rows from the last ring state only, and the rows from the others come in Phase 2. The mark is the table's own, beside the line of the kit it reads.
- The mechanism "Ring heads and the far door": point 3 (kit/02-SUBJECT.md, lines 445 and 469). The reading taken: 4 rings; the table takes their turn from the order of the stops of the path in world/layout.json, which stands for the order the murals show. Nothing in the table asks that the murals were uncovered first. The kit leaves it open; this reading is the table's.
- The mechanism "Ring heads and the far door": "the manager's call on a ring pulled out of its turn, Dec 2, 2026, 10:03 PM MT, as the lead passed it on, and inside it the lead's ruling of 10:05 PM MT on the ring let go" (kit/02-SUBJECT.md, lines 102 and 106). The reading taken: the manager's call: a ring pulled in its turn drops its catch, and the catch holds. A ring pulled out of its turn lets every catch go at once, and the order starts again from the first ring. Nothing else happens: no flash, no set-back, no message. A right ring answers with its catch, so a walker who never read the murals still gets through by trying, and nobody is stuck. The lead's ruling inside it: a ring runs back into its head when the hand lets go, right or wrong; what a right pull leaves behind is its catch, so the state of the room is the count of catches that hold. It stands as named, beside the lines of the kit it reads.

## Area 7a · Side room (optional) (`sideroom`)

States:

- `sideroom.cell`: up the steps, out of the water, in the cell.
- `sideroom.read`: the journal read to its last page.

What the walker does to move on:

- In `sideroom.cell`:
  - `read journal` (`sideroom.cell:read:journal`): leads to `sideroom.read`.
  - `walk back` (`sideroom.cell:walk back`): leads to `flooded.open`.
- In `sideroom.read`:
  - `walk back` (`sideroom.read:walk back`): leads to `flooded.open`.

The outline here: `turn aside` (`flooded.open:turn aside`); `read journal` (`sideroom.cell:read:journal`); `walk back` (`sideroom.read:walk back`). This side way may be left out: `turn aside`; `read journal`; `walk back`.

Mechanisms:

- Loose things. Set off by `read journal` (`sideroom.cell:read:journal`). It changes: the journal is picked up and read; its pages turn; it has no pick-up message.

Open points:

- The mechanism "Loose things": point 17 (kit/02-SUBJECT.md, lines 459 and 482). The reading taken: what the handwriting says has no ruling; the table holds only that its last page warns against taking the idol. The kit leaves it open; this reading is the table's.

## Area 8 · The heart (`heart`)

States:

- `heart.chamber`: up the steps, in the chamber under the tree.
- `heart.altar`: at the altar, the idol held in the roots.
- `heart.freed`: the roots cut away, the idol free to take (the same place as `heart.altar`).

What the walker does to move on:

- In `heart.chamber`:
  - `walk` (`heart.chamber:walk`): leads to `heart.altar`.
- In `heart.altar`:
  - `cut roots` (`heart.altar:cut:roots`): leads to `heart.freed`. It asks for machete in a hand.
- In `heart.freed`:
  - `take idol` (`heart.freed:take:idol`): leads to `escape.altar`. It puts the idol in the hand.

The outline here: `walk` (`flooded.open:walk`); `walk` (`heart.chamber:walk`); `cut roots` (`heart.altar:cut:roots`).

Mechanisms:

- Idol and the flood. Set off by `cut roots` (`heart.altar:cut:roots`). It changes: the roots round the idol are cut away.

Creature beats:

- The insects, as the walker comes to `heart.chamber`: the same words as in area 6.

Open points:

- None.

## Area 9 · The escape (`escape`)

States:

- `escape.altar`: at the altar, the idol in the hand, the water bursting in (in the room of `heart`; a thing let go here cannot be reached).
- `escape.heart`: on the way out of the heart, the water rising (in the room of `heart`; a thing let go here cannot be reached).
- `escape.farDoor`: at the far door of the flooded room (in the room of `flooded`; a thing let go here cannot be reached).
- `escape.behindFarDoor`: turned back through the far door (in the room of `heart`; a thing let go here cannot be reached).
- `escape.flooded`: along the ledge, chest-deep and climbing (in the room of `flooded`; a thing let go here cannot be reached).
- `escape.stairTop`: at the top of the flooded room stair (in the room of `roots`; a thing let go here cannot be reached).
- `escape.behindStairTop`: turned back down the stair (in the room of `flooded`; a thing let go here cannot be reached).
- `escape.roots`: down the hall of roots as it comes down, knee-deep (in the room of `roots`; a thing let go here cannot be reached).
- `escape.hallDoor`: at the log run's door from the hall (in the room of `logrun`; a thing let go here cannot be reached).
- `escape.behindHallDoor`: turned back into the hall (in the room of `roots`; a thing let go here cannot be reached).
- `escape.logrun`: down the log run, the logs dead or fallen, the round door rolling to its last gap (in the room of `logrun`; a thing let go here cannot be reached).
- `escape.forecourt`: through the gap, the door shut behind, on the forecourt (in the room of `gate`).
- `escape.flight`: down the causeway, which holds, at the boat (in the room of `causeway`).
- `escape.boat`: in the boat as it is carried off (in the room of `crossing`; a thing let go here cannot be reached).
- `escape.away`: the last look back done: the crown of the tree above the water, the idol in the hand (in the room of `crossing`).

What the walker does to move on:

- In `escape.altar`:
  - `run` (`escape.altar:run`): leads to `escape.heart`.
- In `escape.heart`:
  - `run` (`escape.heart:run`): leads to `escape.farDoor`.
- In `escape.farDoor`:
  - `run` (`escape.farDoor:run`): leads to `escape.flooded`.
- In `escape.flooded`:
  - `run` (`escape.flooded:run`): leads to `escape.stairTop`.
- In `escape.stairTop`:
  - `run` (`escape.stairTop:run`): leads to `escape.roots`.
- In `escape.roots`:
  - `run` (`escape.roots:run`): leads to `escape.hallDoor`.
- In `escape.hallDoor`:
  - `run` (`escape.hallDoor:run`): leads to `escape.logrun`.
- In `escape.logrun`:
  - `squeeze through gap` (`escape.logrun:squeeze through:gap`): leads to `escape.forecourt`.
- In `escape.forecourt`:
  - `run` (`escape.forecourt:run`): leads to `escape.flight`.
- In `escape.flight`:
  - `board boat` (`escape.flight:board:boat`): leads to `escape.boat`.
- In `escape.boat`:
  - `look back` (`escape.boat:look back`): leads to `escape.away`. It asks for idol in a hand.
- In `escape.farDoor`:
  - `turn back` (`escape.farDoor:turn back`): leads to `escape.behindFarDoor`.
- In `escape.behindFarDoor`:
  - `run` (`escape.behindFarDoor:run`): leads to `escape.farDoor`.
- In `escape.stairTop`:
  - `turn back` (`escape.stairTop:turn back`): leads to `escape.behindStairTop`.
- In `escape.behindStairTop`:
  - `run` (`escape.behindStairTop:run`): leads to `escape.stairTop`.
- In `escape.hallDoor`:
  - `turn back` (`escape.hallDoor:turn back`): leads to `escape.behindHallDoor`.
- In `escape.behindHallDoor`:
  - `run` (`escape.behindHallDoor:run`): leads to `escape.hallDoor`.

The outline here: `stow machete` (the hands); `take idol` (`heart.freed:take:idol`); `run` (`escape.altar:run`); `run` (`escape.heart:run`); `run` (`escape.farDoor:run`); `run` (`escape.flooded:run`); `run` (`escape.stairTop:run`); `run` (`escape.roots:run`); `run` (`escape.hallDoor:run`); `squeeze through gap` (`escape.logrun:squeeze through:gap`); `run` (`escape.forecourt:run`); `board boat` (`escape.flight:board:boat`); `look back` (`escape.boat:look back`).

Mechanisms:

- Idol and the flood. Set off by `take idol` (`heart.freed:take:idol`). It changes: the idol is lifted out; the tree groans, roots tear at the walls, water bursts in and starts to rise.
- Collapse, sinking and the wave. Set off by `take idol` (`heart.freed:take:idol`). It changes: room by room as the walker runs: the flooded room climbs, the hall comes down, the temple sinks behind him to the crown of the tree, one wave rolls out. Nothing that falls lands on the walker.
- Collapse, sinking and the wave. Set off by `run` (`escape.stairTop:run`). It changes: a torrent through a wall of the hall may hit the walker; no state of the walk changes.
- Stone disc, socket and round door. Set off by `run` (`escape.hallDoor:run`) and `squeeze through gap` (`escape.logrun:squeeze through:gap`). It changes: the door follows the walker: it rolls as he comes down the log run, is at its last gap as he reaches it, and shuts behind him; it never opens again and never shuts him in.
- Flash and set-back. Set off by `caught` (`escape.heart:caught`), `caught` (`escape.flooded:caught`), `caught` (`escape.behindFarDoor:caught`), `caught` (`escape.roots:caught`), `caught` (`escape.behindStairTop:caught`), `caught` (`escape.logrun:caught`) and `caught` (`escape.behindHallDoor:caught`). It changes: the picture flashes; the walker stands at the point of the room furthest toward the way out that he has come into, the idol in the hand; that room's water starts again; what he did stays done.

Set-backs:

- The rising water in the heart. The cause: the rising water in the escape: the heart (cue U04). It gets the walker in `escape.heart` and puts the walker in `escape.altar`, at the point [-0.1, -1, -45.9] of `heart`.
- The rising water in the flooded room. The cause: the rising water in the escape: the flooded room (cue U04). It gets the walker in `escape.flooded` and `escape.behindFarDoor` and puts the walker in `escape.farDoor`, at the point [0, -2.2, -38.95] of `flooded`.
- The rising water in the hall of roots. The cause: the rising water in the escape: the hall of roots (cue U04). It gets the walker in `escape.roots` and `escape.behindStairTop` and puts the walker in `escape.stairTop`, at the point [0, 0, -28.6] of `roots`.
- The rising water in the log run. The cause: the rising water in the escape: the log run (cue U04). It gets the walker in `escape.logrun` and `escape.behindHallDoor` and puts the walker in `escape.hallDoor`, at the point [0, 0, -13] of `logrun`.

Pick-up messages:

- `idol.dropped`, "Pick up the idol." It shows: let go outside the round door and down for messages.dropSeconds, above the thing; once more, at reading distance, beyond messages.dropFarM. It clears: picked up. Under the water of the escape it shows no words and is back in the hand after messages.returnSeconds.

Creature beats:

- The alligator, as the walker comes to `escape.boat`: in the escape two alligators, the big one and one more (the two pairs of eyes of S14), scatter from the wave in the water of the crossing as the boat passes (cue C05); the 3 or 4 dark shapes in the wave are logs and wreckage, not animals.
- The fireflies, as the walker comes to `escape.boat`: the same words as in area 1.
- The bats, as the walker comes to `escape.roots` and `escape.logrun`: the same words as in area 6.

Open points:

- The state `escape.logrun`: point 6 (kit/02-SUBJECT.md, lines 448 and 472). The reading taken: the escape passes through the log run; the logs are not a trap. The kit rules it so.
- The state `escape.flight`: point 12 (kit/02-SUBJECT.md, lines 454 and 475). The reading taken: the boat waits at the foot of the causeway flight. The kit rules it so.
- The mechanism "Collapse, sinking and the wave": "the manager's call on the torrent of the escape, Dec 2, 2026, 9:31 PM MT, as the lead passed it on" (kit/02-SUBJECT.md, lines 311 and 368). The reading taken: The torrent may hit the walker. It is no set-back, and the world moves neither the walker's body nor the view for it. It stands as named, beside the lines of the kit it reads.
- The beats of the alligator: point 18 (kit/02-SUBJECT.md, lines 460 and 481). The reading taken: two alligators scatter: the big one and one more; the dark shapes in the wave are logs and wreckage. The kit rules it so.
- The beats of the bats: point 23 (kit/02-SUBJECT.md, lines 483 and 136). The reading taken: ruled, on the line named here: after the burst one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.

## Every open point, in route order

- Area 1. The beats of the alligator: "The landing wake" (kit/02-SUBJECT.md, line 485). The reading taken: the wake crosses behind the boat; the walker turns to see it. It stands as named, beside the lines of the kit it reads.
- Area 2a. The set-back "The crossing (the alligator; falling in off the path)": "a reading of the lead's on the stone disc at a set-back, Dec 2, 2026; read by the manager, Dec 2, 2026, 10:03 PM MT" (kit/02-SUBJECT.md, line 314). The reading taken: the line names the tools and the idol, and the disc is neither. At a set-back a disc in the hands stays in the hands; a disc that is down stays where it was set down; a disc out of reach comes back by the rule of messages.returnSeconds, as always, to the place messages.neededLaterNote gives: "The stone disc comes back on the ground in front of the walker, within reach." The step moves nothing. It stands as named, beside the lines of the kit it reads.
- Area 2a. The beats of the things under the water: point 24 (kit/02-SUBJECT.md, lines 484 and 126). The reading taken: ruled, on the line named here: two or three times as the walker wades; the table sets it off by the first wade. Open is only where and when, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.
- Area 4. The state `gate.open`: point 5 (kit/02-SUBJECT.md, lines 447 and 471). The reading taken: the round door is at the gate, and the temple inside is one straight line. The kit rules it so.
- Area 4. The mechanism "Stone disc, socket and round door": point 4 (kit/02-SUBJECT.md, lines 446 and 470). The reading taken: the door rolls to the walker's right going in. The kit rules it so.
- Area 6. The beats of the bats: point 23 (kit/02-SUBJECT.md, lines 483 and 136). The reading taken: ruled, on the line named here: the burst comes at the first cut into the hanging roots at the near end or as the walker passes them, whichever comes first, and after it one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.
- Area 7. The act `pull ring 1` (`flooded.under:pull:ring 1`): point 3 (kit/02-SUBJECT.md, lines 445 and 469). The reading taken: 4 rings; the table takes their turn from the order of the stops of the path in world/layout.json, which stands for the order the murals show. Nothing in the table asks that the murals were uncovered first. The kit leaves it open; this reading is the table's.
- Area 7. An act out of its turn (`pull`): "the manager's call on a ring pulled out of its turn, Dec 2, 2026, 10:03 PM MT, as the lead passed it on, and inside it the lead's ruling of 10:05 PM MT on the ring let go" (kit/02-SUBJECT.md, lines 102 and 106). The reading taken: the manager's call: a ring pulled in its turn drops its catch, and the catch holds. A ring pulled out of its turn lets every catch go at once, and the order starts again from the first ring. Nothing else happens: no flash, no set-back, no message. A right ring answers with its catch, so a walker who never read the murals still gets through by trying, and nobody is stuck. The lead's ruling inside it: a ring runs back into its head when the hand lets go, right or wrong; what a right pull leaves behind is its catch, so the state of the room is the count of catches that hold. It stands as named, beside the lines of the kit it reads.
- Area 7. The act `turn aside` (`flooded.open:turn aside`): "the side room's doorway is on the ledge: a mark of the table's for Phase 2" (kit/02-SUBJECT.md, line 83). The reading taken: the side room is entered from the ledge at any count of rings pulled; the table has its rows from the last ring state only, and the rows from the others come in Phase 2. The mark is the table's own, beside the line of the kit it reads.
- Area 7. The mechanism "Ring heads and the far door": point 3 (kit/02-SUBJECT.md, lines 445 and 469). The reading taken: 4 rings; the table takes their turn from the order of the stops of the path in world/layout.json, which stands for the order the murals show. Nothing in the table asks that the murals were uncovered first. The kit leaves it open; this reading is the table's.
- Area 7. The mechanism "Ring heads and the far door": "the manager's call on a ring pulled out of its turn, Dec 2, 2026, 10:03 PM MT, as the lead passed it on, and inside it the lead's ruling of 10:05 PM MT on the ring let go" (kit/02-SUBJECT.md, lines 102 and 106). The reading taken: the manager's call: a ring pulled in its turn drops its catch, and the catch holds. A ring pulled out of its turn lets every catch go at once, and the order starts again from the first ring. Nothing else happens: no flash, no set-back, no message. A right ring answers with its catch, so a walker who never read the murals still gets through by trying, and nobody is stuck. The lead's ruling inside it: a ring runs back into its head when the hand lets go, right or wrong; what a right pull leaves behind is its catch, so the state of the room is the count of catches that hold. It stands as named, beside the lines of the kit it reads.
- Area 7a. The mechanism "Loose things": point 17 (kit/02-SUBJECT.md, lines 459 and 482). The reading taken: what the handwriting says has no ruling; the table holds only that its last page warns against taking the idol. The kit leaves it open; this reading is the table's.
- Area 9. The state `escape.logrun`: point 6 (kit/02-SUBJECT.md, lines 448 and 472). The reading taken: the escape passes through the log run; the logs are not a trap. The kit rules it so.
- Area 9. The state `escape.flight`: point 12 (kit/02-SUBJECT.md, lines 454 and 475). The reading taken: the boat waits at the foot of the causeway flight. The kit rules it so.
- Area 9. The mechanism "Collapse, sinking and the wave": "the manager's call on the torrent of the escape, Dec 2, 2026, 9:31 PM MT, as the lead passed it on" (kit/02-SUBJECT.md, lines 311 and 368). The reading taken: The torrent may hit the walker. It is no set-back, and the world moves neither the walker's body nor the view for it. It stands as named, beside the lines of the kit it reads.
- Area 9. The beats of the alligator: point 18 (kit/02-SUBJECT.md, lines 460 and 481). The reading taken: two alligators scatter: the big one and one more; the dark shapes in the wave are logs and wreckage. The kit rules it so.
- Area 9. The beats of the bats: point 23 (kit/02-SUBJECT.md, lines 483 and 136). The reading taken: ruled, on the line named here: after the burst one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.

## Left for Phase 2

For the owner of the moving. These lines of the kit are not in the table, or only in part:

- The timing of the logs: what counts as passable, and the check that is run on it (kit/02-SUBJECT.md, lines 276 to 288).
- The timing of the spider's strike (kit/02-SUBJECT.md, line 292).
- The timing of the water, of the round door and of what falls in the escape (kit/02-SUBJECT.md, lines 307 to 311).
- Whether a walker who waits in the escape is caught: the table has no row for it (kit/02-SUBJECT.md, line 308).
- The metres of the pick-up messages: the table has their words and what shows and clears them, and no distance (kit/02-SUBJECT.md, lines 326 to 327).
- The rows of the side room from the ledge at every count of rings pulled (kit/02-SUBJECT.md, line 83).
