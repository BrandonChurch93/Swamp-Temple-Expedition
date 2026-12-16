# The sheet of the unit `flooded`

This sheet gathers what the kit says of this one unit, each line with its file and heading. It adds nothing: where the sheet and a kit file differ, the kit file is the plan (`kit/05-ARCHITECTURE.md`, Folders; `AGENTS.md`, Memory). It is made again after any addendum that names the unit, and read at the start of every task on the unit and after a compaction (`kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units). It is written by a script that copies each line from its file by its number; a quoted line is the kit's own, word for word.

Gathered for the unit's owner, the builder of the far scenes (`kit/PROGRESS.md`, line 571), by the builder of the walk on Dec 9, 2026, 2:26 PM MT, from main at `d59e13445`. It changes no ownership and no folder.

A line of `kit/02-SUBJECT.md` is copied where it names the unit by its name ("flooded room"), by its area 7 or by one of its pictures (`S09`, `S10`, `T-I`), or names the settled point that names the unit by its name (SP15); a row of a table also where its cell of areas says `all` or lists the area, or its cell of pictures lists one of the pictures; the line "Cells changed" under a table one of whose rows is copied; the ruling's line of a point that is copied; the settled points SP1, SP4, SP8, SP10, SP15, SP16; and these lines, which name no unit and hold for this one as for every unit: 47, 54, 188, 220, 402, 406, 439, 502, 505, 508, 509, 512, 548. The lines the unit's owner named are copied too: `kit/02-SUBJECT.md`, lines 36, 210, 213, 214, 215, 233, 235, 236, 240 and 365 (the owner's mail of Dec 9, 2026, 2:58 PM MT).

## The unit in the config

`config/showcase.json`, `units.flooded` (without `build`, the build's own numbers):

```json
{
  "name": "The flooded room",
  "area": "7",
  "lookSample": false,
  "what": "the chamber of dark water: the wading ledge, waist-deep, on three sides, the deep pool beside it, the stone heads and their four rings, and the world under the surface: green murk lit from above, small fish, sunken statues, glints of gold",
  "keys": [
    "S09",
    "S10",
    "T-I"
  ],
  "pending": []
}
```

## The world and subject

`kit/02-SUBJECT.md`, The world and subject, line 15:

> Inside: a corridor where spiked logs swing across on ropes; a long hall hung with roots, with murals behind them and one giant spider in the webs at its far end; a flooded room where stone heads hold rings to pull, one of them under the surface among fish and sunken statues; a small side room with the last explorer's bones and journal; and at the heart a chamber open to the sky, where a giant tree has grown through the altar and holds a jade idol in its roots. Taking the idol floods the temple. The walker runs back out through the same rooms as they fill and fall, gets through the round door as it rolls shut, reaches the boat, and looks back as the temple sinks.

`kit/02-SUBJECT.md`, The world and subject, line 36:

> - Dec 1, 2026, 3:23 PM MT, on the alligator and the water: "I think it'd be cool if you saw like a big alligator swimming by you also would think it would be cool on the part where you're like in the water if the character does wanna put their head under the water there is stuff down there it's not just plain maybe a little fish is swimming around or something."

## The route

`kit/02-SUBJECT.md`, The route, line 47:

> Sizes in the tables are the World Inventory's ESTIMATED ones. `world/layout.json` is ruled and final, and it wins over any size in this file (SP4). Where a number is copied from it, the text says "from `world/layout.json`". It is copied so that this file can be read; the layout stays the source.

`kit/02-SUBJECT.md`, The route, line 51:

> - The areas are in the order the walker meets them. The way in is areas 1, 2, 2a, 3, 4, 5, 6, 7 and 8, with 7a as an optional side room off 7. Area 9, the escape, runs back out through the rooms of the way in. Each area is one unit, with the id given in The units, below.

`kit/02-SUBJECT.md`, The route, line 52:

> - A picture number such as 01 or 12b is the scene picture with an S in front (`S01`, `S12b`). "Thing A" is the thing picture `T-A`, and "scene 10" is `S10`.

`kit/02-SUBJECT.md`, The route, line 54:

> - A picture shows a place at one moment. Where the walker does something first (cuts, brushes, lights, pries, pulls), the place starts in the state before it, and the picture shows the state after it (SP1).

`kit/02-SUBJECT.md`, The route, line 67:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 7 | The flooded room | 09, 10 | ESTIMATED 7 m long, 4.1 m wide, 3.7 m high (2.7 m of wall above water; water taken as 1.0 m from the outline's waist-deep). Cross-check that disagrees: every size about 0.63 of these (back wall 2.6 m). Both written down. Settled (SP15): the stair comes down into waist-deep water (1.0 m). The waist-deep floor is a wading ledge on three sides: a landing 1.2 m deep at the foot of the stair, a ledge 1.4 m wide along the walker's right wall, and a ledge 1.4 m wide in front of the back wall, widened at its left end to meet the side doorway. Everything else, out to the left wall, is the deep pool: its floor is 2.0 m under the surface, a stone kerb 0.2 m high marks its edge, and the walker is stopped 0.15 m short of the kerb. The pool is looked into, and the walker's head can go under the water at its edge; it is not walked into. Settled (SP4), from `world/layout.json`: a stair of 3.3 m, then 7.0 m long and 4.1 m wide, with the waist-deep floor 3.7 m under the roof. | A square-cornered chamber under flat roof slabs, flooded with brown water, 5 carved heads on two walls. One dark doorway is pictured; which of the outline's three openings it is: UNKNOWN (not settled). Under the surface: green murk, sunken statues, coins. | Rings are pulled by hand; how far: not settled. Far door opens (not pictured). Ripples spread from the walker. About 35 to 40 small fish turn together and scatter from the hand. Silt drifts, bubbles rise. In the escape the water is chest-deep and climbing. | Wade in. Pull the stone heads' rings in the order the murals showed. One ring is under the surface: put your head under to find it, among small fish, sunken statues and glints of gold. The far door opens. Settled (SP15): four rings. The sunken heads, the fish and the ring head under the surface are in the deep pool. Every ring, the far door and the side doorway are reached from the ledge. |

`kit/02-SUBJECT.md`, The route, line 70:

| Area id | Name | Pictures | Space | What it is and how it looks | What moves or changes | What the walker does |
|---|---|---|---|---|---|---|
| 9 | The escape | 13, 14 | No sizes of its own: its spaces are those of areas 7, 6, 4 and the causeway. ESTIMATED from scene 14: wave front about 12 m from the bow, 1 to 1.5 m high; temple 20 to 35 m away. Settled (SP4), from `world/layout.json`: the way out on foot is 72.6 m, then 36.2 m by boat. | The rooms of the way in, flooding and breaking up; then open water at dusk seen from the boat. Brown torrents, spray and falling blocks inside; outside the temple front sinking, trunks in silhouette, stars, fireflies, a red band of sunset. | Two torrents burst through the hall walls; 3 blocks fall; round door rolls shut; flooded room climbs; temple sinks (outline: only the tree crown left; inventory: picture shows about half above water); one wave rolls out; alligators scatter. Settled (SP12): the picture shows the flood part-way; the film ends with only the tree crown above water. Settled (SP13): the flood lifts the boat off its mooring and carries it to the causeway, where the walker reaches it. Settled (SP16): in the escape the logs hang dead or lie fallen and are not a trap. Inside the water rises; outside the temple goes down while the causeway holds. Ruled (the manager's call, Dec 2, 2026): each room of the escape is one obstacle. The round door is at the gate; it follows the walker and never shuts him in. Two alligators scatter: the big one and one more. | Run back through the flooded room (chest-deep and climbing) and the hall of roots (coming down). Get through the gap of the round door as it rolls shut. Out on the causeway to the waiting boat. Last look back, idol in hand. |

`kit/02-SUBJECT.md`, The route, line 72:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: area 2, "What moves or changes" (SP6); area 3, "What moves or changes" (SP7); area 4, "What moves or changes" (SP7, SP3); area 6, "What it is and how it looks" (SP8); area 7a, "What it is and how it looks" (SP10); area 9, "What moves or changes" (SP12, SP13, SP16); area 2a, "Space" (SP5, SP4); area 3, "Space" (SP4); area 4, "Space" (SP4); area 5, "Space" (SP4); area 6, "Space" (SP4); area 7, "Space" (SP15, SP4); area 7, "What the walker does" (SP15); area 7a, "Space" (SP4); area 8, "Space" (SP4); area 9, "Space" (SP4); area 1, "Space" (SP4); area 2, "Space" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: area 5, "What moves or changes"; area 6, "What moves or changes"; area 9, "What moves or changes"; area 2a, "What moves or changes". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): area 5, "What moves or changes"; area 2a, "What moves or changes". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

`kit/02-SUBJECT.md`, The route, line 80:

> - Areas 4 to 8: the temple inside is one straight line. The tree on the temple roof and the tree of the heart are one tree, with two trunks.

`kit/02-SUBJECT.md`, The route, line 83:

> - Area 7: The stair comes down into waist-deep water (1.0 m). The waist-deep floor is a wading ledge on three sides: a landing 1.2 m deep at the foot of the stair, a ledge 1.4 m wide along the walker's right wall, and a ledge 1.4 m wide in front of the back wall, widened at its left end to meet the side doorway. Everything else, out to the left wall, is the deep pool: its floor is 2.0 m under the surface, a stone kerb 0.2 m high marks its edge, and the walker is stopped 0.15 m short of the kerb. The pool is looked into, and the walker's head can go under the water at its edge; it is not walked into. The sunken heads, the fish and the ring head under the surface are in the pool. Four rings: back wall left, back wall right, the far half of the right wall (half in the water), and one under the surface at the edge of the landing. The middle head, which has no ring, rides on the far door. Every ring, the far door and the side doorway are reached from the ledge (SP15).

`kit/02-SUBJECT.md`, The route, line 85:

> - Area 9: each room of the escape is one obstacle, with its own set-back point (How danger works). Inside, in areas 8 to 5, the light is the last daylight through the roof holes, as `S13` shows it, paler than on the way in; from the round door out it is dusk. The round door is at the gate and follows the walker, not a clock. Two alligators scatter from the wave: the big one and one more. The logs are not a trap. A log still hanging has stopped swinging and hangs dead, or lies fallen where the walker cut it down. Inside, the water rises room by room as the walker runs: the flooded room chest-deep, the hall of roots knee-deep and rising, the log run knee-deep and rising. Outside, the swamp's level holds and the temple goes down while the causeway holds (SP16). By the last look back only the crown of the tree is above the water (SP12). The water running in toward the temple carries the boat to the foot of the causeway flight, where it waits (SP13).

## Mechanisms

`kit/02-SUBJECT.md`, Mechanisms, line 96:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Machete sheath | all | The walker's hand. | The machete goes in for the moments both hands are wanted, such as turning the stone disc. | Sheath on the hip | thing A |

`kit/02-SUBJECT.md`, Mechanisms, line 100:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Root curtains over the murals | 6 | Machete swings. | Roots are cut and fall; the murals show the order for the rings in area 7. The pictures show paint traces and no readable order: not settled. Settled (SP8): hanging roots, not moss, cover the murals. Once the roots are cut, the murals show the order of the rings clearly enough to read. | Hanging roots; painted murals behind them | 07 |

`kit/02-SUBJECT.md`, Mechanisms, line 102:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Ring heads and the far door | 7 | All rings pulled in the right order. | Rings are pulled by hand in the order the murals showed; one is found by putting the head under the water; the far door opens. How many rings and their order: not settled. Settled (SP15): four rings: back wall left, back wall right, the far half of the right wall (half in the water), and one under the surface at the edge of the landing. The middle head, which has no ring, rides on the far door. | 5 wall heads in scene 09; 3 rings above or at the surface and 1 under it (outline: the stone heads' rings; inventory: the Scene Round 1 Brief says a bronze ring); far door (not pictured) | 09, 10 |

`kit/02-SUBJECT.md`, Mechanisms, line 103:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Head under the water | 7 | The walker's head going below the water line. | Lowering the head below the surface changes the view to green murk lit from above, with fish, sunken statues and gold. | The water surface; the world under it | 10 |

`kit/02-SUBJECT.md`, Mechanisms, line 105:

| Name | Areas | Trigger | What happens | Parts | Pictures |
|---|---|---|---|---|---|
| Collapse, sinking and the wave | 9 | Taking the idol. | The flooded room climbs to chest-deep; the hall comes down; the door closes to a gap; outside the temple sinks until only the crown of the tree shows; a wave rolls out and the alligators scatter from it. Ruled (the manager's call, Dec 2, 2026): each room of the escape is one obstacle. The round door follows the walker and never shuts him in. Two alligators scatter from the wave: the big one and one more. | Falling blocks; torrents through the hall walls; daylight breaking through the roof; round door rolling shut; temple sinking; one wave; alligators | 13, 14 |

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

`kit/02-SUBJECT.md`, Creatures, line 121:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Small fish | about 35 to 40 in one school | ESTIMATED 0.08 to 0.12 m long (nothing of known size beside them) | Area 7, under the surface (scene 10) | Silver, slim. | The school turns together under the surface. Fish scatter from the walker's hand. |

`kit/02-SUBJECT.md`, Creatures, line 127:

| Name | How many | Size | Where | How it looks | How it moves |
|---|---|---|---|---|---|
| Snails | about 4 | ESTIMATED 0.05 m | Area 7, on the sunken heads (scene 10) | Brown shells. | None asked. Picture only: they sit on the sunken heads. |

`kit/02-SUBJECT.md`, Creatures, line 130:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Big alligator, "How it moves" (SP6); row Giant spider, "Size" (SP4). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Giant spider, "How it moves"; row Big alligator, "How many"; row Fireflies, "How it looks"; row Bats, "How it moves"; row Things that brush past under the water, "How it moves". Cells from which old words were taken out, because a ruling of the manager settled what they left open (the manager's call, Dec 2, 2026): row Bats, "How many"; row Bats, "Size"; row Bats, "Where"; row Bats, "How it looks"; row Things that brush past under the water, "How many"; row Things that brush past under the water, "Size"; row Things that brush past under the water, "How it looks". The ruling is in the same cell or under the table. Every other cell is the World Inventory's.

## Things the walker holds or picks up

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 150:

| Thing | Where it is found | Picture | What it is for |
|---|---|---|---|
| Loose stones | Outline: loose things along the way. Inventory lists them in area 7. None are pictured. | none | Thrown in the water; ripples spread where they land. |

`kit/02-SUBJECT.md`, Things the walker holds or picks up, line 153:

> Cells changed to apply a settled point, each marked "Settled" inside the cell: row Stone disc, "What it is for" (SP3); row Journal, "What it is for" (SP9). Cells changed to apply a later ruling of the manager, each marked "Ruled" inside the cell: row Stone disc, "What it is for". Every other cell is the World Inventory's.

## Light by area

`kit/02-SUBJECT.md`, Light by area, line 170:

| Area id | Main light | Other lights | Notes |
|---|---|---|---|
| 7 | Outline: the lantern is the main light inside (it does not show in the two pictures). Inventory lists first daylight through the roof hole at the upper left: pale gold, one shaft slanting down to the right onto the water. Settled (SP10): both. Daylight through the roof as the picture shows it, and the lantern as the walker's own light everywhere else. | Orange-brown glow in the water where the shaft lands. Pale gold net of rippling light on the roof slabs. Under the surface: pale green light from above, many thin rays slanting down from the upper left. | The rippling roof light moves when the walker disturbs the water. Left dark: the doorway, near left wall, right foreground; under the surface the left wall, the far green murk, under the statues. |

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

`kit/02-SUBJECT.md`, Air and surface effects by area, line 201:

| Area id | Effects |
|---|---|
| 7 | Ripples and reflections of the heads; rippling light on the roof; haze in the light shaft; algae, lichen and high-water stain on every wall; floating green leaves; under the surface drifting silt, bubbles, green murk (sight fades at ESTIMATED 6 m), the rippled surface above. |

## Materials

`kit/02-SUBJECT.md`, Materials, line 210:

> - Stone (10): Wet wall block stone; Ripple-ring carved stone; Causeway paving; Mossy kerb stone; Causeway head stone, pitted with lichen; Wall-head stone, wet with green streaks; Round door stone; Stone disc; Sunken mossy stone; Idol stone, mottled green

`kit/02-SUBJECT.md`, Materials, line 213:

> - Water and silt (5): Black swamp water; Brown shallow water; Brown flood water; Dusk surf and foam; Silt floor

`kit/02-SUBJECT.md`, Materials, line 214:

> - Metal (4): Green bronze ring; Rusted tin; Lantern: tin and glass; Machete steel

`kit/02-SUBJECT.md`, Materials, line 215:

> - Gold (1): Gold coins

`kit/02-SUBJECT.md`, Materials, line 220:

> The picture and the crop that show each material best are in `world/inventory.json`.

## What the walker can do

`kit/02-SUBJECT.md`, What the walker can do, line 233:

| What the walker does | With | What answers |
| --- | --- | --- |
| Wades | The walker's own steps | Ring ripples spread, duckweed and leaves part and drift, things brush past under the water |

`kit/02-SUBJECT.md`, What the walker can do, line 235:

| What the walker does | With | What answers |
| --- | --- | --- |
| Pulls the stone heads' rings | A hand | Pulled in the order the murals showed, they open the far door |

`kit/02-SUBJECT.md`, What the walker can do, line 236:

| What the walker does | With | What answers |
| --- | --- | --- |
| Puts the head under the water | The head | The view changes to green murk lit from above, with small fish, sunken statues and glints of gold |

`kit/02-SUBJECT.md`, What the walker can do, line 240:

| What the walker does | With | What answers |
| --- | --- | --- |
| Comes near small life | Nothing | Frogs jump, bats burst out, the snake moves off, fish scatter from the hand |

## How danger works

`kit/02-SUBJECT.md`, How danger works, line 270:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The escape, in the flooded room (area 9) | The rising water | The far door of the flooded room, where the walker came into it: [0, -2.2, -38.95]. The water is chest-deep again and climbing |

`kit/02-SUBJECT.md`, How danger works, line 271:

| Obstacle | What gets the walker | The walker is set back to |
| --- | --- | --- |
| The escape, in the hall of roots (area 9) | The rising water | The top of the flooded room stair: [0, 0, -28.6]. The water is knee-deep again and rising |

`kit/02-SUBJECT.md`, How danger works, line 274:

> The seven set-back points are from `world/layout.json`. The point of the hall of roots in the escape, [0, 0, -28.6], is the layout's own, the top of the flooded room stair. It stands in the doorway, 0.6 m before the hall's own box in `world/layout.json` (the hall is z -28.0 to -13.0; the flooded room's door from the hall is at z -28.6), as the logs' point stands on the gate's sill, 0.4 m outside the log run's box. The room a walker is in for the escape is the one the state keeps, the room furthest toward the way out that he has come into, not the one a point happens to lie in (the manager's call, Dec 2, 2026). A room counts as come into when the walker passes its point going out: where a point and a doorway are not on one line, as at the hall of roots, the point rules. The short form of the escape's cause, where one line names it: the rising water in the escape (each room is one obstacle: the heart, the flooded room, the hall of roots and the log run, each with its point in `world/layout.json`).

`kit/02-SUBJECT.md`, How danger works, line 303:

> - In the escape each room is one obstacle, with the point the table gives: the heart, the flooded room, the hall of roots and the log run. After a set-back the room's water starts again from its level (the manager's ruling, Dec 2, 2026; the same rule is in `danger.note`).

## The pick-up messages

`kit/02-SUBJECT.md`, The pick-up messages, line 328:

> - A thing that cannot be reached comes back at its `returnsTo` after `messages.returnSeconds`, with no message, so nobody is stuck (`messages.items`, `messages.neededLater`). It gets no dropped words, and words already showing for it go at once. A thing cannot be reached when it rests where the walker's hand cannot get to it from the floor he is allowed on. The known places (`messages.unreachable`): in the deep pool of the flooded room past its kerb, in the water beside the boardwalk or the causeway away from the path, behind a shut door, under the water of the escape. They are the known ones, not the whole rule (the manager's call, Dec 2, 2026). The crossing is not such a place: it is waist-deep, and a tool dropped there is within reach (the manager's call, Dec 1, 2026).

## The app

`kit/02-SUBJECT.md`, Moving and hands, line 365:

> - At a desktop: the mouse looks, the keys walk, and the mouse and keys work the two hands (`kit/05-ARCHITECTURE.md`, Modes). One key lowers the head, so that the head can go under the water without a headset (the planner's call, Dec 1, 2026).

## The units

`kit/02-SUBJECT.md`, The units, line 393:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `flooded` | The flooded room | 7 | Phase 4 | The room above and under the surface, the ring heads, the fish, the far door | `S09`, `S10`, `T-I` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 399:

| Unit | Name | Area | Built in | What it covers | Keys | Pending pictures | Fixed stills and clip |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `hands` | In your hands | all | Phase 4 | The walker's two hands, the machete, the lantern, the sheath and the belt hook, every grip, the stone disc and the idol in the hand, and the pick-up messages | `T-A`, `T-B` | None | `kit/07-QUALITY-BAR.md`, Judged views |

`kit/02-SUBJECT.md`, The units, line 402:

> - The fixed stills and the clip of every unit: `kit/07-QUALITY-BAR.md`, Judged views. Every unit has a test view, `<unit>.test` in `views`. The look-sample unit also has `boardwalk.look`, at the camera of `LOOK`, beside `LOOK`. The units `roots`, `spider` and `escape` also have a walker's still each (`roots.walker`, `spider.walker`, `escape.walker`); Framing checks tells why.

`kit/02-SUBJECT.md`, The units, line 406:

> - A place is never a stand-in in anything Brandon is asked to judge (`AGENTS.md`, What matters most).

## Views no picture shows

`kit/02-SUBJECT.md`, Views no picture shows, line 426:

| Area id | Views missing |
|---|---|
| 6, 7 | 17: the entry end of the hall of roots, and what is behind the webs |

`kit/02-SUBJECT.md`, Views no picture shows, line 427:

| Area id | Views missing |
|---|---|
| 7 | 18: the flooded room looking back at the way in, the far door shut and open, the fork and the narrow side passage; 19: the ring under the surface in the same room as scene 09, with the same heads and the same depth |

`kit/02-SUBJECT.md`, Views no picture shows, line 428:

| Area id | Views missing |
|---|---|
| 9 | 20: the flooded room chest-deep during the escape |

`kit/02-SUBJECT.md`, Views no picture shows, line 430:

| Area id | Views missing |
|---|---|
| 7, 8 | 22: the way from the flooded room's far door into the heart, the heart's way in seen from inside, the chamber behind the camera, and behind the tree |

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

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 445:

> 3. How many rings there are and their order: the outline gives neither; scene 09 shows 3 rings and 2 heads without one; scene 10 shows 1.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 448:

> 6. Whether the escape passes through the log run: the outline lists areas 7, 6 and 4.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 451:

> 9. The flooded room's depth and size: waist-deep and ESTIMATED 4.1 m wide from above; ESTIMATED 2.5 to 3 m deep from below.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 453:

> 11. Where the far door and the side passage are in the flooded room, and which of the outline's openings the one pictured doorway is.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 468:

> - Points 1, 2, 8 and 9: `world/layout.json` gives the sizes and wins over an ESTIMATED one (SP4). From it: the causeway is 16 m with a flight of six risers, the crossing is 18.3 m of open water, and the flooded room is as SP15 has it: a wading ledge on three sides in waist-deep water (1.0 m), and a deep pool out to the left wall, 2.0 m deep.

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 469:

> - Point 3: four rings (SP15). Their order is read off the murals (SP8).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 472:

> - Point 6: the escape passes through the log run. The logs hang dead or lie fallen and are not a trap (SP16).

`kit/02-SUBJECT.md`, Points the pictures do not settle, line 474:

> - Point 11: the middle head, which has no ring, rides on the far door (SP15). Where the far door and the side doorway sit is as `world/layout.json` gives it; both are reached from the ledge.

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

`kit/02-SUBJECT.md`, Framing checks, line 512:

> - The view changes to the under-water look exactly at the drawn water surface: the height the change uses equals the surface the `water` diagnostic view shows.

## Its views

`config/showcase.json`, `views`, the views of the unit:

`views["flooded.test"]`:

```json
{
  "unit": "flooded",
  "camera": "world/layout.json, the camera of S09",
  "beside": "S09",
  "state": {
    "preset": "flooded",
    "tick": 0,
    "note": "The build's own reading (the lead's note n2205 of Dec 4, 2026, 1:08 AM MT, points 1 and 2): the unit as the walker first comes to it, the world made anew from the preset `flooded` at tick 0, with the config's seed and no inputs. To be checked beside its picture (S09). Added Dec 4, 2026, 1:13 AM MT."
  }
}
```

`views["flooded.under"]`:

```json
{
  "unit": "flooded",
  "camera": "world/layout.json, the camera of S10",
  "beside": "S10",
  "state": {
    "preset": "flooded",
    "tick": 0,
    "note": "RULED by the lead's mail TX-43 of Dec 16, 2026, 11:17:34 AM MT: this view stands at the preset `flooded`, tick 0, the same state and the same tick as views.flooded.test, and is a trial no longer. Its camera stands under the water on purpose, as rule 2 of addendum 023 has it; its camera, preset and tick do not change. The world is made anew from the preset with the config's seed and no inputs. To be checked beside its picture (S10). Reworded Dec 16, 2026, by that mail. HISTORY, kept from the note as it stood: a trial of engine_builder (the lead's note n3030 of Dec 5, 2026, 11:45 AM MT, as tools_builder passed its point 5 on: a view at S10's camera), added Dec 5, 2026, 12:58 PM MT."
  },
  "note": "The camera is the layout's own for S10 and stands under the water's top: the still shows the room from under the surface, whatever the walker's own head does in that state. A still beside a picture: no hands, no tools and no messages are drawn in it."
}
```

## Its keys

`config/showcase.json`, `units.flooded.keys`: `S09`, `S10`, `T-I`. `units.flooded.pending`: []. `keysPending`: {}.

`keys.S09`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR3 09 Flooded Room - 2720x1530.png",
  "now": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 09 Flooded Room - 2720x1530.png",
  "sha256": "3cd57ad785e5c6409062003fee1a7ff0bf758ad9bddfadf8937531758817461a",
  "shows": "The flooded room: the chamber flooded with dark water, carved heads along the walls",
  "units": [
    "flooded"
  ],
  "note": "Changed in round 3."
}
```

`keys.S10`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - SR2 10 Under the Water - 2720x1530.png",
  "now": "references/drafts/scene-round-2/Swamp Temple Expedition - SR2 10 Under the Water - 2720x1530.png",
  "sha256": "b64090190c2cae9046177a3b63c36474894d7d21b33f07ce5a0b9c210cd91547",
  "shows": "Under the water: the view under the surface: green murk lit from above, small fish, sunken statues, coins",
  "units": [
    "flooded"
  ]
}
```

`keys.T-I`:

```json
{
  "file": "references/approved/Swamp Temple Expedition - DS H3 - 2720x1530.png",
  "now": "references/drafts/design-studies/Swamp Temple Expedition - DS H3 - 2720x1530.png",
  "sha256": "e1eb2dcced208b0db45b879f520f6af582885a0931c24f2cc2f0bd0193df8812",
  "shows": "Ring head of the flooded room: a stone head with its ring, of the flooded room",
  "units": [
    "flooded"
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

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 528:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP8 | Hanging roots, not moss, cover the murals in the hall of roots. Cutting them uncovers the murals, and the murals show the order of the rings clearly enough to read. | The picture shows roots and little moss. The flooded room needs an order the walker can read. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 530:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP10 | Inside light: daylight shafts through the roof holes as the pictures show, and the lantern as the walker's own light everywhere else. | The outline has the lantern as the main light inside; the pictures show daylight shafts. Both are kept. |

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 535:

| Id | The point | Where it comes from |
| --- | --- | --- |
| SP15 | The flooded room: the stair comes down into waist-deep water (1.0 m). The waist-deep floor is a wading ledge on three sides: a landing 1.2 m deep at the foot of the stair, a ledge 1.4 m wide along the walker's right wall, and a ledge 1.4 m wide in front of the back wall, widened at its left end to meet the side doorway. Everything else, out to the left wall, is the deep pool: its floor is 2.0 m under the surface, a stone kerb 0.2 m high marks its edge, and the walker is stopped 0.15 m short of the kerb. The pool is looked into, and the walker's head can go under the water at its edge; it is not walked into. The sunken heads, the fish and the ring head under the surface are in the pool. Four rings: back wall left, back wall right, the far half of the right wall (half in the water), and one under the surface at the edge of the landing. The middle head, which has no ring, rides on the far door. Every ring, the far door and the side doorway are reached from the ledge. | The manager's rulings of Dec 1, 2026, 11:18 PM MT and 11:29 PM MT, on the World Layout. `world/layout.json` carries the numbers. They keep the outline's waist-deep water where the walker stands. Picture `S10` is not a target for the right side and the back of the deep floor. |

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

`config/showcase.json`, `settled`, `SP8`:

```json
{
  "id": "SP8",
  "point": "Hanging roots, not moss, cover the murals in the hall of roots. Cutting them uncovers the murals, and the murals show the order of the rings clearly enough to read.",
  "from": "the manager's ruling (Dec 1, 2026); follows the outline (area 6: the roots are cut to uncover the murals); rests on S07, a key of the final picture set (keysPendingWords)"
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

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 554:

> - `S10`: the right side and the back of the deep floor, where the layout has the wading ledge (SP15).

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 567:

> - A picture that reads as a polished digital painting, a game render or concept art (Look Round 1 picture A as it was; Scene Round 1 pictures 09, 13 and 14, remade in Scene Rounds 2 and 3): even glow everywhere, a wall of heavy green light shafts, fireflies sprinkled evenly.

`kit/02-SUBJECT.md`, Settled differences and rejected directions, line 571:

> - Made things that read as toys: the smooth squat figures under the water and the first idol (Scene Round 1 pictures 10 and 12, changed in Scene Round 2).

`kit/06-ASSETS.md`, Settled differences, line 76:

> - `settled` in the config holds the settled points, SP1 to SP16 and the layout entry. The entry whose id is `layout` is not an SP point: it records the rulings of `world/layout.json` and its sha256. The SP points are where the kit differs on purpose from what a picture shows. There the kit wins; everywhere else the picture wins. Each point says where it comes from. The ones that change what a view looks like: SP1 (a place starts in the state before the walker acts), SP3 (the disc), SP5 (the crossing's depth), SP6 (the alligator's pass), SP7 (the vines), SP8 (the hanging roots over the murals), SP10 (the light inside), SP12 (the last look back), SP14 (what `LOOK` is not a target for), SP15 (the flooded room: a wading ledge on three sides, and the deep pool from there out to the left wall) and SP16 (the escape: the temple goes down and the causeway holds). The full list is in `kit/02-SUBJECT.md`, Settled differences and rejected directions.

`kit/06-ASSETS.md`, Settled differences, line 86:

> - `S10`: not a target for the right side and the back of the deep floor. The picture has the room deep to the right wall and flat to the back wall; the layout has the wading ledge there (settled point SP15).

`world/layout.json`, `differences`:

> 10 (weak pass, worst 79 px, 2.9 percent of width): look target only for the right side and the back of the deep floor. The picture has the room deep to the right wall and flat to the back wall; the layout has the wading ledge there. The depth sits; the far floor line is checked up and down only.

## Its area in `world/layout.json`

Copied from `world/layout.json` by the script so that the sheet can be read; the layout stays the source and wins (`kit/02-SUBJECT.md`, The route, line 47).

The area:

```json
{
  "id": "7",
  "name": "The flooded room",
  "bounds": {
    "min": [
      -2.65,
      -2.5,
      -39.5
    ],
    "max": [
      2.65,
      3.4,
      -28.6
    ]
  },
  "water_level_y": -1.2,
  "bed_y": -2.2,
  "note": "7 long, 4.1 wide, 3.7 high (inventory). Its own water level is y -1.2, the same as the swamp (CHOSEN: the room floods because its floor is below the swamp). Floor y -2.2 where the walker wades: waist-deep, 1.0 m. RULED (third pass): the waist-deep floor is a wading ledge on three sides (landing at the foot of the stair, right wall, back wall, widened at the left end to the side doorway); everything else out to the left wall is a deep pool, floor y -3.2, 2.0 m under the surface, with a kerb along the edge; the walker looks into it and does not walk into it. The floor steps down 2.2 m from the hall on a stair behind the webs (CHOSEN). Escape: chest-deep (1.4 m, level y -0.8) and climbing when the walker comes back through.",
  "pool": {
    "parts": [
      {
        "min": [
          -2.05,
          -3.2,
          -36.0
        ],
        "max": [
          0.65,
          -2.2,
          -33.1
        ]
      },
      {
        "min": [
          -0.65,
          -3.2,
          -37.5
        ],
        "max": [
          0.65,
          -2.2,
          -36.0
        ]
      }
    ],
    "depth_m": 2.0,
    "floor_y": -3.2,
    "basis": "STATED",
    "note": "RULED (third pass): the deep pool runs from the ledge out to the left wall, floor 2.0 m under the surface. The sunken heads, the boulder, the plank, the fish and the ring head are in it. Fish: a shoal of small pale fish, 0.5 to 1.5 m under the surface (picture 10; no boxes)."
  },
  "ledge": {
    "basis": "STATED",
    "landing_m": 1.2,
    "right_m": 1.4,
    "back_m": 1.4,
    "left_end_widened_to_z": -36.0,
    "clear_past_right_wall_heads_m": 0.9,
    "clear_past_back_wall_heads_m": 0.9,
    "clear_elsewhere_m": 1.25,
    "note": "Clear width is from the keep-out line to the wall or to the face of a wall head (0.35 m proud). RULED 0.9 m or more past the right wall heads: it is 0.9."
  },
  "walk_keep_out": [
    {
      "name": "Deep pool, main part, with its kerb",
      "min": [
        -2.05,
        -3.2,
        -36.15
      ],
      "max": [
        0.8,
        -1.2,
        -32.95
      ],
      "basis": "CHOSEN",
      "note": "The walker is stopped 0.15 m short of the edge of the ledge (a step off the kerb)."
    },
    {
      "name": "Deep pool, far part, with its kerb",
      "min": [
        -0.8,
        -3.2,
        -37.65
      ],
      "max": [
        0.8,
        -1.2,
        -36.0
      ],
      "basis": "CHOSEN"
    }
  ],
  "unit": "flooded",
  "floor_y": -2.2,
  "floor_note": "wading ledge on three sides; the pool floor is y -3.2 and is not walked",
  "water_note": "Level on the way in."
}
```

`solids` (55):

```json
{"name": "Step down 1", "kind": "step", "shape": "box", "centre": [0.0, -1.35, -28.75], "size": [2.4, 2.3, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Eleven risers of 0.2 from the hall floor (y 0) to the room floor (y -2.2). Not pictured, except that picture 09 shows a sunken slab that reads as the last step. The water starts at step 6."}
{"name": "Step down 2", "kind": "step", "shape": "box", "centre": [0.0, -1.45, -29.05], "size": [2.4, 2.1, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step down 3", "kind": "step", "shape": "box", "centre": [0.0, -1.55, -29.35], "size": [2.4, 1.9, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step down 4", "kind": "step", "shape": "box", "centre": [0.0, -1.65, -29.65], "size": [2.4, 1.7, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step down 5", "kind": "step", "shape": "box", "centre": [0.0, -1.75, -29.95], "size": [2.4, 1.5, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step down 6", "kind": "step", "shape": "box", "centre": [0.0, -1.85, -30.25], "size": [2.4, 1.3, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step down 7", "kind": "step", "shape": "box", "centre": [0.0, -1.95, -30.55], "size": [2.4, 1.1, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step down 8", "kind": "step", "shape": "box", "centre": [0.0, -2.05, -30.85], "size": [2.4, 0.9, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step down 9", "kind": "step", "shape": "box", "centre": [0.0, -2.15, -31.15], "size": [2.4, 0.7, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Step down 10", "kind": "step", "shape": "box", "centre": [0.0, -2.25, -31.45], "size": [2.4, 0.5, 0.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Stair side wall, left", "kind": "wall", "shape": "box", "centre": [-1.5, 0.6, -30.25], "size": [0.6, 5.6, 3.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Stair side wall, right", "kind": "wall", "shape": "box", "centre": [1.5, 0.6, -30.25], "size": [0.6, 5.6, 3.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Stair roof", "kind": "ceiling", "shape": "box", "centre": [0.0, 3.65, -30.25], "size": [3.6, 0.5, 3.3], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Entry wall of the room above the stair mouth", "kind": "wall", "shape": "box", "centre": [0.0, 2.45, -31.905], "size": [4.1, 1.9, 0.01], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Entry wall, left of the stair mouth", "kind": "wall", "shape": "box", "centre": [-1.925, -0.35, -31.6], "size": [1.45, 3.7, 0.6], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Entry wall, right of the stair mouth", "kind": "wall", "shape": "box", "centre": [1.925, -0.35, -31.6], "size": [1.45, 3.7, 0.6], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Wading ledge: landing at the foot of the stair", "kind": "floor", "shape": "box", "centre": [0.0, -2.85, -32.5], "size": [4.1, 1.3, 1.2], "turn_y_deg": 0, "moves": false, "basis": "STATED", "note": "RULED (third pass): the waist-deep floor is a wading ledge on three sides. Landing 1.2 deep across the width of the room."}
{"name": "Wading ledge: along the right wall", "kind": "floor", "shape": "box", "centre": [1.35, -2.85, -35.3], "size": [1.4, 1.3, 4.4], "turn_y_deg": 0, "moves": false, "basis": "STATED", "note": "1.4 wide (RULED about 1.3; CHOSEN 1.4 so that 0.9 m stays clear past the wall heads, which stand 0.35 m into it)."}
{"name": "Wading ledge: in front of the back wall", "kind": "floor", "shape": "box", "centre": [0.0, -2.85, -38.2], "size": [4.1, 1.3, 1.4], "turn_y_deg": 0, "moves": false, "basis": "STATED", "note": "1.4 deep (RULED about 1.3; CHOSEN 1.4 to match the right ledge). The two back rings and the far door are reached from it."}
{"name": "Wading ledge: back ledge widened at the left end to the side doorway", "kind": "floor", "shape": "box", "centre": [-1.35, -2.85, -36.75], "size": [1.4, 1.3, 1.5], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "The side doorway (z -37.3 to -36.1) does not meet a 1.4 m back ledge, so the ledge is widened at the left end to z -36.0, 1.4 wide, as ruled."}
{"name": "Floor of the deep pool, main part", "kind": "floor", "shape": "box", "centre": [-0.7, -3.35, -34.55], "size": [2.7, 0.3, 2.9], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "RULED (third pass): everything off the ledge, out to the left wall, is the deep pool, floor 2.0 m under the surface. The walker looks into it and does not walk into it."}
{"name": "Floor of the deep pool, far part", "kind": "floor", "shape": "box", "centre": [0.0, -3.35, -36.75], "size": [1.3, 0.3, 1.5], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Kerb along the landing", "kind": "step", "shape": "box", "centre": [-0.7, -2.625, -33.2], "size": [2.7, 1.15, 0.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "RULED: a raised stone kerb under the water marks the edge of the ledge. 0.2 wide, top 0.15 above the ledge (CHOSEN). It stands on the pool side of the edge, so it takes no width from the ledge. The collider stops a step off it: see field \"walk_keep_out\"."}
{"name": "Kerb along the right ledge", "kind": "step", "shape": "box", "centre": [0.55, -2.625, -35.4], "size": [0.2, 1.15, 4.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Kerb along the back ledge", "kind": "step", "shape": "box", "centre": [0.0, -2.625, -37.4], "size": [0.9, 1.15, 0.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Kerb along the widened left end, side", "kind": "step", "shape": "box", "centre": [-0.55, -2.625, -36.75], "size": [0.2, 1.15, 1.5], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Kerb along the widened left end, front", "kind": "step", "shape": "box", "centre": [-1.25, -2.625, -35.9], "size": [1.6, 1.15, 0.2], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": ""}
{"name": "Water of the flooded room", "kind": "water", "shape": "box", "centre": [0.0, -1.21, -34.5], "size": [4.1, 0.02, 8.8], "turn_y_deg": 0, "moves": false, "basis": "CHOSEN", "note": "Level y -1.2 on the way in. Escape: y -0.8 and rising."}
{"name": "Left wall, near part", "kind": "wall", "shape": "box", "centre": [-2.35, -0.35, -34.0], "size": [0.6, 3.7, 4.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Left wall, beyond the doorway", "kind": "wall", "shape": "box", "centre": [-2.35, -0.35, -38.1], "size": [0.6, 3.7, 1.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Left wall, above the doorway", "kind": "wall", "shape": "box", "centre": [-2.35, 1.0, -36.7], "size": [0.6, 1.0, 1.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Right wall", "kind": "wall", "shape": "box", "centre": [2.35, -0.35, -35.4], "size": [0.6, 3.7, 7.0], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Back wall, left of the far door", "kind": "wall", "shape": "box", "centre": [-1.375, -0.35, -39.2], "size": [1.35, 3.7, 0.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Back wall, right of the far door", "kind": "wall", "shape": "box", "centre": [1.375, -0.35, -39.2], "size": [1.35, 3.7, 0.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Back wall, above the far door", "kind": "wall", "shape": "box", "centre": [0.0, 0.95, -39.2], "size": [1.4, 1.1, 0.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Far door (the block that carries the middle head)", "kind": "prop", "shape": "box", "centre": [0.0, -0.9, -39.2], "size": [1.4, 2.6, 0.6], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "No picture shows the far door. CHOSEN: the block of the back wall under the one head that has no ring. Rest: shut. Travel: sinks 2.6 m into the floor when the rings are pulled in order.", "travel": [0, -2.6, 0]}
{"name": "Roof slabs, main", "kind": "ceiling", "shape": "box", "centre": [0.0, 1.75, -34.45], "size": [5.3, 0.5, 5.1], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Roof slabs, back strip", "kind": "ceiling", "shape": "box", "centre": [1.125, 1.75, -38.25], "size": [3.05, 0.5, 2.5], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Roof slabs, back left edge", "kind": "ceiling", "shape": "box", "centre": [-2.125, 1.75, -38.25], "size": [1.05, 0.5, 2.5], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Hole in the roof, back left", "kind": "void", "shape": "box", "centre": [-1.0, 1.75, -37.6], "size": [1.2, 0.5, 1.2], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "1.2 across (inventory)."}
{"name": "Carved head on the back wall, left (ring)", "kind": "statue", "shape": "box", "centre": [-1.19, -0.4, -38.725], "size": [0.7, 0.9, 0.35], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "0.9 tall, 0.35 proud, chin 0.3 above the water."}
{"name": "Carved head on the back wall, middle (no ring)", "kind": "statue", "shape": "box", "centre": [0.0, -0.4, -38.725], "size": [0.7, 0.9, 0.35], "turn_y_deg": 0, "moves": true, "basis": "ESTIMATED", "note": "Rides on the far door.", "travel": [0, -2.6, 0]}
{"name": "Carved head on the back wall, right (ring)", "kind": "statue", "shape": "box", "centre": [1.19, -0.4, -38.725], "size": [0.7, 0.9, 0.35], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": ""}
{"name": "Carved head on the right wall, far (ring half in the water)", "kind": "statue", "shape": "box", "centre": [1.875, -0.75, -37.8], "size": [0.35, 1.0, 0.8], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "1.0 tall."}
{"name": "Carved head on the right wall, near (no ring)", "kind": "statue", "shape": "box", "centre": [1.875, 0.0, -35.95], "size": [0.35, 1.2, 0.9], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "1.2 tall."}
{"name": "Ring head under the surface, in the pool", "kind": "statue", "shape": "box", "centre": [0.2, -2.55, -33.65], "size": [0.5, 1.3, 0.7], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "RULED: stands in the pool at the edge of the ledge, 1.3 tall (picture 10 reads 1.2 to 1.4), its top 0.7 under the surface and 0.15 above the kerb. The ring hangs at its brow on the near side, 0.5 m from the landing and from the right ledge. Place CHOSEN: the near right corner of the pool (picture 10 has it close on the right)."}
{"name": "Ring, back wall left head", "kind": "prop", "shape": "cylinder", "centre": [-1.19, -0.8, -38.45], "size": [0.3, 0.05, 0.3], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "Ring 0.3 across, 0.05 thick. Pull distance not shown: 0.2 m CHOSEN.", "axis": "y", "travel": [0, 0, 0.2]}
{"name": "Ring, back wall right head", "kind": "prop", "shape": "cylinder", "centre": [1.19, -0.8, -38.45], "size": [0.3, 0.05, 0.3], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "Ring 0.3 across, 0.05 thick. Pull distance not shown: 0.2 m CHOSEN.", "axis": "y", "travel": [0, 0, 0.2]}
{"name": "Ring, right wall far head (half in the water)", "kind": "prop", "shape": "cylinder", "centre": [1.6, -1.2, -37.8], "size": [0.3, 0.05, 0.3], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "Ring 0.3 across, 0.05 thick. Pull distance not shown: 0.2 m CHOSEN.", "axis": "y", "travel": [-0.2, 0, 0]}
{"name": "Ring under the surface", "kind": "prop", "shape": "cylinder", "centre": [0.2, -1.87, -33.4], "size": [0.3, 0.05, 0.3], "turn_y_deg": 0, "moves": true, "basis": "CHOSEN", "note": "Ring 0.3 across, 0.05 thick. Pull distance not shown: 0.2 m CHOSEN.", "axis": "y", "travel": [0, 0, 0.2]}
{"name": "Sunken head, toppled, wrapped in roots", "kind": "statue", "shape": "box", "centre": [-0.8, -2.8, -35.0], "size": [2.0, 0.8, 1.0], "turn_y_deg": 20, "moves": false, "basis": "ESTIMATED", "note": "1.8 to 2.2 long (inventory, from picture 10). RULED: lies in the pool."}
{"name": "Sunken head, pitted, on its side", "kind": "statue", "shape": "box", "centre": [-1.2, -2.9, -33.9], "size": [1.4, 0.6, 0.8], "turn_y_deg": -10, "moves": false, "basis": "ESTIMATED", "note": "In the pool."}
{"name": "Sunken boulder or broken piece", "kind": "rock", "shape": "box", "centre": [0.0, -2.9, -35.5], "size": [0.8, 0.6, 0.7], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "In the pool."}
{"name": "Sunken plank", "kind": "prop", "shape": "box", "centre": [-0.3, -3.12, -34.3], "size": [1.5, 0.06, 0.3], "turn_y_deg": -15, "moves": false, "basis": "ESTIMATED", "note": "Picture 09. In the pool."}
{"name": "Pale roots on the floor under the water", "kind": "root", "shape": "box", "centre": [-1.6, -3.1, -34.6], "size": [0.8, 0.2, 2.6], "turn_y_deg": 0, "moves": false, "basis": "ESTIMATED", "note": "Picture 09; on the pool floor by the left wall."}
```

`openings` (3):

```json
{"name": "From the hall, down the stair", "centre": [0, 1.7, -28.6], "width": 2.4, "height": 3.4, "leads_to": "6", "basis": "CHOSEN"}
{"name": "Doorway in the left wall (the narrow side passage)", "centre": [-2.05, -0.85, -36.7], "width": 1.2, "height": 2.7, "leads_to": "7a", "basis": "ESTIMATED"}
{"name": "Far door, when it opens", "centre": [0, -0.9, -38.900000000000006], "width": 1.4, "height": 2.6, "leads_to": "8", "basis": "CHOSEN"}
```

`doors` (3):

```json
{"name": "From the hall, down the stair", "p": [0, 1.7, -28.6], "width": 2.4, "height": 3.4, "from_unit": "flooded", "to_unit": "roots"}
{"name": "Doorway in the left wall (the narrow side passage)", "p": [-2.05, -0.85, -36.7], "width": 1.2, "height": 2.7, "from_unit": "flooded", "to_unit": "sideroom"}
{"name": "Far door, when it opens", "p": [0, -0.9, -38.900000000000006], "width": 1.4, "height": 2.6, "from_unit": "flooded", "to_unit": "heart"}
```

`path` (9):

```json
{"p": [0, -1.0, -30.1], "stop_s": 0, "note": "Down the stair; the water starts here."}
{"p": [0, -2.2, -32.2], "stop_s": 3, "note": "Wade in. Look round the room (3 s)."}
{"p": [0.2, -2.2, -32.7], "stop_s": 8, "note": "At the kerb. Head under: look into the pool, find the ring on the sunken head among fish and sunken statues, and pull it (8 s)."}
{"p": [1.4, -2.2, -32.6], "stop_s": 0, "note": "Along the ledge by the right wall."}
{"p": [1.25, -2.2, -35.95], "stop_s": 0, "note": "Past the wall head."}
{"p": [1.4, -2.2, -37.7], "stop_s": 4, "note": "Pull the ring that is half in the water (4 s)."}
{"p": [1.0, -2.2, -38.3], "stop_s": 4, "note": "Pull the right ring on the back wall (4 s)."}
{"p": [-0.9, -2.2, -38.1], "stop_s": 8, "note": "Pull the left ring on the back wall (4 s). The far door sinks (4 s)."}
{"p": [0, -2.2, -38.9], "stop_s": 0, "note": "Through the far door."}
```

`fires` (1):

```json
{"name": "Hole in the roof of the flooded room", "p": [-1.0, 1.75, -37.6], "state": "sun shaft", "note": "Slants down to the right onto the water in front of the back wall."}
```

`cameras` (2):

```json
{"picture": "references/drafts/scene-round-3/Swamp Temple Expedition - SR3 09 Flooded Room - 2720x1530.png", "scene": "09 The flooded room", "picture_size": [2720, 1530], "p": [0.028, 0.066, -32.861], "look_at": [-0.027, -0.329, -37.845], "vfov_deg": 49.01, "fit": "MEASURED over 12 points: mean 30 px (1.1 percent of width), worst 62 px (2.3 percent) at doorway near jamb at the water. Passes.", "fit_numbers": {"points": 12, "mean_px": 30.4, "worst_px": 62.3, "mean_pct": 1.12, "worst_pct": 2.29, "passes": true}}
{"picture": "references/drafts/scene-round-2/Swamp Temple Expedition - SR2 10 Under the Water - 2720x1530.png", "scene": "10 Under the water", "picture_size": [2720, 1530], "p": [-0.492, -1.512, -32.274], "look_at": [0.018, -2.281, -37.188], "vfov_deg": 42.23, "fit": "MEASURED over 5 points: mean 47 px (1.7 percent of width), worst 79 px (2.9 percent) at back wall left at the surface. Passes. RULED (third pass): the pool now runs from the ledge out to the left wall, and the camera is held over the landing at the foot of the stair, under the surface. The far floor line is checked up and down only, as in the second pass (then mean 39 px, worst 63 px). MEASURED with the two ends of that line taken as full points (the foot of the left wall at the far end of the pool, and the far right corner of the pool floor): mean 158 px, worst 303 px, does not pass. The picture has the deep floor running flat to the back wall and to the right wall; the layout has the back ledge (1.4 m, and 2.9 m at the left end by the side doorway) and the right ledge there. The left side now agrees in kind (deep to the left wall) but not as a point. Weak pass; it did not move toward clean.", "fit_numbers": {"points": 5, "mean_px": 47.5, "worst_px": 79.2, "mean_pct": 1.75, "worst_pct": 2.91, "passes": true}}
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

Read each from its file; nothing of them is copied here. Each heading named holds a line that names the unit as the first clause of the rule in the head has it (its name, its area, one of its pictures, or that settled point); the lines' numbers are given. The files looked through: `AGENTS.md`, the numbered files of `kit/` and `kit/addenda/`.

- `AGENTS.md`, What you are making (line 14).
- `kit/00-README.md`, Vocabulary (line 71).
- `kit/01-BRIEF.md`, The nine moments (line 102).
- `kit/03-METHOD.md`, The parts register and fallback chain (lines 79, 80, 83, 84); Hero things (line 153); Fog and sun shafts (line 192); Water (lines 202, 203, 205, 208); Rooms that break (line 250); The performer (line 292).
- `kit/04-LOOK.md`, 2. What sells the subject (line 29); 3. The light (lines 50, 52).
- `kit/05-ARCHITECTURE.md`, The frame interface (line 170).
- `kit/06-ASSETS.md`, The scene pictures and the thing pictures (lines 37, 38, 57).
- `kit/07-QUALITY-BAR.md`, Machine checks (lines 51, 54); Judged views (line 153); Until the sets exist (line 195).
- `kit/08-BUILD-ORDER.md`, Phase 4 · The remaining units (lines 159, 162).
- `kit/09-QA-GAUNTLET.md`, The product (lines 36, 39); The picture (line 63).
- `kit/12-SOUND.md`, 8. In the world (lines 163, 164, 166, 167, 185, 200).
- `kit/addenda/007-the-card-third-version-figures-cue-row.md`, Part C · One cue row (line 143).
- `kit/addenda/008-the-layouts-sixth-pass.md`, Part B · What the build found, ruled in words (line 103).
- `kit/addenda/009-the-layouts-seventh-pass.md`, Addendum 009 · The layout's seventh pass (line 5); Part A · The entries of `world/layout.json` that change (lines 37, 39, 40, 70, 72); Why it exists (line 138).
- `kit/addenda/023-a-judged-view-shows-its-scene-not-one-part.md`, Part A · What it rests on (line 11); Part B · The rule (line 21).
