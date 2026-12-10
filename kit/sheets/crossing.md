# The sheet of the unit `crossing`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). Each line was copied from its file by its number, by a script; a quoted line is the kit's own, word for word. A line is copied where it is the row of the unit's area (area 2a) in a table of `kit/02-SUBJECT.md`, where it names the unit, its picture (`S03`), the stone disc or the things that brush past under the water by name, or where it is a rule for every unit; a row of another area that names the unit is not copied and is listed at the end.

Gathered for the unit's owner (`kit/PROGRESS.md`: `src/scenes/` from the landing to the gate, `scenes_near_builder`) by `hero_second_builder`, Dec 9, 2026, 2:29 PM MT. The gathering changes no ownership and no folder.

The unit's owner has not read this sheet (the lead's ruling of Dec 9, 2026, 3:56 PM MT).

A second reader has read the copied lines of this sheet (`reading-n3615.md` on `agent/hands-report`, commit `cd9a4c78d`). By the lead's ruling of Dec 9, 2026, 7:18 PM MT, a copied line that the reading found not to hold for the unit is taken out, and a row that begins "Not settled:" or "In part:" stands under a copied line and names what reads against it, or which part of it gives way to a newer line; such a row is no line of the kit and settles nothing. Taken out of this sheet: `kit/02-SUBJECT.md`, line 240; and `kit/addenda/008-the-layouts-sixth-pass.md`, line 51, which gives way to `kit/addenda/016-the-stone-disc-in-the-layout.md`, lines 11 and 12, copied below.

## The unit in the config

