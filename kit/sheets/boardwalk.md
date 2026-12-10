# The sheet of the unit `boardwalk`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team)). It is written by a script that copies each line from its file by its number; a quoted line is the kit's own, word for word.

The unit's owner has not read this sheet (the lead's ruling of Dec 9, 2026, 3:56 PM MT).

A second reader has read the copied lines of this sheet (`reading-n3615.md` on `agent/hands-report`, commit `cd9a4c78d`). By the lead's ruling of Dec 9, 2026, 7:18 PM MT, a copied line that the reading found not to hold for the unit is taken out, and a row that begins "Not settled:" or "In part:" stands under a copied line and names what reads against it, or which part of it gives way to a newer line; such a row is no line of the kit and settles nothing. Taken out of this sheet: `kit/02-SUBJECT.md`, line 240.

## The unit in the config

`config/showcase.json`, `units.boardwalk` (without `build`, the build's own numbers):

```json
{
  "name": "The boardwalk",
  "area": "2",
  "lookSample": true,
  "what": "the plank walk over black water between giant trunks, the first vine curtain, and the broken end with open water beyond. The look sample: it holds most of what the outside shares (black water, fog, rays through the canopy, rotten wood, moss, giant trunks, the stone heads far off, the alligator)",
  "keys": [
    "LOOK",
    "S02"
  ],
  "pending": []
}
```

## The route

`kit/02-SUBJECT.md`, The route, line 47:

> Sizes in the tables are the World Inventory's ESTIMATED ones. `world/layout.json` is ruled and final, and it wins over any size in this file (SP4). Where a number is copied from it, the text says "from `world/layout.json`". It is copied so that this file can be read; the layout stays the source.

`kit/02-SUBJECT.md`, The route, line 54:

> - A picture shows a place at one moment. Where the walker does something first (cuts, brushes, lights, pries, pulls), the place starts in the state before it, and the picture shows the state after it (SP1).

`kit/02-SUBJECT.md`, The route, line 61:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 2 | The boardwalk | 01, 02 | Width ESTIMATED 1.4 m. Length UNKNOWN (not settled): only the first ESTIMATED 12 m and the last ESTIMATED 3 m are pictured. Open to the sky. Settled (SP4), from `world/layout.json`: the boardwalk is 21 m long in all: 1.2 m wide for the first 6.4 m, and 1.4 m wide from the first bend to the break. The ESTIMATED 1.4 m is that second run. | A plank walk over black water, winding between giant trunks, ending at a break with open water beyond. Mossy grey planks, bracket fungi, a fallen branch across the deck, thick hanging vines, hanging moss. The vine curtain is not pictured. | Cut vines fall and float. Alligator (outline: glides past just below the broken end; inventory: picture has eye bumps and a faint wake ESTIMATED 12 m out). Planks (outline: a few hanging and floating; inventory: one standing on end, none floating). Settled (SP6): both, in that order. The alligator is first seen far off, as in the picture, then glides past the broken end just below the walker. It is never fought. | Cut the first hanging vine curtain. Walk to the broken end. A big alligator glides past just below you, its eyes shine back in your lantern, and it slides under. |

`kit/02-SUBJECT.md`, The route, line 72:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 2, "What moves or changes" (SP6); area 3, "What moves or changes" (SP7); area 4, "What moves or changes" (SP7, SP3); area 6, "What it is and how it looks" (SP8); area 7a, "What it is and how it looks" (SP10); area 9, "What moves or changes" (SP12, SP13, SP16); area 2a, "Space" (SP5, SP4); area 3, "Space" (SP4); area 4, "Space" (SP4); area 5, "Space" (SP4); area 6, "Space" (SP4); area 7, "Space" (SP15, SP4); area 7, "What the walker does" (SP15); area 7a, "Space" (SP4); area 8, "Space" (SP4); area 9, "Space" (SP4); area 1, "Space" (SP4); area 2, "Space" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "What moves or changes"; area 6, "What moves or changes"; area 9, "What moves or changes"; area 2a, "What moves or changes". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "What moves or changes"; area 2a, "What moves or changes". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, The route, line 77:

> - Area 2: the broken end of the boardwalk is the set-back point of the crossing.

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 97:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Vines that are cut | 2, 3, 4 | Machete swings. | Cut through with machete swings; cut pieces fall and float. Settled (SP7): the vines close the causeway and the gate until they are cut. | Vine curtain across the boardwalk (not pictured); thick vines closing the causeway; leafy vines on the door | 04, 05 |

`kit/02-SUBJECT.md`, Mechanisms, line 106:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Flash and set-back | 5, 6, 9. Settled (SP2): and 2a, for the fall off the broken end. | A log, the spider or the rising water gets the walker. Settled (SP2): a fall counts too. | The picture flashes and the walker is set back to the start of that one obstacle. No health bar and no game over. Ruled (the manager's call, Dec 2, 2026): in the escape each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`. | The logs; the spider; the rising water | none |

## Creatures

`kit/02-SUBJECT.md`, Creatures, line 118:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Big alligator | 1 in areas 1, 2 and 2a; "alligators" (more than one) in area 9. Ruled (the manager's call, Dec 2, 2026): one on the way in (areas 1, 2 and 2a); two in the escape: the big one and one more, the two pairs of eyes of `S14`. The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. | ESTIMATED 3.5 to 4 m long. This figure is loose: scenes show only eye bumps, nostrils and scute tips above the water; thing F shows it whole with nothing of known size beside it. | Areas 1, 2, 2a and 9 (scenes 01, 02, 03, 14; thing F) | Dark olive-black wet hide with rows of raised back scutes; eyes shine orange in the light. | Its wake crosses the water at the landing. Glides past just below the broken boardwalk end and slides under. Eyes shine once more in the crossing. Alligators scatter from the wave. Outline open choice: one lunge; the outline as written: seen, never fought. Settled (SP6): first seen far off, as in the picture, then it glides past the broken end just below the walker. It is never fought. |

`kit/02-SUBJECT.md`, Creatures, line 128:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Pale wading bird | 1 | not settled (UNKNOWN: small and far off) | Area 2, at the far wall (scene 02) | Pale; reads as a small heron (uncertain). | None asked. Picture only: it stands at the far wall. |

`kit/02-SUBJECT.md`, Creatures, line 130:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Big alligator, "How it moves" (SP6); row Giant spider, "Size" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Giant spider, "How it moves"; row Big alligator, "How many"; row Fireflies, "How it looks"; row Bats, "How it moves"; row Things that brush past under the water, "How it moves". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): row Bats, "How many"; row Bats, "Size"; row Bats, "Where"; row Bats, "How it looks"; row Things that brush past under the water, "How many"; row Things that brush past under the water, "Size"; row Things that brush past under the water, "How it looks". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Creatures, line 132:

> Two creatures are units of their own, the big alligator (`alligator`) and the giant spider (`spider`). What each does, the hits it takes to fall and what it never does are in `creatures`. The alligator is a presence: it is seen, and it never touches the walker. There is one on the way in, the big one. In the escape there are two, the big one and one more, the two pairs of eyes of `S14`: they scatter from the wave in the water of the crossing as the boat passes (cue C05). The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. The small life (the snake, the fish, frogs, fireflies, bats, insects, snails, the wading bird) belongs to the unit of the area it lives in. How a creature is made to move like an animal: `kit/03-METHOD.md`, The creatures.

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 164:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 2 | Low sun at the upper right: gold-white shafts through the fog across the temple front. | Fog glow, pale gold, greyer at the left, the fill light. The walker's lantern, warm orange (STATED by the outline; not in frame). | The lantern makes the alligator's eyes shine. Left dark: near sides of the two foreground trunks, the water under the deck. |

`kit/02-SUBJECT.md`, Light by area, line 188:

> A room is never lit by a light that comes from nothing. Every pool of light in the tables has its thing: the sun, a hole in the roof that lets its light in, or the walker's lantern. No fire stands anywhere in this world but the lantern. How the light is made: `kit/03-METHOD.md`, Light and the carried light. The `light` diagnostic view shows it. In this project the `fires` diagnostic view shows which sun shafts are on: `fires` in `world/layout.json` holds the sun shafts, since no fire stands here (`kit/04-LOOK.md`, 9. Diagnostic views).

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area, line 195:

| Area id | Effects |
|---|---|
| 2 | Fog, thickest behind the temple, far trunks flat grey shapes; V wake and reflections of the temple front and heads; duckweed and floating scum along the causeway wall and round the trunks. |

## Materials

`kit/02-SUBJECT.md`, Materials, line 211:

> - Wood, bark and roots (8): Swamp trunk bark; Dock and boardwalk wood; Boat wood; Spiked log: bark, cut end and spikes; Pale root bark of the temple tree; Hanging root curtain; Bark of the heart tree; Cracked grey root bark

`kit/02-SUBJECT.md`, Materials, line 212:

> - Plants and fungus (5): Duckweed; Hanging moss; Leafy door vines; Bracket fungus; Fern

`kit/02-SUBJECT.md`, Materials, line 213:

> - Water and silt (5): Black swamp water; Brown shallow water; Brown flood water; Dusk surf and foam; Silt floor

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 229:

| What the walker does | With | What answers |
| --- | --- | --- |
| Cuts vines, hanging roots, webs, reeds and the log ropes | The machete, swung | Cut pieces fall, and float where there is water. A cut rope drops its log |

## The units

`kit/02-SUBJECT.md`, The units, line 387:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `boardwalk` | The boardwalk (the look sample) | 2 | Phase 3 | The plank walk between the giant trunks to its broken end, the first vine curtain, and with it the look the outside shares: black water, fog, rays through the canopy, rotten wood, moss, the stone heads far off | `LOOK`, `S02` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 401:

> - The look-sample unit is `boardwalk`. Why: it is his own pick, and it holds most of what the outside shares: black water, fog, rays through the canopy, rotten wood, moss, giant trunks, the stone heads far off, the alligator. `LOOK` is not the target for its alligator, its vine stems or its carved heads; `S02`, `T-F`, `T-G` and `T-H` show them as built (SP14).

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 414:

| Area id | Views missing |
|---|---|
| 2 | 1: the first vine curtain across the boardwalk, before and after it is cut; 2: the middle of the boardwalk, winding between the giant trunks; 3: the broken end close up, snapped posts, planks hanging and floating |

`kit/02-SUBJECT.md`, Views no picture shows, line 415:

| Area id | Views missing |
|---|---|
| 2, 2a | 4: the alligator just below the walker with its eyes shining in the lantern, and its eye-shine off to one side in the crossing; 5: the climb down from the broken end into the water |

`kit/02-SUBJECT.md`, Views no picture shows, line 417:

| Area id | Views missing |
|---|---|
| 1, 2, 2a, 3 | 7: views back: the boat from the dock, the broken boardwalk from the crossing, the crossing from the top of the steps |

`kit/02-SUBJECT.md`, Views no picture shows, line 439:

> Before it builds one of these views, the builder makes a working picture for it, in the look of the keys, and logs it (`kit/06-ASSETS.md`, Generated and working pictures). A working picture guides the build. It is never a critic target and never shown to Brandon as approved.

## Points the pictures do not settle

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 464:

> 22. The length of the whole route: the outline says roughly 100 m of walking in; the ESTIMATED lengths add up to about 120 m (about 103 m with the shorter causeway of scene 02), not counting the unpictured middle of the boardwalk or any passages between rooms.

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 503:

> - The look-sample unit's second view, `boardwalk.look`, is the camera of `LOOK` as `world/layout.json` gives it. Its still sits beside `LOOK`. It is taken at the same tick as `boardwalk.test`. One tick fixes the state of the world for both stills (the manager's call, Dec 2, 2026). Here: the vine curtain (z 44.5) is cut and its pieces lie on the planks. The tick lies within the walker's 8 s stop at the broken end (z 40.6; the deck ends at z 40): the alligator, on its line, has passed the deck's end and glides off to the right of the deck. The builder picks the tick, through both cameras, at which most of the alligator shows from the camera of `LOOK`. From neither camera is the alligator's line whole. Why near: his words of Dec 1, 2026, 3:23 PM MT, and his look pick both have it near (SP6). The builder checks this in the scene and logs what it finds. The walker's hands and tools are not drawn in the two stills. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The builder records the tick and the place of the light in `kit/PROGRESS.md` under "Decisions made by the Builder". A still's take need not be the film's take.

`kit/02-SUBJECT.md`, Framing checks, line 504:

> - `alligator.test` is not the camera of `S02`. From that camera the alligator's line is hidden under the planks where it crosses the axis, half a metre past the end of the deck, and shows only to the left and to the right of the deck, never whole. It is a view at the walker's eye height (`walk.eyeHeightM`) from the walker's stop at the broken end of the boardwalk, which is the path point [0, -0.7, 40.6] of `world/layout.json`, looking down at the water just past the end of the deck. It is taken at the tick the alligator glides past below with its eyes shining in the lantern. No picture is taken at this camera, so its still has no picture at its camera (`beside` is "none"). `S02` and `T-F` are its look targets (`lookTargets`), for the animal (form, hide, eyes, how much of it shows above the water), not for where it swims. At a review stop its still is shown beside its look targets. `boardwalk.test` stays the camera of `S02`. The builder places the view and records the place and the tick in `kit/PROGRESS.md` under "Decisions made by the Builder" (the manager's call, Dec 2, 2026).

