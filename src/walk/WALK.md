# The walk on paper

This file is made from the data under `src/walk/` by `node src/walk/write-copy.mjs`. It is not written by hand: a test fails when it is stale.

The table has 11 areas, 55 states, 70 acts, 27 mechanisms, 7 set-backs, 8 messages, 20 creature beats. The walk starts in `landing.boat` and ends in `escape.away`.

How to read it. A state is where the walker stands and what is done so far. An act is what the walker does there; it leads to the next state. The step of the table takes a state and an act and gives the next state and what happened.

## The things the walker carries

- The machete (`machete`). Found in `landing.dock`. It rides at the sheath on the hip; held, it fills one hand. The way forward is shut without it. Where it cannot be reached, it comes back after 8 s to: the sheath on the hip.
- The lantern (`lantern`). Found in `landing.dock`. It rides at the hook on the belt, where it keeps lighting; held, it fills one hand. The way forward is shut without it. Where it cannot be reached, it comes back after 8 s to: the hook on the belt.
- The stone disc (`disc`). Found in `crossing.shallows`. It has no place to ride; held, it fills both hands. Where it cannot be reached, it comes back after 8 s to: on the ground in front of the walker, within reach.
- The jade idol (`idol`). Found in `heart.freed`. It has no place to ride; held, it fills one hand. Where it cannot be reached, it comes back after 8 s to: the walker's hand: the hand that held it, or the other if that one is full.

The way forward: The first vine curtain cannot be cut through until the walker has the machete and the lantern.

The hand inputs, which hold in every state: `stow`, `hold`, `set down`, `pick up`, `lose` and `wait`. `stow` puts a thing where it rides, `hold` takes it in the hand, `set down` lays it within reach, `pick up` takes it up again, `lose` lets it go where it cannot be reached, and `wait` lets seconds pass.

The times: the dropped words show after 3 s, and once more beyond 4 m; a thing that cannot be reached is back after 8 s, with no words; words are read at 1.5 m. A set-back is one flash of 0.5 s (cue U05 on the return). The spider falls after 3 or 4 hits; the seed draws which.

## Area 1 · The landing (`landing`)

States:

- `landing.boat`: in the boat as it drifts in.
- `landing.dock`: on the platform, at the mooring post and the hook.
- `landing.run`: on the first run of the boardwalk.

What the walker does to move on:

- From `landing.boat`, `step off` leads to `landing.dock`.
- In `landing.dock` the walker can `take machete` and stays there. It puts the machete in the hand.
- In `landing.dock` the walker can `take lantern` and stays there. It puts the lantern in the hand.
- From `landing.dock`, `walk` leads to `landing.run`.
- From `landing.run`, `walk back` leads to `landing.dock`.
- From `landing.run`, `walk` leads to `boardwalk.curtain`.

The outline here: step off; take machete; take lantern; walk.

Mechanisms:

- Machete in the mooring post. Set off by `landing.dock:take:machete`. It changes: out of the post, in the hand.
- Lantern hooks. Set off by `landing.dock:take:lantern`, the hand input `stow` and the hand input `hold`. It changes: take: off the post hook, in the hand. stow: on the belt hook, still lighting. hold: off the belt, held up.
- Machete sheath. Set off by the hand input `stow` and the hand input `hold`. It changes: stow: in the sheath. hold: drawn.
- Small reactions. Set off by `landing.boat:step off`. It changes: frogs jump.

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

- The beat of the alligator as the walker comes to `landing.boat`: "The landing wake" (kit/02-SUBJECT.md, line 485). The reading taken: the wake crosses behind the boat; the walker turns to see it. The kit rules it so.

## Area 2 · The boardwalk (`boardwalk`)

States:

- `boardwalk.curtain`: before the first vine curtain, uncut.
- `boardwalk.cut`: past the cut curtain.
- `boardwalk.end`: at the broken end, facing the temple.

What the walker does to move on:

- From `boardwalk.curtain`, `walk back` leads to `landing.run`.
- From `boardwalk.curtain`, `cut curtain` leads to `boardwalk.cut`. It asks for machete and lantern with the walker, in a hand or where it rides; machete in a hand. This is the way forward that is shut.
- From `boardwalk.cut`, `walk` leads to `boardwalk.end`.
- From `boardwalk.end`, `climb down` leads to `crossing.climb`.

