# The sheet of the unit `sideroom`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). It is written by a script that copies each line from its file by its number; a quoted line is the kit's own, word for word.

Gathered for the unit's owner, the builder of the far scenes (`kit/PROGRESS.md`, line 571), by the builder of the walk on Dec 9, 2026, 2:27 PM MT, from main at `d59e13445`. It changes no ownership and no folder.

A line of `kit/02-SUBJECT.md` is copied where it names the unit by its name ("side room") or by the words "side passage" or "side doorway", by its area 7a or by one of its pictures (`S11`), or names the settled point that names the unit by its name (none does); a row of a table also where its cell of areas says `all` or lists the area, or its cell of pictures lists one of the pictures; the line "Cells changed" under a table one of whose rows is copied; the ruling's line of a point that is copied; the settled points SP1, SP4, SP9, SP10, SP15; and these lines, which name no unit and hold for this one as for every unit: 47, 54, 188, 220, 402, 406, 439, 502, 505, 508, 509, 548. The lines the unit's owner named are copied too: `kit/02-SUBJECT.md`, lines 214, 216, 218, 237, 239, 333, 459, 492 and 494 (the owner's mail of Dec 9, 2026, 2:58 PM MT).

## The unit in the config

`config/showcase.json`, `units.sideroom` (without `build`, the build's own numbers):

```json
{
  "name": "The side room",
  "area": "7a",
  "lookSample": false,
  "what": "the small cell with the last explorer's camp: the skeleton, the bedroll, the journal",
  "keys": [
    "S11"
  ],
  "pending": []
}
```

## The world and subject

`kit/02-SUBJECT.md`, The world and subject, line 15:

> Inside: a corridor where spiked logs swing across on ropes; a long hall hung with roots, with murals behind them and one giant spider in the webs at its far end; a flooded room where stone heads hold rings to pull, one of them under the surface among fish and sunken statues; a small side room with the last explorer's bones and journal; and at the heart a chamber open to the sky, where a giant tree has grown through the altar and holds a jade idol in its roots. Taking the idol floods the temple. The walker runs back out through the same rooms as they fill and fall, gets through the round door as it rolls shut, reaches the boat, and looks back as the temple sinks.

`kit/02-SUBJECT.md`, The world and subject, line 21:

> - `walk.routeMinutesEstimate`: the outline's estimate of an unhurried first walk, about 22 minutes with the side room (STATED by the outline: its route minutes add to 22, and its total line says about 21). It is not a measurement and not a limit.

`kit/02-SUBJECT.md`, The world and subject, line 22:

> - `walk.measured`: what `world/layout.json` gives, MEASURED from its path points at `walk.walkSpeedMps`, and at `walk.wadeSpeedMps` in water, with the layout maker's planned stops, which are choices and not measurements. The way in is 138.9 m, of which 36.2 m is waded, and takes 273 seconds (4:33): 131 seconds of walking and wading and 142 seconds of planned stops. The escape on foot is 72.6 m, of which 42.6 m is in water, and takes 95 seconds: 84 seconds of walking and wading and 11 seconds of planned stops. The stops are 2 s at the round door, 3 s getting into the boat, and the 6 s of the last look back, which is made from the boat. On foot alone the escape is 89 seconds. The whole walk on foot is 211.5 m and takes 368 seconds (6:08), without the side room and without the boat. The side room adds 8.2 m. The boat leg is 36.2 m and is not timed. This is the layout's route at walking and wading speed with the layout maker's planned stops and nothing more: it is not how long a visit is, and it is short of `walk.minPlayMinutes`. Of the 368 seconds, 215 are walking and wading and 153 are planned stops, without the side room and without the boat leg. Against `walk.minPlayMinutes`, 600 seconds, that is about 232 seconds short (MEASURED from `world/layout.json`).

`kit/02-SUBJECT.md`, The world and subject, line 23:

> - `walk.minPlayMinutes`: the floor Brandon's words set. The performer's whole unhurried play of the route, every stop and the side room included, runs at least that long. It is measured in Phase 2 on the blockout, from the performer's first whole take, and again in Phase 6 (`kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout; Phase 6 · The whole piece and the film preview). The `walk` command reports the length. If it runs short, the build first takes the named fallback of `kit/03-METHOD.md`, The performer (more time at what already stands; nothing padded, the walker not slowed, nothing added), and measures again; if it is still short, one `FOR THE MANAGER:` line with the length. A short play holds no gate (the manager's call, Dec 2, 2026; the floor rests on his words). The film is cut from that play (`film.maxSeconds`). Nothing in the world is shortened to fit the film. His words (Dec 1, 2026, 2:58 PM MT): "the whole thing should be put together in a three minute or less showcase video maybe with some cuts not like beginning to end obviously we would want a few more minutes of gameplay than that. I'd say maybe at least 10 or 15"

## The route

`kit/02-SUBJECT.md`, The route, line 47:

> Sizes in the tables are the World Inventory's ESTIMATED ones. `world/layout.json` is ruled and final, and it wins over any size in this file (SP4). Where a number is copied from it, the text says "from `world/layout.json`". It is copied so that this file can be read; the layout stays the source.

`kit/02-SUBJECT.md`, The route, line 51:

> - The areas are in the order the walker meets them. The way in is areas 1, 2, 2a, 3, 4, 5, 6, 7 and 8, with 7a as an optional side room off 7. Area 9, the escape, runs back out through the rooms of the way in. Each area is one unit, with the id given in The units, below.

`kit/02-SUBJECT.md`, The route, line 54:

> - A picture shows a place at one moment. Where the walker does something first (cuts, brushes, lights, pries, pulls), the place starts in the state before it, and the picture shows the state after it (SP1).

`kit/02-SUBJECT.md`, The route, line 67:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 7 | The flooded room | 09, 10 | ESTIMATED 7 m long, 4.1 m wide, 3.7 m high (2.7 m of wall above water; water taken as 1.0 m from the outline's waist-deep). Cross-check that disagrees: every size about 0.63 of these (back wall 2.6 m). Both written down. Settled (SP15): the stair comes down into waist-deep water (1.0 m). The waist-deep floor is a wading ledge on three sides: a landing 1.2 m deep at the foot of the stair, a ledge 1.4 m wide along the walker's right wall, and a ledge 1.4 m wide in front of the back wall, widened at its left end to meet the side doorway. Everything else, out to the left wall, is the deep pool: its floor is 2.0 m under the surface, a stone kerb 0.2 m high marks its edge, and the walker is stopped 0.15 m short of the kerb. The pool is looked into, and the walker's head can go under the water at its edge; it is not walked into. Settled (SP4), from `world/layout.json`: a stair of 3.3 m, then 7.0 m long and 4.1 m wide, with the waist-deep floor 3.7 m under the roof. | A square-cornered chamber under flat roof slabs, flooded with brown water, 5 carved heads on two walls. One dark doorway is pictured; which of the outline's three openings it is: UNKNOWN (not settled). Under the surface: green murk, sunken statues, coins. | Rings are pulled by hand; how far: not settled. Far door opens (not pictured). Ripples spread from the walker. About 35 to 40 small fish turn together and scatter from the hand. Silt drifts, bubbles rise. In the escape the water is chest-deep and climbing. | Wade in. Pull the stone heads' rings in the order the murals showed. One ring is under the surface: put your head under to find it, among small fish, sunken statues and glints of gold. The far door opens. Settled (SP15): four rings. The sunken heads, the fish and the ring head under the surface are in the deep pool. Every ring, the far door and the side doorway are reached from the ledge. |

`kit/02-SUBJECT.md`, The route, line 68:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 7a | Side room (optional) | 11 | ESTIMATED 2.5 m long, 2.8 m wide (range 2.5 to 3), 2.2 m high (roof out of frame; height is over 2.0). One opening ESTIMATED 0.8 to 1.0 m between two stone jambs. Settled (SP4), from `world/layout.json`: a passage 3.2 m long and 1.0 m wide, then a cell 2.5 m by 2.8 m, 2.2 m high. | A small square cell with one opening (outline: dry; inventory: a beam of light comes in from above, so the roof has an opening). Skeleton in khaki against the back wall, bedroll, bush hat, rusted lantern, journal on a raised slab, cans, cobwebs. Settled (SP10): the beam of daylight stays, as the picture shows it. | Journal is picked up and read; pages turn. Loose things are picked up: the cans, mug, hat and rusted lantern are the loose things pictured; no tools show. | Read the journal. Its last page warns against taking the idol. |

`kit/02-SUBJECT.md`, The route, line 72:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 2, "What moves or changes" (SP6); area 3, "What moves or changes" (SP7); area 4, "What moves or changes" (SP7, SP3); area 6, "What it is and how it looks" (SP8); area 7a, "What it is and how it looks" (SP10); area 9, "What moves or changes" (SP12, SP13, SP16); area 2a, "Space" (SP5, SP4); area 3, "Space" (SP4); area 4, "Space" (SP4); area 5, "Space" (SP4); area 6, "Space" (SP4); area 7, "Space" (SP15, SP4); area 7, "What the walker does" (SP15); area 7a, "Space" (SP4); area 8, "Space" (SP4); area 9, "Space" (SP4); area 1, "Space" (SP4); area 2, "Space" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "What moves or changes"; area 6, "What moves or changes"; area 9, "What moves or changes"; area 2a, "What moves or changes". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "What moves or changes"; area 2a, "What moves or changes". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, The route, line 83:

> - Area 7: The stair comes down into waist-deep water (1.0 m). The waist-deep floor is a wading ledge on three sides: a landing 1.2 m deep at the foot of the stair, a ledge 1.4 m wide along the walker's right wall, and a ledge 1.4 m wide in front of the back wall, widened at its left end to meet the side doorway. Everything else, out to the left wall, is the deep pool: its floor is 2.0 m under the surface, a stone kerb 0.2 m high marks its edge, and the walker is stopped 0.15 m short of the kerb. The pool is looked into, and the walker's head can go under the water at its edge; it is not walked into. The sunken heads, the fish and the ring head under the surface are in the pool. Four rings: back wall left, back wall right, the far half of the right wall (half in the water), and one under the surface at the edge of the landing. The middle head, which has no ring, rides on the far door. Every ring, the far door and the side doorway are reached from the ledge (SP15).

`kit/02-SUBJECT.md`, The route, line 86:

> - The route: the way in is 138.9 m, of which 36.2 m is waded. The escape on foot is 72.6 m, of which 42.6 m is in water. The side room, if taken, adds 8.2 m. The walker boards at point 14 of the escape's path in `world/layout.json`, "Into the boat (3 s)", 72.6 m from the idol; the points are counted from 0. The layout's `boat_from_index` is 15: the first point reached by boat. The boat leg runs from point 14 to the last point, 36.2 m. The whole walk on foot is 211.5 m. All but that sum are in `walk.measured`; what they mean is told in The world and subject.

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 96:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Machete sheath | all | The walker's hand. | The machete goes in for the moments both hands are wanted, such as turning the stone disc. | Sheath on the hip | thing A |

`kit/02-SUBJECT.md`, Mechanisms, line 107:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Loose things | all | The walker's hand. | Picked up; stones are thrown and ripples spread where they land. | Stones to throw in the water (not pictured); the journal; old tools (not pictured) | 11 |

`kit/02-SUBJECT.md`, Mechanisms, line 108:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Small reactions | all | The walker coming near. | Frogs jump, bats burst out, the snake moves off, fish scatter from the hand. | Frogs; bats; snake; fish | 10 |

`kit/02-SUBJECT.md`, Mechanisms, line 110:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Vines that are cut, "What happens" (SP7); row Stone disc, socket and round door, "Parts" (SP3); row Root curtains over the murals, "What happens" (SP8); row Flash and set-back, "Trigger" (SP2); row Spiked logs on ropes, "What happens" (SP16); row Ring heads and the far door, "What happens" (SP15); row Flash and set-back, "Areas" (SP2). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Flash and set-back, "What happens"; row Collapse, sinking and the wave, "What happens"; row Spiked logs on ropes, "Trigger"; row Spiked logs on ropes, "What happens". Every other cell is the World Inventory's.

## Creatures

`kit/02-SUBJECT.md`, Creatures: no row of the table and no line under it names the unit, its area 7a or one of its pictures.

## Things the walker holds or picks up

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 149:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Journal | Area 7a: lying open on the raised slab in the side room. | Scene 11 | Read. Its last page warns against taking the idol (last page not pictured). What the handwriting says: not settled. Settled (SP9): its drawing of the door is drawn to match the real gate, one round door. |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 151:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Old tools | Outline: loose things along the way. Inventory lists them in area 7a. None are pictured; the loose things pictured there are cans, a mug, a hat and a rusted lantern. | none | Picked up. What they are for: not settled. |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 153:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Stone disc, "What it is for" (SP3); row Journal, "What it is for" (SP9). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Stone disc, "What it is for". Every other cell is the World Inventory's.

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 171:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 7a | Outline: the lantern is the main light inside. Inventory lists first light from above, out of frame: pale warm white, one soft beam onto the back wall and the skull. Settled (SP10): both. Daylight through the roof as the picture shows it, and the lantern as the walker's own light everywhere else. | Warm orange on the left jamb and left wall; it does not reach the back wall (reads as the walker's lantern, not in frame). | The beam means the roof has an opening the outline does not mention. Left dark: the right jamb, the corners, the floor at the left. |

`kit/02-SUBJECT.md`, Light by area, line 175:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 5, "Main light" (SP10); area 6, "Main light" (SP10); area 7, "Main light" (SP10); area 7a, "Main light" (SP10). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "Other lights"; area 5, "Notes"; area 9, "Notes"; area 9, "Other lights". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "Notes"; area 9, "Notes"; area 9, "Other lights". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Light by area, line 188:

> A room is never lit by a light that comes from nothing. Every pool of light in the tables has its thing: the sun, a hole in the roof that lets its light in, or the walker's lantern. No fire stands anywhere in this world but the lantern. How the light is made: `kit/03-METHOD.md`, Light and the carried light. The `light` diagnostic view shows it. In this project the `fires` diagnostic view shows which sun shafts are on: `fires` in `world/layout.json` holds the sun shafts, since no fire stands here (`kit/04-LOOK.md`, 9. Diagnostic views).

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area, line 202:

| Area id | Effects |
|---|---|
| 7a | Cobwebs across the left jamb, behind the skeleton and in the right corner; faint dust in the beam; moss and damp stains on the floor and lower walls. |

## Materials

`kit/02-SUBJECT.md`, Materials, line 214:

> - Metal (4): Green bronze ring; Rusted tin; Lantern: tin and glass; Machete steel

`kit/02-SUBJECT.md`, Materials, line 216:

> - Cloth, rope, leather and paper (4): Hemp rope; Khaki cloth; Sheath leather; Journal paper

`kit/02-SUBJECT.md`, Materials, line 218:

> - Creature and body (4): Spider web; Spider hair and fangs; Bone; Alligator hide

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 237:

| What the walker does | With | What answers |
| --- | --- | --- |
| Reads the journal | A hand | Pages turn. Its last page warns against taking the idol |

`kit/02-SUBJECT.md`, What the walker can do, line 239:

| What the walker does | With | What answers |
| --- | --- | --- |
| Picks up loose things: stones, the journal, old tools | A hand | A stone can be thrown in the water, and ripples spread where it lands |

## The pick-up messages

`kit/02-SUBJECT.md`, The pick-up messages, line 333:

> - Things the walker does not need (the journal, stones, old tools) get no message.

## The units

`kit/02-SUBJECT.md`, The units, line 394:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `sideroom` | The side room | 7a | Phase 4 | The explorer's cell, the skeleton, the journal | `S11` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 399:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `hands` | In your hands | all | Phase 4 | The walker's two hands, the machete, the lantern, the sheath and the belt hook, every grip, the stone disc and the idol in the hand, and the pick-up messages | `T-A`, `T-B` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

`kit/02-SUBJECT.md`, The units, line 406:

> - A place is never a stand-in in anything Brandon is asked to judge (`AGENTS.md`, What matters most).

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 427:

| Area id | Views missing |
|---|---|
| 7 | 18: the flooded room looking back at the way in, the far door shut and open, the fork and the narrow side passage; 19: the ring under the surface in the same room as scene 09, with the same heads and the same depth |

`kit/02-SUBJECT.md`, Views no picture shows, line 429:

| Area id | Views missing |
|---|---|
| 7a | 21: the side room from inside looking out, the journal's last page, and the journal in the hand |

`kit/02-SUBJECT.md`, Views no picture shows, line 434:

| Area id | Views missing |
|---|---|
| all | 28: held things from the walker's eye: machete in the main hand, lantern in the other, lantern on the belt hook, sheath on the hip, both hands on the disc, a hand on a ring |

`kit/02-SUBJECT.md`, Views no picture shows, line 435:

| Area id | Views missing |
|---|---|
| all | 29: small life: frogs, bats, the snake, insects round the lantern, fish scattering from a hand |

`kit/02-SUBJECT.md`, Views no picture shows, line 436:

| Area id | Views missing |
|---|---|
| all | 30: reeds (the outline lists reeds among the things the machete cuts) and stones to pick up and throw |

`kit/02-SUBJECT.md`, Views no picture shows, line 437:

| Area id | Views missing |
|---|---|
| 4, 5, 6, 7, 7a, 8 | 31: the whole temple from above or in plan: how the log run, the hall, the flooded room, the side room and the heart sit behind the temple front |

`kit/02-SUBJECT.md`, Views no picture shows, line 439:

> Before it builds one of these views, the builder makes a working picture for it, in the look of the keys, and logs it (`kit/06-ASSETS.md`, Generated and working pictures). A working picture guides the build. It is never a critic target and never shown to Brandon as approved.

## Points the pictures do not settle

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 453:

> 11. Where the far door and the side passage are in the flooded room, and which of the outline's openings the one pictured doorway is.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 459:

> 17. What the journal's handwriting says.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 461:

> 19. The source of the orange light on the near walls in scenes 06, 07 and 11: it reads as the walker's lantern, which is not in frame.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 474:

> - Point 11: the middle head, which has no ring, rides on the far door (SP15). Where the far door and the side doorway sit is as `world/layout.json` gives it; both are reached from the ledge.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 479:

> - Point 19: the orange light is the walker's lantern (SP10, and the Final Picture Set's note on picture 07). The small orange glow low on the left wall of `S06` and the warm light inside the boat in `S14` are ruled too; both are told under the Light by area table.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 480:

> - Points 21 and 22: from `world/layout.json`, the way in is 138.9 m, the escape on foot is 72.6 m, and the side room adds 8.2 m. A longer route is never a fault, and nothing is shortened to fit the film.

## Pieces

`kit/02-SUBJECT.md`, Pieces, line 492:

> Used once: 39 (Flat boat, Coiled mooring rope in the boat, Landing platform of the dock, Iron hook on the mooring post, Boardwalk - one run broken off at its end, Vine curtain across the boardwalk, Fallen branch across the boardwalk, Loose plank standing on end at the break, Flight of steps rising out of the water, Stone disc, Stepped temple front, Door frame: two jambs and a lintel, Round stone door with its socket, Giant tree on the temple roof, Web mass across the far end of the hall, Painted murals, Giant spider, Doorway with a carved frame in the flooded room, Carved band on the back wall of the flooded room, Far door of the flooded room, Sunken step in the flooded room, Ring head under the surface - with ring eyes, Skeleton in khaki, Bush hat, Bedroll, Rusted hurricane lantern, Journal, Tin mug, Candle stub, Giant tree of the heart, Altar, Idol, Root that grips the idol, Fluted pier, Root-wrapped pier at the near right of the heart, Puddle in front of the altar, Machete, Machete sheath, Lantern)