`kit/02-SUBJECT.md`, Framing checks, line 506:

> - The `hands` unit has no scene picture. Its test view, `hands.test`, is the walker's own view, at `walk.eyeHeightM`, of both hands with the machete and the lantern held up. It has no picture at its camera (`beside` is "none"); its look targets are `T-A` and `T-B` (`lookTargets`). At a review stop its still is shown beside its look targets. It is taken in the look-sample unit, on the performer's path, in that unit's light: on the boardwalk in the shadow of the trunks, where the lantern's light shows. The builder places it and records the place and the tick in `kit/PROGRESS.md` under "Decisions made by the Builder" (the manager's call, Dec 2, 2026).

## Its views

`config/showcase.json`, `views`, the views of the unit and the two test views that stand in it:

`views["boardwalk.test"]`:

```json
{
  "unit": "boardwalk",
  "camera": "world/layout.json, the camera of S02",
  "beside": "S02",
  "state": {
    "preset": "setback.boardwalk.end",
    "tick": 479,
    "note": "The same state as views.boardwalk.look.state, whose note says how the preset and the tick were found (the lead's rulings of 10:04 AM MT and of 3:06 PM MT, Dec 3, 2026): one tick fixes the state of the world for both stills. tests/creatures/alligator-judged.test.ts holds the tick and prints the share of the built alligator's skin that shows from the camera of S02 at it. Until 3:06 PM MT, Dec 3, 2026 the tick was 348, at which 20,569 pixels of a 1280x720 still from the camera of S02 were the stand-in alligator's own (measured 10:19 AM MT, Dec 3, 2026)."
  }
}
```

`views["boardwalk.look"]`:

```json
{
  "unit": "boardwalk",
  "camera": "world/layout.json, the camera of LOOK",
  "beside": "LOOK",
  "state": {
    "preset": "setback.boardwalk.end",
    "tick": 479,
    "note": "The state the still of this view is drawn in, the state LOOK shows (the lead's ruling of 10:04 AM MT and word of 10:12 AM MT, Dec 3, 2026): the world made anew from the preset, with the config's seed and no inputs, at this tick after it. The preset is the set-back point at the boardwalk's broken end: the vine curtain is cut and its pieces have come to rest (curtain.cut true, fallenTicks past the fall), the walker stands at the broken end, and the alligator glides on its line (scenes_near_builder read the same off LOOK at 10:08 AM MT, Dec 3). The tick is 479 (the lead's ruling of 3:06 PM MT, Dec 3, 2026, on kit/07-QUALITY-BAR.md, Judged views; changed from 348 by creatures_builder on that word): the last tick of the walker's 8 s stop at the broken end, which is world/layout.json's (the stop_s of the path point the preset puts him on, by clock.tickHz: ticks 0 to 479 after the preset; walk_builder, 3:09 PM MT, Dec 3, 2026). The built alligator lies afloat with every dry point of it right of the deck from both cameras from tick 466 to tick 493 after the preset (with creatures.alligator.build.underAfterPassM and the body handed in from the bake at edc3a1e7; from tick 464 with the body of d1c1a352 before it, from tick 466 with that of df9f92b0, from tick 467 with that of 830cca5, from tick 466 with that of ca76a73), and of the ticks that lie in that row and in the stop this is the one at which the largest share of its skin's points shows from the camera of LOOK: the share rises with every tick as its tail comes out from behind the deck. tests/creatures/alligator-judged.test.ts holds all three and prints the shares; it is to be run again when the body handed in or the layout changes. Before it the tick was 348, found by code at 10:19 AM MT, Dec 3, 2026 on the page of agent/core with the stand-in alligator: of the even ticks 0 to 960 the one at which most pixels of a 1280x720 still from the camera of LOOK were the stand-in's own (15,730); the built alligator of the 1:43 PM MT ruling has not yet passed the deck's end at that tick. boardwalk.test carries the same state: one tick fixes the state of the world for both stills."
  },
  "note": "The look-sample view: the look-sample unit seen from the camera of the key LOOK, judged beside LOOK. It is taken at the same tick as boardwalk.test: one tick fixes the state of the world for both stills. The walker's hands and tools are not drawn in them. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The builder records the tick and the place of the light in kit/PROGRESS.md. A still's take need not be the film's take. The state of the world at that tick: the vine curtain is cut and its pieces lie on the planks, and the tick lies within the walker's 8 s stop at the broken end, where the alligator, on its line, has passed the deck's end and glides off to the right of the deck; the builder picks the tick, through both cameras, at which most of the alligator shows from the camera of LOOK. Full text: kit/07-QUALITY-BAR.md, Judged views. The manager's call (Dec 2, 2026)."
}
```

`views["hands.test"]`:

```json
{
  "unit": "hands",
  "camera": "the walker's own view, at walk.eyeHeightM, of both hands with the machete and the lantern held up, taken in the look-sample unit (boardwalk) on the performer's path, in that unit's light: on the boardwalk in the shadow of the trunks, where the lantern's light shows",
  "fovDegrees": "formats.captureFovDegrees",
  "tier": "film",
  "format": "formats.sceneStill",
  "beside": "none",
  "state": {
    "preset": "boardwalk",
    "tick": 0,
    "note": "The world made anew from the preset, with the config's seed and no inputs, at this tick. The preset `boardwalk` puts the walker where the performer's path enters the boardwalk (world/layout.json, area 2, path point 0), in the look-sample unit, with the machete in the main hand and the lantern in the other: the moment the hands first carry both things in that unit's light. In the performer's whole take the walker enters the boardwalk at tick 2573 (MEASURED from out/work/walk/whole.inputs.take.json, the take of his newer list with batch 20 on main, Dec 4, 2026, 3:32 AM MT; 2503 in the take before it; the lead's note n2300, D). Proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT): it stands unless the lead's next note overrules it."
  },
  "lookTargets": [
    "T-A",
    "T-B"
  ],
  "note": "No scene picture shows the walker's hands, so its still has no picture at its camera (beside is \"none\"); at a review stop it is shown beside its look targets; lookTargets names the sheets the critics read for the look of the two things held up. It is taken in the look-sample unit because that unit is built first and the hands are among the things Brandon checks at Review stop 1, with no question of their own. The builder places the view and records the place and the tick in kit/PROGRESS.md under Decisions made by the Builder. The manager's call (Dec 2, 2026)."
}
```

`views["alligator.test"]`:

```json
{
  "unit": "alligator",
  "camera": "at walk.eyeHeightM, from the walker's stop at the broken end of the boardwalk (world/layout.json: the path point [0, -0.7, 40.6]), looking down at the water just past the end of the deck, at the tick the alligator glides past below with its eyes shining in the lantern",
  "fovDegrees": "formats.captureFovDegrees",
  "tier": "film",
  "format": "formats.sceneStill",
  "beside": "none",
  "state": {
    "preset": "setback.boardwalk.end",
    "tick": 479,
    "note": "The state of boardwalk.test and boardwalk.look, and their tick: the walker stands at his stop at the boardwalk's broken end (world/layout.json: the path point [0, -0.7, 40.6]), the last tick of his 8 s stop there, and the alligator glides on its line below the end of the deck. One state for the three views, so that the animal is judged in the frame the look sample is judged in. Proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT): it stands unless the lead's next note overrules it."
  },
  "place": {
    "lookAt": [
      1.3,
      -1.35,
      37.06
    ],
    "note": "No `p`: the walker of the state stands at the stop already. `lookAt` is the middle of the alligator at the view's own tick, to the centimetre, as the world's own run gives it in the view's state: under the water of the boardwalk (the boardwalk's water_level_y of world/layout.json), ahead of the walker's stop and to the right of his line, so that the animal stands in the frame as the view's `camera` asks. Before, it was a point on the water on the walker's line, 1.6 m past his stop, and at the view's tick the animal's nose stood over the frame's upper edge. Moved by engine_builder on the lead's word as the deputy's note n3064 passed it on (Dec 7, 2026, 9:01 AM MT); these words set to the moved point on the lead's word of 10:22 AM MT, as the deputy passed it on at 10:26 AM MT. First proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT)."
  },
  "lookTargets": [
    "S02",
    "T-F"
  ],
  "note": "Not the camera of S02: from that camera the alligator's line is hidden under the planks where it passes the deck, and shows only to the left and to the right of the deck, never whole. No picture is taken at this camera, so its still has no picture at its camera (beside is \"none\"); at a review stop it is shown beside its look targets. S02 and T-F are the look targets for the animal (form, hide, eyes, how much of it shows above the water), not for where it swims. The builder places the view and records the place and the tick in kit/PROGRESS.md under Decisions made by the Builder. The manager's call (Dec 2, 2026)."
}
```

## Its keys

`config/showcase.json`, `units.boardwalk.keys`: `LOOK`, `S02`. `units.boardwalk.pending`: []. `keysPending`: {}.

`keys.LOOK`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - R2 A2 - 2720x1530.png",
  "now": "references/drafts/round-2/Swamp Temple Expedition - R2 A2 - 2720x1530.png",
  "sha256": "cf5e2a6bbf6d6eed758d03e5a0a7de0807174f9883d74aaec4c2d1fc52a2b0a6",
  "shows": "Look Round 2, picture A2, the heavier treatment: the broken end of the boardwalk over black water, with fog, light rays through the canopy, rotten wood, moss, giant trunks, the stone heads and the temple far off, and the alligator in the water",
  "words": "Brandon, Dec 1, 2026, 4:34 PM MT: \"I think I like the heavier treatment. I appreciate the sunrays poking through. I like when experiences do stuff like that with lighting. It really makes it feel more atmospherical and real.\"",
  "note": "Brandon's own pick, of Dec 1, 2026, and the target of the look. It was the only key until Dec 2, 2026 (keysPendingWords). The file was copied from now to file, byte for byte, with references/approved/MANIFEST.sha256, when the kit was made final (Dec 2, 2026)."
}
```

`keys.S02`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR2 02 Break - 2720x1530.png",
  "now": "references/drafts/scene-round-2/Swamp Temple Expedition - SR2 02 Break - 2720x1530.png",
  "sha256": "aa1aa17e559c585ab64b10060fd165e6026714ba617013be7f2b19020e583925",
  "shows": "The broken boardwalk: the broken end of the boardwalk, open black water beyond, the causeway and the temple far off, the alligator far out in the water",
  "units": [
    "boardwalk",
    "alligator"
  ],
  "note": "The target for the broken end, the water, the light and the mood. Not a target for how large the temple stands beyond the break: the picture draws the temple front, the flight and the stone heads about 2.8 times larger than they stand from the broken end, and the causeway longer than the World Layout has it (World Layout, fourth pass, Dec 2)."
}
```