The outline here: walk; cut curtain; walk.

Mechanisms:

- Vines that are cut. Set off by `boardwalk.curtain:cut:curtain`. It changes: the curtain is cut through; the pieces fall and float; the way forward is open.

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

- From `crossing.climb`, `wade` leads to `crossing.water`.
- From `crossing.water`, `wade` leads to `crossing.shallows`.
- In `crossing.shallows` the walker can `take disc` and stays there. It puts the disc in the hand.
- From `crossing.shallows`, `climb` leads to `causeway.flight`.

The outline here: climb down; wade; wade; stow machete; stow lantern; take disc.

Mechanisms:

- Flash and set-back. Set off by `crossing.climb:caught`. It changes: the picture flashes; the walker stands at the broken end again.
- Stone disc, socket and round door. Set off by `crossing.shallows:take:disc`. It changes: the disc is lifted out of the shallows, in two hands.

Set-backs:

- The crossing (the alligator; falling in off the path). The cause: a fall off the broken end into the water beside the path (cue U04). It gets the walker in `crossing.climb` and puts the walker in `boardwalk.end`, at the point [0, -0.7, 40.6] of `boardwalk`.

Pick-up messages:

- `disc.dropped`, "Pick up the stone disc." It shows: set down and down for messages.dropSeconds; the count waits while the walker cuts within reach. It clears: picked up; at once where it cannot be reached.

Creature beats:

- The things under the water, at the act `crossing.climb:wade`: in the crossing, two or three times as the walker wades (cue C06): a swirl or a line of ripples that passes close by his legs, and under it a dark shape that is never seen whole. It is never the alligator and never touches hard enough to move him. What it is stays unnamed on purpose. Where and when are the builder's, logged.
- The alligator, at the act `crossing.water:wade`: its eyes shine once more in the crossing, off to one side.

Open points:

- The beat of the things under the water at the act `crossing.climb:wade`: point 24 (kit/02-SUBJECT.md, line 484). The reading taken: two or three times in the middle of the crossing, set off by the first wade; where and when stay the builder's. The kit leaves it open; this reading is the table's.

## Area 3 · The causeway (`causeway`)

States:

- `causeway.flight`: out of the water, on the flight.
- `causeway.vines`: before the thick vines that close the way.
- `causeway.open`: past the cut vines, between the heads.

What the walker does to move on:

- From `causeway.flight`, `walk` leads to `causeway.vines`.
- From `causeway.vines`, `cut vines` leads to `causeway.open`. It asks for machete in a hand. While it is done, the dropped words of the disc wait.
- From `causeway.open`, `walk` leads to `gate.vines`.

The outline here: climb; walk; set down disc; hold machete; cut vines; stow machete; pick up disc.

Mechanisms:

- Vines that are cut. Set off by `causeway.vines:cut:vines`. It changes: the thick vines are cut through; the causeway is open.
- Small reactions. Set off by `causeway.vines:cut:vines`. It changes: the snake moves off.

Creature beats:

- The snake, at the act `causeway.vines:cut:vines`: slides off a statue into the water.

Open points:

- None.

## Area 4 · The gate (`gate`)

States:

- `gate.vines`: on the forecourt, the door under its vines.
- `gate.socket`: at the door, its vines off, the socket bare.
- `gate.fitted`: the disc in the socket, not yet turned.
- `gate.open`: the round door rolled aside.

What the walker does to move on:

- From `gate.vines`, `cut vines` leads to `gate.socket`. It asks for machete in a hand. While it is done, the dropped words of the disc wait.
- In `gate.socket` the walker can `fetch disc` and stays there. It puts the disc in the hand.
- From `gate.socket`, `fit disc` leads to `gate.fitted`. It asks for disc in a hand. The disc stays there and is not carried on.
- From `gate.fitted`, `turn disc` leads to `gate.open`. It asks for machete and lantern riding, the hands free.
- From `gate.open`, `walk` leads to `logrun.sill`.

The outline here: walk; set down disc; hold machete; cut vines; stow machete; pick up disc; fit disc; turn disc.