`kit/02-SUBJECT.md`, Pieces, line 494:

> Reused: 45 (Giant trunks with buttressed bases, Hanging moss strands, Dock and mooring posts - and old posts in the water, Deck planks, Duckweed patches, Pale roots under the surface, Sunken planks, Thick hanging vines, Leafy vines on the door, Bracket fungi, Pale mushrooms, Carved heads on plinths - root-wrapped type and disc-and-fringe type, Fallen heads, Plinths carved with ripple rings, Kerb stones, Paving slabs, Wall blocks, Wall piers, Ripple-ring reliefs on walls, Top blocks of the temple, Sill slabs under the door, Wall heads in the flooded room, Pull rings, Thin hanging roots, Roots on floors and over stone, Holes that let daylight in, Spiked logs, Log ropes, Cobweb clusters, Ferns, Orchid blooms, Fallen pieces carved with ripple rings, Stepping slabs in front of the altar, Fallen leaves, Broken wood on the floor, Food cans, Gold coins and rings, Water weed tufts, Small fish, Snails, Fireflies, Stars, Alligators, Falling blocks, Torrents through the hall walls)

## Framing checks

`kit/02-SUBJECT.md`, Framing checks, line 502:

> - Every unit's test view (`<unit>.test` in `views`) is the camera of its first scene picture as `world/layout.json` gives it: the same place, direction and field of view. For `escape` that is `S13`; `S14` is judged by its compare still. Two test views are not a picture's camera: `alligator.test` and `hands.test`, both told below. The `world` command fails if a view and the layout disagree.

