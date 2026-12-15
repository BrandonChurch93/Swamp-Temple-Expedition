# The walk on paper

This file is made from the data under `src/walk/` by `node src/walk/write-copy.mjs`. It is not written by hand: a test fails when it is stale.

The table has 11 areas, 72 states, 116 acts, 40 mechanisms, 9 set-backs, 8 messages, 30 creature beats, 12 acts that change no state. The walk starts in `landing.boat` and ends in `escape.away`.

The start of the walk. Before the walker's first act: the boat comes in to the dock, and its bow nudges it. Cue: B01 "Bow nudges the dock".

The cues. Every row that sets something off names its cues, by the ids of `sound/cues.json` with the name the list gives each. An act that moves the walker on is walked, waded or run: the cues of the feet go with its steps by the ground they meet, and the row `step` under "Acts that change no state" names them once. The cues that nothing sets off stand at the foot, each with its reason.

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

Where a thing lies. A thing set down lies in the state it was set down in, and `pick up` is good only in that place; states that are the same place say so. A walker who has gone on walks back to it by the rows named `walk back`. Under the water of the escape, and in the boat as it is carried off, a thing let go cannot be reached. A reading of the table's own, which the kit's list of such places does not name: a thing that lies where no row of the walker's leads back is out of reach too, so it shows no words and comes back, and nobody is stuck. The lead ruled on Dec 2, 2026, 10:20 PM MT that this reading stands: it is `messages.unreachable`'s "behind a shut door" in the table's own terms, for where the walker cannot go back, the thing cannot be reached. It stays marked as a reading.

The stone disc and the way back. No row hands the walker a thing where it does not lie, and the table has no row named `fetch`: at the first check that row stood at the socket and put the disc in the hands there, and it is gone. A walker who comes to the gate without the disc finds the way forward shut, walks back by the rows named `walk back` to the shallows where the disc lies, and lifts it there with `take disc`. A disc lifted out of the shallows is the only lifting that names the cue of the mud letting go.

The times: the dropped words show after 3 s, and once more beyond 4 m; a thing that cannot be reached is back after 8 s, with no words; words are read at 1.5 m. A set-back is one flash of 0.5 s (cue U05 on the return). The spider falls after 3 or 4 hits; the seed draws which.

## Area 1 · The landing (`landing`)

States:

- `landing.boat`: in the boat as it drifts in.
- `landing.dock`: on the platform, at the mooring post and the hook.
- `landing.run`: on the first run of the boardwalk.

What the walker does to move on:

- In `landing.boat`:
  - `step off` (`landing.boat:step off`): leads to `landing.dock`. Cue: F01 "Boat deck".
- In `landing.dock`:
  - `take machete` (`landing.dock:take:machete`): the walker stays in `landing.dock`. It puts the machete in the hand. Cue: H01 "Machete pulled out of the post".
  - `take lantern` (`landing.dock:take:lantern`): the walker stays in `landing.dock`. It puts the lantern in the hand. Cue: H20 "Lantern lifted off its hook".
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

- The alligator, as the walker comes to `landing.boat`: its wake crosses the water at the landing. In that state it goes by the walk's timetable: the animal crosses behind the boat as the boat glides in, on its `line_before` of world/layout.json (14.6 m in 6.5 s, walk.build.arrival.crossSeconds), and draws a wake as it goes. It goes under while it still glides, over the last 2 s (underSeconds), and is wholly under at that line's end. From there to its rest it is under water and not drawn (1.5 s, hiddenSeconds). At its rest it comes straight up from wholly under to afloat in 2 s (upSeconds), drawn from the first tick of its way up and with no wake, and lies afloat there by the time the walker stands on the platform and first faces the boardwalk: ahead of him and to his left (kit/addenda/009-the-layouts-seventh-pass.md, rule 6; src/walk/arrival.ts). The timetable runs on the ticks of a walk made in the table's first state at no set-back's start, as the boat's glide in does; in every other walk the arrival is over, and the animal lies afloat at its rest until its next beat. Cue: C01 "Alligator glides past". The words are the config's; a ruling reads them, under the open points below.
- The frogs, as the walker comes to `landing.dock`: jump as the walker comes near. Cue: L03 "Frog jumps in".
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
  - `cut curtain` (`boardwalk.curtain:cut:curtain`): leads to `boardwalk.cut`. It asks for machete and lantern with the walker, in a hand or where it rides; machete in a hand. This is the way forward that is shut. Cues: H04 "Machete through air" and H05 "Cuts a hanging vine".
- In `boardwalk.cut`:
  - `walk` (`boardwalk.cut:walk`): leads to `boardwalk.end`.
- In `boardwalk.end`:
  - `climb down` (`boardwalk.end:climb down`): leads to `crossing.climb`. Cue: F05 "Climbing down into the water".

The outline here: `walk` (`landing.run:walk`); `cut curtain` (`boardwalk.curtain:cut:curtain`); `walk` (`boardwalk.cut:walk`).

Mechanisms:

- Vines that are cut. Set off by `cut curtain` (`boardwalk.curtain:cut:curtain`). It changes: the curtain is cut through; the pieces fall and float; the way forward is open. Cue: H07 "Cut vines drop".

Pick-up messages:

- `machete.leftBehind`, "Your machete is still in the mooring post." It shows: at the shut way forward, the thing never taken. It clears: the thing is taken.
- `lantern.leftBehind`, "Your lantern is still on its hook at the dock." It shows: at the shut way forward, the thing never taken. It clears: the thing is taken.

Creature beats:

- The alligator, as the walker comes to `boardwalk.end`: is first seen far off, then glides past just below the broken end of the boardwalk, its eyes shining back in the lantern, and slides under. Cues: C01 "Alligator glides past" and C02 "Alligator slides under".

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
  - `take disc` (`crossing.shallows:take:disc`): the walker stays in `crossing.shallows`. It asks for both hands free: what they hold is stowed or set down first. It puts the disc in the hands. Cue: P11 "Stone disc lifted out of the shallows".
  - `climb` (`crossing.shallows:climb`): leads to `causeway.flight`. Cue: F08 "Climbing out".

The outline here: `climb down` (`boardwalk.end:climb down`); `wade` (`crossing.climb:wade`); `wade` (`crossing.water:wade`); `stow machete` (the hands); `stow lantern` (the hands); `take disc` (`crossing.shallows:take:disc`).

Mechanisms:

- Flash and set-back. Set off by `caught` (`crossing.climb:caught`), `caught` (`crossing.water:caught`) and `caught` (`crossing.shallows:caught`). It changes: the picture flashes; the walker stands at the broken end again.
- Stone disc, socket and round door. Set off by `take disc` (`crossing.shallows:take:disc`). It changes: the disc is lifted out of the shallows, in two hands.

Set-backs:

- The crossing (the alligator; falling in off the path). The cause: a fall off the broken end into the water beside the path. Cues: U04 "Set-back, water" at the flash, U05 "Return" on the return. It gets the walker in `crossing.climb`, `crossing.water` and `crossing.shallows` and puts the walker in `boardwalk.end`, at the point [0, -0.7, 40.6] of `boardwalk`.

Pick-up messages:

- `disc.dropped`, "Pick up the stone disc." It shows: set down and down for messages.dropSeconds, above the thing; the count waits while the walker cuts within reach; once more, at reading distance, beyond messages.dropFarM. It clears: picked up; at once where it cannot be reached.

Creature beats:

- The things under the water, at `wade` (`crossing.climb:wade`): in the crossing, two or three times as the walker wades (cue C06): a swirl or a line of ripples that passes close by his legs, and under it a dark shape that is never seen whole. It is never the alligator and never touches hard enough to move him. What it is stays unnamed on purpose. Where and when are the builder's, logged. Cue: C06 "Something brushes past your legs".
- The alligator, at `wade` (`crossing.water:wade`): its eyes shine once more in the crossing, off to one side. Cues: C03 "Alligator breathes out" and C04 "Alligator bellow".

Open points:

- The mechanism "Flash and set-back": "the crossing's set-back, which world/inventory.json does not list for this area" (kit/02-SUBJECT.md, line 106). The reading taken: the row stays: the line named here and danger.causes hold (the manager's ruling of Dec 2, 2026, 9:51 PM MT, as the lead passed it on), and the cue of this set-back in the sound list speaks for it: U04 "Set-back, water": "The surface closes over. The flood, and a fall off the broken end of the boardwalk into the water.". It stands as named, beside the lines of the kit it reads.
- The set-back "The crossing (the alligator; falling in off the path)": "a reading of the lead's on the stone disc at a set-back, Dec 2, 2026; read by the manager, Dec 2, 2026, 10:03 PM MT" (kit/02-SUBJECT.md, line 314). The reading taken: the line names the tools and the idol, and the disc is neither. At a set-back a disc in the hands stays in the hands; a disc that is down stays where it was set down; a disc out of reach comes back by the rule of messages.returnSeconds, as always, to the place messages.neededLaterNote gives: "The stone disc comes back on the ground in front of the walker, within reach." The step moves nothing. It stands as named, beside the lines of the kit it reads.
- The beats of the things under the water: point 24 (kit/02-SUBJECT.md, lines 484 and 126). The reading taken: ruled, on the line named here: two or three times as the walker wades; the table sets it off by the first wade. Open is only where and when, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.
- The beats of the alligator: "a reading of the table's on the alligator's two cues of the crossing, which the lead ruled on Dec 2, 2026, 10:48 PM MT to stand and to be marked" (kit/02-SUBJECT.md, line 118). The reading taken: the sound list has two cues of the alligator for the crossing, C03 "Alligator breathes out": "A low hiss at the surface. The crossing." and C04 "Alligator bellow": "Deep and far, once, during the crossing.", and the table has one beat of the alligator there, its eyes shining once more as the walker wades. Both cues stand on that one beat; which comes when in the wade stays the builder's. The mark is the table's own, beside the line of the kit it reads.

## Area 3 · The causeway (`causeway`)

States:

- `causeway.flight`: out of the water, on the flight.
- `causeway.vines`: before the thick vines that close the way.
- `causeway.open`: past the cut vines, between the heads (the same place as `causeway.vines`).

What the walker does to move on:

- In `causeway.flight`:
  - `walk` (`causeway.flight:walk`): leads to `causeway.vines`.
- In `causeway.vines`:
  - `cut vines` (`causeway.vines:cut:vines`): leads to `causeway.open`. It asks for machete in a hand. While it is done, the dropped words of the disc wait. Cues: H04 "Machete through air" and H06 "Chops thick vine".
- In `causeway.open`:
  - `walk` (`causeway.open:walk`): leads to `gate.vines`.

The outline here: `climb` (`crossing.shallows:climb`); `walk` (`causeway.flight:walk`); `set down disc` (the hands); `hold machete` (the hands); `cut vines` (`causeway.vines:cut:vines`); `stow machete` (the hands); `pick up disc` (the hands).

Mechanisms:

- Vines that are cut. Set off by `cut vines` (`causeway.vines:cut:vines`). It changes: the thick vines are cut through; the causeway is open. Cue: H07 "Cut vines drop".
- Small reactions. Set off by `walk` (`causeway.flight:walk`). It changes: the snake moves off.

Creature beats:

- The snake, at `walk` (`causeway.flight:walk`): slides off a statue into the water. Cues: C07 "Snake slides over stone" and C08 "Snake slips into the water".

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
  - `cut vines` (`gate.vines:cut:vines`): leads to `gate.socket`. It asks for machete in a hand. While it is done, the dropped words of the disc wait. Cues: H04 "Machete through air" and H06 "Chops thick vine".
- In `gate.socket`:
  - `walk back` (`gate.socket:walk back`): leads to `gate.backCauseway`.
- In `gate.backCauseway`:
  - `walk back` (`gate.backCauseway:walk back`): leads to `gate.backFlight`.
- In `gate.backFlight`:
  - `walk back` (`gate.backFlight:walk back`): leads to `gate.backShallows`.
- In `gate.backShallows`:
  - `take disc` (`gate.backShallows:take:disc`): the walker stays in `gate.backShallows`. It asks for both hands free: what they hold is stowed or set down first. It puts the disc in the hands. Cue: P11 "Stone disc lifted out of the shallows".
  - `climb` (`gate.backShallows:climb`): leads to `gate.backFlight`. Cue: F08 "Climbing out".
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

- Vines that are cut. Set off by `cut vines` (`gate.vines:cut:vines`). It changes: the vines are hacked off the door; the socket is bare. Cue: H07 "Cut vines drop".
- Stone disc, socket and round door. Set off by `fit disc` (`gate.socket:fit:disc`). It changes: the disc is set into the socket and seats there. Cue: M01 "Disc set into the socket".
- Stone disc, socket and round door. Set off by `turn disc` (`gate.fitted:turn:disc`). It changes: with both hands: the disc grinds for as long as the hands turn it; turned home, it locks; then the door opens by itself: the counterweights shift, the door breaks its seal, rolls aside and stops, and it stays open until the idol is taken. If the hands let go before the disc locks, it stays where it was turned to, and the turning is taken up again. Cues: M02 "Disc turning", M03 "Disc locks", M04 "Counterweights shift", M05 "Round door breaks its seal", M06 "Round door rolling" and M07 "Round door stops".

Open points:

- The state `gate.open`: point 5 (kit/02-SUBJECT.md, lines 447 and 471). The reading taken: the round door is at the gate, and the temple inside is one straight line. The kit rules it so.
- The act `turn disc` (`gate.fitted:turn:disc`): point 4 (kit/02-SUBJECT.md, lines 446 and 470). The reading taken: the door rolls to the walker's right going in. The kit rules it so.
- The mechanism "Stone disc, socket and round door": "the lead's reading of Dec 2, 2026, 10:20 PM MT on the turn of the disc, from the order of the cues in the sound list; a reading, and no ruling of the kit" (kit/02-SUBJECT.md, line 245). The reading taken: the turn has a length: the disc is turned until it locks, and a disc let go before that stays where it was turned to. The table has one act for the whole turn; how far the disc is turned is a number for the config in Phase 2. The mark is the table's own, beside the line of the kit it reads.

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
  - `cut rope` (`logrun.sill:cut:rope`): leads to `logrun.cut1`. It asks for machete in a hand. Cues: H04 "Machete through air" and H10 "Cuts a taut rope".
  - `go` (`logrun.sill:go`): leads to `logrun.logs`.
- In `logrun.logs`:
  - `go` (`logrun.logs:go`): leads to `logrun.past`.
- In `logrun.cut1`:
  - `cut rope` (`logrun.cut1:cut:rope`): leads to `logrun.cut2`. It asks for machete in a hand. Cues: H04 "Machete through air" and H10 "Cuts a taut rope".
  - `go` (`logrun.cut1:go`): leads to `logrun.logs1`.
- In `logrun.logs1`:
  - `go` (`logrun.logs1:go`): leads to `logrun.past`.
- In `logrun.cut2`:
  - `cut rope` (`logrun.cut2:cut:rope`): leads to `logrun.cut3`. It asks for machete in a hand. Cues: H04 "Machete through air" and H10 "Cuts a taut rope".
  - `go` (`logrun.cut2:go`): leads to `logrun.logs2`.
- In `logrun.logs2`:
  - `go` (`logrun.logs2:go`): leads to `logrun.past`.
- In `logrun.cut3`:
  - `walk` (`logrun.cut3:walk`): leads to `logrun.past`.
- In `logrun.past`:
  - `walk` (`logrun.past:walk`): leads to `roots.curtains`.

The outline here: `walk` (`gate.open:walk`); `hold machete` (the hands); `hold lantern` (the hands); `cut rope` (`logrun.sill:cut:rope`); `go` (`logrun.cut1:go`); `go` (`logrun.logs1:go`).

Mechanisms:

- Spiked logs on ropes. Set off by `cut rope` (`logrun.sill:cut:rope`), `cut rope` (`logrun.cut1:cut:rope`) and `cut rope` (`logrun.cut2:cut:rope`). It changes: always swinging, each opposite to the one before. cut: one rope is cut and snaps, and its log crashes down, its spikes scraping the stone; it stays down and is walked round; the others swing on. Cues: M10 "Rope snaps", M11 "Log crashes down" and M12 "Spikes scrape stone".
- Spiked logs on ropes. Set off by `go` (`logrun.sill:go`), `go` (`logrun.logs:go`), `go` (`logrun.cut1:go`), `go` (`logrun.logs1:go`), `go` (`logrun.cut2:go`) and `go` (`logrun.logs2:go`). It changes: the logs that still swing pass close by the walker as he goes along the wall. Cue: M09 "Log swings past".
- Flash and set-back. Set off by `caught` (`logrun.logs:caught`), `caught` (`logrun.logs1:caught`) and `caught` (`logrun.logs2:caught`). It changes: the picture flashes; the walker stands on the sill again; the logs that swing swing on, and a cut log stays down.

Set-backs:

- The spiked logs. The cause: a swinging log. Cues: U03 "Set-back, struck" at the flash, U05 "Return" on the return. It gets the walker in `logrun.logs` and puts the walker in `logrun.sill`, at the point [0, 0, -0.6] of `logrun`.
- The spiked logs. The cause: a swinging log. Cues: U03 "Set-back, struck" at the flash, U05 "Return" on the return. It gets the walker in `logrun.logs1` and puts the walker in `logrun.cut1`, at the point [0, 0, -0.6] of `logrun`.
- The spiked logs. The cause: a swinging log. Cues: U03 "Set-back, struck" at the flash, U05 "Return" on the return. It gets the walker in `logrun.logs2` and puts the walker in `logrun.cut2`, at the point [0, 0, -0.6] of `logrun`.

Open points:

- None.

## Area 6 · The hall of roots (`roots`)

States:

- `roots.curtains`: at the near end, the roots hanging over the murals.
- `roots.murals`: the roots cut, the murals uncovered (the same place as `roots.curtains`).
- `roots.thin`: before the thin roots across the hall.
- `roots.webs`: before the webs at the far end.
- `roots.cutWebs`: at the cut webs, the spider whole and up in them (the same place as `roots.webs`).
- `roots.rears`: backed to the near end, the spider reared before a strike (the same place as `roots.curtains`; a preset of its own name starts the world in it, at stop 4 of the area's path, counted from 0).
- `roots.opening`: stepped back, the strike past (the same place as `roots.curtains`).
- `roots.fallen`: the spider fallen (the same place as `roots.curtains`).
- `roots.far`: through the cut webs, at the way on.
- `roots.backInLogRun`: walked back into the far end of the log run, past the logs (in the room of `logrun`; the same place as `logrun.past`).

What the walker does to move on:

- In `roots.curtains`:
  - `cut roots` (`roots.curtains:cut:roots`): leads to `roots.murals`. It asks for machete in a hand. Cues: H04 "Machete through air" and H08 "Cuts a hanging root".
- In `roots.murals`:
  - `light murals` (`roots.murals:light:murals`): the walker stays in `roots.murals`. It asks for lantern in a hand.
  - `walk` (`roots.murals:walk`): leads to `roots.thin`.
- In `roots.curtains`:
  - `walk` (`roots.curtains:walk`): leads to `roots.thin`. Cue: F19 "Pushing through hanging roots and moss".
- In `roots.thin`:
  - `cut thin roots` (`roots.thin:cut:thin roots`): leads to `roots.webs`. It asks for machete in a hand. Cues: H04 "Machete through air" and H08 "Cuts a hanging root".
- In `roots.webs`:
  - `cut webs` (`roots.webs:cut:webs`): leads to `roots.cutWebs`. It asks for machete in a hand. Cues: H04 "Machete through air" and H09 "Cuts web".
- In `roots.cutWebs`:
  - `back` (`roots.cutWebs:back`): leads to `roots.rears`.
- In `roots.rears`:
  - `step back` (`roots.rears:step back`): leads to `roots.opening`. It is a step of the feet, not a place: the two states are one place, and the walk sets it off when the walker's feet have gone the ground of one step (walk.stepLengthM) back, from where they stood as the table came to `roots.rears` or from the farthest forward they have stood there since.
  - `light spider` (`roots.rears:light:spider`): the walker stays in `roots.rears`. It asks for lantern in a hand.
- In `roots.opening`:
  - `hit spider` (`roots.opening:hit:spider`): leads to `roots.rears`. It asks for machete in a hand. It is a hit on the spider; at the last hit it leads to `roots.fallen`. Cues: H04 "Machete through air", H15 "Blade into the spider" and C17 "Spider hurt".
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
- Webs and the spider's drop. Set off by `cut webs` (`roots.webs:cut:webs`). It changes: the webs are cut into and strain; the spider stays up in them, in plain sight, until the walker stands off from the place it lands on, and then drops out of them.
- Flash and set-back. Set off by `caught` (`roots.rears:caught`) and `caught` (`roots.opening:caught`). It changes: the picture flashes; the walker stands at the cut webs; the spider is whole and up in the webs again; hits landed before do not count; what was cut stays cut.
- Small reactions. Set off by `cut roots` (`roots.curtains:cut:roots`) and `walk` (`roots.curtains:walk`). It changes: the bats burst out, once.

Set-backs:

- The spider. The cause: the spider's strike. Cues: U03 "Set-back, struck" at the flash, U05 "Return" on the return. It gets the walker in `roots.rears` and `roots.opening` and puts the walker in `roots.cutWebs`, at the point [0, 0, -25.6] of `roots`.

Creature beats:

- The bats, at `cut roots` (`roots.curtains:cut:roots`) and `walk` (`roots.curtains:walk`): They burst out once, from over the near end of the hall, at the walker's first cut into the hanging roots there (the path stop at z -14.6) or when he passes z -17.0, whichever comes first (cue L11), and leave through the roof holes. Cue: L11 "Bats burst out".
- The bats, as the walker comes to `roots.murals`, `roots.thin`, `roots.webs`, `roots.cutWebs`, `roots.fallen`, `roots.far` and `roots.backInLogRun`: After that one bat now and then crosses high up, in the hall of roots or the log run (cue L12). Cue: L12 "One bat passes".
- The insects, at `light murals` (`roots.murals:light:murals`): are drawn to the lantern when it is held up; drift in the light shafts.
- The spider, as the walker comes to `roots.cutWebs`: drops out of the webs when they are cut into. Cues: C10 "Webs strain overhead" and C11 "Spider lands". The words are the config's; a ruling reads them, under the open points below.
- The spider, at `back` (`roots.cutWebs:back`): comes up the hall after the walker, who backs to the near end by the murals: the fight is there, the walker at z -16.0 and the spider at z -18.5, 2.5 m off, as S08 has it. Cues: C12 "Spider footfalls" and C14 "Spider hiss".
- The spider, as the walker comes to `roots.rears`: rears before each strike. Cue: C15 "Spider rears".
- The spider, at `step back` (`roots.rears:step back`): strikes. Cue: C16 "Spider strikes".
- The spider, at `step back` (`roots.rears:step back`): stands off between a strike and its next rear: it holds low and still, facing the walker. It lasts 2.5 s. Cue: C13 "Spider at rest". Given by the spider's own code, from its body, once each time this begins, which may be before the act or after it; the act gives no cue of it.
- The spider, at `light spider` (`roots.rears:light:spider`): flinches from lantern light. Cue: C18 "Spider flinches from the lantern".
- The spider, as the walker comes to `roots.fallen`: falls after the last hit. Cues: C19 "Spider falls" and C20 "Last twitches".

Open points:

- The mechanism "Webs and the spider's drop" and the beats of the spider: "the manager's rule 10 of `kit/addenda/008-the-layouts-sixth-pass.md`, Dec 3, 2026, on where the spider lands" (kit/02-SUBJECT.md, lines 101 and 292). The reading taken: the manager's rule: no point moves, and the spider lands straight under its rest. It drops when both hold: the webs are cut into, and the walker stands the fight's own distance in the layout or more from the place it lands on, seen from above. Until then it is up in the webs, in plain sight, and the webs strain: the cue of the strain goes off as the table comes to the state of the cut webs, and the cue of the landing goes with the landing. There is no time-out: a walker who stays at the webs waits under a spider that does not drop. After a set-back it drops again not sooner than `walk.build.spiderDropAfterReturnSeconds` after the walker's return, and not before he stands that far off. The distance is tested when the drop starts. The way on stays shut until the spider has fallen. In the build: the table's rows do not change, since the drop lies inside the state of the cut webs; the creature tests the drop and sets off both cues (`src/creatures/spider/`); the hall holds the webs shut for the body until the state of the fallen spider (`src/scenes/`). It stands as named, beside the lines of the kit it reads.
- The beats of the bats: point 23 (kit/02-SUBJECT.md, lines 483 and 136). The reading taken: ruled, on the line named here: the burst comes at the first cut into the hanging roots at the near end or as the walker passes them, whichever comes first, and after it one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.

## Area 7 · The flooded room (`flooded`)

States:

- `flooded.foot`: at the foot of the stair, waist-deep, at the kerb of the pool; no catch holds (made by a preset, it stands at stop 1 of the area's path in `world/layout.json`, counted from 0).
- `flooded.under`: at the kerb, the head under the water; no catch holds (the same place as `flooded.foot`).
- `flooded.under1`: the head still under the water; 1 of the 4 catches holds (the same place as `flooded.foot`).
- `flooded.catch1`: the head up; 1 of the 4 catches holds.
- `flooded.catch2`: the head up; 2 of the 4 catches hold.
- `flooded.catch3`: the head up; 3 of the 4 catches hold.
- `flooded.open`: all 4 catches hold, the far door sunk.

What the walker does to move on:

- In `flooded.foot`:
  - `duck` (`flooded.foot:duck`): leads to `flooded.under`. It is told by the walker's head, not by a place: he stands where both states are, and the walk sets it off when the walker's eyes are below the surface of the water at his feet. Cue: F18 "Bubbles".
- In `flooded.under`:
  - `rise` (`flooded.under:rise`): leads to `flooded.foot`. It is told by the walker's head, not by a place: he stands where both states are, and the walk sets it off when the walker's eyes are at the surface of the water at his feet or above it, or when he stands in no water.
- In `flooded.under1`:
  - `rise` (`flooded.under1:rise`): leads to `flooded.catch1`. It is told by the walker's head, not by a place: he stands where both states are, and the walk sets it off when the walker's eyes are at the surface of the water at his feet or above it, or when he stands in no water.
- In `flooded.under`:
  - `pull ring 1` (`flooded.under:pull:ring 1`): leads to `flooded.under1`. It is in its turn. Cues: M13 "Ring grabbed", M18 "Ring pulled under water" and M15 "Ring let go".
- In `flooded.foot`:
  - `pull ring 2` (`flooded.foot:pull:ring 2`): the walker stays in `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
  - `pull ring 3` (`flooded.foot:pull:ring 3`): the walker stays in `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
  - `pull ring 4` (`flooded.foot:pull:ring 4`): the walker stays in `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
- In `flooded.catch1`:
  - `pull ring 2` (`flooded.catch1:pull:ring 2`): leads to `flooded.catch2`. It is in its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
- In `flooded.under1`:
  - `pull ring 1` (`flooded.under1:pull:ring 1`): leads to `flooded.under`. It is out of its turn. Cues: M13 "Ring grabbed", M18 "Ring pulled under water" and M15 "Ring let go".
- In `flooded.catch1`:
  - `pull ring 3` (`flooded.catch1:pull:ring 3`): leads to `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
  - `pull ring 4` (`flooded.catch1:pull:ring 4`): leads to `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
- In `flooded.catch2`:
  - `pull ring 3` (`flooded.catch2:pull:ring 3`): leads to `flooded.catch3`. It is in its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
  - `pull ring 1` (`flooded.catch2:pull:ring 1`): leads to `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M18 "Ring pulled under water" and M15 "Ring let go".
  - `pull ring 2` (`flooded.catch2:pull:ring 2`): leads to `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
  - `pull ring 4` (`flooded.catch2:pull:ring 4`): leads to `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
- In `flooded.catch3`:
  - `pull ring 4` (`flooded.catch3:pull:ring 4`): leads to `flooded.open`. It is in its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
  - `pull ring 1` (`flooded.catch3:pull:ring 1`): leads to `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M18 "Ring pulled under water" and M15 "Ring let go".
  - `pull ring 2` (`flooded.catch3:pull:ring 2`): leads to `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
  - `pull ring 3` (`flooded.catch3:pull:ring 3`): leads to `flooded.foot`. It is out of its turn. Cues: M13 "Ring grabbed", M14 "Ring pulled" and M15 "Ring let go".
- In `flooded.foot`:
  - `turn aside` (`flooded.foot:turn aside`): leads to `sideroom.cellFoot`.
- In `flooded.catch1`:
  - `turn aside` (`flooded.catch1:turn aside`): leads to `sideroom.cellCatch1`.
- In `flooded.catch2`:
  - `turn aside` (`flooded.catch2:turn aside`): leads to `sideroom.cellCatch2`.
- In `flooded.catch3`:
  - `turn aside` (`flooded.catch3:turn aside`): leads to `sideroom.cellCatch3`.
- In `flooded.open`:
  - `turn aside` (`flooded.open:turn aside`): leads to `sideroom.cell`.
  - `walk` (`flooded.open:walk`): leads to `heart.chamber`.

The outline here: `walk` (`roots.far:walk`); `stow lantern` (the hands); `duck` (`flooded.foot:duck`); `pull ring 1` (`flooded.under:pull:ring 1`); `rise` (`flooded.under1:rise`); `pull ring 2` (`flooded.catch1:pull:ring 2`); `pull ring 3` (`flooded.catch2:pull:ring 3`); `pull ring 4` (`flooded.catch3:pull:ring 4`).

Mechanisms:

- Head under the water. Set off by `duck` (`flooded.foot:duck`). It changes: the view goes to the world under the surface; the ring on the sunken head is found.
- Head under the water. Set off by `rise` (`flooded.under:rise`) and `rise` (`flooded.under1:rise`). It changes: the head comes up: water streams off, and the view and the air of the room come back.
- Ring heads and the far door. Set off by `pull ring 1` (`flooded.under:pull:ring 1`), `pull ring 2` (`flooded.catch1:pull:ring 2`), `pull ring 3` (`flooded.catch2:pull:ring 3`) and `pull ring 4` (`flooded.catch3:pull:ring 4`). It changes: a ring pulled in its turn drops its catch, and the catch holds: the count of catches that hold goes up by one. The ring runs back into its head when the hand lets go. ring 1: "Ring under the surface"; ring 2: "Ring, right wall far head (half in the water)"; ring 3: "Ring, back wall right head"; ring 4: "Ring, back wall left head". Cue: M16 "Right ring".
- Ring heads and the far door. Set off by `pull ring 2` (`flooded.foot:pull:ring 2`), `pull ring 3` (`flooded.foot:pull:ring 3`), `pull ring 4` (`flooded.foot:pull:ring 4`), `pull ring 1` (`flooded.under1:pull:ring 1`), `pull ring 3` (`flooded.catch1:pull:ring 3`), `pull ring 4` (`flooded.catch1:pull:ring 4`), `pull ring 1` (`flooded.catch2:pull:ring 1`), `pull ring 2` (`flooded.catch2:pull:ring 2`), `pull ring 4` (`flooded.catch2:pull:ring 4`), `pull ring 1` (`flooded.catch3:pull:ring 1`), `pull ring 2` (`flooded.catch3:pull:ring 2`) and `pull ring 3` (`flooded.catch3:pull:ring 3`). It changes: a ring pulled out of its turn lets every catch go at once: the count is none again, and the next right ring is the first. The ring runs back into its head when the hand lets go. No flash, no set-back, no message. Its cue is heard muffled while the walker's head is under the water: by where his head is, and not by where the ring hangs (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md). Cue: M17 "Wrong order".
- Ring heads and the far door. Set off by `pull ring 4` (`flooded.catch3:pull:ring 4`). It changes: when the last catch holds, the far door sinks into the floor and stays down, and water sluices over its top once it is under the surface. It takes 2 s. Cue: M19 "Far door opens".
- Small reactions. Set off by `duck` (`flooded.foot:duck`). It changes: the school of fish turns and scatters from the hand.

Creature beats:

- The small fish, at `duck` (`flooded.foot:duck`): one school turns together under the surface and scatters from the walker's hand. Cue: C09 "Small fish scatter".

Open points:

- The act `pull ring 1` (`flooded.under:pull:ring 1`) and the mechanism "Ring heads and the far door": point 3 (kit/02-SUBJECT.md, lines 445 and 469). The reading taken: 4 rings; the table takes their turn from the order of the stops of the path in world/layout.json, which stands for the order the murals show. Nothing in the table asks that the murals were uncovered first. The kit leaves it open; this reading is the table's.
- An act out of its turn (`pull`) and the mechanism "Ring heads and the far door": "the manager's call on a ring pulled out of its turn, Dec 2, 2026, 10:03 PM MT, as the lead passed it on, and inside it the lead's ruling of 10:05 PM MT on the ring let go" (kit/02-SUBJECT.md, lines 102 and 106). The reading taken: the manager's call: a ring pulled in its turn drops its catch, and the catch holds. A ring pulled out of its turn lets every catch go at once, and the order starts again from the first ring. Nothing else happens: no flash, no set-back, no message. A right ring answers with its catch, so a walker who never read the murals still gets through by trying, and nobody is stuck. The lead's ruling inside it: a ring runs back into its head when the hand lets go, right or wrong; what a right pull leaves behind is its catch, so the state of the room is the count of catches that hold. It stands as named, beside the lines of the kit it reads.
- The mechanism "Ring heads and the far door": "the manager's call on the far door, Dec 2, 2026, 10:26 PM MT, as the lead passed it on" (kit/02-SUBJECT.md, line 102). The reading taken: the cue's words follow the layout. world/layout.json has "Travel: sinks 2.6 m into the floor when the rings are pulled in order", and the sound list has M19 "Far door opens": "The slab sinks into the floor, and water sluices over its top once it is under the surface.", the manager's words for the cue, which the list holds since addendum 007 (rule 14). The row stays, set off when the last catch holds. It stands as named, beside the lines of the kit it reads.

## Area 7a · Side room (optional) (`sideroom`)

States:

- `sideroom.cellFoot`: up the steps, out of the water, in the cell, come from `flooded.foot`.
- `sideroom.readFoot`: the journal read to its last page, come from `flooded.foot`.
- `sideroom.cellCatch1`: up the steps, out of the water, in the cell, come from `flooded.catch1`.
- `sideroom.readCatch1`: the journal read to its last page, come from `flooded.catch1`.
- `sideroom.cellCatch2`: up the steps, out of the water, in the cell, come from `flooded.catch2`.
- `sideroom.readCatch2`: the journal read to its last page, come from `flooded.catch2`.
- `sideroom.cellCatch3`: up the steps, out of the water, in the cell, come from `flooded.catch3`.
- `sideroom.readCatch3`: the journal read to its last page, come from `flooded.catch3`.
- `sideroom.cell`: up the steps, out of the water, in the cell (made by a preset, it stands at stop 1 of the area's path in `world/layout.json`, counted from 0).
- `sideroom.read`: the journal read to its last page.

What the walker does to move on:

- In `sideroom.cellFoot`:
  - `read journal` (`sideroom.cellFoot:read:journal`): leads to `sideroom.readFoot`.
  - `walk back` (`sideroom.cellFoot:walk back`): leads to `flooded.foot`.
- In `sideroom.readFoot`:
  - `walk back` (`sideroom.readFoot:walk back`): leads to `flooded.foot`.
- In `sideroom.cellCatch1`:
  - `read journal` (`sideroom.cellCatch1:read:journal`): leads to `sideroom.readCatch1`.
  - `walk back` (`sideroom.cellCatch1:walk back`): leads to `flooded.catch1`.
- In `sideroom.readCatch1`:
  - `walk back` (`sideroom.readCatch1:walk back`): leads to `flooded.catch1`.
- In `sideroom.cellCatch2`:
  - `read journal` (`sideroom.cellCatch2:read:journal`): leads to `sideroom.readCatch2`.
  - `walk back` (`sideroom.cellCatch2:walk back`): leads to `flooded.catch2`.
- In `sideroom.readCatch2`:
  - `walk back` (`sideroom.readCatch2:walk back`): leads to `flooded.catch2`.
- In `sideroom.cellCatch3`:
  - `read journal` (`sideroom.cellCatch3:read:journal`): leads to `sideroom.readCatch3`.
  - `walk back` (`sideroom.cellCatch3:walk back`): leads to `flooded.catch3`.
- In `sideroom.readCatch3`:
  - `walk back` (`sideroom.readCatch3:walk back`): leads to `flooded.catch3`.
- In `sideroom.cell`:
  - `read journal` (`sideroom.cell:read:journal`): leads to `sideroom.read`.
  - `walk back` (`sideroom.cell:walk back`): leads to `flooded.open`.
- In `sideroom.read`:
  - `walk back` (`sideroom.read:walk back`): leads to `flooded.open`.

The outline here: `turn aside` (`flooded.open:turn aside`); `read journal` (`sideroom.cell:read:journal`); `walk back` (`sideroom.read:walk back`). This side way may be left out: `turn aside`; `read journal`; `walk back`.

Mechanisms:

- Loose things. Set off by `read journal` (`sideroom.cellFoot:read:journal`), `read journal` (`sideroom.cellCatch1:read:journal`), `read journal` (`sideroom.cellCatch2:read:journal`), `read journal` (`sideroom.cellCatch3:read:journal`) and `read journal` (`sideroom.cell:read:journal`). It changes: the journal is picked up and read; its pages turn; it has no pick-up message. Cues: P06 "Journal picked up" and P07 "Journal pages turn".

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
  - `cut roots` (`heart.altar:cut:roots`): leads to `heart.freed`. It asks for machete in a hand. Cues: H04 "Machete through air" and H08 "Cuts a hanging root".
- In `heart.freed`:
  - `take idol` (`heart.freed:take:idol`): leads to `escape.altar`. It puts the idol in the hand. Cue: P14 "Idol lifted free".

The outline here: `walk` (`flooded.open:walk`); `walk` (`heart.chamber:walk`); `cut roots` (`heart.altar:cut:roots`).

Mechanisms:

- Idol and the flood. Set off by `cut roots` (`heart.altar:cut:roots`). It changes: the roots round the idol are cut away: their fibres creak and part, and the idol is free to take. Cue: P13 "Roots let go of the idol".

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
  - `run` (`escape.heart:run`): leads to `escape.farDoor`. It is the passing of the line through a set-back point, across the way, going out: the walk sets it off from where the walker's feet are.
- In `escape.farDoor`:
  - `run` (`escape.farDoor:run`): leads to `escape.flooded`.
- In `escape.flooded`:
  - `run` (`escape.flooded:run`): leads to `escape.stairTop`. It is the passing of the line through a set-back point, across the way, going out: the walk sets it off from where the walker's feet are.
- In `escape.stairTop`:
  - `run` (`escape.stairTop:run`): leads to `escape.roots`.
- In `escape.roots`:
  - `run` (`escape.roots:run`): leads to `escape.hallDoor`. It is the passing of the line through a set-back point, across the way, going out: the walk sets it off from where the walker's feet are.
- In `escape.hallDoor`:
  - `run` (`escape.hallDoor:run`): leads to `escape.logrun`.
- In `escape.logrun`:
  - `squeeze through gap` (`escape.logrun:squeeze through:gap`): leads to `escape.forecourt`.
- In `escape.forecourt`:
  - `run` (`escape.forecourt:run`): leads to `escape.flight`.
- In `escape.flight`:
  - `board boat` (`escape.flight:board:boat`): leads to `escape.boat`. Cues: B05 "Stepping into the boat" and F01 "Boat deck".
- In `escape.boat`:
  - `look back` (`escape.boat:look back`): leads to `escape.away`. It asks for idol in a hand.
- In `escape.farDoor`:
  - `turn back` (`escape.farDoor:turn back`): leads to `escape.behindFarDoor`. It is the passing of the line through a set-back point, across the way, going back: the walk sets it off from where the walker's feet are.
- In `escape.flooded`:
  - `turn back` (`escape.flooded:turn back`): leads to `escape.behindFarDoor`. It is the passing of the line through a set-back point, across the way, going back: the walk sets it off from where the walker's feet are.
- In `escape.behindFarDoor`:
  - `run` (`escape.behindFarDoor:run`): leads to `escape.farDoor`. It is the passing of the line through a set-back point, across the way, going out: the walk sets it off from where the walker's feet are.
- In `escape.stairTop`:
  - `turn back` (`escape.stairTop:turn back`): leads to `escape.behindStairTop`. It is the passing of the line through a set-back point, across the way, going back: the walk sets it off from where the walker's feet are.
- In `escape.roots`:
  - `turn back` (`escape.roots:turn back`): leads to `escape.behindStairTop`. It is the passing of the line through a set-back point, across the way, going back: the walk sets it off from where the walker's feet are.
- In `escape.behindStairTop`:
  - `run` (`escape.behindStairTop:run`): leads to `escape.stairTop`. It is the passing of the line through a set-back point, across the way, going out: the walk sets it off from where the walker's feet are.
- In `escape.hallDoor`:
  - `turn back` (`escape.hallDoor:turn back`): leads to `escape.behindHallDoor`. It is the passing of the line through a set-back point, across the way, going back: the walk sets it off from where the walker's feet are.
- In `escape.logrun`:
  - `turn back` (`escape.logrun:turn back`): leads to `escape.behindHallDoor`. It is the passing of the line through a set-back point, across the way, going back: the walk sets it off from where the walker's feet are.
- In `escape.behindHallDoor`:
  - `run` (`escape.behindHallDoor:run`): leads to `escape.hallDoor`. It is the passing of the line through a set-back point, across the way, going out: the walk sets it off from where the walker's feet are.

The outline here: `stow machete` (the hands); `take idol` (`heart.freed:take:idol`); `run` (`escape.altar:run`); `run` (`escape.heart:run`); `run` (`escape.farDoor:run`); `run` (`escape.flooded:run`); `run` (`escape.stairTop:run`); `run` (`escape.roots:run`); `run` (`escape.hallDoor:run`); `squeeze through gap` (`escape.logrun:squeeze through:gap`); `run` (`escape.forecourt:run`); `board boat` (`escape.flight:board:boat`); `look back` (`escape.boat:look back`).

Mechanisms:

- Idol and the flood. Set off by `take idol` (`heart.freed:take:idol`). It changes: the idol is lifted out; one deep shock goes through the stone; the tree groans, roots tear at the walls, water bursts in through the seams and starts to rise. Cues: E02 "The chamber answers", E01 "The tree groans", E03 "Roots tear at the walls" and E04 "Water bursts through a seam".
- Collapse, sinking and the wave. Set off by `run` (`escape.altar:run`), `run` (`escape.heart:run`), `run` (`escape.farDoor:run`), `run` (`escape.flooded:run`), `run` (`escape.stairTop:run`), `run` (`escape.roots:run`) and `run` (`escape.hallDoor:run`). It changes: room by room as the walker runs: blocks fall and break on the floor or drop into the water, small debris patters down, roots whip and snap overhead, the building shudders. Nothing that falls lands on the walker. The world gives the cue of what a block meets, at the place of contact. Cues: E06 "Block falls and breaks on the floor", E07 "Block falls into water", E09 "Small debris patters down", E10 "Roots whip and snap overhead" and E11 "Shudder". Given by the unit's system, each at the tick and the place of an event of its own, as often as it happens; the act gives none.
- Collapse, sinking and the wave. Set off by `run` (`escape.farDoor:run`). It changes: the flooded room climbs to chest-deep.
- Collapse, sinking and the wave. Set off by `run` (`escape.stairTop:run`). It changes: the hall of roots comes down: its roof breaks open, and its blocks fall. It takes 1.2 s. Cue: E08 "Roof breaks open".
- Collapse, sinking and the wave. Set off by `run` (`escape.stairTop:run`). It changes: a torrent through a wall of the hall may hit the walker; no state of the walk changes. Cue: E05 "A wall gives way to water".
- Stone disc, socket and round door. Set off by `run` (`escape.hallDoor:run`). It changes: the door follows the walker: it rolls as he comes down the log run, and is at its last gap as he reaches it; it never shuts him in. Cue: M06 "Round door rolling".
- Stone disc, socket and round door. Set off by `squeeze through gap` (`escape.logrun:squeeze through:gap`). It changes: the door slams shut behind the walker, and never opens again. Cue: M08 "Round door slams shut".
- Collapse, sinking and the wave. Set off by `squeeze through gap` (`escape.logrun:squeeze through:gap`). It changes: outside, the temple sinks behind the walker until only the crown of the tree shows. Cue: E12 "The temple sinks".
- Collapse, sinking and the wave. Set off by `run` (`escape.forecourt:run`). It changes: giant air bubbles break the surface where the temple went down. Cue: E13 "Giant air bubbles break the surface".
- Collapse, sinking and the wave. Set off by `board boat` (`escape.flight:board:boat`). It changes: the water turns and carries the boat off from the flight, and one wave is born at the round door and rolls out after it, over the causeway and through the trees. Cue: E14 "The wave". Given when it happens, after the act, by the unit's system.
- Collapse, sinking and the wave. Set off by `board boat` (`escape.flight:board:boat`). It changes: the wave's front reaches the temple-side end of the boat: the hull lifts and knocks. Cue: E15 "Wave reaches the boat". Given when it happens, after the act, by the unit's system.
- Collapse, sinking and the wave. Set off by `board boat` (`escape.flight:board:boat`). It changes: the wave has passed the boat: the last bubbles rise as the water settles. Cue: E16 "Last bubbles". Given when it happens, after the act, by the unit's system.
- Flash and set-back. Set off by `caught` (`escape.heart:caught`), `caught` (`escape.flooded:caught`), `caught` (`escape.behindFarDoor:caught`), `caught` (`escape.roots:caught`), `caught` (`escape.behindStairTop:caught`), `caught` (`escape.logrun:caught`) and `caught` (`escape.behindHallDoor:caught`). It changes: the picture flashes; the walker stands at the point of the room furthest toward the way out that he has come into, the idol in the hand; that room's water starts again; what he did stays done.

Set-backs:

- The rising water in the heart. The cause: the rising water in the escape: the heart. Cues: U04 "Set-back, water" at the flash, U05 "Return" on the return. It gets the walker in `escape.heart` and puts the walker in `escape.altar`, at the point [-0.1, -1, -45.9] of `heart`.
- The rising water in the flooded room. The cause: the rising water in the escape: the flooded room. Cues: U04 "Set-back, water" at the flash, U05 "Return" on the return. It gets the walker in `escape.flooded` and `escape.behindFarDoor` and puts the walker in `escape.farDoor`, at the point [0, -2.2, -38.95] of `flooded`.
- The rising water in the hall of roots. The cause: the rising water in the escape: the hall of roots. Cues: U04 "Set-back, water" at the flash, U05 "Return" on the return. It gets the walker in `escape.roots` and `escape.behindStairTop` and puts the walker in `escape.stairTop`, at the point [0, 0, -28.6] of `roots`.
- The rising water in the log run. The cause: the rising water in the escape: the log run. Cues: U04 "Set-back, water" at the flash, U05 "Return" on the return. It gets the walker in `escape.logrun` and `escape.behindHallDoor` and puts the walker in `escape.hallDoor`, at the point [0, 0, -13] of `logrun`.

Pick-up messages:

- `idol.dropped`, "Pick up the idol." It shows: let go outside the round door and down for messages.dropSeconds, above the thing; once more, at reading distance, beyond messages.dropFarM. It clears: picked up. Under the water of the escape it shows no words and is back in the hand after messages.returnSeconds.

Creature beats:

- The alligator, as the walker comes to `escape.boat`: in the escape two alligators, the big one and one more (the two pairs of eyes of S14), scatter from the wave in the water of the crossing as the boat passes (cue C05); the 3 or 4 dark shapes in the wave are logs and wreckage, not animals. In that state it begins later: both lie at their rests until the wave is in sight from the boat (kit/addenda/009-the-layouts-seventh-pass.md, rule 9). They make off, and the cue falls, when it has come in sight: when the boat has gone 10.5 m along its line (walk.build.scatter.startBoatM; src/walk/scatter.ts refuses a start that lies before the first metre at which the wave is in sight). The two keep their timetable in the boat's metres, so a tuned boat speed moves their speeds with it: at units.escape.build.boatSpeedMps, 1.3 m/s, the second animal makes off at 2.67 m/s and the big one at 2.85 m/s. Cue: C05 "Alligators thrash away". The words are the config's; a ruling reads them, under the open points below.
- The fireflies, as the walker comes to `escape.boat`: the same words as in area 1.
- The bats, as the walker comes to `escape.roots` and `escape.logrun`: the same words as in area 6. Cue: L12 "One bat passes".

Open points:

- The state `escape.logrun`: point 6 (kit/02-SUBJECT.md, lines 448 and 472). The reading taken: the escape passes through the log run; the logs are not a trap. The kit rules it so.
- The state `escape.flight`: point 12 (kit/02-SUBJECT.md, lines 454 and 475). The reading taken: the boat waits at the foot of the causeway flight. The kit rules it so.
- The mechanism "Collapse, sinking and the wave": "a reading of the table's on where a part of the collapse falls" (kit/02-SUBJECT.md, line 105). The reading taken: the line named here gives the order and names no state for this part; the table takes the nearest: what falls goes with every run inside the temple, from the altar to the round door. The mark is the table's own, beside the line of the kit it reads.
- The mechanism "Collapse, sinking and the wave": "the manager's call on the torrent of the escape, Dec 2, 2026, 9:31 PM MT, as the lead passed it on" (kit/02-SUBJECT.md, lines 311 and 368). The reading taken: The torrent may hit the walker. It is no set-back, and the world moves neither the walker's body nor the view for it. It stands as named, beside the lines of the kit it reads.
- The mechanism "Collapse, sinking and the wave": "a reading of the table's on where a part of the collapse falls" (kit/02-SUBJECT.md, line 105). The reading taken: the line named here gives the order and names no state for this part; the table takes the nearest: the bubbles follow the sinking as the walker runs down the causeway to the boat. The mark is the table's own, beside the line of the kit it reads.
- The beats of the alligator: point 18 (kit/02-SUBJECT.md, lines 460 and 481). The reading taken: two alligators scatter: the big one and one more; the dark shapes in the wave are logs and wreckage. The kit rules it so.
- The beats of the bats: point 23 (kit/02-SUBJECT.md, lines 483 and 136). The reading taken: ruled, on the line named here: after the burst one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.

## Acts that change no state

These rows are a kind of their own. Each is an act of the walker's that the world answers and that leaves the state as it was: the step of the table gives the walker back unchanged, with the cues. Where the cue depends on what a thing meets, the row names every cue, and the world gives the one of what was met, at the place of contact. No state of the table holds a ground kind.

- `let go disc` (`free:let go:disc`): the hands let go of the disc before it locks: the grinding ends, and the disc comes to rest where it was turned to. A disc let go in the socket before it was turned at all gives no cue (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md). It holds in `gate.fitted`; `world/inventory.json` has it as "Stone disc, socket and round door". It asks for the disc in the socket, turned some way by both hands and not yet locked. What answers, in the kit's words (kit/02-SUBJECT.md, line 234: "The round door rolls aside"). Cue: M20 "Disc comes to rest". The state stays as it was.
- `close journal` (`free:close:journal`): the journal is shut. It holds in `sideroom.readFoot`, `sideroom.readCatch1`, `sideroom.readCatch2`, `sideroom.readCatch3` and `sideroom.read`; `world/inventory.json` has it as "Loose things". It asks for the journal in a hand, open. What answers, in the kit's words (kit/02-SUBJECT.md, line 237: "Pages turn. Its last page warns against taking the idol"). Cue: P08 "Journal closed". The state stays as it was.
- `pick up old tools` (`free:pick up:old tools`): one of the old iron tools of the camp is picked up. It holds in `sideroom.cellFoot`, `sideroom.cellCatch1`, `sideroom.cellCatch2`, `sideroom.cellCatch3`, `sideroom.cell`, `sideroom.readFoot`, `sideroom.readCatch1`, `sideroom.readCatch2`, `sideroom.readCatch3` and `sideroom.read`; `world/inventory.json` has it as "Loose things". It asks for a free hand. What answers, in the kit's words (kit/02-SUBJECT.md, line 246: "Things the walker does not need can be picked up, carried, dropped and thrown. They fall, roll, float or break like the real thing at its real weight, on the fixed clock (`kit/05-ARCHITECTURE.md`, Determinism)."). Cue: P09 "Old iron tools". The state stays as it was.
- `drop old tools` (`free:drop:old tools`): an old iron tool is dropped or put down. It holds in `sideroom.cellFoot`, `sideroom.cellCatch1`, `sideroom.cellCatch2`, `sideroom.cellCatch3`, `sideroom.cell`, `sideroom.readFoot`, `sideroom.readCatch1`, `sideroom.readCatch2`, `sideroom.readCatch3` and `sideroom.read`; `world/inventory.json` has it as "Loose things". It asks for an old tool in a hand. What answers, in the kit's words (kit/02-SUBJECT.md, line 246: "Things the walker does not need can be picked up, carried, dropped and thrown. They fall, roll, float or break like the real thing at its real weight, on the fixed clock (`kit/05-ARCHITECTURE.md`, Determinism)."). Cue: P09 "Old iron tools". The state stays as it was.
- `shift bones` (`free:shift:bones`): the bones are touched and shift. It holds in `sideroom.cellFoot`, `sideroom.cellCatch1`, `sideroom.cellCatch2`, `sideroom.cellCatch3`, `sideroom.cell`, `sideroom.readFoot`, `sideroom.readCatch1`, `sideroom.readCatch2`, `sideroom.readCatch3` and `sideroom.read`; `world/inventory.json` has it as "Loose things". It asks for a hand, or a thing in it. What answers, in the kit's words (kit/02-SUBJECT.md, line 246: "Things the walker does not need can be picked up, carried, dropped and thrown. They fall, roll, float or break like the real thing at its real weight, on the fixed clock (`kit/05-ARCHITECTURE.md`, Determinism)."). Cue: P10 "Bones shift". The state stays as it was.
- `pick up stone` (`free:pick up:stone`): a loose stone is picked up and carried. It holds in every state; `world/inventory.json` has it as "Loose things". It asks for a free hand, and a loose stone within reach. What answers, in the kit's words (kit/02-SUBJECT.md, line 239: "A stone can be thrown in the water, and ripples spread where it lands"). Cue: P01 "Loose stone picked up". The state stays as it was.
- `throw stone` (`free:throw:stone`): a stone in the hand is thrown or dropped, and lands. The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind. It holds in every state; `world/inventory.json` has it as "Loose things". It asks for a loose stone in a hand. What answers, in the kit's words (kit/02-SUBJECT.md, line 246: "Things the walker does not need can be picked up, carried, dropped and thrown. They fall, roll, float or break like the real thing at its real weight, on the fixed clock (`kit/05-ARCHITECTURE.md`, Determinism)."). By what is met: water, P02 "Stone lands in water"; stone, P03 "Stone hits stone and skitters"; wood, P04 "Stone hits wood"; mud, P05 "Stone lands in mud"; reeds at the waterside, or leaf litter in the hall of roots and the heart, P18 "Something lands in reeds or leaf litter". The state stays as it was.
- `swing machete` (`free:swing:machete`): the machete is swung at the air, at a wall, at wood, at water or at the reeds by the waterside; a held tool stops at stone, wood and water as the real one would. Nothing that bars the way is cut by it. The world has no bare earth, so a swing into earth has no cue: the mud under the shallows goes with the water (addendum 006, rule 12). The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind. It holds in every state. It asks for the machete in a hand. What answers, in the kit's words (kit/02-SUBJECT.md, line 229: "Cut pieces fall, and float where there is water. A cut rope drops its log"). Cue: H04 "Machete through air". By what is met: reeds, H11 "Cuts reeds"; stone, H12 "Blade on stone"; wood, H13 "Blade bites wood"; water, or the shallows and the soft mud under them, H14 "Blade through water". The state stays as it was.
- `step` (`free:step`): the walker steps, wades or runs where he stands, and comes to no other state. The same cues go with the steps of every act that leads on. The walk gives the cue itself, one for every walk.stepLengthM of ground his own moving covers, from the place of his feet. The surface under him picks it: water as deep as walk.build.wadeFullDepthM or deeper by its depth at his feet, and a floor by the ground kind it names; on a floor that names none a step has no cue. It holds in every state. It asks for nothing. What answers, in the kit's words (kit/02-SUBJECT.md, line 233: "Ring ripples spread, duckweed and leaves part and drift, things brush past under the water"). By what is met: the boat's deck, F01 "Boat deck"; old planks, F02 "Old planks"; a plank that takes his weight, F03 "Plank creaks"; mud and shallows, F04 "Mud and shallows"; water, waist-deep, F06 "Wading, waist-deep"; water, chest-deep, in the escape, F07 "Wading fast, chest-deep"; wet stone, F09 "Wet stone"; stone under a skin of water, F10 "Stone under a skin of water"; stone with leaf litter and roots, F11 "Stone with leaf litter and roots"; wet stone, running, in the escape, F12 "Running on wet stone". The state stays as it was.
- `head under` (`free:head under`): the walker's head goes under the surface of the water he stands in: his eyes are below it. The walk gives the cue itself, once each time, from the place of his head. It holds in every state. It asks for nothing. What answers, in the kit's words (kit/02-SUBJECT.md, line 236: "The view changes to green murk lit from above, with small fish, sunken statues and glints of gold"). Cue: F15 "Head goes under". The state stays as it was.
- `head up` (`free:head up`): the walker's head comes up again: his eyes stand walk.headUnderBandM over the surface, or he stands in no water. The walk gives the cue itself, once each time, from the place of his head. A set-back gives neither cue of the head: its own cues sound. It holds in every state. It asks for nothing. What answers, in the kit's words (kit/02-SUBJECT.md, line 236: "The view changes to green murk lit from above, with small fish, sunken statues and glints of gold"). Cue: F16 "Head comes up". The state stays as it was.
- `hand through water` (`free:hand through:water`): a hand is drawn through the water; ripples spread from it. It holds in `crossing.climb`, `crossing.water`, `crossing.shallows`, `causeway.flight`, `gate.backShallows`, `gate.backFlight`, `flooded.foot`, `flooded.under`, `flooded.under1`, `flooded.catch1`, `flooded.catch2`, `flooded.catch3`, `flooded.open`, `sideroom.cellFoot`, `sideroom.cellCatch1`, `sideroom.cellCatch2`, `sideroom.cellCatch3`, `sideroom.cell`, `heart.chamber`, `escape.altar`, `escape.heart`, `escape.farDoor`, `escape.flooded`, `escape.behindFarDoor`, `escape.stairTop`, `escape.roots`, `escape.behindStairTop`, `escape.hallDoor`, `escape.logrun` and `escape.behindHallDoor`. It asks for a hand, with or without a thing in it. What answers, in the kit's words (kit/02-SUBJECT.md, line 233: "Ring ripples spread, duckweed and leaves part and drift, things brush past under the water"). Cue: F17 "Hand through water". The state stays as it was.

The hand inputs and their cues. What an input does to the walker's hands is told above, under the things the walker carries; these lines name what sounds:

- `hold machete`: drawn out of the sheath. Cue: H02 "Machete out of the sheath".
- `stow machete`: into the sheath. Cue: H03 "Machete into the sheath".
- `hold lantern`: unclipped from the belt and held up. Wherever it is held up outside, in the hall of roots or in the heart, a small swarm of moths and gnats gathers at the glass within 3 seconds and circles it, lit by it; the bed of the swarm comes up and dies away with it, on the lantern. While the swarm is at the glass, now and then and not more than once in 30 seconds, one moth flies into the glass and taps it. It is the same from the moment the lantern is taken up into a hand by any other act. Three working picks, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md: "outside" is every area under the sky; the taps come at uneven gaps drawn from the seed, none of them shorter than 30 seconds; and a lantern set down alight loses its swarm as one clipped to the belt does. Cue: H22 "Lantern unclipped". By what is met: held up outside, in the hall of roots or in the heart: the swarm at the glass, A08 "Insects at the lantern" (within 3 s); the swarm at the glass: one moth taps it, now and then, L09 "Moth taps the lantern glass" (at least 30 s between two).
- `stow lantern`: clipped to the belt; the swarm at the glass thins away, and its bed dies away with it. Cue: H21 "Lantern clipped to the belt".
- `set down machete`: the machete meets what it is put or let fall on. The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind. By what is met: wood, H16 "Machete dropped on wood"; stone, H17 "Machete dropped on stone"; water, H18 "Machete dropped into water"; soft mud under a skin of water, by the causeway steps: told by the place and not by the water's depth (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md), H27 "Tool set down or dropped in mud and shallows"; reeds at the waterside, or leaf litter in the hall of roots and the heart, P18 "Something lands in reeds or leaf litter".
- `set down lantern`: the lantern meets what it is put or let fall on. The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind. Set down alight, it loses the swarm at its glass as one clipped to the belt does (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md). By what is met: wood, H24 "Lantern set down or dropped on wood"; stone, H25 "Lantern set down or dropped on stone"; water: in the crossing and the flooded room, and in every other water (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md), H26 "Lantern set down or dropped into water"; soft mud under a skin of water, by the causeway steps: told by the place and not by the water's depth (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md), H27 "Tool set down or dropped in mud and shallows"; reeds at the waterside, or leaf litter in the hall of roots and the heart, P18 "Something lands in reeds or leaf litter".
- `set down disc`: the disc meets what it is put or let fall on. The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind. By what is met: stone or wood, and the reeds or the leaf litter that lie over them (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md), P12 "Stone disc knocks"; water: the shallows, the crossing and the water of the escape, P16 "Heavy stone thing dropped into water".
- `set down idol`: the idol meets what it is put or let fall on. The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind. By what is met: stone, or wood, the boat's or any other, and the reeds or the leaf litter that lie over them (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md), P15 "Idol set down or dropped on stone"; water: the shallows, the crossing and the water of the escape, P16 "Heavy stone thing dropped into water".
- `lose machete`: the machete meets what it is put or let fall on. The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind. By what is met: wood, H16 "Machete dropped on wood"; stone, H17 "Machete dropped on stone"; water, H18 "Machete dropped into water"; soft mud under a skin of water, by the causeway steps: told by the place and not by the water's depth (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md), H27 "Tool set down or dropped in mud and shallows"; reeds at the waterside, or leaf litter in the hall of roots and the heart, P18 "Something lands in reeds or leaf litter".
- `lose lantern`: the lantern meets what it is put or let fall on. The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind. Set down alight, it loses the swarm at its glass as one clipped to the belt does (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md). By what is met: wood, H24 "Lantern set down or dropped on wood"; stone, H25 "Lantern set down or dropped on stone"; water: in the crossing and the flooded room, and in every other water (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md), H26 "Lantern set down or dropped into water"; soft mud under a skin of water, by the causeway steps: told by the place and not by the water's depth (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md), H27 "Tool set down or dropped in mud and shallows"; reeds at the waterside, or leaf litter in the hall of roots and the heart, P18 "Something lands in reeds or leaf litter".
- `lose disc`: the disc meets what it is put or let fall on. The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind. By what is met: stone or wood, and the reeds or the leaf litter that lie over them (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md), P12 "Stone disc knocks"; water: the shallows, the crossing and the water of the escape, P16 "Heavy stone thing dropped into water".
- `lose idol`: the idol meets what it is put or let fall on. The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind. By what is met: stone, or wood, the boat's or any other, and the reeds or the leaf litter that lie over them (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md), P15 "Idol set down or dropped on stone"; water: the shallows, the crossing and the water of the escape, P16 "Heavy stone thing dropped into water".
- `pick up machete`: taken up from where it lies. Cue: H19 "Machete picked up".
- `pick up disc`: lifted by hand off the stone or the wood it lay on, where it was set down. Lifted again out of the shallows, it has the cue of the mud letting go, as at its first lifting, and not this one (a working pick, until the ruling on the cue list of kit/addenda/006-a-status-and-its-turn-cue-list.md). Cue: P17 "Stone disc or idol picked up again".
- `pick up idol`: lifted by hand off the stone or the wood it lay on, where it was set down. Cue: P17 "Stone disc or idol picked up again".

## Beds that an event starts and ends

- A13 "Under the water": starts at `duck` (`flooded.foot:duck`); ends at `rise` (`flooded.under:rise`) or at `rise` (`flooded.under1:rise`).
- A15 "Flood roar": starts at `take idol` (`heart.freed:take:idol`); ends at `squeeze through gap` (`escape.logrun:squeeze through:gap`).
- A16 "Rising water": starts at `take idol` (`heart.freed:take:idol`); ends at `squeeze through gap` (`escape.logrun:squeeze through:gap`).
- A18 "Falling grit": starts at `take idol` (`heart.freed:take:idol`); ends at `squeeze through gap` (`escape.logrun:squeeze through:gap`).
- A17 "Collapse rumble": starts at `take idol` (`heart.freed:take:idol`); ends at `look back` (`escape.boat:look back`).
- A19 "After": starts at `look back` (`escape.boat:look back`); runs to the end of the walk.

Open points:

- The beds A15 "Flood roar", A16 "Rising water" and A18 "Falling grit": "a reading of the table's on where a bed of the escape starts and ends, which the lead ruled on Dec 2, 2026, 10:48 PM MT to be marked" (kit/02-SUBJECT.md, line 105). The reading taken: the sound list gives these beds to the escape and names no event that ends them. Their words are of water rushing through stone corridors, of water round the legs and of grit from the ceiling, all of them inside: the table ends them where the round door slams shut behind the walker. The mark is the table's own, beside the line of the kit it reads.
- The bed A17 "Collapse rumble": "a reading of the table's on where a bed of the escape starts and ends, which the lead ruled on Dec 2, 2026, 10:48 PM MT to be marked" (kit/02-SUBJECT.md, line 105). The reading taken: the sound list names no event that ends this bed. The temple still sinks once the walker is outside, so the table lets the rumble run on, and ends it at the last look back, where the bed of the end starts. The mark is the table's own, beside the line of the kit it reads.
- The bed A19 "After": "a reading of the table's on where a bed of the escape starts and ends, which the lead ruled on Dec 2, 2026, 10:48 PM MT to be marked" (kit/02-SUBJECT.md, line 105). The reading taken: the sound list has A19 "After": "Night swamp settling, disturbed water going calm. The last look back.". The table starts it at the act of the last look back, and it runs to the end of the walk. The mark is the table's own, beside the line of the kit it reads.

## Every open point, in route order

- Area 1. The beats of the alligator: "The landing wake" (kit/02-SUBJECT.md, line 485). The reading taken: the wake crosses behind the boat; the walker turns to see it. It stands as named, beside the lines of the kit it reads.
- Area 2a. The mechanism "Flash and set-back": "the crossing's set-back, which world/inventory.json does not list for this area" (kit/02-SUBJECT.md, line 106). The reading taken: the row stays: the line named here and danger.causes hold (the manager's ruling of Dec 2, 2026, 9:51 PM MT, as the lead passed it on), and the cue of this set-back in the sound list speaks for it: U04 "Set-back, water": "The surface closes over. The flood, and a fall off the broken end of the boardwalk into the water.". It stands as named, beside the lines of the kit it reads.
- Area 2a. The set-back "The crossing (the alligator; falling in off the path)": "a reading of the lead's on the stone disc at a set-back, Dec 2, 2026; read by the manager, Dec 2, 2026, 10:03 PM MT" (kit/02-SUBJECT.md, line 314). The reading taken: the line names the tools and the idol, and the disc is neither. At a set-back a disc in the hands stays in the hands; a disc that is down stays where it was set down; a disc out of reach comes back by the rule of messages.returnSeconds, as always, to the place messages.neededLaterNote gives: "The stone disc comes back on the ground in front of the walker, within reach." The step moves nothing. It stands as named, beside the lines of the kit it reads.
- Area 2a. The beats of the things under the water: point 24 (kit/02-SUBJECT.md, lines 484 and 126). The reading taken: ruled, on the line named here: two or three times as the walker wades; the table sets it off by the first wade. Open is only where and when, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.
- Area 2a. The beats of the alligator: "a reading of the table's on the alligator's two cues of the crossing, which the lead ruled on Dec 2, 2026, 10:48 PM MT to stand and to be marked" (kit/02-SUBJECT.md, line 118). The reading taken: the sound list has two cues of the alligator for the crossing, C03 "Alligator breathes out": "A low hiss at the surface. The crossing." and C04 "Alligator bellow": "Deep and far, once, during the crossing.", and the table has one beat of the alligator there, its eyes shining once more as the walker wades. Both cues stand on that one beat; which comes when in the wade stays the builder's. The mark is the table's own, beside the line of the kit it reads.
- Area 4. The state `gate.open`: point 5 (kit/02-SUBJECT.md, lines 447 and 471). The reading taken: the round door is at the gate, and the temple inside is one straight line. The kit rules it so.
- Area 4. The act `turn disc` (`gate.fitted:turn:disc`): point 4 (kit/02-SUBJECT.md, lines 446 and 470). The reading taken: the door rolls to the walker's right going in. The kit rules it so.
- Area 4. The mechanism "Stone disc, socket and round door": "the lead's reading of Dec 2, 2026, 10:20 PM MT on the turn of the disc, from the order of the cues in the sound list; a reading, and no ruling of the kit" (kit/02-SUBJECT.md, line 245). The reading taken: the turn has a length: the disc is turned until it locks, and a disc let go before that stays where it was turned to. The table has one act for the whole turn; how far the disc is turned is a number for the config in Phase 2. The mark is the table's own, beside the line of the kit it reads.
- Area 6. The mechanism "Webs and the spider's drop" and the beats of the spider: "the manager's rule 10 of `kit/addenda/008-the-layouts-sixth-pass.md`, Dec 3, 2026, on where the spider lands" (kit/02-SUBJECT.md, lines 101 and 292). The reading taken: the manager's rule: no point moves, and the spider lands straight under its rest. It drops when both hold: the webs are cut into, and the walker stands the fight's own distance in the layout or more from the place it lands on, seen from above. Until then it is up in the webs, in plain sight, and the webs strain: the cue of the strain goes off as the table comes to the state of the cut webs, and the cue of the landing goes with the landing. There is no time-out: a walker who stays at the webs waits under a spider that does not drop. After a set-back it drops again not sooner than `walk.build.spiderDropAfterReturnSeconds` after the walker's return, and not before he stands that far off. The distance is tested when the drop starts. The way on stays shut until the spider has fallen. In the build: the table's rows do not change, since the drop lies inside the state of the cut webs; the creature tests the drop and sets off both cues (`src/creatures/spider/`); the hall holds the webs shut for the body until the state of the fallen spider (`src/scenes/`). It stands as named, beside the lines of the kit it reads.
- Area 6. The beats of the bats: point 23 (kit/02-SUBJECT.md, lines 483 and 136). The reading taken: ruled, on the line named here: the burst comes at the first cut into the hanging roots at the near end or as the walker passes them, whichever comes first, and after it one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.
- Area 7. The act `pull ring 1` (`flooded.under:pull:ring 1`) and the mechanism "Ring heads and the far door": point 3 (kit/02-SUBJECT.md, lines 445 and 469). The reading taken: 4 rings; the table takes their turn from the order of the stops of the path in world/layout.json, which stands for the order the murals show. Nothing in the table asks that the murals were uncovered first. The kit leaves it open; this reading is the table's.
- Area 7. An act out of its turn (`pull`) and the mechanism "Ring heads and the far door": "the manager's call on a ring pulled out of its turn, Dec 2, 2026, 10:03 PM MT, as the lead passed it on, and inside it the lead's ruling of 10:05 PM MT on the ring let go" (kit/02-SUBJECT.md, lines 102 and 106). The reading taken: the manager's call: a ring pulled in its turn drops its catch, and the catch holds. A ring pulled out of its turn lets every catch go at once, and the order starts again from the first ring. Nothing else happens: no flash, no set-back, no message. A right ring answers with its catch, so a walker who never read the murals still gets through by trying, and nobody is stuck. The lead's ruling inside it: a ring runs back into its head when the hand lets go, right or wrong; what a right pull leaves behind is its catch, so the state of the room is the count of catches that hold. It stands as named, beside the lines of the kit it reads.
- Area 7. The mechanism "Ring heads and the far door": "the manager's call on the far door, Dec 2, 2026, 10:26 PM MT, as the lead passed it on" (kit/02-SUBJECT.md, line 102). The reading taken: the cue's words follow the layout. world/layout.json has "Travel: sinks 2.6 m into the floor when the rings are pulled in order", and the sound list has M19 "Far door opens": "The slab sinks into the floor, and water sluices over its top once it is under the surface.", the manager's words for the cue, which the list holds since addendum 007 (rule 14). The row stays, set off when the last catch holds. It stands as named, beside the lines of the kit it reads.
- Area 7a. The mechanism "Loose things": point 17 (kit/02-SUBJECT.md, lines 459 and 482). The reading taken: what the handwriting says has no ruling; the table holds only that its last page warns against taking the idol. The kit leaves it open; this reading is the table's.
- Area 9. The state `escape.logrun`: point 6 (kit/02-SUBJECT.md, lines 448 and 472). The reading taken: the escape passes through the log run; the logs are not a trap. The kit rules it so.
- Area 9. The state `escape.flight`: point 12 (kit/02-SUBJECT.md, lines 454 and 475). The reading taken: the boat waits at the foot of the causeway flight. The kit rules it so.
- Area 9. The mechanism "Collapse, sinking and the wave": "a reading of the table's on where a part of the collapse falls" (kit/02-SUBJECT.md, line 105). The reading taken: the line named here gives the order and names no state for this part; the table takes the nearest: what falls goes with every run inside the temple, from the altar to the round door. The mark is the table's own, beside the line of the kit it reads.
- Area 9. The mechanism "Collapse, sinking and the wave": "the manager's call on the torrent of the escape, Dec 2, 2026, 9:31 PM MT, as the lead passed it on" (kit/02-SUBJECT.md, lines 311 and 368). The reading taken: The torrent may hit the walker. It is no set-back, and the world moves neither the walker's body nor the view for it. It stands as named, beside the lines of the kit it reads.
- Area 9. The mechanism "Collapse, sinking and the wave": "a reading of the table's on where a part of the collapse falls" (kit/02-SUBJECT.md, line 105). The reading taken: the line named here gives the order and names no state for this part; the table takes the nearest: the bubbles follow the sinking as the walker runs down the causeway to the boat. The mark is the table's own, beside the line of the kit it reads.
- Area 9. The beats of the alligator: point 18 (kit/02-SUBJECT.md, lines 460 and 481). The reading taken: two alligators scatter: the big one and one more; the dark shapes in the wave are logs and wreckage. The kit rules it so.
- Area 9. The beats of the bats: point 23 (kit/02-SUBJECT.md, lines 483 and 136). The reading taken: ruled, on the line named here: after the burst one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder's. The last line named rules what sets it off; the point leaves the rest open.
- The beds. The beds A15 "Flood roar", A16 "Rising water" and A18 "Falling grit": "a reading of the table's on where a bed of the escape starts and ends, which the lead ruled on Dec 2, 2026, 10:48 PM MT to be marked" (kit/02-SUBJECT.md, line 105). The reading taken: the sound list gives these beds to the escape and names no event that ends them. Their words are of water rushing through stone corridors, of water round the legs and of grit from the ceiling, all of them inside: the table ends them where the round door slams shut behind the walker. The mark is the table's own, beside the line of the kit it reads.
- The beds. The bed A17 "Collapse rumble": "a reading of the table's on where a bed of the escape starts and ends, which the lead ruled on Dec 2, 2026, 10:48 PM MT to be marked" (kit/02-SUBJECT.md, line 105). The reading taken: the sound list names no event that ends this bed. The temple still sinks once the walker is outside, so the table lets the rumble run on, and ends it at the last look back, where the bed of the end starts. The mark is the table's own, beside the line of the kit it reads.
- The beds. The bed A19 "After": "a reading of the table's on where a bed of the escape starts and ends, which the lead ruled on Dec 2, 2026, 10:48 PM MT to be marked" (kit/02-SUBJECT.md, line 105). The reading taken: the sound list has A19 "After": "Night swamp settling, disturbed water going calm. The last look back.". The table starts it at the act of the last look back, and it runs to the end of the walk. The mark is the table's own, beside the line of the kit it reads.

## Left for Phase 2, and where each stands

These lines of the kit were not in the table of Phase 1, or only in part. Each is followed by where it stands now, in the moving walk:

- The timing of the logs: what counts as passable, and the check that is run on it (kit/02-SUBJECT.md, lines 276 to 288). Now: the check is `src/walk/logs.test.ts`. It runs on the logs of the unit's own folder where a system hands them in, and on stand-in logs where none does; its last line says which. It is given the swing's time and phase, the reach of the spikes and the walker's line from `walk.build` (`logSwingSeconds`, `logSwingPhaseTurns`, `logSpikeReachM`, `logLineSide`, `logLineGapFromWallM`, `logLineStepInAlongM`), and the swing's width from `world/layout.json`.
- The timing of the spider's strike (kit/02-SUBJECT.md, line 292). Now: the drop after a set-back comes not sooner than `walk.build.spiderDropAfterReturnSeconds` after the return, read by `spiderDropTicks` in `src/walk/timing.ts`, and not before the walker stands off from the place it lands on (`kit/addenda/008-the-layouts-sixth-pass.md`, rule 10), which the creature tests. How long the spider rears before a strike is the creature's own, in `src/creatures/`, and is not in the walk.
- The timing of the water, of the round door and of what falls in the escape (kit/02-SUBJECT.md, lines 307 to 311). Now: the rule of the water's rise is `standingRiseMps` and `waterNext` in `src/walk/timing.ts`, with `walk.build.escapeWaterStandingTimes` and `walk.build.escapeWaterHeldBelowEyesM`; the escape's unit calls it for each room with the room's own time. The round door and what falls are mechanisms of the unit's own folder, and their timing is not in the walk.
- Whether a walker who waits in the escape is caught (kit/02-SUBJECT.md, line 308). Now: he is. The table has no row for it, because no set-back leads to a state of its own obstacle; the walk does it: a walker who stands on a set-back point with its room's water over his eyes is put back on that point, and the room is put back (`src/walk/state.ts`, `src/walk/going.test.ts`).
- The metres of the pick-up messages (kit/02-SUBJECT.md, lines 326 to 327). Now: `wordsPlace` in `src/walk/words.ts` reads `messages.dropFarM` and `messages.readDistanceM` from the table's numbers and says where the dropped words show.
- How far the stone disc is turned before it locks: a number for the config. The table has the turning as one act with a length, and no measure of it (kit/02-SUBJECT.md, line 234). Now: the number is in the config, `units.gate.build.disc.turnHomeDeg`, and is read by the mechanism of the gate in its unit's folder, which reports the act `turn` to the table when the disc locks. The walk has no measure of it.
- The rows of the side room from the ledge at every count of rings pulled (kit/02-SUBJECT.md, line 83). Now: the table has them: the side room is entered from every state of the flooded room in which the walker stands on the ledge, and he comes back to the state he left.

## Cues with no event

No act of the walker and no event of the walk sets these 33 cues off. Every other cue of the sound list is named above by the row that sets it off, and none stands in both places: a test reads the list's own file and proves it.

- A bed that runs with a place: A01 "Swamp at dusk", A02 "Insect layer", A03 "Canopy air", A04 "Water on wood", A05 "Open water", A06 "Boat hull", A09 "Temple air", A10 "Drips", A11 "Log run ropes", A12 "Flooded room" and A14 "The heart".
- A bed that runs with the lantern, always: A07 "Lantern flame".
- Life at random, placed or far off: L01 "Bullfrog", L02 "Tree frogs", L04 "Heron", L05 "Owl", L06 "Night birds", L07 "Fish breaks the surface", L08 "Mosquito by the ear", L10 "Single drips", L13 "Old timber creaks", L14 "Living roots creak", L15 "Grit falls", L16 "Leaves stir in a gust", L17 "Branch cracks far off" and B02 "Hull knocks against the dock".
- A sound that only goes with another: the body moving: F13 "Wet boots".
- A sound that only goes with another: the body moving, and the body squeezing through the last gap of the round door, which has no cue of its own (addendum 006, rule 12): F14 "Clothes and kit".
- A sound that only goes with another: the lantern swinging in the hand, and the lantern picked up by its handle from where it lies: H23 "Lantern handle squeaks".
- Not bought: the mooring rope lies coiled on the floor of the boat and nothing stretches it (addendum 006, rule 10): B03 "Mooring rope stretches".
- Not bought: the world has no pole, and nobody poles the boat (addendum 006, rule 10): B04 "Pole pushes off the bottom".
- Not bought: a pick-up message is floating words and makes no sound (messages.soundNote): U01 "Pick-up message appears" and U02 "Message clears".

## The builder's readings that stand for Phase 2

Where the kit leaves a rule to the builder, the builder of the walk read it as follows. By the lead's ruling of Dec 3, 2026, 1:28 AM MT, each of these 4 stands for Phase 2 as the builder's reading, until the builder of a unit or the lead reads the kit otherwise:

- `waterNext`, the rise of the water in a room of the escape (kit/02-SUBJECT.md, lines 307 and 308). The builder's reading: the water gains, at the standing rise, in every tick in which the walker came no nearer the way out. Through the stand after a set-back the escape holds the water, in its own file (`src/scenes/escape/system.ts`, `stood`). While he comes nearer, however slowly, it rises no higher than `walk.build.escapeWaterHeldBelowEyesM` below the lower of his eyes and the eyes he will have on the lowest floor of the way out still ahead of him in the room, which the room's owner reads from the layout and hands in (the lead's ruling of Dec 3, 2026, 10:04 AM MT). It never falls: it rises or holds, so he wades down a flight into deeper water. Every caller hands those eyes in: the rule of before, with the ceiling under his eyes now alone, is gone. It is in `src/walk/timing.ts`, proved by `src/walk/timing.test.ts`.
- `wordsPlace`, where the dropped words of a thing stand (kit/02-SUBJECT.md, lines 326 and 327). The builder's reading: the words stand above the thing while the walker is no more than `messages.dropFarM` from it, measured on the plan. Beyond that, and at the shut way forward however near the thing lies, they stand before him at `messages.readDistanceM` from his eyes, at their height, in the direction of the thing, and never beyond the thing itself. It is in `src/walk/words.ts`, proved by `src/walk/timing.test.ts`.
- The catch of the escape, done by the walk and not as a row of the table (kit/02-SUBJECT.md, line 308). The builder's reading: a walker who waits in the escape is caught. No row of the table says so, because no set-back leads to a state of its own obstacle: the walk does it. With the water of his room over his eyes he is put back on that room's set-back point, even where he stands on it, and the room is put back. It is in `src/walk/state.ts`, proved by `src/walk/going.test.ts`.
- The torrent of the escape, which moves nothing (kit/02-SUBJECT.md, lines 311 and 368). The builder's reading: the torrent may hit the walker. It is no set-back, the walk moves neither his body nor his view for it, and no state of the walk changes (the manager's call of Dec 2, 2026, 9:31 PM MT, as the lead passed it on, which the row of the mechanism carries). It is in the mechanism of the wave in `src/walk/areas/09-escape.ts`; the moving walk has nothing that pushes.