Mechanisms:

- Vines that are cut. Set off by `gate.vines:cut:vines`. It changes: the vines are hacked off the door; the socket is bare.
- Stone disc, socket and round door. Set off by `gate.socket:fit:disc` and `gate.fitted:turn:disc`. It changes: fit: the disc sits in the socket. turn, with both hands: the door rolls aside and stays open until the idol is taken.

Open points:

- The state `gate.open`: point 5 (kit/02-SUBJECT.md, lines 447 and 471). The reading taken: the round door is at the gate, and the temple inside is one straight line. The kit rules it so.
- The mechanism "Stone disc, socket and round door": point 4 (kit/02-SUBJECT.md, lines 446 and 470). The reading taken: the door rolls to the walker's right going in. The kit rules it so.

## Area 5 · The log run (`logrun`)

States:

- `logrun.sill`: on the sill just inside the round door, the logs swinging ahead.
- `logrun.logs`: beside the three logs, along a wall, in one go.
- `logrun.felled`: the ropes cut, the logs down.
- `logrun.past`: past the third log and the piers.

What the walker does to move on:

- From `logrun.sill`, `go` leads to `logrun.logs`.
- From `logrun.logs`, `go` leads to `logrun.past`.
- From `logrun.sill`, `cut ropes` leads to `logrun.felled`. It asks for machete in a hand.
- From `logrun.felled`, `walk` leads to `logrun.past`.
- From `logrun.past`, `walk` leads to `roots.curtains`.

The outline here: walk; hold machete; hold lantern; go; go.

Mechanisms:

- Spiked logs on ropes. Set off by `logrun.sill:cut:ropes`. It changes: always swinging, each opposite to the one before. cut: the ropes are cut; the logs drop, stay down and are walked round.
- Flash and set-back. Set off by `logrun.logs:caught`. It changes: the picture flashes; the walker stands on the sill again; the logs swing on.

Set-backs:

- The spiked logs. The cause: a swinging log (cue U03). It gets the walker in `logrun.logs` and puts the walker in `logrun.sill`, at the point [0, 0, -0.6] of `logrun`.

Open points:

- None.

## Area 6 · The hall of roots (`roots`)

States:

- `roots.curtains`: at the near end, the roots hanging over the murals.
- `roots.murals`: the roots cut, the murals uncovered.
- `roots.thin`: before the thin roots across the hall.
- `roots.webs`: before the webs at the far end.
- `roots.cutWebs`: at the cut webs, the spider whole and up in them.
- `roots.rears`: backed to the near end, the spider reared before a strike.
- `roots.opening`: stepped back, the strike past.
- `roots.fallen`: the spider fallen.
- `roots.far`: through the cut webs, at the way on.

What the walker does to move on:

- From `roots.curtains`, `cut roots` leads to `roots.murals`. It asks for machete in a hand.
- In `roots.murals` the walker can `light murals` and stays there. It asks for lantern in a hand.
- From `roots.murals`, `walk` leads to `roots.thin`.
- From `roots.curtains`, `walk` leads to `roots.thin`.
- From `roots.thin`, `cut thin roots` leads to `roots.webs`. It asks for machete in a hand.
- From `roots.webs`, `cut webs` leads to `roots.cutWebs`. It asks for machete in a hand.
- From `roots.cutWebs`, `back` leads to `roots.rears`.
- From `roots.rears`, `step back` leads to `roots.opening`.
- In `roots.rears` the walker can `light spider` and stays there. It asks for lantern in a hand.
- From `roots.opening`, `hit spider` leads to `roots.rears`. It asks for machete in a hand. It is a hit on the spider; at the last hit it leads to `roots.fallen`.
- From `roots.fallen`, `walk` leads to `roots.far`.
- From `roots.far`, `walk` leads to `flooded.foot`.

The outline here: walk; cut roots; light murals; walk; cut thin roots; cut webs; back; step back; hit spider; step back; hit spider; step back; hit spider; step back (if the creature still stands); hit spider (if the creature still stands); walk.

Mechanisms:

- Root curtains over the murals. Set off by `roots.curtains:cut:roots`. It changes: the roots fall; the murals show the order of the rings.
- Webs and the spider's drop. Set off by `roots.webs:cut:webs`. It changes: the webs are cut into; the spider drops out of them.
- Flash and set-back. Set off by `roots.rears:caught` and `roots.opening:caught`. It changes: the picture flashes; the walker stands at the cut webs; the spider is whole and up in the webs again; hits landed before do not count; what was cut stays cut.
- Small reactions. Set off by `roots.curtains:cut:roots` and `roots.curtains:walk`. It changes: the bats burst out, once.

Set-backs:

- The spider. The cause: the spider's strike (cue U03). It gets the walker in `roots.rears` and `roots.opening` and puts the walker in `roots.cutWebs`, at the point [0, 0, -25.6] of `roots`.

Creature beats:

- The bats, at the act `roots.curtains:cut:roots`: live in the vault of the hall of roots. They burst out once, from over the near end of the hall, at the walker's first cut into the hanging roots there (the path stop at z -14.6) or when he passes z -17.0, whichever comes first (cue L11), and leave through the roof holes. After that one bat now and then crosses high up, in the hall of roots or the log run (cue L12). Real size, dark, never lit as a thing of their own; they never touch the walker. How many, their paths and the timing are the builder's, logged.
- The bats, at the act `roots.curtains:walk`: live in the vault of the hall of roots. They burst out once, from over the near end of the hall, at the walker's first cut into the hanging roots there (the path stop at z -14.6) or when he passes z -17.0, whichever comes first (cue L11), and leave through the roof holes. After that one bat now and then crosses high up, in the hall of roots or the log run (cue L12). Real size, dark, never lit as a thing of their own; they never touch the walker. How many, their paths and the timing are the builder's, logged.
- The insects, at the act `roots.murals:light:murals`: are drawn to the lantern when it is held up; drift in the light shafts.
- The spider, as the walker comes to `roots.cutWebs`: drops out of the webs when they are cut into.
- The spider, at the act `roots.cutWebs:back`: comes up the hall after the walker, who backs to the near end by the murals: the fight is there, the walker at z -16.0 and the spider at z -18.5, 2.5 m off, as S08 has it.
- The spider, as the walker comes to `roots.rears`: rears before each strike.
- The spider, at the act `roots.rears:step back`: strikes.
- The spider, at the act `roots.rears:light:spider`: flinches from lantern light.
- The spider, as the walker comes to `roots.fallen`: falls after the last hit.

Open points:

- The beat of the bats at the act `roots.curtains:cut:roots`: point 23 (kit/02-SUBJECT.md, line 483). The reading taken: the burst is set off by the first cut into the roots at the near end, or by walking past them uncut; how many, their paths and the timing stay the builder's. The kit leaves it open; this reading is the table's.
- The beat of the bats at the act `roots.curtains:walk`: point 23 (kit/02-SUBJECT.md, line 483). The reading taken: the burst is set off by the first cut into the roots at the near end, or by walking past them uncut; how many, their paths and the timing stay the builder's. The kit leaves it open; this reading is the table's.

## Area 7 · The flooded room (`flooded`)

States:

- `flooded.foot`: at the foot of the stair, waist-deep, at the kerb of the pool.
- `flooded.under`: at the kerb, the head under the water.
- `flooded.one`: one ring pulled.
- `flooded.two`: two rings pulled.
- `flooded.three`: three rings pulled.
- `flooded.open`: four rings pulled, the far door sunk.

What the walker does to move on:

- From `flooded.foot`, `duck` leads to `flooded.under`.
- From `flooded.under`, `rise` leads to `flooded.foot`.
- From `flooded.under`, `pull Ring under the surface` leads to `flooded.one`.
- From `flooded.one`, `pull Ring, right wall far head (half in the water)` leads to `flooded.two`.
- From `flooded.two`, `pull Ring, back wall right head` leads to `flooded.three`.
- From `flooded.three`, `pull Ring, back wall left head` leads to `flooded.open`.
- From `flooded.open`, `turn aside` leads to `sideroom.cell`.
- From `flooded.open`, `walk` leads to `heart.chamber`.

The outline here: walk; duck; pull Ring under the surface; pull Ring, right wall far head (half in the water); pull Ring, back wall right head; pull Ring, back wall left head.