`kit/02-SUBJECT.md`, Framing checks, line 505:

> - A camera whose match is weak or fails is still the view's camera. What its picture is not a target for is listed in `world/layout.json` under `differences`.

`kit/02-SUBJECT.md`, Framing checks, line 508:

> - In a test view the place is in the state its picture shows, after what the walker did there (SP1). The walker's hands, the tools and the messages are not drawn in a still that sits beside a scene picture, since the pictures have none. They are drawn in the clips and in the `hands` unit.

`kit/02-SUBJECT.md`, Framing checks, line 509:

> - The walker's eyes are at `walk.eyeHeightM` above the floor the walker stands on, in every mode. A test view's camera is the layout's camera, wherever it stands. How far each stands above or below the walker's eye is MEASURED from `world/layout.json`. A low view is a test view whose camera stands more than 1 m below the walker's eye. There are three: `roots.test`, `spider.test` and `escape.test`. They share one camera, which stands 0.28 m over the floor (from `world/layout.json`), because that is where the picture's camera sits. A low view's test still is judged by R1 only (`kit/07-QUALITY-BAR.md`, The critics). Each of the three units also has a walker's still, `<unit>.walker` in `views` (`roots.walker`, `spider.walker`, `escape.walker`): the same place in plan, the same heading, the same state and the same tick as `<unit>.test`, raised to `walk.eyeHeightM` over the floor, level, `formats.captureFovDegrees` wide, at the film tier, at `formats.sceneStill`, with no picture beside it (`beside` is "none"). Each has look targets (`lookTargets`), its unit's pictures, the first of them the picture the unit's test view sits beside: `roots.walker`: `S07`, `S08`; `spider.walker`: `S08`, `T-E`; `escape.walker`: `S13`, `S14`. The critics read them for the look of the place and of the thing in it, not for the camera (the manager's call, Dec 2, 2026). Every critic but R1 judges the walker's still, and R3's crops and the texels measure read it in place of the test still. The walker's stills are for the critics and are not added to a review stop. Every other test view is judged by every critic, as any test view is, the raised ones included (`crossing.test` and `causeway.test`). At a review stop every unit is shown as its test still beside its picture; a unit with no picture at its camera is shown with its look targets beside it. No unit is passed on a still alone (the manager's call, Dec 2, 2026).

## Its views

`config/showcase.json`, `views`, the views of the unit:

`views["sideroom.test"]`:

```json
{
  "unit": "sideroom",
  "camera": "world/layout.json, the camera of S11",
  "beside": "S11",
  "state": {
    "preset": "sideroom",
    "tick": 0,
    "note": "The build's own reading (the lead's note n2205 of Dec 4, 2026, 1:08 AM MT, points 1 and 2): the unit as the walker first comes to it, the world made anew from the preset `sideroom` at tick 0, with the config's seed and no inputs. To be checked beside its picture (S11). Added Dec 4, 2026, 1:13 AM MT."
  }
}
```

## Its keys

`config/showcase.json`, `units.sideroom.keys`: `S11`. `units.sideroom.pending`: []. `keysPending`: {}.

`keys.S11`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR1 11 Explorer Camp - 2720x1530.png",
  "now": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 11 Explorer Camp - 2720x1530.png",
  "sha256": "52d5b6ac47b303d3d1da56b55451d0b0b03205700737442082b2970728d3bf76",
  "shows": "The explorer camp: the side room with the skeleton, the bedroll and the journal",
  "units": [
    "sideroom"
  ]
}
```

## Its settled points

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 521:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP1 | Pictures show a place at one moment. Where the outline has the walker do something first (cut, brush, light, pry, pull), the place starts in the state before it, and the picture shows the state after it. | The outline, which has the walker do these things. Both projects. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 524:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP4 | Sizes: `world/layout.json` wins over an ESTIMATED size read off a picture. | No picture holds a thing of measured size (the World Inventory). Both projects. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 529:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP9 | The journal's drawing of the door is drawn to match the real gate: one round door. | The gate as built has one round door, and the journal must agree with it. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 530:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP10 | Inside light: daylight shafts through the roof holes as the pictures show, and the lantern as the walker's own light everywhere else. | The outline has the lantern as the main light inside; the pictures show daylight shafts. Both are kept. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 535:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP15 | The flooded room: the stair comes down into waist-deep water (1.0 m). The waist-deep floor is a wading ledge on three sides: a landing 1.2 m deep at the foot of the stair, a ledge 1.4 m wide along the walker's right wall, and a ledge 1.4 m wide in front of the back wall, widened at its left end to meet the side doorway. Everything else, out to the left wall, is the deep pool: its floor is 2.0 m under the surface, a stone kerb 0.2 m high marks its edge, and the walker is stopped 0.15 m short of the kerb. The pool is looked into, and the walker's head can go under the water at its edge; it is not walked into. The sunken heads, the fish and the ring head under the surface are in the pool. Four rings: back wall left, back wall right, the far half of the right wall (half in the water), and one under the surface at the edge of the landing. The middle head, which has no ring, rides on the far door. Every ring, the far door and the side doorway are reached from the ledge. | The manager's rulings of Dec 1, 2026, 11:18 PM MT and 11:29 PM MT, on the World Layout. `world/layout.json` carries the numbers. They keep the outline's waist-deep water where the walker stands. Picture `S10` is not a target for the right side and the back of the deep floor. |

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

`config/showcase.json`, `settled`, `SP9`:

```json
{
  "id": "SP9",
  "point": "The journal's drawing of the door is drawn to match the real gate: one round door.",
  "from": "the manager's ruling (Dec 1, 2026)"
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

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 555:

> - `S11`: where the camera stands, which was set by hand.

`kit/06-ASSETS.md`, Settled differences, line 87:

> - `S11`: not a target for where the camera stands. The camera was set by hand on the two jambs and one corner.

`world/layout.json`, `differences`:

> 11 (weak pass): look target only for where the camera stands. Set by hand on the two jambs and one corner.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

```json
{
  "id": "7a",
  "name": "Side room (optional)",
  "bounds": {
    "min": [
      -8.3,
      -2.5,
      -39.45
    ],
    "max": [
      -2.65,
      1.7,
      -35.45
    ]
  },
  "note": "Cell 2.5 deep, 2.8 wide, 2.2 high (inventory). Floor y -1.0, 0.2 above the water, so it is dry on the way in (CHOSEN). Reached by a passage 1.0 wide and 3.15 long from the doorway in the left wall of the flooded room. Escape: under water; not entered.",
  "unit": "sideroom",
  "floor_y": -1.0,
  "floor_note": "cell floor; the passage climbs to it",
  "water_level_y": null,
  "water_note": "The cell is dry. The low end of the passage stands in the water of the flooded room (y -1.2)."
}
```

`solids` (27):

```json
{"name": "Side passage step up 1", "kind": "step", "shape": "box", "centre": [-3.05, -2.25, -36.7], "size": [0.3, 0.5, 1.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Six risers of 0.2 up out of the water to the dry cell (CHOSEN; the passage is not pictured)."}
{"name": "Side passage step up 2", "kind": "step", "shape": "box", "centre": [-3.35, -2.15, -36.7], "size": [0.3, 0.7, 1.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Side passage step up 3", "kind": "step", "shape": "box", "centre": [-3.65, -2.05, -36.7], "size": [0.3, 0.9, 1.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Side passage step up 4", "kind": "step", "shape": "box", "centre": [-3.95, -1.95, -36.7], "size": [0.3, 1.1, 1.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Side passage step up 5", "kind": "step", "shape": "box", "centre": [-4.25, -1.85, -36.7], "size": [0.3, 1.3, 1.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Side passage step up 6", "kind": "step", "shape": "box", "centre": [-4.55, -1.75, -36.7], "size": [0.3, 1.5, 1.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Side passage floor, wet end", "kind": "floor", "shape": "box", "centre": [-2.475, -2.35, -36.7], "size": [0.85, 0.3, 1.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Side passage landing", "kind": "floor", "shape": "box", "centre": [-4.95, -1.75, -36.7], "size": [0.5, 1.5, 1.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Side passage wall, north", "kind": "wall", "shape": "box", "centre": [-3.925, -0.85, -35.95], "size": [2.55, 2.7, 0.5], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Side passage wall, south", "kind": "wall", "shape": "box", "centre": [-3.925, -0.85, -37.45], "size": [2.55, 2.7, 0.5], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Side passage roof", "kind": "ceiling", "shape": "box", "centre": [-3.925, 0.7, -36.7], "size": [2.55, 0.4, 2.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Water in the side passage", "kind": "water", "shape": "box", "centre": [-3.075, -1.21, -36.7], "size": [2.05, 0.02, 1.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Cell floor", "kind": "floor", "shape": "box", "centre": [-6.45, -1.15, -37.45], "size": [2.5, 0.3, 2.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "The doorway is at the left end of the cell as the walker comes in: picture 11 has the left wall just outside the left jamb and the back wall running on behind the right jamb."}
{"name": "Cell back wall", "kind": "wall", "shape": "box", "centre": [-8.0, 0.1, -37.45], "size": [0.6, 2.2, 2.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Cell wall, left of the camera", "kind": "wall", "shape": "box", "centre": [-6.45, 0.1, -35.75], "size": [2.5, 2.2, 0.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Cell wall, right of the camera", "kind": "wall", "shape": "box", "centre": [-6.45, 0.1, -39.15], "size": [2.5, 2.2, 0.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Jamb, left of the camera", "kind": "wall", "shape": "box", "centre": [-5.35, 0.1, -36.15], "size": [0.3, 2.2, 0.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Jambs 0.9 apart (CHOSEN from 0.8 to 1.0)."}
{"name": "Jamb, right of the camera", "kind": "wall", "shape": "box", "centre": [-5.35, 0.1, -38.0], "size": [0.3, 2.2, 1.7], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Cell roof, main", "kind": "ceiling", "shape": "box", "centre": [-6.45, 1.4, -37.85], "size": [2.5, 0.4, 2.0], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Cell roof, edge", "kind": "ceiling", "shape": "box", "centre": [-6.05, 1.4, -36.45], "size": [1.7, 0.4, 0.8], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Opening in the cell roof", "kind": "void", "shape": "box", "centre": [-7.3, 1.4, -36.45], "size": [0.8, 0.4, 0.8], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Picture 11 has a beam of light from above onto the skull; the outline calls the cell dry and names no opening. Size CHOSEN 0.8."}
{"name": "Skeleton sitting against the back wall", "kind": "prop", "shape": "box", "centre": [-7.1, -0.57, -36.06], "size": [1.2, 0.85, 0.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "0.85 to the top of the skull; legs stretch 1.2 along the floor. Placed from picture 11 by its solved camera, so it is not a check on that camera."}
{"name": "Bedroll", "kind": "prop", "shape": "box", "centre": [-6.9, -0.96, -36.55], "size": [1.4, 0.08, 0.9], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Raised slab", "kind": "platform", "shape": "box", "centre": [-5.83, -0.92, -37.01], "size": [1.6, 0.15, 0.9], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "1.6 by 0.9, 0.15 high. Placed from picture 11 by its solved camera, so it is not a check on that camera."}
{"name": "Journal on the raised slab", "kind": "prop", "shape": "box", "centre": [-5.91, -0.82, -36.93], "size": [0.45, 0.05, 0.35], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "0.45 across both pages. Picked up and read by the walker. Placed from picture 11 by its solved camera, so it is not a check on that camera."}
{"name": "Rusted lantern on its side", "kind": "prop", "shape": "box", "centre": [-6.06, -0.92, -36.13], "size": [0.3, 0.15, 0.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Placed from picture 11 by its solved camera, so it is not a check on that camera."}
{"name": "Cans, mug and candle stub", "kind": "prop", "shape": "box", "centre": [-5.68, -0.79, -37.41], "size": [0.5, 0.12, 0.4], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Three cans, a tin mug, a candle stub (not lit). Placed from picture 11 by its solved camera, so it is not a check on that camera."}
```

`openings` (2):

```json
{"name": "Doorway from the flooded room", "centre": [-2.05, -0.85, -36.7], "width": 1.2, "height": 2.7, "leads_to": "7", "basis": "ESTIMATED"}
{"name": "Between the jambs into the cell", "centre": [-5.2, 0.0, -36.7], "width": 0.9, "height": 2.0, "leads_to": "7a", "basis": "CHOSEN"}
```

`doors` (2):

```json
{"name": "Doorway from the flooded room", "p": [-2.05, -0.85, -36.7], "width": 1.2, "height": 2.7, "from_unit": "sideroom", "to_unit": "flooded"}
{"name": "Between the jambs into the cell", "p": [-5.2, 0.0, -36.7], "width": 0.9, "height": 2.0, "from_unit": "sideroom", "to_unit": "sideroom"}
```

`path` (4):

```json
{"p": [-2.05, -2.2, -36.7], "stop_s": 0, "note": "Optional. Into the narrow side passage."}
{"p": [-4.7, -1.0, -36.7], "stop_s": 0, "note": "Up six steps out of the water."}
{"p": [-5.9, -1.0, -36.9], "stop_s": 10, "note": "Read the journal. Its last page warns against taking the idol (10 s)."}
{"p": [-2.05, -2.2, -36.7], "stop_s": 0, "note": "Back the same way."}
```

`fires` (1):

```json
{"name": "Opening in the roof of the cell", "p": [-7.3, 1.4, -36.400000000000006], "state": "sun shaft", "note": "One soft beam onto the back wall and the skull."}
```

`cameras` (1):

```json
{"picture": "references/drafts/scene-round-1/Swamp Temple Expedition - SR1 11 Explorer Camp - 2720x1530.png", "scene": "11 The explorer camp", "picture_size": [2720, 1530], "p": [-4.445, 0.25, -36.677], "look_at": [-8.945, -1.92, -36.483], "vfov_deg": 44.54, "fit": "MEASURED over 3 points: mean 0 px (0.0 percent of width), worst 0 px (0.0 percent) at right jamb inner edge (upright line, across only). Passes. Placed from this picture, not a check on it: skull. Placed from this picture, not a check on it: journal. Placed from this picture, not a check on it: rusted lantern. Placed from this picture, not a check on it: can at the right. Camera set by hand, then nudged: 45 degree lens, 1.3 m above the cell floor, tilted down 24 degrees, about a metre in front of the jambs. The only fixed lines are the two jambs and the back left corner, so this fit is loose. The skeleton, journal, rusted lantern and cans were then placed where this camera sees them. A free solve with the first-draft places of those things did not pass (worst 288 px).", "fit_numbers": {"points": 3, "mean_px": 0.0, "worst_px": 0.0, "mean_pct": 0.0, "worst_pct": 0.0, "passes": true}}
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

Read each from its file; nothing of them is copied here. Each heading named holds a line that names the unit as the first clause of the rule in the head has it (its name or those words, its area, or its picture); the lines' numbers are given. The files looked through: `AGENTS.md`, the numbered files of `kit/` and `kit/addenda/`.

- `AGENTS.md`, What you are making (lines 14, 36).
- `kit/00-README.md`, Vocabulary (line 71).
- `kit/01-BRIEF.md`, The film (lines 76, 77); The nine moments (line 110).
- `kit/03-METHOD.md`, The parts register and fallback chain (line 79); Fog and sun shafts (line 192); The performer (line 292).
- `kit/04-LOOK.md`, 3. The light (lines 46, 49, 54).
- `kit/05-ARCHITECTURE.md`, The frame interface (line 170); Tests (line 292).
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures (line 39).
- `kit/07-QUALITY-BAR.md`, Machine checks (line 50); Measures (line 77); Judged views (line 154); Until the sets exist (line 195).
- `kit/08-BUILD-ORDER.md`, Phase 2 · Engine and blockout (line 100); Phase 3 · The look sample (quality team) (line 123); Phase 4 · The remaining units (line 162).
- `kit/09-QA-GAUNTLET.md`, The product (lines 34, 51).
- `kit/10-KICKOFF.md`, The limits you have (lines 133, 134).
- `kit/12-SOUND.md`, 8. In the world (lines 163, 164).