`config/showcase.json`, `units.crossing` (without `build`, the build's own numbers):

```json
{
  "name": "The crossing",
  "area": "2a",
  "lookSample": false,
  "what": "the waist-deep black water between the broken boardwalk and the causeway steps: old posts, duckweed, roots and a sunken plank under the surface, the stone disc in the shallows",
  "keys": [
    "S03"
  ],
  "pending": []
}
```

## The route

`kit/02-SUBJECT.md`, The route, line 47:

> Sizes in the tables are the World Inventory's ESTIMATED ones. `world/layout.json` is ruled and final, and it wins over any size in this file (SP4). Where a number is copied from it, the text says "from `world/layout.json`". It is copied so that this file can be read; the layout stays the source.

`kit/02-SUBJECT.md`, The route, line 54:

> - A picture shows a place at one moment. Where the walker does something first (cuts, brushes, lights, pries, pulls), the place starts in the state before it, and the picture shows the state after it (SP1).

`kit/02-SUBJECT.md`, The route, line 62:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 2a | The crossing | 02, 03 | Length 25 m (the outline's own estimate); picture shows only the last ESTIMATED 9 m. Width ESTIMATED 20 m. Depth: outline waist-deep; picture reads ESTIMATED 0.5 to 1.0 m near the camera. Open to the sky. Settled (SP5): waist-deep through its middle, shallower at the steps. Settled (SP4), from `world/layout.json`: 18.3 m of open water. | Open black water between the broken boardwalk and the causeway steps, ringed by giant trunks. Old posts standing in the water, duckweed mats, pale roots and a sunken plank under the surface, a fallen stone head left of the steps. | Ring ripples spread from the walker; duckweed and leaves part and drift. Things brush past under the water. Alligator (outline: eyes shine once more, off to one side; inventory: a still dark shape ESTIMATED 12 m away). Ruled (the manager's call, Dec 2, 2026): what brushes past is told under the Creatures table. What it is stays unnamed on purpose. | Climb down and wade across with the lantern held up. Things brush past under the water. The alligator's eyes shine once more, off to one side. Find the carved stone disc in the shallows by the causeway steps. |

`kit/02-SUBJECT.md`, The route, line 72:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 2, "What moves or changes" (SP6); area 3, "What moves or changes" (SP7); area 4, "What moves or changes" (SP7, SP3); area 6, "What it is and how it looks" (SP8); area 7a, "What it is and how it looks" (SP10); area 9, "What moves or changes" (SP12, SP13, SP16); area 2a, "Space" (SP5, SP4); area 3, "Space" (SP4); area 4, "Space" (SP4); area 5, "Space" (SP4); area 6, "Space" (SP4); area 7, "Space" (SP15, SP4); area 7, "What the walker does" (SP15); area 7a, "Space" (SP4); area 8, "Space" (SP4); area 9, "Space" (SP4); area 1, "Space" (SP4); area 2, "Space" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "What moves or changes"; area 6, "What moves or changes"; area 9, "What moves or changes"; area 2a, "What moves or changes". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "What moves or changes"; area 2a, "What moves or changes". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, The route, line 77:

> - Area 2: the broken end of the boardwalk is the set-back point of the crossing.

`kit/02-SUBJECT.md`, The route, line 78:

> - Area 2a: the crossing is 18.3 m of open water.

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 98:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Stone disc, socket and round door | 2a, 4, 9 | Fitting and turning the disc opens it; taking the idol closes it. | The disc is found in the shallows, carried, fitted into the socket and turned with both hands; the door rolls aside. In the escape the door rolls shut and the walker gets through the gap. Which way it rolls: not settled. | Stone disc (centre boss, ripple rings, four pits; four STATED as locked); door socket, round hole with four square keyways, ESTIMATED 0.85 m across; round door ESTIMATED 2.4 to 2.7 m across, 0.3 m thick; door frame; slot the door rolls into (not pictured). Settled (SP3): the disc is sized to be carried in two hands, as its thing sheet shows it. The socket's inner seat is made to fit the disc; the pictures' larger estimate is the carved surround. | 05, 13; thing C |

`kit/02-SUBJECT.md`, Mechanisms, line 106:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Flash and set-back | 5, 6, 9. Settled (SP2): and 2a, for the fall off the broken end. | A log, the spider or the rising water gets the walker. Settled (SP2): a fall counts too. | The picture flashes and the walker is set back to the start of that one obstacle. No health bar and no game over. Ruled (the manager's call, Dec 2, 2026): in the escape each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`. | The logs; the spider; the rising water | none |

`kit/02-SUBJECT.md`, Mechanisms, line 110:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Vines that are cut, "What happens" (SP7); row Stone disc, socket and round door, "Parts" (SP3); row Root curtains over the murals, "What happens" (SP8); row Flash and set-back, "Trigger" (SP2); row Spiked logs on ropes, "What happens" (SP16); row Ring heads and the far door, "What happens" (SP15); row Flash and set-back, "Areas" (SP2). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Flash and set-back, "What happens"; row Collapse, sinking and the wave, "What happens"; row Spiked logs on ropes, "Trigger"; row Spiked logs on ropes, "What happens". Every other cell is the World Inventory's.

## Creatures

`kit/02-SUBJECT.md`, Creatures, line 118:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Big alligator | 1 in areas 1, 2 and 2a; "alligators" (more than one) in area 9. Ruled (the manager's call, Dec 2, 2026): one on the way in (areas 1, 2 and 2a); two in the escape: the big one and one more, the two pairs of eyes of `S14`. The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. | ESTIMATED 3.5 to 4 m long. This figure is loose: scenes show only eye bumps, nostrils and scute tips above the water; thing F shows it whole with nothing of known size beside it. | Areas 1, 2, 2a and 9 (scenes 01, 02, 03, 14; thing F) | Dark olive-black wet hide with rows of raised back scutes; eyes shine orange in the light. | Its wake crosses the water at the landing. Glides past just below the broken boardwalk end and slides under. Eyes shine once more in the crossing. Alligators scatter from the wave. Outline open choice: one lunge; the outline as written: seen, never fought. Settled (SP6): first seen far off, as in the picture, then it glides past the broken end just below the walker. It is never fought. |

`kit/02-SUBJECT.md`, Creatures, line 126:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Things that brush past under the water | Ruled (the manager's call, Dec 2, 2026): two or three times as the walker wades. | Ruled (the manager's call, Dec 2, 2026): never seen whole. | Area 2a, the crossing (not pictured) | Ruled (the manager's call, Dec 2, 2026): a swirl or a line of ripples, and under it a dark shape that is never seen whole. What it is stays unnamed on purpose. | Brush past the walker in the crossing. Ruled (the manager's call, Dec 2, 2026): it passes close by his legs. It is never the alligator and never touches hard enough to move him. Where and when are the builder's, logged. |

`kit/02-SUBJECT.md`, Creatures, line 130:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Big alligator, "How it moves" (SP6); row Giant spider, "Size" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Giant spider, "How it moves"; row Big alligator, "How many"; row Fireflies, "How it looks"; row Bats, "How it moves"; row Things that brush past under the water, "How it moves". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): row Bats, "How many"; row Bats, "Size"; row Bats, "Where"; row Bats, "How it looks"; row Things that brush past under the water, "How many"; row Things that brush past under the water, "Size"; row Things that brush past under the water, "How it looks". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Creatures, line 132:

> Two creatures are units of their own, the big alligator (`alligator`) and the giant spider (`spider`). What each does, the hits it takes to fall and what it never does are in `creatures`. The alligator is a presence: it is seen, and it never touches the walker. There is one on the way in, the big one. In the escape there are two, the big one and one more, the two pairs of eyes of `S14`: they scatter from the wave in the water of the crossing as the boat passes (cue C05). The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. The small life (the snake, the fish, frogs, fireflies, bats, insects, snails, the wading bird) belongs to the unit of the area it lives in. How a creature is made to move like an animal: `kit/03-METHOD.md`, The creatures.

`kit/02-SUBJECT.md`, Creatures, line 137:

> - The things under the water are in the crossing, two or three times as the walker wades (cue C06): a swirl or a line of ripples that passes close by his legs, and under it a dark shape that is never seen whole. It is never the alligator and never touches hard enough to move him. What it is stays unnamed on purpose. Where and when are the builder's, logged in the same place.

## Things the walker holds or picks up

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 147:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Stone disc | Area 2a: in the shallows by the causeway steps (outline). No scene picture shows it. | Thing C | Carried from the crossing to the gate, fitted into the socket of the round door (four lugs into four keyways) and turned with both hands; the door rolls aside. Its size against the socket: not settled. Settled (SP3): the disc is sized to be carried in two hands, as its thing sheet shows it, and the socket's inner seat is made to fit it. Ruled (the manager's call, Dec 2, 2026): the disc is carried in two hands from the crossing to the gate. The machete is needed twice on the way: at the thick vines on the causeway and at the vines on the door. The walker sets the disc down within reach, on the stone, while the machete works, and picks it up again. |

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 165:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 2a | Low sun from the right, behind the trunks: gold, soft shafts at the right, long post shadows across the duckweed. | Fog glow behind the temple, pale gold-white, the fill light. The walker's lantern, warm orange (STATED by the outline; not in frame). | The lantern is held up and the alligator's eyes shine in it. Left dark: trunk bases at both sides, the far left. |

`kit/02-SUBJECT.md`, Light by area, line 188:

> A room is never lit by a light that comes from nothing. Every pool of light in the tables has its thing: the sun, a hole in the roof that lets its light in, or the walker's lantern. No fire stands anywhere in this world but the lantern. How the light is made: `kit/03-METHOD.md`, Light and the carried light. The `light` diagnostic view shows it. In this project the `fires` diagnostic view shows which sun shafts are on: `fires` in `world/layout.json` holds the sun shafts, since no fire stands here (`kit/04-LOOK.md`, 9. Diagnostic views).

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area, line 196:

| Area id | Effects |
|---|---|
| 2a | Fog behind the temple and between the trunks; ring ripples in the foreground and reflections of the steps and heads; duckweed, thick by the steps and at the right; drifting leaves (outline; none read clearly in the picture). |

## Materials

`kit/02-SUBJECT.md`, Materials, line 212:

> - Plants and fungus (5): Duckweed; Hanging moss; Leafy door vines; Bracket fungus; Fern

`kit/02-SUBJECT.md`, Materials, line 213:

> - Water and silt (5): Black swamp water; Brown shallow water; Brown flood water; Dusk surf and foam; Silt floor

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 233:

| What the walker does | With | What answers |
| --- | --- | --- |
| Wades | The walker's own steps | Ring ripples spread, duckweed and leaves part and drift, things brush past under the water |

`kit/02-SUBJECT.md`, What the walker can do, line 234:

| What the walker does | With | What answers |
| --- | --- | --- |
| Finds, carries, fits and turns the stone disc | Both hands | The round door rolls aside |

`kit/02-SUBJECT.md`, What the walker can do, line 236:

| What the walker does | With | What answers |
| --- | --- | --- |
| Puts the head under the water | The head | The view changes to green murk lit from above, with small fish, sunken statues and glints of gold |

Not settled: for the crossing this reads against `kit/02-SUBJECT.md`, lines 103 and 121 (the head under the water and its fish are of area 7), and `kit/03-METHOD.md`, line 205 ("In the flooded room all of it is in the deep pool"); yet `kit/12-SOUND.md`, line 167, names the crossing for the sound under the water, and `kit/03-METHOD.md`, line 207, tests the view under the surface on the crossing's blockout. No kit line says what the walker sees under the surface in the crossing.

`kit/02-SUBJECT.md`, What the walker can do, line 244:

> - Both hands are needed for a few things only. For those, each tool has a place to ride (`hands`): the lantern on the belt hook, where it keeps lighting, and the machete in the sheath on the hip. Turning the stone disc is one such moment. The stone disc is carried in two hands from the crossing to the gate, and the machete is needed twice on the way: at the thick vines on the causeway and at the vines on the door. The walker sets the disc down within reach, on the stone, while the machete works, and picks it up again. The performer does it this way in the film (the manager's call, Dec 2, 2026).

## The units

`kit/02-SUBJECT.md`, The units, line 388:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `crossing` | The crossing | 2a | Phase 4 | The open water between the break and the steps, at the walker's height and under its surface, and the stone disc in the shallows | `S03` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 415:

| Area id | Views missing |
|---|---|
| 2, 2a | 4: the alligator just below the walker with its eyes shining in the lantern, and its eye-shine off to one side in the crossing; 5: the climb down from the broken end into the water |

`kit/02-SUBJECT.md`, Views no picture shows, line 416:

| Area id | Views missing |
|---|---|
| 2a | 6: the crossing from its middle at the walker's height in waist-deep water, and under its surface (roots, old posts) |

`kit/02-SUBJECT.md`, Views no picture shows, line 417:

| Area id | Views missing |
|---|---|
| 1, 2, 2a, 3 | 7: views back: the boat from the dock, the broken boardwalk from the crossing, the crossing from the top of the steps |

`kit/02-SUBJECT.md`, Views no picture shows, line 418:

| Area id | Views missing |
|---|---|
| 2a, 3 | 8: the stone disc lying in the shallows by the steps, and the disc in the walker's hands beside something of known size |

`kit/02-SUBJECT.md`, Views no picture shows, line 439:

> Before it builds one of these views, the builder makes a working picture for it, in the look of the keys, and logs it (`kit/06-ASSETS.md`, Generated and working pictures). A working picture guides the build. It is never a critic target and never shown to Brandon as approved.

## Points the pictures do not settle

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 468:

> - Points 1, 2, 8 and 9: `world/layout.json` gives the sizes and wins over an ESTIMATED one (SP4). From it: the causeway is 16 m with a flight of six risers, the crossing is 18.3 m of open water, and the flooded room is as SP15 has it: a wading ledge on three sides in waist-deep water (1.0 m), and a deep pool out to the left wall, 2.0 m deep.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 484:

> - Point 24, added (the manager's call, Dec 2, 2026): the things under the water in the crossing. Where and when are the builder's, logged. What is ruled is told under the Creatures table.

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 508:

> - In a test view the place is in the state its picture shows, after what the walker did there (SP1). The walker's hands, the tools and the messages are not drawn in a still that sits beside a scene picture, since the pictures have none. They are drawn in the clips and in the `hands` unit.

`kit/02-SUBJECT.md`, Framing checks, line 509:

> - The walker's eyes are at `walk.eyeHeightM` above the floor the walker stands on, in every mode. A test view's camera is the layout's camera, wherever it stands. How far each stands above or below the walker's eye is MEASURED from `world/layout.json`. A low view is a test view whose camera stands more than 1 m below the walker's eye. There are three: `roots.test`, `spider.test` and `escape.test`. They share one camera, which stands 0.28 m over the floor (from `world/layout.json`), because that is where the picture's camera sits. A low view's test still is judged by R1 only (`kit/07-QUALITY-BAR.md`, The critics). Each of the three units also has a walker's still, `<unit>.walker` in `views` (`roots.walker`, `spider.walker`, `escape.walker`): the same place in plan, the same heading, the same state and the same tick as `<unit>.test`, raised to `walk.eyeHeightM` over the floor, level, `formats.captureFovDegrees` wide, at the film tier, at `formats.sceneStill`, with no picture beside it (`beside` is "none"). Each has look targets (`lookTargets`), its unit's pictures, the first of them the picture the unit's test view sits beside: `roots.walker`: `S07`, `S08`; `spider.walker`: `S08`, `T-E`; `escape.walker`: `S13`, `S14`. The critics read them for the look of the place and of the thing in it, not for the camera (the manager's call, Dec 2, 2026). Every critic but R1 judges the walker's still, and R3's crops and the texels measure read it in place of the test still. The walker's stills are for the critics and are not added to a review stop. Every other test view is judged by every critic, as any test view is, the raised ones included (`crossing.test` and `causeway.test`). At a review stop every unit is shown as its test still beside its picture; a unit with no picture at its camera is shown with its look targets beside it. No unit is passed on a still alone (the manager's call, Dec 2, 2026).

## Its views

`config/showcase.json`, `views`, the views of the unit:

`views["crossing.test"]`:

```json
{
  "unit": "crossing",
  "camera": "world/layout.json, the camera of S03",
  "beside": "S03",
  "state": {
    "preset": "crossing",
    "tick": 0,
    "note": "The build's own reading (the lead's note n2205 of Dec 4, 2026, 1:08 AM MT, points 1 and 2): the unit as the walker first comes to it, the world made anew from the preset `crossing` at tick 0, with the config's seed and no inputs. To be checked beside its picture (S03). Added Dec 4, 2026, 1:13 AM MT."
  }
}
```

`views["crossing.walker"]`:

```json
{
  "unit": "crossing",
  "camera": "at walk.eyeHeightM over the floor, at the walker's last stop before the steps (world/layout.json: the path point [1.2, -2.2, 23.9], the last stop of the path of area 2a), looking at the middle of the solid \"Fallen head lying in the water, left of the steps\"",
  "fovDegrees": "formats.captureFovDegrees",
  "tier": "film",
  "format": "formats.sceneStill",
  "beside": "none",
  "state": {
    "preset": "crossing",
    "tick": 0,
    "note": "The state and the tick of its pair (views.crossing.test.state; the lead's note n2205, a pair has one state and one tick): the world made anew from the preset `crossing` at tick 0, with the config's seed and no inputs. Added 3:57 PM MT, Dec 5, 2026, on the lead's note n3043 of 3:31 PM MT."
  },
  "place": {
    "pathStop": {
      "area": "2a",
      "stop": "last"
    },
    "lookAtSolid": {
      "area": "2a",
      "name": "Fallen head lying in the water, left of the steps"
    },
    "note": "Read by code from world/layout.json (src/build/view-cameras.ts), so that no number of the layout stands here twice: the walker stands in plan at the last stop of the path of area 2a, his nearest standing place before the steps, his eyes at walk.eyeHeightM over the floor there, and looks at the centre of the solid named. The place and the target were named by look_builder (3:51 PM MT, Dec 5, 2026), who MEASURED 4.61 m from the eye to the target."
  },
  "lookTargets": [
    "S03"
  ],
  "note": "The walker's still of the crossing (the lead's note n3043 of Dec 5, 2026, 3:31 PM MT; the walker's-eyes pair beside S03, granted in n3040): what the walker sees of the fallen head from where he last stands before the steps, while crossing.test stands at the camera of S03. It stands at no picture's camera (beside is \"none\"): lookTargets names the unit's picture, read for the look of the place and of the head in it, not for the camera. His hands, his tools and his light are drawn, as in every walker's still."
}
```

## Its keys

`config/showcase.json`, `units.crossing.keys`: `S03`. `units.crossing.pending`: []. `keysPending`: {}.

`keys.S03`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR2 03 Crossing - 2720x1530.png",
  "now": "references/drafts/scene-round-2/Swamp Temple Expedition - SR2 03 Crossing - 2720x1530.png",
  "sha256": "387180adfe01ffda552e06a48068f2e494f988712f7aa7e3006b3208383e9c47",
  "shows": "The crossing: the open black water with old posts and duckweed, the causeway steps ahead",
  "units": [
    "crossing"
  ]
}
```

## Its settled points

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 522:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP2 | Danger: no health bar, no score, no game over. A hit by a trap or a creature, a fall, or the rising water catching the walker: the picture flashes and the walker is set back to the start of that one obstacle. | The outline, "How danger works", and his words of Dec 1, 2026, 3:23 PM MT: "it's not a video game. It's like an actual experience." Both projects. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 523:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP3 | A carried disc is sized to be carried in two hands, as its thing sheet shows it. The socket's inner seat is made to fit the disc; the pictures' larger estimate is the carved surround. | The thing sheet `T-C`, and the outline: the disc is carried, fitted and turned with both hands. Both projects. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 525:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP5 | The crossing is waist-deep through its middle, shallower at the steps. Its length comes from the World Layout. | The outline, and his words of Dec 1, 2026, 3:23 PM MT on putting your head under the water. The picture reads shallower near the camera. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 526:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP6 | The alligator is first seen far off, as in the picture, then glides past the broken end just below the walker. It is never fought. | His words of Dec 1, 2026, 3:23 PM MT: "a big alligator swimming by you". The picture shows it far off. |

`config/showcase.json`, `settled`, `SP1`:

```json
{
  "id": "SP1",
  "point": "Pictures show a place at one moment. Where the outline has the walker do something first (cut, brush, light, pry, pull), the place starts in the state before it, and the picture shows the state after it.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline"
}
```

`config/showcase.json`, `settled`, `SP2`:

```json
{
  "id": "SP2",
  "point": "Danger: no health bar, no score, no game over. A hit by a trap or a creature, a fall, or the rising water catching the walker: the picture flashes and the walker is set back to the start of that one obstacle.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (How danger works) and his words of Dec 1, 2026, 3:23 PM MT: \"it doesn't have to be everywhere it's not a video game. It's like an actual experience. Could be just one or two offs.\""
}
```

`config/showcase.json`, `settled`, `SP3`:

```json
{
  "id": "SP3",
  "point": "A carried disc is sized to be carried in two hands, as its thing sheet shows it. The socket's inner seat is made to fit the disc; the pictures' larger estimate is the carved surround.",
  "from": "the manager's ruling (Dec 1, 2026); rests on T-C, a key of the final picture set (keysPendingWords)"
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

`config/showcase.json`, `settled`, `SP5`:

```json
{
  "id": "SP5",
  "point": "The crossing is waist-deep through its middle, shallower at the steps. Its length comes from the World Layout.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (area 2a) and his words of Dec 1, 2026, 3:23 PM MT: \"on the part where you're like in the water if the character does wanna put their head under the water there is stuff down there\""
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

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 568:

> - Dry, clean planks; vines as a few smooth green tubes with clean cuts; water as an empty black mirror with nothing on it and nothing under it (Look Round 1).

## The nine moments

`kit/01-BRIEF.md`, The nine moments, line 98:

| # | Moment (the outline's words) | Units | Pictures |
| --- | --- | --- | --- |
| 3 | The alligator passes the broken end of the boardwalk, and then you wade across. | `boardwalk`, `alligator`, `crossing` | `S02`, `S03`, `T-F` |

## The parts register and fallback chain

`kit/03-METHOD.md`, The parts register and fallback chain, line 83:

| Part or group | Unit | Method section |
| --- | --- | --- |
| Open water, the crossing, the flooded room, the view under the surface, the fish | `boardwalk`, `crossing`, `flooded` | Water |

`kit/03-METHOD.md`, The parts register and fallback chain, line 87:

| Part or group | Unit | Method section |
| --- | --- | --- |
| Small life: frogs, bats, the snake, fireflies, insects, the things under the water | the unit of its area | The creatures |

## Fog and sun shafts

`kit/03-METHOD.md`, Fog and sun shafts, line 191:

> - Planned, the canopy: the canopy is not in the layout. The builder builds it over areas 1 to 4 and places its gaps so that shafts fall where `LOOK` and `S02` show them. Of the outdoor areas only area 1 holds a sun-shaft point in the layout. For areas 2, 2a, 3 and 4 the builder places the gaps from the pictures and logs each in `kit/PROGRESS.md`.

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

## Judged views

`kit/07-QUALITY-BAR.md`, Judged views, line 148:

| Unit | Views | Beside | The clip, along the performer's path |
| --- | --- | --- | --- |
| `crossing` | `crossing.test`, the camera of `S03` | `S03` | The climb down, the wade with the lantern held up, the stone disc found in the shallows |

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

`kit/12-SOUND.md`, 8. In the world, line 159:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A05 Open water | Soft surface movement all round you. The crossing. Units: `crossing` |

`kit/12-SOUND.md`, 8. In the world, line 167:

| Bed | Where it plays (the list's words, with the units) |
|---|---|
| A13 Under the water | Muffled pressure, slow low movement, a few bubbles. Head under. Units: `crossing`, `flooded` |

`kit/12-SOUND.md`, 8. In the world, line 183:

| Row | Surface | Where (the list's words) |
|---|---|---|
| F04 | Mud and shallows | By the causeway steps. |

`kit/12-SOUND.md`, 8. In the world, line 184:

| Row | Surface | Where (the list's words) |
|---|---|---|
| F05 | Climbing down into the water | At the broken end of the boardwalk. |

`kit/12-SOUND.md`, 8. In the world, line 185:

| Row | Surface | Where (the list's words) |
|---|---|---|
| F06 | Wading, waist-deep | One stride pushing through water. The crossing and the flooded room. |

## Part A · Six entries of `world/layout.json`

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 53:

> - As a level solid it lies 0.01 m over the top of "Flight step 8" (y -1.6) and overhangs the two steps below. Its top is at y -1.47, under 0.27 m of water.

In part: "Its top is at y -1.47, under 0.27 m of water" gives way to `kit/addenda/016-the-stone-disc-in-the-layout.md`, line 21, copied below (the new top at y -1.49, 0.29 m). That it "overhangs the two steps below" is left open by line 13 of that addendum ("lies on that step whole or overhangs less: not measured again here"). That it lies 0.01 m over the eighth step's top holds (line 12 of that addendum).

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 54:

> - From the walker's stop at [1.2, -2.2, 23.9] its middle is 0.91 m off, seen from above, and its top is 0.73 m above his feet.

In part: "its top is 0.73 m above his feet" gives way to `kit/addenda/016-the-stone-disc-in-the-layout.md`, line 21, copied below: with the new top at y -1.49 and his feet at y -2.2 it is 0.71 m, a sum that no kit line has. The 0.91 m from his stop to its middle holds.

`kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`, line 55:

> - The solid is its place. Dressed, it may lie tilted on the steps.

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

`kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed), line 129:

> - MEASURED by the manager, by script, seen from above: the way in's leg from the crossing's last path point (area 2a, index 3) to the foot of the flight (area 3, index 0) runs through the box of "Flat boat, waiting", up to 0.24 m inside it. The 0.24 m is the leg's own line; the walker's body, 0.4 m wide, reaches 0.44 m inside.

## The rules

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 13:

> - A fall is not the way down. As built, a fall while the walk's table has `boardwalk.end` or `crossing.climb` sets him back in the same tick and never leaves him in the water. The table's states are named in `src/walk/WALK.md`. A drop that leaves him in the water makes him a walker in the water: rule 2 names one.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 33:

> - As built, a drop off the broken end sets nothing off once the table has `crossing.water` (rule 4). Line 266 has that fall with no such bound. So the drop is a fault of the build against line 266: the build mends it, and this file rules nothing of it. Until then rule 1 covers him.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 36:

> Rule 3. The boat is not left on the water, and the water beside the boardwalk and the causeway is not walked. Names: `world/layout.json`, area 1, "The landing": the solids "Flat boat" and "Bed under the landing", and the `path`. Area 2, "The boardwalk": the solid "Bed under the boardwalk". Area 2a, "The crossing": its `note` and the solid "Bed under the crossing". Area 3, "The causeway": the solid "Bed beside the causeway". Area 9, "The escape": the `path`. Also rule 6 of addendum 009; `kit/02-SUBJECT.md`, line 328; `kit/05-ARCHITECTURE.md`, line 290; `kit/07-QUALITY-BAR.md`, line 54. In `config/showcase.json`: `messages.unreachable`, `units.landing.build`, `units.boardwalk.build` and `units.causeway.build`.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 42:

> - What stays his floor on the way in is the crossing's bed, x -10 to 10 and z 20 to 40. It holds the wading path and the water beside it, the foot of the way down, the foot of the flight, and the stretch a fall ends on (`falls` under `units.boardwalk.build`). Line 328 has "The crossing is not such a place: it is waist-deep".

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 43:

> - The layout has a slip in two corners of that bed. At x 9 to 10 on each side, z 20 to 21.75, no water lies over it: the crossing's water starts at z 21.75, and the causeway's ends at x 9. MEASURED by a helper of the manager at `a7c608f`: a walker who walks there stands on the bed with no water over him, and nothing is set off there. How fast he moves there was not measured. A later pass of the layout lays water there. Until then those corners are the builder's, logged.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 45:

> - His floor then ends in open water on four sides of the crossing's bed: at z 40, at z 20 outside the head platform, and at x -10 and x 10. There the bed's edge stops him, as the beds' outer edges stop him today (rule 4). This file adds nothing there that is seen and nothing that stops a body.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 46:

> - It is an edge of the world beside his way. The wait that rule 2 takes away stood on the way itself.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 47:

> - In the end each of those edges reads as the swamp's own: deeper water, roots, reeds or fallen wood. The builder proposes how, in one `FOR THE MANAGER:` line, when the unit `crossing` is dressed. A pass of the layout then lays whatever stops a body.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 48:

> - Whatever comes to stand there keeps clear of the alligators' lines, of the boat's `line` of the escape and of the stretch a fall ends on. In area 9 the alligators' `line` ends 0.8 m inside the edge at x -10, and `line_2` ends 0.8 m inside the edge at z 40. The edge at z 40 lies in the frame of `boardwalk.look` for about 3 m to each side of the axis, by the manager's sum from the layout's camera of `LOOK`. What is added there is judged beside `LOOK`.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 52:

> - In the escape the crossing is not waded. The layout has it then as "crossed by boat, not on foot" (area 2a). So the crossing's bed is no floor of the walk in the escape: from the flight he steps onto the boat or back up, and not onto the bed. The flight's steps under the water stay his floor. As built he can step off its last step onto the bed (rule 4).

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 61:

> - His first step down shows in his feet. The earliest he can take it is 0.42 s (25 ticks) after the pass starts, running in from the deck's left side. Down the middle of the way it is 0.53 s (32 ticks) running and 1.08 s (65 ticks) walking. At the tick of that step the table still has `boardwalk.end`; `crossing.climb` comes 3 to 6 ticks later. His feet are under the surface from the third tread, 3 ticks after that step running and 6 walking.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 63:

> - A free walker in the crossing: the animal is shown from the tick the table comes to the shallows. It has no shape. A walker waded into it and stood in it, its body 0.20 m inside him, and the build reported nothing.

`kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules, line 67:

> - Under the deck and back up: standing, the deck stops his body. With his head lower than 1.40 m over his feet he goes under it. He comes back up only by the way down and by the causeway's flight. Once the table has `crossing.water`, a drop off the broken end sets nothing off, and he stands in the water.

## Part A · The entry and its new value

`kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value, line 10:

> - The entry: `areas[2]` (id `2a`, "The crossing"), `solids[8]`, "Stone disc in the shallows by the steps".

`kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value, line 11:

> - Before (as the ninth pass, addendum 014, left it): `centre` `[1.3, -1.53, 23.0]`, `size` `[0.85, 0.12, 0.85]`; its note said "Size UNKNOWN: 0.85 is the socket hole it has to fit (picture 05)."

`kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value, line 12:

> - Now: `centre` `[1.3, -1.54, 23.0]`, `size` `[0.4, 0.1, 0.4]`. The disc is 0.40 m across and 0.10 m thick. Its underside lies where it lay, at y -1.59, 0.01 m over the eighth step's top, so its middle is 0.01 m lower.

`kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value, line 13:

> - Its note, from "Size" on, now reads: "Size RULED (the lead's note n2620 of Dec 4, 2026, points 1 and 2): 0.40 m across and 0.10 m thick, one thing of one size in the shallows, in his two hands and in the socket; before, 0.85 by 0.12 m, the socket hole of picture 05, which stays the carved surround at the door. Its underside lies where it lay (0.01 m over the eighth step's top), so its middle is 0.01 m lower; at 0.40 m it lies on that step whole or overhangs less: not measured again here. Picked up here and carried to the gate, about 23 m."

`kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value, line 21:

> - The entry's note keeps the words "under 0.27 m of water", written for the old size, whose top lay at y -1.47. The new top lies at y -1.49: by that sentence's own count, 0.29 m. `centre` and `size` hold.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

```json
{
  "id": "2a",
  "name": "The crossing",
  "bounds": {
    "min": [
      -10,
      -2.2,
      21.75
    ],
    "max": [
      10,
      16,
      40
    ]
  },
  "fog_end_m": 45,
  "water_level_y": -1.2,
  "bed_y": -2.2,
  "note": "Length CHOSEN 18.25 m from the break to the water edge of the flight. The outline says about 25; the inventory read 18 to 25 off picture 02. Width 20 (inventory). Escape: crossed by boat, not on foot; the wave rolls over it (1 to 1.5 m high, picture 14).",
  "unit": "crossing",
  "floor_y": -2.2,
  "floor_note": "swamp bed, waded",
  "water_note": "Level on the way in."
}
```

`solids` (17):

```json
{"name": "Swamp water, crossing", "kind": "water", "shape": "box", "centre": [0.0, -1.21, 30.875], "size": [20, 0.02, 18.25], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Bed under the crossing", "kind": "floor", "shape": "box", "centre": [0.0, -2.3, 30.0], "size": [20, 0.2, 20.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Waist-deep: 1.0 m (outline). Picture 03 reads 0.5 to 1.0 near the camera."}
{"name": "Old post, left 1", "kind": "pillar", "shape": "box", "centre": [-4.4, -0.7, 29.0], "size": [0.2, 3.0, 0.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 03."}
{"name": "Old post, left 2", "kind": "pillar", "shape": "box", "centre": [-3.6, -0.9, 27.0], "size": [0.2, 2.6, 0.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 03."}
{"name": "Old post, left 3", "kind": "pillar", "shape": "box", "centre": [-5.5, -1.3, 32.5], "size": [0.2, 1.8, 0.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Inventory counts 3 on the left; this one is placed loosely."}
{"name": "Old post, right 1", "kind": "pillar", "shape": "box", "centre": [2.2, -1.2, 24.4], "size": [0.2, 2.0, 0.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 03."}
{"name": "Old post, right 2", "kind": "pillar", "shape": "box", "centre": [3.0, -1.1, 27.0], "size": [0.2, 2.2, 0.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 03."}
{"name": "Fallen head lying in the water, left of the steps", "kind": "statue", "shape": "box", "centre": [-3.23, -1.3, 22.88], "size": [1.8, 1.8, 1.2], "turn_y_deg": 15, "moves": false, "basis": "ESTIMATED", "note": "1.8 long, 1.0 showing above the water (inventory). Picture 03. Placed from picture 03 by its solved camera, so it is not a check on that camera."}
{"name": "Stone disc in the shallows by the steps", "kind": "prop", "shape": "cylinder", "centre": [1.3, -1.54, 23.0], "size": [0.4, 0.1, 0.4], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "Not pictured in place. Sixth pass: lifted 0.41 m. As a level solid it lies on the eighth step of the flight (0.01 m over its top) and overhangs the two steps below, under 0.27 m of water; dressed, it may lie tilted on the steps. Size RULED (the lead's note n2620 of Dec 4, 2026, points 1 and 2): 0.40 m across and 0.10 m thick, one thing of one size in the shallows, in his two hands and in the socket; before, 0.85 by 0.12 m, the socket hole of picture 05, which stays the carved surround at the door. Its underside lies where it lay (0.01 m over the eighth step's top), so its middle is 0.01 m lower; at 0.40 m it lies on that step whole or overhangs less: not measured again here. Picked up here and carried to the gate, about 23 m.", "axis": "y"}
{"name": "Pale roots under the surface on the path", "kind": "root", "shape": "box", "centre": [0.6, -2.05, 33.0], "size": [4.0, 0.3, 1.2], "turn_y_deg": 25, "moves": false, "basis": "ESTIMATED", "note": "Picture 03 foreground. The path steps over them."}
{"name": "Sunken plank on the path", "kind": "prop", "shape": "box", "centre": [-0.8, -2.1, 34.5], "size": [0.3, 0.06, 2.5], "turn_y_deg": 35, "moves": false, "basis": "ESTIMATED", "note": "Picture 03 foreground."}
{"name": "Trunk, crossing left", "kind": "tree", "shape": "cylinder", "centre": [-7.2, 6.9, 28.0], "size": [2.8, 18.2, 2.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 03. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, crossing right 1", "kind": "tree", "shape": "cylinder", "centre": [6.6, 6.9, 27.5], "size": [2.6, 18.2, 2.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 03. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, crossing right 2", "kind": "tree", "shape": "cylinder", "centre": [8.0, 6.9, 31.5], "size": [2.6, 18.2, 2.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 03. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, crossing left far", "kind": "tree", "shape": "cylinder", "centre": [-8.5, 6.9, 34.0], "size": [2.4, 18.2, 2.4], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Inventory counts 6 near; placed loosely. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk, crossing right far", "kind": "tree", "shape": "cylinder", "centre": [8.8, 6.9, 36.0], "size": [2.4, 18.2, 2.4], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Placed loosely. Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
{"name": "Trunk behind the platform, left", "kind": "tree", "shape": "cylinder", "centre": [-8.5, 6.9, 17.0], "size": [2.2, 18.2, 2.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 03 (behind the retaining wall). Width is at the water line; the trunk narrows to about 0.4 of it above the buttress. Top is out of every frame: 16 m is CHOSEN.", "axis": "y"}
```

`openings` (1):

```json
{"name": "Up the causeway flight", "centre": [0, -1.2, 21.75], "width": 4.0, "height": 0, "leads_to": "3", "basis": "ESTIMATED"}
```

`doors` (1):

```json
{"name": "Up the causeway flight", "p": [0, -1.2, 21.75], "width": 4.0, "height": 0, "from_unit": "crossing", "to_unit": "causeway"}
```

`path` (4):

```json
{"p": [0, -2.2, 39.4], "stop_s": 4, "note": "Climb down off the broken end (4 s). Lantern held up."}
{"p": [-0.6, -2.2, 33.0], "stop_s": 0, "note": "Wade. Things brush past under the water."}
{"p": [0.6, -2.2, 28.0], "stop_s": 3, "note": "The alligator eyes shine once more, off to the right (3 s)."}
{"p": [1.2, -2.2, 23.9], "stop_s": 5, "note": "Find the carved stone disc in the shallows and lift it (5 s)."}
```

`fires` (0):

```json
```

`cameras` (1):

```json
{"picture": "references/drafts/scene-round-2/Swamp Temple Expedition - SR2 03 Crossing - 2720x1530.png", "scene": "03 The crossing", "picture_size": [2720, 1530], "p": [-0.006, 1.171, 37.0], "look_at": [-0.002, 0.765, 32.017], "vfov_deg": 28.86, "fit": "MEASURED over 8 points: mean 57 px (2.1 percent of width), worst 110 px (4.1 percent) at near right head. Passes. Placed from this picture, not a check on it: fallen head in the water.", "fit_numbers": {"points": 8, "mean_px": 57.1, "worst_px": 110.4, "mean_pct": 2.1, "worst_pct": 4.06, "passes": true}}
```

`obstacles` (1):

```json
{"name": "The crossing (the alligator; falling in off the path)", "start_point": [0, -0.7, 40.6], "start_unit": "boardwalk", "faces": [0, 0, -1], "basis": "CHOSEN", "note": "A walker is set back to the broken end of the boardwalk, facing the temple."}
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

Read each from its file; nothing of them is copied here. The headings were found by a script, by the unit's name, its pictures and its things.

- `kit/00-README.md`, Vocabulary.
- `kit/01-BRIEF.md`, The nine moments.
- `kit/02-SUBJECT.md`, Things the walker holds or picks up; What the walker can do; How danger works; The pick-up messages; The units.
- `kit/03-METHOD.md`, The parts register and fallback chain; The places; Water; The creatures; The hands and the tools.
- `kit/05-ARCHITECTURE.md`, Folders.
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures; Settled differences.
- `kit/07-QUALITY-BAR.md`, Machine checks; Judged views; Until the sets exist.
- `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team); Phase 4 · The remaining units.
- `kit/09-QA-GAUNTLET.md`, The product; The picture.
- `kit/12-SOUND.md`, 8. In the world.
- `AGENTS.md`, What you are making.
- `kit/addenda/008-the-layouts-sixth-pass.md`, Part A · Six entries of `world/layout.json`; Why it exists.
- `kit/addenda/009-the-layouts-seventh-pass.md`, Part B · Rules in words (no data changed).
- `kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules; How the Builder logs this.
- `kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A · The entry and its new value.
- `kit/addenda/README.md`, Addenda.