Mechanisms:

- Head under the water. Set off by `flooded.foot:duck`. It changes: the view goes to the world under the surface; the ring on the sunken head is found.
- Ring heads and the far door. Set off by `flooded.under:pull:Ring under the surface`, `flooded.one:pull:Ring, right wall far head (half in the water)`, `flooded.two:pull:Ring, back wall right head` and `flooded.three:pull:Ring, back wall left head`. It changes: each pull draws its ring; after the fourth, in the murals' order, the far door sinks and stays down.
- Small reactions. Set off by `flooded.foot:duck`. It changes: the school of fish turns and scatters from the hand.

Creature beats:

- The small fish, at the act `flooded.foot:duck`: one school turns together under the surface and scatters from the walker's hand.

Open points:

- The act `flooded.under:pull:Ring under the surface`: point 3 (kit/02-SUBJECT.md, lines 445 and 469). The reading taken: four rings; the table pulls them in the order of the stops of the path in world/layout.json, which stands for the order the murals show. What a pull out of that order does is in no source: the table has no row for it. The kit leaves it open; this reading is the table's.
- The mechanism "Ring heads and the far door": point 3 (kit/02-SUBJECT.md, lines 445 and 469). The reading taken: four rings; the table pulls them in the order of the stops of the path in world/layout.json, which stands for the order the murals show. What a pull out of that order does is in no source: the table has no row for it. The kit leaves it open; this reading is the table's.

## Area 7a · Side room (optional) (`sideroom`)

States:

- `sideroom.cell`: up the steps, out of the water, in the cell.
- `sideroom.read`: the journal read to its last page.

What the walker does to move on:

- From `sideroom.cell`, `read journal` leads to `sideroom.read`.
- From `sideroom.cell`, `walk back` leads to `flooded.open`.
- From `sideroom.read`, `walk back` leads to `flooded.open`.

The outline here: turn aside; read journal; walk back. This side way may be left out: turn aside; read journal; walk back.

Mechanisms:

- Loose things. Set off by `sideroom.cell:read:journal`. It changes: the journal is picked up and read; its pages turn; it has no pick-up message.

Open points:

- The mechanism "Loose things": point 17 (kit/02-SUBJECT.md, lines 459 and 482). The reading taken: what the handwriting says has no ruling; the table holds only that its last page warns against taking the idol. The kit leaves it open; this reading is the table's.

## Area 8 · The heart (`heart`)

States:

- `heart.chamber`: up the steps, in the chamber under the tree.
- `heart.altar`: at the altar, the idol held in the roots.
- `heart.freed`: the roots cut away, the idol free to take.

What the walker does to move on:

- From `heart.chamber`, `walk` leads to `heart.altar`.
- From `heart.altar`, `cut roots` leads to `heart.freed`. It asks for machete in a hand.
- From `heart.freed`, `take idol` leads to `escape.altar`. It puts the idol in the hand.

The outline here: walk; walk; cut roots.

Mechanisms:

- Idol and the flood. Set off by `heart.altar:cut:roots`. It changes: the roots round the idol are cut away.

Creature beats:

- The insects, as the walker comes to `heart.chamber`: are drawn to the lantern when it is held up; drift in the light shafts.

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

- From `escape.altar`, `run` leads to `escape.heart`.
- From `escape.heart`, `run` leads to `escape.farDoor`.
- From `escape.farDoor`, `run` leads to `escape.flooded`.
- From `escape.flooded`, `run` leads to `escape.stairTop`.
- From `escape.stairTop`, `run` leads to `escape.roots`.
- From `escape.roots`, `run` leads to `escape.hallDoor`.
- From `escape.hallDoor`, `run` leads to `escape.logrun`.
- From `escape.logrun`, `squeeze through gap` leads to `escape.forecourt`.
- From `escape.forecourt`, `run` leads to `escape.flight`.
- From `escape.flight`, `board boat` leads to `escape.boat`.
- From `escape.boat`, `look back` leads to `escape.away`. It asks for idol in a hand.
- From `escape.farDoor`, `turn back` leads to `escape.behindFarDoor`.
- From `escape.behindFarDoor`, `run` leads to `escape.farDoor`.
- From `escape.stairTop`, `turn back` leads to `escape.behindStairTop`.
- From `escape.behindStairTop`, `run` leads to `escape.stairTop`.
- From `escape.hallDoor`, `turn back` leads to `escape.behindHallDoor`.
- From `escape.behindHallDoor`, `run` leads to `escape.hallDoor`.