## Its settled points

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 526:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP6 | The alligator is first seen far off, as in the picture, then glides past the broken end just below the walker. It is never fought. | His words of Dec 1, 2026, 3:23 PM MT: "a big alligator swimming by you". The picture shows it far off. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 531:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP11 | The snapping board is dropped; the broken boardwalk does that job. | The outline's change note of Dec 1, 2026, 3:51 PM MT, after his words of Dec 1, 2026, 3:48 PM MT on the broken bridge. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 534:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP14 | The look pick `LOOK` is not the target for its alligator, its vine stems or its carved heads. `S02` and `T-F`, `T-G`, `T-H` show them as built. | The manager's ruling of Dec 1, 2026. |

`config/showcase.json`, `settled`, `SP1`:

```json
{
  "id": "SP1",
  "point": "Pictures show a place at one moment. Where the outline has the walker do something first (cut, brush, light, pry, pull), the place starts in the state before it, and the picture shows the state after it.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline"
}
```

`config/showcase.json`, `settled`, `SP4`:

```json
{
  "id": "SP4",
  "point": "Sizes: world/layout.json wins over an ESTIMATED size read off a picture.",
  "from": "the manager's ruling (Dec 1, 2026)"
}
```

`config/showcase.json`, `settled`, `SP6`:

```json
{
  "id": "SP6",
  "point": "The alligator is first seen far off, as in the picture, then glides past the broken end just below the walker. It is never fought. One on the way in; two in the escape, the big one and one more, the two pairs of eyes of S14.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (area 2) and his words of Dec 1, 2026, 3:23 PM MT: \"a big alligator swimming by you\"; the count in the escape is the manager's ruling (Dec 2, 2026); rests on S02 and S14, keys of the final picture set (keysPendingWords)"
}
```

`config/showcase.json`, `settled`, `SP7`:

```json
{
  "id": "SP7",
  "point": "The vines close the causeway and the gate until they are cut. The pictures show them cut or out of frame.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (areas 3 and 4) and his words of Dec 1, 2026, 2:58 PM MT: \"cut vines out the way with your machete\"; rests on S04 and S05, keys of the final picture set (keysPendingWords)"
}
```

`config/showcase.json`, `settled`, `SP10`:

```json
{
  "id": "SP10",
  "point": "Inside light: shafts of light through the roof holes as the pictures show, and the lantern as the walker's own light everywhere else.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (Look to aim for); rests on the scene pictures, keys of the final picture set (keysPendingWords)"
}
```

`config/showcase.json`, `settled`, `SP11`:

```json
{
  "id": "SP11",
  "point": "The snapping board is dropped; the broken boardwalk does that job.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline's change note of Dec 1, 2026, 3:51 PM MT, made on his words of Dec 1, 2026, 3:48 PM MT: \"it would be nice if the bridge was like broken, and we had to walk through the water. I think that would be like really cinematic\""
}
```

`config/showcase.json`, `settled`, `SP12`:

```json
{
  "id": "SP12",
  "point": "The last look back: the picture shows the flood part-way. The film ends with only the tree crown above water, as the outline says.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (area 9); rests on S14, a key of the final picture set (keysPendingWords)"
}
```

`config/showcase.json`, `settled`, `SP14`:

```json
{
  "id": "SP14",
  "point": "The look pick LOOK is not the target for its alligator, its vine stems or its carved heads; S02 and T-F, T-G, T-H show them as built (STATED in the Scene Round 1 brief).",
  "from": "the manager's ruling (Dec 1, 2026); STATED in the Scene Round 1 brief; rests on S02, T-F, T-G and T-H, keys of the final picture set (keysPendingWords)"
}
```

`config/showcase.json`, `settled`, `SP15`:

```json
{
  "id": "SP15",
  "point": "The flooded room: the stair comes down into waist-deep water (1.0 m). The waist-deep floor is a wading ledge on three sides: a landing 1.2 m deep at the foot of the stair, a ledge 1.4 m wide along the walker's right wall, and a ledge 1.4 m wide in front of the back wall, widened at its left end to meet the side doorway. Everything else, out to the left wall, is the deep pool: its floor is 2.0 m under the surface, a stone kerb 0.2 m high marks its edge, and the walker is stopped 0.15 m short of the kerb. The pool is looked into, and the walker's head can go under the water at its edge; it is not walked into. The sunken heads, the fish and the ring head under the surface are in the pool. Four rings: back wall left, back wall right, the far half of the right wall (half in the water), and one under the surface at the edge of the landing. The middle head, which has no ring, rides on the far door. Every ring, the far door and the side doorway are reached from the ledge.",
  "from": "the manager's ruling (Dec 1, 2026); on the World Layout, 11:18 PM and 11:29 PM MT; world/layout.json carries the numbers"
}
```

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 548:

> Differences the layout leaves against the pictures. On each, the picture is a target for the look and not for the thing named. `world/layout.json` lists all nine under `differences`, and it wins over this list:

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 550:

> - `S02`: how far the stone heads and the temple stand beyond the break, and the length of the causeway. The picture draws the causeway about 23 m long; the layout has 16 m.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 558:

> - `LOOK`: how far the stone heads and the temple stand beyond the break, and the causeway lying at the water with no flight.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 564:

> - A boardwalk that runs whole and tidy all the way to the temple (Look Round 1, picture A). Brandon (Dec 1, 2026, 3:48 PM MT): "it would be nice if the bridge was like broken, and we had to walk through the water. I think that would be like really cinematic" The boardwalk is broken and the walker wades.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 568:

> - Dry, clean planks; vines as a few smooth green tubes with clean cuts; water as an empty black mirror with nothing on it and nothing under it (Look Round 1).

`kit/06-ASSETS.md`, Settled differences, line 82:

> - `S02`: not a target for how far the stone heads and the temple stand beyond the break, or for the length of the causeway. The camera is held on the deck at the broken end, where the broken planks lie across the bottom of the frame as the picture has them, and from there the match does not pass. The picture draws the temple front, the flight and the heads about 2.8 times larger than they stand from there, and the causeway about 23 long where the layout has 16.

`kit/06-ASSETS.md`, Settled differences, line 90:

> - `LOOK`: not a target for how far the stone heads and the temple stand beyond the break, or for the causeway lying at the water with no flight.

`world/layout.json`, `differences`:

> 02 (does not pass, worst 619 px, 22.7 percent of width): look target only for how far the stone heads and the temple stand beyond the break, and for the length of the causeway. Held on the deck at the broken end, the broken planks lie across the bottom of the frame as the picture has them; the picture draws the temple front, the flight and the heads about 2.8 times larger than they stand from there, and the causeway about 23 m long where the layout has 16 m.

`world/layout.json`, `differences`:

> LOOK (weak pass, worst 115 px, 4.2 percent of width): look target only for how far the stone heads and the temple stand beyond the break, and for the causeway lying at the water with no flight.

## The film

`kit/01-BRIEF.md`, The film, line 79:

> - Review stop 1 (`review.stops`) shows the look-sample unit as two stills, one beside his look pick and one beside its scene picture (`boardwalk.look` beside `LOOK`, and `boardwalk.test` beside `S02`); a clip of it in motion; and the human-motion test clip (walking, looking and picking something up). It holds the recording of the full film: the full film is not recorded until Brandon has seen the human-motion test clip and said it feels human. How many rounds that takes is UNKNOWN.

## The nine moments

`kit/01-BRIEF.md`, The nine moments, line 97:

| # | Moment (the outline's words) | Units | Pictures |
| --- | --- | --- | --- |
| 2 | The first vine curtain is cut and the swamp opens up. | `boardwalk`, `hands` | `LOOK`, `S02`, `T-A` |

`kit/01-BRIEF.md`, The nine moments, line 98:

| # | Moment (the outline's words) | Units | Pictures |
| --- | --- | --- | --- |
| 3 | The alligator passes the broken end of the boardwalk, and then you wade across. | `boardwalk`, `alligator`, `crossing` | `S02`, `S03`, `T-F` |

## The card

`kit/01-BRIEF.md`, The card, line 197:

> - Source: the look-sample unit, `boardwalk`, seen in first person at its view `boardwalk.look`, the camera of `LOOK`, Brandon's own pick. The performer stands still on the boardwalk and holds the view, with only a person's small sway, while the rays move in the fog and the water stirs. What `LOOK` is not a target for is settled point SP14. It is a seamless loop: the frame after the last matches frame 0. The planner's call (Dec 1, 2026). Named fallback if a seamless loop cannot be made to look natural: the film's own frames of that unit, starting on the frame that matches `LOOK`.

## The parts register and fallback chain

`kit/03-METHOD.md`, The parts register and fallback chain, line 77:

| Part or group | Unit | Method section |
| --- | --- | --- |
| The shared look outside: black water, fog, sun rays, bark, rotten wood, moss, duckweed | `boardwalk` | The places; Light and the carried light; Fog and sun shafts; Water |

`kit/03-METHOD.md`, The parts register and fallback chain, line 81:

| Part or group | Unit | Method section |
| --- | --- | --- |
| The sun, the sky's soft light, the daylight through the roof holes, the dusk of the escape, the lantern's light | `boardwalk`, then every unit | Light and the carried light |

`kit/03-METHOD.md`, The parts register and fallback chain, line 82:

| Part or group | Unit | Method section |
| --- | --- | --- |
| The fog, the sun's shafts in the air, the canopy and its gaps | `boardwalk`, then every unit | Fog and sun shafts |

`kit/03-METHOD.md`, The parts register and fallback chain, line 83:

| Part or group | Unit | Method section |
| --- | --- | --- |
| Open water, the crossing, the flooded room, the view under the surface, the fish | `boardwalk`, `crossing`, `flooded` | Water |

`kit/03-METHOD.md`, The parts register and fallback chain, line 87:

| Part or group | Unit | Method section |
| --- | --- | --- |
| Small life: frogs, bats, the snake, fireflies, insects, the things under the water | the unit of its area | The creatures |

Not settled: no row of the Creatures table (`kit/02-SUBJECT.md`, lines 120 to 126) places small life in area 2; only the insects could come there, "round the lantern (outline)" (line 125). Whether that makes a part of this unit, no kit line says.

## The places

`kit/03-METHOD.md`, The places, line 117:

> - Verification test (the early test, Phase 3): the look-sample unit `boardwalk` at `boardwalk.look` beside `LOOK`, and at `boardwalk.test` beside its scene picture, each at its picture's size, with the measured distance of `quality.measures.patchesPerView` fixed patches logged each round, `quality.measures.texelsPerPixelMin` met in the `texels` diagnostic view, and the critics' scores (`kit/07-QUALITY-BAR.md`, The critics). No unit's number can pass 6 while no comparison pictures exist (`kit/07-QUALITY-BAR.md`, The critics, Until the sets exist), so only Brandon's word at Review stop 1 passes this test (the manager's call, Dec 2, 2026). The way of working that passes there is the way every other unit is made. The frames of Review stop 1 have parts of other units in a straight line of sight: in the two stills the water beyond the broken end with its trunks, its old posts and the fallen head (unit `crossing`), the causeway with its kerbs, its flight, its heads and the vines that close the way (unit `causeway`) and the temple front with its tiers, its door frame, the tree on its roof and the two trunks beside it (unit `gate`), and, where a clip looks back, the water, the trunks, the dock and the first run of the boardwalk at the landing (unit `landing`). So the quality team builds in Phase 3 the parts of those units that a frame of the stop has in sight, to the finish the frames of the stop need, and no further. Each stays a part of its own unit in `parts/PARTS.json`, is `built` when the `standins` diagnostic view flags none of it in any frame of the stop, carries the mark `sample` there until its unit has finished it, and is finished in Phase 4, with its unit (the manager's call, Dec 2, 2026; `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team)).

## Hero things

`kit/03-METHOD.md`, Hero things, line 157:

> - Verification test (the early test, Phase 3): one hero thing in the look-sample unit: one causeway head (`T-G`), as it stands far off in `boardwalk.test`, small and in the top third of the frame, and in a close still at the film tier beside its sheet. The close still is the planner's call (Dec 1, 2026): the walker passes the heads at arm's length on the causeway. That one head is the one part of another unit that Phase 3 finishes for a near view: the close still is this test's own view, not a frame of Review stop 1, and the rest of `causeway` is built in Phase 3 only as far as the frames of the stop need (The places, the verification test).

In part: the "close still at the film tier beside its sheet" is the view `causeway.head`, which stands in the unit `causeway`, not in this one (`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, line 40, copied below); and "the walker passes the heads at arm's length on the causeway" gives way to `kit/addenda/014-the-layouts-ninth-pass.md`, line 66, copied below (his path passes the near heads' boxes at 2.5 m, so the close still is taken off the path). The head far off in `boardwalk.test` holds.

## Fog and sun shafts

`kit/03-METHOD.md`, Fog and sun shafts, line 191:

> - Planned, the canopy: the canopy is not in the layout. The builder builds it over areas 1 to 4 and places its gaps so that shafts fall where `LOOK` and `S02` show them. Of the outdoor areas only area 1 holds a sun-shaft point in the layout. For areas 2, 2a, 3 and 4 the builder places the gaps from the pictures and logs each in `kit/PROGRESS.md`.

`kit/03-METHOD.md`, Fog and sun shafts, line 193:

> - Verification test (the early test): Phase 0, the heavy test scene has fog with shafts through a canopy, and `npm run budget` gives its seconds a frame. Phase 3, in the look sample, at `boardwalk.look` beside `LOOK`: the count and direction of the shafts, their brightness against the fog on measured patches, and in the clip fog that moves through a shaft whose edges hold. The `light` diagnostic view with `sun` alone. A frame drawn alone equals the same frame drawn in a run. Inside: Phase 4, the unit `roots` as the second sample, each of its three shafts beside its picture: where it starts, where it lands, its brightness against the dark on measured patches, and mist that moves through a shaft whose edges hold.

## Water

`kit/03-METHOD.md`, Water, line 207:

> - Verification test (the early test, Phase 3): the boardwalk has the water. Stills at `boardwalk.look` beside `LOOK`: the reflections of the trunks land where the picture has them, and the reflection of the temple front lies under the temple front where `world/layout.json` has it (`LOOK` is not a target for how far the temple stands beyond the break). A clip of `quality.clipSeconds` seconds in which the ripples move without popping, banding or sliding with the view. The rings of a thrown stone are tested with the loose stone the human-motion clip throws from the deck (The performer, below). The `water` diagnostic view shows the surface, the depth and the rings. The wading and the view under the surface are tested on the crossing's blockout in the same phase, with one fish school.

## The creatures

`kit/03-METHOD.md`, The creatures, line 214:

> The spider (`T-E`) is fought in the hall of roots. The alligator (`T-F`) is a presence and is never fought (settled point SP6). Small life: fish, frogs, bats, the snake, fireflies, insects, and the things under the water of the crossing. What each does, how many hits it takes and what it never does: `creatures` and `kit/02-SUBJECT.md`, Creatures.

## 2. What sells the subject

`kit/04-LOOK.md`, 2. What sells the subject, line 31:

> 5. Nothing twice. Every plank, post, vine, root, trunk and carved head differs from its neighbour, and some are broken, fallen or half sunk. Gives it away: two heads with the same face and tilt; a row of matching planks; one trunk copied round the frame.

`kit/04-LOOK.md`, 2. What sells the subject, line 32:

> 6. Vines and roots that are wood. Woody stems with bark, hair roots and hanging moss, in many thicknesses, layered deep. A cut end is pale, fibrous and splintered, and chips lie where it fell. Gives it away: smooth green tubes; a clean flat cut; a root that could pass for a snake.

`kit/04-LOOK.md`, 2. What sells the subject, line 33:

> 7. Size. Buttressed trunks many times the walker's width, carved heads taller than the walker, a temple front under a tree bigger than the temple. Gives it away: a place that reads as a tabletop model; a door or a step sized for nobody.

## 4. The lens and camera

`kit/04-LOOK.md`, 4. The lens and camera, line 62:

> - The two stills of the look sample, `boardwalk.test` and `boardwalk.look`: one tick fixes the state of the world for both. The walker's hands and tools are not drawn in them. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The builder records the tick and the place of the light in `kit/PROGRESS.md`. A still's take need not be the film's take (the manager's call, Dec 2, 2026; `kit/07-QUALITY-BAR.md`, Judged views). In this project the cameras are those of `S02`, at [0.508, 0.55, 42.6], and of `LOOK`, at [-0.032, 0.55, 46.0], both 1.25 m over the deck (`world/layout.json`); the deck ends at z 40 and the vine curtain hangs at z 44.5. The state: the curtain is cut and its pieces lie on the planks. The tick lies within the walker's 8 s stop at the broken end: the alligator, on its line, has passed the deck's end and glides off to the right of the deck, and the builder picks the tick, through both cameras, at which most of it shows from the camera of `LOOK`. MEASURED by the manager from the layout: the deck's end hides the water over the deck's width nearer than about z 39.0 from the camera of `S02` and z 37.6 from that of `LOOK`, and the line crosses the deck's width at z 39.3 to 39.6; near the deck the line shows from `LOOK` for x from about -3.0 to -2.3 and from about 1.0 to 3.5, and from `S02` for x from about -1.6 to -1.2 and from about 0.8 to 3.4: to the left and to the right of the deck, and hidden between, so it is whole in neither; on its last leg, toward [7, -1.2, 28.5], it is out of `LOOK`'s frame or behind the near right trunk. Why near: Brandon's words of Dec 1, 2026, 3:23 PM MT, on the alligator, and his look pick both have it near (his words: `kit/02-SUBJECT.md`, The world and subject; his look pick: 1. The bar). The builder checks these figures in the scene and logs what it finds.

In part: four figures of the alligator's line are those of the line before the sixth pass and give way to `kit/addenda/008-the-layouts-sixth-pass.md`, lines 25, 28 and 30, and `kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, line 21, all copied below. The line goes across the axis at z 37.96 (line 28), where this line has "the line crosses the deck's width at z 39.3 to 39.6"; it shows from `LOOK` for x -3.03 to -0.97 (addendum 012, line 21), where this line has "about -3.0 to -2.3"; the frame of `S02` takes it in from x -1.96 to its end (line 30), where this line has "from about -1.6 to -1.2 and from about 0.8 to 3.4"; and it ends at [4.4, -1.2, 28.5] (line 25), where this line has "toward [7, -1.2, 28.5]". The rest of the line holds.

## The frame interface

`kit/05-ARCHITECTURE.md`, The frame interface, line 170:

> - `fires`: no fire stands in this project but the lantern, and the `fires` lists of `world/layout.json` hold the sun-shaft points. So this view shows which sun shafts are on and how far each one's light reaches. Outside, only area 1 holds a point; the shafts of areas 2, 2a, 3 and 4 come from the gaps of the canopy the builder builds (`kit/03-METHOD.md`, Fog and sun shafts). Inside, areas 5, 7, 7a and 8 hold one each and area 6 holds three. The direction of the sun outside is the layout's top-level key `sun`.

