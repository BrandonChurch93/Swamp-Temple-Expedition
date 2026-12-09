# The sheet of the unit `causeway`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). Each line was copied from its file by its number, by a script; a quoted line is the kit's own, word for word. A line is copied where it is the row of the unit's area (area 3) in a table of `kit/02-SUBJECT.md`, where it names the unit, its pictures (`S04`, `T-G`, `T-H`) or its snake by name, or where it is a rule for every unit; a row of another area that names the causeway is not copied and is listed at the end.

Gathered for the unit's owner (`kit/PROGRESS.md`: `src/scenes/` from the landing to the gate, `scenes_near_builder`) by `hero_second_builder`, Dec 9, 2026, 2:24 PM MT. The gathering changes no ownership and no folder.

## The unit in the config

`config/showcase.json`, `units.causeway` (without `build`, the build's own numbers):

```json
{
  "name": "The causeway",
  "area": "3",
  "lookSample": false,
  "what": "the raised stone causeway from the worn steps to the temple front, lined with giant carved heads wrapped in roots, closed by thick vines until they are cut",
  "keys": [
    "S04",
    "T-G",
    "T-H"
  ],
  "pending": []
}
```

## The route

`kit/02-SUBJECT.md`, The route, line 47:

> Sizes in the tables are the World Inventory's ESTIMATED ones. `world/layout.json` is ruled and final, and it wins over any size in this file (SP4). Where a number is copied from it, the text says "from `world/layout.json`". It is copied so that this file can be read; the layout stays the source.

`kit/02-SUBJECT.md`, The route, line 54:

> - A picture shows a place at one moment. Where the walker does something first (cuts, brushes, lights, pries, pulls), the place starts in the state before it, and the picture shows the state after it (SP1).

`kit/02-SUBJECT.md`, The route, line 63:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 3 | The causeway | 02, 03, 04 | Scene 04: ESTIMATED 25 m long, 2.2 m wide. Scenes 02 and 03: reads under 8 m long and 4 m wide. Both written down, neither chosen. Deck ESTIMATED 1 m above the water. Open to the sky. Settled (SP4), from `world/layout.json`: a flight of six risers, then a paved way 16 m long and 2.2 m wide. | A straight raised stone causeway with kerbs, water on both sides, lined with giant carved heads on plinths, running from worn steps to the temple front. Wet paving with puddles, hanging vines, fog. Step count and head count: not settled. | Vines are cut and pieces fall (outline: thick vines close the way; inventory: in the picture vines hang at both sides and do not close it). Snake slides off a statue into the water (not pictured). Water runs down three steps; trigger UNKNOWN. Settled (SP7): the vines close the causeway until they are cut. The picture shows them cut or out of frame. | Climb out of the water. Cut through the thick vines that close the way. A snake slides off a statue into the water. |

`kit/02-SUBJECT.md`, The route, line 72:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 2, "What moves or changes" (SP6); area 3, "What moves or changes" (SP7); area 4, "What moves or changes" (SP7, SP3); area 6, "What it is and how it looks" (SP8); area 7a, "What it is and how it looks" (SP10); area 9, "What moves or changes" (SP12, SP13, SP16); area 2a, "Space" (SP5, SP4); area 3, "Space" (SP4); area 4, "Space" (SP4); area 5, "Space" (SP4); area 6, "Space" (SP4); area 7, "Space" (SP15, SP4); area 7, "What the walker does" (SP15); area 7a, "Space" (SP4); area 8, "Space" (SP4); area 9, "Space" (SP4); area 1, "Space" (SP4); area 2, "Space" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "What moves or changes"; area 6, "What moves or changes"; area 9, "What moves or changes"; area 2a, "What moves or changes". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "What moves or changes"; area 2a, "What moves or changes". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, The route, line 79:

> - Area 3: the causeway is 16 m, with a flight of six risers. Picture `S02` does not agree on its length and is not a target for it.

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 97:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Vines that are cut | 2, 3, 4 | Machete swings. | Cut through with machete swings; cut pieces fall and float. Settled (SP7): the vines close the causeway and the gate until they are cut. | Vine curtain across the boardwalk (not pictured); thick vines closing the causeway; leafy vines on the door | 04, 05 |

`kit/02-SUBJECT.md`, Mechanisms, line 108:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Small reactions | all | The walker coming near. | Frogs jump, bats burst out, the snake moves off, fish scatter from the hand. | Frogs; bats; snake; fish | 10 |

`kit/02-SUBJECT.md`, Mechanisms, line 110:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Vines that are cut, "What happens" (SP7); row Stone disc, socket and round door, "Parts" (SP3); row Root curtains over the murals, "What happens" (SP8); row Flash and set-back, "Trigger" (SP2); row Spiked logs on ropes, "What happens" (SP16); row Ring heads and the far door, "What happens" (SP15); row Flash and set-back, "Areas" (SP2). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Flash and set-back, "What happens"; row Collapse, sinking and the wave, "What happens"; row Spiked logs on ropes, "Trigger"; row Spiked logs on ropes, "What happens". Every other cell is the World Inventory's.

## Creatures

`kit/02-SUBJECT.md`, Creatures, line 120:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Snake | 1 | not settled (UNKNOWN: not pictured) | Area 3, on a statue (not pictured) | not settled (UNKNOWN: not pictured) | Slides off a statue into the water. Moves off (small reactions). |

`kit/02-SUBJECT.md`, Creatures, line 132:

> Two creatures are units of their own, the big alligator (`alligator`) and the giant spider (`spider`). What each does, the hits it takes to fall and what it never does are in `creatures`. The alligator is a presence: it is seen, and it never touches the walker. There is one on the way in, the big one. In the escape there are two, the big one and one more, the two pairs of eyes of `S14`: they scatter from the wave in the water of the crossing as the boat passes (cue C05). The 3 or 4 dark shapes in the wave are logs and wreckage, not animals. The small life (the snake, the fish, frogs, fireflies, bats, insects, snails, the wading bird) belongs to the unit of the area it lives in. How a creature is made to move like an animal: `kit/03-METHOD.md`, The creatures.

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 166:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 3 | Low sun straight ahead, behind the temple tree: gold-white rays fanning out through the tree's crown and the fog. | Fog glow off the water, pale gold, the fill light. | The walker does not change it. Left dark: faces of the two near heads (bounce light only), root shadows on the left head, the underside of the right head's disc. |

`kit/02-SUBJECT.md`, Light by area, line 188:

> A room is never lit by a light that comes from nothing. Every pool of light in the tables has its thing: the sun, a hole in the roof that lets its light in, or the walker's lantern. No fire stands anywhere in this world but the lantern. How the light is made: `kit/03-METHOD.md`, Light and the carried light. The `light` diagnostic view shows it. In this project the `fires` diagnostic view shows which sun shafts are on: `fires` in `world/layout.json` holds the sun shafts, since no fire stands here (`kit/04-LOOK.md`, 9. Diagnostic views).

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area, line 197:

| Area id | Effects |
|---|---|
| 3 | Fog over the water, hiding the far bank; running water on the steps, white threads and splashes; wet stone and puddles that reflect the sky; white lichen spots on the heads, moss on kerbs and plinths. |

## Materials

`kit/02-SUBJECT.md`, Materials, line 210:

> - Stone (10): Wet wall block stone; Ripple-ring carved stone; Causeway paving; Mossy kerb stone; Causeway head stone, pitted with lichen; Wall-head stone, wet with green streaks; Round door stone; Stone disc; Sunken mossy stone; Idol stone, mottled green

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## The units

`kit/02-SUBJECT.md`, The units, line 389:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `causeway` | The causeway | 3 | Phase 4 | The steps out of the water, the paved causeway, the carved heads on their plinths, the vines that close it | `S04`, `T-G`, `T-H` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 401:

> - The look-sample unit is `boardwalk`. Why: it is his own pick, and it holds most of what the outside shares: black water, fog, rays through the canopy, rotten wood, moss, giant trunks, the stone heads far off, the alligator. `LOOK` is not the target for its alligator, its vine stems or its carved heads; `S02`, `T-F`, `T-G` and `T-H` show them as built (SP14).

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 417:

| Area id | Views missing |
|---|---|
| 1, 2, 2a, 3 | 7: views back: the boat from the dock, the broken boardwalk from the crossing, the crossing from the top of the steps |

`kit/02-SUBJECT.md`, Views no picture shows, line 418:

| Area id | Views missing |
|---|---|
| 2a, 3 | 8: the stone disc lying in the shallows by the steps, and the disc in the walker's hands beside something of known size |

`kit/02-SUBJECT.md`, Views no picture shows, line 419:

| Area id | Views missing |
|---|---|
| 3 | 9: the thick vines closing the causeway, and the snake on a statue |

`kit/02-SUBJECT.md`, Views no picture shows, line 420:

| Area id | Views missing |
|---|---|
| 3, 4 | 10: one view of the causeway meeting the temple forecourt that settles the causeway's length and step count |

`kit/02-SUBJECT.md`, Views no picture shows, line 435:

| Area id | Views missing |
|---|---|
| all | 29: small life: frogs, bats, the snake, insects round the lantern, fish scattering from a hand |

`kit/02-SUBJECT.md`, Views no picture shows, line 439:

> Before it builds one of these views, the builder makes a working picture for it, in the look of the keys, and logs it (`kit/06-ASSETS.md`, Generated and working pictures). A working picture guides the build. It is never a critic target and never shown to Brandon as approved.

## Points the pictures do not settle

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 450:

> 8. The causeway's length and step count: ESTIMATED 25 m and 3 steps in scene 04; under 8 m and 6 steps in scenes 02 and 03.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 464:

> 22. The length of the whole route: the outline says roughly 100 m of walking in; the ESTIMATED lengths add up to about 120 m (about 103 m with the shorter causeway of scene 02), not counting the unpictured middle of the boardwalk or any passages between rooms.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 468:

> - Points 1, 2, 8 and 9: `world/layout.json` gives the sizes and wins over an ESTIMATED one (SP4). From it: the causeway is 16 m with a flight of six risers, the crossing is 18.3 m of open water, and the flooded room is as SP15 has it: a wading ledge on three sides in waist-deep water (1.0 m), and a deep pool out to the left wall, 2.0 m deep.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 475:

> - Point 12: the flood lifts the boat off its mooring, and the water running in toward the temple carries it to the foot of the causeway flight, where it waits (SP13).

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 508:

> - In a test view the place is in the state its picture shows, after what the walker did there (SP1). The walker's hands, the tools and the messages are not drawn in a still that sits beside a scene picture, since the pictures have none. They are drawn in the clips and in the `hands` unit.

`kit/02-SUBJECT.md`, Framing checks, line 509:

> - The walker's eyes are at `walk.eyeHeightM` above the floor the walker stands on, in every mode. A test view's camera is the layout's camera, wherever it stands. How far each stands above or below the walker's eye is MEASURED from `world/layout.json`. A low view is a test view whose camera stands more than 1 m below the walker's eye. There are three: `roots.test`, `spider.test` and `escape.test`. They share one camera, which stands 0.28 m over the floor (from `world/layout.json`), because that is where the picture's camera sits. A low view's test still is judged by R1 only (`kit/07-QUALITY-BAR.md`, The critics). Each of the three units also has a walker's still, `<unit>.walker` in `views` (`roots.walker`, `spider.walker`, `escape.walker`): the same place in plan, the same heading, the same state and the same tick as `<unit>.test`, raised to `walk.eyeHeightM` over the floor, level, `formats.captureFovDegrees` wide, at the film tier, at `formats.sceneStill`, with no picture beside it (`beside` is "none"). Each has look targets (`lookTargets`), its unit's pictures, the first of them the picture the unit's test view sits beside: `roots.walker`: `S07`, `S08`; `spider.walker`: `S08`, `T-E`; `escape.walker`: `S13`, `S14`. The critics read them for the look of the place and of the thing in it, not for the camera (the manager's call, Dec 2, 2026). Every critic but R1 judges the walker's still, and R3's crops and the texels measure read it in place of the test still. The walker's stills are for the critics and are not added to a review stop. Every other test view is judged by every critic, as any test view is, the raised ones included (`crossing.test` and `causeway.test`). At a review stop every unit is shown as its test still beside its picture; a unit with no picture at its camera is shown with its look targets beside it. No unit is passed on a still alone (the manager's call, Dec 2, 2026).

## Its views

`config/showcase.json`, `views`, the views of the unit:

`views["causeway.test"]`:

```json
{
  "unit": "causeway",
  "camera": "world/layout.json, the camera of S04",
  "beside": "S04",
  "state": {
    "preset": "causeway",
    "tick": 0,
    "note": "The build's own reading (the lead's note n2205 of Dec 4, 2026, 1:08 AM MT, points 1 and 2): the unit as the walker first comes to it, the world made anew from the preset `causeway` at tick 0, with the config's seed and no inputs: the same state as views.causeway.head.state. To be checked beside its picture (S04). Added Dec 4, 2026, 1:13 AM MT."
  }
}
```

`views["causeway.head"]`:

```json
{
  "unit": "causeway",
  "camera": "at walk.eyeHeightM over the floor, at a place where the walker can stand, in front of the head made from T-G and no further than 2.5 m from its face, looking at the face",
  "fovDegrees": "formats.captureFovDegrees",
  "tier": "film",
  "format": "formats.sceneStill",
  "beside": "none",
  "state": {
    "preset": "causeway",
    "tick": 0,
    "note": "The world made anew from the preset, with the config's seed and no inputs, at this tick. The preset `causeway` is where the performer's path comes out of the water onto the flight (world/layout.json, area 3, path point 0): the thick vines are uncut and the snake still lies on the near left head, so the head and its roots stand as the walker first comes to them. In the performer's whole take the walker enters the causeway at tick 7192 (MEASURED from out/work/walk/whole.inputs.take.json, the take of his newer list with batch 20 on main, Dec 4, 2026, 3:32 AM MT; 7755 in the take before it; the lead's note n2300, D). Proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT): it stands unless the lead's next note overrules it."
  },
  "place": {
    "p": [
      -1.8,
      21.05
    ],
    "lookAt": [
      -3.4,
      1.9,
      19.5
    ],
    "note": "`p` is x and z of a place on the flight's left edge where the walker can stand; `lookAt` is the middle of the front of the solid `Near left head (wrapped in roots)` of world/layout.json (centre [-3.4, 1.9, 18.6], 1.8 deep), the head made from T-G; the front is the box's own +z side, which looks to the flight. The place is the candidate of src/scenes/causeway/sample/head-view.ts (headViewCandidate, held by the test beside it): of the places a walker can stand within 2.5 m of the face's middle, the one that looks at the face most squarely, 45.9 degrees off its front. Ruled by the lead's note n2300 of Dec 4, 2026, 2:51 AM MT (C), on kit/addenda/014, rule 7: on the flight's left edge, within 2.5 m of the face, where the face shows most from the front; the close still need not hold the whole head. Written 2:53 AM MT. Before it, since the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT), the place was x -1.2, z 20, at the top of the flight: 77 degrees off the face's front (MEASURED)."
  },
  "lookTargets": [
    "S04",
    "T-G"
  ],
  "note": "The close still of the hero's early test (kit/03-METHOD.md, Hero things; kit/08-BUILD-ORDER.md, Phase 3): the walker comes close to the heads on the causeway, and causeway.test, the camera of S04, stands further off. It stands at no picture's camera (beside is \"none\"): S04 is read for the look of the place and of the head in it, T-G for the head, neither for the camera. Every critic but R1 judges it; R1 keeps the head's compare still. The builder places the view and records the place, the state and the tick in kit/PROGRESS.md under Decisions made by the Builder. While a stand-in stands in its frame, quality-bar rule 35 holds its score, and the faults listed on the head and its roots are what the early test reads. It is not a frame of Review stop 1; at a later review stop that shows the causeway it is shown beside its look targets. The manager's call (Dec 3, 2026; addendum 012)."
}
```

## Its keys

`config/showcase.json`, `units.causeway.keys`: `S04`, `T-G`, `T-H`. `units.causeway.pending`: []. `keysPending`: {}.

`keys.S04`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR1 04 Causeway Steps - 2720x1530.png",
  "now": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 04 Causeway Steps - 2720x1530.png",
  "sha256": "8d91d80bb7b8fed5c12a34b3c1ad5146b294aaa226c789efdd08fb00b25bc6fa",
  "shows": "The causeway steps: the worn steps rising out of the water and the causeway lined with carved heads",
  "units": [
    "causeway"
  ]
}
```

`keys.T-G`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - DS H1 - 2720x1530.png",
  "now": "references/drafts/design-studies/Swamp Temple Expedition - DS H1 - 2720x1530.png",
  "sha256": "a97af49803ea6f58eef42c3d73e639eba6e0ab1e0f43b2257e7a3bce22a835c6",
  "shows": "Causeway head, first: the first of the two carved heads of the causeway",
  "units": [
    "causeway"
  ]
}
```

`keys.T-H`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - DS H2 - 2720x1530.png",
  "now": "references/drafts/design-studies/Swamp Temple Expedition - DS H2 - 2720x1530.png",
  "sha256": "96fb5cbc33112f5ac260a13264470850ca2241d835f68affdb4ec50f6e67e3fc",
  "shows": "Causeway head, second: the second of the two carved heads of the causeway",
  "units": [
    "causeway"
  ]
}
```

## Its settled points

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 527:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP7 | The vines close the causeway and the gate until they are cut. | His words of Dec 1, 2026, 2:58 PM MT: "cut vines out the way with your machete". The pictures show them cut or out of frame. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 533:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP13 | The boat: the flood lifts it off its mooring and carries it to the causeway, where the walker reaches it. | The outline has the boat waiting at the causeway. How it gets there was the planner's call (Dec 1, 2026), and the manager's ruling of Dec 1, 2026, 11:18 PM MT, keeps it: the water running in toward the temple carries it to the foot of the causeway flight. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 534:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP14 | The look pick `LOOK` is not the target for its alligator, its vine stems or its carved heads. `S02` and `T-F`, `T-G`, `T-H` show them as built. | The manager's ruling of Dec 1, 2026. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 536:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP16 | The escape: the logs hang dead or lie fallen and are not a trap. Inside, the water rises room by room. Outside, the swamp's level holds and the temple goes down while the causeway holds. | The manager's ruling of Dec 1, 2026, 11:18 PM MT, on the World Layout. |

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

`config/showcase.json`, `settled`, `SP7`:

```json
{
  "id": "SP7",
  "point": "The vines close the causeway and the gate until they are cut. The pictures show them cut or out of frame.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (areas 3 and 4) and his words of Dec 1, 2026, 2:58 PM MT: \"cut vines out the way with your machete\"; rests on S04 and S05, keys of the final picture set (keysPendingWords)"
}
```

`config/showcase.json`, `settled`, `SP13`:

```json
{
  "id": "SP13",
  "point": "The boat: the flood lifts it off its mooring and carries it to the causeway, where the walker reaches it.",
  "from": "the manager's ruling (Dec 1, 2026); how the boat gets there is the planner's call (Dec 1, 2026); the outline has it waiting at the causeway"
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

`config/showcase.json`, `settled`, `SP16`:

```json
{
  "id": "SP16",
  "point": "The escape: in the log run the logs hang dead or lie fallen and are not a trap. Inside, the water rises room by room. Outside, the swamp's level holds and the temple goes down while the causeway holds.",
  "from": "the manager's ruling (Dec 1, 2026); on the World Layout, the same ruling as SP15"
}
```

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 548:

> Differences the layout leaves against the pictures. On each, the picture is a target for the look and not for the thing named. `world/layout.json` lists all nine under `differences`, and it wins over this list:

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 550:

> - `S02`: how far the stone heads and the temple stand beyond the break, and the length of the causeway. The picture draws the causeway about 23 m long; the layout has 16 m.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 557:

> - `S14`: the camera's place, and the causeway, which holds above the water (SP16).

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 558:

> - `LOOK`: how far the stone heads and the temple stand beyond the break, and the causeway lying at the water with no flight.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 570:

> - A temple that copies a real monument, and carved heads that are copies of each other (Look Round 1).

`kit/06-ASSETS.md`, Settled differences, line 82:

> - `S02`: not a target for how far the stone heads and the temple stand beyond the break, or for the length of the causeway. The camera is held on the deck at the broken end, where the broken planks lie across the bottom of the frame as the picture has them, and from there the match does not pass. The picture draws the temple front, the flight and the heads about 2.8 times larger than they stand from there, and the causeway about 23 long where the layout has 16.

`kit/06-ASSETS.md`, Settled differences, line 89:

> - `S14`: not a target for the camera's place or for the causeway. The picture shows no causeway above the water, and the causeway holds (settled point SP16).

`kit/06-ASSETS.md`, Settled differences, line 90:

> - `LOOK`: not a target for how far the stone heads and the temple stand beyond the break, or for the causeway lying at the water with no flight.

`world/layout.json`, `differences`:

> 02 (does not pass, worst 619 px, 22.7 percent of width): look target only for how far the stone heads and the temple stand beyond the break, and for the length of the causeway. Held on the deck at the broken end, the broken planks lie across the bottom of the frame as the picture has them; the picture draws the temple front, the flight and the heads about 2.8 times larger than they stand from there, and the causeway about 23 m long where the layout has 16 m.

`world/layout.json`, `differences`:

> 14 (weak pass): look target only for the camera's place and for the causeway. Held near the boat's line; the picture shows no causeway above the water, and the ruling has the causeway hold.

`world/layout.json`, `differences`:

> LOOK (weak pass, worst 115 px, 4.2 percent of width): look target only for how far the stone heads and the temple stand beyond the break, and for the causeway lying at the water with no flight.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

```json
{
  "id": "3",
  "name": "The causeway",
  "bounds": {
    "min": [
      -9,
      -2.2,
      4
    ],
    "max": [
      9,
      16,
      21.75
    ]
  },
  "fog_end_m": 35,
  "water_level_y": -1.2,
  "bed_y": -2.2,
  "note": "Length CHOSEN: 16 m from the forecourt edge (z 4) to the top of the flight (z 20). Ratios MEASURED in the pictures give 12 m (03), about 20 m (04) and about 23 m (02). The inventory had 25 m against under 8 m. Deck 1.2 above the water (CHOSEN; inventory 1.0 and 1.2). Escape: run back along it with the temple sinking behind; the water rises over the deck.",
  "unit": "causeway",
  "floor_y": 0,
  "floor_note": "causeway deck; the flight climbs from the bed",
  "water_note": "Level on the way in."
}
```

`solids` (31):

```json
{"name": "Flight step 1", "kind": "step", "shape": "box", "centre": [0.0, -1.2, 20.175], "size": [4, 2.0, 0.35], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Riser 0.2 (inventory), tread 0.35 (CHOSEN). Steps 1 to 5 are dry, step 6 is awash, 7 to 10 are under water."}
{"name": "Flight step 2", "kind": "step", "shape": "box", "centre": [0.0, -1.3, 20.525], "size": [4, 1.8, 0.35], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Flight step 3", "kind": "step", "shape": "box", "centre": [0.0, -1.4, 20.875], "size": [4, 1.6, 0.35], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Flight step 4", "kind": "step", "shape": "box", "centre": [0.0, -1.5, 21.225], "size": [4, 1.4, 0.35], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Flight step 5", "kind": "step", "shape": "box", "centre": [0.0, -1.6, 21.575], "size": [4, 1.2, 0.35], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Flight step 6", "kind": "step", "shape": "box", "centre": [0.0, -1.7, 21.925], "size": [4, 1.0, 0.35], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Flight step 7", "kind": "step", "shape": "box", "centre": [0.0, -1.8, 22.275], "size": [4, 0.8, 0.35], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Flight step 8", "kind": "step", "shape": "box", "centre": [0.0, -1.9, 22.625], "size": [4, 0.6, 0.35], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Flight step 9", "kind": "step", "shape": "box", "centre": [0.0, -2.0, 22.975], "size": [4, 0.4, 0.35], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Flight step 10", "kind": "step", "shape": "box", "centre": [0.0, -2.1, 23.325], "size": [4, 0.2, 0.35], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Swamp water, causeway left", "kind": "water", "shape": "box", "centre": [-5.2, -1.21, 12.875], "size": [7.6, 0.02, 17.75], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Swamp water, causeway right", "kind": "water", "shape": "box", "centre": [5.2, -1.21, 12.875], "size": [7.6, 0.02, 17.75], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Bed beside the causeway", "kind": "floor", "shape": "box", "centre": [0.0, -2.3, 12.0], "size": [18, 0.2, 16.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Flight side wall, left", "kind": "wall", "shape": "box", "centre": [-2.2, -1.05, 21.05], "size": [0.4, 2.3, 2.1], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "0.4 wide, 1.3 high, sloping with the steps in pictures 02 and 03; drawn as a block."}
{"name": "Flight side wall, right", "kind": "wall", "shape": "box", "centre": [2.2, -1.05, 21.05], "size": [0.4, 2.3, 2.1], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Head platform, left wing", "kind": "platform", "shape": "box", "centre": [-3.2, -1.1, 18.5], "size": [3.6, 2.2, 3.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Retaining wall 1.2 above the water (inventory). 10 m wide in all, 3 m deep (CHOSEN from pictures 02 and 03)."}
{"name": "Head platform, right wing", "kind": "platform", "shape": "box", "centre": [3.2, -1.1, 18.5], "size": [3.6, 2.2, 3.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Causeway deck (paved way)", "kind": "floor", "shape": "box", "centre": [0.0, -1.1, 12.0], "size": [2.8, 2.2, 16.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "2.2 paved between kerbs (inventory, picture 04), 2.8 over the kerbs. The flight below it is 4 wide (pictures 02 and 03); picture 04 shows steps as narrow as the paved way."}
{"name": "Kerb, left", "kind": "wall", "shape": "box", "centre": [-1.25, 0.125, 12.0], "size": [0.3, 0.25, 16.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "0.3 wide, 0.25 high."}
{"name": "Kerb, right", "kind": "wall", "shape": "box", "centre": [1.25, 0.125, 12.0], "size": [0.3, 0.25, 16.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Plinth of the near left head", "kind": "plinth", "shape": "box", "centre": [-3.4, 0.3, 18.6], "size": [2.0, 0.6, 2.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Carved with ripple rings. 0.6 high, 2 wide."}
{"name": "Plinth of the near right head", "kind": "plinth", "shape": "box", "centre": [3.4, 0.3, 18.6], "size": [2.0, 0.6, 2.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Near left head (wrapped in roots)", "kind": "statue", "shape": "box", "centre": [-3.4, 1.9, 18.6], "size": [1.8, 2.6, 1.8], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "2.6 tall on its plinth (CHOSEN from 2.6 to 2.8), 1.8 wide."}
{"name": "Near right head (flat disc and fringe)", "kind": "statue", "shape": "box", "centre": [3.4, 1.9, 18.6], "size": [1.8, 2.6, 1.8], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Plinth of the far left head", "kind": "plinth", "shape": "box", "centre": [-4.3, -1.65, 5.5], "size": [2.0, 1.1, 2.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Stands in the water beside the causeway (picture 04)."}
{"name": "Plinth of the far right head", "kind": "plinth", "shape": "box", "centre": [4.3, -1.65, 5.5], "size": [2.0, 1.1, 2.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Far left head (wrapped in roots)", "kind": "statue", "shape": "box", "centre": [-4.3, 0.15, 5.5], "size": [1.8, 2.5, 1.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "2.5 tall (inventory)."}
{"name": "Far right head (plain, brow band)", "kind": "statue", "shape": "box", "centre": [4.3, 0.15, 5.5], "size": [1.8, 2.5, 1.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Fallen head in the water, left", "kind": "statue", "shape": "box", "centre": [-6.0, -1.4, 6.55], "size": [2.2, 1.6, 1.6], "turn_y_deg": -20, "moves": false, "basis": "ESTIMATED", "note": "2.2 long, tilted (picture 04). Placed from picture 04 by its solved camera, so it is not a check on that camera."}
{"name": "Fallen head in the water, right", "kind": "statue", "shape": "box", "centre": [6.0, -1.4, 6.79], "size": [2.2, 1.6, 1.6], "turn_y_deg": 25, "moves": false, "basis": "ESTIMATED", "note": "2.2 long, on its side (picture 04). Placed from picture 04 by its solved camera, so it is not a check on that camera."}
{"name": "Thick vines that close the way", "kind": "prop", "shape": "box", "centre": [0.0, 1.75, 16.4], "size": [2.6, 3.5, 0.4], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "The outline has them closing the way; pictures show vines at the sides only. Place CHOSEN: where the paved way leaves the head platform. Cut by the walker; pieces fall up to 3.5 m."}
```

`openings` (1):

```json
{"name": "Onto the forecourt", "centre": [0, 0, 4.0], "width": 2.2, "height": 0, "leads_to": "4", "basis": "CHOSEN"}
```

`doors` (1):

```json
{"name": "Onto the forecourt", "p": [0, 0, 4.0], "width": 2.2, "height": 0, "from_unit": "causeway", "to_unit": "gate"}
```

`path` (4):

```json
{"p": [0, -1.2, 21.75], "stop_s": 0, "note": "Out of the water onto the flight."}
{"p": [0, 0, 20.0], "stop_s": 0, "note": "Top of the flight."}
{"p": [0, 0, 16.9], "stop_s": 6, "note": "Cut through the thick vines (5 s). A snake slides off the near left head into the water (1 s)."}
{"p": [0, 0, 4.0], "stop_s": 0, "note": "Between the heads to the forecourt."}
```

`fires` (0):

```json
```

`cameras` (1):

```json
{"picture": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 04 Causeway Steps - 2720x1530.png", "scene": "04 The causeway steps", "picture_size": [2720, 1530], "p": [-0.066, 0.947, 24.553], "look_at": [-0.03, 0.91, 19.554], "vfov_deg": 45.03, "fit": "MEASURED over 10 points: mean 31 px (1.1 percent of width), worst 80 px (2.9 percent) at far left head. Passes. Placed from this picture, not a check on it: fallen head left. Placed from this picture, not a check on it: fallen head right.", "fit_numbers": {"points": 10, "mean_px": 31.0, "worst_px": 79.7, "mean_pct": 1.14, "worst_pct": 2.93, "passes": true}}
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

- `kit/02-SUBJECT.md`, The world and subject; The route (the rows of areas 2a and 9 of the table, and "Area 9" under it); Things the walker holds or picks up (the row Stone disc); Air and surface effects by area (the row of area 2); What the walker can do; The pick-up messages; Views no picture shows (the row of area 9).
- `kit/03-METHOD.md`, The parts register and fallback chain; The places; Hero things; Rooms that break; The hands and the tools; The performer.
- `kit/04-LOOK.md`, 1. The bar; 4. The lens and camera.
- `kit/05-ARCHITECTURE.md`, Folders.
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures (the rows of `S04`, `T-G` and `T-H`); Settled differences.
- `kit/07-QUALITY-BAR.md`, Machine checks; Judged views; Until the sets exist; R1 · Match.
- `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team); Phase 4 · The remaining units.
- `kit/09-QA-GAUNTLET.md`, The product.
- `kit/10-KICKOFF.md`, The three review stops.
- `kit/12-SOUND.md`, 8. In the world.
- `kit/00-README.md`, Vocabulary; `kit/01-BRIEF.md`, The nine moments; `AGENTS.md`, What you are making; Showing the work.
- `kit/addenda/009-the-layouts-seventh-pass.md`, Part A; Part B. `kit/addenda/012-the-fallen-branch-a-close-view-an-ended-part.md`, Part A; Part B; What it changes. `kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md`, The rules. `kit/addenda/014-the-layouts-ninth-pass.md`, Part C; What it changes; How the Builder logs this. `kit/addenda/016-the-stone-disc-in-the-layout.md`, Part A. `kit/addenda/README.md`, Addenda.