The outline here: stow machete; take idol; run; run; run; run; run; run; run; squeeze through gap; run; board boat; look back.

Mechanisms:

- Idol and the flood. Set off by `heart.freed:take:idol`. It changes: the idol is lifted out; the tree groans, roots tear at the walls, water bursts in and starts to rise.
- Collapse, sinking and the wave. Set off by `heart.freed:take:idol`. It changes: room by room as the walker runs: the flooded room climbs, the hall comes down, the temple sinks behind him to the crown of the tree, one wave rolls out. Nothing that falls lands on the walker.
- Collapse, sinking and the wave. Set off by `escape.stairTop:run`. It changes: a torrent through a wall of the hall may hit the walker: seen and heard, never a move made by the world.
- Stone disc, socket and round door. Set off by `escape.hallDoor:run` and `escape.logrun:squeeze through:gap`. It changes: the door follows the walker: it rolls as he comes down the log run, is at its last gap as he reaches it, and shuts behind him; it never opens again and never shuts him in.
- Flash and set-back. Set off by `escape.heart:caught`, `escape.flooded:caught`, `escape.behindFarDoor:caught`, `escape.roots:caught`, `escape.behindStairTop:caught`, `escape.logrun:caught` and `escape.behindHallDoor:caught`. It changes: the picture flashes; the walker stands at the point of the room furthest toward the way out that he has come into, the idol in the hand; that room's water starts again; what he did stays done.

Set-backs:

- The rising water in the heart. The cause: the rising water in the escape: the heart (cue U04). It gets the walker in `escape.heart` and puts the walker in `escape.altar`, at the point [-0.1, -1, -45.9] of `heart`.
- The rising water in the flooded room. The cause: the rising water in the escape: the flooded room (cue U04). It gets the walker in `escape.flooded` and `escape.behindFarDoor` and puts the walker in `escape.farDoor`, at the point [0, -2.2, -38.95] of `flooded`.
- The rising water in the hall of roots. The cause: the rising water in the escape: the hall of roots (cue U04). It gets the walker in `escape.roots` and `escape.behindStairTop` and puts the walker in `escape.stairTop`, at the point [0, 0, -28.6] of `roots`.
- The rising water in the log run. The cause: the rising water in the escape: the log run (cue U04). It gets the walker in `escape.logrun` and `escape.behindHallDoor` and puts the walker in `escape.hallDoor`, at the point [0, 0, -13] of `logrun`.

Pick-up messages:

- `idol.dropped`, "Pick up the idol." It shows: let go outside the round door and down for messages.dropSeconds. It clears: picked up. Under the water of the escape it shows no words and is back in the hand after messages.returnSeconds.

Creature beats:

- The alligator, as the walker comes to `escape.boat`: in the escape two alligators, the big one and one more (the two pairs of eyes of S14), scatter from the wave in the water of the crossing as the boat passes (cue C05); the 3 or 4 dark shapes in the wave are logs and wreckage, not animals.
- The fireflies, as the walker comes to `escape.boat`: start up at the landing; drift among the trunks at dusk. They are glow, not lights: each is a small bright point that lights nothing round it, so none belongs to a light group.

Open points:

- The state `escape.logrun`: point 6 (kit/02-SUBJECT.md, lines 448 and 472). The reading taken: the escape passes through the log run; the logs are not a trap. The kit rules it so.
- The state `escape.flight`: point 12 (kit/02-SUBJECT.md, lines 454 and 475). The reading taken: the boat waits at the foot of the causeway flight. The kit rules it so.
- The mechanism "Collapse, sinking and the wave": "the manager's call on the torrent of the escape, Dec 2, 2026, 9:31 PM MT as the lead passed it on (it was place 44)" (kit/02-SUBJECT.md, lines 311 and 368). The reading taken: the torrent may hit the walker; it is no set-back; the world moves neither the walker's body nor the view for it; the push is seen and heard and may slow the walker's own step; the table has no state for it and moves the walker nowhere. The call rules it so; the lines named are the kit's two that it reads together.
- The beat of the alligator as the walker comes to `escape.boat`: point 18 (kit/02-SUBJECT.md, lines 460 and 481). The reading taken: two alligators scatter: the big one and one more; the dark shapes in the wave are logs and wreckage. The kit rules it so.