## The approved images

`kit/06-ASSETS.md`, The approved images, line 13:

| File | Key | Target for |
| --- | --- | --- |
| `references/approved/Swamp Temple Expedition - R2 A2 - 2720x1530.png` | `LOOK` | `boardwalk`, the look-sample unit, and the look of every outside unit: the fog, the sun rays, the colour and the contrast. Not its alligator, vine stems or carved heads (settled point SP14; `kit/04-LOOK.md`, 1. The bar) |

## Machine checks

`kit/07-QUALITY-BAR.md`, Machine checks, line 53:

| Check | From | What it reads | What fails it |
| --- | --- | --- | --- |
| Places start in the state before the walker acts | Phase 2 on stand-ins, then for each unit as it lands | The state at the tick the walker first enters each area, from the route list of `npm run walk` (settled point SP1) | Any of these is not so at first entry: the machete is in the mooring post and the lantern on its hook, the vine curtain closes the boardwalk, the vines close the causeway and cover the door, the round door is shut, the roots cover the murals, the webs are whole, the idol is held in the roots; a picture's state that cannot be reached by doing what the route asks |

## Deliverable checks

`kit/07-QUALITY-BAR.md`, Deliverable checks, line 93:

> - Phase 3: the look-sample unit beside its pictures (`boardwalk.look` beside `LOOK`, `boardwalk.test` beside its scene picture), its clip and the human-motion test clip exist and were delivered (Review stop 1). No stand-in shows in any of them (Machine checks, the Stand-ins row).

## Judged views

`kit/07-QUALITY-BAR.md`, Judged views, line 131:

> - `boardwalk.look` is taken at the same tick as `boardwalk.test` (the planner's call, Dec 1, 2026): one tick fixes the state of the world for both stills, so they show one state from two cameras. The walker's hands and tools are not drawn in them. The carried light is placed for each still at that still's own camera: where it rides on a walker standing at the camera's place in plan. The builder records the tick and the place of the light in `kit/PROGRESS.md`. A still's take need not be the film's take (the manager's call, Dec 2, 2026).

`kit/07-QUALITY-BAR.md`, Judged views, line 147:

| Unit | Views | Beside | The clip, along the performer's path |
| --- | --- | --- | --- |
| `boardwalk` | `boardwalk.test`, the camera of `S02`; `boardwalk.look`, the camera of `LOOK` | `S02`; `LOOK` | The first vine curtain is cut and the walk goes on to the broken end |

## R9 · Alive (the creatures and the performer)

`kit/07-QUALITY-BAR.md`, R9 · Alive (the creatures and the performer), line 301:

> - The alligator, which is seen and never fought, and was not in the planning test: does its wake come before it; does it glide with body and tail working, or slide like a log; do its eyes shine only when the lantern is on them; does it go under without a pop. The small ones: do the fish turn together and scatter from the hand, each a little differently; does the snake pour off the statue; do frogs, bats, fireflies and insects each keep their own time.

## 8. In the world

`kit/12-SOUND.md`, 8. In the world, line 155:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A01 Swamp at dusk | Frogs and insects in chorus, steady and wide, no single call standing out. Outside, all the way to the gate. Two takes joined into one long bed. Units: `landing`, `boardwalk`, `crossing`, `causeway`, `gate` |

`kit/12-SOUND.md`, 8. In the world, line 156:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A02 Insect layer | Crickets and katydids, higher and closer. Outside, over A01. Units: `landing`, `boardwalk`, `crossing`, `causeway`, `gate` |

`kit/12-SOUND.md`, 8. In the world, line 157:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A03 Canopy air | Light wind through leaves and hanging moss. Outside. Units: `landing`, `boardwalk`, `crossing`, `causeway`, `gate` |

`kit/12-SOUND.md`, 8. In the world, line 158:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A04 Water on wood | Slow lapping against posts, planks and roots. Placed at the dock, the boardwalk and the causeway edge. Units: `landing`, `boardwalk`, `causeway` |

`kit/12-SOUND.md`, 8. In the world, line 181:

| Row | Surface | Where (the list's words) |
|---|---|---|
| F02 | Old planks | Steps on wet boards. Dock and boardwalk. |

`kit/12-SOUND.md`, 8. In the world, line 184:

| Row | Surface | Where (the list's words) |
|---|---|---|
| F05 | Climbing down into the water | At the broken end of the boardwalk. |

## Part A · Six entries of `world/layout.json`

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 25:

> Rule 3. The alligator's line on the way in. Area 1, "The landing"; the solid "Alligator (wake)"; `line`. New value: [[-4.0, -1.2, 55.0], [-9.0, -1.2, 48.0], [-7.0, -1.2, 42.8], [4.0, -1.2, 35.2], [4.4, -1.2, 28.5]]. It had six corners and has five; the first two are as they were. Its length is 34.26 m.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 28:

> - The way: from where it lies at the first sight, away from the landing and round the left of the boardwalk; then across the axis at z 37.96, which is 2.04 m past the end of the deck (z 40.0); then down the right of the crossing to where it lies at the end. The pass is the stretch from the second corner to the fourth: 18.94 m, which is 8.6 s at 2.2 m/s, the build's own speed for it. From the second corner the animal is at the axis after 14.08 m, 6.4 s. When the pass starts against the walker's 8 s stop at the broken end is the builder's, as it was: the pass was 8.4 s before.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 30:

> - From the two cameras of the look sample, MEASURED with each camera's frame and the deck's last run as a plain slab: the frame of the camera of `S02` takes the line in from x -1.96 to its end, the crossing of the axis with it, and the deck hides none of that. The frame of the camera of `LOOK` takes it in from x -3.03 to its end, and the deck hides it between x -0.97 and x 0.53, where it crosses beyond the deck's end. The first three corners lie outside both frames. What trunks hide was not measured.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 33:

> Rule 4. One trunk, moved out of the boat's way. Area 2, "The boardwalk"; the solid "Trunk, boardwalk right"; `centre`. New value: [8.8, 6.9, 47.5]. It was [4.6, 6.9, 47.5]: it stands 4.2 m further right, and nothing else of it changed. It is CHOSEN and not pictured, and the boat's line out ran through it.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 35:

> - It stands behind both cameras of the look sample. Neither still sees it or its shadow: the sun of the arrival throws the shadow back toward the landing.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 36:

> - It was and is inside the frame of picture 01, about 20 m off: 1.4 degrees right of that camera's axis before, 12.8 degrees now. No camera's fit rests on it.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 37:

> - Its shadow moved. MEASURED with `sun.on_arrival`, straight rays, the trunk above its buttress at 0.4 of its width and the decks as plain boxes: it lay along "Boardwalk, bend 1", over about a third of that deck. Now it is off the bend and lies across "Landing platform of the dock", over about a third of it. Whether that helps or hurts the landing beside picture 01 is UNKNOWN until the landing has its light. If it hurts, the lead says so by mail and the manager moves the trunk in a later pass. The build does not move it.

## Part B · What the build found, ruled in words

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 63:

> Rule 9. The way down off the broken end. The layout gets no new solid. What the walker climbs down is the deck's next span: its far end has dropped, and it hangs from the break into the water, steep, its planks the rungs. That is CHOSEN by the manager. From the cameras of `S02` and `LOOK` the deck's last run hides it.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 65:

> - The build's stand-in stays as the walk's shape: `units.crossing.build.stairs.climb`, 1.5 m down in 8 rises over 0.65 m, 0.8 m across.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words, line 66:

> - Dressed in Phase 4, the span is no wider than the deck (1.4 m), it hangs on the axis, and its foot lies no further than 0.6 m past the break (z 39.4). The alligator's body then passes 0.33 m clear of its nearest corner. Of the stand-in, 0.8 m across, it passes 0.50 m clear.

## Part B · Rules in words (no data changed)

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 100:

> - "Fallen branch across the planks" (area 2, "The boardwalk") and "Sunken plank on the path" (area 2a, "The crossing") lie on the path by design. No mail of the build raised them: they come from the manager's own reading of the layout.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 101:

> - The shadow of "Trunk, boardwalk right" (area 2), which the sixth pass moved, is a note. The manager raised it himself, in addendum 008, rule 4, and in his mail of 5:44 AM MT, Dec 3, 2026. No mail of the build says that it hurts picture 01.

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 112:

> - Dressed meshes passing rough layout solids (reported 9:40 AM MT): the boardwalk's left bole (0.95 m past its solid) and right bole (0.42 m), both STATED by the build, to match `LOOK`, and the head's trunk exceeding `rootsOutM`, are allowed as dressed geometry so long as the walker's path stays clear.

## Part A · The layout's eighth pass

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass, line 9:

> Rule 1. Area 2, "The boardwalk"; the solid "Fallen branch across the planks".

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass, line 11:

> - New: `centre` [-0.19, -0.64, 40.36], `size` [1.13, 0.12, 0.12], `turn_y_deg` 33.4, and its `note`.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass, line 12:

> - It lies where `S02` has it, on the deck at the broken end. `S02` is its look target. `LOOK` is no target for it: `LOOK` has broken last planks there and no branch.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass, line 13:

> - Laid: 1.13 m of the inventory's ESTIMATED 3 m. Not laid: the foot that comes up from the water at the deck's left edge, and the rest of that length. The model may carry that foot below the deck's edge, outside the box, as `S02` shows it. The inventory is not touched (addendum 005, rule 17).

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass, line 15:

> Rule 2. It stops no body. `units.boardwalk.build` gets `noStop` and `noStopNote`. Its top is 0.12 m over the deck, under `walk.build.stepRiseM` (0.25 m). MEASURED by the manager, by the walk's own code: left to stop, it turned aside a walker coming back up the way down, by up to 0.24 m, 0.6 s late. On `noStop` that way takes 68 ticks down and 65 up on its axis and 0.15 m to each side, 69 and 66 at x -0.3, as before. At x 0.3 there is no way down, before or after.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass, line 19:

> - The boat's line out clears the branch by 1.30 m. Line 41 of addendum 008 says 0.47 m and is read with this file.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass, line 20:

> - No path point, line, camera or other solid changes. The performer's whole take is the same, tick for tick.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass, line 21:

> - From the camera of `LOOK` the old branch hid the alligator's line for x -2.42 to -1.70; the new one hides none of it that the deck does not hide. Near the deck the line now shows from `LOOK` for x -3.03 to -0.97. `kit/07-QUALITY-BAR.md`, line 132, and `kit/04-LOOK.md`, line 62, have "about -3.0 to -2.3" and are read with this. So is the copy in `kit/sheets/hands.md`, line 983.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass, line 22:

> - The alligator's pixels at tick 479 (`state.tick` of `boardwalk.look` in `views`), in the manager's own drawing at 1280x720 of the layout's boxes and the build's skin, not the build's renderer. Over the water line neither branch covers any, from the camera of `LOOK` (238 pixels) or of `S02` (339). Under it, the water drawn clear: from `LOOK` the old covered 4,911 of 16,112 and the new covers none; from `S02` the old covered none of 28,095 and the new covers 132. What the new branch covers in `alligator.test` is UNKNOWN until the view is placed. The build's own test of that tick, `tests/creatures/alligator-judged.test.ts`, passes with this file applied and finds 479 again.

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A · The layout's eighth pass, line 24:

> Rule 4. The split plank that floats in `LOOK` is not laid: it would lie across the alligator's line and on the floor a fall ends on. The note of "Loose plank standing on end at the break" says so.

## Part B · A view and a rule in words

`kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part B · A view and a rule in words, line 40:

> - It stands in the unit `causeway`, not in the look-sample unit. `causeway` has it as a second view, as the look-sample unit has `boardwalk.look`.

## The rules

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 13:

> - A fall is not the way down. As built, a fall while the walk's table has `boardwalk.end` or `crossing.climb` sets him back in the same tick and never leaves him in the water. The table's states are named in `src/walk/WALK.md`. A drop that leaves him in the water makes him a walker in the water: rule 2 names one.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 28:

> - No shut way, no solid and no words are added for the alligator. The way down off the broken end is open at every tick: whenever in the pass a walker starts down, he comes to the water as soon after as at any other time.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 33:

> - As built, a drop off the broken end sets nothing off once the table has `crossing.water` (rule 4). Line 266 has that fall with no such bound. So the drop is a fault of the build against line 266: the build mends it, and this file rules nothing of it. Until then rule 1 covers him.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 36:

> Rule 3. The boat is not left on the water, and the water beside the boardwalk and the causeway is not walked. Names: `world/layout.json`, area 1, "The landing": the solids "Flat boat" and "Bed under the landing", and the `path`. Area 2, "The boardwalk": the solid "Bed under the boardwalk". Area 2a, "The crossing": its `note` and the solid "Bed under the crossing". Area 3, "The causeway": the solid "Bed beside the causeway". Area 9, "The escape": the `path`. Also rule 6 of addendum 009; `kit/02-SUBJECT.md`, line 328; `kit/05-ARCHITECTURE.md`, line 290; `kit/07-QUALITY-BAR.md`, line 54. In `config/showcase.json`: `messages.unreachable`, `units.landing.build`, `units.boardwalk.build` and `units.causeway.build`.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 39:

> - The same holds for the water behind the broken end, at z over 40: under the boardwalk, beside it and on to the landing. And for the water beside the causeway, at z under 20. And for the two strips of "Bed under the boardwalk" beside the crossing's bed, at z 38 to 40 outside x -10 and x 10.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 40:

> - The kit already has both off the floor he is allowed on (line 328): `messages.unreachable` has "in the water beside the boardwalk or the causeway away from the path". Line 54 has them among the places "the walker cannot reach".

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 44:

> - "Bed under the landing", "Bed under the boardwalk" and "Bed beside the causeway" keep their kind in the layout. They are the bottom that is seen through the water. How the build keeps them off the walk is the builder's, with its note: `kinds` under the unit's `build` where that serves, and a key by the solid's name where it does not. At the causeway `kinds` does not serve: the paved way is a `floor` too. At the boardwalk it does not serve alone: the build reads the fall's floor off that unit's bed today (`fallsNote` under `units.crossing.build`). This file changes nothing of the fall (rule 2).

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 48:

> - Whatever comes to stand there keeps clear of the alligators' lines, of the boat's `line` of the escape and of the stretch a fall ends on. In area 9 the alligators' `line` ends 0.8 m inside the edge at x -10, and `line_2` ends 0.8 m inside the edge at z 40. The edge at z 40 lies in the frame of `boardwalk.look` for about 3 m to each side of the axis, by the manager's sum from the layout's camera of `LOOK`. What is added there is judged beside `LOOK`.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 61:

> - His first step down shows in his feet. The earliest he can take it is 0.42 s (25 ticks) after the pass starts, running in from the deck's left side. Down the middle of the way it is 0.53 s (32 ticks) running and 1.08 s (65 ticks) walking. At the tick of that step the table still has `boardwalk.end`; `crossing.climb` comes 3 to 6 ticks later. His feet are under the surface from the third tread, 3 ticks after that step running and 6 walking.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 67:

> - Under the deck and back up: standing, the deck stops his body. With his head lower than 1.40 m over his feet he goes under it. He comes back up only by the way down and by the causeway's flight. Once the table has `crossing.water`, a drop off the broken end sets nothing off, and he stands in the water.

## Part C · Two lines read

`kit/addenda/014-the-layouts-ninth-pass.md`, Part C · Two lines read, line 66:

> - Line 157 has "the walker passes the heads at arm's length on the causeway". By the layout his path passes the near heads' boxes at 2.5 m. On the head platform's wings he comes to arm's length of a head. So the close still is taken off the path.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

```json
{
  "id": "2",
  "name": "The boardwalk",
  "bounds": {
    "min": [
      -12,
      -2.2,
      38
    ],
    "max": [
      14,
      16,
      56
    ]
  },
  "fog_end_m": 45,
  "water_level_y": -1.2,
  "bed_y": -2.2,
  "note": "Length is UNKNOWN in the inventory. CHOSEN: 14.6 m in this area (21 m of boardwalk from the platform to the break), with one bend round the big trunk so it winds as the outline says. Escape: not walked again (the boat leaves from the causeway).",
  "unit": "boardwalk",
  "floor_y": -0.7,
  "floor_note": "boardwalk deck",
  "water_note": "Level on the way in."
}
```

`solids` (13):

```json
{"name": "Swamp water, boardwalk", "kind": "water", "shape": "box", "centre": [1.0, -1.21, 47.0], "size": [26, 0.02, 18], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Bed under the boardwalk", "kind": "floor", "shape": "box", "centre": [1.0, -2.3, 47.0], "size": [26, 0.2, 18], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Boardwalk, bend 1", "kind": "platform", "shape": "box", "centre": [2.2, -0.75, 51.5], "size": [1.4, 0.1, 5.192], "turn_y_deg": -164.4, "moves": false, "basis": "CHOSEN", "note": "Not pictured (the middle of the boardwalk). CHOSEN."}
{"name": "Boardwalk, bend 2", "kind": "platform", "shape": "box", "centre": [0.75, -0.75, 47.5], "size": [1.4, 0.1, 3.354], "turn_y_deg": -153.4, "moves": false, "basis": "CHOSEN", "note": "Not pictured. CHOSEN."}
{"name": "Boardwalk, last run to the break", "kind": "platform", "shape": "box", "centre": [0.0, -0.75, 43.0], "size": [1.4, 0.1, 6.0], "turn_y_deg": 180.0, "moves": false, "basis": "CHOSEN", "note": "1.4 wide (ESTIMATED). Ends broken at z 40. On the temple axis, so picture 02 looks straight at the door."}
{"name": "Vine curtain across the boardwalk", "kind": "prop", "shape": "box", "centre": [0.0, 1.05, 44.5], "size": [1.8, 3.5, 0.3], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "Not pictured: size and place CHOSEN. Cut by the walker: strands fall up to 3.5 m and float. 4.5 m before the break."}
{"name": "Fallen branch across the planks", "kind": "prop", "shape": "box", "centre": [-0.19, -0.64, 40.36], "size": [1.13, 0.12, 0.12], "turn_y_deg": 33.4, "moves": false, "basis": "ESTIMATED", "note": "Picture 02. Eighth pass (addendum 012): laid where picture 02 has it, on the deck at the broken end, from near the deck's left edge toward the middle of the end. Laid: 1.13 m of the inventory's ESTIMATED 3 m. Not laid: the foot that comes up from the water at the deck's left edge, and the rest of that length. The model may carry that foot below the deck's edge, outside this box, as picture 02 shows it. Its look target is picture 02 (S02); LOOK is no target for it (LOOK has broken last planks there and no branch). It stops no body (units.boardwalk.build.noStop in config/showcase.json)."}
{"name": "Loose plank standing on end at the break", "kind": "prop", "shape": "box", "centre": [0.625, -0.5, 40.05], "size": [0.25, 1.2, 0.1], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 02. The outline also asks for planks hanging and floating. Floating: LOOK shows a split plank on the water left of the deck's end. It is not laid (eighth pass, addendum 012): as LOOK has it, it would lie across the alligator's line and on the floor a fall ends on. Hanging: not pictured."}
{"name": "Snapped posts at the break", "kind": "pillar", "shape": "box", "centre": [-0.675, -1.55, 39.475], "size": [0.15, 1.3, 0.15], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Outline asks for snapped posts; not pictured."}
{"name": "Near trunk left of the break", "kind": "tree", "shape": "cylinder", "centre": [-4.6, 6.9, 37.6], "size": [2.8, 18.2, 2.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 02. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Near trunk right of the break", "kind": "tree", "shape": "cylinder", "centre": [4.7, 6.9, 38.0], "size": [2.8, 18.2, 2.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 02. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, boardwalk left", "kind": "tree", "shape": "cylinder", "centre": [-5.5, 6.9, 47.0], "size": [2.4, 18.2, 2.4], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "The outline has the boardwalk winding between giant trunks; not pictured. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, boardwalk right", "kind": "tree", "shape": "cylinder", "centre": [8.8, 6.9, 47.5], "size": [2.6, 18.2, 2.6], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Not pictured. Sixth pass: moved 4.2 m to the right, out of the boat's way out. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
```

`openings` (1):

```json
{"name": "Broken end, climb down into the water", "centre": [0, -0.7, 40.0], "width": 1.4, "height": 0, "leads_to": "2a", "basis": "CHOSEN"}
```

`doors` (1):

```json
{"name": "Broken end, climb down into the water", "p": [0, -0.7, 40.0], "width": 1.4, "height": 0, "from_unit": "boardwalk", "to_unit": "crossing"}
```

`path` (4):

```json
{"p": [1.5, -0.7, 49.0], "stop_s": 0, "note": "Round the bend."}
{"p": [0, -0.7, 46.0], "stop_s": 0, "note": ""}
{"p": [0, -0.7, 44.8], "stop_s": 5, "note": "Cut the hanging vine curtain (5 s)."}
{"p": [0, -0.7, 40.6], "stop_s": 8, "note": "The broken end. The alligator glides past below, its eyes shine in the lantern, it slides under (8 s)."}
```

`fires` (0):

```json
```

`cameras` (2):

```json
{"picture": "references/drafts/scene-round-2/Swamp Temple Expedition - SR2 02 Break - 2720x1530.png", "scene": "02 The broken boardwalk", "picture_size": [2720, 1530], "p": [0.508, 0.55, 42.6], "look_at": [0.537, -0.583, 37.73], "vfov_deg": 42.72, "fit": "MEASURED over 14 points: mean 362 px (13.3 percent of width), worst 619 px (22.7 percent) at flight bottom right. Does not pass. RULED (Dec 2, 2026): held on the deck at the broken end (x within the deck's width, z 40.6 to 42.6, 1.25 to 1.85 m over the deck; heading, pitch and lens free), near things first. The two corners of the deck's broken end are weighted ten times and sit 122 px and 55 px from the picture, so the broken planks lie across the bottom of the frame about where the picture has them; the temple top is held inside the frame. The solve ends against two limits: the back of the range (z 42.6, 2.6 m behind the end of the deck) and the lowest height (1.25 m over the deck). The 12 far points (flight, round door, temple, stone heads): mean 407 px, worst 619 px. The picture draws them about 2.8 times larger than they stand from the deck, so no camera on the deck sits both the planks and the temple. MEASURED without the temple top held in the frame: the deck corners sit within 9 px and 47 px, but the temple top leaves the frame. The earlier free solve stood over the water at z 35.5, 5.1 m past the broken end (mean 83 px, worst 198 px) and could not show the planks.", "fit_numbers": {"points": 14, "mean_px": 361.8, "worst_px": 618.7, "mean_pct": 13.3, "worst_pct": 22.74, "passes": false}}
{"picture": "references/drafts/round-2/Swamp Temple Expedition - R2 A2 - 2720x1530.png", "scene": "LOOK The boardwalk before the break (look pick R2 A2)", "picture_size": [2720, 1530], "p": [-0.032, 0.55, 46.0], "look_at": [-0.031, 0.044, 41.026], "vfov_deg": 31.07, "fit": "MEASURED over 6 points: mean 65 px (2.4 percent of width), worst 115 px (4.2 percent) at near left head. Passes. The look pick itself (R2 A2). Held on the last run of the boardwalk as drawn (x within 0.7 m of the axis, z 40.3 to 46, 1.25 to 2.05 m over the deck). The solve ends pressed against two of those limits: the back end of the last run (6 m behind the break) and the lowest height (1.25 m over the deck), with a long lens. The picture draws the stone heads further apart and the temple further off than the layout has them from the boardwalk, and shows the causeway at the water with no flight. This is the nearest camera on the boardwalk; the place is not bent to it. Weak pass.", "fit_numbers": {"points": 6, "mean_px": 65.0, "worst_px": 114.6, "mean_pct": 2.39, "worst_pct": 4.21, "passes": true}, "hidden": ["Vine curtain across the boardwalk"], "note": "The vine curtain is left out of the grey view: in the picture it is already cut and lies on the planks."}
```

`obstacles` (0):

```json
```

The sun (`world/layout.json`, `sun`):

```json
{
  "on_arrival": {
    "compass_turn_deg": 290,
    "height_deg": 15,
    "direction_to_sun": [
      0.33,
      0.259,
      -0.908
    ],
    "basis": "CHOSEN",
    "note": "Low sun ahead and to the right of the way in. 20 degrees right of -z."
  },
  "at_escape_outside": {
    "compass_turn_deg": 300,
    "height_deg": -4,
    "direction_to_sun": [
      0.5,
      -0.07,
      -0.866
    ],
    "basis": "CHOSEN",
    "note": "Dusk: the sun is down; a red band low in the sky, stars above. Holds from the round door out. Inside the temple the escape keeps the last daylight (area 9, light)."
  }
}
```

## Where else the kit speaks of the unit

Read each from its file; nothing of them is copied here.

- `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team): the whole section.
- `kit/04-LOOK.md`, 1. The bar; 2. What sells the subject; 3. The light (Outside, areas 1 to 4); 4. The lens and camera (the two stills of the look sample); 5. Exposure, tone and colour.
- `kit/03-METHOD.md`, The parts register and fallback chain; The places; Light and the carried light; Fog and sun shafts; Water.
- `kit/07-QUALITY-BAR.md`, Judged views; The critics.
- `kit/06-ASSETS.md`, The approved images; Settled differences; Generated and working pictures; Built assets; What is committed.
- `kit/05-ARCHITECTURE.md`, Folders (who owns `src/scenes/boardwalk/` and `pipeline/blender/boardwalk/` until "Look lock" is written).
