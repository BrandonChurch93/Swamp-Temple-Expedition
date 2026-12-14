# The sheet of the unit `heart`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). It is written by a script that copies each line from its file by its number; a quoted line is the kit's own, word for word.

Gathered for the unit's owner, the builder of the far scenes (`kit/PROGRESS.md`, line 571), by the builder of the walk on Dec 9, 2026, 2:34 PM MT, from main at `d59e13445`. It changes no ownership and no folder.

A line of `kit/02-SUBJECT.md` is copied where it names the unit by its name ("heart"), by its area 8 or by one of its pictures (`S12`, `S12b`, `T-D`), or names the settled point that names the unit by its name (none does); a row of a table also where its cell of areas says `all` or lists the area, or its cell of pictures lists one of the pictures; the line "Cells changed" under a table one of whose rows is copied; the ruling's line of a point that is copied; the settled points SP1, SP4, SP10; and these lines, which name no unit and hold for this one as for every unit: 47, 54, 188, 220, 402, 406, 439, 502, 505, 508, 509, 517, 538, 548. The entry `layout` of `settled` in the config names the unit by its name and is copied with the settled points; it is no settled point (line 517). The lines the unit's owner named are copied too: `kit/02-SUBJECT.md`, lines 210, 238, 261, 332, 366 and 452 (the owner's mail of Dec 9, 2026, 2:58 PM MT).

## The unit in the config

`config/showcase.json`, `units.heart` (without `build`, the build's own numbers):

```json
{
  "name": "The heart",
  "area": "8",
  "lookSample": false,
  "what": "the chamber open to the sky, the huge tree grown up through the altar, and the jade idol held in its roots",
  "keys": [
    "S12",
    "S12b",
    "T-D"
  ],
  "pending": []
}
```

## 02 · The subject

`kit/02-SUBJECT.md`, 02 · The subject, line 7:

> The approved pictures are the keys (`keys`). `LOOK` is Brandon's own pick. The scene pictures `S01` to `S14` and `S12b` and the thing pictures `T-A` to `T-J` were accepted by the manager under his delegation, and each is a key of the final picture set (`keysPendingWords`). `keysPending` is empty. A picture the manager adds later comes by addendum and stands in `keysPending`, as a pending picture, until Brandon's own words on it are in the config. In this file "the picture" of an area means its scene picture. The settled points, SP1 to SP16, are the manager's rulings, and Brandon's word changes any of them. The points that rest on a picture rest on a key of the final picture set (`keysPendingWords`): SP3, SP6, SP7, SP8, SP10, SP12 and SP14.

## The world and subject

`kit/02-SUBJECT.md`, The world and subject, line 15:

> Inside: a corridor where spiked logs swing across on ropes; a long hall hung with roots, with murals behind them and one giant spider in the webs at its far end; a flooded room where stone heads hold rings to pull, one of them under the surface among fish and sunken statues; a small side room with the last explorer's bones and journal; and at the heart a chamber open to the sky, where a giant tree has grown through the altar and holds a jade idol in its roots. Taking the idol floods the temple. The walker runs back out through the same rooms as they fill and fall, gets through the round door as it rolls shut, reaches the boat, and looks back as the temple sinks.

`kit/02-SUBJECT.md`, The world and subject, line 41:

> - Consistency: one place, one evening, one way in and the same way out. A room is the same room on the way out as on the way in, with what the walker did to it still done: cut vines stay cut, a dropped log stays down, the round door stays open until the flood rolls it shut. There is one big alligator on the way in, one giant spider and one idol. The tools are the same things from the first minute to the last, and they look the same in every area. Time only goes forward: last light at the landing, the last sunlight in the heart, dusk and the first stars at the end.

`kit/02-SUBJECT.md`, The world and subject, line 43:

> - Backdrop and environment: Outside is open to the sky and closed by fog: giant buttressed trunks all round, their crowns out of sight, far trunks as flat grey shapes, no far shore and no horizon line. Inside is closed stone with holes in the roof that let daylight in. The heart is open to the sky. The walker cannot leave the route: the floor the walker may stand on is drawn in the `path` diagnostic view.

## The route

`kit/02-SUBJECT.md`, The route, line 47:

> Sizes in the tables are the World Inventory's ESTIMATED ones. `world/layout.json` is ruled and final, and it wins over any size in this file (SP4). Where a number is copied from it, the text says "from `world/layout.json`". It is copied so that this file can be read; the layout stays the source.

`kit/02-SUBJECT.md`, The route, line 51:

> - The areas are in the order the walker meets them. The way in is areas 1, 2, 2a, 3, 4, 5, 6, 7 and 8, with 7a as an optional side room off 7. Area 9, the escape, runs back out through the rooms of the way in. Each area is one unit, with the id given in The units, below.

`kit/02-SUBJECT.md`, The route, line 52:

> - A picture number such as 01 or 12b is the scene picture with an S in front (`S01`, `S12b`). "Thing A" is the thing picture `T-A`, and "scene 10" is `S10`.

`kit/02-SUBJECT.md`, The route, line 54:

> - A picture shows a place at one moment. Where the walker does something first (cuts, brushes, lights, pries, pulls), the place starts in the state before it, and the picture shows the state after it (SP1).

`kit/02-SUBJECT.md`, The route, line 69:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 8 | The heart | 12, 12b | ESTIMATED on two bases that disagree; both written down. (a) Idol 0.3 m tall (STATED): chamber 9 to 10 m across, wall 2.8 to 3.5 m high. (b) Altar 0.7 m high: chamber about 14 m, wall 4.3 to 5.4 m. Open to the sky. Settled (SP4), from `world/layout.json`: a passage of 2.1 m, then a round chamber 10 m across. | Outline: a round chamber open to the sky; inventory: whether the wall is curved or made of straight runs cannot be told. A giant tree grown through the altar holds a green stone idol in its roots. Ferns, orchids, a puddle. Way in: not settled. | Roots round the idol are cut away; the idol is lifted out. Then the tree groans, roots tear at the walls, water bursts in from every side and starts to rise (not pictured). About 15 specks drift in the light shafts. | Cut the roots away from the idol and take it. |

`kit/02-SUBJECT.md`, The route, line 72:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 2, "What moves or changes" (SP6); area 3, "What moves or changes" (SP7); area 4, "What moves or changes" (SP7, SP3); area 6, "What it is and how it looks" (SP8); area 7a, "What it is and how it looks" (SP10); area 9, "What moves or changes" (SP12, SP13, SP16); area 2a, "Space" (SP5, SP4); area 3, "Space" (SP4); area 4, "Space" (SP4); area 5, "Space" (SP4); area 6, "Space" (SP4); area 7, "Space" (SP15, SP4); area 7, "What the walker does" (SP15); area 7a, "Space" (SP4); area 8, "Space" (SP4); area 9, "Space" (SP4); area 1, "Space" (SP4); area 2, "Space" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "What moves or changes"; area 6, "What moves or changes"; area 9, "What moves or changes"; area 2a, "What moves or changes". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "What moves or changes"; area 2a, "What moves or changes". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, The route, line 80:

> - Areas 4 to 8: the temple inside is one straight line. The tree on the temple roof and the tree of the heart are one tree, with two trunks.

`kit/02-SUBJECT.md`, The route, line 84:

> - Area 8: the heart is round, 10 m across.

`kit/02-SUBJECT.md`, The route, line 85:

> - Area 9: each room of the escape is one obstacle, with its own set-back point (How danger works). Inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; from the round door out it is dusk. The round door is at the gate and follows the walker, not a clock. Two alligators scatter from the wave: the big one and one more. The logs are not a trap. A log still hanging has stopped swinging and hangs dead, or lies fallen where the walker cut it down. Inside, the water rises room by room as the walker runs: the flooded room chest-deep, the hall of roots knee-deep and rising, the log run knee-deep and rising. Outside, the swamp's level holds and the temple goes down while the causeway holds (SP16). By the last look back only the crown of the tree is above the water (SP12). The water running in toward the temple carries the boat to the foot of the causeway flight, where it waits (SP13).

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 96:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Machete sheath | all | The walker's hand. | The machete goes in for the moments both hands are wanted, such as turning the stone disc. | Sheath on the hip | thing A |

`kit/02-SUBJECT.md`, Mechanisms, line 104:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Idol and the flood | 8, 9 | Taking the idol. | Roots are cut and the idol is lifted out. The tree groans, roots tear at the walls, water bursts in from every side and starts to rise. | Idol; the root that grips it; the tree; the chamber walls; water | 12, 12b |

`kit/02-SUBJECT.md`, Mechanisms, line 106:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Flash and set-back | 5, 6, 9. Settled (SP2): and 2a, for the fall off the broken end. | A log, the spider or the rising water gets the walker. Settled (SP2): a fall counts too. | The picture flashes and the walker is set back to the start of that one obstacle. No health bar and no game over. Ruled (the manager's call, Dec 2, 2026): in the escape each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`. | The logs; the spider; the rising water | none |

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

`kit/02-SUBJECT.md`, Creatures, line 125:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Insects | not settled (not given) | Specks. | Areas 6 and 8, in the light shafts (scenes 07, 12); round the lantern (outline) | Dark specks in the light shafts in the pictures. | Drawn to the lantern when it is held up (outline). Drift in the light shafts. |

`kit/02-SUBJECT.md`, Creatures, line 130:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Big alligator, "How it moves" (SP6); row Giant spider, "Size" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Giant spider, "How it moves"; row Big alligator, "How many"; row Fireflies, "How it looks"; row Bats, "How it moves"; row Things that brush past under the water, "How it moves". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): row Bats, "How many"; row Bats, "Size"; row Bats, "Where"; row Bats, "How it looks"; row Things that brush past under the water, "How many"; row Things that brush past under the water, "Size"; row Things that brush past under the water, "How it looks". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

## Things the walker holds or picks up

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 148:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Idol | Area 8: held in the roots of the tree above the altar. | Thing D; scenes 12, 12b | Taken after the roots are cut; taking it starts the flood. Carried to the end ("the idol in your hand"). Its form is kept as `S12b` shows it (`world.openArt`). |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 153:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Stone disc, "What it is for" (SP3); row Journal, "What it is for" (SP9). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Stone disc, "What it is for". Every other cell is the World Inventory's.

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 172:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 8 | Last sunlight from the upper right: gold, broad shafts fanning down and to the left across the right half of the chamber. | Sky and leaf glow from above the left wall, soft green-grey, the fill light. Warm bounce off the paving and the puddle, lifting the altar front. | The walker does not change it. Left dark: the near piers and near left corner, the left side of the trunk (soft shade), under the roots. |

`kit/02-SUBJECT.md`, Light by area, line 173:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 9 | Inside: daylight through the roof hole, pale gold-white, one shaft thick with spray. Outside: dusk sky, deep blue above, a red and pink band low behind the temple. | Outside: about 25 stars; yellow-green fireflies; 2 pairs of orange alligator eyes; warm orange-pink light on the inside of the boat. Ruled (the manager's call, Dec 2, 2026): the round door is at the gate. The glare at the edge of the closing door is seen from the log run, not in the hall. | Ruled (the manager's call, Dec 2, 2026, 12:27 AM MT): the boat light is the walker's lantern, in the boat with the walker and out of frame. Ruled (the manager's call, Dec 2, 2026): inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; its group is `openings`. From the round door out it is dusk. |

`kit/02-SUBJECT.md`, Light by area, line 175:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 5, "Main light" (SP10); area 6, "Main light" (SP10); area 7, "Main light" (SP10); area 7a, "Main light" (SP10). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "Other lights"; area 5, "Notes"; area 9, "Notes"; area 9, "Other lights". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "Notes"; area 9, "Notes"; area 9, "Other lights". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, Light by area, line 186:

> The light of the escape is ruled (the manager's call, Dec 2, 2026). Inside, in areas 8 to 5, it is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; its group is `openings`. From the round door out it is dusk (`dusk`). The round door is at the gate, so the glare at the edge of the closing door is seen from the log run and not in the hall.

`kit/02-SUBJECT.md`, Light by area, line 188:

> A room is never lit by a light that comes from nothing. Every pool of light in the tables has its thing: the sun, a hole in the roof that lets its light in, or the walker's lantern. No fire stands anywhere in this world but the lantern. How the light is made: `kit/03-METHOD.md`, Light and the carried light. The `light` diagnostic view shows it. In this project the `fires` diagnostic view shows which sun shafts are on: `fires` in `world/layout.json` holds the sun shafts, since no fire stands here (`kit/04-LOOK.md`, 9. Diagnostic views).

## Air and surface effects by area

`kit/02-SUBJECT.md`, Air and surface effects by area, line 203:

| Area id | Effects |
|---|---|
| 8 | Haze in the light shafts across the right half; drifting specks (dust or small insects); fallen leaves and the puddle's reflection in front of the altar; moss on the trunk's left side, the wall tops and the fallen slab. |

## Materials

`kit/02-SUBJECT.md`, Materials, line 210:

> - Stone (10): Wet wall block stone; Ripple-ring carved stone; Causeway paving; Mossy kerb stone; Causeway head stone, pitted with lichen; Wall-head stone, wet with green streaks; Round door stone; Stone disc; Sunken mossy stone; Idol stone, mottled green

`kit/02-SUBJECT.md`, Materials, line 211:

> - Wood, bark and roots (8): Swamp trunk bark; Dock and boardwalk wood; Boat wood; Spiked log: bark, cut end and spikes; Pale root bark of the temple tree; Hanging root curtain; Bark of the heart tree; Cracked grey root bark

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 238:

| What the walker does | With | What answers |
| --- | --- | --- |
| Cuts the roots away from the idol and takes it | The machete, then a hand | The flood starts |

## How danger works

`kit/02-SUBJECT.md`, How danger works, line 261:

> - Most danger is the place answering what the walker did (the outline). Taking the idol starts the flood.

`kit/02-SUBJECT.md`, How danger works, line 269:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The escape, in the heart (area 9) | The rising water | The altar, idol in hand: [-0.1, -1.0, -45.9]. The water starts again from the burst |

`kit/02-SUBJECT.md`, How danger works, line 274:

> The seven set-back points are from `world/layout.json`. The point of the hall of roots in the escape, [0, 0, -28.6], is the layout's own, the top of the flooded room stair. It stands in the doorway, 0.6 m before the hall's own box in `world/layout.json` (the hall is z -28.0 to -13.0; the flooded room's door from the hall is at z -28.6), as the logs' point stands on the gate's sill, 0.4 m outside the log run's box. The room a walker is in for the escape is the one the state keeps, the room furthest toward the way out that he has come into, not the one a point happens to lie in (the manager's call, Dec 2, 2026). A room counts as come into when the walker passes its point going out: where a point and a doorway are not on one line, as at the hall of roots, the point rules. The short form of the escape's cause, where one line names it: the rising water in the escape (each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`).

`kit/02-SUBJECT.md`, How danger works, line 303:

> - In the escape each room is one obstacle, with the point the table gives: the heart, the flooded room, the hall of roots and the log run. After a set-back the room's water starts again from its level (the manager's ruling, Dec 2, 2026; the same rule is in `danger.note`).

`kit/02-SUBJECT.md`, How danger works, line 306:

> - His set-back point is that of the room furthest toward the way out that he has come into. A room counts as come into when he passes its point going out (the line through the point, across the way): it is set as he passes that room's point going out, and it never moves back. At the start of the escape the room is the first one, the heart. Where he stands when he is caught does not change it: a walker who turns back through a doorway and is caught behind it is set back to the point of the room he turned back from. So in the escape the obstacle of the general rule is the room of his set-back point, wherever the water catches him (the manager's call, Dec 2, 2026).

## The pick-up messages

`kit/02-SUBJECT.md`, The pick-up messages, line 332:

> - A thing the walker needs later is treated the same way once it is taken (`messages.neededLater`): "Pick up the stone disc." "Pick up the idol." Neither has a start message. While the walker cuts within reach of a stone disc he has set down, its dropped words wait: the count of `messages.dropSeconds` starts when the cutting ends.

## The app

`kit/02-SUBJECT.md`, Moving and hands, line 366:

> - The hands (`hands`): the machete in the main hand, the lantern in the other. The lantern rides on the belt hook and the machete in the sheath on the hip. The stone disc and the idol have no place to ride: the disc is carried in two hands, the idol in a hand. Which hand holds which is in `hands`.

## The units

`kit/02-SUBJECT.md`, The units, line 395:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `heart` | The heart | 8 | Phase 4 | The chamber open to the sky, the tree through the altar, the idol in its roots | `S12`, `S12b`, `T-D` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 399:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `hands` | In your hands | all | Phase 4 | The walker's two hands, the machete, the lantern, the sheath and the belt hook, every grip, the stone disc and the idol in the hand, and the pick-up messages | `T-A`, `T-B` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

`kit/02-SUBJECT.md`, The units, line 406:

> - A place is never a stand-in in anything Brandon is asked to judge (`AGENTS.md`, What matters most).

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 430:

| Area id | Views missing |
|---|---|
| 7, 8 | 22: the way from the flooded room's far door into the heart, the heart's way in seen from inside, the chamber behind the camera, and behind the tree |

`kit/02-SUBJECT.md`, Views no picture shows, line 431:

| Area id | Views missing |
|---|---|
| 8, 9 | 23: the idol free of the roots from the front, the back and below, and in the walker's hand at arm's length; 24: the roots after the idol is taken, and the heart as the flood starts |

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

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 443:

> 1. True sizes: every size is read off a picture against an assumed reference (a plank, a log, a wall course, a skull); no picture holds an object of measured size; where two references disagree (the flooded room, the heart) both figures are given.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 452:

> 10. The idol's size on the tree (0.3 m STATED; 0.45 m if the altar is 0.7 m high) and its final form, which was open with Brandon.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 455:

> 13. Whether the tree on the temple roof (scene 05) and the tree of the heart (scene 12) are one tree.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 456:

> 14. Whether the heart's wall is curved or made of straight runs, and where its way in is.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 468:

> - Points 1, 2, 8 and 9: `world/layout.json` gives the sizes and wins over an ESTIMATED one (SP4). From it: the causeway is 16 m with a flight of six risers, the crossing is 18.3 m of open water, and the flooded room is as SP15 has it: a wading ledge on three sides in waist-deep water (1.0 m), and a deep pool out to the left wall, 2.0 m deep.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 473:

> - Point 10: the idol's form is kept as `S12b` shows it. `S12b` is a key of the final picture set (`keysPendingWords`), and the art item is closed (`world.openArt`). A note of Brandon's at a review stop can still change it.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 476:

> - Point 13: they are one tree, with two trunks.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 477:

> - Point 14: the heart is round, 10 m across.

## Pieces

`kit/02-SUBJECT.md`, Pieces, line 492:

> Used once: 39 (Flat boat, Coiled mooring rope in the boat, Landing platform of the dock, Iron hook on the mooring post, Boardwalk - one run broken off at its end, Vine curtain across the boardwalk, Fallen branch across the boardwalk, Loose plank standing on end at the break, Flight of steps rising out of the water, Stone disc, Stepped temple front, Door frame: two jambs and a lintel, Round stone door with its socket, Giant tree on the temple roof, Web mass across the far end of the hall, Painted murals, Giant spider, Doorway with a carved frame in the flooded room, Carved band on the back wall of the flooded room, Far door of the flooded room, Sunken step in the flooded room, Ring head under the surface - with ring eyes, Skeleton in khaki, Bush hat, Bedroll, Rusted hurricane lantern, Journal, Tin mug, Candle stub, Giant tree of the heart, Altar, Idol, Root that grips the idol, Fluted pier, Root-wrapped pier at the near right of the heart, Puddle in front of the altar, Machete, Machete sheath, Lantern)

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

`views["heart.test"]`:

```json
{
  "unit": "heart",
  "camera": "world/layout.json, the camera of S12",
  "beside": "S12",
  "state": {
    "preset": "heart",
    "tick": 0,
    "note": "The build's own reading (the lead's note n2205 of Dec 4, 2026, 1:08 AM MT, points 1 and 2): the unit as the walker first comes to it, the world made anew from the preset `heart` at tick 0, with the config's seed and no inputs. To be checked beside its picture (S12). Added Dec 4, 2026, 1:13 AM MT."
  }
}
```

## Its keys

`config/showcase.json`, `units.heart.keys`: `S12`, `S12b`, `T-D`. `units.heart.pending`: []. `keysPending`: {}.

`keys.S12`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR3 12 Heart Fix - 2720x1530.png",
  "now": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 12 Heart Fix - 2720x1530.png",
  "sha256": "2d7c96110ca383a184df3d097fe359922a9d86cadf18852f00ab9727dc2d26eb",
  "shows": "The heart: the chamber open to the sky and the giant tree holding the idol in its roots",
  "units": [
    "heart"
  ],
  "note": "Changed in round 3 (the fix of 8:13 PM MT)."
}
```

`keys.S12b`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR3 12b Idol Close - 2720x1530.png",
  "now": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 12b Idol Close - 2720x1530.png",
  "sha256": "7fc57bc3c807c33ee84b4819c50b82c5a8b8a227860085bcae1b700e6b877068",
  "shows": "The idol, close: the idol held in the roots of the tree, close",
  "units": [
    "heart"
  ],
  "note": "Changed in round 3. The idol's form was the one item the manager flagged for Brandon; it is kept as this picture shows it (world.openArt)."
}
```

`keys.T-D`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR3 12 Idol Anchor - 2720x1530.png",
  "now": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 12 Idol Anchor - 2720x1530.png",
  "sha256": "b2026c447c8a68503482be289959a5409d4bd6a440a34ef568d72875aaaafb35",
  "shows": "The idol: the jade idol",
  "units": [
    "heart"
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

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 530:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP10 | Inside light: daylight shafts through the roof holes as the pictures show, and the lantern as the walker's own light everywhere else. | The outline has the lantern as the main light inside; the pictures show daylight shafts. Both are kept. |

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

`config/showcase.json`, `settled`, `SP10`:

```json
{
  "id": "SP10",
  "point": "Inside light: shafts of light through the roof holes as the pictures show, and the lantern as the walker's own light everywhere else.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (Look to aim for); rests on the scene pictures, keys of the final picture set (keysPendingWords)"
}
```

`config/showcase.json`, `settled`, `layout`:

```json
{
  "id": "layout",
  "point": "Ruled with the World Layout and carried by world/layout.json: the heart is round, 10 m across; the temple inside is one straight line; one tree with two trunks; the route's lengths. Nothing is shortened to fit the film. The layout is final, sha256 71f63e71ed6b12c4bc79768fe16a016279ee04e4f9734fb160b89914df2a92d3 (the torrents' heights, addendum 021, Dec 13, 2026: in the note of area 6 and in the escape's words for it the build's MEASURED heights, the picture's as UNKNOWN and an ESTIMATE with its doubt stand apart, no size or place changed; before it the stone disc's size, addendum 016, Dec 6, 2026, 4:21 AM MT: the disc in the shallows by the steps 0.40 m across and 0.10 m thick, its middle 0.01 m lower, nothing else changed; before it the ninth pass, addendum 014, Dec 3, 2026, 8:27 PM MT: in the hall of roots the fire of the gap high in the right wall set at the void of the same name, its bright patch about 0.9 m long near (0.35, 0, -16.95), the slot over it no opening, the box of the roots over the floor a start by its note, no box, path point, line or camera changed; before it the eighth pass, addendum 012, Dec 3, 2026, 6:31 PM MT: the fallen branch laid where S02 has it, 1.13 m long on the deck at the broken end, no path point, line or camera changed; before it the seventh pass, addendum 009, Dec 3, 2026, 2:38 PM MT: the wave re-laid from z 0.0 on the picture's order, webs 5.0 m wide, three flooded-room path points clear of walls and carved heads, landing arrival out to z 90 with boat and wake lines, no one-decimal walk figure changed; before it the sixth pass, addendum 008, Dec 3, 2026, 5:40 AM MT: lines and solids outside the temple re-laid clear of one another, the way in 138.8 m where it read 138.9 m, no time of the walk changed; before it the fifth pass, 1:20 AM MT, Dec 2, 2026, patched to 1:33 AM MT: the spider fight at the near end of the hall, the three logs passed in one go with their set-back point on the sill, the escape as four obstacles, two alligators in the escape, and the way in 138.9 m), with nine differences.",
  "from": "the manager's ruling (Dec 1, 2026); the rulings on the World Layout; the fifth pass is the manager's ruling (Dec 2, 2026); the sixth pass is the manager's (addendum 008, Dec 3, 2026); the seventh pass is the manager's (addendum 009, Dec 3, 2026); the eighth pass is the manager's (addendum 012, Dec 3, 2026); the ninth pass is the manager's (addendum 014, Dec 3, 2026); the stone disc's size is the lead's (addendum 016, Dec 6, 2026); the torrents' heights kept apart are the lead's (addendum 021, Dec 13, 2026)"
}
```

## Settled differences and rejected directions

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 517:

> Settled differences: SP1 to SP16 and the layout entry, in `settled` in the config, each with where it comes from. The entry whose id is `layout` is not a settled point: it records the layout's rulings and its sha256. On these the kit beats the picture. They are the manager's rulings, each following Brandon's words or the outline, and Brandon's word changes any of them. The points that rest on a picture rest on a key of the final picture set (`keysPendingWords`): SP3, SP6, SP7, SP8, SP10, SP12 and SP14. See `kit/06-ASSETS.md`, Settled differences.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 538:

> The World Layout is ruled and final. Its rulings are layout calls. None changes the story, a room's purpose or a creature. Beside the settled points, `world/layout.json` carries these, its fifth pass included (the manager's call, Dec 2, 2026):

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 540:

> - The heart is round, 10 m across.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 548:

> Differences the layout leaves against the pictures. On each, the picture is a target for the look and not for the thing named. `world/layout.json` lists all nine under `differences`, and it wins over this list:

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 556:

> - `S12b`: everything but the idol. Its camera was set by hand on the idol alone.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 560:

> The one art item that was open for Brandon, the form of the idol in `S12b`, is closed. `S12b` is a key of the final picture set (`keysPendingWords`), so the form is kept as the picture shows it (`world.openArt`).

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 571:

> - Made things that read as toys: the smooth squat figures under the water and the first idol (Scene Round 1 pictures 10 and 12, changed in Scene Round 2).

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 572:

> - An idol that is a flat slab, that is smooth and glossy all over, or that has a baby's or a goblin's face (Scene Rounds 2 and 3). It is a figure carved in the round. Its form is kept as `S12b` shows it (`world.openArt`).

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 573:

> - A root gripping the idol that is smooth and scaled, so that it can pass for a snake (the Scene Round 3 fix of picture 12).

`kit/06-ASSETS.md`, Settled differences, line 88:

> - `S12b`: not a target for anything but the idol. The camera was set by hand on the idol alone.

`world/layout.json`, `differences`:

> 12b (weak pass): look target only for everything but the idol. Set by hand on the idol alone.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

```json
{
  "id": "8",
  "name": "The heart",
  "bounds": {
    "min": [
      -5.6,
      -2.5,
      -52.2
    ],
    "max": [
      5.6,
      22,
      -39.5
    ]
  },
  "note": "Round chamber 10 across (basis: the idol at 0.3 m, STATED), open to the sky, wall 3.2 high. Floor y -1.0, 0.2 above the water level (CHOSEN). The tree stands 1.1 m behind the centre so the wall sweeps round behind it as in picture 12. Escape: starts here; water bursts in from every side and rises.",
  "unit": "heart",
  "floor_y": -1.0,
  "floor_note": "chamber floor",
  "water_level_y": null,
  "water_note": "The chamber is dry. The foot of the steps up from the flooded room stands in its water (y -1.2)."
}
```

`solids` (39):

```json
{"name": "Step up to the heart 1", "kind": "step", "shape": "box", "centre": [0.0, -2.25, -39.65], "size": [1.4, 0.5, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Six risers of 0.2 up out of the water (CHOSEN; not pictured)."}
{"name": "Step up to the heart 2", "kind": "step", "shape": "box", "centre": [0.0, -2.15, -39.95], "size": [1.4, 0.7, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step up to the heart 3", "kind": "step", "shape": "box", "centre": [0.0, -2.05, -40.25], "size": [1.4, 0.9, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step up to the heart 4", "kind": "step", "shape": "box", "centre": [0.0, -1.95, -40.55], "size": [1.4, 1.1, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step up to the heart 5", "kind": "step", "shape": "box", "centre": [0.0, -1.85, -40.85], "size": [1.4, 1.3, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step up to the heart 6", "kind": "step", "shape": "box", "centre": [0.0, -1.75, -41.15], "size": [1.4, 1.5, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Passage wall, left", "kind": "wall", "shape": "box", "centre": [-1.0, -0.65, -40.55], "size": [0.6, 3.1, 2.1], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Passage wall, right", "kind": "wall", "shape": "box", "centre": [1.0, -0.65, -40.55], "size": [0.6, 3.1, 2.1], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Passage roof", "kind": "ceiling", "shape": "box", "centre": [0.0, 1.1, -40.4], "size": [2.6, 0.4, 1.8], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Passage landing", "kind": "floor", "shape": "box", "centre": [0.0, -1.75, -41.45], "size": [1.4, 1.5, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Water at the foot of the steps", "kind": "water", "shape": "box", "centre": [0.0, -1.21, -40.25], "size": [1.4, 0.02, 1.5], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber paving", "kind": "floor", "shape": "cylinder", "centre": [0.0, -1.15, -46.6], "size": [11.2, 0.3, 11.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Slabs 0.5 to 1.0.", "axis": "y"}
{"name": "Chamber wall, run 1", "kind": "wall", "shape": "box", "centre": [2.028, 0.6, -41.703], "size": [2.228, 3.2, 0.6], "turn_y_deg": 22.5, "moves": false, "basis": "CHOSEN", "note": "Round chamber drawn as 15 straight runs plus the way in. 3.2 high (CHOSEN from 2.8 to 3.5), tops broken. Large ripple-ring reliefs 1.4 to 2 across on the runs behind the tree."}
{"name": "Chamber wall, run 2", "kind": "wall", "shape": "box", "centre": [3.748, 0.6, -42.852], "size": [2.228, 3.2, 0.6], "turn_y_deg": 45.0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 3", "kind": "wall", "shape": "box", "centre": [4.897, 0.6, -44.572], "size": [2.228, 3.2, 0.6], "turn_y_deg": 67.5, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 4", "kind": "wall", "shape": "box", "centre": [5.3, 0.6, -46.6], "size": [2.228, 3.2, 0.6], "turn_y_deg": 90.0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 5", "kind": "wall", "shape": "box", "centre": [4.897, 0.6, -48.628], "size": [2.228, 3.2, 0.6], "turn_y_deg": 112.5, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 6", "kind": "wall", "shape": "box", "centre": [3.748, 0.6, -50.348], "size": [2.228, 3.2, 0.6], "turn_y_deg": 135.0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 7", "kind": "wall", "shape": "box", "centre": [2.028, 0.6, -51.497], "size": [2.228, 3.2, 0.6], "turn_y_deg": 157.5, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 8", "kind": "wall", "shape": "box", "centre": [0.0, 0.6, -51.9], "size": [2.228, 3.2, 0.6], "turn_y_deg": 180.0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 9", "kind": "wall", "shape": "box", "centre": [-2.028, 0.6, -51.497], "size": [2.228, 3.2, 0.6], "turn_y_deg": 202.5, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 10", "kind": "wall", "shape": "box", "centre": [-3.748, 0.6, -50.348], "size": [2.228, 3.2, 0.6], "turn_y_deg": 225.0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 11", "kind": "wall", "shape": "box", "centre": [-4.897, 0.6, -48.628], "size": [2.228, 3.2, 0.6], "turn_y_deg": 247.5, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 12", "kind": "wall", "shape": "box", "centre": [-5.3, 0.6, -46.6], "size": [2.228, 3.2, 0.6], "turn_y_deg": 270.0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 13", "kind": "wall", "shape": "box", "centre": [-4.897, 0.6, -44.572], "size": [2.228, 3.2, 0.6], "turn_y_deg": 292.5, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 14", "kind": "wall", "shape": "box", "centre": [-3.748, 0.6, -42.852], "size": [2.228, 3.2, 0.6], "turn_y_deg": 315.0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Chamber wall, run 15", "kind": "wall", "shape": "box", "centre": [-2.028, 0.6, -41.703], "size": [2.228, 3.2, 0.6], "turn_y_deg": 337.5, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Fluted pier, near left", "kind": "pillar", "shape": "box", "centre": [-3.26, 0.4, -47.56], "size": [0.9, 2.8, 0.9], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "0.9 wide, 2.8 high (over 2.5). Free-standing inside the chamber: picture 12 has it well inside the frame. Placed from picture 12 by its solved camera, so it is not a check on that camera."}
{"name": "Pier with roots, near right", "kind": "pillar", "shape": "box", "centre": [3.46, 0.6, -47.51], "size": [0.8, 3.2, 0.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "0.8 wide, over 3 high. Placed from picture 12 by its solved camera, so it is not a check on that camera."}
{"name": "Giant tree of the heart, root flare", "kind": "tree", "shape": "cylinder", "centre": [-0.1, -0.55, -47.7], "size": [2.8, 0.9, 2.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Flare 2.8 across at the paving (ESTIMATED; drawn so the altar front stands clear of it).", "axis": "y"}
{"name": "Giant tree of the heart, trunk", "kind": "tree", "shape": "cylinder", "centre": [-0.1, 10.95, -47.7], "size": [1.5, 22.1, 1.5], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "1.5 thick at the idol, 1.2 above it. Crown out of frame: 22 m is CHOSEN so the crown shows above the temple front from the causeway.", "axis": "y"}
{"name": "Altar under the tree", "kind": "plinth", "shape": "box", "centre": [-0.1, -0.765, -46.6], "size": [1.65, 0.47, 0.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "1.65 wide, 0.47 high (basis: idol 0.3 m)."}
{"name": "Idol", "kind": "prop", "shape": "box", "centre": [-0.1, 0.25, -46.9], "size": [0.3, 0.3, 0.3], "turn_y_deg": 0, "moves": true, "basis": "STATED", "note": "0.3 tall (STATED). Held 1.1 above the paving in the roots at the front of the trunk. Its form is open with Brandon. Travel: lifted out and carried all the way back to the boat."}
{"name": "Roots round the idol", "kind": "root", "shape": "box", "centre": [-0.1, 0.2, -46.675], "size": [0.8, 0.6, 0.15], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "One gripping root 0.06 thick and thin hair roots (picture 12); a thick cracked root across the knees in picture 12b. Cut away by the walker."}
{"name": "Thick root across the altar front", "kind": "root", "shape": "box", "centre": [-0.1, -0.75, -46.1], "size": [1.8, 0.5, 0.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Stepping slabs in front of the altar", "kind": "floor", "shape": "box", "centre": [0.1, -0.97, -45.0], "size": [2.6, 0.06, 1.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "About 6 slabs."}
{"name": "Puddle in front of the altar", "kind": "water", "shape": "box", "centre": [0.05, -1.0, -43.9], "size": [2.3, 0.02, 0.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "2 to 2.5 long, 0.5 wide."}
{"name": "Fallen slab carved with ripple rings, near left", "kind": "rock", "shape": "box", "centre": [-2.6, -0.5, -43.6], "size": [1.4, 1.0, 0.3], "turn_y_deg": 35, "moves": false, "basis": "ESTIMATED", "note": "Leaning."}
{"name": "Fallen fragment carved with ripple rings, near right", "kind": "rock", "shape": "box", "centre": [2.9, -0.7, -43.4], "size": [1.2, 0.6, 0.5], "turn_y_deg": -30, "moves": false, "basis": "ESTIMATED", "note": ""}
```

`openings` (2):

```json
{"name": "From the flooded room through the far door", "centre": [0, -0.9, -39.50000000000001], "width": 1.4, "height": 2.6, "leads_to": "7", "basis": "CHOSEN"}
{"name": "Way in to the chamber", "centre": [0, 0.30000000000000004, -41.6], "width": 1.4, "height": 2.6, "leads_to": "8", "basis": "CHOSEN"}
```

`doors` (2):

```json
{"name": "From the flooded room through the far door", "p": [0, -0.9, -39.50000000000001], "width": 1.4, "height": 2.6, "from_unit": "heart", "to_unit": "flooded"}
{"name": "Way in to the chamber", "p": [0, 0.30000000000000004, -41.6], "width": 1.4, "height": 2.6, "from_unit": "heart", "to_unit": "heart"}
```

`path` (5):

```json
{"p": [0, -2.2, -39.5], "stop_s": 0, "note": "Through the far door."}
{"p": [0, -1.0, -41.3], "stop_s": 0, "note": "Up six steps out of the water."}
{"p": [0, -1.0, -41.6], "stop_s": 3, "note": "Into the chamber. Look up at the tree (3 s)."}
{"p": [0.3, -1.0, -44.0], "stop_s": 0, "note": "Across the paving and the puddle."}
{"p": [-0.1, -1.0, -45.9], "stop_s": 10, "note": "Cut the roots away from the idol (6 s). Take it (4 s)."}
```

`fires` (1):

```json
{"name": "Open sky over the heart", "p": [2.5, 9.0, -45.0], "state": "sun shaft", "note": "Last sunlight pours down from the upper right through the tree, fanning down and to the left across the right half of the chamber."}
```

`cameras` (2):

```json
{"picture": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 12 Heart Fix - 2720x1530.png", "scene": "12 The heart", "picture_size": [2720, 1530], "p": [-0.301, 0.225, -39.8], "look_at": [-0.175, 0.179, -44.798], "vfov_deg": 34.62, "fit": "MEASURED over 9 points: mean 55 px (2.0 percent of width), worst 100 px (3.7 percent) at wall top right of the trunk. Passes. Placed from this picture, not a check on it: left pier foot. Placed from this picture, not a check on it: right pier edge.", "fit_numbers": {"points": 9, "mean_px": 54.6, "worst_px": 99.7, "mean_pct": 2.01, "worst_pct": 3.67, "passes": true}}
{"picture": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 12b Idol Close - 2720x1530.png", "scene": "12b The idol, close", "picture_size": [2720, 1530], "p": [-0.539, 0.287, -46.315], "look_at": [2.156, -0.398, -50.47], "vfov_deg": 40.0, "fit": "Set by hand from the idol's height and place in the frame (0.3 m tall, STATED), lens fixed at 40 degrees: camera 0.73 m from the idol, to its front left, looking toward the wall at the right. MEASURED on the idol's top and foot only: mean 49 px, worst 50 px (1.8 percent of width). The wall behind is out of focus and cannot be checked. The thick root across the idol's knees is in this picture and not in picture 12. Passes on the idol only.", "fit_numbers": {"mean_px": 48.6, "worst_px": 49.9, "mean_pct": 1.79, "worst_pct": 1.83, "n": 2, "passes": true, "hand_set": true}, "hidden": ["Roots round the idol"], "note": "The box for the roots round the idol is left out of the grey view so the idol shows."}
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

Read each from its file; nothing of them is copied here. Each heading named holds a line that names the unit as the first clause of the rule in the head has it (its name, its area, or one of its pictures); the lines' numbers are given. The files looked through: `AGENTS.md`, the numbered files of `kit/` and `kit/addenda/`.

- `AGENTS.md`, What you are making (lines 9, 14, 25).
- `kit/00-README.md`, Vocabulary (lines 67, 72).
- `kit/01-BRIEF.md`, What it is (line 10); The nine moments (line 103); The card (line 190).
- `kit/03-METHOD.md`, The parts register and fallback chain (lines 79, 80); Hero things (line 153); Fog and sun shafts (line 192); Rooms that break (lines 250, 251); The performer (line 292).
- `kit/04-LOOK.md`, 1. The bar (line 17); 2. What sells the subject (line 38); 3. The light (lines 46, 51, 52).
- `kit/05-ARCHITECTURE.md`, The state (line 118); The frame interface (line 170).
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures (lines 40, 41, 52).
- `kit/07-QUALITY-BAR.md`, Machine checks (line 51); Judged views (line 155); Until the sets exist (line 195).
- `kit/08-BUILD-ORDER.md`, Phase 3 · The look sample (quality team) (line 123); Phase 4 · The remaining units (lines 159, 162).
- `kit/09-QA-GAUNTLET.md`, The product (line 36).
- `kit/10-KICKOFF.md`, Things only you decide (line 197).
- `kit/12-SOUND.md`, 8. In the world (lines 163, 164, 168, 190, 200).
- `kit/addenda/006-a-status-and-its-turn-cue-list.md`, Part C · The cue list of Swamp Temple Expedition, and three readings (lines 40, 45).