## Every open point, in route order

- Area 1. The beat of the alligator as the walker comes to `landing.boat`: "The landing wake" (kit/02-SUBJECT.md, line 485). The reading taken: the wake crosses behind the boat; the walker turns to see it. The kit rules it so.
- Area 2a. The beat of the things under the water at the act `crossing.climb:wade`: point 24 (kit/02-SUBJECT.md, line 484). The reading taken: two or three times in the middle of the crossing, set off by the first wade; where and when stay the builder's. The kit leaves it open; this reading is the table's.
- Area 4. The state `gate.open`: point 5 (kit/02-SUBJECT.md, lines 447 and 471). The reading taken: the round door is at the gate, and the temple inside is one straight line. The kit rules it so.
- Area 4. The mechanism "Stone disc, socket and round door": point 4 (kit/02-SUBJECT.md, lines 446 and 470). The reading taken: the door rolls to the walker's right going in. The kit rules it so.
- Area 6. The beat of the bats at the act `roots.curtains:cut:roots`: point 23 (kit/02-SUBJECT.md, line 483). The reading taken: the burst is set off by the first cut into the roots at the near end, or by walking past them uncut; how many, their paths and the timing stay the builder's. The kit leaves it open; this reading is the table's.
- Area 6. The beat of the bats at the act `roots.curtains:walk`: point 23 (kit/02-SUBJECT.md, line 483). The reading taken: the burst is set off by the first cut into the roots at the near end, or by walking past them uncut; how many, their paths and the timing stay the builder's. The kit leaves it open; this reading is the table's.
- Area 7. The act `flooded.under:pull:Ring under the surface`: point 3 (kit/02-SUBJECT.md, lines 445 and 469). The reading taken: four rings; the table pulls them in the order of the stops of the path in world/layout.json, which stands for the order the murals show. What a pull out of that order does is in no source: the table has no row for it. The kit leaves it open; this reading is the table's.
- Area 7. The mechanism "Ring heads and the far door": point 3 (kit/02-SUBJECT.md, lines 445 and 469). The reading taken: four rings; the table pulls them in the order of the stops of the path in world/layout.json, which stands for the order the murals show. What a pull out of that order does is in no source: the table has no row for it. The kit leaves it open; this reading is the table's.
- Area 7a. The mechanism "Loose things": point 17 (kit/02-SUBJECT.md, lines 459 and 482). The reading taken: what the handwriting says has no ruling; the table holds only that its last page warns against taking the idol. The kit leaves it open; this reading is the table's.
- Area 9. The state `escape.logrun`: point 6 (kit/02-SUBJECT.md, lines 448 and 472). The reading taken: the escape passes through the log run; the logs are not a trap. The kit rules it so.
- Area 9. The state `escape.flight`: point 12 (kit/02-SUBJECT.md, lines 454 and 475). The reading taken: the boat waits at the foot of the causeway flight. The kit rules it so.
- Area 9. The mechanism "Collapse, sinking and the wave": "the manager's call on the torrent of the escape, Dec 2, 2026, 9:31 PM MT as the lead passed it on (it was place 44)" (kit/02-SUBJECT.md, lines 311 and 368). The reading taken: the torrent may hit the walker; it is no set-back; the world moves neither the walker's body nor the view for it; the push is seen and heard and may slow the walker's own step; the table has no state for it and moves the walker nowhere. The call rules it so; the lines named are the kit's two that it reads together.
- Area 9. The beat of the alligator as the walker comes to `escape.boat`: point 18 (kit/02-SUBJECT.md, lines 460 and 481). The reading taken: two alligators scatter: the big one and one more; the dark shapes in the wave are logs and wreckage. The kit rules it so.
