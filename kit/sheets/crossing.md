# The sheet of the unit `crossing`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). Each line was copied from its file by its number, by a script; a quoted line is the kit's own, word for word. A line is copied where it is the row of the unit's area (area 2a) in a table of `kit/02-SUBJECT.md`, where it names the unit, its picture (`S03`), the stone disc or the things that brush past under the water by name, or where it is a rule for every unit; a row of another area that names the unit is not copied and is listed at the end.

Gathered for the unit's owner (`kit/PROGRESS.md`: `src/scenes/` from the landing to the gate, `scenes_near_builder`) by `hero_second_builder`, Dec 9, 2026, 2:29 PM MT. The gathering changes no ownership and no folder.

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
